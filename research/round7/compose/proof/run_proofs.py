#!/usr/bin/env python3
"""Run every proof of the tool and say what happened. Exit 0 only if each proof did what it must.

  python3 proof/run_proofs.py            # writes out/proof/PROOFS.md

right_*  and layouts/*  must pass (exit 0).  wrong_*  must miss, on the check named in the file's "notes".
scale_wrong_at_150 must pass at text size 100% and miss at 150%.  unreadable_* must stop the tool with exit 2."""
import glob, json, os, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'out', 'proof'); PY = sys.executable
os.environ.setdefault('DK_RULES', os.path.join(ROOT, 'proof', 'rules_proof.json'))      # G2R-13 (Nov 30, 2026): the proofs read the sizes they were laid for, frozen; check_g13.py proves the live table
os.environ.setdefault('DK_PARTS', os.path.join(ROOT, 'proof', 'standin_parts'))      # the proofs run on the stand-in parts, frozen on Nov 30, 2026 before the kit's pieces were loaded into parts/
os.makedirs(OUT, exist_ok=True)

def run(files, *opts):
    t = time.time(); p = subprocess.run([PY, os.path.join(ROOT, 'compose.py'), *files, '--out', OUT, '--quiet', *opts], capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr, time.time() - t

def measures(f, suffix=''):
    return json.load(open(os.path.join(OUT, os.path.splitext(os.path.basename(f))[0] + suffix + '_measures.json')))

rows = []; bad = 0
def row(what, cmd, want, got, ok, more=''):
    global bad; bad += not ok; rows.append((what, cmd, want, got, 'yes' if ok else 'NO', more))

right = sorted(glob.glob(f'{ROOT}/proof/hand_layouts/*.json')) + sorted(glob.glob(f'{ROOT}/proof/right_*.json'))
code, out, s = run(right)
row(f'{len(right)} right layouts', 'compose.py proof/hand_layouts/*.json proof/right_*.json', 'exit 0', f'exit {code}', code == 0, f'{s:.1f} s')
for f in right:
    m = measures(f); row(os.path.basename(f), '', 'PASS', f'{m["result"]}, {len(m["checks"])} checks, {len(m["notes"])} notes', m['result'] == 'PASS')

t = [t for t in measures(f'{ROOT}/proof/right_covered_text_upright_phone.json')['texts'] if t['name'] == 'words under the panel'][0]
row('right_covered_text: words wholly under a panel, with the panel\'s title across them', '', 'listed as covered, not measured for contrast', str(t.get('contrast_note') or t.get('contrast')), str(t.get('contrast_note') or '').startswith('covered by'))

wrong = sorted(glob.glob(f'{ROOT}/proof/wrong_*.json')) + [f'{ROOT}/proof/bad_example_upright_phone.json']
code, out, s = run(wrong)
row(f'{len(wrong)} wrong layouts', 'compose.py proof/wrong_*.json proof/bad_example_upright_phone.json', 'exit 1', f'exit {code}', code == 1, f'{s:.1f} s')
for f in wrong:
    m = measures(f); want = json.load(open(f)).get('notes') or 'any miss'; miss = [c for c in m['checks'] if not c['ok']]
    hit = [c for c in miss if want == 'any miss' or want.lower() in c['check'].lower()]
    row(os.path.basename(f), '', f'MISS on "{want}"', f'{m["result"]}: ' + ('; '.join(sorted({c["check"] for c in miss})) or 'no miss'), m['result'] == 'MISS' and bool(hit),
        (f'{hit[0]["element"]}: {hit[0]["measured"]} (asked {hit[0]["asked"]})' if hit else ''))

m = measures(f'{ROOT}/proof/wrong_piece_words.json'); got = sorted(c['element'] for c in m['checks'] if c['check'] == 'words inside the piece they are on' and not c['ok'])
row('wrong_piece_words.json: only the cap drawn too narrow misses', '', 'the miss names "cap with a word, drawn too narrow" and not the cap drawn wide enough', '; '.join(got) or 'no miss', got == ['cap with a word, drawn too narrow'])

f = f'{ROOT}/proof/scale_wrong_at_150.json'
c1, _, _ = run([f]); c2, _, _ = run([f], '--text-scale', '1.25'); c3, _, _ = run([f], '--text-scale', '1.5')
m3 = measures(f, '_t150'); miss = [c for c in m3['checks'] if not c['ok']]
lab = [t for t in m3['texts'] if t['name'] == 'long label'][0]; rd = [t for t in m3['texts'] if t['name'] == 'reading line'][0]
row('scale_wrong_at_150.json', '--text-scale 1, 1.25, 1.5', 'exit 0, 0, 1; at 150% the reading line is 18 pt and misses, the button label stays 15 pt and does not (T1)', f'exit {c1}, {c2}, {c3}; reading line {rd["pt"]:g} pt, label {lab["pt"]:g} pt',
    (c1, c2, c3) == (0, 0, 1) and rd['pt'] == 18 and lab['pt'] == 15 and all(c['element'] == 'reading line' for c in miss if c['check'] == 'text inside its box'), '; '.join(f'{c["check"]}: {c["element"]}: {c["measured"]}' for c in miss))

for sc in ('1.25', '1.5'):
    files = sorted(glob.glob(f'{ROOT}/proof/hand_layouts/*.json')); code, out, s = run(files, '--text-scale', sc)
    n = {os.path.basename(f): measures(f, '_t' + sc.replace('.', '').ljust(3, '0')) for f in files}
    row(f'the five proofs at text size {float(sc) * 100:.0f}%', f'compose.py proof/hand_layouts/*.json --text-scale {sc}', 'runs; exit 0 or 1 (these layouts were laid out for 100%)', f'exit {code}', code in (0, 1),
        '; '.join(f'{k.replace(".json", "")}: {v["result"]} ({v["misses"]} misses)' for k, v in n.items()))

for f in sorted(glob.glob(f'{ROOT}/proof/unreadable_*.json')):
    code, out, s = run([f]); row(os.path.basename(f), '', 'exit 2', f'exit {code}', code == 2, out.strip().splitlines()[-1][:160] if out.strip() else '')

for sc_, what in (('check_gold_lines.py', 'RULINGS-5 L16 (a): each line takes the whole gradient; the old way must miss'), ('check_r5.py', 'RULINGS-5 L14, L15 (2), L16 (b), L17'),
                  ('check_kg6.py --quick', 'KIT-RULINGS-2 KG6: floor inset and inner shadow are the part\'s own numbers; no picture changed (12 of the 49 pictures; all 49 without --quick)'),
                  ('check_kit_load.py', 'KIT-RULINGS-2 KP42: part status, load_kit.py on three made-up pieces, the parts a layout and its board print'),
                  ('check_emblem.py', 'KIT-RULINGS-2 KG7: the emblem pressed into the seal by code, off until its icon is there'),
                  ('check_fixed_shape.py', 'RULINGS-G2 G2R-2 point 3: the kit\'s fixed pieces are laid whole; another shape is a MISS (on the repo\'s kit folder)'),
                  ('check_locked_glow.py', 'RULINGS-G2 G2R-2 point 5: locked plus selected: the glow and the ring at full strength outside the locked filter'),
                  ('check_seal.py', 'RULINGS-G2 G2R-2 point 7: the seal finder on the kit\'s blank crest (no browser)'),
                  ('check_browser_limit.py', 'RULINGS-G2 G2R-2 points 8 and 9: a browser that does not answer is ended, run once more, then exit 2 with the layout\'s name'),
                  ('check_knob_px.py', 'a knob, a toggle and a seal on a part of a point are drawn at the size they are laid (on the repo\'s kit folder; the must-fail control needs --old-tool)'),
                  ('check_rivets.py', 'RULINGS-G2 G2R-5 points 3 and 6: "clear_from" read by load_kit.py; a button\'s content on a rivet is a MISS (on the repo\'s kit folder)'),
                  ('check_bar_well.py', 'RULINGS-G2 G2R-8: a full bar is filled to the ends of its well, points included (on the repo\'s kit folder)'),
                  ('check_seat.py', 'RULINGS-G2 G2R-10 points 3 (ii), 5 and 7: a plate without its trailing rivet; the run ends at the rivet\'s outer edge (on the repo\'s kit folder)'),
                  ('check_stretch.py', 'job D: a kit piece drawn larger than its pixels gets a note, not a miss (on the repo\'s kit folder; the must-fail control needs --old-tool)'),
                  ('check_g13.py', 'RULINGS-G2 G2R-13 Part 1: one voice (every style on Vollkorn), the ink, the three dim layers with no blur, table 13 on four shapes, the tabs (on the live rules.json and styles.json)'),
                  ('check_g13b.py', 'RULINGS-G2 G2R-13 Part 1, the second group: the cap on growth (point 11) and no last word alone on a centred paragraph (point 41), with dk/measure.py line for line'),
                  ('check_stepper.py', 'corrections, third list, point 17 (c): a stepper higher than the standard keeps its arrow boxes at the standard size (the must-fail control needs --old-tool)'),
                  ('check_cut.py', 'corrections, fourth list, point 25 (d): "cut", the cut corner on a rect, for fill, line, picture and focus ring; "radius" with it is a MISS (the must-fail control needs --old-tool)'),
                  ('check_signs.py', 'G2R-13 Part 1 point 6: a sign Vollkorn does not have is named in the measures\' notes (the must-fail control needs --old-tool)'),
                  ('check_p2.py', 'G2R-13 Part 2: a part\'s cut ring; "clip": "y" and "x"; a turned text\'s fit; the outlined numeral read against its outline; ink, badge_gold, the dim of Victory; the Pause box (the must-fail control needs --old-tool)'),
                  ('check_break.py', 'P2-57, P2C-31, P2C-50 (f), P2C-61 (g): "break": "sentence", "hl" and "dot" on words that wrap, and the separator dot not drawn at a line\'s end; the lines are the ones dk/measure.py broken gives (the controls on the tool before need --old-tool)'),
                  ('check_fills.py', 'P2C-41 (g): the two bars\' fills as painted, flat bands ("flat": true on a fill made by code)'),
                  ('check_p2c47.py', 'P2C-47: "as_label" on a child of a dead button; box.block (the picture of the stat plate, no stand-in since P2C-143 (c) item 58); the dash ahead; "icon_filter": "dim" (the control on the tool before needs --old-tool)'),
                  ('check_tile.py', 'RULINGS-G2 P2C-67 (b) and P2C-71: the two-layer tile part (a made-up test pair); "layer"; "own_words" let through'),
                  ('check_row_line.py', 'RULINGS-G2 P2C-121 (k): "kind": "one_line" on a row, the one-line row\'s floor of 52 px on the computer (on the live rules.json)'),
                  ('check_fade.py', 'RULINGS-G2 P2C-120: "fade" on a window that scrolls sideways, a mask on the row; no measure changes; the two checks'),
                  ('check_switch_load.py', 'The kit switch (P2C-124 (d), P2C-128 (d) and (e), P2C-130, P2C-131, P2C-135 (b) and (c)): load_kit.py takes a whole table with no --map line; a tile\'s two pictures; every loaded part laid once; the rulings of Dec 1. No browser'),
                  ('check_slider_track.py', 'The kit switch: the role slider draws its groove from slider.track where the parts hold it, else from bar.groove.track as before'),
                  ('check_p2c135.py', 'The kit switch: "painted_as" on a plate painted dead; button.tool.spent under disabled (P2C-131 (c)); a tab\'s word on its rivets is a MISS (P2C-135 (a))'),
                  ('check_p2c147.py', 'P2C-147 (b), (c), (h), (i), P2C-141 (e) and P2C-151 (c) for form, P2C-96 (c): a short plate laid whole, an open plate a MISS; the solid frame\'s own middle (Back); words that cross a MISS; a floating piece over a control\'s word a NOTE with the share; icon.reroll.light and the faint icon; pin and over_field; plaque.land a frame; --fresh'),
                  ('check_p2c170.py', 'P2C-168 (e): a seal drawn whole in its box and smaller across by its own shape is a NOTE, not a miss; P2C-170 (a): the light form of a tool icon is the piece on a tool button, a STAND-IN on the Upgrades alone'),
                  ('check_window.py', 'P2C-141 (c) to (f), P2C-151: the window view: the four reference windows land on their design boxes, to the pixel; three other windows; the ground fills the window; pinned pieces and a span by their anchors; the hit rectangles on request')):
    if sc_.split()[0] in (os.environ.get('DK_PROOFS_SKIP') or '').split(','): continue      # a proof of a change that is not in the tool under test
    t = time.time(); p = subprocess.run([PY, os.path.join(ROOT, 'proof', sc_.split()[0]), *sc_.split()[1:]], capture_output=True, text=True)
    row(sc_, f'python3 proof/{sc_}', 'exit 0', f'exit {p.returncode}', p.returncode == 0, f'{what}; {time.time() - t:.1f} s; ' + '; '.join((l.split('|')[1].strip() if '|' in l else l.strip())[:200] for l in p.stdout.splitlines() if l.rstrip().endswith('| NO |') or 'NOT AS IT MUST' in l))

now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
o = ['# Proofs of the compose tool', '', f'MEASURED by `proof/run_proofs.py` on {now} MT. {len(rows)} lines, {bad} not as it must be.', '',
     '| proof | command | must | did | as it must | what was measured |', '|---|---|---|---|---|---|']
o += ['| ' + ' | '.join(str(v).replace('|', '/') for v in r) + ' |' for r in rows]
open(os.path.join(OUT, 'PROOFS.md'), 'w').write('\n'.join(o) + '\n')
for r in rows:
    if r[4] == 'NO': print('NOT AS IT MUST:', r[0], '| must', r[2], '| did', r[3])
print(f'{len(rows)} lines, {bad} not as it must be; out/proof/PROOFS.md'); sys.exit(1 if bad else 0)
