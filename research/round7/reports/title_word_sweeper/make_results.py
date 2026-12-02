#!/usr/bin/env python3
"""Builds results.csv from the OCR output (ocr_*.jsonl), the lists of pictures
opened by eye (eye/*_notes.json) and the eye readings typed in below.
LANDED.json is read from the repo object store (read only)."""
import json, re, csv, subprocess
REPO = '/home/user/workspace/tdr_r6'
def rd(n): return [json.loads(l) for l in open(n)]
tn = json.load(open('eye/title_notes.json')); kn = json.load(open('eye/knight_notes.json')); ln = json.load(open('eye/lite_notes.json'))
landed = json.loads(subprocess.check_output(['git', '-C', REPO, 'show', 'origin/main:references/drafts/round-6/LANDED.json']))
L = {p['file'].split('/')[-1]: p for p in landed['pictures']}
DK = 'DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals'
SMALL = 'no large title; small white text reads "Dusk Knight is open in another tab"'
KN = "no game title on the picture; the word Knight sits only inside item or label text (Knight's Lance, Knight's Plate, Lion Knight, Raven Knight, Knight + Destrier and the like)"
UI46 = {'m1': 'no game title; reads MOUNT WON / GIANT BOAR / CONTINUE', 'm2': 'no game title; reads WORLD MAP',
        'm3': 'no game title; reads MOUNT WON / GRYPHON / CONTINUE', 'm4': DK + ', with CONTINUE',
        'm5': 'no game title; reads CREDITS (BACK, WORLD MAP)', 'm6': 'no game title; reads WORLD MAP'}
UI67_FADED = {'UI67-3_m4', 'UI67-3_m4 take 2', 'UI67-3_m4_c take 2'}
UI67_NONE = {'UI67-1_m4', 'UI67-2_m4', 'UI67-4_m4'}
LITE = {'A UI21-1_m4': 'false alarm: LEVEL UP header and texture, no title',
        'A UI25-1_m3': 'false alarm: fire texture, no title',
        'A UI32-3_m4': DK + ' (dimmed); the LITE token was the laurel above the title',
        'A UI49-2': 'false alarm: small text "Elite (Ironclad ...", no title',
        'B UI69-3_m8': 'false alarm: frame edge texture, no title',
        'B UI69-4_m6 take 2': 'false alarm: small text "... shrines and elites. Danger warn ...", no title',
        'B UI75-3_m2': 'false alarm: tab label CARD FRAMES, no title',
        'B UI75-3_m4': 'false alarm: laurel over the STORE header, no title'}
E_WRONG = {}
E_SEEN = {
 'K13 Take 2 Diagnostic Rev3 Cut unassigned 01 look': 'no title; maker captions only (UI17-1, Cut face, button.gold native drawn swatches)',
 'K13 Take 2 Diagnostic Rev3 Cut unassigned 03 look': 'no title; maker captions and a cut showing part of "1,2"',
 'K13 Take 2 Diagnostic Rev3 Finder unassigned 01 4 accepted run': 'no title; blank gold plate',
 'K13 Take 2 Diagnostic Rev3 Finder unassigned 01 5 flipped cap overlay': 'no title; blank gold plate ends',
 'K13 Take 2 Diagnostic Rev3 Finder unassigned 01 6 reader token crops': 'no title; texture crops with the reader\'s guesses',
 'K13 Take 2 Diagnostic Rev3 Finder unassigned 02 6 reader token crops': 'no title; word crops: Blackwood, Weald, Greatsword, Ride, into, darkness, Damage, +15%',
 'K13 Take 2 Diagnostic Rev3 Finder unassigned 03 4 accepted run': 'no title; coin pill reads 1,284',
 'K13 Take 2 Diagnostic Rev3 Finder unassigned 03 5 flipped cap overlay': 'no title; coin pill reads 1,284 (and mirrored)',
 'K13 Take 2 Diagnostic Rev3 Finder unassigned 03 6 reader token crops': 'no title; coin pill reads 1,284',
 'K13 Take 2 Diagnostic Rev3 Proposal unassigned 03': 'no title; coin pill reads 1,284',
 'K13b Take 1 Diagnostic Rev3 Cut unassigned 01 look': 'no title; maker captions only (UI17-1, Cut face, button.iron native drawn swatches)',
 'K13b Take 1 Diagnostic Rev3 Finder unassigned 07 6 reader token crops': 'no title; word crops: Blackwood, Weald, Greatsword, Ride, into, darkness, Damage, +15%, 1,284, 36',
}
RL = 'ROUGELITE (R-O-U-G-E-L-I-T-E), large gold capitals on the iron plate with red seal and laurel'
def code(p):
    m = re.search(r'Round \d (UI\S+(?: take \d)?)', p)
    if m: return m.group(1)
    if '/proofs/' in p or '/records/' in p: return re.search(r'Round 7 (.+) - \d+x\d+', p).group(1)
    return re.search(r'Kit (K.+?) (?:Raw|model raw|raw) -', p, re.I).group(1) if re.search(r'Kit (K.+?) (?:Raw|model raw|raw) -', p, re.I) else re.search(r'Kit (K.+?) - ', p).group(1)
def take(p):
    m = re.search(r'[Tt]ake (\d)', p)
    if m: return m.group(1)
    return '' if '/round-7/' in p else '1'
