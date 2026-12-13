#!/usr/bin/env python3
"""A giant prepared up to the take, and the book of the takes made of it (the manager's BUILD-45 1 (g); the lead's
order of Dec 4, 2026, 6:12 AM MT; the takes allowed again by the partner's ruling of Dec 4, 2026, 7:16 AM MT, the
manager's BUILD-52, the lead's mail of 7:23 AM MT): its input cuts, its prompts, the plan of its takes and its recipe,
written by script from the giant's own card.

NO PICTURE MODEL IS CALLED BY THIS FILE OR BY ANYTHING THAT USES IT. It cuts an approved picture that is in hand
(by its own alpha, no colour changed) and it writes text. A take is made by hand of the painter, with the model
named in the call; the tool's file is laid untouched under original/ and the take is written into the folder's
takes.json (the painter's own book: the file, the piece, which take of the piece, when, the model, what was asked,
whether it is kept and why). This file reads that book, checks each file it names and says them in the recipe.

Used by `assets-src/body-la<N>-giant-<name>/make-prompts.py`, which holds what is the giant's own (who it is, what
each key shows, where its card says so) and calls `prepare(BODY)`. That writes into the giant's folder:

  passed-in/<key>-<name>-cut.png    the parent regular cut off its approved sheet by the sheet's own alpha
  passed-in/<key>-<name>-crop.png   the same cut laid on white with a margin: the picture a take is passed
  original/prompts.json             every prompt whole, by the file its take will make
  prepared.json                     the plan: the card's lines quoted, the gait, the opening pose, each take's
                                    call (model, shape, pictures passed in) and the keys it is asked for
  RECIPE.md                         the recipe, written from the same data

and reads, where it stands:

  takes.json                        the takes made (the painter's book); each names a file of original/, or of
                                    original/not-kept/ when the take is not kept and no row of ASSETS.md names
                                    it (ASSETS.md, How this file is kept: "A take that is not kept gets no row
                                    here"; the keeper's row O2152, Dec 12, 2026)

The approved sheet is read as a git blob (`git cat-file blob`), so `references/` is never checked out; the blob's
name is checked against the path in HEAD before a pixel is read.

Nothing here reads a clock and nothing is random: run twice, the files are the same bytes.
"""
import hashlib, io, json, os, re, subprocess

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', '..'))
ALPHA_MIN = 24          # a pixel "holds paint" above this alpha (the keys' cutter's own line)
MARGIN = 24             # the white margin of a crop (the Keep's giant's crop stands on the same)
ASIDE = 'original/not-kept'  # where a take that is not kept and that no row of ASSETS.md names stands (O2152)
MODELS = ('gpt_image_2_6_flare', 'gpt_image_2_6_sunburst', 'nano_banana_2_1', 'nano_banana_pro')
GAITS = ('Slow', 'Walk', 'Run', 'Sprint')   # slowest first: ENEMIES-behaviours.md, Units
# The line every status carries, word for word: Partner's ruling of Dec 4, 2026, 8:26 AM MT, as the lead's mail of 8:47 AM MT
# gives it. It replaces the line of Dec 3 ("Whether generated pictures may ship ... the account's plan."), WITHDRAWN.
# A folder prepared before the ruling keeps the old line until it is prepared again: nothing is made again for the line.
SENTENCE = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
EN3_GIANT = 'assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png'


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def git(*args):
    return subprocess.run(['git', '-C', ROOT, *args], check=True, capture_output=True).stdout


def plan_line(path, line):
    """One line of a plan file, as HEAD holds it (1-based)."""
    return git('show', 'HEAD:' + path).decode('utf8').split('\n')[line - 1]


def quoted(path, line, quote):
    """The quote must stand on the line it is cited from, or the recipe would cite thin air."""
    text = plan_line(path, line)
    if quote not in text:
        raise SystemExit(f'{path} l.{line} does not hold: {quote!r}')
    return {'file': path, 'line': line, 'quote': quote}


def cut_parent(folder, parent):
    """The parent regular off its approved sheet: the one island of paint that holds the seed point."""
    blob = git('rev-parse', 'HEAD:' + parent['sheet']).decode().strip()
    if blob != parent['blob']:
        raise SystemExit(f"{parent['sheet']} is blob {blob} in HEAD, the giant names {parent['blob']}")
    sheet = Image.open(io.BytesIO(git('cat-file', 'blob', blob))).convert('RGBA')
    px = np.array(sheet)
    lab, _ = ndi.label(px[..., 3] > ALPHA_MIN)
    sx, sy = parent['seed']
    island = lab[sy, sx]
    if island == 0:
        raise SystemExit(f"no paint at the seed {parent['seed']} of {parent['key']}")
    rows, cols = np.where(lab == island)
    x0, y0, x1, y1 = int(cols.min()), int(rows.min()), int(cols.max()) + 1, int(rows.max()) + 1
    part = px[y0:y1, x0:x1].copy()
    part[lab[y0:y1, x0:x1] != island] = 0      # a neighbour's paint inside the box is no part of this figure
    cut = Image.fromarray(part, 'RGBA')
    crop = Image.new('RGB', (cut.width + 2 * MARGIN, cut.height + 2 * MARGIN), (255, 255, 255))
    crop.paste(cut, (MARGIN, MARGIN), cut)
    os.makedirs(os.path.join(folder, 'passed-in'), exist_ok=True)
    out = {}
    for kind, im in (('cut', cut), ('crop', crop)):
        rel = f"passed-in/{parent['key']}-{parent['slug']}-{kind}.png"
        im.save(os.path.join(folder, rel), optimize=False, compress_level=9)
        data = open(os.path.join(folder, rel), 'rb').read()
        out[kind] = {'file': rel, 'w': im.width, 'h': im.height, 'bytes': len(data), 'sha256': sha256(data)}
    return {'key': parent['key'], 'name': parent['name'], 'where': parent['where'], 'sheet': parent['sheet'],
            'blob': blob, 'seed': list(parent['seed']), 'box': [x0, y0, x1, y1], 'paintPx': int(len(rows)),
            'margin': MARGIN, **out, **({'working': working_parent(parent['working'])} if parent.get('working') else {})}


