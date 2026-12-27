"""The still sheet and the motion model must accept exactly the same flash cuts."""
import hashlib
import json
import math
from pathlib import Path
import re

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[2]
CUTS = ROOT / 'out/work/rider/flash-offers'
REPLAY = 'replays/la1-1-none-seed-0.json'
SOURCES = (REPLAY, 'config/showcase.json', 'src/data/settings.json', 'src/data/views.json',
           'src/world/rider/index.ts', 'src/world/rider/rig.json', 'src/world/rider/dev/level.ts',
           'public/assets/common/pack.json', 'public/assets/la1/pack.json',
           'assets-src/rider/flash-offers.json', 'assets-src/rider/flash-offers.mjs')


def require(ok, reason):
    if not ok:
        raise SystemExit(f'NOT PROVEN, nothing written: {reason}')


def differ(a, b):
    require(a.size == b.size, 'cannot compare different native sizes')
    # Max, not luminance: even a difference of one in blue counts.
    r, g, b = ImageChops.difference(a, b).split()
    return a.width * a.height - ImageChops.lighter(r, ImageChops.lighter(g, b)).histogram()[0]


def numbers(obj, *keys):
    return all(type(obj[k]) in (float, int) and math.isfinite(obj[k]) for k in keys)


def check_draw(c, box, lit, label):
    d = c.get('draw')
    require(d, f'{label}: missing draw')
    pose, rider, lance = d['pose'], d['rider'], d['lance']
    require(pose['state'] == c['key'] and all(isinstance(pose[k], str) and pose[k] for k in
            ('state', 'mane', 'tail', 'cape')) and numbers(pose, 'tailRot', 'capeRot', 'slack')
            and numbers(d['where'], 'x', 'y') and numbers(d['gait'], 'now')
            and numbers(rider, 'x', 'y', 'pxPerL') and rider['pxPerL'] > 0
            and numbers(lance, 'x', 'y') and lance['side'] in (-1, 1) and lance['key'] == c['key'],
            f'{label}: incomplete rider draw')
    scale = rider['pxPerL']
    # Match Math.round in level.cut, including half pixels.
    rect = [rider['x'] + box[0]*scale, rider['y'] + box[1]*scale,
            (box[2]-box[0])*scale, (box[3]-box[1])*scale]
    require(c['pxPerL'] == scale and [c[k] for k in ('x', 'y', 'w', 'h')] ==
            [math.floor(v + 0.5) for v in rect], f'{label}: cut alignment')
    if not lit:
        layers = d.get('layers', [])
        mask = c.get('mask', {})
        require(re.fullmatch('[0-9a-f]{64}', d.get('maskedSha256', ''))
                and d['maskedSha256'] != c['sha256'] and mask.get('hiddenNames', 0) > 0
                and isinstance(mask.get('anonymous'), list)
                and all(not leaf.get('name') and numbers(leaf, 'n', 'x', 'y', 'w', 'h', 'alpha')
                        for leaf in mask['anonymous'])
                and all(l['name'].startswith(('rider/', 'mount-destrier/'))
                        and numbers(l, 'x', 'y', 'w', 'h', 'alpha') for l in layers)
                and all(any(l['name'].startswith(prefix) and l['alpha'] > 0 and l['w'] > 0 and l['h'] > 0
                            for l in layers) for prefix in ('rider/', 'mount-destrier/')),
                f'{label}: missing masked draw')


def read_flash(key):
    try:
        return checked(key)
    except (KeyError, TypeError, IndexError, ValueError, OSError) as e:
        raise SystemExit(f'NOT PROVEN, nothing written: {key}: incomplete flash evidence: {e}') from e


