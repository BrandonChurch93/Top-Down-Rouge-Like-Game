#!/usr/bin/env python3
"""List what breaks this repo's writing style in Markdown files.

It lists, by line number: long dashes, exclamation marks outside quotation marks
(inside them they may be Brandon's), italics, emojis, nested bullets and times
given in UTC. Lines inside code fences are skipped.

Usage, from the repo's root:
    python3 research/round5/audit-scripts/style_check.py <files>
Exit code 1 if anything is listed.
"""
import re
import sys


def check(path):
    t = open(path, encoding='utf-8').read()
    lines = t.split('\n')
    incode = False
    issues = {'emdash': [], 'endash': [], 'excl': [], 'italic': [], 'emoji': [], 'nested': [], 'utc': []}
    for i, l in enumerate(lines, 1):
        if l.strip().startswith('```'):
            incode = not incode
            continue
        if incode:
            continue
        # drop what is inside quotation marks: an exclamation mark there may be his
        lq = re.sub(r'"[^"\n]*"', '""', l.replace('\u201c', '"').replace('\u201d', '"'))
        if '\u2014' in lq:
            issues['emdash'].append(i)
        if '\u2013' in lq:
            issues['endash'].append(i)
        if '!' in re.sub(r'!\[', '', lq):
            issues['excl'].append(i)
        # italics: *text* or _text_ that is not bold and not in code marks
        l2 = re.sub(r'`[^`]*`', '', lq)
        l2 = re.sub(r'\*\*[^*]+\*\*', '', l2)
        if re.search(r'(?<![\*\w])\*[^\s*][^*\n]*\*(?!\*)', l2):
            issues['italic'].append(i)
        if re.search(r'(?<![\w/])_[^\s_][^_\n]*_(?![\w/])', l2):
            issues['italic'].append(i)
        if re.search(r'[\U0001F300-\U0001FAFF\u2600-\u27BF]', lq):
            issues['emoji'].append(i)
        if re.match(r'^\s+([-*]|\d+\.)\s', l):
            issues['nested'].append(i)
        if re.search(r'\bUTC\b', lq):
            issues['utc'].append(i)
    print(f'== {path}: {len(lines)} lines, {len(t)} bytes')
    n = 0
    for k, v in issues.items():
        if v:
            n += len(v)
            print(f'   {k}: {len(v)} lines, first {v[:12]}')
    return n


if __name__ == '__main__':
    sys.exit(1 if sum(check(p) for p in sys.argv[1:]) else 0)
