#!/usr/bin/env python3
"""ROW O2569: THE RUNNER'S KNIFE HELD AT ITS LINE'S END, BEFORE AND AFTER, ON ONE SHEET (the lead's fx200a of Dec 13, 2026:
"Row O2569 does not close before the cast is out and the sheet is read. ... The sheet is made on the first cut that holds
both heads; floor reader 2 reads it first; a cut of it comes to me then and I open it at true size."; a working look under
fx195a and the guard of fx20; NO TAKE: the kept piece fx-knife/knife).

It reads three sets of stills of the game's own page, made by src/world/effects/dev/still.mjs on ONE ride of the page's own rider
(--level 1.6, the computer's window, `--bare --keepshots --keys ...`: nothing is laid by the page; the Fox throws by the rules,
the scene lists each knife as an item of the kind `shot` with the words `by` and `lineEnd`, and the game's own painter lays it):
  after    the tree as it stands (src/world/effects/shots.ts, thrownShot: the piece drawn back so that its foremost place
           stands on the end of its line: the PICK of row O2569);
  before   A LOCAL TRIAL, NEVER COMMITTED: the same file with ONE line turned, `const back = 0;`, which is the undo the PICK
           itself names. It is NOT the tree of before the cure (that one read the word through a narrow cast and does not
           fit the joined tree): the pages say so in words;
  none     A LOCAL TRIAL, NEVER COMMITTED: the same file with the shot's painter laying nothing: the twin a missile's own
           paint is read against. (The lane is the marks' paint and stays in all three. The page's switch --noshots is NOT
           that twin: it takes the lane too; assets-src/fx-knife/lane_sheet.py.)
Each set lies under out/work/knife-o2569/share1/<set>/: keys-wide-bare.json and the stills it names, by their file names.

THE SHARE OF THE TICK. The scene lays a missile between the place it was and the place it is by the share of the tick a
picture is drawn at (src/scenes/level/model.ts, hazard: read, not mine). The tool's stills of `--keys` were drawn at the
share 0, a tick's START, where a knife lies a whole step short of its line's end: the first three sets (out/work/knife-o2569/
<set>/, Dec 14, 2026) showed `after` and `before` EQUAL BYTE FOR BYTE on all four ticks. These sets are drawn at the share
the tool's word `--keysshare` names, written into every still's record as `share`; the script reads it there, holds it equal
over all the stills, and says it on the pages. THE PROOF OF THE SHARE 0 is read again here from the sums of those first
sets (after.md5, before.md5, none.md5 beside their folders; the folder `before` is gone, its sums kept): `after` and
`before` one list of sums; `none` another on every tick a missile is listed and the same on the control. Where that does not
hold the script stops and writes nothing.
FOR HOW MUCH OF ITS LAST TICK THE HOLD IS SEEN (STATED, reckoned; not measured on a still): on the tick of the hold the
followed knife goes `step` from the place it was to the place it is (the record's wasPx and groundPx); the hold begins where
what is left to the line's end falls under `lead`, so it is seen over (lead less left) of that step, as a share of the tick.
It writes ONLY under out/work/knife-o2569/sheet2/ (a folder of the clone's ignored out/; the folder `sheet` beside it holds the
two pages of a first run that stopped at the third file, Dec 14, 2026, 5:46 AM MT: the cut's name was longer than the disk
takes; they are no sheet): two pages as JPEG of quality 92 (assets-src/fx-rings/sheet_file.py), each with the whole head on
its face; A CUT of the enlarged page as PNG at the page's own pixels (the band of the tick on which the knife is held back the
farthest, for the lead); and line-end.measures.json. A page or the cut over 3,000,000 B is not parted: the script stops and
writes nothing. ALL OR NOTHING: every byte of the four files is made, and every name held to NAME_MOST bytes (the disk's line
for one name), BEFORE the folder is made and the first file opened.

PROVED BEFORE THE SHEET IS WRITTEN (the lead's rule for a sheet that sets two states side by side); where a clause does not
hold the script stops and writes nothing:
  1. every still is the file the tool wrote (its sha256 in the set's own record) and of the window the head names;
  2. the three sets are ONE RIDE: tick for tick the knight, the bodies and the missiles as the scene lists them are equal;
  3. THE CONTROL: on one tick at least NO missile is listed, and on every such tick the three stills are EQUAL PIXEL FOR PIXEL;
  4. on every tick a missile is listed `after` is NOT `none` and `before` is NOT `none`;
  5. `before` is NOT `after` on one tick at least. A tick on which the two are ONE PICTURE is said so on its cell. Where every
     listed knife of a tick is settled in its flight and the reckoning below gives NO hold for any of them, the two must be
     ONE PICTURE; where it gives a hold for one of them they must differ.
THE RECKONING (STATED: the painter's own sum, read from shots.ts, heldBack; the places are the scene's list, the lengths the
data's and the pack's by name): `left`, from the knife's ground place to its line's end along its way; `lead`, from the
piece's drawn middle to its foremost place (the greater of half the laid length and the frame's length before its anchor).
A hold is due where 0 <= left < lead, and is lead less left. Not reckoned: a knife whose flight is not yet settled
(flown under `shot_settle_L`), one that carries no `lineEnd`, and one whose sum stands within EDGE px of where the hold
begins (the places here are the picture's px, the painter's sum is in L: on that edge the two may fall to either side).

MEASURED, a tick, a knife and a set, ON THE DRAWN STILLS (the change against `none` of the same tick, the greatest of the three
colours a pixel; a pixel is the missile's paint where it stands SEEN or more of 255 off its twin), in a band about the knife's
own lifted line (the piece's breadth, the two lines and ROOM px each side; from the piece's reach behind its ground place to
its reach ahead of it):
  farthestPaintBeyondTheLinesEndPx   the farthest paint along the knife's way, against the line's end as the scene tells it
                                     (`lineEndPx`), lifted by the data's flight height: above 0 it lies BEYOND the end;
  theTwoLinesPx                      the two lines about the figure, by whole pixels as the painter counts them (the data's):
                                     they lie about the piece and so beyond its foremost place by as much (STATED);
  farthestPaintAheadOfTheGroundPlacePx   the same paint against the lifted ground place the scene lists.
A knife is counted and NOT measured where the shadow's own disk (on the ground place, the data's shares) reaches into that
band (a steep way down the picture), where another knife's middle stands within a figure's length, or where the band runs
past the window.
No number of the game is typed here: the height, the settle, the lines, the length's cap and the shadow's shares are the
data's by name (src/data/settings.json), the frame the pack's (public/assets/common/pack.json).

ANOTHER WINDOW (`--window <its word>`, Dec 14, 2026; left out, the computer's, and the sheet of that window is made as it was).
The word is one of `windows` in config/showcase.json; the window's size and name are read there by that word. The three sets
then lie under out/work/knife-o2569/<the word>/<set>/ with the record keys-<the word>-bare.json, and the sheet is written
under out/work/knife-o2569/sheet-<the word>/ (a first making, run with no faults said, under sheet-<the word>-first/: the
sheet that says a fresh eye's faults is written beside it, never over it). What turns on such a window, each said on the pages:
  - NO SETS OF THE SHARE 0 were made there: that proof is the computer's sheet's alone and is not read again;
  - a cell about the line's end that would run past the window is MOVED whole to stand inside it, by as many px as the row
    says (on the computer's window no cell ran past it; one that did was a stop);
  - THE LIMIT OF THE RIDE: where its word --caprow is left out the stills tool starts its ride on the computer's cap row in every
    window (src/world/effects/dev/still.mjs; each set's record says the row in `rideAs`). The pages say so where all three
    records do: it is that window's VIEW of a ride held to the computer's cap row, and what the window's own cap row would
    turn in the ride is UNKNOWN.
  - THE WINDOW'S OWN ROW (Dec 14, 2026): where its word --caprow is `window` the stills tool starts its ride on the row the
    window rule gives that window and writes so into the record's `rideAs`. Where all three records say it, the pages say THE
    ROW OF THE RIDE ON THIS WINDOW in the place of the limit, with the words of AFTER's record, and the files' names say
    `on its own cap row` (a sheet made is not written over, here or where its pages are copied to); the pages' first line
    and the sheet's own record say it too. The two functions that decide it, `rows_read` and `row_said`, open no still:
    `row_said_check.py` beside this file runs them on stand-in records and stops where they answer otherwise.
  - OWN-ROW SETS HAVE A WORD AND FOLDERS OF THEIR OWN (`--caprow window` after the window's word, Dec 14, 2026; the lead's
    fx209a (2)), so that an own-row sheet stands beside the other. The word is the stills tool's own and `window` its one
    value here. With it the three sets are read under out/work/knife-o2569/<the word>-ownrow/<set>/ (the record's name as
    before) and the sheet is written under out/work/knife-o2569/sheet-<the word>-ownrow/ (a first making under that and
    -first). A FOLDER HOLDS ONE KIND OF SETS: the script stops where the three records and the word do not agree, so
    own-row sets are read with the word alone and the others without it. The old folders and their sheets stay where they
    stand. The two functions that decide it, `own_word` and `own_places`, open nothing: `own_sets_check.py` beside this
    file runs them on stand-in words. NOT DONE (RECIPE.md): no three sets of a window's own row exist, and no such sheet.

Run from the repository's root:
  python3 -B assets-src/fx-knife/line_end_sheet.py [--window <its word> [--caprow window]] <the full sha of the tree> <the id of the knife the sheet follows> ["what a fresh eye would fault"]
(the tree is STATED by the one who runs it: the script reads no git; the sha is written on the pages and in the measures.
The knife's id is the search's, `--shotscan`: of the Fox's knives the one that stands whole in the window, the nearest to level.
By the rules every knife's line ends at the first wall, the ring's or the map's (`toFirstWall`, src/sim/boss/role.ts); which wall, the script does not read.)
"""
import hashlib, io, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import MOST, parts_of  # noqa: E402