def working_parent(w):
    """`parent.working`: the picture cut is no approved sheet but the plan's own WORKING painting of the giant itself
    (lands 7 and 8: Round 5 drew their giants, and Brandon has not seen that round one by one). The kit's own lines
    say what such a picture is and that its clean original is the one passed in; the approved sheet the takes are
    passed for the style is named with it, and is an approved one."""
    if not w['style'].startswith('references/approved/Dusk Knight - Approved - '):
        raise SystemExit('the style sheet of a working parent is an approved sheet')
    blob = git('rev-parse', 'HEAD:' + w['style']).decode().strip()
    if blob != w['styleBlob']:
        raise SystemExit(f"{w['style']} is blob {blob} in HEAD, the giant names {w['styleBlob']}")
    return {'style': w['style'], 'styleBlob': blob, 'styleIs': w['styleIs'], 'round': w['round'],
            'rule': quoted(*w['rule']), 'use': quoted(*w['use'])}


def style_sheet(parent):
    """The approved sheet a take is passed second: the parent's own, or a working parent's named style sheet."""
    return parent['working']['style'] if parent.get('working') else parent['sheet']


def sheet_words(n, body):
    """What every sheet asks, whatever the clip. A body with no feet names what it stands on (`words.stands`)."""
    it = body['words']
    return (f"Draw one wide landscape sprite sheet holding exactly {n} full-body key poses of this one same character in a single "
            "horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and "
            f"nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with {it['same']} as image 1, "
            f"facing right in the same three-quarter side view as image 1, with {it.get('stands', 'the feet')} of every pose resting on the same invisible "
            "horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no "
            "swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no "
            "letters, no numbers, no labels, no frames, no borders.")


def who_words(body):
    it = body['words']
    if body.get('drawn'):
        # a giant its land's approved sheet draws (the Keep's, on EN3): image 1 is its own approved painting
        return (f"Image 1 is the character to draw, the {body['name']}: {it['who']} Image 2 is the approved style sheet it "
                f"comes from (it is the {body['parent']['where']} figure): match its hand-painted "
                "fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the "
                "same colours and the same soft light from above.")
    if body['parent'].get('working'):
        # a giant the plan's working round drew (lands 7 and 8): image 2 is an approved sheet of another land, for the style alone
        return (f"Image 1 is the character to draw, the {body['name']}: {it['who']} Image 2 is an approved style sheet of this "
                f"same game ({body['parent']['working']['styleIs']}; draw none of its characters and nothing they wear or carry): "
                "match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and "
                "material textures and the same soft light from above.")
    return (f"Image 1 is the character to draw, the {body['name']}: {it['who']} Image 2 is the approved style sheet its kind "
            f"comes from (the regular {body['parent']['name']} is the {body['parent']['where']} figure): match its hand-painted "
            "fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the "
            "same colours and the same soft light from above.")


def look_prompt(body, take=1):
    # `lookAsked`: the words a take of the look was sent with, where the body's words have changed since (a take's
    # prompt stays as it was sent); a take it does not name is asked with the body's words as they stand.
    it = {**body['words'], **body.get('lookAsked', {}).get(take, {})}
    if body['parent'].get('working'):
        return '\n\n'.join([
            f"Image 1 is this game's own working painting of the {body['name']}, a giant enemy of a 2D video game. Image 2 is an "
            f"approved sheet of the same game ({body['parent']['working']['styleIs']}), and image 3 is one giant cut from it: how "
            "this game paints its giants, with a heavy build and fine detail, a dark ink outline and a soft light from above. Do "
            "not copy the characters of images 2 and 3 and nothing they wear or carry.",
            f"Draw one single figure, alone, on a fully transparent background, in a square picture: the {body['name']}, the same "
            f"character as image 1, painted anew. {it['look']} It is the same character as image 1: the same kind, the same "
            "colours and the same materials, with the same fine painted detail everywhere.",
            f"The whole figure is in the picture from the top of it to {it.get('foot', 'its feet')}, as large as the picture allows with a clear empty "
            "margin all round; it faces right, in the three-quarter side view of image 1, seen from the game's camera, above and "
            "looking steeply down. Match the drawing of images 1 and 2 exactly: bold crisp dark ink outline, strong colour blocks, "
            "fine high-definition painted detail, soft shading lit from above.",
            it['gear'],
            "Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the "
            "figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, "
            "no borders."])
    return '\n\n'.join([
        f"Image 1 is the regular {body['parent']['name']} of a 2D video game, cut from its approved sheet, image 2 (it is the "
        f"{body['parent']['where']} figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure "
        "painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do "
        "not copy the character of image 3 and nothing it wears or carries.",
        f"Draw one single figure, alone, on a fully transparent background, in a square picture: the {body['name']}, the giant of "
        f"image 1. {it['look']} It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours "
        "and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as "
        "image 1 would show.",
        f"The whole figure is in the picture from the top of it to {it.get('foot', 'its feet')}, as large as the picture allows with a clear empty "
        "margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and "
        "looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine "
        "high-definition painted detail, soft shading lit from above.",
        it['gear'],
        "Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the "
        "figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, "
        "no borders."])


