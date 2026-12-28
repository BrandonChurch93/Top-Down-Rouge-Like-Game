"""Pack the World Map's working pictures. Run with python3 -IB pipeline/art/world-map.py [--check]."""
import argparse
import hashlib
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image, features


ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / 'assets-src/ui-kit'
OUT = ROOT / 'public/assets/ui/world-map'
INDEX = ROOT / 'src/ui/binders/world-map-art.json'
CHECK = argparse.ArgumentParser(description=__doc__)
CHECK.add_argument('--check', action='store_true')
checking = CHECK.parse_args().check
inputs, outputs = {}, {}
originals, takes = {}, {}
flags, roads = {}, {}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def write(path, data):
    if checking:
        if not path.exists() or path.read_bytes() != data:
            raise SystemExit(f'Stale or missing: {path}')
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)


def record(folder):
    path = KIT / folder / (folder + '.json')
    inputs[str(path.relative_to(ROOT))] = digest(path.read_bytes())
    info = json.loads(path.read_bytes())
    rows = info['map']['lands'] if folder == 'grounds' else {folder: info}
    for key, row in rows.items():
        take = KIT / row['take']
        name = str(take.relative_to(ROOT))
        if digest(take.read_bytes()) != row['take_sha256']:
            raise SystemExit(f'Original differs from {path}: {name}')
        originals[name] = row['take_sha256']
        takes[key] = name
    return info


def picture(folder, name, row):
    path = KIT / folder / name
    sha = digest(path.read_bytes())
    if sha != row['sha256']:
        raise SystemExit(f'Hash differs from kit record: {path}')
    inputs[str(path.relative_to(ROOT))] = sha
    return Image.open(path).convert('RGBA')


def emit(name, image, source, quality=88):
    data = io.BytesIO()
    image.save(data, 'WEBP', method=6, quality=quality, alpha_quality=95)
    result = data.getvalue()
    outputs[name] = dict(source=source, size=image.size, bytes=len(result), sha256=digest(result))
    write(OUT / name, result)


def path_image(lines, strip):
    """KIT 146 proof_road.py, nearest centreline, only visiting pixels within a strip of each segment.
    Distance along the whole road wraps the seamless strip; turns share a nearest-point join.
    """
    width = lines[0]['stroke_w']
    points = np.array([lines[0]['points'][:2]] + [line['points'][2:] for line in lines])
    pad = width / 2 + 1
    corner = np.floor(points.min(axis=0) - pad).astype(int)
    w, h = np.ceil(points.max(axis=0) + pad).astype(int) - corner
    points = points - corner
    nearest = np.full((h, w), np.inf)
    pixels = np.zeros((h, w, 4), dtype=np.uint8)
    # Average at roughly one texel per destination pixel; keep two samples to avoid jagged banks.
    across = 2 * width
    texture = np.asarray(strip.resize((round(strip.width * across / strip.height), across), Image.Resampling.LANCZOS))
    distance = 0
    for a, b in zip(points, points[1:]):
        dx, dy = b - a
        length = np.hypot(dx, dy)
        x, y = np.floor(np.minimum(a, b) - pad).astype(int)
        right, bottom = np.ceil(np.maximum(a, b) + pad).astype(int)
        yy, xx = np.mgrid[y:bottom, x:right]
        rx, ry = xx + .5 - a[0], yy + .5 - a[1]
        along = np.clip((rx*dx + ry*dy) / length, 0, length)
        dist = np.hypot(rx - along*dx/length, ry - along*dy/length)
        use = (dist < width/2) & (dist < nearest[yy, xx])
        pos = yy[use], xx[use]
        nearest[pos] = dist[use]
        u = np.floor(2 * (distance + along[use])).astype(int) % texture.shape[1]
        v = np.floor(width + 2 * dist[use] * np.sign(dx*ry - dy*rx)[use]).astype(int)
        pixels[pos] = texture[np.clip(v, 0, across - 1), u]
        distance += length
    return Image.fromarray(pixels), corner.tolist() + [int(w), int(h)]


def pack_roads():
    row = record('road')
    strip = picture('road', row['strip'], row)
    seen = {}
    for path in sorted((ROOT / 'src/ui/layouts/world_map').glob('*.json')):
        file = json.loads(path.read_bytes())
        realm = next(e for e in file['elements'] if e['name'].startswith('realm ('))
        children = realm['children']
        indexes = [i for i, e in enumerate(children) if e['name'].startswith('road piece ')]
        lines = [children[i] for i in indexes]
        if (indexes != list(range(indexes[0], indexes[-1]+1)) or len({e['stroke_w'] for e in lines}) != 1
                or any(a['points'][2:] != b['points'][:2] for a, b in zip(lines, lines[1:]))):
            raise SystemExit(f'Broken path: {path}')
        # A lifting on the iPad can move the row boundary, even with the same text size.
        height = children[0]['box'][3]
        key = f"{file['shape']}:{file['text_scale']:g}:{height:g}"
        geometry = [lines[0]['stroke_w'], [e['points'] for e in lines]]
        if key in seen:
            if seen[key] != geometry:
                raise SystemExit(f'Two routes with the same key: {path}')
            continue
        seen[key] = geometry
        image, box = path_image(lines, strip)
        name = 'road.' + key.replace(':', '-') + '.webp'
        emit(name, image, [row['strip'], path.name])
        roads[key] = dict(file=name, box=box)


