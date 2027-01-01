"""Publish the already verified APK. A retry resumes its own draft only."""
import hashlib
import http.client
import json
import os
import re
import subprocess
import time
from contextlib import contextmanager
from urllib.parse import urljoin, urlsplit


REPOSITORY = "andrejprus/sea-race-game"
WEB = "https://github.com/" + REPOSITORY
API = "/repos/" + REPOSITORY


class ReleaseError(RuntimeError):
    pass


def credentials(git):
    # Never send credentials from a fork or a rewritten remote to another host.
    expected = (WEB + ".git").encode()
    if any(git("remote", "get-url", *opts, "origin").strip() != expected
           for opts in ((), ("--push",))):
        raise ReleaseError("GitHub Releases доступен только для исходного репозитория")
    result = subprocess.run(["git", "credential", "fill"],
                            input=f"url={WEB}.git\n\n".encode(), timeout=20,
                            env={**os.environ, "GIT_TERMINAL_PROMPT": "0"},
                            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    password = dict(line.split(b"=", 1) for line in result.stdout.splitlines()
                    if b"=" in line).get(b"password")
    if result.returncode or not password:
        raise ReleaseError("Git не предоставил доступ для публикации релиза")
    return password.decode()


def request(method, path, token=None, data=None, missing=False):
    # http.client does not follow redirects with the Authorization header.
    binary = isinstance(data, bytes)
    host = "uploads.github.com" if binary else "api.github.com"
    headers = {"User-Agent": "SeaStackSprint", "Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if binary:
        headers["Content-Type"] = "application/vnd.android.package-archive"
    elif data is not None:
        data = json.dumps(data, ensure_ascii=False).encode()
        headers["Content-Type"] = "application/json"
    conn = http.client.HTTPSConnection(host, timeout=180 if binary else 30)
    try:
        conn.request(method, API + path, data, headers)
        response = conn.getresponse()
        raw = response.read()
        if missing and response.status == 404:
            return None
        if response.status not in (200, 201):
            raise ReleaseError(f"GitHub Releases {method} {path}: HTTP {response.status}")
        return json.loads(raw)
    finally:
        conn.close()


def notes(history, sha, version, code, digest):
    if not re.fullmatch(r"[a-f0-9]{40}", sha) or not re.fullmatch(r"[0-9]{2}\.[0-9]{2}", version):
        raise ReleaseError("Недопустимый идентификатор выпуска")
    if not isinstance(code, int) or code < 1:
        raise ReleaseError("Недопустимый код APK")
    lines = history.decode("utf-8").splitlines()
    if f"**Текущая версия {version}**" not in lines:
        raise ReleaseError("Версия не совпадает с CHANGELOG.md")
    prefix = f"- **{version}** · "
    changes = [line[len(prefix):] for line in lines if line.startswith(prefix)]
    if not changes:
        raise ReleaseError("Нет записи в CHANGELOG.md для этого выпуска")
    return ("\n\n".join(changes) +
            f"\n\n[Играть в браузере](https://searace.prus.dev/) · "
            f"[История обновлений]({WEB}/blob/{sha}/CHANGELOG.md) · "
            f"[Коммит {sha[:7]}]({WEB}/commit/{sha})\n\n"
            f"Android · APK {code} · SHA-256 `{digest}`")


def check_asset(result, name, digest, size):
    if (result.get("name") != name or result.get("state") != "uploaded" or
            result.get("size") != size or result.get("digest") != "sha256:" + digest):
        raise ReleaseError("Файл APK в GitHub Releases не совпадает с установленным на сервере")


def verify(sha, version, code, history, digest, size, token=None):
    tag = f"v{version}-{code}"
    result = request("GET", "/releases/latest", token)
    if result["tag_name"] != tag:
        raise ReleaseError(f"GitHub Releases показывает {result['tag_name']}, ожидается {tag}")
    ref = request("GET", "/git/ref/tags/" + tag, token)["object"]
    if (result["draft"] or result["prerelease"] or ref.get("type") != "commit" or ref["sha"] != sha or
            result["body"].replace("\r\n", "\n") != notes(history, sha, version, code, digest)):
        raise ReleaseError("Тег или описание последнего релиза GitHub не совпадает с опубликованным коммитом")
    name = f"sea-stack-sprint-{version}-{code}.apk"
    assets = [item for item in result["assets"] if item["name"] == name]
    if len(assets) != 1:
        raise ReleaseError("В GitHub Releases отсутствует однозначный APK")
    check_asset(assets[0], name, digest, size)
    return WEB + "/releases/tag/" + tag


@contextmanager
def public_get(url):
    """Follow ordinary GitHub links without sending a token or logging signed URLs."""
    for _ in range(4):
        parsed = urlsplit(url)
        if parsed.scheme != "https" or parsed.netloc not in (
                "github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com"):
            raise ReleaseError("Недопустимый адрес загрузки GitHub")
        connection = http.client.HTTPSConnection(parsed.netloc, timeout=60)
        try:
            path = parsed.path + ("?" + parsed.query if parsed.query else "")
            connection.request("GET", path, headers={"User-Agent": "SeaStackSprint"})
            response = connection.getresponse()
            if response.status in (301, 302, 303, 307, 308) and response.getheader("Location"):
                url = urljoin(url, response.getheader("Location"))
                continue
            if response.status != 200:
                raise ReleaseError(f"Публичная ссылка GitHub вернула HTTP {response.status}")
            yield url, response
            return
        finally:
            connection.close()
    raise ReleaseError("Слишком много перенаправлений в GitHub Releases")


def verify_public(sha, version, code, history, digest, size, *, wait=False):
    """The anonymous API and the public link can lag behind the publisher's view."""
    delays = (0, 3, 7, 15, 30, 45, 60) if wait else (0,)
    for delay in delays:
        if delay:
            print(f"Повторная проверка GitHub без входа через {delay} с")
            time.sleep(delay)
        try:
            expected = verify(sha, version, code, history, digest, size)
            with public_get(WEB + "/releases/latest") as (url, _):
                if url != expected:
                    raise ReleaseError("Ссылка на последний выпуск GitHub ведёт на другую версию")
            asset = f"/releases/download/v{version}-{code}/sea-stack-sprint-{version}-{code}.apk"
            actual = hashlib.sha256()
            total = 0
            with public_get(WEB + asset) as (_, response):
                while total <= size:
                    chunk = response.read(min(1024 * 1024, size + 1 - total))
                    if not chunk:
                        break
                    total += len(chunk)
                    actual.update(chunk)
            if total != size or actual.hexdigest() != digest:
                raise ReleaseError("Скачанный без входа APK GitHub не совпадает с файлом на сайте")
            return expected
        except (ReleaseError, OSError, http.client.HTTPException) as error:
            # Retrying the public reads must never upload again or change a tag.
            reason = str(error) if isinstance(error, ReleaseError) else "Ошибка соединения с GitHub"
            if delay == delays[-1]:
                raise ReleaseError(reason) from None
            print(reason)


def publish(git, sha, version, code, history, apk):
    digest = hashlib.sha256(apk).hexdigest()
    tag = f"v{version}-{code}"
    name = f"sea-stack-sprint-{version}-{code}.apk"
    body = notes(history, sha, version, code, digest)
    token = credentials(git)
    spec = {"tag_name": tag, "name": f"Sea Stack Sprint {version} · APK {code}",
            "body": body, "target_commitish": sha, "draft": True, "prerelease": False}
    for attempt in range(3):
        try:
            current = request("GET", "/releases/tags/" + tag, token, missing=True)
            if not current:
                # Draft releases are not always returned by the tag endpoint.
                drafts = request("GET", "/releases?per_page=30", token)
                current = next((r for r in drafts if r["tag_name"] == tag), None)
            if not current:
                if request("GET", "/git/ref/tags/" + tag, token, missing=True):
                    raise ReleaseError("Уже существует тег без релиза " + tag)
                current = request("POST", "/releases", token, spec)
            if current["draft"]:
                if any(current[key] != value for key, value in spec.items()):
                    raise ReleaseError("Существующий черновик GitHub отличается от этой сборки")
                path = "/releases/" + str(int(current["id"]))
                assets = current["assets"]
                if not assets:
                    assets = [request("POST", path + "/assets?name=" + name, token, apk)]
                if len(assets) != 1:
                    raise ReleaseError("Лишние файлы в черновике релиза GitHub")
                check_asset(assets[0], name, digest, len(apk))
                request("PATCH", path, token, {"draft": False, "make_latest": "true"})
            return verify(sha, version, code, history, digest, len(apk), token)
        except (ReleaseError, OSError, http.client.HTTPException):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)
