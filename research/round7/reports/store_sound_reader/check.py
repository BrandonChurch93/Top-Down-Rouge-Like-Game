# Checks the code-marked words of events.tsv and NOTES.md against the files and pages they came from. Run: python3 check.py
import re, html, os, sys
P = '/home/user/workspace/dk_decisions/round7/'
src = {}
def norm(t):
    for a, b in ((chr(8217), chr(39)), (chr(8216), chr(39)), (chr(8220), chr(34)), (chr(8221), chr(34)), (chr(8212), '-'), (chr(8211), '-'), (chr(160), ' ')):
        t = t.replace(a, b)
    return re.sub(r'\s+', ' ', t)
for name, path in (('STORES.md', P + 'store_plan_writer/STORES.md'), ('PACKS.md', P + 'store_plan_writer/PACKS.md'), ('BRIEF.md', P + 'lead/sound/BRIEF.md'), ('READER-SHEET.md', P + 'lead/sound/READER-SHEET.md'), ('settings', '/tmp/lead_cite/tree/game-plan/GAME-PLAN-settings.md'), ('systems', '/tmp/lead_cite/tree/game-plan/GAME-PLAN-systems.md')):
    src[name] = norm(open(path, encoding='utf-8').read())
    print('%s: %d bytes' % (name, os.path.getsize(path)))
web = ''
for f in sorted(os.listdir('/tmp/ssr')):
    t = open('/tmp/ssr/' + f, encoding='utf-8', errors='replace').read()
    web += ' ' + norm(html.unescape(re.sub(r'<[^>]+>', '', t))) + ' ' + norm(t)
src['web copies in /tmp/ssr'] = web
miss = 0
for fn in sys.argv[1:] or ['events.tsv', 'NOTES.md']:
    if not os.path.exists(fn):
        continue
    text = open(fn, encoding='utf-8').read()
    bad_chars = sorted(set(ch for ch in text if ord(ch) > 126 or (ord(ch) < 32 and ch not in '\n\t')))
    spans = sorted(set(re.findall(r'`([^`\n]+)`', text)))
    found = 0
    for s in spans:
        if any(norm(s) in v for v in src.values()):
            found += 1
        else:
            miss += 1
            print('NOT FOUND in %s: %s' % (fn, s[:160]))
    print('%s: %d different code-marked spans, %d found in a source, non-ASCII characters: %d, double quotes: %d' % (fn, len(spans), found, len(bad_chars), text.count(chr(34))))
old = open('/tmp/dk_integrate/research/round2/sound_asset_list.md', encoding='utf-8').read()
print('Nov 27 list: lines with the word revive (any case): %d' % sum(1 for l in old.splitlines() if 'revive' in l.lower()))
for name in ('STORES.md', 'PACKS.md'):
    t = src[name].lower()
    print('%s: voice %d, spoken %d, narrat %d, read aloud %d, speech %d' % (name, len(re.findall(r'\bvoice', t)), t.count('spoken'), t.count('narrat'), t.count('read aloud'), t.count('speech')))
    print('%s: the word sound %d, audio %d, music %d, mute %d, silent %d, volume %d' % (name, len(re.findall(r'\bsound', t)), t.count('audio'), t.count('music'), len(re.findall(r'\bmute', t)), t.count('silent'), t.count('volume')))
keys = set()
for name in ('STORES.md', 'PACKS.md'):
    for k in re.findall(r'`((?:menu\.(?:packs|main\.packs|settings\.(?:restore|privacy_choices|report_ad))|run\.revive\.ad)[a-z_.]*)`', src[name]):
        keys.add(k)
ev = open('events.tsv', encoding='utf-8').read()
no = open('NOTES.md', encoding='utf-8').read() if os.path.exists('NOTES.md') else ''
print('text keys of the packs, the ad and their Settings rows in the two files: %d; in events.tsv: %d; only in NOTES.md: %d; in neither: %d' % (len(keys), sum(1 for k in keys if k in ev), sum(1 for k in keys if k not in ev and k in no), sum(1 for k in keys if k not in ev and k not in no)))
for k in sorted(keys):
    if k not in ev:
        print('  not in events.tsv: ' + k)