def checked(key):
    ride = json.loads((CUTS / f'ride-{key}.json').read_bytes())
    pick = json.loads((ROOT / 'assets-src/rider/flash-offers.json').read_bytes())
    settings = json.loads((ROOT / 'src/data/settings.json').read_bytes())
    win = json.loads((ROOT / 'config/showcase.json').read_bytes())['windows'][key]
    pulse = json.loads((ROOT / 'src/data/views.json').read_bytes())['prose']['flash_hit_pulse_s']['value']
    hz, rgb = settings['sim_step_hz']['value'], tuple(bytes.fromhex(settings['HitFlash_rgb']['value'][1:]))
    flash, before, after = ride['flashTicks'], pick['before'], pick['after']
    require(key in pick['windows'] and ride['window'] == key and all(ride[k] == win[k] for k in ('width', 'height', 'name'))
            and all(ride[k] == pick[k] for k in ('before', 'after', 'boxL'))
            and ride['pulseName'] == 'flash_hit_pulse_s' and ride['pulse'] == pulse and flash == hz * pulse
            and 0 < before <= ride['hitStep'] <= pick['limit'] and after > 0, f'{key}: plan or window alignment')
    require(ride.get('sourceSha256') == {s: hashlib.sha256((ROOT/s).read_bytes()).hexdigest() for s in SOURCES}
            and ride['painterSha256'] == ride['sourceSha256']['src/world/rider/index.ts']
            and ride['replay'] == REPLAY and ride['base'] == '/public/assets/' and ride['browser']
            and ride['drawing'] == 'software (SwiftShader)', f'{key}: missing or changed source')
    cap = json.loads((ROOT / 'src/world/rider/rig.json').read_bytes())['look']['flashCap']
    for offer in pick['offers'].values():
        for look in (offer, offer['reduced']):
            for part in ('body', 'light'):
                require(0 < cap < 1 and len(look[part]) == flash and all(0 <= x <= 1 for x in look[part]),
                        f'{key}: invalid {part} shares or reduced cap')
    want = [(mode, lay) for mode in ('on', 'reduced') for lay in ('today', 'falls', 'light')]
    require(pick['flashing'] == ['on', 'reduced'] and list(pick['offers']) == ['falls', 'light']
            and [(r['flashing'], r['lay']) for r in ride['rows']] == want, f'{key}: missing or reordered rows')
    rows, by_mode = [], {}
    for row in ride['rows']:
        mode, lay = row['flashing'], row['lay']
        label = f'{key} {mode} {lay}'
        field = "the replay's" if key == 'wide' else "the window's own (the app's windowView)"
        require(row['sameData'] is True and row['hz'] == hz and row['field'] == field
                and row['flashingBy'] == ('none asked' if mode == 'on' else "the scene's setFlashing")
                and len(row['cells']) == before + flash + after, f'{label}: ride alignment')
        cells = []
        for i, c in enumerate(row['cells']):
            offset = i - before
            lit = 0 <= offset < flash
            # The camera moves with the ride. All six rows must agree at this
            # tick, including subpixel zoom even when the rounded sizes agree.
            ref = ride['rows'][0]['cells'][i]
            require(c['step'] == ride['hitStep'] + offset and c['afterHit'] == offset
                    and all(type(c[k]) is int for k in ('step', 'tick', 'x', 'y', 'w', 'h'))
                    and numbers(c, 'pxPerL')
                    and all(c[k] == ref[k] for k in ('tick', 'key', 'x', 'y', 'w', 'h', 'pxPerL'))
                    and (not i or c['tick'] == cells[-1]['tick'] + 1), f'{label} cell {i}: alignment')
            check_draw(c, pick['boxL'], lit, label)
            require(c['draw'] == ref['draw'], f'{label} cell {i}: different rider draw')
            name = f'{key}/{mode}-{lay}-{i:02d}.png'
            path = CUTS / name
            require(c['file'] == name and hashlib.sha256(path.read_bytes()).hexdigest() == c['sha256'],
                    f'{label}: wrong PNG or hash')
            with Image.open(path) as im:
                require(im.format == 'PNG' and im.size == (c['w'], c['h']), f'{label}: PNG size')
                picture = im.convert('RGB')
            count = sum(n for n, colour in picture.getcolors(picture.width*picture.height) if colour == rgb)
            cell = dict(c, picture=picture, dataColourPx=count, pxFromToday=0)
            if i:
                previous = cells[-1]['picture']
                # Different dimensions already prove distinct pictures. There
                # is no whole-raster pixel count between unequal grids.
                if previous.size != picture.size:
                    cell['pxFromStepBefore'] = None
                else:
                    cell['pxFromStepBefore'] = differ(previous, picture)
                    require(cell['pxFromStepBefore'], f'{label}: repeated picture')
            if mode == 'on' and lay == 'today':
                require(bool(count) == lit, f'{label}: data colour outside its planned steps')
            if lay != 'today':
                today = by_mode[mode, 'today'][i]
                cell['pxFromToday'] = differ(today['picture'], picture)
                if lit:
                    require(cell['pxFromToday'], f'{label}: lit step identical to today')
                    if lay == 'light':
                        other = by_mode[mode, 'falls'][i]
                        px = differ(other['picture'], picture)
                        require(px, f'{label}: lit offers identical')
                        cell['pxFromOtherOffer'] = other['pxFromOtherOffer'] = px
                else:
                    require(not cell['pxFromToday'] and c['sha256'] == today['sha256'],
                            f'{label} step {c["step"]}: changed outside flash')
            cells.append(cell)
        by_mode[mode, lay] = cells
        rows.append((row, cells))
    return ride, rows
