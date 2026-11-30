"""Shared Round 5 paths, lock, and deterministic atomic writes."""
from contextlib import contextmanager
import fcntl
from hashlib import sha256
import json
import os
from pathlib import Path
import tempfile
from zoneinfo import ZoneInfo
from datetime import datetime

ROOT = Path(__file__).resolve().parents[2]
R5 = ROOT / "r5"
PREFIX = "Rouge lite Game - Round 5"


def read(path, default=None):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default


def encoded(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()


def digest(obj):
    return sha256(encoded(obj)).hexdigest()


def statkey(path):
    try:
        s = path.stat()
        return [s.st_size, s.st_mtime_ns, s.st_ino]
    except FileNotFoundError:
        return None


def atomic(path, writer, unchanged=False, mode=0o644):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.")
    os.close(fd)
    tmp = Path(tmp)
    try:
        writer(tmp)
        if unchanged and path.exists() and path.read_bytes() == tmp.read_bytes():
            return False
        if mode is not None:
            tmp.chmod(mode)
        tmp.replace(path)
        return True
    finally:
        tmp.unlink(missing_ok=True)


def write(path, obj, prefix="", suffix="\n"):
    raw = prefix.encode() + encoded(obj) + suffix.encode()
    if path.is_file() and path.read_bytes() == raw:
        return False
    return atomic(path, lambda tmp: tmp.write_bytes(raw))


@contextmanager
def lock(run):
    state = run / "state"
    state.mkdir(parents=True, exist_ok=True)
    with (state / ".pipeline5.lock").open("a") as file:
        fcntl.flock(file, fcntl.LOCK_EX)
        yield


def mt():
    return datetime.now(ZoneInfo("America/Boise")).strftime("%b %-d, %Y, %-I:%M %p MT")
