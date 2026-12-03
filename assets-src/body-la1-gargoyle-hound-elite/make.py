#!/usr/bin/env python3
"""Makes the elite's part from its regular's: the same painted keys, drawn at the Elite's length.

Run: python3 assets-src/<the regular's part>-elite/make.py     (after the regular's cut-keys.py and derive.py)

The elite of a body is that body at the Elite class's drawn length (game-plan/BALANCE-feel.md, the table
`Enemy class`, the row Elite) with the elite rim round it (LR70, LR175, LR202), which the painter lays by code
(src/world/bodies/regular.ts) and no file here holds. No picture is made for it: this script
  1. copies, byte for byte, the regular's keys/ (with index.json), its keys.json and every untouched file of the
     tool those keys were cut from (original/), and checks each copy's sha256 against its source;
  2. writes part.json: the regular's, with this part's name, the form `elite` and the Elite's length, read from
     the plan's table and never typed;
  3. runs the regular's own derive.py on this folder, so that edge/ holds the outline pair at the plan's widths
     in L at THIS size (LR323: world sizes, so a thinner share of a larger body) and flash/ the white shape.
A copy and not a path into the regular's folder: the sheets' packer (pipeline/art/pack.mjs) takes a frame's file
and its `from` only from inside the part's own folder. Git keeps one blob for both.
"""
import hashlib, importlib.util, json, os, re, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
if not NAME.endswith('-elite'):
    raise SystemExit('make.py stands in a folder named <the regular\'s part>-elite')
REG = os.path.join(ROOT, 'assets-src', NAME[:-len('-elite')])
FEEL = 'game-plan/BALANCE-feel.md'


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def copy(rel):
    src, dst = os.path.join(REG, rel), os.path.join(HERE, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)
    if sha(src) != sha(dst):
        raise SystemExit(f'{rel}: the copy is not the file')


def elite_length():
    """The Elite's drawn length in L and the line of the plan it stands on."""
    hits = []
    for n, line in enumerate(open(os.path.join(ROOT, FEEL), encoding='utf8').read().split('\n'), 1):
        m = re.match(r'\| Elite \| [^|]+ \| ([\d.]+) \|', line)
        if m:
            hits.append((float(m.group(1)), n))
    if len(hits) != 1:
        raise SystemExit(f'{FEEL}: one row Elite of the table of classes must match, {len(hits)} do')
    return hits[0]


def main():
    for sub in ('keys', 'edge', 'flash', 'original'):
        shutil.rmtree(os.path.join(HERE, sub), ignore_errors=True)
    index = json.load(open(os.path.join(REG, 'keys', 'index.json')))
    names = sorted(index['keys'])
    copy('keys.json')
    copy('keys/index.json')
    for name in names:
        copy(f'keys/{name}.png')
    for sheet in sorted({k['sheet'] for k in index['keys'].values()}):
        copy(sheet)
    part = json.load(open(os.path.join(REG, 'part.json')))
    length, line = elite_length()
    regular = part['part']
    part['part'] = NAME
    part['size'] = {
        'px': part['size']['px'],
        'L': length,
        'pick': f"{FEEL} l.{line}: Elite, drawn length {length} L, and no setting holds it; {part['size']['px']} px is the "
                f"same side of the approved key that stands for the regular's length in assets-src/{regular}/part.json: the "
                f"elite is the regular's own keys at the Elite's length (game-plan/ENEMIES-animation.md l.32, `As its regular`). "
                f"tests/world/bodies/keys.test.ts reads the plan's table in src/data and fails if this number parts from it.",
    }
    for look in part['looks']:
        look['form'] = 'elite'
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    spec = importlib.util.spec_from_file_location('derive', os.path.join(REG, 'derive.py'))
    derive = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(derive)
    derive.HERE, derive.PART, derive.PX_PER_L = HERE, part, part['size']['px'] / part['size']['L']
    derive.main()
    marks_path = os.path.join(HERE, 'marks.json')
    marks = json.load(open(marks_path))
    marks['made_by'] = ['make.py', f'assets-src/{regular}/cut-keys.py', f'assets-src/{regular}/derive.py']
    with open(marks_path, 'w') as f:
        json.dump(marks, f, indent=1)
        f.write('\n')
    print(f'{NAME}: {len(names)} keys of assets-src/{regular} at {length} L ({FEEL} l.{line})')


if __name__ == '__main__':
    main()
