#!/usr/bin/env python3
"""plancopy.py: where the plan lies. Ruling SND-17 of Project Planner (Dec 2, 2026, 1:07 PM MT): the plan as pushed is
commit 5cf695e2 and lies at /tmp/plan_5cf695e2/ (PLAN.md, README.md, game-plan/). The older copy /tmp/lead_cite/tree/
is not the plan as pushed. DK_PLAN=<folder> points the checks at another copy (used once, to compare the two).
Paths of the repo outside the new copy (references/, research/) are read from the working tree /tmp/dk_integrate,
and only when that tree is at the commit and clean; nothing there is ever changed."""
import os, subprocess
NEW = '/tmp/plan_5cf695e2'
OLD = '/tmp/lead_cite/tree'
REPO = '/tmp/dk_integrate'
COMMIT = '5cf695e2'
TREE = os.environ.get('DK_PLAN', NEW).rstrip('/')
def repo_state():
    """(HEAD short, lines of git status --short) of the repo working tree; read only"""
    try:
        h = subprocess.run(['git', '-C', REPO, 'rev-parse', '--short=8', 'HEAD'], capture_output=True, text=True).stdout.strip()
        s = subprocess.run(['git', '-C', REPO, 'status', '--short'], capture_output=True, text=True).stdout.strip()
        return h, len([x for x in s.split('\n') if x.strip()])
    except Exception:
        return '', -1
def extra_files():
    """relative path -> absolute path, for the files the older copy held outside PLAN.md, README.md and game-plan/:
    read from the repo working tree when it is at the commit and clean (so the words are the commit's)."""
    out = {}
    if TREE != NEW:
        return out
    h, dirty = repo_state()
    if h != COMMIT or dirty != 0:
        return out
    for root, ds, fs in os.walk(OLD):
        for f in fs:
            rel = os.path.relpath(os.path.join(root, f), OLD)
            if not os.path.exists(os.path.join(NEW, rel)) and os.path.isfile(os.path.join(REPO, rel)):
                out[rel] = os.path.join(REPO, rel)
    return out
