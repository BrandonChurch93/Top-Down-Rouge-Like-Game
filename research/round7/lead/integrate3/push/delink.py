#!/usr/bin/env python3
"""delink.py [--apply] : in the worktree, give every tracked text file under research/round7/ its own copy.

Why: stage_push.py lays files as hard links to the helpers' and the lead's sources. A source that is
written in place then changes the tracked file in the worktree, and the assembler's script stops on a
changed tracked file outside the plan's paths (and its patch would carry the change). After this script
the worktree's text files no longer follow their sources. Pictures stay linked (no one rewrites them).
Then: git checkout -- <the files that differ from HEAD>, so that the worktree is HEAD again.
Later stage_push.py --apply lays the changed sources again for the last commit.
"""
import os, sys, subprocess, shutil
WT = '/tmp/dk_integrate'
PICS = ('.png', '.jpg', '.jpeg', '.webp', '.gif')
apply = '--apply' in sys.argv
out = subprocess.check_output(['git', '-C', WT, 'ls-files', '-z', 'research/round7'])
files = [f for f in out.decode('utf-8', 'surrogateescape').split('\0') if f]
n = b = pics = single = 0
for f in files:
    p = os.path.join(WT, f)
    try:
        st = os.lstat(p)
    except FileNotFoundError:
        continue
    if f.lower().endswith(PICS):
        pics += 1
        continue
    if st.st_nlink < 2:
        single += 1
        continue
    n += 1
    b += st.st_size
    if apply:
        t = p + '.delink.tmp'
        shutil.copy2(p, t)
        os.replace(t, p)
T = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True, text=True).strip()
print('%s at %s MT: tracked under research/round7/ %d; pictures left linked %d; text already its own copy %d; text %s %d files, %.1f MB'
      % ('APPLIED' if apply else 'DRY', T, len(files), pics, single, 'given its own copy' if apply else 'that would get its own copy', n, b / 1e6))
