#!/usr/bin/env python3
"""sections.py: cut SOUND.md into its sections by heading. Checker's own."""
import re, os
def load_md(folder):
    with open(os.path.join(folder, 'SOUND.md'), encoding='utf-8') as fh:
        return fh.read().split('\n')
def sections(lines):
    """returns list of (key, title, first_line_no, last_line_no) with 1-based line numbers;
    key is the number of the heading: '3', '4.3', '9.5' ..."""
    heads = []
    for i, ln in enumerate(lines, start=1):
        m = re.match(r'^(#{2,3}) (\d+(?:\.\d+)?)\.? (.*)$', ln)
        if m:
            heads.append((m.group(2), m.group(3), i, len(m.group(1))))
    out = []
    for n, (k, t, i, lv) in enumerate(heads):
        j = heads[n + 1][2] - 1 if n + 1 < len(heads) else len(lines)
        out.append((k, t, i, j))
    return out
def sec_lines(lines, secs, key):
    """the lines of one section (a level-2 section includes only its own lines up to its first
    sub-heading; ask for the sub-sections apart)"""
    for k, t, i, j in secs:
        if k == key:
            return [(n, lines[n - 1]) for n in range(i, j + 1)]
    return []
NUM = re.compile(r'(?<![\w.])-?\d[\d,]*(?:\.\d+)?(?![\w])|(?<![\w.])\d[\d,]*(?:\.\d+)?(?=%|s\b)')
def to_num(tok):
    t = tok.replace(',', '')
    return float(t) if '.' in t else int(t)