FIRST = "1. The exact pose of image 1, copied unchanged (the reference pose)."


def cut_look(folder, parent):
    """The kept look, cut by its alpha and laid on white: the picture every sheet of keys is passed. None while the
    folder's book holds no kept take of the look."""
    book = os.path.join(folder, 'takes.json')
    if not os.path.exists(book):
        return None
    kept = [m for m in json.load(open(book, encoding='utf8')) if m.get('piece') == 'look' and m.get('kept')]
    if not kept:
        return None
    if len(kept) > 1:
        raise SystemExit('takes.json: more than one kept take of the look')
    src = f"original/{kept[0]['file']}.png"
    data = open(os.path.join(folder, src), 'rb').read()
    px = np.array(Image.open(io.BytesIO(data)).convert('RGBA'))
    rows, cols = np.where(px[..., 3] > ALPHA_MIN)
    x0, y0, x1, y1 = int(cols.min()), int(rows.min()), int(cols.max()) + 1, int(rows.max()) + 1
    cut = Image.fromarray(px[y0:y1, x0:x1].copy(), 'RGBA')
    crop = Image.new('RGB', (cut.width + 2 * MARGIN, cut.height + 2 * MARGIN), (255, 255, 255))
    crop.paste(cut, (MARGIN, MARGIN), cut)
    rel = f"passed-in/look-giant-{parent['slug']}-crop.png"
    crop.save(os.path.join(folder, rel), optimize=False, compress_level=9)
    out = open(os.path.join(folder, rel), 'rb').read()
    # the paint on each edge of the tool's canvas: a look whose edge cuts the figure is said, and no key is cut from it
    solid = px[..., 3] > ALPHA_MIN
    edges = {'left': int(solid[:, 0].sum()), 'right': int(solid[:, -1].sum()), 'top': int(solid[0].sum()), 'bottom': int(solid[-1].sum())}
    return {'file': rel, 'of': src, 'ofSha256': sha256(data), 'box': [x0, y0, x1, y1], 'w': crop.width, 'h': crop.height,
            'bytes': len(out), 'sha256': sha256(out), 'margin': MARGIN, 'paintOnEdge': edges}


def sheet_prompt(body, piece):
    lines = [FIRST]
    n = 1
    for block in piece['blocks']:
        if block.get('say'):
            lines.append(block['say'])
        for key in block['keys']:
            n += 1
            lines.append(f"{n}. {key['shows']}")
    # `words.whole`: what of this body must stand whole inside every sheet (the lead, on a look whose edge cut a hair of it)
    parts = [who_words(body), sheet_words(n, body) + (' ' + body['words']['whole'] if body['words'].get('whole') else '')
             + (' ' + piece['sheetNote'] if piece.get('sheetNote') else ''),
             'The poses, left to right:\n' + '\n'.join(lines), body['words']['gear']]
    return '\n\n'.join(parts), n


def cut_detail(folder, parent, detail):
    """A close view of one thing on the approved painting: a box of the crop passed in, enlarged whole (Lanczos), nothing
    repainted. Passed in beside the crop where a sheet must hold that thing as the painting has it."""
    crop = Image.open(os.path.join(folder, parent['crop']['file'])).convert('RGB')
    x0, y0, x1, y1 = detail['box']
    if not (0 <= x0 < x1 <= crop.width and 0 <= y0 < y1 <= crop.height):
        raise SystemExit(f"the detail's box {detail['box']} is not on the crop")
    times = detail['times']
    part = crop.crop((x0, y0, x1, y1))
    part = part.resize((part.width * times, part.height * times), Image.LANCZOS)
    rel = f"passed-in/{parent['key']}-{detail['slug']}-detail.png"
    part.save(os.path.join(folder, rel), optimize=False, compress_level=9)
    data = open(os.path.join(folder, rel), 'rb').read()
    return {'file': rel, 'of': parent['crop']['file'], 'box': [x0, y0, x1, y1], 'times': times, 'what': detail['what'],
            'w': part.width, 'h': part.height, 'bytes': len(data), 'sha256': sha256(data)}


