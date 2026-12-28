"""Cut Blackwood's two working parts. Run from the repository root with the
floor-la1 quilt helper available, then use the project's normal art packer.
The fourth working sheet supplies the measured colour targets, never pixels.
"""
import json
from pathlib import Path
from shutil import copyfile

import numpy as np
from PIL import Image

import ground2
import ground3
import ground4

HERE = Path(__file__).resolve().parent
WALLS = HERE.parent / 'walls-la2'
CUT = json.loads((WALLS / 'make.json').read_text())['px_to_one_L']
SCALE = 0.75  # fourth sheet's physical cut, independent of the live zoom


def manifest(root, frames):
    data = dict(part=root.name, pack='la2', alpha='asis',
                size=dict(px=CUT, L=1, pick='assets-src/walls-la2/make.json px_to_one_L: working art at native pack density'),
                frames=frames)
    (root / 'part.json').write_text(json.dumps(data, indent=2) + '\n')


def save(root, frames, name, image, source, **extra):
    folder = root / 'blackwood'
    folder.mkdir(exist_ok=True)
    file = folder / (name + '.png')
    image.save(file)
    frames.append({'name': name, 'file': str(file.relative_to(root)), 'from': source, **extra})


def floor():
    frames = []
    proof = json.loads((HERE / 'proof/fourth-sheet.json').read_text())
    bed = proof['the_bed']
    source = {k: 'original/' + Path(t['file']).name for k, t in proof['takes'].items()}
    def take(key):
        return Image.open(HERE / source[key])

    def rgb(key):
        return np.asarray(take(key).convert('RGB'))

    bases = ['bed_upper', 'bed_lower']
    tile3, info, _ = ground2.bed([rgb(k) for k in bases], bed['the_third_sheets']['overlap_px'],
                                proof['the_lift']['asked'], bed['the_approved_open_grounds_median_colour'])
    tile, light, gains = ground4.bed(tile3, bed['the_whole_approved_pictures_median_colour'],
                                    info['median_luminance_after'], SCALE)
    save(HERE, frames, 'base', Image.fromarray(tile), [source[k] for k in bases],
         alone=True, opaque=True, repeat=True, lossy=92)

    moss = rgb('moss') * info['gain'] * np.asarray(gains) * light['gain_after_the_hue']
    patch = Image.fromarray(np.clip(moss + 0.5, 0, 255).astype(np.uint8))
    patch = patch.resize(tuple(round(v * SCALE) for v in patch.size), Image.Resampling.LANCZOS)
    for i, picture in enumerate(ground2.moss_beds(np.asarray(patch), CUT)):
        save(HERE, frames, f'moss_{i}', picture, source['moss'])

    # Reuse the irregular paving stones across all sixteen shapes, rather than
    # shipping a large transparent rectangle for each bend and fork.
    slabs = rgb('slabs')
    lit, _ = ground3.slab_gain(slabs, info['median_luminance_after'])
    dark = np.percentile(tile.reshape(-1, 3), ground4.BED_DARK_AT, 0)
    _, figures, stones, _ = ground4.figures(slabs, lit, CUT, ground3.SLAB_SCALE * SCALE, dark)
    for key, picture in stones.items():
        save(HERE, frames, key, picture, source['slabs'], anchor=[picture.width/2, picture.height/2])
    roads = [[(name, x, y) for name, x, y in f['list']] for f in figures]
    road_file = HERE.parents[1] / 'src/world/floors/blackwood-roads.json'
    road_file.write_text(json.dumps(roads, separators=(',', ':')) + '\n')

    plants, leaves, _, _ = ground4.growth_of(take('growth'), take('growth_2'), SCALE)
    for i, plant in enumerate(plants.values()):
        save(HERE, frames, f'growth_{i}', plant[-1], source['growth' if i < 6 else 'growth_2'])
    for i, leaf in enumerate(leaves):
        save(HERE, frames, f'leaf_{i}', leaf, source['growth'])
    manifest(HERE, frames)


