#!/usr/bin/env python3
"""
O1398, A TRIAL OF MINE (asked of the lead Dec 5, 2026, 5:39 AM MT; no word yet): the painted stout quarrel INSIDE the
code arrow's own two lines (look `arrowed` of dev/quarrel.ts) beside the code arrow and the slim one fitted. A copy of
stout_proof.py with the looks changed: the same stills' folders (qfloor5_<window>, qfloor2_<window>, q_<window> made
with `--quarrellook arrowed`), the same measures, its own sheet and its own quarrel-arrowed-measured.json.
    python3 assets-src/fx-quarrel/arrowed_proof.py --main <main's short sha> --bodies <the bodies' sha> wide:11160 ipad:11100 phoneSideways:11040 phoneUpright:11040
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sheet_proof as sp

HERE, ROOT = sp.HERE, sp.ROOT
LOOKS = [('fitted', 'FITTED (lines hug the piece, and a ring)'), ('code', 'CODE arrow'), ('arrowed', 'ARROWED (the paint inside the arrow\'s lines)')]
MORE = ['arrowedwide']


def shadow_rgb():
    rgb = sp.hexrgb('#101112')
    path = os.path.join(ROOT, 'game-plan', 'BALANCE-feel.md')
    for line in open(path) if os.path.exists(path) else []:
        m = re.search(r"contact-shadow colour `(#[0-9A-Fa-f]{6})`", line)
        if m:
            rgb = sp.hexrgb(m.group(1))
    return rgb


def flights_of(still, bare, shots, px, srgb):
    """Every flight of a still: the gauge within its two lines (the shot's gauge, ruled) and within 2 px (told), and the fit."""
    per = []
    lines = int(np.ceil((sp.setting('shot_rim_dark_L') + sp.setting('shot_rim_bright_L')) * px))
    for s in shots:
        g, pc, sh, (bx, by) = sp.measure_flight(still, bare, s, px, srgb)
        if not pc.any():
            continue
        full = np.zeros(still.shape[:2], bool)
        full[by:by + pc.shape[0], bx:bx + pc.shape[1]] = pc
        contour = np.argwhere(full & ~ndimage.binary_erosion(full))
        ux, uy = np.cos(s['way']), np.sin(s['way'])
        along = (contour[:, 1] + 0.5 - s['drawnPx'][0]) * ux + (contour[:, 0] + 0.5 - s['drawnPx'][1]) * uy
        back = (sp.setting('shot_body_max_len_L') * sp.QUARREL_LEN / 2 + sp.setting('shot_rim_dark_L') + sp.setting('shot_rim_bright_L')) * px + 1
        contour = contour[along >= -back]
        ring = ndimage.binary_dilation(full, iterations=8) & ~full
        per.append({'way': round(s['way'], 3), 'floorLinear': round(float(np.median(sp.linear(bare)[ring])), 4),
                    'p10': round(float(np.percentile(sp.gauge(still, bare, contour), 10)), 2),
                    'p10Lines': round(float(np.percentile(sp.gauge(still, bare, contour, lines), 10)), 2),
                    'fitFarthestPx': g.get('fitFarthestPx'), 'missilePx': g.get('missilePx'), 'drawnPx': s['drawnPx']})
    return per


def fills():
    """The code arrow's own three paints, read from dev/quarrel.ts (shaft, head, vane)."""
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'dev', 'quarrel.ts')).read()
    out = []
    for k in ('shaft', 'head', 'vane'):
        v = int(re.search(r'\n  %s: 0x([0-9a-f]{6}),' % k, src).group(1), 16)
        out.append(((v >> 16) & 255, (v >> 8) & 255, v & 255))
    return out