def prepare(body, folder):
    name = os.path.basename(folder)
    if name != 'body-' + body['id'].replace('enemy_', '').replace('_', '-'):
        raise SystemExit(f"{name} is not the folder of {body['id']}")
    card = body['card']
    parent = cut_parent(folder, body['parent'])
    detail = cut_detail(folder, parent, body['detail']) if body.get('detail') else None
    if body['gait']['card'] not in GAITS or body['gait']['rest'] not in GAITS:
        raise SystemExit('a gait is one of ' + ', '.join(GAITS))
    prompts, takes, seen, again = {}, [], set(), []
    look = {'file': 't1_look', 'piece': 'look', 'figures': 1, 'keys': [], 'aspect_ratio': '1:1',
            'passedIn': [parent['crop']['file'], style_sheet(parent), EN3_GIANT],
            'what': f"the {body['name']}'s own painting, alone: the reference pose of every sheet after it"}
    drawn = bool(body.get('drawn'))
    kept_look = None if drawn else cut_look(folder, body['parent'])
    if not drawn:
        prompts['t1_look'] = look_prompt(body)
        takes.append(look)
        # `lookAgain`: a later take of the look asked with more words, as a piece's `again`
        for number, words in sorted(body.get('lookAgain', {}).items()):
            prompts[f't{number}_look'] = look_prompt(body, number) + '\n\n' + words
            row = {'file': f't{number}_look', 'piece': 'look', 'take': number, 'adds': words}
            # `lookReworded`: a take of the look whose words are not its first take's names the ruling that changed
            # them (a take of a sheet is always asked in its first take's words)
            if look_prompt(body, number) != prompts['t1_look']:
                if number not in body.get('lookReworded', {}):
                    raise SystemExit(f't{number}_look is asked in other words than t1_look: name the ruling (lookReworded)')
                row['reworded'] = body['lookReworded'][number]
            again.append(row)
    for piece in body['pieces']:
        text, n = sheet_prompt(body, piece)
        file = 't1_' + piece['piece'].replace('-', '')
        keys = [k['name'] for b in piece['blocks'] for k in b['keys']]
        # `calKey`: the reference pose, figure 1 of the sheet, is itself a key of the clip and is cut as one
        for k in keys + ([piece['calKey']] if piece.get('calKey') else []):
            if k in seen:
                raise SystemExit(f'key {k} named twice')
            seen.add(k)
        if n > body.get('maxFigures', 5):
            raise SystemExit(f"{file}: {n} figures on one sheet, at most {body.get('maxFigures', 5)}")
        prompts[file] = text
        # `again`: a later take of the piece asked with more words (what the take before it got wrong). Its prompt
        # is the first take's, whole, with those words as a last paragraph; the first take's prompt stays as it was sent.
        for number, words in sorted(piece.get('again', {}).items()):
            later = f"t{number}_" + piece['piece'].replace('-', '')
            prompts[later] = text + '\n\n' + words
            again.append({'file': later, 'piece': piece['piece'], 'take': number, 'adds': words})
        takes.append({'file': file, 'piece': piece['piece'], 'figures': n, 'keys': keys, 'aspect_ratio': '16:9',
                      'passedIn': [parent['crop']['file'] if drawn else kept_look['file'] if kept_look else '<the crop of the kept look>', style_sheet(parent)],
                      'what': piece['what'],
                      'card': [quoted(*c) if len(c) == 3 else quoted(card['file'], *c) for c in piece['card']],
                      **({'calKey': piece['calKey']} if piece.get('calKey') else {}),
                      **({'gait': piece['gait']} if piece.get('gait') else {}),
                      **({'pick': piece['pick']} if piece.get('pick') else {})})
    for t in takes:
        t.update({'tool': 'generate_image', 'model': body.get('model', MODELS[0]), 'background': 'transparent'})
        if t['model'] not in MODELS:
            raise SystemExit('the model of a take is one of ' + ', '.join(MODELS))
    counts = []
    # A count is (line, quote, clip). Where the part cuts the clip the card numbers into more clips than that one,
    # they are named behind it: a card numbers a lunge's strike as one ("2 poses per lunge": the travel pose and the
    # impact pose) and the part holds a clip of the travel and a clip of the impact. The card's number is then the
    # count of the keys of them all (the lead's gp248 (1), Dec 13, 2026: "no count without its quote").
    for line, quote, clip, *more in body['counts']:
        asked = number_of(quote)
        have = [k for k in sorted(seen) if re.sub(r'-\d+$', '', k) in (clip, *more)]
        if len(have) != asked:
            raise SystemExit(f"{clip}: the card says {quote!r}, {len(have)} keys are asked")
        counts.append({'clip': clip, 'keys': have, 'from': quoted(card['file'], line, quote)})
    made = takes_made(folder, takes, prompts)
    pieces_made = sorted({m['piece'] for m in made})
    built = built_of(folder)
    plan = {
        'state': 'PREPARED UP TO THE TAKE: no picture is generated, no take is made' if not made else
                 f"IN TAKES: {len(made)} made, of {', '.join(pieces_made)}; no key is cut and no part.json stands" if not built else
                 f"BUILT: {len(made)} takes made, {built['keys']} keys cut of {len(seen)} by src/world/bodies/big/dev/build.py; part.json stands",
        'id': body['id'], 'name': body['name'], 'land': body['land'], 'landName': body['landName'], 'giantOf': body['giantOf'],
        'card': {'file': card['file'], 'from': card['from'], 'to': card['to'],
                 'head': quoted(card['file'], card['from'], card.get('head', '### ' + body['name']))},
        'parent': parent,
        **({'detail': detail} if detail else {}),
        # true where the land's approved sheet draws the giant itself: the look is that painting and no take is made of it
        'drawn': drawn,
        **({'drawnBy': quoted(card['file'], body['drawn']['line'], body['drawn']['quote'])} if drawn else {}),
        # the kept look cut and laid on white, the picture every sheet of keys is passed
        **({'look': kept_look} if kept_look else {}),
        # `gait.file`, `gait.pick`: a card that names no gait by its word takes its kind's, quoted from the plan's
        # behaviours, and the plan says that it is a pick (land 5's cards paint the stride and name no pace)
        'gait': {'card': body['gait']['card'], 'rest': body['gait']['rest'],
                 'from': quoted(body['gait'].get('file', card['file']), body['gait']['line'], body['gait']['quote']),
                 **({'pick': body['gait']['pick']} if body['gait'].get('pick') else {}),
                 'rule': 'the card\'s gait where a card names one; in a rest a giant stands or walks at Walk and never faster '
                         'than its card\'s gait (the lead, Dec 4, 2026, 6:12 AM MT)'},
        'opening': {'keys': [k for t in takes if t['piece'] == 'opening' for k in t['keys']],
                    'from': quoted(card['file'], body['opening']['line'], body['opening']['quote']),
                    'idea': quoted('game-plan/ENEMIES-bosses.md', body['opening']['ideaLine'], body['opening']['ideaQuote']),
                    'owed': quoted('game-plan/ENEMIES-bosses.md', 616, 'to be drawn')},
        'apart': quoted(card['file'], body['apart']['line'], body['apart']['quote']),
        # `toDraw`: the card's own words that the giant's painting is not drawn yet (the recipe quotes them)
        **({'toDraw': quoted(card['file'], body['toDraw']['line'], body['toDraw']['quote'])} if body.get('toDraw') else {}),
        'size': quoted('game-plan/BALANCE-feel.md', 240, '| Giant | 2.5x |'),
        'counts': counts,
        'takes': takes,
        **({'again': again} if again else {}),
        **({'built': built} if built else {}),
        'made': made,
        'keys': sorted(seen),
        'tripwire': 'a piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes)',
        'sentence': SENTENCE,
    }
    os.makedirs(os.path.join(folder, 'original'), exist_ok=True)
    write(os.path.join(folder, 'original', 'prompts.json'), json.dumps(prompts, indent=1, ensure_ascii=False) + '\n')
    write(os.path.join(folder, 'prepared.json'), json.dumps(plan, indent=1, ensure_ascii=False) + '\n')
    text = recipe(body, plan, prompts, name)
    write(os.path.join(folder, 'RECIPE.md'), text + written_after(os.path.join(folder, 'RECIPE.md'), text))
    return plan


