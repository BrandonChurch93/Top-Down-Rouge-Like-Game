#!/usr/bin/env python3
"""Builds both forms of each row from one source, src/LR<n>.txt (P2C-132).
Sections: @@POINT, @@RULING, @@WHY, @@SUMMARY, @@WHYSUM; one sentence group per line.
  rulings/LR<n>.md  the row whole: `# LR<n>. <title>`, one sentence, `## Ruling`, `## Why`.
                    A numbered part `(n) ...` is a block of its own; each further line of it is a list line `- ...`.
                    In `## Why` each line of the source is a paragraph of its own.
  rows.md           the table row: Point, the summary (1,500 characters at most), the short Why; both end with the pointer.
The words of the file are the source's lines, unchanged. Stops if a cell holds a pipe or is empty.

Later rulings (ROWS-LATE-TASK.md): src/LR<n>.txt stays the row as closed, and each later ruling or mail is one
step file, src/LR<n>.steps/<nn>-<name>.txt, laid in by file name's order. A step is blocks, each led by a line:
  @@INPART RULING (17)   the lines go to the end of part (17)
  @@NEWPART RULING       the lines are a new part at the end of the Ruling; the first is its head `(n) ...`
  @@AFTER <SECTION>      the first line names a line of the section by its beginning; the rest go after it
  @@WHY                  the lines go to the Why, before the UNKNOWN line
  @@CHANGE <SECTION>     two lines: a line by its beginning, and the line that takes its place (the old one grown)
  @@REPLACE <SECTION>    the same, and the old line whole joins the refused list: it may stand nowhere any more
  @@REFUSE               each line is a sentence that may stand nowhere any more
  @@DELETE <SECTION>     each line names, by its beginning, one line that leaves; it joins the refused list
  @@APPEND <SECTION>     two lines: a line by its beginning, and a sentence that is set behind it (nothing leaves)
  @@WHOLE <SECTION>      the lines are the whole section from now (SUMMARY, WHYSUM)
A name that fits no line, or more than one, stops the build. A later ruling is one more step file."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SENTENCE = 'This is row LR%d of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded.'
SECTIONS = ('POINT', 'RULING', 'WHY', 'SUMMARY', 'WHYSUM')

def source(n):
    t = open(os.path.join(HERE, 'src', 'LR%d.txt' % n), encoding='utf-8').read()
    m = re.match(r'@@POINT\n(.*?)\n@@RULING\n(.*?)\n@@WHY\n(.*?)\n@@SUMMARY\n(.*?)\n@@WHYSUM\n(.*)\Z', t, re.S)
    if not m:
        sys.exit('LR%d: sections not found' % n)
    d = {}
    for name, c in zip(SECTIONS, m.groups()):
        lines = [l.strip() for l in c.strip().split('\n') if l.strip()]
        if not lines or any('|' in l for l in lines):
            sys.exit('LR%d: a pipe in a cell, or an empty cell (%s)' % (n, name))
        d[name] = lines
    REFUSED[n] = []
    sd = os.path.join(HERE, 'src', 'LR%d.steps' % n)
    for f in (sorted(os.listdir(sd)) if os.path.isdir(sd) else []):
        if f.endswith('.txt'):
            step(n, d, f, open(os.path.join(sd, f), encoding='utf-8').read())
    for name in SECTIONS:
        if not d[name] or any('|' in l for l in d[name]):
            sys.exit('LR%d: a pipe in a cell, or an empty cell (%s) after the steps' % (n, name))
    return d

REFUSED = {}                        # row number: the sentences the later rulings took out (the check refuses them)
UNKNOWN_LINE = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'

def find(n, f, lines, start):
    hit = [i for i, l in enumerate(lines) if l.startswith(start)]
    if len(hit) != 1:
        sys.exit('LR%d, step %s: %d lines begin "%s"' % (n, f, len(hit), start[:70]))
    return hit[0]

def step(n, d, f, text):
    blocks, cur = [], None
    for l in text.split('\n'):
        l = l.strip()
        if l.startswith('@@'):
            cur = [l[2:].split(None, 2), []]; blocks.append(cur)
        elif l and not l.startswith('#') and cur is not None:
            cur[1].append(l)
    for head, lines in blocks:
        op = head[0]
        sec = head[1] if len(head) > 1 else ''
        if op != 'REFUSE' and not lines:
            sys.exit('LR%d, step %s: an empty block %s' % (n, f, ' '.join(head)))
        if op == 'REFUSE':
            REFUSED[n] += lines
        elif op == 'WHY':
            i = find(n, f, d['WHY'], UNKNOWN_LINE)
            d['WHY'][i:i] = lines
        elif op == 'WHOLE' and sec in ('SUMMARY', 'WHYSUM'):
            d[sec] = lines
        elif op == 'NEWPART' and sec == 'RULING':
            want = 1 + len([l for l in d['RULING'] if re.match(r'\(\d+\) ', l)])
            if not lines[0].startswith('(%d) ' % want):
                sys.exit('LR%d, step %s: the new part is not (%d)' % (n, f, want))
            d['RULING'] += lines
        elif op == 'INPART' and sec == 'RULING' and len(head) == 3:
            i = find(n, f, d['RULING'], head[2] + ' ') + 1
            while i < len(d['RULING']) and not re.match(r'\(\d+\) ', d['RULING'][i]):
                i += 1
            d['RULING'][i:i] = lines
        elif op == 'AFTER' and sec in d and len(lines) > 1:
            i = find(n, f, d[sec], lines[0]) + 1
            d[sec][i:i] = lines[1:]
        elif op in ('CHANGE', 'REPLACE') and sec in d and len(lines) == 2:
            i = find(n, f, d[sec], lines[0])
            if op == 'REPLACE':
                REFUSED[n].append(d[sec][i])
            d[sec][i] = lines[1]
        elif op == 'APPEND' and sec in d and len(lines) == 2:
            i = find(n, f, d[sec], lines[0])
            d[sec][i] = d[sec][i] + ' ' + lines[1]
        elif op == 'DELETE' and sec in d:
            # each line of the block is the beginning of one line that leaves; the check refuses it from then on
            for start in lines:
                i = find(n, f, d[sec], start)
                REFUSED[n].append(d[sec].pop(i))
        else:
            sys.exit('LR%d, step %s: a block I cannot read: %s' % (n, f, ' '.join(head)))

def cell(lines):
    return ' '.join(lines)

def whole_file(n, d):
    out = ['# LR%d. %s' % (n, cell(d['POINT'])), '', SENTENCE % n, '', '## Ruling', '']
    head = []                       # the lines before part (1): one paragraph
    i = 0
    while i < len(d['RULING']) and not re.match(r'\(\d+\) ', d['RULING'][i]):
        head.append(d['RULING'][i]); i += 1
    if head:
        out += [cell(head), '']
    for l in d['RULING'][i:]:
        if re.match(r'\(\d+\) ', l):
            if out[-1] != '':
                out.append('')
            out += [l, '']
        else:
            out.append('- ' + l)
    if out[-1] != '':
        out.append('')
    out += ['## Why', '']
    for l in d['WHY']:
        out += [l, '']
    return '\n'.join(out)

if __name__ == '__main__':
    rows = []
    os.makedirs(os.path.join(HERE, 'rulings'), exist_ok=True)
    for n in (491,):
        d = source(n)
        open(os.path.join(HERE, 'rulings', 'LR%d.md' % n), 'w', encoding='utf-8').write(whole_file(n, d))
        rows.append('| LR%d | %s | %s | %s |' % (n, cell(d['POINT']), cell(d['SUMMARY']), cell(d['WHYSUM'])))
        print('LR%d: whole %d characters in one line as a row; summary %d; short Why %d' % (
            n, len('| LR%d | %s | %s | %s |' % (n, cell(d['POINT']), cell(d['RULING']), cell(d['WHY']))),
            len(cell(d['SUMMARY'])), len(cell(d['WHYSUM']))))
    open(os.path.join(HERE, 'rows.md'), 'w', encoding='utf-8').write('\n'.join(rows) + '\n')
