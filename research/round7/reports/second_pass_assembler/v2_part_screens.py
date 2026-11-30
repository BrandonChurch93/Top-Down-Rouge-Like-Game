# Part of build_v2.py: screens. Runs in build_v2.py's namespace.
# Under LR231 every screen is composed again by code from painted parts in the next round:
# no screen fault goes back to the generator as a whole screen. Compose rows are wave 5.

DEV_BY_DIGIT = {'1': 'computer', '2': 'iPad', '3': 'upright phone', '4': 'sideways phone'}


def device(pic):
    if pic in OLD and OLD[pic].get('device'):
        return OLD[pic]['device']
    tile = pic.split('_')[0]
    txt = clean((NEW.get(pic) or {}).get('entry'))
    for word in ('upright', 'sideways', 'iPad', 'computer'):
        if word in txt:
            return {'upright': 'upright phone', 'sideways': 'sideways phone'}.get(word, word)
    m = re.search(r'UI\d+-(\d)', FOLLOWS.get(tile, '') or '')
    return DEV_BY_DIGIT.get(m.group(1) if m else tile.split('-')[-1], 'UNKNOWN shape')


SHAPE = {'upright phone': 'upright phone, 393 by 852 pt (1179 by 2556 px), shape 0.461 within 0.005; safe box x 16 to 377, y 60 to 818',
         'sideways phone': 'sideways phone, 852 by 393 pt (2556 by 1179 px), shape as LR125; safe box x 59 to 793, y 12 to 369',
         'iPad': 'iPad, shape 1.333 within 0.005 (LR-U2)', 'computer': 'computer, shape 1.778 within 0.005 (LR-U2)'}


def sizes(dev):
    prim = '52' if dev == 'sideways phone' else '56'
    return ('primary button %s pt high and 120 pt wide or more; secondary button, tab and tapped row 52 pt high (tab 88 pt wide or more); Pause 48 by 48 pt; gaps 8 pt; smallest text 11 pt; button labels 15 pt (LR223)' % prim)


TOPIC = [  # (pattern on the picture name, ruling, what the composed screen must hold)
    (r'^UI59', 'LR-U6', 'Skip is one kit part: a secondary plate 52 pt high, 2.3 to 2.5 times as wide as high (about 125 by 52 pt), dark iron, gold rim, fast-forward icon and the word Skip, bottom left inside the safe box; the width-match line against UI22 gives way'),
    (r'^UI85', 'LR-U17, LR234', 'the level-up cards use the one card face as UI58 draws it (picture tile on the left, dark ink name on parchment, 4.5 to 1), not the gold-name face; the Skip tool shows its number, `Skip +{xp} XP`, never under +1; the sentence "Skip the show any time." only on the reveal, where Skip is; the experience bar is present'),
    (r'^UI86', 'LR-U18', 'the land-rule ribbon is one kit part: level, dark iron, neutral light text, 36 pt high, caption 12 pt or larger on up to two lines, inside the safe box'),
    (r'^UI86-\d_m6', 'LR-U18 (2)', "moment 6 shows the beat the plan names: after the carrier's 0.22 s step the copy's body is gone and the carrier's Cut-in lane (1.50 by 0.52 L) begins at its new, shadowed feet"),
    (r'^UI86-\d_m3', 'LR-U18 (3), LR230', "carrier and bracket are placed together by code: the bracket a flat rectangle 1.50 by 0.45 L, crosswise to the carrier's strike and clear of its body"),
    (r'^UI7[01]', 'LR-U16', 'every tapped seal or flag is 52 pt across or more with a touch rectangle of 52 by 52 pt and 8 pt to its neighbours; route dots, badges and pips carry no size floor'),
    (r'^UI71-4_m3', 'LR-U3', 'fog boxes are set by rule from the layout (the patch rectangle shrunk 10% each side), so the gold glow and badge lie outside the box that is read'),
    (r'^UI70-3', 'LR110 (L6)', 'Land 8 reads Highdawn Terrace'),
    (r'^UI73-3', 'LR-U19', 'one picker open at a time with RIDE OUT fixed at the bottom, so two moments: the mount picker open (nine slots, the Giant Boar and the White Hart among them) and the weapon picker open (four starters and the found-weapon line); a closed picker is a one-line row; the Buy confirm is laid over the weapon-picker moment'),
    (r'^UI74', 'LR-U20, LR-U8', "look names at 16 pt on up to two lines and ACHIEVEMENT, task and count at 14 pt; the cell grows to hold them (two columns on the upright phone); moment 2 is a true scroll state of moment 1's list"),
    (r'^UI76', 'LR-U21, LR-U7', 'the six mutation rows are tapped controls: 52 pt high, touch 48 pt, 8 pt gaps, stage line 14 pt; where six do not fit, two columns of three first, then a list that scrolls in a fixed frame; rows and text never shrink'),
    (r'^UI63-3_m1', 'LR-U22', "the first-defeat hint sits on its own line beside UPGRADES, outside the button's plate, 11 pt or larger in its 313 pt room on up to two lines; no button carries a second line"),
    (r'^UI82-1', 'LR-U8', 'a name is never shortened and text never drops under 11 pt: two rows of three slots, each 110 pt wide or more, so the captions fit'),
    (r'^UI69-\d_m5', 'LR-U4', 'DELETE SAVE has the destructive fill #CC2C16 (hue 355 to 12 degrees) with a white #FFFFFF label; CANCEL keeps the default focus'),
    (r'^UI67-3_m3', 'LR-U5, LR-U1', 'the Settings gear lies whole inside the safe box (it now stands at y 5 to 54 pt, above y 60)'),
    (r'^UI61-3_m1|^UI64-1_m3', 'LR-U23', ''),
]
BACK = ('LR-U11', 'Back is the one kit plate: arrow and the word BACK, 52 pt high, 120 pt wide or more, inside the safe box')
PAUSE = ('LR-U5, LR236', 'the HUD is one composite laid by code; Pause 48 by 48 pt inside the safe box (upright: x 329 to 377, y 60 to 108; HUD rows run down from y 60)')
HUD_ONLY = {'UI85-2_m2', 'UI86-2_m2', 'UI86-2_m6', 'UI86-3_m2', 'UI86-4_m2'}
COMP_PROOF = ("owed for this screen: no composed picture exists. The method is proved on the Pause pilot only (screen_compose_pilot: Pause composed on two phone shapes, sizes right by construction; STATED by the pilot's notes). "
              "The size lines already fail this Round 6 picture (the recorded fault) and must pass the composed one.")