def written_after(path, text):
    """What a hand wrote after the recipe this file writes: the sections of the standing RECIPE.md from the first
    heading this file does not write to the file's end (the looks of Dec 8, 2026 stand so in nine folders). They are
    kept, bytes untouched, behind the recipe written anew; before Dec 12, 2026 a second run dropped them (found on
    the keeper's row O2152). A heading of this file's own behind a hand's section is refused: the file is then not
    the recipe and a tail, and nothing is guessed."""
    if not os.path.exists(path):
        return ''
    own = {l for l in text.split('\n') if l.startswith('## ')}
    old = open(path, encoding='utf8').read().split('\n')
    first = next((i for i, l in enumerate(old) if l.startswith('## ') and l not in own), None)
    if first is None:
        return ''
    if any(l in own for l in old[first:]):
        raise SystemExit(f'{path}: a section of the recipe stands behind a section written by hand')
    return '\n' + '\n'.join(old[first:])


def part_key(key):
    """The name a key has in the part: the clip the plan calls `opening` is the painter's `open`."""
    return 'open-' + key.split('-')[-1] if key.startswith('opening-') else key


def built_of(folder):
    """What build.py has made of the folder, read from its own files: the keys cut and the sheets they were cut from."""
    part = os.path.join(folder, 'part.json')
    if not os.path.exists(part):
        return None
    index = json.load(open(os.path.join(folder, 'keys', 'index.json'), encoding='utf8'))
    sets = json.load(open(part, encoding='utf8'))['looks'][0]['sets']
    return {'keys': len(index['keys']), 'keyNames': sorted(index['keys']), 'sheets': sorted({k['sheet'] for k in index['keys'].values()}),
            'clips': {c: len(k) for c, k in sets.items()}, 'reference': index['reference'], 'anchor': index['anchor'],
            # a key cut by its own factor on top of its sheet's (cut.json, scale): named only where one stands
            **({'own': {n: k['own'] for n, k in sorted(index['keys'].items()) if 'own' in k}} if any('own' in k for k in index['keys'].values()) else {})}


def takes_made(folder, takes, prompts):
    """The takes made, as the folder's takes.json books them, each checked against the tool's file under original/.
    A take that is not kept may stand under original/not-kept/ instead (the keeper's row O2152): its line then says
    `where`, and the recipe names it there. A kept take stands under original/ alone, and no take stands twice."""
    book = os.path.join(folder, 'takes.json')
    if not os.path.exists(book):
        return []
    planned = {t['file']: t for t in takes}
    made = []
    for m in json.load(open(book, encoding='utf8')):
        for word in ('file', 'piece', 'take', 'at', 'model', 'kept', 'why'):
            if word not in m:
                raise SystemExit(f"takes.json: a take without `{word}`")
        if m['model'] not in MODELS:
            raise SystemExit(f"takes.json: {m['file']}: the model of a take is one of " + ', '.join(MODELS))
        t = planned.get(re.sub(r'^t\d+_', 't1_', m['file']))
        if t is None or t['piece'] != m['piece']:
            raise SystemExit(f"takes.json: {m['file']} is the take of no planned piece")
        if m['file'] != f"t{m['take']}_{m['file'].split('_', 1)[1]}":
            raise SystemExit(f"takes.json: {m['file']} is not take {m['take']}")
        path = os.path.join(folder, 'original', m['file'] + '.png')
        aside = os.path.join(folder, ASIDE, m['file'] + '.png')
        if os.path.exists(aside):
            if m['kept']:
                raise SystemExit(f"takes.json: {m['file']} is kept and stands under {ASIDE}/")
            if os.path.exists(path):
                raise SystemExit(f"takes.json: {m['file']} stands under original/ and under {ASIDE}/")
            path = aside
        data = open(path, 'rb').read()
        im = Image.open(io.BytesIO(data))
        made.append({'file': m['file'], 'piece': m['piece'], 'take': m['take'], 'at': m['at'], 'tool': 'generate_image',
                     'model': m['model'], 'asked': {'aspect_ratio': t['aspect_ratio'], 'background': 'transparent'},
                     'passedIn': m.get('passedIn', t['passedIn']), 'prompt': m.get('prompt', m['file'] if m['file'] in prompts else re.sub(r'^t\d+_', 't1_', m['file'])),
                     'w': im.width, 'h': im.height, 'bytes': len(data), 'sha256': sha256(data),
                     'kept': bool(m['kept']), 'why': m['why'], **({'where': ASIDE} if path == aside else {})})
    for piece in {m['piece'] for m in made}:
        n = [m['take'] for m in made if m['piece'] == piece]
        if sorted(n) != list(range(1, len(n) + 1)):
            raise SystemExit(f'takes.json: the takes of {piece} are not 1 to {len(n)}')
        if len(n) > 12:
            raise SystemExit(f'takes.json: {piece} is past the tripwire of 12 takes')
    return made


