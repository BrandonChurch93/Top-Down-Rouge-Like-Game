#!/usr/bin/env python3
"""The checks of kit_rules_writer before it mails. Writes QUOTES.tsv and QUOTES-CHECK.txt beside out/.
Run: python3 check.py"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
TPL = '/home/user/workspace/studio-workflow/kit-template'
plan = subprocess.run(['git', '-C', '/tmp/dk_integrate', 'show', '5cf695e2:PLAN.md'], capture_output=True, text=True, check=True).stdout
plan_lines = plan.split('\n')
# His words of the afternoon of Dec 2, 2026, are not in PLAN.md at 5cf695e2 (ruling KIT-15).
# They stand in two files kept by Project Planner, which lie in the repo under research/round7/lead/mail/p196/.
MAILDIR = '/home/user/workspace/dk_decisions/round7/lead/mail/p196'
MAILS = ['HIS-DEC2-AFTERNOON.txt', 'PARTNER-KIT-CHECK.answer.txt']
mail_text = {m: open(os.path.join(MAILDIR, m), encoding='utf-8').read() for m in MAILS}
def line_of(q):
    # the line that holds it whole inside quotation marks first, then any line that holds it
    for probe in ('"' + q + '"', q):
        for n, l in enumerate(plan_lines):
            if probe in l:
                return n + 1
    # then the two mail files: the quote must stand inside quotation marks there
    for m in MAILS:
        t = mail_text[m]
        i = t.find(q)
        if i >= 0:
            before, after = t[:i], t[i + len(q):]
            lq = before.rfind('"'); rq = after.find('"')
            if lq >= 0 and rq >= 0 and '\n' not in before[lq:] and '\n' not in after[:rq]:
                return 'research/round7/lead/mail/p196/' + m
    return None

files = ['AGENTS.md', 'kit/00-README.md', 'kit/10-KICKOFF.md', 'kit/PROGRESS.md', 'kit/addenda/README.md']
jsons = ['kit/CLOCK.json', 'config/showcase.json']
report, rows, bad = [], [], 0
def say(s):
    report.append(s)

# 1. no slot left
left = []
for root, _, names in os.walk(OUT):
    for n in names:
        t = open(os.path.join(root, n), encoding='utf-8').read()
        for i, l in enumerate(t.split('\n')):
            if '<FILL' in l:
                left.append((os.path.relpath(os.path.join(root, n), OUT), i + 1))
say(f'1. Slots left (<FILL) under out/: {len(left)} {left if left else ""}')
bad += len(left)

# 2. JSON
for j in jsons:
    try:
        json.load(open(os.path.join(OUT, j)))
        say(f'2. JSON valid: {j}')
    except Exception as e:
        say(f'2. JSON INVALID: {j}: {e}'); bad += 1

# 3. quotes
QRE = re.compile(r'"([^"\n]+)"')
def tpl_quoted(f):
    p = os.path.join(TPL, f)
    return set(QRE.findall(open(p, encoding='utf-8').read())) if os.path.exists(p) else set()
n_his = n_tpl = 0
for f in files:
    text = open(os.path.join(OUT, f), encoding='utf-8').read()
    tq = tpl_quoted(f)
    for q in QRE.findall(text):
        ln = line_of(q)
        if q in tq:
            n_tpl += 1   # the template's own quotation marks around the name of a section; kept as the template has them
        elif ln is not None:
            rows.append((f, q, ln)); n_his += 1
        else:
            say(f'3. FAULT: in {f}, a string in quotation marks is neither in PLAN.md nor the template\'s own: {q!r}'); bad += 1
# the config: every hisWords value
cfg = json.load(open(os.path.join(OUT, 'config/showcase.json')))
def walk(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == 'hisWords' and isinstance(v, str):
                yield path, v, o.get('planLine')
            else:
                yield from walk(v, path + '/' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, path + f'/{i}')
for path, q, stated in walk(cfg):
    ln = line_of(q)
    if ln is None:
        say(f'3. FAULT: config {path} hisWords is not in PLAN.md: {q!r}'); bad += 1
    else:
        rows.append(('config/showcase.json ' + path, q, ln)); n_his += 1
        if isinstance(ln, int) and stated != ln:
            say(f'3. FAULT: config {path} planLine {stated}, PLAN.md has it on line {ln}'); bad += 1
        if isinstance(ln, str):
            o = cfg
            for part in path.strip('/').split('/'):
                o = o[int(part)] if isinstance(o, list) else o[part]
            if not str(o.get('source', '')).startswith(ln):
                say(f'3. FAULT: config {path} hisWords is in {ln}; its source key does not name that file'); bad += 1
# no quotation mark inside a JSON string value other than hisWords
say(f'3. Quotes of Brandon checked as exact substrings of PLAN.md at 5cf695e2, or of his words inside quotation marks in the two mail files of research/round7/lead/mail/p196/: {n_his}, all found.' if not any('FAULT' in r and r.startswith('3.') for r in report) else '3. Quote faults above.')
say(f'   Template\'s own strings in quotation marks (names of sections), kept as the template has them: {n_tpl}')
with open(os.path.join(HERE, 'QUOTES.tsv'), 'w') as fh:
    fh.write('file\tquote\tPLAN.md line at 5cf695e2, or the mail file that holds it\n')
    for r in rows:
        fh.write(f'{r[0]}\t{r[1]}\t{r[2]}\n')

# 4. characters in the text added to the template
def tpl_lines(f):
    p = os.path.join(TPL, f)
    return set(open(p, encoding='utf-8').read().split('\n')) if os.path.exists(p) else set()
n_added = 0
for f in files + jsons:
    text = open(os.path.join(OUT, f), encoding='utf-8').read()
    tl = tpl_lines(f)
    for i, l in enumerate(text.split('\n')):
        if l in tl:
            continue
        n_added += 1
        na = [c for c in l if ord(c) > 127]
        # a template line with a slot filled keeps the template's characters; none of the template's lines with a slot holds one
        if na:
            say(f'4. FAULT: {f}:{i+1} holds a character outside ASCII: {na}'); bad += 1
        outside = QRE.sub('', l)
        if '!' in outside:
            say(f'4. FAULT: {f}:{i+1} holds an exclamation point outside his words'); bad += 1
say(f'4. Lines that differ from the template: {n_added}. Outside ASCII (so also em and en dashes): none. Exclamation points outside his words: none.' if not any(r.startswith('4. FAULT') for r in report) else '4. Character faults above.')

# 5. the opening prompt equals the brief's
brief = open('/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md').read()
sec9 = brief[brief.index('## 9. The opening prompt'):]
opener = re.search(r"```\n(BUILD MODE\n.*?)\n```", sec9, re.S).group(1)
k = open(os.path.join(OUT, 'kit/10-KICKOFF.md')).read()
mine = re.search(r"```\n(BUILD MODE\nProject: Dusk Knight\nMode: .*?)\n```", k, re.S).group(1).split('\n')
theirs = opener.split('\n')
# Ruling KIT-15, points I and P: the lines Render host and Notes differ from the brief; every other line is the brief's.
diff = [a.split(':')[0] for a, b in zip(mine, theirs) if a != b]
ok = len(mine) == len(theirs) and diff == ['Render host', 'Notes'] and mine[-1].startswith(theirs[-1].split(' ElevenLabs stays')[0])
say(f'5. The opening prompt in kit/10-KICKOFF.md: the lines that differ from section 9 of the brief are {diff} (ruling KIT-15, points I and P); every other line is equal character for character: {ok}')
bad += 0 if ok else 1

# 6. every config key a file of mine names in code marks exists
def has(path):
    o = cfg
    for part in path.split('.'):
        if isinstance(o, dict) and part in o:
            o = o[part]
        else:
            return False
    return True
tops = set(cfg.keys())
missing = set()
for f in files:
    text = open(os.path.join(OUT, f), encoding='utf-8').read()
    for m in re.findall(r'`([a-z][A-Za-z]*(?:\.[A-Za-z]+)+)`', text):
        if m.split('.')[0] in tops and not has(m):
            missing.add((f, m))
say(f'6. Config keys named with a dot in my files and missing from the config: {sorted(missing) if missing else "none"}')
bad += len(missing)

say('RESULT: ' + ('PASS' if bad == 0 else f'FAIL ({bad})'))
t = subprocess.run("TZ=America/Boise date '+%-I:%M %p MT, %b %-d, %Y'", shell=True, capture_output=True, text=True).stdout.strip()
with open(os.path.join(HERE, 'QUOTES-CHECK.txt'), 'w') as fh:
    fh.write('Checks of kit_rules_writer, run at ' + t + '\n' + '\n'.join(report) + '\n')
print(open(os.path.join(HERE, 'QUOTES-CHECK.txt')).read())
sys.exit(1 if bad else 0)