def paint_against_lines(arrowed, code, bare):
    """Where the painted piece lies, read from the drawn stills: a pixel of the arrowed still unlike the code arrow's.
    inside: the code still there is one of the arrow's own three paints (within the bright line); edge: any other pixel
    the code arrow drew (a line, or a blended pixel between paint and line); outside: where the code arrow drew nothing."""
    diff = (arrowed != code).any(axis=2)
    drawn = (code != bare).any(axis=2)
    fill = np.zeros(diff.shape, bool)
    for c in fills():
        fill |= (np.abs(code[:, :, :3].astype(int) - np.array(c)).max(axis=2) <= 2)
    return {'insidePx': int((diff & fill).sum()), 'edgeOrLinePx': int((diff & drawn & ~fill).sum()), 'outsideTheArrowPx': int((diff & ~drawn).sum())}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    main_sha, bodies_sha = opt('--main', 'UNKNOWN'), opt('--bodies', 'UNKNOWN')
    srgb = shadow_rgb()
    out = {'main': main_sha, 'bodies': bodies_sha, 'floors': {}, 'land1': {}}
    cells = {}
    for tag, lvl in (('pale', '5'), ('dark', '2')):
        for window in [a.split(':')[0] for a in args]:
            folder = os.path.join(ROOT, 'out', 'work', f'qfloor{lvl}_{window}')
            facts = json.load(open(os.path.join(folder, f'quarrel-{window}.json')))
            px = facts[0]['pxPerL']
            fb, bare = sp.load(folder, facts, 'bare')
            stills = {}
            for look in [l for l, _ in LOOKS] + MORE:
                f, arr = sp.load(folder, facts, 'flights' if look == 'fitted' else f'flights-{look}')
                assert f['opts'].get('look', 'fitted') == look, (window, tag, look, f['opts'])
                stills[look] = (f, arr)
            names = list(stills)
            for i, a in enumerate(names):
                assert (stills[a][1] != bare).any(), (window, tag, a, 'equals the bare still')
                for b in names[i + 1:]:
                    assert (stills[a][1] != stills[b][1]).any(), (window, tag, a, b, 'equal pixel for pixel')
            m = {'pxPerL': px, 'tick': facts[0]['tick'], 'fitWantedPx': round(sp.setting('shot_fit_tolerance_L') * px, 2), 'looks': {}}
            for look, (f, arr) in stills.items():
                per = flights_of(arr, bare, f['seen']['shots'], px, srgb)
                per.sort(key=lambda p: p['floorLinear'])
                shown = per[-1] if tag == 'pale' else per[0]
                fits = [p['fitFarthestPx'] for p in per if p['fitFarthestPx'] is not None]
                m['looks'][look] = {'flights': len(per), 'worstP10Lines': min(p['p10Lines'] for p in per), 'worstP10Within2': min(p['p10'] for p in per),
                                    'fitFarthestPx': max(fits), 'fitPasses': bool(max(fits) <= sp.setting('shot_fit_tolerance_L') * px), 'missilePx': shown['missilePx'],
                                    'unlikeFittedPx': int((np.abs(arr.astype(int) - stills['fitted'][1].astype(int)).sum(axis=2) > 0).sum()), 'shown': shown}
            m['paintAgainstLines'] = paint_against_lines(stills['arrowed'][1], stills['code'][1], bare)
            out['floors'].setdefault(tag, {})[window] = m
            # all looks are shown at the SAME flight: the fitted look's palest (or darkest) one
            at = m['looks']['fitted']['shown']['drawnPx']
            cells[(tag, window)] = (m, {l: stills[l][1] for l in stills}, at)
    # LAND 1's own floor: the stout quarrel leaving the bow and settled, along the row, up and down; the fit with no ring
    land = {}
    for window in [a.split(':')[0] for a in args]:
        folder = os.path.join(ROOT, 'out', 'work', f'q_{window}')
        facts = json.load(open(os.path.join(folder, f'quarrel-{window}.json')))
        px = facts[0]['pxPerL']
        m = {'pxPerL': px, 'tick': facts[0]['tick'], 'fitWantedPx': round(sp.setting('shot_fit_tolerance_L') * px, 2), 'arrowed': {}, 'row': {}}
        for what in ('row', 'up', 'down'):
            fb, bare = sp.load(folder, facts, f's1-{what}-bare')
            fits = []
            for name in (f's1-{what}', f's1-{what}-first'):
                f, arr = sp.load(folder, facts, name)
                assert f['opts'].get('look') == 'arrowed', (window, name, f['opts'])
                assert (arr != bare).any(), (window, name)
                fits += [p['fitFarthestPx'] for p in flights_of(arr, bare, f['seen']['shots'], px, srgb) if p['fitFarthestPx'] is not None]
            m['arrowed'][what] = max(fits) if fits else None
        fb, bare = sp.load(folder, facts, 's1-row-bare')
        rowstills = {'arrowed': sp.load(folder, facts, 's1-row')}
        for other in ('fitted', 'code', 'arrowedwide'):
            rowstills[other] = sp.load(folder, facts, f's1-row-{other}')
        for look, (f, arr) in rowstills.items():
            per = flights_of(arr, bare, f['seen']['shots'], px, srgb)
            m['row'][look] = {'fitFarthestPx': max(p['fitFarthestPx'] for p in per if p['fitFarthestPx'] is not None), 'worstP10Lines': min(p['p10Lines'] for p in per), 'missilePx': per[0]['missilePx']}
        m['paintAgainstLines'] = paint_against_lines(rowstills['arrowed'][1], rowstills['code'][1], bare)
        names = list(rowstills)
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                assert (rowstills[a][1] != rowstills[b][1]).any(), (window, a, b, 'equal pixel for pixel')
        m['stoutWorstPx'] = max(v for v in m['arrowed'].values() if v is not None)
        m['stoutPasses'] = bool(m['stoutWorstPx'] <= sp.setting('shot_fit_tolerance_L') * px)
        out['land1'][window] = m
        land[window] = (m, {k: v[1] for k, v in rowstills.items()}, rowstills['arrowed'][0]['seen']['shots'][1]['drawnPx'])
    json.dump(out, open(os.path.join(HERE, 'proof', 'quarrel-arrowed-measured.json'), 'w'), indent=1)

    f, small = sp.font(20), sp.font(14)
    cw, ch, Z = 190, 84, 3
    windows = [a.split(':')[0] for a in args]
    colw = 3 * (cw + 6) + sp.PAD * 2
    W = max(sp.PAD + len(windows) * colw, sp.PAD + 6 * (cw * Z // 2 + sp.PAD), 2800)
    rowh = ch + 150
    top = 132
    H = top + 3 * rowh + 60 + (ch * Z + 120)
    sheet = Image.new('RGB', (W, H), sp.BG)
    d = ImageDraw.Draw(sheet)
    d.text((sp.PAD, sp.PAD), 'O1398, THE PAINTED QUARREL INSIDE THE CODE ARROW\'S OWN TWO LINES ("arrowed") beside FITTED and the CODE arrow (the lead, 5:45 AM MT: a sheet first). No take. Nothing built in the game.', font=f, fill=sp.INK)
    sp.wrapped(d, (sp.PAD, sp.PAD + 28), f'Main {main_sha}; bodies {bodies_sha}; seed 20261202. In each window, left to right: FITTED (the kept slim piece; the lines hug it and stand as a ring), CODE (the code\'s own arrow), ARROWED (the two lines are the code arrow\'s own; inside them the arrow\'s dark paint and over it the same painted piece at its true size). The floors of lands 2 to 8 are the scene\'s stand-ins by code in the plan\'s median ground: palest LA5, darkest LA2. All at 100 percent; the last row at 300.', small, sp.DIM, W - 2 * sp.PAD)
    sp.wrapped(d, (sp.PAD, sp.PAD + 68), 'MEASURED on each still (the script proves the looks unlike pixel for pixel): the shot\'s gauge (ruled 5:11 AM MT: the best ink within its two lines, 10th percentile, 3.0 to 1 asked), worst of the 16 flights; the fit (BALANCE-feel.md l.202): the collision disk\'s farthest point from a drawn pixel of the shot, worst of 16, against shot_fit_tolerance_L.', small, sp.INK, W - 2 * sp.PAD)
    d.text((sp.PAD, top - 24), sp.LINE, font=small, fill=sp.DIM)
    y = top
    for j, tag in enumerate(('pale', 'dark')):
        yy = top + j * rowh
        for i, window in enumerate(windows):
            m, arrs, at = cells[(tag, window)]
            x = sp.PAD + i * colw
            for k, (look, label) in enumerate(LOOKS):
                arr = arrs[look]
                x0, y0 = max(0, min(arr.shape[1] - cw, int(at[0] - cw / 2))), max(0, min(arr.shape[0] - ch, int(at[1] - ch / 2)))
                sheet.paste(Image.fromarray(arr[y0:y0 + ch, x0:x0 + cw]), (x + k * (cw + 6), yy + 20))
            d.text((x, yy), f'{"PALEST" if tag == "pale" else "DARKEST"} floor, {sp.NAMES.get(window, window)}, {m["pxPerL"]:.1f} px a L', font=small, fill=sp.INK)
            ty = yy + 20 + ch + 4
            for look, label in LOOKS:
                lk = m['looks'][look]
                ty = sp.wrapped(d, (x, ty), f'{label}: gauge {lk["worstP10Lines"]}:1 ({"pass" if lk["worstP10Lines"] >= sp.GAUGE else "FAIL"}; within 2 px {lk["worstP10Within2"]}); fit {lk["fitFarthestPx"]} px of {m["fitWantedPx"]} ({"PASSES" if lk["fitPasses"] else "FAILS"})', small, sp.INK if look != 'stoutfitted' else sp.DIM, colw - sp.PAD, 17)
            pl = m['paintAgainstLines']
            sp.wrapped(d, (x, ty), f'arrowed, paint unlike the code arrow: {pl["insidePx"]} px inside the bright line, {pl["edgeOrLinePx"]} on a line or its blended edge, {pl["outsideTheArrowPx"]} outside the arrow (0 wanted); 16 flights', small, sp.DIM, colw - sp.PAD, 17)
    yy = top + 2 * rowh
    for i, window in enumerate(windows):
        m, arrs, at = land[window]
        x = sp.PAD + i * colw
        for k, (look, label) in enumerate(LOOKS):
            arr = arrs[look]
            x0, y0 = max(0, min(arr.shape[1] - cw, int(at[0] - cw / 2))), max(0, min(arr.shape[0] - ch, int(at[1] - ch / 2)))
            sheet.paste(Image.fromarray(arr[y0:y0 + ch, x0:x0 + cw]), (x + k * (cw + 6), yy + 20))
        d.text((x, yy), f'LAND 1\'S OWN floor (level 1.2), {sp.NAMES.get(window, window)}, {m["pxPerL"]:.1f} px a L', font=small, fill=sp.INK)
        ty = yy + 20 + ch + 4
        for look, label in LOOKS:
            r = m['row'][look]
            ty = sp.wrapped(d, (x, ty), f'{label}: gauge {r["worstP10Lines"]}:1 ({"pass" if r["worstP10Lines"] >= sp.GAUGE else "FAIL"}); fit {r["fitFarthestPx"]} px of {m["fitWantedPx"]} ({"PASSES" if r["fitFarthestPx"] <= m["fitWantedPx"] else "FAILS"})', small, sp.INK, colw - sp.PAD, 17)
        pl = m['paintAgainstLines']
        sp.wrapped(d, (x, ty), f'arrowed, row, up and down, first step and settled: fit worst {m["stoutWorstPx"]} px. Paint unlike the code arrow: {pl["insidePx"]} px inside the bright line, {pl["edgeOrLinePx"]} px on a line or its blended edge, {pl["outsideTheArrowPx"]} px outside the arrow (0 wanted)', small, sp.DIM, colw - sp.PAD, 17)
    # the row at 300: land 1's own floor, the wide window and the upright phone, a settled flight along the row
    y3 = top + 3 * rowh + 40
    d.text((sp.PAD, y3 - 22), 'AT 300 PERCENT, LAND 1\'S OWN FLOOR (level 1.2, the Crossbowman\'s row): a settled flight along the row; the wide window, then the upright phone.', font=small, fill=sp.INK)
    k = 0
    tw = (W - sp.PAD) // 6 - sp.PAD
    c3 = tw // Z
    for window in [w for w in ('wide', 'phoneUpright') if w in land]:
        m, arrs, at = land[window]
        for look, label in LOOKS:
            arr = arrs[look]
            x0, y0 = max(0, min(arr.shape[1] - c3, int(at[0] - c3 / 2))), max(0, min(arr.shape[0] - ch, int(at[1] - ch / 2)))
            x = sp.PAD + k * (tw + sp.PAD)
            sheet.paste(Image.fromarray(arr[y0:y0 + ch, x0:x0 + c3]).resize((c3 * Z, ch * Z), Image.NEAREST), (x, y3))
            r = m['row'][look]
            ty = sp.wrapped(d, (x, y3 + ch * Z + 6), f'{sp.NAMES.get(window, window)}: {label}', small, sp.INK, tw, 17)
            ty = sp.wrapped(d, (x, ty), f'row flights: fit {r["fitFarthestPx"]} px of {m["fitWantedPx"]}; gauge {r["worstP10Lines"]}:1; missile {r["missilePx"]} px', small, sp.INK, tw, 17)
            if look == 'arrowed':
                sp.wrapped(d, (x, ty), f'arrowed, row, up and down, first step and settled: worst {m["stoutWorstPx"]} px ({"PASSES" if m["stoutPasses"] else "FAILS"}); row {m["arrowed"]["row"]}, up {m["arrowed"]["up"]}, down {m["arrowed"]["down"]}', small, sp.INK, tw, 17)
            k += 1
    path = os.path.join(HERE, 'proof', f'Dusk Knight - O1398 ARROWED the painted quarrel inside the code arrows lines beside the code arrow and fitted, palest and darkest floor, four windows at 100 and a row at 300 percent - main {main_sha} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    print(json.dumps({t: {w: {l: [v['worstP10Lines'], v['fitFarthestPx'], v['fitPasses']] for l, v in m['looks'].items()} for w, m in ws.items()} for t, ws in out['floors'].items()}))
    print(json.dumps({w: [m['arrowed'], m['stoutPasses'], {l: v['fitFarthestPx'] for l, v in m['row'].items()}] for w, m in out['land1'].items()}))
    print(path, os.path.getsize(path))


if __name__ == '__main__':
    main()