FIRST = os.path.join(ROOT, 'out', 'work', 'knife-o2569')   # the first three sets, of the share 0: their sums alone are read here
WORK = os.path.join(FIRST, 'share1')                        # the three sets this sheet is made of
OUT = os.path.join(FIRST, 'sheet2')
NAME_MOST = 255  # bytes: the most a file's name may hold on this disk (the first run stopped on a name of 260)
WINDOW = (1920, 1080)   # the computer's window, one of the four the brief names; held against every still the sheet opens
SETS = ('before', 'after', 'none')
RECORD = 'keys-wide-bare.json'
OWN_ROW = 'by the window rule (dev.ts, capRowOf)'   # what the stills tool writes into a record's rideAs where its word --caprow is `window` (src/world/effects/dev/still.mjs)
# PICK (row O2569, Dec 14, 2026; the lead's fx209a (2) gives own-row sets a folder of their own and names none; the plan and the kit say nothing of a working sheet's folders): the tail `-ownrow` on the window's two folders, so that they stand beside the others under one name's opening. Undo: another tail here; nothing else names it. The tool that gathers the marks reads no python: this one is gathered from the head of tests/world/effects/line-end-sheet-own-sets.test.ts.
OWN_SETS = '-ownrow'   # the tail of the two folders of sets ridden on a window's own cap row: the sets' and their sheet's
FOX = 'enemy_la1_fox_plunder_rider'
FRAME = 'fx-knife/knife'
SEEN = 9         # of 255: a pixel is the missile's paint where a colour of it stands this far from its twin's (assets-src/fx-knife/lane_sheet.py)
ROOM = 3         # px beyond the figure and its lines a pixel may lie and still be read as that knife's (lane_sheet.py)
EDGE = 0.01      # px: the reckoning's own room (see THE RECKONING): a ground place that stands on its line's end to this much is on it
CUT_L = 1.3      # L: a cell of the first page holds this much about the lifted end of the line each way
HEAD_L = 0.75    # L: a cell of the second page holds this much about it each way (the whole piece, held or not, stands inside it)
TIMES = 4        # the cells of the second page are drawn this many times the window's size, not smoothed
BG, INK, DIM = (18, 18, 20), (236, 236, 236), (170, 170, 170)
MARK = (255, 255, 255)
GAP = 10
STANDING = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
            'No sheet already made is made again for the line and nothing already sent is rewritten.')
