"""Build one ordinary Blackwood body from its existing EN12 family keys."""
import argparse
import importlib.util
import json
from pathlib import Path
from shutil import copyfile

ROOT = Path(__file__).resolve().parents[4]

# LEAD-RULINGS LR74: the giant shares the regular attack. ENEMIES-behaviours
# 624–629: keep the three phases of Hook, never the giant's War Cry or opening.
THRALL = {
    'move': ('move', [1, 2, 3, 4]),
    'idle': ('rest', [1, 2]),
    'hit': ('flinch', [2, 3]),
    'arrival': ('entry', [1, 2, 3]),
    'windup': ('hook-tell', [1, 2, 4]),
    'strike': ('hook-strike', [1, 2, 3]),
    'recovery': ('hook-recovery', [1, 2, 3]),
    'death': ('death', [1, 2, 3]),
}


def module(path):
    spec = importlib.util.spec_from_file_location(path.stem, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


# The second run sheet supplies the paw-down stride after landing. Cut-in
# uses the regular's timing. No Pounce Chain key enters the ordinary set.
WOLF = dict(THRALL, move=('move', [1, 2, 3, 'pace-2']),
            windup=('cutin-tell', [1, 3, 4]), strike=('cutin-strike', [1, 2, 3]),
            recovery=('cutin-recovery', [1, 2, 3]))


def build(name, length, row, clips):
    here = ROOT / 'assets-src' / ('body-la2-' + name)
    source_part = here.parent / ('body-la2-giant-' + name)
    here.mkdir(exist_ok=True)

    def write(filename, data):
        (here / filename).write_text(json.dumps(data, indent=2) + '\n')

    index = json.loads((source_part / 'keys/index.json').read_text())
    original = index['keys']
    index['keys'] = {}
    frames, sets = [], {}
    for sub in ['keys', 'original']:
        (here / sub).mkdir(exist_ok=True)
    for clip, (take, poses) in clips.items():
        sets[clip] = []
        for position, pose in enumerate(poses, 1):
            key = f'{clip}-{position}'
            source = pose if isinstance(pose, str) else f'{take}-{pose}'
            sets[clip].append(key)
            record = original[source]
            index['keys'][key] = dict(record, sourceKey=source)
            sheet = record['sheet']
            copyfile(source_part / sheet, here / sheet)
            copyfile(source_part / 'keys' / (source + '.png'), here / 'keys' / (key + '.png'))
            frames.append(dict(name=key, file=f'keys/{key}.png', **{'from': sheet}))
            frames.append(dict(name='edge-' + key, file=f'edge/{key}.png', **{'from': sheet}))
    # The packer needs the untouched originals locally. The referenced pose
    # lives with the source; no second copy of its approved reference is needed.
    index['reference']['file'] = '../' + source_part.name + '/' + index['reference']['file']
    write('keys/index.json', index)
    canvas = index['canvas']
    size = dict(px=index['reference']['px'], L=length, pick=row)
    part = dict(part=here.name, pack='la2', dangerTest=True, size=size,
                anchor=[canvas['footX'], canvas['footY']], frames=frames,
                looks=[dict(kind='enemy', look='enemy_la2_' + name.replace('-', '_'), form='regular', sets=sets)])
    write('part.json', part)
    # Re-measure the contour at regular length, not at Giant length. The
    # standard tool binds its inputs at import; redirect its output locally.
    derive = module(here.parent / 'body-la1-boar-raider/derive.py')
    derive.HERE, derive.PART = str(here), part
    derive.PX_PER_L = size['px'] / size['L']
    derive.main()
    marks = json.loads((here / 'marks.json').read_text())
    marks['made_by'] = ['../../src/world/bodies/dev/blackwood-regular.py', '../body-la1-boar-raider/derive.py']
    write('marks.json', marks)
    module(here.parent / 'body-common/bake.py').bake(str(here))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('body', choices=['briar-thrall', 'dire-wolf'])
    body = parser.parse_args().body
    if body == 'briar-thrall':
        build(body, 0.55, 'BALANCE-feel.md Fodder, ENEMIES-rosters.md #13; height from the EN12-1 family keys/index.json.', THRALL)
    else:
        build(body, 0.70, 'BALANCE-feel.md Light, ENEMIES-rosters.md #14; width from the EN12-2 family keys/index.json.', WOLF)
