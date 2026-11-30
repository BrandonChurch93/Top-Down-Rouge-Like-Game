"""Shared Round 6 paths and atomic, idempotent file helpers."""
import re
import os
import sys
from pathlib import Path
from contextlib import contextmanager
import fcntl

HERE = Path(__file__).resolve().parent
PACKAGED = HERE.name == "run-tools"
ROOT = HERE.parents[2] if PACKAGED else HERE.parents[1]
sys.path.insert(0, str(ROOT / "r5/tools"))
from common5 import atomic, digest, mt, read, statkey, write  # noqa: E402,F401

RUN = Path(os.environ.get("R6_RUN", HERE if PACKAGED else ROOT / "r6")).resolve()
REPO = Path(os.environ.get("R6_REPO", (Path.cwd() if (Path.cwd() / "references").is_dir() else ROOT)
                          if PACKAGED else ROOT / "game")).resolve()
SITE = Path(os.environ.get("R6_SITE", ROOT / "rr6-deploy")).resolve()
PREFIX = "Rouge lite Game - Round 6"
TAKE = re.compile(r"(?P<pic>(?:PL-)?[A-Z][A-Za-z0-9-]*?(?:_[a-z0-9]+)*)_t(?P<take>[1-9]\d*)")
GROUPS = {1: "Made by code", 2: "The bodies", 3: "The attack strips", 4: "The screens"}


def group(t):
    if t["nocode_plate"] or t["group"] in ("marks", "other"):
        return 1
    return {"strips": 3, "screens": 4}.get(t["group"], 2)


@contextmanager
def lock(run):
    state = run / "state"
    state.mkdir(parents=True, exist_ok=True)
    with (state / ".pipeline6.lock").open("a") as fd:
        fcntl.flock(fd, fcntl.LOCK_EX)
        yield
