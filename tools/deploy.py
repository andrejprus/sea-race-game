#!/usr/bin/env python3
"""Rebuild the APK and replace the whole public site with the game, over FTPS, without questions.

Without flags the working directory is deployed (deploy.command). The git
post-commit hook runs --hook, which starts --auto in the background after every
commit; --auto pushes main to origin and ships HEAD, then repeats while newer
commits have arrived.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager, nullcontext
import fcntl
import ftplib
import hashlib
import io
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import traceback
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

import android
from android_publish import SITE, TARGET, connect, release, upload

EVERY = 1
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
# load. An already-open browser can see the published version in its normal
# photo responses. The APK ignores this file.
HTACCESS = b"""<IfModule mod_headers.c>
Header set Cache-Control "no-store, no-cache, must-revalidate, max-age=0"
Header set Pragma "no-cache"
Header set Expires "0"
Header set X-Sea-Race-Version "%s"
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


def due():
    """Commits since the last deployed one. Inactive before the first successful deploy."""
    last = load_state().get("commit")
    if not last:
        return False
    try:
        count = subprocess.check_output(["git", "-C", str(REPO), "rev-list", "--count", last + "..HEAD"],
                                        stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError:
        return True  # The deployed commit was rewritten and is gone.
    return int(count) >= EVERY


def push():
    """Send main to origin. A failure is reported but never stops the deploy."""
    if git("rev-parse", "--abbrev-ref", "HEAD").decode().strip() != "main" or \
            "origin" not in git("remote").decode().split():
        return
    done = subprocess.run(["git", "-C", str(REPO), "push", "origin", "main"],
                          env={**os.environ, "GIT_TERMINAL_PROMPT": "0"},
                          stdin=subprocess.DEVNULL, capture_output=True, text=True)
    print(done.stderr.strip())
    if done.returncode:
        notify("git push не удался: " + done.stderr.strip()[-160:])


@contextmanager
def lock():
    STATE_DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
    with open(STATE_DIR / "deploy.lock", "w") as handle:
        try:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            yield False
            return
        yield True


@contextmanager
def committed(sha):
    """Point the builder at the files of one commit, kept only for the duration of the build."""
    archive = git("archive", "--format=tar", sha, "--", "index.html", "assets", "src", "styles",
                  "android", "tools", "CHANGELOG.md", "AGENTS.md")
    previous = android.ROOT, android.ANDROID
    with tempfile.TemporaryDirectory(prefix="searace-deploy-") as folder:
        root = Path(folder)
        with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
            for member in tar:
                if member.isfile():
                    path = root / member.name
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_bytes(tar.extractfile(member).read())
        android.ROOT, android.ANDROID = root, root / "android"
        try:
            yield
        finally:
            android.ROOT, android.ANDROID = previous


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


def deploy(from_head):
    check_tools()
    sha = head_sha()
    source = committed(sha) if from_head else nullcontext()
    with source:
        print("Проверка FTP...")
        with session() as ftp:
            guard(ftp)
        code = next_code()
        files = dict(android.web_files())
        version = android.game_version()
        print("Сборка APK", version, "versionCode", code)
        apk = android.build(code, version, files).read_bytes()
    # game_version() has validated the fixed XX.XX format for this build.
    payload = {**files, TARGET: apk, ".htaccess": HTACCESS % version.encode("ascii")}
    # Reserved before the server changes, so an interrupted run can never reuse it.
    save_state(versionCode=code)
    print("Загрузка файлов:", len(payload))
    with session() as ftp:
        guard(ftp)
        publish_tree(ftp, payload)
    print("Проверка по HTTPS...")
    # Apache never serves .htaccess itself, the other files are compared byte by byte.
    verify({path: data for path, data in payload.items() if path != ".htaccess"})
    save_state(commit=sha, versionCode=code)
    print("Готово:", SITE, version, "versionCode", code, "APK", hashlib.sha256(apk).hexdigest())


def notify(message):
    script = ('on run argv\ndisplay notification (item 1 of argv) with title "Sea Stack Sprint" '
              'sound name "Basso"\nend run')
    subprocess.run(["/usr/bin/osascript", "-e", script, message], check=False)


def start_background():
    STATE_DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
    with open(STATE_DIR / "deploy.log", "a") as log:
        subprocess.Popen([sys.executable, "-u", str(Path(__file__).resolve()), "--auto"],
                         cwd=str(REPO), stdin=subprocess.DEVNULL, stdout=log, stderr=log,
                         start_new_session=True)
    print("Коммит отправляется в GitHub и на сайт в фоне, журнал", STATE_DIR / "deploy.log")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--hook", action="store_true", help="Called by git after a commit")
    mode.add_argument("--auto", action="store_true", help="Background deploy of HEAD")
    args = parser.parse_args(argv)
    os.umask(0o077)
    # A hook inherits variables that would tie git to the commit in progress.
    for name in subprocess.check_output(["git", "rev-parse", "--local-env-vars"]).decode().split():
        os.environ.pop(name, None)
    if args.hook:
        start_background()  # It pushes, then deploys if there is anything new.
        return 0
    setup_path()
    if args.auto:
        push()
    while True:
        with lock() as free:
            if not free:
                # The running deploy checks for newer commits after it finishes.
                print("Публикация уже выполняется.")
                return 0 if args.auto else 1
            if args.auto and not due():
                return 0
            print(time.strftime("=== %Y-%m-%d %H:%M:%S"), "HEAD" if args.auto else "рабочая папка")
            try:
                deploy(args.auto)
            except (Exception, SystemExit, KeyboardInterrupt) as error:
                if not isinstance(error, Refused):
                    traceback.print_exc()
                print("ОШИБКА:", error, file=sys.stderr)
                if args.auto:
                    notify("Публикация не удалась: " + str(error)[:180])
                return 1
        # Checked again after the lock is released: a commit made meanwhile saw it taken.
        if not due():
            return 0
        args.auto = True
        push()


if __name__ == "__main__":
    sys.exit(main())
