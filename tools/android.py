#!/usr/bin/env python3
"""Build a self-contained Android APK. --debug uses an isolated offline package and a temporary test signer."""
import argparse
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ANDROID = ROOT / "android"
OUTPUT = ANDROID / "build"
SDK = Path(os.environ.get("ANDROID_HOME", Path.home() / "Library/Android/sdk"))
TOOLS = SDK / "build-tools/36.0.0"
PLATFORM = SDK / "platforms/android-36/android.jar"
PRIVATE = Path.home() / ".codex/sea-race-game"
KEY = PRIVATE / "release.p12"
SERVICE = "dev.prus.searace.signing"
ALIAS = "sea-stack-sprint"
JDK = Path.home() / "brew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"
if "JAVA_HOME" not in os.environ and JDK.is_dir():
    os.environ["JAVA_HOME"] = str(JDK)
if "JAVA_HOME" in os.environ:
    os.environ["PATH"] = os.environ["JAVA_HOME"] + "/bin:" + os.environ["PATH"]


def run(*args, **kwargs):
    subprocess.run(args, check=True, **kwargs)


def password():
    return subprocess.check_output(["/usr/bin/security", "find-generic-password",
                                    "-a", ALIAS, "-s", SERVICE, "-w"]).decode().rstrip("\n")


def init_key():
    PRIVATE.mkdir(mode=0o700, parents=True, exist_ok=True)
    if KEY.exists():
        raise SystemExit("Signing key already exists")
    # Keep the generated secret off disk, out of the command line and out of logs.
    secret = secrets.token_hex(32)
    command = f"add-generic-password -a {ALIAS} -s {SERVICE} -w {secret}\n"
    run("/usr/bin/security", "-i", input=command.encode(), stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL)
    if password() != secret:
        raise SystemExit("Check the existing signing credential in Keychain")
    run("keytool", "-genkeypair", "-alias", ALIAS, "-keyalg", "RSA", "-keysize", "3072",
        "-validity", "15000", "-storetype", "PKCS12", "-keystore", KEY, "-storepass:env", "APK_PASS",
        "-dname", "CN=Sea Stack Sprint", env={**os.environ, "APK_PASS": secret})
    KEY.chmod(0o600)


def web_files():
    yield "index.html", (ROOT / "index.html").read_bytes()
    for folder in ("assets", "src", "styles"):
        for path in sorted((ROOT / folder).rglob("*")):
            if path.is_file() and not path.is_symlink() and not path.name.startswith(".") and path.suffix != ".md":
                yield path.relative_to(ROOT).as_posix(), path.read_bytes()


def game_version():
    # Validate that the menu, feed and Markdown agree before signing a release.
    run("node", ROOT / "tools/changelog.mjs", "--check", cwd=ROOT)
    history = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    current = re.search(r"^\*\*Текущая версия ([0-9]{2}\.[0-9]{2})\*\*$", history, re.M)
    if not current:
        raise SystemExit("Expected an XX.XX game version")
    return current[1]


def packaged_version(files):
    # Read the first section of the actual payload. The worktree can change
    # while the Java compiler and the signer are running.
    feed = files["src/game/updates.js"].decode("utf-8")
    current = re.search(r'^\s*versions:\s*\[\s*"([0-9]{2}\.[0-9]{2})"', feed, re.M)
    if not current:
        raise SystemExit("Missing XX.XX version in the bundled game history")
    return current[1]


def webview_assets(files):
    """Derive the old WebView entry point from the same ordered script list."""
    html = files["index.html"].decode("utf-8")
    scripts = re.compile(r'<script defer src="((?:src|assets)/[\w./-]+\.js)"></script>')
    paths = scripts.findall(html)
    if not paths or len(paths) != len(set(paths)) or html.count("<script") != len(paths):
        raise SystemExit("Expected unique deferred game scripts for the offline WebView")
    links = re.compile(r'<link rel="stylesheet" href="(styles/[\w./-]+\.css)">')
    styles = links.findall(html)
    if not styles or len(styles) != len(set(styles)):
        raise SystemExit("Expected ordered styles for the offline WebView")
    text = {p: files[p].decode("utf-8") for p in paths}
    payload = {"scripts": text, "styles": "\n".join(files[p].decode("utf-8") for p in styles)}
    built = json.loads(subprocess.check_output(
        ["node", ROOT / "tools/android-webview.mjs"],
        input=json.dumps(payload, ensure_ascii=False).encode("utf-8")))
    lowered = built["scripts"]
    if not lowered or not lowered.keys() <= text.keys():
        raise SystemExit("Unexpected legacy WebView resources")
    extra = {"webview/" + p: data.encode("utf-8") for p, data in lowered.items()}
    extra["webview/bridge.js"] = (ANDROID / "webview/bridge.js").read_bytes()
    extra["webview/screen.css"] = built["css"].encode("utf-8") + (ANDROID / "webview/screen.css").read_bytes()
    html = links.sub(lambda match: '<link rel="stylesheet" href="webview/screen.css">' if match[1] == styles[0] else "", html)

    def script(match):
        path = match[1]
        if path in lowered:
            path = "webview/" + path
        prefix = ""
        if match[1] == paths[0]:
            prefix = '<script defer src="webview/bridge.js"></script>\n'
        return prefix + '<script defer src="' + path + '"></script>'

    extra["webview/index.html"] = scripts.sub(script, html).encode("utf-8")
    return extra


