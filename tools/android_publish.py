"""Publish the signed game to the configured site over explicit FTPS."""
import ftplib
import hashlib
import io
import json
from pathlib import Path
import secrets
import ssl
import subprocess
from urllib.request import Request, urlopen
import zipfile

SITE = "https://searace.prus.dev/"
TARGET = "downloads/sea-stack-sprint.apk"


def connect():
    settings = json.loads((Path.home() / ".codex/sea-race-game/server.json").read_text())
    key = settings["keychain"]
    ftp = ftplib.FTP_TLS(settings["host"], context=ssl.create_default_context(), timeout=45)
    secret = subprocess.check_output(["/usr/bin/security", "find-generic-password",
                                      "-a", key["account"], "-s", key["service"], "-w"])
    ftp.login(settings["login"], secret.decode().rstrip("\n"))
    ftp.prot_p()
    return ftp


def upload(ftp, path, data):
    temporary = path + "." + secrets.token_hex(8) + ".part"
    ftp.storbinary("STOR " + temporary, io.BytesIO(data), blocksize=65536)
    try:
        if ftp.size(temporary) != len(data):
            raise IOError("Incomplete transfer")
        ftp.rename(temporary, path)
    except Exception:
        ftp.delete(temporary)
        raise


def release(data):
    with zipfile.ZipFile(io.BytesIO(data)) as apk:
        entry = apk.infolist()[0]
        if entry.filename != "assets/release.json" or entry.compress_type != zipfile.ZIP_STORED:
            raise ValueError("Missing version header")
        return json.loads(apk.read(entry))


def publish(path):
    data = path.read_bytes()
    version = release(data)
    with connect() as ftp:
        if "downloads" not in ftp.nlst():
            ftp.mkd("downloads")
        if any(Path(name).name == Path(TARGET).name for name in ftp.nlst("downloads")):
            with urlopen(Request(SITE + TARGET, headers={"Cache-Control": "no-cache"}), timeout=45) as r:
                previous = release(r.read())
            if previous["versionCode"] >= version["versionCode"]:
                raise ValueError(f'Increase versionCode above {previous["versionCode"]}')
        upload(ftp, TARGET, data)
    with urlopen(Request(SITE + TARGET, headers={"Cache-Control": "no-cache"}), timeout=45) as r:
        if r.read() != data:
            raise IOError("Published APK differs from the signed build")
    print(SITE + TARGET, version["versionName"], hashlib.sha256(data).hexdigest())