def screen_row(pic, extra_next='', extra_why='', flag='', fault_override=None):
    dev = device(pic)
    r = OLD.get(pic) or NEW.get(pic) or {}
    fault = fault_override or clean(r.get('fault')) or 'no fault recorded before the decisions file'
    cites, holds = ['LR231', 'LR-U13'], []
    for pat, cite, hold in TOPIC:
        if re.search(pat, pic):
            cites.append(cite)
            if hold:
                holds.append(hold)
    ftxt = fault + ' ' + clean(r.get('saw'))
    if re.search(r'\bBACK\b|\bBack\b', ftxt):
        cites.append(BACK[0])
        holds.append(BACK[1])
    if 'Pause' in ftxt or pic.startswith(('UI85', 'UI86', 'UI56')):
        cites.append(PAUSE[0])
        holds.append(PAUSE[1])
    needs = clean(r.get('compose_needs') or r.get('composed_needs'))
    if len(needs) < 25:
        needs = ''
    helper_next = clean(r.get('next')) if pic in NEW else ''
    nx = ("Compose again by code from painted parts in the next round (LR231); the whole screen does not go back to the generator. Shape: %s. "
          "What the picture got wrong: %s. The composed screen must hold: %s; %s. Words are set in the typeface (Vollkorn Bold for titles, labels, names and numerals; Noto Sans for small text; LR232) from the plan's text keys. "
          % (SHAPE.get(dev, dev), fault.rstrip('.'), sizes(dev), '; '.join(holds) if holds else 'every control and word inside the safe box (LR-U5)'))
    if needs:
        nx += 'Painted parts and art it needs: %s. ' % needs.rstrip('.')
    if helper_next:
        nx += "Helper's note: %s " % helper_next
    if extra_next:
        nx += extra_next + ' '
    nx += 'Until it is composed the Round 6 picture stands as a look reference with its measured sizes on the tile; its fault stays written (LR-U13).'
    ts = ("On the composed picture, read from the layout file (LR-U10; a reading within 1 px is a tie): shape as named; every control at the LR223 size for its role; text 11 pt or more and at its keyed size; "
          "every control and word inside the safe box (LR-U5); words equal the plan's keys. A reviewer ticks that beside this painted reference at phone size it does not read poorer (LR231).")
    if clean(r.get('test')):
        ts += " Helper's lines for this screen (where one says 48 pt for a button, tab or row, LR223 governs): " + clean(r.get('test'))[:330]
    err = clean(r.get('entry_or_test_error'))
    KW = r'runtime|needs a build|cannot be run on a picture|no picture can pass'
    bits = [b.strip() for b in re.split(r'(?<=[.;])\s+(?=[A-Z"\'])', err) if re.search(KW, b)]
    if bits:
        ts += ' Build check (LR235), not run on a picture: ' + ' '.join(bits)[:300]
        cites.append('LR235')
    if pic in HUD_ONLY:
        flag = (flag + '; ' if flag else '') + ("needs ruling: the only recorded fault is the HUD Pause size, which LR236 charges once on the HUD tile; does this moment's verdict become pass now? "
                                                "I would pass it as a look reference and keep this compose row.")
    why = ', '.join(dict.fromkeys(cites)) + '. ' + extra_why
    row(pic, U, 'compose', nx, ts, COMP_PROOF, why, wave=5, flag=flag)