FINDER = ('The finder\'s figure (work/OWED.md l.3296: Knife Flick, level 6 of Land 1, step 14433, the knife 14 px beyond its mark\'s end) is STATED, his, '
          'of another ride and another data set; it is not claimed again here.')


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def wrapped(words, fnt, width):
    """The words broken at their spaces into lines no broader than `width` px in the font."""
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines, line = [], ''
    for word in words.split(' '):
        trial = (line + ' ' + word).strip()
        if line and probe.textlength(trial, font=fnt) > width:
            lines.append(line)
            line = word
        else:
            line = trial
    return lines + [line]


def setting(name):
    s = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    assert name in s, (name, 'src/data/settings.json holds no such name: no sheet')
    v = s[name]
    return v['value'] if isinstance(v, dict) and 'value' in v else v


def record(name):
    d = json.load(open(os.path.join(WORK, name, RECORD)))
    return d, sorted(d['stills'], key=lambda s: s['tick'])


def still(name, s):
    """The still of a set's record, held to the sum the tool wrote beside it and to the window."""
    path = os.path.join(WORK, name, os.path.basename(s['file']))
    data = open(path, 'rb').read()
    assert hashlib.sha256(data).hexdigest() == s['sha256'], (name, s['tick'], 'a still is not the file the tool wrote: no sheet')
    im = Image.open(io.BytesIO(data)).convert('RGB')
    assert im.size == WINDOW and (s['width'], s['height']) == WINDOW, (name, s['tick'], im.size, 'a still is not of the window the head names: no sheet')
    return im, hashlib.md5(data).hexdigest()


def sums_of(name):
    """The sums of a first set (the share 0), as its .md5 beside the folder holds them: the file's name to its md5."""
    out = {}
    for line in open(os.path.join(FIRST, name + '.md5')).read().splitlines():
        md5, file = line.split(None, 1)
        assert len(md5) == 32 and file not in out, (name, line, 'a line of a sums file is not a sum and a name: no sheet')
        out[file.strip()] = md5
    return out


def change(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)


def png_bytes(im):
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=True)
    return b.getvalue()


def rows_read(word, recs):
    """What the three sets' records say of the cap row their ride went on, as two answers: (every record says the computer's row, every record says the window's own row by the rule). Both are no on the computer's window."""
    # the limit of the ride on another window: said on the pages where every record says the cap row is the computer's
    limit = word != 'wide' and all('cap row computer' in (recs[name][0].get('rideAs') or '') for name in SETS)
    # the window's own row: said on the pages where every record says the ride went on the row the window rule gives
    own = word != 'wide' and all(OWN_ROW in (recs[name][0].get('rideAs') or '') for name in SETS)
    return limit, own


def row_said(where, limit, own, ride_as):
    """What the pages say of the cap row of the ride: the window's own row where every record says it; else the limit, where every record says the computer's row; else nothing."""
    # PICK (row O2569, Dec 14, 2026; the plan and the kit say nothing of the words of a working sheet): the own row is asked FIRST, so that where a record says both, a window whose own row by the rule is the computer's, the pages say the window's own row: the ride went on the row that window's player gets. Undo: ask the limit first.
    if own:
        return [f'THE ROW OF THE RIDE ON THIS WINDOW: these three sets were ridden on this window\'s OWN cap row, the row the window rule gives it (the record of each says so in its rideAs; the stills tool, src/world/effects/dev/still.mjs, starts on that row where its word --caprow is `window`). '
                f'The record of AFTER reads: {ride_as}. So this is {where}\'s ride on its OWN row. A tick named on a sheet of another row is not held to be the same moment here: each row wants its own search.']
    if limit:
        return [f'THE LIMIT OF THE RIDE ON THIS WINDOW: these three sets were ridden on the computer\'s cap row (the record of each says so in its rideAs; the stills tool, src/world/effects/dev/still.mjs, starts on that row where its word --caprow is left out). '
                f'So this is {where}\'s VIEW of a ride held to the computer\'s cap row. What this window\'s own cap row would turn in the ride is UNKNOWN.']
    return []


def own_word(word, args):
    """Whether the words after the window's open with the word of own-row sets, `--caprow window`, and the words left after it: (yes or no, the rest). It opens nothing; it stops on the computer's window and on any other value."""
    # PICK (row O2569, Dec 14, 2026; the lead's fx209a (2) gives own-row sets a word and names none): the word is the stills tool's own, --caprow, and its one value here `window` (src/world/effects/dev/still.mjs writes OWN_ROW into a record for that value alone), so that one word names the row from the ride to the sheet. Undo: another word here and in the head. The tool that gathers the marks reads no python: this one is gathered from the head of tests/world/effects/line-end-sheet-own-sets.test.ts.
    if args[:1] != ['--caprow']:
        return False, args
    assert word != 'wide', ('the computer\'s window has one cap row, its own: --caprow wants --window <its word> before it: no sheet')
    assert args[1:2] == ['window'], (args[1:2], 'after --caprow this script takes the one value `window`; sets of the computer\'s cap row are read with the word left out: no sheet')
    return True, args[2:]


def own_places(work, out):
    """Where the sets ridden on a window's own cap row lie and where their sheet is written: the window's two folders, each with the tail OWN_SETS, beside the others. It opens nothing."""
    return work + OWN_SETS, out + OWN_SETS


