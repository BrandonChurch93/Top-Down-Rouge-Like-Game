#!/usr/bin/env python3
"""fill_and_check.py <mail file> <deadline text> [<clock text>] : fill the slots @DEADLINE@ and @NOW@ in place, then check the mail.
Prints three lines: BAD <n> <list>, LEN <chars>, DL <slots left>. Exit 1 if BAD is not 0 or a slot is left.
BAD counts characters above 126, control characters other than the line feed, and the double quote.
Project Planner, Dec 2, 2026. Standard library only."""
import sys

path, deadline = sys.argv[1], sys.argv[2]
now = sys.argv[3] if len(sys.argv) > 3 else None
s = open(path, encoding='utf-8').read()
s = s.replace('@DEADLINE@', deadline)
if now:
    s = s.replace('@NOW@', now)
open(path, 'w', encoding='utf-8').write(s)
bad = sorted({c for c in s if ord(c) > 126 or (ord(c) < 32 and c != '\n') or c == '"'})
left = s.count('@DEADLINE@') + s.count('@NOW@')
print('BAD', len(bad), [hex(ord(c)) for c in bad])
print('LEN', len(s))
print('DL', left)
sys.exit(1 if bad or left else 0)
