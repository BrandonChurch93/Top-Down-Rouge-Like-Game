#!/usr/bin/env python3
"""recf.py <writer> '<time MT>' : read ready4/<writer>.txt (the mail word for word), record it with /tmp/farm/r4/rec4.py (no shell quoting)."""
import sys, subprocess, os
who, t = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
txt = open(os.path.join(H, who + '.txt'), encoding='utf-8').read().strip()
print(subprocess.run(['python3', '/tmp/farm/r4/rec4.py', who, t, txt], capture_output=True, text=True).stdout.strip())
