# Makes COUNTS.txt from events.tsv. Run: python3 counts.py
import csv, collections, subprocess
rows = list(csv.DictReader(open('events.tsv', encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
out = []
def table(title, key, order=None):
    c = collections.Counter(key(r) for r in rows)
    out.append(title)
    for k in (order or sorted(c)):
        out.append('  %s: %d' % (k, c.get(k, 0)))
clock = subprocess.run('TZ=America/Boise date ' + chr(39) + '+%b %-d, %Y, %-I:%M %p MT' + chr(39), shell=True, capture_output=True, text=True).stdout.strip()
out.append('COUNTS for store_sound_reader/events.tsv, made by counts.py on ' + clock)
out.append('rows: %d' % len(rows))
table('rows by group', lambda r: r['group'])
table('rows by tier', lambda r: r['tier'], ['must', 'should', 'could'])
table('rows by how_often', lambda r: r['how_often'], ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'])
fam = [r for r in rows if r['members'].strip()]
out.append('family rows (rows with a members cell that is not empty): %d' % len(fam))
out.append('of these, rows whose members cell holds more than one name: %d' % sum(1 for r in fam if len([m for m in r['members'].split(';') if m.strip()]) > 1))
names = [m.strip() for r in fam for m in r['members'].split(';') if m.strip()]
out.append('names in all members cells: %d' % len(names))
out.append('different names in all members cells: %d' % len(set(names)))
ORDER = ['showcase', '1.0', '1.1', 'packs']
def clause(r):
    return r['note'].split(' Asset:')[0][len('Version: '):]
def first(r):
    c = clause(r)
    for v in ORDER:
        if v in c:
            return v
    return 'none named'
table('rows by the first build that needs them (showcase, then 1.0, then 1.1, then the version with the first pack)', first, ORDER)
out.append('rows that name each build in their version note')
for v in ORDER:
    out.append('  %s: %d' % (v, sum(1 for r in rows if v in clause(r))))
def asset(r):
    w = r['note'].split(' Asset: ')[1].split()[0].strip(',.;')
    return {'new': 'new sound to make', 'reuse': 'reuse of another sheet' + chr(39) + 's interface cue', 'none': 'no sound file (mix behaviour or another reader' + chr(39) + 's cue)', 'the': 'the sound of another row of this sheet'}[w]
table('rows by what they ask for', asset)
new = [r for r in rows if asset(r) == 'new sound to make']
out.append('new sounds to make: %d (rows %s), takes: %d, seconds in all: %.1f' % (len(new), ', '.join(r['row'] for r in new), sum(int(r['variants']) for r in new), sum(float(r['length_s']) * int(r['variants']) for r in new)))
out.append('rows where the plan itself speaks of sound (plan_says_sound yes): %d' % sum(1 for r in rows if r['plan_says_sound'].startswith('yes')))
out.append('rows with an old cue ID: %d' % sum(1 for r in rows if r['old_cue'].strip()))
out.append('loops: %d, one-shots: %d' % (sum(1 for r in rows if r['loop'] == 'loop'), sum(1 for r in rows if r['loop'] == 'one-shot')))
open('COUNTS.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('\n'.join(out)[:3000])
