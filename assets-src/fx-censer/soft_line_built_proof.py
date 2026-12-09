#!/usr/bin/env python3
"""THE PROOF OF THE CENSER'S CURLS BUILT WITH THE LINE AT A THIRD (the lead's ruling of Dec 8, 2026, 11:17 AM MT: "THE LINE AT 33 PERCENT,
WITH 0.45 ... BUILD NOW ... by soft_line_cut.py alone (no take, no pixel painted in) ... and the proof beside it").

    python3 assets-src/fx-censer/soft_line_built_proof.py pack
    bash assets-src/fx-censer/soft_line_stills.sh <p|d> <wide|phoneUpright> built      (each case of CASES, one at a time)
    DK_MAIN=<main> DK_HEAD=<this tree's head> [DK_LOOK=1] python3 assets-src/fx-censer/soft_line_built_proof.py sheet

`pack` PROVES, and stops where one fails:
  (1) pieces/curls-inked.png is, byte for byte, the piece the game's pack was made from (its sha256 against the pack's `sources`): the inked
      cut is kept whole. (Once the sheets builder has laid the pack from the built piece this is no longer so: the script then says so and
      makes no copy.)
  (2) pieces/curls.png IS that inked piece through soft_line_cut.py's `piece`, made again here, pixel for pixel in all four channels; no
      pixel painted in, no alpha raised; and it is the piece of the sheet the lead looked at (out/work/soft_line/curls-line033.png, where
      that file is still on the disk) pixel for pixel wherever that piece is painted; where that piece is clear this one holds one step
      of alpha at the most (the pixels the thinned edge would clear, kept painted so that the packer crops to the inked cut's box).
  (3) THE PACKER'S OWN FRAME of the built piece (soft_line_built.mjs: readPart, buildPart, no pack written) has TODAY'S size, L and anchor,
      and the anchor's place in the frame, counted back to the piece, is the anchor of part.json.
  then it lays that frame, with the packer's own size, L and anchor, into a COPY of the game's pack under out/work/soft_line/pack-linebuilt
  (hard links; only common's sheet and pack.json written new; the game's pack never written; the sheet outside the old frame's rectangle
  equal to the game's pixel for pixel). The copy is committed nowhere: the game's pack is the sheets builder's to lay.

`sheet` reads the cuts the built game drew from that copy (soft_line_stills.sh ... built) and PROVES ON THE DRAWN PICTURES:
  (4) the bare floor (no ground look) equals the cut of the sheet's ride pixel for pixel (nothing but the smoke differs);
  (5) the built piece through the packer's own frame, DRAWN, against the cut the lead looked at (the 33 percent column of the sheet of
      10:52 AM): the pixels that differ and the most a channel differs by are counted, at the
      cap and at 0.45; a channel off by SEEN steps or more stops the script (the picture ruled on would not be the picture built);
  (6) the built differs from today's (the game's own still) and is counted;
  (7) THE PLACE ON THE DRAWN PICTURE: the middle of the smoke's own change of the floor (every pixel weighed by how much it changes),
      built against the sheet's, in px (0 wanted): the smaller frame moved nothing.
and writes proof/soft-line-built-measures.json and the proof picture.
"""
import hashlib, json, os, shutil, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
PACK = ROOT / 'public/assets'
WORK = ROOT / 'out/work/soft_line'
CUTS = ROOT / 'out/work'
PROOF = HERE / 'proof'
MAIL = ROOT / 'out/work/mail'
FRAME = 'fx-censer/curls'
INKED = 'assets-src/fx-censer/pieces/curls-inked.png'
BUILT = 'assets-src/fx-censer/pieces/curls.png'
COPY = WORK / 'pack-linebuilt'
SEEN = 8                 # PICK: a change of a channel an eye catches (as on the sheet of 10:52 AM, soft_line_sheet.py)
PLACE_PX = 0.25          # PICK: px the middle of the drawn smoke may lie from the sheet's before the script stops
CASES = (('d', 'wide'), ('p', 'wide'), ('d', 'phoneUpright'), ('p', 'phoneUpright'))
FLOORS = {'p': 'the palest paving', 'd': 'the darkest floor'}
WINDOWS = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
SHOWN = ('d', 'wide'), ('p', 'wide')   # the proof picture's two columns
GROUND, INK, DIM, WARM = (16, 16, 20), (236, 236, 240), (176, 176, 184), (244, 208, 120)
PARTNER = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
SETTINGS = json.loads((ROOT / 'src/data/settings.json').read_text())
CAP = SETTINGS['weapon_ground_alpha_max']['value']