def main():
    global WORK, OUT, WINDOW, RECORD
    args = sys.argv[1:]
    # the window: left out, the computer's, as the sheet was first made
    word, where = 'wide', 'the computer'
    if args[:1] == ['--window']:
        assert len(args) >= 2, 'after --window its word is wanted, one of `windows` in config/showcase.json'
        word, args = args[1], args[2:]
    if word != 'wide':
        wins = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
        assert word in wins, (word, sorted(wins), 'config/showcase.json names no such window: no sheet')
        WINDOW = (wins[word]['width'], wins[word]['height'])
        where = 'the ' + wins[word]['name']
        WORK, OUT, RECORD = os.path.join(FIRST, word), os.path.join(FIRST, 'sheet-' + word), f'keys-{word}-bare.json'
    # own-row sets: their word after the window's; with it the sets and their sheet lie in folders of their own
    own_sets, args = own_word(word, args)
    if own_sets:
        WORK, OUT = own_places(WORK, OUT)
    assert len(args) in (2, 3), 'wanted: the full sha of the tree, the id of the knife the sheet follows, and (if looked at) what a fresh eye would fault'
    tree, follow = args[0], int(args[1])
    faults = args[2] if len(args) == 3 else 'NOT YET LOOKED AT: a first making into the clone\'s ignored folder.'
    if word != 'wide' and len(args) == 2:
        OUT += '-first'   # a first making stands apart: the sheet that says the faults is written beside it, never over it
    assert len(tree) == 40 and all(c in '0123456789abcdef' for c in tree), 'a full sha is wanted'
    # the data's and the pack's, by name
    lift_l, settle_l = setting('shot_flight_height_L'), setting('shot_settle_L')
    dark_l, bright_l = setting('shot_rim_dark_L'), setting('shot_rim_bright_L')
    shadow_w, shadow_h, feather_l = setting('shot_shadow_w_share'), setting('shot_shadow_h_share'), setting('shot_shadow_feather_L')
    fr = json.load(open(os.path.join(ROOT, 'public', 'assets', 'common', 'pack.json')))['frames'][FRAME]
    len_l = min(fr['wL'], setting('shot_body_max_len_L'))
    lead_l = max(len_l / 2, fr['wL'] * (1 - fr.get('ax', 0.5)))

    recs = {name: record(name) for name in SETS}
    ticks = [s['tick'] for s in recs['after'][1]]
    assert all([s['tick'] for s in recs[name][1]] == ticks for name in SETS) and len(set(ticks)) == len(ticks), 'the three sets are not the same ticks: no sheet'
    assert len({recs[name][0]['seed'] for name in SETS}) == 1, 'the three sets are not of one seed: no sheet'
    seed = recs['after'][0]['seed']
    # the share of the tick every still is drawn at, as the tool wrote it into the records
    shares = {s.get('share') for name in SETS for s in recs[name][1]}
    assert len(shares) == 1 and None not in shares, (shares, 'the stills do not all say one share of their tick: no sheet')
    share = shares.pop()
    assert 0 < share <= 1, (share, 'the sets of this sheet are drawn after a tick\'s start: no sheet')
    assert all(s.get('window') == word for name in SETS for s in recs[name][1]), (word, 'a still\'s record names another window: no sheet')
    # the cap row of the ride, as every record says it: the limit on another window, or that window's own row
    limit, own = rows_read(word, recs)
    # PICK (row O2569, Dec 14, 2026; the lead's fx209a (2): an own-row sheet stands beside the other; of a folder that holds both kinds it says nothing): A FOLDER HOLDS ONE KIND OF SETS. Sets whose every record says the window's own row are read with --caprow window alone, the others without it; so an own-row sheet is written under the own-row folder and nowhere else. Undo: this line out; own-row sets lying in the window's old folder are then sheeted there, as under e76c122e414424d82769f3aea08156a4cbc3015b. The tool that gathers the marks reads no python: this one is gathered from the head of tests/world/effects/line-end-sheet-own-sets.test.ts.
    assert own == own_sets, (WORK, own, own_sets, 'the records of these three sets and the word --caprow do not agree: sets ridden on a window\'s own cap row lie under <its word>' + OWN_SETS + ' and are read with --caprow window, the others without it: no sheet')
    # PICK (row O2569, Dec 14, 2026; the plan and the kit say nothing of the names of a working sheet's files; it rests on this script's own line at its foot, that a sheet made is not written over): the files' names say the own row, since the pages are copied out by their names and an own-row sheet of the same window and page size would else bear the names of the other. Undo: own_tail out of here and out of the stem.
    own_tail = ' on its own cap row' if own else ''
    # THE PROOF OF THE SHARE 0, from the sums of the first three sets: the computer's window alone has them
    if word == 'wide':
        first_sums = {name: sums_of(name) for name in SETS}
        assert first_sums['after'] == first_sums['before'], 'at the share 0 `after` and `before` are not one list of sums: the head says they are: no sheet'
        assert set(first_sums['none']) == set(first_sums['after']), 'the first sets do not hold the same names: no sheet'
        first_stills = sorted(f for f in first_sums['after'] if f.endswith('.png'))
        first_same = [f for f in first_stills if first_sums['none'][f] == first_sums['after'][f]]
        assert len(first_stills) == len(ticks) and len(first_same) == 1, (first_stills, first_same, 'at the share 0 `none` is not another picture on every tick but the one control: no sheet')
    w, h = WINDOW
    ys, xs = np.mgrid[0:h, 0:w]
    measures = {'madeBy': 'assets-src/fx-knife/line_end_sheet.py; never typed by hand', 'row': 'O2569', 'seed': seed, 'window': list(WINDOW),
                'the tree, STATED by the one who ran it': tree, 'theKnifeFollowed': follow, 'theShareOfTheTickTheStillsAreDrawnAt': share,
                **({'atTheShare0, the first three sets by their sums': {'afterAndBeforeOneListOfSums': True, 'stills': len(first_stills), 'noneTheSameAsAfterOn': first_same,
                                                                     'md5OfAfterMd5': hashlib.md5(open(os.path.join(FIRST, 'after.md5'), 'rb').read()).hexdigest(),
                                                                     'md5OfBeforeMd5': hashlib.md5(open(os.path.join(FIRST, 'before.md5'), 'rb').read()).hexdigest(),
                                                                     'md5OfNoneMd5': hashlib.md5(open(os.path.join(FIRST, 'none.md5'), 'rb').read()).hexdigest()}}
                   if word == 'wide' else
                   {'theWindowsWord': word, 'atTheShare0': 'NO SETS OF THE SHARE 0 WERE MADE ON THIS WINDOW: that proof is the sheet of the computer\'s window alone',
                    'everyRecordSaysTheCapRowIsTheComputers': limit, 'everyRecordSaysTheWindowsOwnCapRow': own}),
                'how': {'seen': SEEN, 'roomPx': ROOM, 'cutL': CUT_L, 'headL': HEAD_L, 'times': TIMES},
                'byName': {'shot_flight_height_L': lift_l, 'shot_settle_L': settle_l, 'shot_rim_dark_L': dark_l, 'shot_rim_bright_L': bright_l, 'shot_shadow_w_share': shadow_w,
                           'shot_shadow_h_share': shadow_h, 'shot_shadow_feather_L': feather_l, 'theFrame': {k: fr[k] for k in ('w', 'h', 'wL', 'hL')}, 'theLaidLengthL': len_l, 'theLeadL': lead_l},
                'sets': {name: {} for name in SETS}, 'ticks': []}
    pics, rows_of = {}, {}
    moved = control = 0
    for i, t in enumerate(ticks):
        sa, sb, sn = recs['after'][1][i], recs['before'][1][i], recs['none'][1][i]
        # 2. one ride
        assert sa['rider'] == sb['rider'] == sn['rider'] and sa['bodies'] == sb['bodies'] == sn['bodies'] and sa['shots'] == sb['shots'] == sn['shots'], (t, 'the three stills are not one moment of one ride: no sheet')
        got = {}
        for name, s in (('before', sb), ('after', sa), ('none', sn)):
            got[name], measures['sets'][name][str(t)] = still(name, s)
        pics[t] = got
        per = sa['rider']['pxPerL']
        lift = lift_l * per
        dark = max(2, round(dark_l * per))                       # the two lines by whole pixels, as the painter counts them (shots.ts, lineWidths)
        lines = dark + max(max(1, round(bright_l * per)), dark)
        long_px, wide_px, lead = len_l * per, fr['hL'] * per, lead_l * per
        d = {pair: int((change(got[pair[0]], got[pair[1]]) > 0).sum()) for pair in (('before', 'after'), ('before', 'none'), ('after', 'none'))}
        shots = sa['shots']
        row = {'tick': t, 'missilesListed': len(shots), **{f'{a} against {c}, px that differ': n for (a, c), n in d.items()}, 'pxPerL': per, 'theTwoLinesPx': lines, 'knives': []}
        # 3. and 4.
        if not shots:
            assert d[('before', 'after')] == 0 and d[('before', 'none')] == 0 and d[('after', 'none')] == 0, (t, d, 'no missile is listed and the three stills are not one picture: no sheet')
            control += 1
        else:
            assert d[('before', 'none')] > 0 and d[('after', 'none')] > 0, (t, d, 'a missile is listed and a still with it is the still without it: no sheet')
        places = [(s['groundPx'][0], s['groundPx'][1] - lift) for s in shots]
        seen = {name: change(got[name], got['none']) >= SEEN for name in ('before', 'after')}
        due = reckoned = 0
        for j, sh in enumerate(shots):
            assert sh['by'] == FOX, (t, sh['id'], sh['by'], 'a missile that is not the Fox\'s is listed: the Fox\'s knives alone are wanted: no sheet')
            cos, sin = math.cos(sh['angle']), math.sin(sh['angle'])
            gx, gy = sh['groundPx']
            k = {'id': sh['id'], 'wayDeg': round(math.degrees(sh['angle']), 2), 'flownL': sh['flown'], 'groundPx': [round(gx, 2), round(gy, 2)],
                 'wasPx': [round(sh['wasPx'][0], 2), round(sh['wasPx'][1], 2)], 'stepPx': round(math.hypot(gx - sh['wasPx'][0], gy - sh['wasPx'][1]), 2)}
            settled = sh['flown'] is not None and sh['flown'] >= settle_l
            end = sh.get('lineEndPx')
            if end is None:
                k['notReckoned'] = 'the scene tells no end of a line on it'
            elif not settled:
                k['notReckoned'] = 'its flight is not yet settled'
            else:
                left = (end[0] - gx) * cos + (end[1] - gy) * sin
                # a sum that stands within EDGE px of where the hold begins is not held to either answer (the places are the picture's, the painter's sum is in L)
                if abs(left - lead) < EDGE:
                    k['notReckoned'] = 'its sum stands on the edge where the hold begins'
                else:
                    hold = lead - max(left, 0.0) if -EDGE <= left < lead else 0.0
                    k['reckoned, STATED'] = {'leftPx': round(left, 2), 'leadPx': round(lead, 2), 'holdDuePx': round(hold, 2)}
                    # for how much of this tick the hold is seen: the scene lays the knife evenly from wasPx to groundPx, so the hold begins `hold` px before this place
                    step = math.hypot(gx - sh['wasPx'][0], gy - sh['wasPx'][1])
                    if hold > 0 and step > 0 and share == 1:   # reckoned only from the place at the tick's END
                        k['reckoned, STATED']['theHoldIsSeenOverThisShareOfTheTick'] = round(min(hold / step, 1.0), 4)
                    reckoned += 1
                    due += 1 if hold > 0 else 0
            if end is not None:
                k['lineEndPx'] = [round(end[0], 2), round(end[1], 2)]
                cx, cy = places[j]
                reach = lead + lines + ROOM
                dx, dy = xs + 0.5 - cx, ys + 0.5 - cy
                along, across = dx * cos + dy * sin, -dx * sin + dy * cos
                band = (np.abs(along) <= reach) & (np.abs(across) <= wide_px / 2 + lines + ROOM)
                # the shadow's own disk on the ground place, taken at its broadest (its shares of the radius and its feather) and ROOM px wider
                r_px = sh['r'] * per
                shade = ((xs + 0.5 - gx) / (r_px * shadow_w + feather_l * per + ROOM)) ** 2 + ((ys + 0.5 - gy) / (r_px * shadow_h + feather_l * per + ROOM)) ** 2 <= 1
                corners = [(cx + a * reach * cos - b * (wide_px / 2 + lines + ROOM) * sin, cy + a * reach * sin + b * (wide_px / 2 + lines + ROOM) * cos) for a in (-1, 1) for b in (-1, 1)]
                if not all(0 <= x < w and 0 <= y < h for x, y in corners):
                    k['notMeasured'] = 'its band runs past the window'
                elif (band & shade).any():
                    k['notMeasured'] = 'the shadow\'s own disk reaches into its band'
                elif any(m != j and math.hypot(places[m][0] - cx, places[m][1] - cy) < long_px + 2 * lines for m in range(len(places))):
                    k['notMeasured'] = 'another knife\'s middle within a figure\'s length'
                else:
                    ex, ey = end[0], end[1] - lift
                    beyond = (xs + 0.5 - ex) * cos + (ys + 0.5 - ey) * sin
                    for name in ('before', 'after'):
                        paint = band & seen[name]
                        assert paint.any(), (t, sh['id'], name, 'no paint of the missile is drawn at the place the scene lists: no sheet')
                        k[name] = {'pxOfPaintInTheBand': int(paint.sum()), 'farthestPaintBeyondTheLinesEndPx': round(float(beyond[paint].max()) + 0.5, 2),
                                   'farthestPaintAheadOfTheGroundPlacePx': round(float(along[paint].max()) + 0.5, 2)}
                    k['movedBackPx'] = round(k['before']['farthestPaintAheadOfTheGroundPlacePx'] - k['after']['farthestPaintAheadOfTheGroundPlacePx'], 2)
                    if 'reckoned, STATED' in k and k['reckoned, STATED']['holdDuePx'] > 0:
                        assert k['after']['farthestPaintBeyondTheLinesEndPx'] < k['before']['farthestPaintBeyondTheLinesEndPx'], (t, k, 'a hold is due and the drawn piece does not stand farther back after than before: no sheet')
            row['knives'].append(k)
        # 5. where the reckoning speaks for every listed knife
        row['knivesReckoned'], row['holdsDue'] = reckoned, due
        if shots and reckoned == len(shots):
            if due:
                assert d[('before', 'after')] > 0, (t, row, 'a hold is due and `before` is `after`, pixel for pixel: no sheet')
            else:
                assert d[('before', 'after')] == 0, (t, row, 'no hold is due for any listed knife and `before` is not `after`: no sheet')
        moved += 1 if d[('before', 'after')] > 0 else 0
        rows_of[t] = row
        measures['ticks'].append(row)
    assert control > 0, 'no tick of the sets is free of missiles: the control is missing: no sheet'
    assert moved > 0, 'on no tick shown does `before` differ from `after`: the PICK moves no picture here: no sheet'
    # the knife the sheet follows: its line's end (one place over its ticks) and the tick it is held back the farthest
    mine = {t: next((k for k in rows_of[t]['knives'] if k['id'] == follow), None) for t in ticks}
    listed = [t for t in ticks if mine[t] is not None and 'lineEndPx' in mine[t]]
    assert listed, (follow, 'the knife the sheet follows is listed with its line\'s end on no tick: no sheet')
    held = [t for t in listed if 'movedBackPx' in mine[t] and mine[t]['movedBackPx'] > 0]
    assert held, (follow, 'on no tick is the followed knife MEASURED drawn farther back after than before: no sheet')
    most = max(held, key=lambda t: mine[t]['movedBackPx'])
    per = rows_of[most]['pxPerL']
    end_at = {t: (mine[t]['lineEndPx'][0], mine[t]['lineEndPx'][1] - lift_l * rows_of[t]['pxPerL']) for t in listed}
    ground_end = {t: tuple(mine[t]['lineEndPx']) for t in listed}
    nearest = lambda t: min(listed, key=lambda q: abs(q - t))   # noqa: E731

    moved_by = {}   # a cell's tick and half breadth in L to the px it was moved by, across and down

    def box(t, half_l):
        ex, ey = end_at[nearest(t)]
        half = half_l * per
        b = (math.floor(ex - half), math.floor(ey - half), math.ceil(ex + half), math.ceil(ey + half))
        # a cell that would run past the window is moved whole to stand inside it, and its row says by how much; on the computer's
        # window, the sheet first made, one that ran past was a stop and none did: there it stays a stop
        sx, sy = min(0, w - b[2]) - min(0, b[0]), min(0, h - b[3]) - min(0, b[1])
        assert word != 'wide' or (sx, sy) == (0, 0), (t, b, 'a cell about the line\'s end runs past the window: no sheet')
        b = (b[0] + sx, b[1] + sy, b[2] + sx, b[3] + sy)
        moved_by[(t, half_l)] = (sx, sy)
        assert b[0] >= 0 and b[1] >= 0 and b[2] <= w and b[3] <= h, (t, b, 'a cell about the line\'s end runs past the window: no sheet')
        return b

    def moved_words(t, half_l):
        sx, sy = moved_by[(t, half_l)]
        return '' if (sx, sy) == (0, 0) else f'; THE CELL IS MOVED {sx:+d} px across and {sy:+d} px down the window to stand inside it: the end of the line is not at its middle'

    f_small, f_text, f_head = font(15), font(20), font(30)

    def said(t, name):
        k = mine[t]
        if not rows_of[t]['missilesListed']:
            return f'tick {t}: no missile is listed (the control)'
        if name == 'none':
            return f'tick {t}: the shot\'s painter lays nothing'
        if k is None or name not in k:
            return f'tick {t}: ' + ('the followed knife is not listed' if k is None else f'not measured: {k.get("notMeasured", "no end of a line is told")}')
        if name == 'before' and rows_of[t]['before against after, px that differ'] == 0:
            return f'tick {t}: ONE PICTURE WITH AFTER'
        return f"tick {t}: the farthest paint {k[name]['farthestPaintBeyondTheLinesEndPx']:+.2f} px against the line's end"

    def band_of(cells, cw, ch):
        texts = [wrapped(label, f_small, cw) for label, _ in cells]
        top = 4 + 18 * max(len(lines) for lines in texts)
        im = Image.new('RGB', (GAP + len(cells) * (cw + GAP), ch + top + GAP), BG)
        dr = ImageDraw.Draw(im)
        for n, ((_, cell), lines) in enumerate(zip(cells, texts)):
            x = GAP + n * (cw + GAP)
            for j, line in enumerate(lines):
                assert dr.textlength(line, font=f_small) <= cw, (line, 'a line of a cell\'s words is broader than the cell: no sheet')
                dr.text((x, 2 + 18 * j), line, fill=INK, font=f_small)
            if cell is not None:
                im.paste(cell, (x, top))
        return im

    # PAGE 1: what a player sees, the window's own size
    rows1 = []
    for t in ticks:
        b = box(t, CUT_L)
        cells = [(f'{name.upper()}, {said(t, name)}', pics[t][name].crop(b)) for name in SETS]
        rows1.append((f'TICK {t}: BEFORE, AFTER and NONE at the window\'s own size, nothing smoothed; a cut of {b[2] - b[0]}x{b[3] - b[1]} px about the lifted end of the line{moved_words(t, CUT_L)}', band_of(cells, b[2] - b[0], b[3] - b[1])))
    # PAGE 2: enlarged, the listed ticks of the followed knife
    rows2, cut_row = [], None
    for t in listed:
        b = box(t, HEAD_L)
        gw, gh = (b[2] - b[0]) * TIMES, (b[3] - b[1]) * TIMES
        large = lambda name: pics[t][name].crop(b).resize((gw, gh), Image.NEAREST)   # noqa: E731
        marked = large('after')
        dm = ImageDraw.Draw(marked)
        mx, my = (end_at[t][0] - b[0]) * TIMES, (end_at[t][1] - b[1]) * TIMES
        for ux, uy in ((1, 0), (-1, 0), (0, 1), (0, -1)):   # a cross of four arms that leaves the place itself and its next pixels free
            dm.line((mx + ux * 2 * TIMES, my + uy * 2 * TIMES, mx + ux * 5 * TIMES, my + uy * 5 * TIMES), fill=MARK, width=1)
        qx, qy = (ground_end[t][0] - b[0]) * TIMES, (ground_end[t][1] - b[1]) * TIMES
        dm.rectangle((qx - 3 * TIMES, qy - 3 * TIMES, qx + 3 * TIMES, qy + 3 * TIMES), outline=MARK, width=1)
        one = rows_of[t]['before against after, px that differ'] == 0
        k = mine[t]
        words = (f"AFTER, tick {t}, WITH THE SHEET'S MARKS (not the game's): the cross, the end of the line lifted by the flight's height; the square, the end of the line on the ground as the scene tells it. "
                 + (f"The two lines about the figure are {rows_of[t]['theTwoLinesPx']} px by the data" + (f"; the piece is MEASURED drawn {k['movedBackPx']:+.2f} px back against BEFORE." if 'movedBackPx' in k else '.')))
        cells = [(f'BEFORE, {said(t, "before")}' + (' (0 px differ): not drawn beside it' if one else ''), None if one else large('before')),
                 (f'AFTER, {said(t, "after")}', large('after')), (words, marked), (f'NONE, {said(t, "none")}', large('none'))]
        band_im = band_of(cells, gw, gh)
        rows2.append((f'TICK {t}, the end of the line, {TIMES} times the window\'s size, not smoothed: BEFORE, AFTER, AFTER with the sheet\'s marks, NONE ({rows_of[t]["before against after, px that differ"]} px of the window differ between the first two){moved_words(t, HEAD_L)}', band_im))
        if t == most:
            cut_row = len(rows2) - 1
    assert cut_row is not None, 'the tick of the farthest hold has no band: no cut: no sheet'

    reck = lambda k: k.get('reckoned, STATED')   # noqa: E731
    hold_share = (reck(mine[most]) or {}).get('theHoldIsSeenOverThisShareOfTheTick')
    k_most = mine[most]
    short = round(reck(k_most)['holdDuePx'] - k_most['movedBackPx'], 2) if reck(k_most) else None
    figures = ' '.join(
        f"Tick {t}: " + (f"reckoned (STATED) left {reck(mine[t])['leftPx']} px, lead {reck(mine[t])['leadPx']} px, a hold of {reck(mine[t])['holdDuePx']} px due; " if reck(mine[t]) else f"not reckoned ({mine[t].get('notReckoned')}); ")
        + (f"MEASURED, the farthest paint against the lifted end of the line: {mine[t]['before']['farthestPaintBeyondTheLinesEndPx']:+.2f} px BEFORE, {mine[t]['after']['farthestPaintBeyondTheLinesEndPx']:+.2f} px AFTER "
           f"(above 0 is beyond the end; the two lines about the figure are {rows_of[t]['theTwoLinesPx']} px)." if 'after' in mine[t] else f"not measured ({mine[t].get('notMeasured')}).")
        for t in listed)
    body = [f'Stills of the game\'s own page on one ride of the page\'s own rider (not a stored one, not the build), level 6 of Land 1 (the Plunder Fox), {where}\'s window ({WINDOW[0]}x{WINDOW[1]}), seed {seed}. '
            f'No take: the kept piece {FRAME}. Nothing is laid by the page. The tree: {tree} (STATED by the one who ran the script).',
            *row_said(where, limit, own, recs['after'][0].get('rideAs') or ''),
            f'EVERY STILL HERE IS DRAWN AT THE SHARE {share:g} OF ITS TICK' + (' (the END of the tick)' if share == 1 else '') + ': the scene lays a missile between the place it was and the place it is by the share of the tick a picture is drawn at. '
            + (f'AT THE SHARE 0, a tick\'s START, BEFORE and AFTER are ONE PICTURE on all {len(first_stills)} ticks: PROVED by the sums of the three sets made first (Dec 14, 2026: the lists of AFTER and BEFORE equal, sum for sum; NONE another picture on the '
            f'{len(first_stills) - len(first_same)} knife ticks and the same on the control). There the knife lies a whole step short of its line\'s end. ' if word == 'wide' else
               'AT THE SHARE 0, a tick\'s START, NO SETS WERE MADE ON THIS WINDOW: that BEFORE and AFTER are ONE PICTURE there is PROVED on the computer\'s window alone (the sheet of that window) and is not proved here. ')
            + (f'SO THE HOLD IS SEEN ONLY LATE IN THE KNIFE\'S LAST TICK: reckoned (STATED, not measured on a still) over {100 * hold_share:.1f} percent of tick {most}, its end: a player meets it only in a picture the game draws in that part of that one tick. How many pictures the game draws a tick is not read here.'
               if hold_share is not None else 'For how much of the tick the hold is seen is not reckoned for the followed knife.'),
            'WHAT IT IS: the Fox flicks its knives down their printed lines. Near the end of its line the knife\'s point was drawn past the line\'s end. AFTER, the piece is drawn back along its way, whole, '
            'so that its foremost place stands on the end of its line and no farther; its shadow stays on the ground place (a PICK of row O2569 in src/world/effects/shots.ts, thrownShot; a working look).',
            'BEFORE IS THE UNDO OF THAT PICK ON TODAY\'S FILE (one line turned in a local trial, never committed: `back` is 0). It is NOT the tree of before the cure, which does not fit the joined tree. '
            'NONE is a local trial, never committed, whose shot\'s painter lays nothing: the twin the missile\'s own paint is read against; the lane (the marks\' paint) stays in all three.',
            f'The knife followed is the scene\'s item {follow}; ticks shown: {", ".join(str(t) for t in ticks)}; it is listed with its line\'s end on {", ".join(str(t) for t in listed)}. '
            f'PROVED on the stills before this page was written: the three sets are one ride (the knight, the bodies and the missiles as the scene lists them equal, tick for tick); on the {control} tick(s) no missile is listed the three stills are '
            f'EQUAL PIXEL FOR PIXEL; on every tick one is listed AFTER is not NONE and BEFORE is not NONE; BEFORE is not AFTER on {moved} tick(s).',
            'MEASURED on the drawn stills against NONE, the followed knife: ' + figures,
            'The reckoning is STATED (the painter\'s own sum read from the file; the places the scene\'s list). The MEASURED figures read ALL the missile\'s paint in a band about the knife\'s lifted line: the piece AND the two lines about its figure, '
            'which lie beyond the piece\'s foremost place by their own breadth. '
            + (f'On tick {most} the piece is MEASURED drawn {k_most["movedBackPx"]:+.2f} px back against BEFORE where the reckoning gives a hold of {reck(k_most)["holdDuePx"]} px: {short:+.2f} px between the two. '
               'WHY IS NOT PROVED (my reading: the measure counts only paint that stands SEEN off its twin, and the knife\'s dark line over a dark ground is not counted). ' if short is not None else '')
            + FINDER,
            'NOT SHOWN: any window but this one; any other flick or knife; a line that ends at a wall other than the one that ends the followed knife\'s line (STATED by the rules, not read by this script: every knife\'s line ends at the first wall, the ring\'s or the map\'s, by toFirstWall of src/sim/boss/role.ts); any share of the tick but the one named; a knife that flies steeply down the picture (its shadow lies in its way and it is not measured); how it reads at speed (this is no film).',
            'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + faults] + list(STANDING)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    made, cut = [], None
    for i, (what, rows) in enumerate((('WHAT A PLAYER SEES: the window\'s own size', rows1), (f'THE END OF THE LINE, {TIMES} times the window\'s size', rows2))):
        width = max(max(band_im.width for _, band_im in rows) + GAP, 1500)
        first = f'Dusk Knight: the Runner\'s knife held at its line\'s end, before and after (row O2569){"" if word == "wide" else ", " + where + own_tail}. Page {i + 1} of 2: {what}. A WORKING LOOK; nothing is called finished.'
        head_lines = wrapped(first, f_head, width - 2 * GAP)
        body_lines = [line for para in body for line in wrapped(para, f_text, width - 2 * GAP)]
        title_lines = [wrapped(title, f_text, width - 2 * GAP) for title, _ in rows]
        height = GAP + 40 * len(head_lines) + 26 * len(body_lines) + GAP + sum(8 + 26 * len(tl) + band_im.height for tl, (_, band_im) in zip(title_lines, rows)) + GAP
        page = Image.new('RGB', (width, height), BG)
        dr = ImageDraw.Draw(page)
        y = GAP
        for line in head_lines:
            dr.text((GAP, y), line, fill=INK, font=f_head)
            y += 40
        for line in body_lines:
            dr.text((GAP, y), line, fill=DIM, font=f_text)
            y += 26
        y += GAP
        for n, (tl, (_, band_im)) in enumerate(zip(title_lines, rows)):
            top = y
            for line in tl:
                assert probe.textlength(line, font=f_text) <= width - 2 * GAP, (i + 1, line, 'a row\'s words are broader than the page: no sheet')
                dr.text((GAP, y + 4), line, fill=INK, font=f_text)
                y += 26
            y += 8
            page.paste(band_im, (0, y))
            y += band_im.height
            if i == 1 and n == cut_row:   # the cut for the lead: that band and its words, at the page's own pixels
                cut = (page, (0, top, max(band_im.width + GAP, 1), y))
        parts = parts_of(page)
        assert len(parts) == 1 and len(parts[0][0]) <= MOST, (i + 1, len(parts), 'a page is over the line: it is not parted, for a part would stand without the head: no sheet')
        made.append(parts[0])
    assert cut is not None, 'no cut: no sheet'
    cut_im = cut[0].crop(cut[1])
    cut_data = png_bytes(cut_im)
    assert len(cut_data) <= MOST, (len(cut_data), 'the cut is over the line: no sheet')
    # ALL OR NOTHING: every name and every byte is made here; nothing is written before the last of them stands
    stem = f'Dusk Knight - The Runners knife held at its lines end before and after at the end of each tick {where}{own_tail} a working look'
    names, files = [], []
    for i, (data, pw, ph) in enumerate(made):
        name = f'{stem} page {i + 1} of {len(made)} - {pw}x{ph}.jpg'
        files.append((name, data))
        names.append({'file': name, 'bytes': len(data), 'px': [pw, ph], 'md5': hashlib.md5(data).hexdigest()})
    cut_name = f'{stem} a cut of page 2 the band of tick {most} - {cut_im.width}x{cut_im.height}.png'
    files.append((cut_name, cut_data))
    measures['theCut'] = {'file': cut_name, 'bytes': len(cut_data), 'px': [cut_im.width, cut_im.height], 'md5': hashlib.md5(cut_data).hexdigest(), 'ofPage': 2, 'boxOfThePagePx': list(cut[1]), 'tick': most}
    measures['sheet'] = names
    measures['theControlTicks'], measures['ticksBeforeIsNotAfter'], measures['theTickOfTheFarthestHold'] = control, moved, most
    measures['theHoldIsSeenOverThisShareOfThatTick, STATED'] = hold_share
    measures['faults'] = faults
    files.append(('line-end.measures.json', (json.dumps(measures, indent=1) + '\n').encode()))
    assert len({name for name, _ in files}) == len(files) == 4, ([name for name, _ in files], 'four files of four names are wanted: no sheet')
    for name, data in files:
        assert len(os.fsencode(name)) <= NAME_MOST and os.sep not in name, (len(os.fsencode(name)), name, 'a name is longer than the disk takes: no sheet')
        assert isinstance(data, bytes) and 0 < len(data) <= MOST, (name, len(data), 'a file is empty or over the line: no sheet')
    assert not os.path.exists(OUT), (OUT, 'stands already: a sheet made is not written over: no sheet')
    os.makedirs(OUT)
    for name, data in files:
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(data)
    for n in names:
        print(json.dumps(n))
    print('the cut', json.dumps(measures['theCut']))
    for row in measures['ticks']:
        print(json.dumps(row))


if __name__ == '__main__':
    main()
