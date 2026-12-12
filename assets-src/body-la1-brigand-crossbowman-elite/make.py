#!/usr/bin/env python3
"""Makes the elite's part from its regular's: the same painted keys, drawn at the Elite's length, and the
elite's own keys where the plan gives an elite its own (own.json).

Run: python3 assets-src/<the regular's part>-elite/make.py     (after the regular's cut-keys.py and derive.py)

The elite of a body is that body at the Elite class's drawn length (game-plan/BALANCE-feel.md, the table
`Enemy class`, the row Elite) with the elite rim round it (LR70, LR175, LR202), which the painter lays by code
(src/world/bodies/regular.ts) and no file here holds. This script
  1. reads own.json: the sheets of the tool painted for this elite alone (original/<name>, bytes untouched,
     never copied over and never removed by this script) and which key stands where on each; a clip that an
     own sheet holds a key of is the elite's own, and the regular's keys of that clip are left out whole;
  2. copies, byte for byte, every other untouched file of the tool the regular's keys were cut from
     (original/), and checks each copy's sha256 against its source;
  3. writes keys.json (the regular's, with its sheets of a clip the elite owns replaced by the elite's own)
     and cuts every key anew with the regular's own cut-keys.py (and runs the regular's own script named by
     own.json `afterCut`, where its keys are mended after the cut), then checks that each key the elite shares
     with its regular is the regular's file byte for byte, and then runs this folder's own script named by
     own.json `afterShared`, where the elite's keys are toned at the cut (tone.py);
  4. writes part.json: the regular's, with this part's name, the form `elite`, the Elite's length, read from
     the plan's table and never typed, and the frames and sets of the keys it holds;
  5. runs the regular's own derive.py on this folder, so that edge/ holds the outline pair at the plan's widths
     in L at THIS size (LR323: world sizes, so a thinner share of a larger body) and flash/ the white shape;
  6. runs crest.py where crest.json stands: the head of each key cut as a layer of its own (ENEMIES-animation.md
     l.32, `plus head or crest`), into crest/, with its frames in part.json and its files in marks.json.
  7. runs assets-src/body-common/danger-word.py on this part: the word `"dangerTest": true` in part.json and,
     where keys/quarrel.json stands, the quarrel's box on each row that holds it (`dangerExclude`).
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


def module(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(REG, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def clip_of(key):
    return key.rsplit('-', 1)[0]


def main():
    own_path = os.path.join(HERE, 'own.json')
    own = json.load(open(own_path)) if os.path.exists(own_path) else {'sheets': {}, 'keep': []}
    kept = {'original/' + s for s in own['sheets']} | set(own.get('keep', []))
    for rel in sorted(kept):
        if not os.path.exists(os.path.join(HERE, rel)):
            raise SystemExit(f'own.json names {rel}, which is not here')
    for sub in ('keys', 'edge', 'flash'):
        shutil.rmtree(os.path.join(HERE, sub), ignore_errors=True)
    for n in sorted(os.listdir(os.path.join(HERE, 'original'))) if os.path.isdir(os.path.join(HERE, 'original')) else []:
        # not-kept/ holds the takes no key is cut from: it stays as it is
        if 'original/' + n not in kept and not os.path.isdir(os.path.join(HERE, 'original', n)):
            os.remove(os.path.join(HERE, 'original', n))
    own_clips = {clip_of(k) for names in own['sheets'].values() for k in names if k not in ('cal', 'unused')}
    spec = json.load(open(os.path.join(REG, 'keys.json')))
    sheets = {}
    # THE ORDER OF A SHARED CLIP (own.json, `order`; the lead's ruling E of Dec 5, 2026, 4:02 PM MT, on the elite
    # Ogre-Knight's recovery: "YES, the order 2, 1, 3 into the game, NO take"): the elite's key i of a clip named
    # there is its regular's key order[i - 1] of that clip. The regular's place on the tool's sheet is cut under
    # the elite's name, and `theirs` says of an elite's key which key of the regular it is.
    order = own.get('order', {})
    for clip, numbers in order.items():
        if clip in own_clips or sorted(numbers) != list(range(1, len(numbers) + 1)):
            raise SystemExit(f'own.json, order: {clip} is a clip of the elite\'s own, or {numbers} is no order of its keys')

    def mine(n):
        clip = clip_of(n)
        return n if clip not in order else f"{clip}-{order[clip].index(int(n.rsplit('-', 1)[1])) + 1}"

    def theirs(k):
        clip = clip_of(k)
        return k if clip not in order else f"{clip}-{order[clip][int(k.rsplit('-', 1)[1]) - 1]}"

    for sheet, names in spec['sheets'].items():
        left = [n if n in ('cal', 'unused') else mine(n) if clip_of(n) not in own_clips else 'unused' for n in names]
        if any(n not in ('cal', 'unused') for n in left):
            sheets[sheet] = left
            copy('original/' + sheet)
    shared = sorted(k for names in sheets.values() for k in names if k not in ('cal', 'unused'))
    sheets.update(own['sheets'])
    spec['sheets'] = sheets
    if own.get('rearHeel'):
        # an own sheet set by the rear boot's heel, as the regular's of that clip is (cut-keys.py of a body
        # whose card stamps within its stance); a sheet the elite left out is named no longer
        spec['rearHeel'] = [s for s in spec.get('rearHeel', []) if s in sheets] + list(own['rearHeel'])
    if own.get('quarrel') is not None:
        # a regular whose keys.json names, key by key, where its quarrel lies (the Brigand Crossbowman's `quarrel`:
        # on, off, putBack): the regular's names of a clip the elite owns are left out, and the elite's own
        # names (own.json, `quarrel`) stand in their place
        spec['quarrel'] = {k: [n for n in names if clip_of(n) not in own_clips] + list(own['quarrel'].get(k, []))
                           for k, names in spec['quarrel'].items()}
    if own['sheets']:
        spec['note'] += (f" This elite's own sheets ({', '.join(sorted(own['sheets']))}; own.json) hold its own keys of "
                         f"{', '.join(sorted(own_clips))}; every other key is its regular's.")
    with open(os.path.join(HERE, 'keys.json'), 'w') as f:
        json.dump(spec, f, indent=1)
        f.write('\n')
    cut = module('cut-keys')
    cut.HERE = HERE
    try:
        cut.main()
    except SystemExit as e:
        if e.code:
            raise
    # a regular whose keys are mended after the cut by a script of its own (own.json, `afterCut`: the Brigand
    # Crossbowman's quarrel.py, "after cut-keys.py, before derive.py") has that script run on this folder too, so
    # that a key the elite shares is the regular's file as the game loads it; `copies` names what such a script
    # reads from beside it (a file of the regular's folder, copied byte for byte and checked)
    for rel in own.get('copies', []):
        copy(rel)
    for name in own.get('afterCut', []):
        after = module(name)
        after.HERE = HERE
        try:
            after.main()
        except SystemExit as e:
            if e.code:
                raise
    # A REGULAR LIFTED AFTER THE CUT (keys/lift.json of its folder, written by a script that reads a whole clip of
    # ITS keys and so cannot be run here, where the clips are the elite's own): an elite that is toned at the cut
    # (`afterShared`) keeps the shared key AS CUT, before the lift, so that it is of one lightness with the clips
    # of its own. The bytes then differ from the regular's file, and what is shown here is the shape: one alpha,
    # pixel for pixel (the lift leaves the alpha as cut). tests/world/bodies/keys.test.ts holds the same.
    lift_file = os.path.join(REG, 'keys', 'lift.json')
    lifted = json.load(open(lift_file))['keys'] if os.path.isfile(lift_file) else {}
    for k in shared:
        rel, his = f'keys/{k}.png', f'keys/{theirs(k)}.png'
        if sha(os.path.join(REG, his)) == sha(os.path.join(HERE, rel)):
            continue
        if own.get('afterShared') and theirs(k) in lifted:
            from PIL import Image
            a, b = Image.open(os.path.join(HERE, rel)).convert('RGBA'), Image.open(os.path.join(REG, his)).convert('RGBA')
            if a.size != b.size or a.getchannel('A').tobytes() != b.getchannel('A').tobytes():
                raise SystemExit(f'{rel}: cut anew here, its alpha is not the regular\'s lifted key\'s')
            print(f'{rel}: kept as cut, before the regular\'s lift (one alpha with the lifted key)')
            continue
        raise SystemExit(f'{rel}: cut anew here, it is not the regular\'s file')
    # an elite whose keys are set toward its approved rim form at the cut (own.json, `afterShared`: a script of
    # THIS folder, the elite Brigand Crossbowman's tone.py) has it run here: after each shared key was shown to be
    # the regular's file, before the edge frames are made from the keys. Such a script keeps its own record of
    # the bytes it changed (toned.json), and tests/world/bodies/keys.test.ts holds a shared key by that record.
    for name in own.get('afterShared', []):
        spec_ = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
        after = importlib.util.module_from_spec(spec_)
        spec_.loader.exec_module(after)
        after.main()
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    names = sorted(index['keys'])
    part = json.load(open(os.path.join(REG, 'part.json')))
    # THE BAKED EDGE: the regular's word is not this part's. This script writes the pair of frames a key below;
    # `python3 assets-src/body-common/bake.py --again <this folder>` bakes this part after it (and after crest.py).
    part.pop('edge', None)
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
        for clip in own_clips:
            look['sets'][clip] = sorted((k for k in names if clip_of(k) == clip), key=lambda k: int(k.rsplit('-', 1)[1]))
    # the frames in the order of the regular's clips, each key with its outline pair. Its flash (flash/, written
    # below by derive.py as before) is named for NO pack: the draw makes it from the key's own frame
    # (src/world/bodies/flash.ts; the lead's ruling of Dec 4, 2026, 11:12 PM MT;
    # tests/world/bodies/flash-out.test.ts). The flash of the two layers of a head that travels stays named
    # (crest.py: the draw cannot make it).
    in_order = [k for keys in part['looks'][0]['sets'].values() for k in keys]
    if sorted(in_order) != names:
        raise SystemExit(f'the sets of part.json name {sorted(set(in_order) ^ set(names))} apart from the keys cut')
    part['frames'] = [{'name': pre + k, 'file': f'{sub}/{k}.png'} for sub, pre in (('keys', ''), ('edge', 'edge-')) for k in in_order]
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    derive = module('derive')
    derive.HERE, derive.PART, derive.PX_PER_L = HERE, part, part['size']['px'] / part['size']['L']
    derive.HERE, derive.PART, derive.PX_PER_L = HERE, part, part['size']['px'] / part['size']['L']
    cue = spec.get(getattr(derive, 'CUE', ''))
    if cue and cue.get(derive.CUE_SWITCH) is True:
        # the regular's derive.py keeps the inner strip of the dark edge off the crimson of a danger's cue (its
        # own words, CUE) and reads the plan's danger colour through a script that stands beside it, not here:
        # it is handed what it would have read, the regular's tool, this folder's boxes and the entry's red
        derive._cue.update(tool=module('look-sheet').danger_tool(), red=cue['red'],
                           boxes=json.load(open(os.path.join(HERE, cue['boxes'])))['keys'])
    derive.main()
    # A HOLE OF THE BODY THAT THE ELITE RIM LEAVES NO FLOOR IN is closed by the dark edge (O3370). The rim is this
    # part's and not its regular's, so the regular's derive.py knows nothing of it: assets-src/body-common/rim-gaps.py
    # takes edge/ as derive.py left it, before crest.py and bake.py read it, and writes gaps.json. One of the plan's
    # narrow gaps (BALANCE-feel.md l.214) it leaves as it lies, by derive.py's own measure of them.
    gaps = importlib.util.spec_from_file_location('rim_gaps', os.path.join(HERE, '..', 'body-common', 'rim-gaps.py'))
    closer = importlib.util.module_from_spec(gaps)
    gaps.loader.exec_module(closer)
    closer.close(HERE, derive.narrow_gaps)
    marks_path = os.path.join(HERE, 'marks.json')
    marks = json.load(open(marks_path))
    marks['made_by'] = ['make.py', f'assets-src/{regular}/cut-keys.py', f'assets-src/{regular}/derive.py', 'assets-src/body-common/rim-gaps.py']
    with open(marks_path, 'w') as f:
        json.dump(marks, f, indent=1)
        f.write('\n')
    if os.path.exists(os.path.join(HERE, 'crest.json')):
        crest = importlib.util.spec_from_file_location('crest', os.path.join(HERE, 'crest.py'))
        mod = importlib.util.module_from_spec(crest)
        crest.loader.exec_module(mod)
        mod.main()
    # THE BODY TEST'S WORD (game-plan/GAME-PLAN-settings.md, `**The danger test on bodies.**`): this script wrote
    # part.json anew from the regular's and crest.py wrote the layers' rows, so the word `dangerTest` and, where the
    # body holds a danger source that is ruled to stay (the quarrel: keys/quarrel.json, written above by the
    # regular's own script), the rows' boxes are set here, last, by the one script that sets them for every body of
    # this owner. bake.py --again, run after this script, keeps a row's words and the top of the file.
    word = importlib.util.spec_from_file_location('danger_word', os.path.join(ROOT, 'assets-src', 'body-common', 'danger-word.py'))
    mod = importlib.util.module_from_spec(word)
    word.loader.exec_module(mod)
    mod.main([NAME])
    print(f'{NAME}: {len(names)} keys at {length} L ({FEEL} l.{line}): {len(shared)} of assets-src/{regular}, {len(names) - len(shared)} its own ({", ".join(sorted(own["sheets"])) or "none"})')


if __name__ == '__main__':
    main()