def die(msg):
    print(f'soft line built: STOPPED: {msg}', file=sys.stderr)
    sys.exit(1)


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def rgba(path):
    return np.array(Image.open(path).convert('RGBA'))


def alpha_box(px):
    ys, xs = np.nonzero(px[:, :, 3] > 0)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def pack():
    sys.path.insert(0, str(HERE))
    import soft_line_cut
    game = json.loads((PACK / 'common/pack.json').read_text())
    inked, built = rgba(ROOT / INKED), rgba(ROOT / BUILT)
    said = {'inked': {'file': INKED, 'sha256': sha(ROOT / INKED), 'alphaBox': alpha_box(inked)},
            'built': {'file': BUILT, 'sha256': sha(ROOT / BUILT), 'alphaBox': alpha_box(built)}}
    # (1)
    said['theGamesPackIsMadeFromTheInkedPiece'] = game['sources'].get(BUILT) == said['inked']['sha256']
    # (2)
    again, facts = soft_line_cut.piece(inked)
    if (again != built).any():
        die('pieces/curls.png is not the inked piece through soft_line_cut.py')
    if ((built[:, :, 3] > 0) & (inked[:, :, 3] == 0)).any() or (built[:, :, 3].astype(int) > inked[:, :, 3].astype(int)).any():
        die('paint was added')
    said['built'].update({'isTheInkedPieceThroughTheScriptPxForPx': True, 'line': facts['line'], 'picks': facts['picks'], 'pxPaintedIn': 0,
                          'pxWhoseAlphaRose': 0, 'pxThatDifferFromTheInked': int((built != inked).any(axis=2).sum()),
                          'pxPaintedOfTheInked': int((inked[:, :, 3] > 0).sum()), 'pxPainted': int((built[:, :, 3] > 0).sum()),
                          'alphaSumOfTheInked': facts['alphaSumOfTodays'], 'inkLight': facts['inkLight'], 'bodyLight': facts['bodyLight'],
                          'darkestLightLeft': facts['darkestLightLeft']})
    looked = WORK / 'curls-line033.png'
    if looked.exists():
        lk = rgba(looked)
        there = lk[:, :, 3] > 0
        if (lk[there] != built[there]).any():
            die('pieces/curls.png is not the piece of the sheet the lead looked at, where that piece is painted')
        rest = built[:, :, 3][~there]
        if rest.max() > 1:
            die('where the sheet\'s piece is clear this piece holds more than one step of alpha')
        said['built']['isThePieceOfTheSheetLookedAtWhereThatIsPaintedPxForPx'] = True
        said['built']['pxTheSheetsPieceHasClearAndThisKeepsAtOneStepOfAlpha'] = int((rest == 1).sum())
    else:
        said['built']['isThePieceOfTheSheetLookedAtWhereThatIsPaintedPxForPx'] = 'UNKNOWN: out/work/soft_line/curls-line033.png is not on this disk'
    # (3)
    WORK.mkdir(parents=True, exist_ok=True)
    frame_png = WORK / 'frame-built.png'
    r = subprocess.run(['node', str(HERE / 'soft_line_built.mjs'), str(frame_png)], capture_output=True, text=True, cwd=ROOT)
    if r.returncode != 0:
        die(r.stderr)
    f = json.loads(r.stdout)
    if f['sources'][BUILT] != said['built']['sha256'] or f['warnings']:
        die(f'the packer read {f["sources"]}, warnings {f["warnings"]}')
    part = json.loads((HERE / 'part.json').read_text())
    # the frame's px for one px of the piece, each way; the anchor's place in the frame, counted back to the piece
    b = said['built']['alphaBox']
    kx, ky = f['w'] / (b[2] - b[0]), f['h'] / (b[3] - b[1])
    back = [b[0] + f['ax'] * f['w'] / kx, b[1] + f['ay'] * f['h'] / ky]
    if abs(back[0] - part['anchor'][0]) > 0.01 or abs(back[1] - part['anchor'][1]) > 0.01:
        die(f'the frame\'s anchor counts back to {back} of the piece, {part["anchor"]} wanted')
    was = game['frames'][FRAME]
    # the frame keeps today's size, L and anchor (the painters and the book of the pack read them)
    if (f['w'], f['h']) != (was['w'], was['h']) or any(abs(f[k2] - was[k2]) > 1e-5 for k2 in ('wL', 'hL', 'ax', 'ay')):
        die(f'the packer\'s frame is {f["w"]}x{f["h"]}, {f["wL"]} x {f["hL"]} L, anchor {f["ax"]}, {f["ay"]}: today\'s is {was}')
    said['packersFrame'] = {'w': f['w'], 'h': f['h'], 'wL': f['wL'], 'hL': f['hL'], 'ax': f['ax'], 'ay': f['ay'],
                            'anchorCountedBackToThePiece': [round(back[0], 3), round(back[1], 3)], 'anchorOfThePart': part['anchor'],
                            'todays': {k2: was[k2] for k2 in ('w', 'h', 'wL', 'hL', 'ax', 'ay')}}
    if not said['theGamesPackIsMadeFromTheInkedPiece']:
        if game['sources'].get(BUILT) != said['built']['sha256']:
            die('the game\'s pack is made from neither the inked piece nor the built')
        said['copy'] = 'none: the game\'s pack is already made from the built piece'
        (WORK / 'soft-line-built.json').write_text(json.dumps(said, indent=1) + '\n')
        print(json.dumps(said))
        return
    # the copy
    row = game['sheets'][was['sheet']]
    sheet_path = PACK / 'common' / row['file']
    before = sha(sheet_path)
    sheet = rgba(sheet_path)
    x, y, w, h = was['x'], was['y'], was['w'], was['h']
    fr = rgba(frame_png)
    if fr.shape[1] > w or fr.shape[0] > h:
        die(f'the built frame is {fr.shape[1]}x{fr.shape[0]}: larger than today\'s rectangle {w}x{h}')
    new = sheet.copy()
    new[y:y + h, x:x + w] = 0
    new[y:y + fr.shape[0], x:x + fr.shape[1]] = fr
    shutil.rmtree(COPY, ignore_errors=True)
    (COPY / 'common').mkdir(parents=True)
    for name in sorted(os.listdir(PACK)):
        if name == 'common':
            continue
        src = PACK / name
        if src.is_dir():
            shutil.copytree(src, COPY / name, copy_function=os.link)
        else:
            os.link(src, COPY / name)
    new_path = COPY / 'common' / row['file']
    Image.fromarray(new, 'RGBA').save(new_path, 'WEBP', lossless=True, exact=True, quality=100, method=4)
    read = rgba(new_path)
    if (read != new).any():
        die('the sheet read back from its file is not the sheet laid')
    outside = np.ones(sheet.shape[:2], bool)
    outside[y:y + h, x:x + w] = False
    if (read[outside] != sheet[outside]).any():
        die('the sheet differs from the game\'s outside the frame')
    copy = json.loads(json.dumps(game))
    raw = new_path.read_bytes()
    copy['sheets'][was['sheet']]['bytes'] = len(raw)
    copy['sheets'][was['sheet']]['sha256'] = hashlib.sha256(raw).hexdigest()
    copy['frames'][FRAME].update({'w': f['w'], 'h': f['h'], 'wL': f['wL'], 'hL': f['hL'], 'ax': f['ax'], 'ay': f['ay']})
    (COPY / 'common/pack.json').write_text(json.dumps(copy))
    for name in sorted(os.listdir(PACK / 'common')):
        if name not in (row['file'], 'pack.json'):
            os.link(PACK / 'common' / name, COPY / 'common' / name)
    if sha(sheet_path) != before:
        die('THE GAME\'S OWN PACK WAS WRITTEN: stop and say it')
    said['copy'] = {'pack': str(COPY.relative_to(ROOT)), 'rectOfTodays': [x, y, w, h], 'frameLaid': [x, y, f['w'], f['h']],
                    'sheetOutsideTheRectPxForPx': True, 'theGamesPackWritten': False}
    (WORK / 'soft-line-built.json').write_text(json.dumps(said, indent=1) + '\n')
    print(json.dumps(said))


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def wrap(draw, text, fnt, width):
    out, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if draw.textlength(trial, font=fnt) <= width:
            line = trial
        else:
            out.append(line)
            line = word
    out.append(line)
    return out