def build(code, name, files, *, debug_dir=None):
    debug = debug_dir is not None
    files = dict(files)
    current = packaged_version(files)
    if not 1 <= code <= 2100000000 or name != current:
        raise SystemExit(f"Expected a positive versionCode and game version {current}")
    html = files["index.html"].decode("utf-8")
    resources = re.findall(r"""(?:src|href)=["']((?:src|styles|assets)/[^"'?#]+)""", html)
    missing = sorted(set(resources) - files.keys())
    if missing:
        raise SystemExit("Missing APK resources: " + ", ".join(missing))
    files.update(webview_assets(files))
    if debug:
        folder = Path(debug_dir).resolve()
        if (ROOT / "tests").resolve() not in folder.parents:
            raise SystemExit("Use a subdirectory of tests/ for a debug APK")
        manifest = ANDROID / "DebugManifest.xml"
        output = folder / f"{ALIAS}-{name}-debug.apk"
    else:
        if not KEY.is_file():
            raise SystemExit("Release key missing. Never replace an existing release key.")
        manifest = ANDROID / "AndroidManifest.xml"
        folder = OUTPUT
        output = folder / f"{ALIAS}-{name}.apk"
    folder.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        tmp = Path(tmp)
        if debug:
            key = tmp / "instrumentation.p12"
            secret = secrets.token_hex(24)
            alias = "qa"
            run("keytool", "-genkeypair", "-alias", alias, "-keyalg", "RSA", "-keysize", "2048",
                "-validity", "60", "-storetype", "PKCS12", "-keystore", key, "-storepass:env", "APK_PASS",
                "-dname", "CN=Offline instrumentation", env={**os.environ, "APK_PASS": secret})
        else:
            key, secret, alias = KEY, password(), ALIAS
        classes = tmp / "classes"
        classes.mkdir()
        run(TOOLS / "aapt2", "compile", "--dir", ANDROID / "res", "-o", tmp / "resources.zip")
        run(TOOLS / "aapt2", "link", "-I", PLATFORM, "--manifest", manifest,
            "--version-code", str(code), "--version-name", name, "-o", tmp / "base.apk", tmp / "resources.zip")
        run("javac", "--release", "8", "-encoding", "UTF-8", "-classpath", PLATFORM, "-d", classes,
            *sorted((ANDROID / "src").glob("*.java")))
        run(TOOLS / "d8", "--debug" if debug else "--release", "--min-api", "26", "--lib", PLATFORM, "--output", tmp,
            *sorted(classes.rglob("*.class")))
        with zipfile.ZipFile(tmp / "unsigned.apk", "w", zipfile.ZIP_DEFLATED) as apk:
            # One range request must contain this first uncompressed entry.
            apk.writestr("assets/release.json", json.dumps(dict(versionCode=code, versionName=name)),
                         compress_type=zipfile.ZIP_STORED)
            with zipfile.ZipFile(tmp / "base.apk") as base:
                for entry in base.infolist():
                    apk.writestr(entry, base.read(entry))
            apk.write(tmp / "classes.dex", "classes.dex")
            for path, data in files.items():
                apk.writestr("assets/" + path, data)
        run(TOOLS / "zipalign", "4", tmp / "unsigned.apk", tmp / "aligned.apk")
        run(TOOLS / "apksigner", "sign", "--ks", key, "--ks-key-alias", alias,
            "--ks-pass", "env:APK_PASS", "--v4-signing-enabled", "false", "--out", tmp / "signed.apk",
            tmp / "aligned.apk", env={**os.environ, "APK_PASS": secret})
        run(TOOLS / "apksigner", "verify", "--verbose", "--print-certs", tmp / "signed.apk")
        if debug:
            info = subprocess.check_output([TOOLS / "aapt2", "dump", "badging", tmp / "signed.apk"], text=True)
            if ("name='dev.prus.searace.qa'" not in info or "application-debuggable" not in info
                    or "android.permission." in info or "dev.prus.searace.GameActivity" not in info):
                raise SystemExit("Unexpected debug manifest")
        # Check both entry points, including the derived WebView resources,
        # after signing and before moving the APK into the release folder.
        with zipfile.ZipFile(tmp / "signed.apk") as apk:
            for path, data in files.items():
                if data != apk.read("assets/" + path):
                    raise SystemExit("Invalid asset " + path)
            suffix = ", isolated QA package, no permissions" if debug else ""
            print(f"Verified {len(files)} local resources{suffix}")
        (tmp / "signed.apk").replace(output)
    print(output)
    return output


if __name__ == "__main__":
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--init-key", action="store_true", help="First release only, never on updates")
    parser.add_argument("--publish", action="store_true", help="Replace the public APK after signing")
    parser.add_argument("code", type=int)
    parser.add_argument("version", nargs="?", help="Optional check against the current XX.XX game version")
    parser.add_argument("--debug", action="store_true", help="Offline QA app with a disposable signing key")
    parser.add_argument("--debug-dir", type=Path, help="Local tests subdirectory for --debug")
    args = parser.parse_args()
    if args.debug and (args.init_key or args.publish):
        parser.error("--debug is incompatible with --init-key and --publish")
    if args.debug_dir and not args.debug:
        parser.error("--debug-dir requires --debug")
    if args.init_key:
        init_key()
    current = game_version()
    if args.version is not None and args.version != current:
        parser.error(f"Expected game version {current}")
    debug_dir = (args.debug_dir or ROOT / "tests/voyage/android") if args.debug else None
    apk = build(args.code, current, web_files(), debug_dir=debug_dir)
    if args.publish:
        from android_publish import publish
        publish(apk)