def pack():
    # Use the map-sized KIT 140 paintings, never the small save-card pictures. LA1 is already shipped.
    # The left and top lips overlay the preceding land. Modulate the fade by the cloud texture so the
    # edge follows a bank of mist rather than a ruler; keep the body of each painting opaque.
    row = record('fog')
    cloud = picture('fog', row['layer'], row)
    lip = 76
    ground = {}
    for name, row in record('grounds')['map']['lands'].items():
        image = picture('grounds', name, row)
        # Slightly narrower than the original widescreen source: most map cells are near square.
        side = image.height // 5
        image = image.crop((side, 0, image.width - side, image.height))
        ground = dict(size=image.size, lip=lip)
        y, x = np.indices((image.height, image.width))
        mist = np.asarray(cloud.getchannel('A').resize(image.size)).astype(float) / 255
        t = np.clip(np.minimum(x, y) / (lip - 1) + (mist - .74) * .4, 0, 1)
        t[np.minimum(x, y) == 0] = 0
        t[np.minimum(x, y) >= lip - 1] = 1
        image.putalpha(Image.fromarray(np.rint(255 * t*t * (3 - 2*t)).astype(np.uint8)))
        emit(name.replace('map.LA', 'ground.land'), image, [name, 'fog.layer.png'], 90)
    for name, row in record('flags')['pieces'].items():
        image = picture('flags', name, row)
        flags[row['land']] = dict(pole=row['pole'][0], cloth=row['cloth_across'], size=image.size)
        emit('flag.land' + row['land'].removeprefix('LA') + '.webp', image, name, 92)
    row = record('fog')
    emit('fog.webp', cloud.resize((1097, 618), Image.Resampling.LANCZOS), row['layer'])
    # A square centre crop keeps the reveal visible in narrow upright boxes. The four directions
    # follow world_map.ts TOWARD; stops are the carried lifting layer's opacity relative to its far end.
    x = (cloud.width - cloud.height) // 2
    cloud = cloud.crop((x, 0, x + cloud.height, cloud.height))
    fade = np.interp(np.linspace(0, 1, cloud.width), [0, .30, .68, 1], [0, .12, .50, .74]) / .74
    for turns, angle in enumerate([90, 0, 270, 180]):
        lifted = cloud.copy()
        mask = np.rot90(np.broadcast_to(fade, cloud.size), turns)
        lifted.putalpha(Image.fromarray(np.rint(np.asarray(cloud.getchannel('A')) * mask).astype(np.uint8)))
        emit(f'lift.{angle}.webp', lifted, row['layer'])
    pack_roads()
    # Bare LA<n> path components denote ride sheets to the ledger. These are ordinary menu pictures:
    # retained through menu changes, released on a ride. No discount for window or current page.
    sheets, frames = [], {}
    for i, (name, item) in enumerate(sorted(outputs.items())):
        kind = name.split('.')[0]
        keys = [item['source'][0], 'fog'] if kind == 'ground' else [{'flag': 'flags', 'lift': 'fog'}.get(kind, kind)]
        w, h = item['size']
        sheets.append(dict(file=name, width=w, height=h, hold='menus', bytes=item['bytes'], sha256=item['sha256']))
        frames['world-map/' + name] = dict(sheet=i, x=0, y=0, w=w, h=h, **{'from': [takes[key] for key in keys]})
    manifest = dict(status='working', recipe='pipeline/art/world-map.py', webp=features.version('webp'),
                    packer='world-map', part='world-map', sources=inputs, originals=originals, frames=frames,
                    sheets=sheets, outputs=outputs, bytes=sum(item['bytes'] for item in outputs.values()))
    for path, data in [(OUT / 'pack.json', manifest), (INDEX, dict(flags=flags, roads=roads, ground=ground))]:
        write(path, (json.dumps(data, indent=2, sort_keys=True) + '\n').encode())
    if set(OUT.glob('*.webp')) != {OUT / name for name in outputs}:
        raise SystemExit('Unlisted files in world-map pack')
    print(len(outputs), 'working pictures,', manifest['bytes'], 'bytes,', len(roads), 'roads')


if __name__ == '__main__':
    pack()
