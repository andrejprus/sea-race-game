#!/usr/bin/env python3
"""Build a self-contained APK using the Android SDK, JDK 17 and the local release key."""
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


def build(code, name, files):
    files = dict(files)
    current = packaged_version(files)
    if not 1 <= code <= 2100000000 or name != current:
        raise SystemExit(f"Expected a positive versionCode and game version {current}")
    html = files["index.html"].decode("utf-8")
    resources = re.findall(r"""(?:src|href)=["']((?:src|styles|assets)/[^"'?#]+)""", html)
    missing = sorted(set(resources) - files.keys())
    if missing:
        raise SystemExit("Missing APK resources: " + ", ".join(missing))
    if not KEY.is_file():
        raise SystemExit("Release key missing. Never replace an existing release key.")
    OUTPUT.mkdir(exist_ok=True)
    output = OUTPUT / f"{ALIAS}-{name}.apk"
    with tempfile.TemporaryDirectory(dir=OUTPUT) as tmp:
        tmp = Path(tmp)
        classes = tmp / "classes"
        classes.mkdir()
        run(TOOLS / "aapt2", "compile", "--dir", ANDROID / "res", "-o", tmp / "resources.zip")
        run(TOOLS / "aapt2", "link", "-I", PLATFORM, "--manifest", ANDROID / "AndroidManifest.xml",
            "--version-code", str(code), "--version-name", name, "-o", tmp / "base.apk", tmp / "resources.zip")
        run("javac", "--release", "8", "-encoding", "UTF-8", "-classpath", PLATFORM, "-d", classes,
            *sorted((ANDROID / "src").glob("*.java")))
        run(TOOLS / "d8", "--release", "--min-api", "26", "--lib", PLATFORM, "--output", tmp,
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
        run(TOOLS / "apksigner", "sign", "--ks", KEY, "--ks-key-alias", ALIAS,
            "--ks-pass", "env:APK_PASS", "--v4-signing-enabled", "false", "--out", tmp / "signed.apk",
            tmp / "aligned.apk", env={**os.environ, "APK_PASS": password()})
        run(TOOLS / "apksigner", "verify", "--verbose", "--print-certs", tmp / "signed.apk")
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
    args = parser.parse_args()
    if args.init_key:
        init_key()
    current = game_version()
    if args.version is not None and args.version != current:
        parser.error(f"Expected game version {current}")
    apk = build(args.code, current, web_files())
    if args.publish:
        from android_publish import publish
        publish(apk)