# ---- screens that stand
for pic in ('UI66-2_m3_c', 'UI66-3_m2_c', 'UI66-3_m3_c', 'UI66-3_m4_c', 'UI66-3_m5_c'):
    row(pic, U, 'stands',
        "No new picture in the second pass. The size fault was inherited from a kept picture whose Keep line says leave the control alone; no Test ties a control's size to a kept picture. The picture stands as a look reference with its measured size written on the tile. The screen is composed by code next round like every screen (LR231).",
        "None on this picture. On the composed screen: LR223 sizes read from the layout file.",
        "proved by ruling: LR223 (4) and LR-U9 name the case.", 'LR223 (4); LR-U9; LR231.', wave=1, flag='verdict change: fault to pass')
for pic in ('UI86-1_plate2', 'UI86-2_plate2', 'UI86-3_plate2', 'UI86-4_plate2'):
    row(pic, U, 'by code',
        "No new picture. The diagnostic plate is dropped from the record: it only logs the stop or seam of its moment 3, which carries the fault itself.",
        "The plate is no longer listed as a picture with a verdict; the fault stays on moment 3 of the same tile.",
        "proved by ruling: LR229 (3) charges a fault once.", 'LR229 (3) (a fault is charged once, on the picture that has it).', wave=1,
        flag='record change only')

# ---- wrong shown take: two rows each (record fix now; compose later)
row('UI61-3_m1', U, 'by code',
    "Fix in the record now, no new picture: show take 1, now take 2. Take 1 has the Time, Gold and Kills header, the four plan buttons (RESUME, SETTINGS, RESTART, LEAVE) and the frozen run. Take 2 (three buttons, ABANDON RUN, no header, no run behind) is kept hidden with those faults written.",
    "LANDED and README show take 1; take 2 hidden with its faults of words written.", "proved by reading both takes (MEASURED by eye by the helper, faults_screens_b).",
    'LR-U23; LR-B11 with L9 (the shown-take rule holds for screens).', wave=1, flag='two faults: this row is the wrong shown take; the second row is the compose row')
row('UI64-1_m3', U, 'by code',
    "Fix in the record now, no new picture: show take 1, now take 2. Take 1 reads GIANT BOAR RAIDER over GIANT at 05:00. Take 2 names Castellan Vane over APPROACHES at 04:00 and is kept hidden with that fault of words written.",
    "LANDED and README show take 1; take 2 hidden with its fault of words written.", "proved by reading both takes (MEASURED by eye by the helper, faults_screens_b).",
    'LR-U23; LR-B11 with L9.', wave=1, flag='two faults: this row is the wrong shown take; the second row is the compose row')
screen_row('UI61-3_m1', extra_next='Take 1 is the look reference (shape 0.4008 against 0.461; tabs 40.6 pt).',
           flag='two faults: second row (compose) of UI61-3_m1',
           fault_override='take 1: canvas 794x1981 (0.4008, wants 0.461), tabs 40.6 pt and tiny rows; take 2: wrong buttons, no header, canvas 934x1684')
