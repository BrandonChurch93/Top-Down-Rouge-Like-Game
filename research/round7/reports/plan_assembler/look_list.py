"""Writes <out>/QUOTE-PASS.tsv from <out>/quote_pass.json: the list of the quote pass with one more column,
where his words stand, for the strings left in quotation marks. Paths are the repo's. A file that was read and
holds no string in quotation marks has one row that says so (the files read: <out>/files_before.txt)."""
import json, sys, pathlib, re
out = pathlib.Path(sys.argv[1]); d = json.load(open(out / 'quote_pass.json', encoding='utf-8'))
def where(s):
    if not s: return ''
    m = re.match(r'trial: (BRANDON-[A-Z0-9-]+\.md)', s)
    if m: return 'research/round7/lead/integrate3/' + m.group(1)
    if s.startswith('a plan record'): return 'PLAN.md as stage 2 assembles it'
    return 'PLAN.md'
cell = lambda s: re.sub(r'\s+', ' ', str(s)).strip()
read = [l.split(None, 1)[1].strip() for l in open(out / 'files_before.txt', encoding='utf-8') if l.strip()]
with open(out / 'QUOTE-PASS.tsv', 'w', encoding='utf-8') as f:
    f.write('file\tline\tthe string whole\twhat was done\tthe 60 characters before it\twhere his words stand\n')
    have = {r['file'] for r in d['rows']}
    for r in d['rows']:
        f.write('\t'.join([r['file'], str(r['line']), cell(r['string']), r['done'], cell(r['before']), where(r['found_in']) if r['done'] in ('his', 'short, found') else '']) + '\n')
    for x in read:
        if x not in have: f.write('\t'.join([x, '', '', 'read: no quotation mark outside code marks', '', '']) + '\n')
