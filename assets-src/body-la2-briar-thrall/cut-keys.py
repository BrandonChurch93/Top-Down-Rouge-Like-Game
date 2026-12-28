"""Re-cut the ordinary Hook from the existing EN12-1 family. No new artwork."""
import importlib.util
import json
from pathlib import Path
from shutil import copyfile

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / 'body-la2-giant-briar-thrall'

# LEAD-RULINGS LR74: the giant shares the regular attack. ENEMIES-behaviours
# 624–629: keep the three phases of Hook, never the giant's War Cry or opening.
CLIPS = {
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


def write(name, data):
    (HERE / name).write_text(json.dumps(data, indent=2) + '\n')


def build():
    index = json.loads((SOURCE / 'keys/index.json').read_text())
    original = index['keys']
    index['keys'] = {}
    frames, sets = [], {}
    for sub in ['keys', 'original']:
        (HERE / sub).mkdir(exist_ok=True)
    for clip, (take, poses) in CLIPS.items():
        sets[clip] = []
        for position, pose in enumerate(poses, 1):
            key, source = f'{clip}-{position}', f'{take}-{pose}'
            sets[clip].append(key)
            record = original[source]
            index['keys'][key] = dict(record, sourceKey=source)
            sheet = record['sheet']
            copyfile(SOURCE / sheet, HERE / sheet)
            copyfile(SOURCE / 'keys' / (source + '.png'), HERE / 'keys' / (key + '.png'))
            frames.append(dict(name=key, file=f'keys/{key}.png', **{'from': sheet}))
            frames.append(dict(name='edge-' + key, file=f'edge/{key}.png', **{'from': sheet}))
    # The packer needs the untouched originals locally. The referenced pose
    # lives with the source; no second copy of its approved reference is needed.
    index['reference']['file'] = '../' + SOURCE.name + '/' + index['reference']['file']
    write('keys/index.json', index)
    canvas = index['canvas']
    size = dict(px=index['reference']['px'], L=0.55,
                pick='BALANCE-feel.md Fodder, ENEMIES-rosters.md #13; height from the EN12-1 family keys/index.json.')
    part = dict(part=HERE.name, pack='la2', dangerTest=True, size=size,
                anchor=[canvas['footX'], canvas['footY']], frames=frames,
                looks=[dict(kind='enemy', look='enemy_la2_briar_thrall', form='regular', sets=sets)])
    write('part.json', part)
    # Re-measure the contour at Fodder length, not at Giant length. The
    # standard tool binds its inputs at import; redirect its output locally.
    derive = module(HERE.parent / 'body-la1-boar-raider/derive.py')
    derive.HERE, derive.PART = str(HERE), part
    derive.PX_PER_L = size['px'] / size['L']
    derive.main()
    marks = json.loads((HERE / 'marks.json').read_text())
    marks['made_by'] = ['cut-keys.py', '../body-la1-boar-raider/derive.py']
    write('marks.json', marks)
    module(HERE.parent / 'body-common/bake.py').bake(str(HERE))


if __name__ == '__main__':
    build()