def reads(S, c, p, r):
    if S == 'C':
        if c == 'K13b Take 1': return 'ROUGELITE (R-O-U-G-E-L-I-T-E), large gold capitals on an iron plate, top left; also Level 12, 120 / 150, Blackwood Weald, Ride into darkness., Greatsword, Damage +15%, 1,284, 36'
        if c == 'K13 Take 2': return 'no title; stray words along the bottom: Blackwood Weald, Ride into darkness., Greatsword, Damage +15%, 1,284, 36'
        return 'no letters or words'
    if S == 'D': return 'no letters or words'
    if S == 'E':
        if p in E_WRONG: return E_WRONG[p]
        if r.get('flags'): return 'false alarm: the maker caption "right join / 4x" was read as NIGHT or KNIGHT; no title'
        if 'Kit K13b Take 1 ' in p or 'Kit K13 Take 2 ' in p: return E_SEEN.get(p.split('Kit ')[1].split(' - ')[0], 'no title')
        return ''
    key = S + ' ' + c
    base = re.match(r'UI\d+', c).group(0)
    if p in tn:
        if base in ('UI32', 'UI33', 'UI47', 'UI68'):
            x = DK
            if base == 'UI32' and '_m4' in c: x += ' (dimmed state)'
            if base == 'UI32' and c.startswith('UI32-4'): x += ', inside an iron plate'
            if base == 'UI33' and c.startswith('UI33-4'): x += ', beside the BACK button; seal and laurel sit lower on the panel'
            if base == 'UI47': x += ', inside an iron plate; also RIDE, UPGRADES, Borderland Keep Level 4'
            return x
        if base in ('UI34', 'UI69'): return SMALL
        if base == 'UI46': return UI46[re.search(r'_(m\d)', c).group(1)]
        if base == 'UI67':
            if c in UI67_NONE: return 'NO TITLE LETTERS AT ALL: gameplay view with HUD (Level 1, 100 / 100, 00:00, 0, 0) and a faded ghost of the knight painting'
            if c in UI67_FADED: return 'DUSK KNIGHT, faded, over the gameplay view'
            return DK
    if key in LITE: return LITE[key]
    if p in kn: return KN
    return ''
for _r in rd('ocr_E.jsonl'):
    _p = _r['path']
    if 'K13b Take 1 Diagnostic Rev3 Finder unassigned 01 4 accepted run' in _p: E_WRONG[_p] = RL + ', left end of the strip; also Level 12 and a faint 120 / 150'
    if 'K13b Take 1 Diagnostic Rev3 Finder unassigned 01 5 flipped cap overlay' in _p: E_WRONG[_p] = RL + ', left panel; shown again mirrored and ghosted in the right panel'
    if 'K13b Take 1 Diagnostic Rev3 Finder unassigned 01 6 reader token crops' in _p: E_WRONG[_p] = 'ROUGELITE (R-O-U-G-E-L-I-T-E) in two word crops, plus letter pieces ROI, GELI, ITE'
    if 'K13b Take 1 Diagnostic Rev3 Proposal unassigned 01' in _p: E_WRONG[_p] = RL + ', left end; also Level 12'
    if 'Kit Pilot Diagnostic Rev3 Proposal montage' in _p: E_WRONG[_p] = RL + ', second row of the montage; also 1,284 and Level 12'
assert len(E_WRONG) == 5
rows = []
for S in 'ABCDE':
    for r in rd(f'ocr_{S}.jsonl'):
        p = r['path']; c = code(p)
        if r.get('error'):
            rows.append([S, p, 'NOT READ BY OCR: ' + r['error'][:60], 'no', 'no', 'no', '', c, take(p), 'unreadable', '', '']); continue
        op = 'yes' if (S in 'CD' or p in tn or p in kn or p in ln) else 'no'
        if S == 'E' and (r['flags'] or 'Kit K13b Take 1 ' in p or 'Kit K13 Take 2 ' in p): op = 'yes'
        words = list(r['flags'])
        if r['dusk']: words.append('DUSK')
        if r['knight']: words.append('KNIGHT')
        if S == 'E' and r['knight']: words.append('(KNIGHT here is a misread of the caption "right join")')
        big = sorted(r['large'].items(), key=lambda kv: -kv[1])[:6]
        words += [f'{k}({v})' for k, v in big if k not in words]
        flagged = 'yes' if r['flags'] else 'no'
        eye = ''
        if flagged == 'yes': eye = 'confirmed_wrong' if ((S == 'C' and c == 'K13b Take 1') or p in E_WRONG) else 'false_alarm'
        lp = L.get(p.split('/')[-1]) if S == 'B' else None
        rows.append([S, p, ' '.join(words), 'yes' if (r['dusk'] and r['knight']) else 'no', flagged, op,
                     reads(S, c, p, r), c, take(p), eye,
                     lp['verdict'] if lp else '', ('yes' if lp['shown'] else 'no') if lp else ''])
with open('results.csv', 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['set', 'repo_path', 'words_found_near_title_or_flagged_words', 'dusk_knight_found', 'flagged', 'opened_by_eye', 'reads',
                'code_name', 'take', 'eye_result_for_flag', 'landed_verdict_round6', 'landed_shown_round6'])
    w.writerows(rows)
import collections
print(len(rows), collections.Counter(r[0] for r in rows))
print('opened', collections.Counter((r[0], r[5]) for r in rows))
print('eye', collections.Counter((r[0], r[9]) for r in rows))
print('B no landed', sum(1 for r in rows if r[0] == 'B' and not r[10]))
print('opened but empty reads', [r[7] for r in rows if r[5] == 'yes' and not r[6]])
print('B shown/verdict', collections.Counter((r[10], r[11]) for r in rows if r[0] == 'B'))
print('B flagged shown/verdict', collections.Counter((r[10], r[11]) for r in rows if r[0] == 'B' and r[4] == 'yes'))
