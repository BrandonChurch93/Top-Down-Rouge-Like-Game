"""Build lazy Codex portraits from the field bodies. Run with Python and Pillow."""
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/assets/bestiary'


def sources():
    for file in (ROOT / 'assets-src').glob('field-la*/*/enemy_*.png'):
        if file.parent.name in ('regular', 'chiefs'):
            yield file.stem.replace('_phase', '.phase'), file

    # The Keep and the other lands' giants use animated parts instead of field stamps.
    for file in (ROOT / 'assets-src').glob('body-la*/part.json'):
        part = json.loads(file.read_text())
        for look in part.get('looks', []):
            if look['kind'] != 'enemy' or look.get('picture') or look['form'] in ('elite', 'part'):
                continue
            if part['pack'] != 'la1' and look['form'] != 'giant':
                continue
            frames = {f['name']: file.parent / f['file'] for f in part['frames']}
            sets = look['sets']
            # The swarm flies on its strike loop. Vane has dedicated phase art.
            if 'p1-move' in sets:
                for phase in (1, 2, 3):
                    suffix = '' if phase == 1 else f'.phase{phase}'
                    yield look['look'] + suffix, frames[sets[f'p{phase}-move'][0]]
            else:
                yield look['look'], frames[(sets.get('move') or sets['strike'])[0]]


def portrait(name, path):
    with Image.open(path) as source:
        image = source.convert('RGBA')
    box = image.getchannel('A').getbbox()
    if box is None:
        raise ValueError(f'Empty portrait: {path}')
    image = image.crop(box)
    image.thumbnail((288, 288), Image.Resampling.LANCZOS)
    image.save(OUT / f'{name}.webp', quality=90, method=5)


def build():
    groups = json.loads((ROOT / 'src/data/catalogue.json').read_text())['groups']
    expected = {key for name, group in groups.items() if name.startswith('Bestiary / LA') for key in group['order']}
    files = dict(sources())
    actual = {key for key in files if '.' not in key}
    if actual != expected:
        raise ValueError(f'Bestiary and field art disagree: {sorted(actual ^ expected)}')
    OUT.mkdir(parents=True, exist_ok=True)
    for name, path in sorted(files.items()):
        portrait(name, path)
    print(f'{len(actual)} bodies, {len(files) - len(actual)} extra phases')


if __name__ == '__main__':
    build()