def middle(change):
    wgt = np.abs(change).sum(axis=2).astype(np.float64)
    ys, xs = np.mgrid[0:wgt.shape[0], 0:wgt.shape[1]]
    return float((xs * wgt).sum() / wgt.sum()), float((ys * wgt).sum() / wgt.sum())


def sheet():
    MAIN, HEAD = os.environ.get('DK_MAIN', ''), os.environ.get('DK_HEAD', '')
    if len(MAIN) != 40 or len(HEAD) != 40:
        die('DK_MAIN and DK_HEAD are full shas')
    LOOK = os.environ.get('DK_LOOK', '') == '1'
    said = json.loads((WORK / 'soft-line-built.json').read_text())
    if not isinstance(said.get('copy'), dict):
        die('no copy of the pack was made (run `pack` first)')
    cap_key, strong_key = f'ground{round(CAP * 100)}', None
    cases, cells = {}, {}
    for floor, window in CASES:
        K = CUTS / f'sl_{floor}_{window}'
        facts = {n: json.loads((K / f'line{n}.json').read_text()) for n in ('100', '033', 'built')}
        if facts['built']['pack'] != said['copy']['pack'] or facts['100']['pack'] != 'public/assets':
            die(f'{floor} {window}: drawn from {facts["built"]["pack"]} and {facts["100"]["pack"]}')
        if len({(v['tick'], tuple(v['box']), v['pxPerL']) for v in facts.values()}) != 1:
            die(f'{floor} {window}: the three rides are not one tick, one cut, one view')
        keys = sorted((k for k in facts['built']['cuts'] if k.startswith('ground')), key=lambda k: int(k[6:]))
        strong_key = keys[-1]

        def px(n, key):
            return np.asarray(Image.open(K / facts[n]['cuts'][key]).convert('RGB')).astype(np.int32)
        # (4)
        if (px('built', 'ground0') != px('033', 'ground0')).any() or (px('built', 'ground0') != px('100', 'ground0')).any():
            die(f'{floor} {window}: the bare floor is not the sheet\'s ride\'s, pixel for pixel')
        if (px('built', 'game') != px('built', cap_key)).any():
            die(f'{floor} {window}: the page\'s hand at the cap is not the ride\'s own still')
        row = {'tick': facts['built']['tick'], 'pxPerL': facts['built']['pxPerL'], 'box': facts['built']['box'],
               'groundShownAt': facts['built']['groundShownAt'], 'bodiesInTheCut': facts['built']['bodiesInTheCut'],
               'riderHurt': facts['built']['riderHurt']}
        for name, key in (('cap', cap_key), ('stronger', strong_key)):
            b, s, t, bare = px('built', key), px('033', key), px('100', key), px('built', 'ground0')
            d = np.abs(b - s).max(axis=2)
            # (5)
            if int(d.max()) >= SEEN:
                die(f'{floor} {window}, {name}: the built piece drawn is off the sheet\'s cut by {int(d.max())} steps of a channel')
            # (6)
            dt = np.abs(b - t).max(axis=2)
            if not (dt > 0).any():
                die(f'{floor} {window}, {name}: the built equals today\'s pixel for pixel')
            # (7)
            mb, ms = middle(b - bare), middle(s - bare)
            off = [round(mb[0] - ms[0], 3) + 0.0, round(mb[1] - ms[1], 3) + 0.0]
            if abs(off[0]) > PLACE_PX or abs(off[1]) > PLACE_PX:
                die(f'{floor} {window}, {name}: the drawn smoke\'s middle lies {off} px from the sheet\'s')
            row[name] = {'pxThatDifferFromTheSheetsCut': int((d > 0).sum()), 'mostAChannelDiffersBy': int(d.max()),
                         'pxOffByThreeStepsOrMore': int((d >= 3).sum()), 'pxThatDifferFromTodays': int((dt > 0).sum()),
                         'pxThatDifferFromTodaysBySeen': int((dt >= SEEN).sum()), 'middleOfTheDrawnSmokeOffTheSheetsPx': off,
                         'pxInTheCut': int(d.size)}
            cells[(floor, window, name)] = b
        cells[(floor, window, 'today')] = px('100', 'game')
        cases[f'{floor} {window}'] = row
    out = {'main': MAIN, 'head': HEAD, 'picks': {'SEEN': SEEN, 'PLACE_PX': PLACE_PX}, 'read': {'weapon_ground_alpha_max': CAP},
           'piece': said, 'drawn': cases, 'sheets': []}
    strong = int(strong_key[6:]) / 100
    # the proof picture: the packer's two frames, then the cuts
    f_h, f_b, f_t, f_s = font(20, True), font(14, True), font(13), font(12)
    game = json.loads((PACK / 'common/pack.json').read_text())
    was = game['frames'][FRAME]
    todays_frame = rgba(PACK / 'common' / game['sheets'][was['sheet']]['file'])[was['y']:was['y'] + was['h'], was['x']:was['x'] + was['w']]
    built_frame = rgba(WORK / 'frame-built.png')
    cw = cells[(SHOWN[0][0], SHOWN[0][1], 'cap')].shape[1]
    ch = cells[(SHOWN[0][0], SHOWN[0][1], 'cap')].shape[0]
    pad, gap = 20, 12
    W = pad * 2 + 3 * cw + 2 * gap
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    pf = said['packersFrame']
    b = said['built']
    worst = max(max(v['cap']['mostAChannelDiffersBy'], v['stronger']['mostAChannelDiffersBy']) for v in cases.values())
    offs = [abs(o) for v in cases.values() for n in ('cap', 'stronger') for o in v[n]['middleOfTheDrawnSmokeOffTheSheetsPx']]
    head = [
        (f_h, INK, "The Censer's curls BUILT with the line at 33 percent: the packer's own frame of the piece, in a copy of the pack, drawn by the built game beside today's."),
        (f_t, DIM, f'THE PROOF OF A PIECE (the keeper\'s row O1036; the lead\'s ruling of Dec 8, 11:17 AM MT). THE TREE: main {MAIN[:8]} under the effects\' head {HEAD[:8]}; seed 20261202; the page\'s own rider with the Censer alone, tick {cases["d wide"]["tick"]}; the closer view; every cut and both frames at 100 percent.'),
        (f_t, DIM, f'THE PIECE: assets-src/fx-censer/pieces/curls.png, the cut\'s inked piece (kept as pieces/curls-inked.png, byte for byte the piece of today\'s pack) through soft_line_cut.py alone. MEASURED: {b["pxPaintedIn"]} px painted in, {b["pxWhoseAlphaRose"]} px whose alpha rose; {b["pxThatDifferFromTheInked"]} px differ from the inked; the darkest light left {b["darkestLightLeft"]} against the ink\'s {b["inkLight"]} and the body\'s {b["bodyLight"]}. It is the piece of the sheet looked at px for px wherever that is painted; {b.get("pxTheSheetsPieceHasClearAndThisKeepsAtOneStepOfAlpha", "UNKNOWN")} px the thinned edge would clear are kept at ONE step of alpha of 255, so that the packer crops to the inked cut\'s box.'),
        (f_t, DIM, f'THE PACKER\'S FRAME: {pf["w"]}x{pf["h"]} px, {pf["wL"]:.4f} x {pf["hL"]:.4f} L, anchor {pf["ax"]:.4f}, {pf["ay"]:.4f}: TODAY\'S size, L and anchor (the script stops if not); its anchor counts back to {pf["anchorCountedBackToThePiece"]} of the piece, the part\'s {pf["anchorOfThePart"]}.'),
        (f_t, DIM, f'MEASURED ON THE DRAWN PICTURES, four cases (the darkest floor and the palest paving, the computer and the upright phone), at the cap and at {strong}: against the 33 percent cut of the sheet looked at, a channel differs by {worst} of 255 at the most; the middle of the drawn smoke lies {max(offs):.3f} px from the sheet\'s at the most (0 wanted); the bare floor is equal px for px.'),
        (f_t, WARM, 'NOT IN THE GAME until the sheets builder lays the pack and the scene shows the smoke at 0.45 (one round or neither, the same ruling). The copy of the pack is committed nowhere.'),
        (f_t, DIM, PARTNER),
    ]

    def height(block, width=W - pad * 2):
        return sum(len(wrap(probe, t, f, width)) * (f.size + 5) + 6 for f, _, t in block)
    fh = max(todays_frame.shape[0], built_frame.shape[0])
    cap_h = 17 * 4 + 6
    H = pad + height(head) + 8 + 22 + fh + 14 + 2 * (22 + 3 * 0 + ch + cap_h + 8) + pad
    im = Image.new('RGB', (W, H), GROUND)
    dr = ImageDraw.Draw(im)
    y = pad
    for f, col, t in head:
        for ln in wrap(dr, t, f, W - pad * 2):
            dr.text((pad, y), ln, font=f, fill=col)
            y += f.size + 5
        y += 6
    y += 8
    dr.text((pad, y), 'THE PACK\'S FRAME, TODAY\'S (inked)', font=f_b, fill=WARM)
    dr.text((pad + cw + gap, y), 'THE PACKER\'S FRAME OF THE BUILT PIECE', font=f_b, fill=INK)
    y += 22
    for i, fr in enumerate((todays_frame, built_frame)):
        tile = Image.new('RGB', (cw, fh), (58, 62, 54))   # a flat ground of no floor: the frame's own paint over it, whole
        tile.paste(Image.fromarray(fr, 'RGBA'), ((cw - fr.shape[1]) // 2, (fh - fr.shape[0]) // 2), Image.fromarray(fr, 'RGBA'))
        im.paste(tile, (pad + i * (cw + gap), y))
    for ln_i, ln in enumerate(wrap(dr, 'Both frames whole on a flat ground of no floor, at the pack\'s own size. The game lays them at the cap, as below.', f_s, cw)):
        dr.text((pad + 2 * (cw + gap), y + ln_i * 17), ln, font=f_s, fill=DIM)
    y += fh + 14
    for floor, window in SHOWN:
        v = cases[f'{floor} {window}']
        dr.text((pad, y), f'{FLOORS[floor].upper()}, {WINDOWS[window].upper()}', font=f_b, fill=INK)
        y += 22
        cols = (('today', 'TODAY, the game\'s own still (the cap)', None), ('cap', f'BUILT PIECE at the cap ({CAP})', v['cap']),
                ('stronger', f'BUILT PIECE at {strong}, the page\'s hand', v['stronger']))
        for i, (key, label, m) in enumerate(cols):
            x = pad + i * (cw + gap)
            im.paste(Image.fromarray(cells[(floor, window, key)].astype(np.uint8)), (x, y))
            words = label + '.'
            if m:
                words += f' MEASURED: {m["pxThatDifferFromTodays"]} px differ from today\'s; from the sheet\'s cut a channel is off by {m["mostAChannelDiffersBy"]} at the most; the smoke\'s middle {m["middleOfTheDrawnSmokeOffTheSheetsPx"]} px off it.'
            lines = wrap(dr, words, f_s, cw)
            if len(lines) * 17 > cap_h:
                die(f'the words under a cut do not fit ({len(lines)} lines)')
            for ln_i, ln in enumerate(lines):
                dr.text((x, y + ch + 5 + ln_i * 17), ln, font=f_s, fill=WARM if key == 'today' and ln_i == 0 else DIM)
        y += ch + cap_h + 8
    im = im.crop((0, 0, W, y + pad))
    name = f"Dusk Knight - The Censers curls built with the line at 33 percent, the packers own frame drawn beside todays, computer at true size - main {MAIN[:8]} under {HEAD[:8]} - {im.size[0]}x{im.size[1]}.png"
    if len(name.encode()) > 255:
        die('the name is too long')
    dst = Path('/tmp/dg/sl_look') if LOOK else PROOF
    dst.mkdir(parents=True, exist_ok=True)
    im.save(dst / name, optimize=True)
    size = (dst / name).stat().st_size
    if size > 3_000_000:
        die(f'{name}: {size} B')
    out['sheets'].append({'file': name, 'bytes': size, 'size': list(im.size)})
    if not LOOK:
        (PROOF / 'soft-line-built-measures.json').write_text(json.dumps(out, indent=1) + '\n')
        MAIL.mkdir(parents=True, exist_ok=True)
        shutil.copy(dst / name, MAIL / name)
    print(json.dumps(cases))
    print(name, size)


if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1] not in ('pack', 'sheet'):
        die('say `pack` or `sheet`')
    pack() if sys.argv[1] == 'pack' else sheet()
