#!/usr/bin/env python3
"""check_words.py <folder> <outdir>: checker one, point 4. His words.
Every passage in quotation marks in SOUND.md must stand word for word inside a quoted passage of the plan copy's
PLAN.md or of the lead's words files (BRANDON-WORDS-*.md, BRANDON-STORES-WORDS.md). A passage in quotation marks
that is found in none of them is listed: either the words are not his, or they are his and misquoted.
The date and time named beside each quote in SOUND.md is compared with the heading above the passage in the
words file. Writes words.tsv. Checker's own script."""
import sys, os, re, glob, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sections import load_md, sections
folder, outdir = sys.argv[1], sys.argv[2]
import plancopy
PLAN = os.path.join(plancopy.TREE, 'PLAN.md')
WDIR = '/home/user/workspace/dk_decisions/round7/lead/integrate3'
srcs = [PLAN] + sorted(glob.glob(os.path.join(WDIR, 'BRANDON-WORDS-*.md'))) + [os.path.join(WDIR, 'BRANDON-STORES-WORDS.md')]
# his words of the afternoon of Dec 2, 2026, after the plan was pushed (STATED, ruling SND-25 of Project Planner): kept whole by
# Project Planner in this file; each message stands under a line of its own with the day and the time
AFTERNOON = '/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt'
srcs.append(AFTERNOON)
QUOTE = re.compile(r'["\u201c]([^"\u201c\u201d]+)["\u201d]')
def soft(s):
    """the same text with curly marks made straight and runs of space made one: used only to say how near a miss is"""
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"').replace('\u2026', '...')
    return re.sub(r'\s+', ' ', s).strip()
# his quoted passages in the sources, with the heading above each
his = []   # (file, line, heading, text)
for f in srcs:
    if not os.path.exists(f):
        continue
    head = ''
    with open(f, encoding='utf-8') as fh:
        for n, ln in enumerate(fh, 1):
            if ln.startswith('#'):
                head = ln.strip('# \n')
            if f == AFTERNOON:
                if re.match(r'^\d+\. [A-Z][a-z]{2} \d{1,2}, 20\d\d, \d{1,2}:\d\d [AP]M MT', ln):
                    head = 'message ' + ln.strip()
                elif not ln.startswith('"'):
                    # the readings of Project Planner under the messages are not his words
                    head = '' if ln.strip() else head
                    if ln.strip():
                        continue
            for m in QUOTE.finditer(ln):
                his.append((os.path.basename(f), n, head, m.group(1)))
lines = load_md(folder); secs = sections(lines)
def sec_of(n):
    k0 = ''
    for k, t, i, j in secs:
        if i <= n <= j:
            k0 = k
    return k0
MONTHS = 'Jan|Feb|Mar|March|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec'
rows = []
for n, ln in enumerate(lines, 1):
    # quotation marks inside code marks are words of a page or a file: they are listed apart
    code_spans = [(m.start(), m.end()) for m in re.finditer(r'`[^`]*`', ln)]
    for m in QUOTE.finditer(ln):
        q = m.group(1)
        in_code = any(s <= m.start() and m.end() <= e for s, e in code_spans)
        exact = [h for h in his if q in h[3]]
        near = [h for h in his if soft(q) in soft(h[3])] if not exact else []
        DAY = r'((?:%s)\.? \d{1,2}(?:, 20\d\d)?)(?:,? (?:at )?(?:about )?(\d{1,2}:\d\d ?(?:AM|PM)))?' % MONTHS
        before = ln[max(0, m.start() - 160):m.start()]
        dm = re.findall(DAY, before)
        if not dm:
            # a long bracket may stand between the day and the quote (the file and the place of his words):
            # then the day is looked for from the end of the quote before this one, or from the start of the line
            prev = [x.end() for x in QUOTE.finditer(ln) if x.end() <= m.start()]
            dm = re.findall(DAY, ln[(prev[-1] if prev else 0):m.start()])
        said = ('%s %s' % dm[-1]).strip() if dm else ''
        if in_code:
            verdict = 'quotation marks inside code marks'
        elif exact:
            verdict = 'his, word for word'
        elif near:
            verdict = 'his, but not letter for letter (curly marks or spaces differ)'
        else:
            verdict = 'not found in his words'
        h = (exact or near or [('', '', '', '')])[0]
        date_note = ''
        if h[0] and said:
            # the day and the time named in SOUND.md against the heading of the passage and the name of the file
            day = re.match(r'((?:%s)\.?) (\d{1,2})' % MONTHS, said)
            hay = (h[2] + ' ' + h[0]).lower().replace('december', 'dec').replace('november', 'nov')
            ok_day = bool(day) and re.search(r'%s\.? ?0?%s\b' % (day.group(1)[:3].lower(), day.group(2)), hay) is not None
            tm = re.search(r'(\d{1,2}:\d\d) ?(AM|PM)', said)
            ok_time = None
            if tm:
                ok_time = tm.group(1) in h[2]
            date_note = 'day %s' % ('agrees' if ok_day else 'is not in the heading or the file name')
            if tm:
                date_note += '; time %s' % ('agrees' if ok_time else 'is not in the heading')
        elif h[0]:
            date_note = 'no day beside the quote in SOUND.md'
        rows.append((sec_of(n), n, len(q), verdict, said, h[0], h[1], h[2][:120], date_note, q[:300]))
os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ')
with open(os.path.join(outdir, 'words.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('section\tline\tcharacters\tverdict\tday_and_time_in_SOUND_md\tfound_in\tfound_line\theading_there\tday_check\tpassage_first_300\n')
    for r in rows:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
vc = collections.Counter(r[3] for r in rows)
print('his quoted passages in the sources: %d in %d files' % (len(his), len(set(h[0] for h in his))))
print('passages in quotation marks in SOUND.md: %d' % len(rows))
for k, v in vc.most_common():
    print('  %-60s %d' % (k, v))
dc = collections.Counter(r[8] for r in rows if r[3].startswith('his'))
for k, v in dc.most_common():
    print('  day check: %-50s %d' % (k, v))
for r in rows:
    if not r[3].startswith('his, word') or 'not' in r[8]:
        print(('  section %s line %s | %s | %s | %s | %s' % (r[0], r[1], r[3], r[4], r[8], r[9]))[:330])