WORDS = {'One': 1, 'Two': 2, 'Three': 3, 'Four': 4, 'Five': 5, 'Six': 6}


def number_of(quote):
    """The count a quote of the card gives, as a figure or as a word."""
    m = re.search(r'\d+', quote)
    if m:
        return int(m.group())
    for word, n in WORDS.items():
        if re.search(r'\b' + word + r'\b', quote):
            return n
    raise SystemExit(f'no count in {quote!r}')


def write(path, text):
    with open(path, 'w', encoding='utf8', newline='\n') as f:
        f.write(text)


def cite(q):
    return f"`{q['file']}` l.{q['line']}, \"{q['quote']}\""


def recipe(body, plan, prompts, folder):
    p, takes = plan['parent'], plan['takes']
    sheets = [t for t in takes if t['piece'] != 'look']
    by_clip = {}
    for t in sheets:
        for k in t['keys'] + ([t['calKey']] if t.get('calKey') else []):
            by_clip.setdefault(re.sub(r'-\d+$', '', k), []).append(k)
    out = []
    a = out.append
    # `work`: the parent is the plan's own working painting of the giant itself, not an approved sheet (lands 7 and 8)
    work = p.get('working')
    cuts = (f"The two pictures of `passed-in/` cut off {p['key']} are cuts of a WORKING picture of the plan ({work['round']}), not an approved one, by script, not made ones."
            if work else "The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones.")
    a(f"# Recipe: the {body['name']} (`{body['id']}`, {p['key'] + ' of the approved sheet' if plan['drawn'] else p['key'] + ' of ' + work['round'] + ', a working picture of the plan' if work else 'the giant of ' + p['key']}, {body['landName']}), {'prepared up to the take' if not plan['made'] else 'in takes'}\n")
    a(f"Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.\n")
    made = plan['made']
    allowed = "Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops."
    if not made:
        a(f"**STATE: PREPARED UP TO THE TAKE. No picture of this body is generated and no take is made: 0 takes.** {allowed} {cuts} {SENTENCE}\n")
    elif not plan.get('built'):
        a(f"**STATE: IN TAKES. {len(made)} of the {len(takes)} planned takes made ({', '.join(sorted({m['piece'] for m in made}))}); {sum(1 for m in made if m['kept'])} kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** {allowed} {cuts} {SENTENCE}\n")
    else:
        b = plan['built']
        want = len(plan['keys'])
        a(f"**STATE: BUILT. {len(made)} takes made, {sum(1 for m in made if m['kept'])} kept; {b['keys']} of the {want} keys cut from {len(b['sheets'])} kept sheets by `src/world/bodies/big/dev/build.py`, and `part.json` stands ({', '.join(f'{c} {n}' for c, n in b['clips'].items())}). WORKING PICTURES, none approved: what Brandon has not seen is not approved.** The reference pose of every sheet is the approved painting; the keys are the tool's. {allowed} {cuts} {SENTENCE}\n")
    a("## What is here\n")
    a(f"- `passed-in/{os.path.basename(p['cut']['file'])}` ({p['cut']['w']}x{p['cut']['h']}, {p['cut']['bytes']:,} bytes, sha256 `{p['cut']['sha256']}`): {'the ' + p['name'] + ' itself' if plan['drawn'] or work else 'the regular ' + p['name']} ({p['key']}, the {p['where']} figure) cut off {'the clean original of the plan`s working picture'.replace('`', "'") if work else 'the approved sheet'} `{p['sheet']}` (git blob {p['blob']}) by the sheet's own alpha: the one island of paint above alpha {ALPHA_MIN} that holds the point {tuple(p['seed'])}, its box {tuple(p['box'])}, {p['paintPx']:,} px of paint. No colour is changed.")
    a(f"- `passed-in/{os.path.basename(p['crop']['file'])}` ({p['crop']['w']}x{p['crop']['h']}, {p['crop']['bytes']:,} bytes, sha256 `{p['crop']['sha256']}`): the same cut laid on white with a margin of {MARGIN} px, the first picture passed in on {'every sheet' if plan['drawn'] else 'the take of the look'}.")
    if plan.get('detail'):
        d = plan['detail']
        a(f"- `{d['file']}` ({d['w']}x{d['h']}, {d['bytes']:,} bytes, sha256 `{d['sha256']}`): {d['what']}: the box {d['box']} of the crop above enlarged {d['times']} times by script (Lanczos), nothing repainted. A cut of the approved painting, no made picture. Passed in after the two pictures of every sheet on the takes whose line of the table of takes names it.")
    a(f"- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make ({len(prompts)} prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.")
    a(f"- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.\n")
    if plan.get('built'):
        b = plan['built']
        own_words = (' and, on top of it, the own factor of ' + ', '.join(f'`{n}` ({f})' for n, f in b['own'].items()) + ' (`cut.json`, `scale`)') if b.get('own') else ''
        a(f"- `keys/` ({b['keys']} keys, one file each on one canvas, and `index.json`: the sheet, its sha256, the figure's box on it, the sheet's one factor{own_words}), `edge/` and `flash/` (the outline pair and the hit flash of each key), `part.json` (the frames and the sets the painter asks by clip) and `marks.json` (each made file's original and its sha256): all written by `src/world/bodies/big/dev/build.py` from the kept sheets; `cut.json`, where it stands, holds what the cut needs said of this body. The sheets are scaled so that their first figure, the reference pose, is {b['reference']['px']} px in its {b['reference']['measure']}, the approved painting's own (`{b['reference']['file']}`); the anchor of a key is its {'centre of paint' if b['anchor'] == 'mass' else 'stance'}. The plan's clip `opening` is the part's `open`.")
    if made:
        a("## The takes made\n")
        a("From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.\n")
        if any('where' in m for m in made):
            a(f"A take that is not kept and that no row of `ASSETS.md` names stands under `{ASIDE}/` (`ASSETS.md`, How this file is kept: \"A take that is not kept gets no row here; it is counted in the part's `RECIPE.md`\"); the take's bytes are the tool's, untouched, there as here.\n")
        a("| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |")
        a("|---|---|---|---|---|---|---|---|---|---|")
        for m in made:
            a(f"| `{m.get('where', 'original')}/{m['file']}.png` | {m['piece']}, take {m['take']} | {m['at']} | `{m['model']}` | {m['asked']['aspect_ratio']}, {m['w']}x{m['h']} | {m['bytes']:,} | `{m['sha256']}` | " + '; '.join(f'`{x}`' for x in m['passedIn']) + f"; the prompt `{m['prompt']}` of `original/prompts.json`, whole below | {'KEPT, a working picture' if m['kept'] else 'NOT KEPT'} | {m['why']} |")
        a("")

    a("## The card\n")
    a(f"`{plan['card']['file']}` l.{plan['card']['from']} to l.{plan['card']['to']}. The giant of the land's {body['giantOf']}. " + (
        f"Its picture is {p['key']}, approved and drawn ({cite(plan['drawnBy'])}): the look is Brandon's approved painting, no take is made of it, and every sheet is passed that painting, cut off its sheet, as its reference pose.\n"
        if plan['drawn'] else
        f"The plan's own painting of this giant is {p['key']} of {work['round']}: a WORKING picture, not an approved one ({cite(work['rule'])}; {cite(work['use'])}). The card: \"{plan['toDraw']['quote']}\" (l.{plan['toDraw']['line']}). The first take (the look) paints the giant anew from that painting, and every sheet after it is passed the kept look as its reference pose; whether the plan's painting or the take stands as the look is the lead's to say, on one sheet that shows both.\n"
        if work else
        f"Parent {p['key']}, approved; the card: \"{plan['toDraw']['quote'] if plan.get('toDraw') else 'parent art is not a drawn giant'}\"{' (l.' + str(plan['toDraw']['line']) + ')' if plan.get('toDraw') else ''}, so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.\n"))
    a("## The gait\n")
    g = plan['gait']
    if g.get('pick'):
        a(f"- PICK: {g['pick']}: **{g['card']}** ({cite(g['from'])}). The move's keys are painted in that gait.")
    else:
        a(f"- The card's gait: **{g['card']}** ({cite(g['from'])}). The move's keys are painted in that gait.")
    a(f"- In a rest: it stands or walks at **{g['rest']}** ({g['rule']}).")
    for t in sheets:
        if t.get('gait'):
            a(f"- `{t['file']}`: {', '.join(t['keys'])}, the gait {t['gait']}.")
    a("")
    a("## The opening pose\n")
    o = plan['opening']
    a(f"- Owed by the plan: {cite(o['owed'])} (the other lands' giants dress the Keep's idea in their own body).")
    a(f"- The idea, on the Keep's body: {cite(o['idea'])}.")
    a(f"- On this body, by its card: {cite(o['from'])}. Keys: {', '.join(o['keys'])}.\n")
    a(f"## The takes, in their order ({len(made) or 'none'} made)\n")
    a("| Take | Piece | Figures | Keys asked | The card |")
    a("|---|---|---|---|---|")
    for t in takes:
        cards = '; '.join(f"l.{c['line']} \"{c['quote']}\"" for c in t.get('card', [])) or 'the giant\'s own painting'
        a(f"| `{t['file']}` | {t['piece']} | {t['figures']} | {(', '.join(t['keys']) + (f"; and figure 1, the reference pose, cut as {t['calKey']}" if t.get('calKey') else '')) or 'none: the reference pose'} | {cards} |")
    a("")
    a(f"{len(takes)} takes if each holds at the first try; {len(plan['keys'])} keys: " + ', '.join(f"{c} {len(k)}" for c, k in by_clip.items()) + ". " + plan['tripwire'][0].upper() + plan['tripwire'][1:] + ".\n")
    # a count whose keys are of more clips than its own names them with it
    clips_of = lambda c: ' with '.join([c['clip']] + sorted({re.sub(r'-\d+$', '', k) for k in c['keys']} - {c['clip']}))
    a("Counts the card gives by a number, and the keys that answer them: " + '; '.join(f"{clips_of(c)} {len(c['keys'])} (l.{c['from']['line']} \"{c['from']['quote']}\")" for c in plan['counts']) + ". Where the card gives a clip by its phrases and no number, the count is a PICK below.\n")
    a("## Tool, model, pictures passed in (the call as it will be made)\n")
    a(f"- Tool: `generate_image` of the workspace, `background: \"transparent\"`; " + ("`aspect_ratio: \"16:9\"` on every sheet." if plan['drawn'] else "`aspect_ratio: \"1:1\"` on the look, `\"16:9\"` on the sheets."))
    a(f"- Model: `model: \"{takes[0]['model']}\"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.")
    if plan['drawn']:
        a(f"- Every sheet is passed, in this order: (1) `{folder}/{p['crop']['file']}`, the approved painting cut off its sheet and laid on white; (2) the approved sheet `{p['sheet']}`, whole. No rejected direction is passed, and no working picture.\n")
    else:
        a(f"- The look is passed, in this order: (1) `{folder}/{p['crop']['file']}`; (2) the approved sheet `{style_sheet(p)}`, whole{' (' + work['styleIs'] + ': the style alone, since no sheet of this land is approved)' if work else ''}; (3) `{EN3_GIANT}`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.")
        a(f"- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, " + (f"`{folder}/{plan['look']['file']}` ({plan['look']['w']}x{plan['look']['h']}, sha256 `{plan['look']['sha256']}`, cut of `{plan['look']['of']}`; paint on the tool's canvas edges, in px: " + ', '.join(f'{k} {v}' for k, v in plan['look']['paintOnEdge'].items()) + ')' if plan.get('look') else "as `passed-in/` of this folder will hold it") + f"; (2) the approved sheet. No rejected direction is passed, and no other working picture" + (" than the plan's own painting of this giant, on the look" if work else "") + ".\n")
    a("## PICKS\n")
    a("- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).")
    if plan['drawn']:
        a("- PICK (`game-plan/ENEMIES-bosses.md` l.623, \"each giant is a separate painting (EN3 did this for the Keep)\"): the keys are painted from the giant's own approved painting; no key of the regular is enlarged, and no look is taken again (the lead's mail of Dec 4, 2026, 7:23 AM MT: \"nothing is made again for its own sake\").")
    else:
        # a card with its own words that the giant is to be drawn (`toDraw`, lands 4 and 5) is quoted by them
        own = (f"`{plan['toDraw']['file']}` l.{plan['toDraw']['line']}, \"{plan['toDraw']['quote']}\"" if plan.get('toDraw')
               else "this card's \"to be drawn independently at boss size, not upscaled\"")
        a(f"- PICK (`game-plan/ENEMIES-bosses.md` l.623, \"each giant is a separate painting\"; {own}): the look is painted anew from {"the plan's working painting of the giant" if work else "the parent"}, and the keys from the look; no key of the regular is enlarged.")
    a(f"- PICK ({cite(plan['size'])}): {"the approved painting's" if plan['drawn'] else "the look's"} own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.")
    a(f"- PICK ({cite(plan['apart'])}): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback). The parts the card names as painted apart are NOT prepared as layers, and none is made before the lead's word (no take without it).")
    for t in sheets:
        if t.get('pick'):
            a(f"- PICK (`{t['file']}`; " + '; '.join(cite(c) for c in t['card']) + f"): {t['pick']}")
    a("")
    a("## NOT DONE\n")
    if plan.get('built'):
        b = plan['built']
        missing = sorted(set(part_key(k) for k in plan['keys']) - set(b['keyNames']))
        a(("- Keys not yet cut: " + ', '.join(missing) + "." if missing else "- No key is missing: every key of the plan is cut.") + " Brandon has seen none of these keys: WORKING PICTURES. The part is in no pack until the sheets' owner (Q1) packs it; `public/assets/` is not the painter's to commit.")
    else:
      a(("- Every take" if not made else f"- The {len(takes) - len({m['piece'] for m in made})} sheets not yet taken") + "; the keys; `part.json`" + ("" if plan['drawn'] else "; the look's approval by Brandon") + ". Nothing of this body is in a pack.")
    a("- The layers the card names as painted apart (above).")
    if not plan['drawn'] and not any(m['piece'] == 'look' for m in made):
        a("- UNKNOWN until the look exists: its size on its sheet, so the scale of the keys.")
    a("")
    a("## The prompts, whole\n")
    for t in takes:
        a(f"### `{t['file']}.png`\n")
        a(prompts[t['file']] + "\n")
    for g in plan.get('again', []):
        a(f"### `{g['file']}.png`\n")
        a(f"The prompt of `t1_{g['file'].split('_', 1)[1]}.png` above, whole, and after it this last paragraph (whole in `original/prompts.json`):\n")
        a(g['adds'] + "\n")
    return '\n'.join(out)


def P(piece, what, card, *blocks, **more):
    """One sheet: its piece, what it holds, the card's lines it stands on, its blocks of keys."""
    return {'piece': piece, 'what': what, 'card': card, 'blocks': list(blocks), **more}


def B(say, *keys):
    """A block of keys under one sentence that says what they are together; a key is (name, what it shows)."""
    return {'say': say, 'keys': [{'name': n, 'shows': s} for n, s in keys]}
