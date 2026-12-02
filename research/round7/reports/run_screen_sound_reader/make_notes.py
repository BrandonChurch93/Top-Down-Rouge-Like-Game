#!/usr/bin/env python3
# Fills the byte sizes into NOTES.src.md and writes NOTES.md. Run: python3 make_notes.py
import re, os
s = open('NOTES.src.md', encoding='ascii').read()
s = re.sub(r'@@SIZE (\S+)@@', lambda m: format(os.path.getsize(m.group(1)), ','), s)
assert '@@' not in s
s.encode('ascii')
open('NOTES.md', 'w', encoding='ascii').write(s)
print('NOTES.md bytes:', len(s))