screen_row('UI64-1_m3', extra_next='Take 1 is the look reference.', flag='two faults: second row (compose) of UI64-1_m3')

COMPOSE_OLD = [p for p, r in OLD.items() if r['group'] == 4 and not p.startswith('UI66')]
COMPOSE_NEW = [p for p in NEW if p.startswith('UI') and '_plate2' not in p and p not in ('UI61-3_m1', 'UI64-1_m3')]
RESCORE6 = {'UI68-3_m3_c', 'UI69-3_m2_c', 'UI69-3_m4_c', 'UI75-3_m3', 'UI77-1_m2', 'UI78-3_m1'}
for pic in COMPOSE_OLD + COMPOSE_NEW:
    if pic in ('UI59-1_m2', 'UI59-2_m3'):
        continue
    en, ew, fl = '', '', ''
    if pic in RESCORE6:
        ew = 'Question 10: a size-only fault is not scored away; it is read again under LR-U10 and the screen is composed. '
        fl = 'LR-U10 re-read: within 1 px of the line this is a tie, not a fault'
    if pic == 'UI80-3_m3':
        ew = 'LR-U1 is a verdict rule for crops already made and orders no new crop, so this 794x1981 picture is not cropped now. '
        fl = 'shape is the only fault; everything else on the picture passes'
    if pic in ('UI59-4_m2', 'UI59-4_m3'):
        en = 'The plate carries the one word Skip and nothing else.'
    screen_row(pic, extra_next=en, extra_why=ew, flag=fl)
for pic in ('UI59-1_m2', 'UI59-2_m3'):
    row(pic, U, 're-test',
        "No new picture. The Test line \"matches UI22's on the same shape within 10% of width\" gives way (LR-U6, LR-U9). The Skip on this picture is read against LR-U6 itself: 2.3 to 2.5 times as wide as high, and 52 pt high on iPad. If it passes, the picture stands as a look reference; if not, the fault is written again as a size fault. Either way the screen is composed by code next round (LR231).",
        "Skip drawn box (LR-U10): width over height 2.3 to 2.5; on iPad 52 pt high; a reading within 1 px is a tie.",
        "owed: the reading on this picture and on the UI22 picture of the same shape.", 'LR-U6; LR-U9; LR-U10; LR231.', wave=1,
        flag='LR-U6 gives the 52 pt height for phones and iPad only; the computer is read on the proportion alone')

# ---- verdict changes: pass to fault
for pic in ('UI69-1_m5', 'UI69-2_m5', 'UI69-3_m5_c', 'UI69-4_m5'):
    screen_row(pic, extra_why='Verdict changes pass to fault: the DELETE SAVE fill is orange, outside the destructive hue of LR-U4 (STATED by the task file and the screens draft). ',
               flag='verdict change: pass to fault', fault_override='DELETE SAVE fill is orange, not the destructive red of LR-U4')
screen_row('UI67-3_m3_c', extra_why='Verdict changes pass to fault under LR-U1 with LR-U5: the crop left the gear at y 5 to 54 pt, outside the safe box (STATED by the screens draft). ',
           flag='verdict change: pass to fault', fault_override='Settings gear at y 5 to 54 pt, above the safe box top of y 60')
screen_row('UI68-3_m1_c', extra_why='LR-U1 says the three method faults written on UI68-3_m1_c takes 1 to 3 stand; LANDED_11 shows take 4 as pass. ',
           flag='needs ruling: LR-U1 names takes 1 to 3 as faults and LANDED_11 shows take 4 as pass; does take 4 stand? I would let take 4 stand as a look reference and drop this row.',
           fault_override='method faults on takes 1 to 3 (the crop moved or clipped a control); the shown take 4 is recorded as pass')
screen_row('UI56-1', extra_next="This is the HUD's own tile for the upright phone: the Pause fault of every upright run moment is charged here once (LR236).",
           extra_why='LR-U5 as the lead settled it (no exception for the HUD) replaces the upright Pause place of LR141; LR236 charges the HUD once. ',
           flag='verdict change: pass to fault; needs check: UI56-1 is the only HUD tile in LANDED_11 (upright phone); the HUD tiles for the other three shapes are UNKNOWN to me',
           fault_override='upright Pause stands outside x 329 to 377, y 60 to 108 (the entry placed it under LR141)')
