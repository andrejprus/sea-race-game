#!/usr/bin/env python3
"""Rebuild the APK and replace the whole public site with the game, over FTPS, without questions.

Without flags the working directory is deployed (deploy.command). The git
post-commit hook runs --hook, which starts --auto in the background after every
commit. --auto pushes main, ships HEAD and publishes the verified APK to
GitHub Releases, then repeats while newer commits have arrived.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager, nullcontext
import fcntl
import ftplib
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import traceback
import zipfile
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

import android
import github_release
from android_publish import SITE, TARGET, connect, release, upload

REPO = Path(__file__).resolve().parents[1]
STATE_DIR = android.PRIVATE
# Last versionCode published before this program existed.
PUBLISHED = 8
STAGE = "_deploy-stage-"
TRASH = "_deploy-trash-"
# Belongs to the FTP server itself, not to the site.
KEEP = {".ftpquota"}
GAME = b"<title>Sea Stack Sprint"
# Tells browsers never to keep a copy of the game, so a deploy is visible on the next
# load. An open menu reads the version from photo responses or a HEAD request
# for the page when the photos are paused. The APK ignores this file.
HTACCESS = b"""<IfModule mod_headers.c>
Header set Cache-Control "no-store, no-cache, must-revalidate, max-age=0"
Header set Pragma "no-cache"
Header set Expires "0"
Header set X-Sea-Race-Version "%s"
</IfModule>
<IfModule mod_mime.c>
AddType image/avif .avif
AddType text/plain .md
AddCharset UTF-8 .md
</IfModule>
"""


class Refused(Exception):
    pass


def setup_path():
    """Finder and git hooks start with a minimal PATH."""
    extra = []
    if not shutil.which("node"):
        nodes = (Path.home() / "Library/Application Support/envkit/services/nodejs").glob("*/bin/node")

        def version(path):
            return [int(part) if part.isdigit() else 0 for part in path.parts[-3].split(".")]

        extra += [str(node.parent) for node in sorted(nodes, key=version, reverse=True)]
        extra += [str(Path.home() / "brew/bin"), "/opt/homebrew/bin", "/usr/local/bin"]
    if extra:
        os.environ["PATH"] = os.pathsep.join([os.environ.get("PATH", "/usr/bin:/bin"), *extra])


def check_tools():
    if not shutil.which("node"):
        raise Refused("Не найден node")
    # /usr/bin/java and javac are stubs on macOS, so only a real JDK counts.
    home = os.environ.get("JAVA_HOME")
    if not home or not (Path(home) / "bin/javac").is_file():
        raise Refused("Не найден JDK 17 (JAVA_HOME)")


def git(*args):
    return subprocess.check_output(["git", "-C", str(REPO), *args])


def head_sha():
    return git("rev-parse", "HEAD").decode().strip()


def load_state():
    try:
        return json.loads((STATE_DIR / "deploy.json").read_text())
    except FileNotFoundError:
        return {}


def save_state(**values):
    STATE_DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
    temporary = STATE_DIR / "deploy.json.tmp"
    temporary.write_text(json.dumps({**load_state(), **values}) + "\n")
    temporary.replace(STATE_DIR / "deploy.json")


def due(sha=None):
    """Every new commit is due after the first successful manual setup."""
    state = load_state()
    last = state.get("commit")
    return bool(last and (state.get("source") == "worktree" or last != (sha or head_sha())))


def remote_git(*args):
    """Keep credentials and remote URLs out of the deployment log."""
    try:
        result = subprocess.run(["git", "-C", str(REPO), *args], timeout=120,
                                env={**os.environ, "GIT_TERMINAL_PROMPT": "0"},
                                stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                                stderr=subprocess.DEVNULL)
    except subprocess.TimeoutExpired as error:
        raise Refused("Истекло время ожидания git " + args[0]) from error
    if result.returncode:
        raise Refused("Не удалось выполнить git " + args[0] + " для origin/main")
    return result.stdout


def remote_sha():
    parts = remote_git("ls-remote", "--exit-code", "origin", "refs/heads/main").split()
    if len(parts) != 2 or parts[1] != b"refs/heads/main" or not re.fullmatch(b"[a-f0-9]{40}|[a-f0-9]{64}", parts[0]):
        raise Refused("Не удалось определить коммит origin/main")
    return parts[0].decode("ascii")


def confirm_remote(sha):
    actual = remote_sha()
    if actual != sha:
        raise Refused(f"В origin/main другой коммит: {actual}, ожидался {sha}")


def push(sha):
    if git("rev-parse", "--abbrev-ref", "HEAD").strip() != b"main":
        raise Refused("Автоматическая публикация возможна только из main")
    # Pin the source of the push to the exact release, even if a newer
    # commit arrives while the deployment lock is held. Never force-push.
    for attempt in range(3):
        try:
            remote_git("push", "origin", sha + ":refs/heads/main")
            confirm_remote(sha)
            print("Подтверждён origin/main", sha)
            return
        except Refused:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def pending_files(show_files=False):
    """Count each path once, including partially staged and new files."""
    raw = git("--no-optional-locks", "status", "--porcelain=v1", "--no-renames", "-z",
              "--untracked-files=all")
    entries = [item for item in raw.split(b"\0") if item]
    new = sum(item[:2] == b"??" for item in entries)
    work = sum(item[:1] == b" " for item in entries)
    partial = sum(item[:1] != b" " and item[1:2] != b" " and item[:2] != b"??" for item in entries)
    print(f"Локальные изменения вне коммита: {len(entries)}. Новых файлов: {new}, "
          f"изменены только на диске: {work}, в индексе: {len(entries) - new - work}, "
          f"из них отличаются от рабочей версии: {partial}.")
    if show_files:
        for item in entries:
            print(item[:2].decode("ascii"), json.dumps(os.fsdecode(item[3:]), ensure_ascii=False))
    return len(entries)


def version_in_git(sha):
    history = git("show", sha + ":CHANGELOG.md").decode("utf-8")
    version = re.search(r"^\*\*Текущая версия ([0-9]{2}\.[0-9]{2})\*\*$", history, re.M)
    feed = git("show", sha + ":src/game/updates.js")
    if not version or android.packaged_version({"src/game/updates.js": feed}) != version[1]:
        raise Refused("Расходятся версии CHANGELOG.md и истории в Git")
    return version[1]


def check_apk(apk, version, code, files):
    meta = release(apk)
    if meta.get("versionName") != version or meta.get("versionCode") != code:
        raise Refused("Версия или код APK отличается от выпуска")
    with zipfile.ZipFile(io.BytesIO(apk)) as bundle:
        for path, data in files.items():
            item = bundle.getinfo("assets/" + path)
            if item.file_size != len(data) or bundle.read(item) != data:
                raise Refused("Файл APK отличается от выпуска: " + path)


def publication_status(show_files):
    """Read-only check. No build, Keychain access, FTPS login or change of git refs."""
    sha = head_sha()
    version = version_in_git(sha)
    print("HEAD", sha, "версия", version)
    count = pending_files(show_files)
    remote = remote_sha()
    print("origin/main", remote)
    if remote != sha or git("rev-parse", "refs/heads/main").decode().strip() != sha:
        raise Refused("HEAD, main и origin/main не совпадают")
    files = {path: git("show", sha + ":" + path) for path in ("index.html", "src/game/updates.js")}
    history = git("show", sha + ":CHANGELOG.md")
    verify({**files, "CHANGELOG.md": history})
    apk = fetch(TARGET)
    state = load_state()
    digest = hashlib.sha256(apk).hexdigest()
    meta = release(apk)
    print("Сайт и APK", meta.get("versionName"), "versionCode", meta.get("versionCode"), "APK", digest)
    if state.get("commit") != sha or state.get("source") != "git" or state.get("apk") != digest:
        raise Refused("Выкладка этого коммита ещё не подтверждена журналом и SHA-256 APK")
    check_apk(apk, version, state.get("versionCode"), files)
    url = github_release.verify_public(sha, version, state["versionCode"], history, digest, len(apk))
    if state.get("githubPending") or state.get("githubRelease") != url:
        raise Refused("Выкладка ещё не подтверждена проверкой GitHub без входа")
    print("GitHub Releases", url)
    if head_sha() != sha:
        raise Refused("Во время проверки изменился HEAD")
    print("Сверены main, origin/main, CHANGELOG.md, сайт, APK и последний релиз GitHub.")
    return 2 if count else 0


@contextmanager
def lock(*, wait=False):
    STATE_DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
    with open(STATE_DIR / "deploy.lock", "w") as handle:
        try:
            # Background workers may queue. A failed transfer must never
            # consume a newer commit's only opportunity to push and publish.
            fcntl.flock(handle, fcntl.LOCK_EX | (0 if wait else fcntl.LOCK_NB))
        except BlockingIOError:
            yield False
            return
        yield True


@contextmanager
def committed(sha):
    """Point the builder at the files of one commit, kept only for the duration of the build."""
    archive = git("archive", "--format=tar", sha, "--", "index.html", "assets", "src", "styles",
                  "android", "tools", "CHANGELOG.md", "README.md", "AGENTS.md")
    with tempfile.TemporaryDirectory(prefix="searace-deploy-") as folder:
        root = Path(folder)
        with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
            for member in tar:
                if member.isfile():
                    path = root / member.name
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_bytes(tar.extractfile(member).read())
        # Use the builder from the same commit, even if tools/android.py
        # in the working directory is being edited during publication.
        spec = importlib.util.spec_from_file_location("release_android", root / "tools/android.py")
        builder = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(builder)
        builder.OUTPUT = android.OUTPUT
        yield builder


@contextmanager
def session():
    try:
        ftp = connect()
    except ftplib.error_perm as error:
        if str(error).startswith("530"):
            raise Refused("FTP отклонил вход (530). Проверьте логин в ~/.codex/sea-race-game/"
                          "server.json и пароль в «Связке ключей».") from error
        raise
    try:
        yield ftp
    finally:
        try:
            ftp.quit()
        except ftplib.all_errors:
            ftp.close()


def entries(ftp, path=""):
    """Every name in a server folder, hidden ones included, as 'dir', 'file' or 'link'."""
    found = {}
    lines = []
    ftp.retrlines("LIST -a " + path if path else "LIST -a", lines.append)
    for line in lines:
        if not line or line.startswith("total "):
            continue
        fields = line.split(None, 8)
        if len(fields) != 9 or fields[0][0] not in "-dl":
            raise Refused("Непонятная строка в списке FTP: " + line)
        name = fields[8].split(" -> ")[0] if fields[0][0] == "l" else fields[8]
        found[name] = {"-": "file", "d": "dir", "l": "link"}[fields[0][0]]
    try:
        for name, facts in ftp.mlsd(path):
            kind = facts.get("type", "").lower()
            if "link" in kind:
                found[name] = "link"
            elif kind in ("file", "dir"):
                found.setdefault(name, kind)
    except ftplib.error_perm:
        pass  # No MLSD on this server, LIST -a already answered.
    for name in (".", ".."):
        found.pop(name, None)
    return found


def read(ftp, path):
    data = io.BytesIO()
    ftp.retrbinary("RETR " + path, data.write)
    return data.getvalue()


def ours(name):
    return name.startswith((STAGE, TRASH))


def guard(ftp):
    """Allow replacing the root only if it is this game, empty, or an interrupted deploy."""
    root = {name: kind for name, kind in entries(ftp).items() if name not in KEEP}
    if "index.html" in root:
        if root["index.html"] == "file" and GAME in read(ftp, "index.html"):
            return
        raise Refused("В корне FTP чужой index.html. Ничего не удалено.")
    if all(ours(name) for name in root):
        return
    for name, kind in root.items():
        if ours(name) and kind == "dir" and entries(ftp, name).get("index.html") == "file":
            if GAME in read(ftp, name + "/index.html"):
                return
    raise Refused("Корень FTP не похож на эту игру: " + ", ".join(sorted(root)[:10]) +
                  ". Ничего не удалено.")


def remove(ftp, path, kind):
    """Delete a tree. A symlink is unlinked, never entered."""
    if kind == "dir":
        for name, child in entries(ftp, path).items():
            if name.startswith("."):
                print("Удаляется скрытый файл:", path + "/" + name)
            remove(ftp, path + "/" + name, child)
        ftp.rmd(path)
    else:
        ftp.delete(path)


def fetch(path, attempts=3):
    url = SITE + quote(path) + "?v=" + secrets.token_hex(8)
    for attempt in range(1, attempts + 1):
        try:
            with urlopen(Request(url, headers={"Cache-Control": "no-cache"}), timeout=45) as response:
                if path.endswith(".avif") and response.headers.get_content_type() != "image/avif":
                    raise OSError("Для снимка нужен тип image/avif: " + path)
                return response.read()
        except HTTPError as error:
            if error.code == 404 or attempt == attempts:
                raise
        except OSError:
            if attempt == attempts:
                raise
        time.sleep(attempt)


def verify(files):
    def check(item):
        path, data = item
        if hashlib.sha256(fetch(path)).digest() != hashlib.sha256(data).digest():
            raise IOError("Файл на сайте отличается от локального: " + path)

    with ThreadPoolExecutor(6) as pool:
        list(pool.map(check, files.items()))


def next_code():
    codes = [PUBLISHED, load_state().get("versionCode", 0)]
    for path in android.OUTPUT.glob("*.apk"):
        try:
            codes.append(release(path.read_bytes())["versionCode"])
        except Exception as error:  # Early local builds have no version header.
            print("Пропущен", path.name, "-", error)
    try:
        codes.append(release(fetch(TARGET))["versionCode"])
    except HTTPError as error:
        if error.code != 404:
            raise
    return 1 + max(codes)


def publish_tree(ftp, files):
    """Upload beside the live site, then swap the two with renames."""
    old = [name for name in entries(ftp) if ours(name)]
    token = secrets.token_hex(8)
    stage, trash = STAGE + token, TRASH + token
    ftp.mkd(stage)
    folders = {""}
    # index.html goes first: it marks the folder as this game if the upload is cut off.
    for path in sorted(files, key=lambda p: (p != "index.html", p)):
        parts = path.split("/")[:-1]
        for depth in range(1, len(parts) + 1):
            folder = "/".join(parts[:depth])
            if folder not in folders:
                ftp.mkd(stage + "/" + folder)
                folders.add(folder)
        upload(ftp, stage + "/" + path, files[path])
    # Proves that this FTP folder is what the site serves, before anything is touched.
    try:
        served = fetch(stage + "/index.html")
    except HTTPError as error:
        served = None
        if error.code != 404:
            raise
    if served != files["index.html"]:
        remove(ftp, stage, "dir")
        raise Refused("Сайт " + SITE + " не отдаёт файлы из этой папки FTP. Ничего не удалено.")
    for name in old:
        remove(ftp, name, entries(ftp)[name])

    ftp.mkd(trash)
    live = entries(ftp)
    fresh = {path.split("/")[0] for path in files}
    names = [n for n in live if n not in KEEP and n not in (stage, trash)]
    # Leftovers first and index.html last: if the server refuses to move something,
    # it happens while the old site is still complete.
    for name in sorted(names, key=lambda n: (n == "index.html", n in fresh, n)):
        try:
            ftp.rename(name, trash + "/" + name)
        except ftplib.error_perm as error:
            if not name.startswith("."):
                raise
            print("Сервер не дал удалить скрытый файл:", name, "-", error)
            continue
        if name.startswith("."):
            print("Удаляется скрытый файл:", name)
    for name in sorted(entries(ftp, stage), key=lambda n: (n == "index.html", n)):
        try:
            ftp.rename(stage + "/" + name, name)
        except ftplib.error_perm as error:
            if not name.startswith("."):
                raise
            # A hidden file the server protects must not stop the game from moving in.
            print("Сервер не дал заменить скрытый файл:", name, "-", error)
            ftp.delete(stage + "/" + name)
    ftp.rmd(stage)
    remove(ftp, trash, "dir")


def finish_release(pending, apk=None):
    """A failed GitHub upload can resume from the verified site without a new build."""
    sha, code, version = pending["sha"], pending["code"], pending["version"]
    history = git("show", sha + ":CHANGELOG.md")
    if apk is None:
        print("Продолжение публикации GitHub Releases", sha)
        apk = fetch(TARGET)
        if hashlib.sha256(apk).hexdigest() != pending["apk"]:
            raise Refused("Для продолжения публикации требуется проверенный APK этого выпуска")
        verify({"CHANGELOG.md": history})
        check_apk(apk, version, code, {"src/game/updates.js": git("show", sha + ":src/game/updates.js")})
    print("Публикация GitHub Releases", version, "versionCode", code)
    url = github_release.publish(git, sha, version, code, history, apk)
    print("Проверка GitHub без входа и скачивание APK", version)
    if github_release.verify_public(sha, version, code, history, pending["apk"], len(apk), wait=True) != url:
        raise Refused("Ссылка на последний выпуск GitHub не совпадает с опубликованной")
    print("Сверен релиз GitHub", url)
    save_state(commit=sha, versionCode=code, version=version, apk=pending["apk"],
               source="git", githubPending=None, githubRelease=url)
    print("Готово:", SITE, version, "versionCode", code, "APK", pending["apk"])


def deploy(from_head, sha):
    check_tools()
    source = committed(sha) if from_head else nullcontext(android)
    with source as builder:
        print("Проверка FTP...")
        with session() as ftp:
            guard(ftp)
        code = next_code()
        files = dict(builder.web_files())
        version = builder.game_version()
        if from_head and version_in_git(sha) != version:
            raise Refused("В сборке и в Git разные версии")
        history = git("show", sha + ":CHANGELOG.md") if from_head else (REPO / "CHANGELOG.md").read_bytes()
        print("Сборка APK", version, "versionCode", code)
        apk = builder.build(code, version, files).read_bytes()
    check_apk(apk, version, code, files)
    if from_head:
        confirm_remote(sha)
    # game_version() has validated the fixed XX.XX format for this build.
    payload = {**files, TARGET: apk, "CHANGELOG.md": history, ".htaccess": HTACCESS % version.encode("ascii")}
    # Reserved before the server changes, so an interrupted run can never reuse it.
    save_state(versionCode=code)
    print("Загрузка файлов:", len(payload))
    with session() as ftp:
        guard(ftp)
        publish_tree(ftp, payload)
    print("Проверка по HTTPS...")
    # Apache never serves .htaccess itself, the other files are compared byte by byte.
    verify({path: data for path, data in payload.items() if path != ".htaccess"})
    digest = hashlib.sha256(apk).hexdigest()
    if from_head:
        pending = dict(sha=sha, code=code, version=version, apk=digest)
        save_state(githubPending=pending)
        confirm_remote(sha)
        print("Сверены origin/main, CHANGELOG.md, сайт и APK", sha, version, "файлов игры", len(files))
        pending_files()
        finish_release(pending, apk)
        return
    save_state(commit=sha, versionCode=code, version=version, apk=digest, source="worktree",
               githubPending=None, githubRelease=None)
    print("Готово:", SITE, version, "versionCode", code, "APK", digest)


def notify(message):
    script = ('on run argv\ndisplay notification (item 1 of argv) with title "Sea Stack Sprint" '
              'sound name "Basso"\nend run')
    subprocess.run(["/usr/bin/osascript", "-e", script, message], check=False)


def start_background():
    STATE_DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
    with open(STATE_DIR / "deploy.log", "a") as log:
        subprocess.Popen([sys.executable, "-B", "-u", str(Path(__file__).resolve()), "--auto"],
                         cwd=str(REPO), stdin=subprocess.DEVNULL, stdout=log, stderr=log,
                         start_new_session=True)
    print("Коммит отправляется в GitHub и на сайт в фоне, журнал", STATE_DIR / "deploy.log")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--hook", action="store_true", help="Called by git after a commit")
    mode.add_argument("--auto", action="store_true", help="Background deploy of HEAD")
    mode.add_argument("--status", action="store_true", help="Compare GitHub, site, APK and local files without deploying")
    parser.add_argument("--files", action="store_true", help="List local paths with --status")
    args = parser.parse_args(argv)
    if args.files and not args.status:
        parser.error("--files requires --status")
    os.umask(0o077)
    # A hook inherits variables that would tie git to the commit in progress.
    for name in subprocess.check_output(["git", "rev-parse", "--local-env-vars"]).decode().split():
        os.environ.pop(name, None)
    if args.hook:
        start_background()  # It pushes, then deploys if there is anything new.
        return 0
    setup_path()
    if args.status:
        try:
            return publication_status(args.files)
        except Exception as error:
            print("Проверка не пройдена:", error, file=sys.stderr)
            return 1
    while True:
        with lock(wait=args.auto) as free:
            if not free:
                print("Публикация уже выполняется.")
                return 1
            try:
                sha = head_sha()
                print(time.strftime("=== %Y-%m-%d %H:%M:%S"), "HEAD" if args.auto else "рабочая папка", sha)
                if args.auto:
                    push(sha)
                    pending = load_state().get("githubPending")
                    if pending:
                        finish_release(pending)
                if not args.auto or due(sha):
                    deploy(args.auto, sha)
            except (Exception, SystemExit, KeyboardInterrupt) as error:
                if not isinstance(error, Refused):
                    traceback.print_exc()
                print("ОШИБКА:", error, file=sys.stderr)
                if args.auto:
                    notify("Публикация не удалась: " + str(error)[:180])
                return 1
        # Checked again after the lock is released: a commit made meanwhile saw it taken.
        if head_sha() == sha:
            return 0
        args.auto = True


if __name__ == "__main__":
    sys.exit(main())