def rim():
    frames = []
    info = json.loads((WALLS / 'make.json').read_text())
    # Each run and its low, mark-safe roots use the same lap. Blend in
    # premultiplied alpha to avoid a bright fringe against the dark ground.
    def run(side, body, foot, original):
        vertical = side in ('left', 'right')
        for is_foot, piece in enumerate((body, foot)):
            img = piece.convert('RGBa')
            if vertical:
                img = img.transpose(Image.Transpose.TRANSPOSE)
            lap = max(96, img.width - 2016)
            w, h = img.size
            loop = img.crop((0, 0, w - lap, h))
            ramp = Image.linear_gradient('L').transpose(Image.Transpose.TRANSPOSE).resize((lap, h))
            loop.paste(img.crop((w - lap, 0, w, h)), (0, 0), Image.eval(ramp, lambda v: 255 - v))
            if vertical:
                loop = loop.transpose(Image.Transpose.TRANSPOSE)
            outside = (side in ('left', 'top')) != bool(is_foot)
            anchor = [h if outside else 0, 0]
            name = 'run_' + side + ('_foot' if is_foot else '')
            save(WALLS, frames, name, loop.convert('RGBA'), original, alone=True,
                 repeat='y' if vertical else 'x', anchor=anchor if vertical else anchor[::-1])

    for side, record in [('top', info), ('left', info['side_left']), ('right', info['side_right'])]:
        piece = record['pieces'][0]
        run(side, Image.open(WALLS / piece['run']), Image.open(WALLS / piece['foot']),
            'original/' + Path(record['source']['file']).name)
    # Lower take 18, first strip. The ferns above the face belong under
    # tells. The mossy log and dark fringe below it belong above the field.
    low = 'original/rim_run_low_t2.png'
    with Image.open(WALLS / low) as original:
        run('low', original.crop((0, 133, original.width, 238)),
            original.crop((0, 12, original.width, 133)), low)
    corners_and_gate(frames)
    manifest(WALLS, frames)


def corners_and_gate(frames):
    # Each corner straddles both faces. Only its inward quarter belongs
    # below the tells. Feather the other two ends onto the lapped runs.
    source = 'original/rim_corner_t1.png'
    tree = Image.open(WALLS / source).convert('RGBA')
    side, pivot = 368, 166
    crown = tree.resize((side, side), Image.Resampling.LANCZOS)
    yy, xx = np.indices((side, side))
    fade = np.clip(np.minimum.reduce([xx, yy, side - 1 - xx, side - 1 - yy]) / 42, 0, 1)
    crown.putalpha(Image.fromarray((np.asarray(crown.getchannel('A')) * fade).astype(np.uint8)))
    for name in ('ul', 'ur', 'll', 'lr'):
        for suffix, bounds in [('', (0, 0, side, pivot)), ('_side', (0, pivot, pivot, side)),
                               ('_foot', (pivot, pivot, side, side))]:
            piece = crown.crop(bounds)
            x, y = pivot - bounds[0], pivot - bounds[1]
            if name[1] == 'r':
                piece = piece.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                x = piece.width - x
            if name[0] == 'l':
                piece = piece.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
                y = piece.height - y
            save(WALLS, frames, 'corner_' + name + suffix, piece, source, anchor=[x, y])

    # Reuse the game's closed timber rail, not a scene capsule. The stock
    # packer requires the untouched original inside this part as provenance.
    other = WALLS.parent / 'walls-la1'
    gate_source = 'original/ring_gate_t1.png'
    copyfile(other / gate_source, WALLS / gate_source)
    rail = Image.open(other / 'ring_gate_barred.png').convert('RGBA')
    gate = Image.new('RGBA', (386, 140))
    gate.alpha_composite(rail, (20, 14))
    pillar = tree.crop((0, 852, 287, tree.height)).resize((93, 130), Image.Resampling.LANCZOS)
    pillar.putalpha(Image.fromarray((np.asarray(pillar.getchannel('A')) *
                    np.clip(np.arange(pillar.height)[:, None] / 23, 0, 1)).astype(np.uint8)))
    gate.alpha_composite(pillar, (0, 7))
    gate.alpha_composite(pillar.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (293, 7))
    save(WALLS, frames, 'gate', gate, [gate_source, source])


if __name__ == '__main__':
    floor()
    rim()
