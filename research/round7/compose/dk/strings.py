"""dk.strings: every word a screen shows comes from the plan.

Source: game-plan/GAME-PLAN-text.md (words by key) and game-plan/GAME-PLAN-catalogue.md (names by id) in the
repo. Repo root: environment variable DK_REPO; if it is not set, the first folder above this file that holds
game-plan/GAME-PLAN-text.md, else /home/user/workspace/tdr_r6. Read only.

The interface (names fixed Nov 30, 2026):

    from dk import strings
    strings.get(key)            -> {'key', 'text', 'room': (width_pt, size_pt, lines) or None, 'status', 'fills',
                                    'line', 'section', 'kind'}; raises strings.UnknownKey (a KeyError) naming the key
                                   kind is 'text', or 'rank_card' for the 72 rank card bodies (section 12): there
                                   'text' is the stat lines at the start values joined by a line end, 'lines' is
                                   the list of them, 'parts' is [(stat key, {fill: value}, setting)]
    strings.text(key)           -> the raw words, placeholders left in
    strings.fill(key, **vars)   -> the words with every {placeholder} filled; raises strings.Unfilled if one is left
    strings.longest(key)        -> the words with each placeholder at its longest value (section 2 of the file);
                                   longest(key, look='...') puts another value in place of the table's
    strings.used(key)           -> the placeholder names in a key's text
    strings.find(text)          -> list of keys whose text equals the words given
    strings.keys()              -> every key, in file order; then the keys a ruling created that the file does
                                   not hold yet (RULED_NEW, from RULINGS-6 and RULINGS-7): get() gives those
                                   'line' None, 'new' the ruling's row, 'room' None where the row gives none.
                                   A key a ruling retired (RETIRED) is not listed, and get() on it raises
                                   strings.RetiredKey (an UnknownKey) that names the key to use, or says that
                                   no key takes its place and why
    strings.retired()           -> {retired key: {'use': the new key or None, 'ruling', 'why' (where no key takes
                                   its place), 'line': its row in the file or None}}
    strings.clock_ok(value)     -> a fill of `{clock}` has the one form of P2C-106 (a): two digits of minutes, a
                                   colon, two digits of seconds
    strings.ruled_new()         -> those keys, each with its row and whether the text file holds it now
    strings.placeholders()      -> {placeholder name: longest value}
    strings.pending()           -> what a ruling changed that the text file does not carry yet (PENDING_TEXT: a key's
                                   words; PENDING_PH: a placeholder row or its value; RULED_NEW: a new key), each
                                   with its ruling and whether the file carries it now. get() gives a key whose
                                   words are pending 'text' the ruled words, 'file_text' the file's, 'pending' the
                                   ruling. While pending, fill() also takes the old placeholder name (n= for
                                   {charges}, weapon= for {base_weapon}); when the file lands only the new name fills
    strings.goal(achievement_id) -> the achievement's goal sentence with its count filled; it fills {goal}
    strings.old_names(key, fills) -> [(old name, new name)] where these fills still use a pending key's old blank
    strings.set_pending(False)  -> read the text file as it stands, without PENDING (the plan's gate)
    strings.names.get(id)       -> {'id', 'name', 'line', 'file', 'table', 'row'}; raises strings.UnknownKey
    strings.names.name(id)      -> the name
    strings.names.find(name)    -> list of ids with that name
    strings.names.ids()         -> every id, in file order
    strings.names.of(placeholder) -> the ids whose names can fill {weapon}, {item}, {relic}, {look}, {mount},
                                   {achievement}, {land}, {stage}, {lord}, {base_boss}, {base_weapon} (the 18 a relic or a
                                   chest evolves)
    strings.values(placeholder) -> the words the plan holds that can fill a placeholder: the names above, and for
                                   {boss}, {upgrade}, {rule}, {class}, {element} the lists the placeholder table names
    strings.values_source(placeholder) -> where those words were read
    strings.problems()          -> rows that could not be parsed: list of (file, line, why)

Where names come from (id -> shown name):
    GAME-PLAN-catalogue.md   every table with an ID column and a name column beside it: Store and Outfitter items,
                             mounts, achievements, weapons, evolved forms, fusions, the 176 Bestiary bodies; and
                             the eight lands from the headings "### LA1: Borderland Keep" (id LA1 to LA8)
    BALANCE-build.md         the 12 relics (first cell of the relic table: `relic_whetstone` / Whetstone); the
                             catalogue has no relic table
    GAME-PLAN-text.md        the 18 mutation stages (keys card.mutation.<id>.name); the catalogue has no stage table

Command line (run in dk_compose/):  python3 -m dk.strings            counts and rows not parsed
                                    python3 -m dk.strings KEY ...    one key or id
"""
import os, re

def _find_repo():
    """The plan's root: DK_REPO if set; else the first folder above this file that holds game-plan/GAME-PLAN-text.md
    (so a copy kept in the repo, under research/round7/compose/, reads the plan it lies in); else the workspace clone."""
    if os.environ.get('DK_REPO'): return os.environ['DK_REPO']
    d = os.path.dirname(os.path.abspath(__file__))
    while True:
        if os.path.isfile(os.path.join(d, 'game-plan', 'GAME-PLAN-text.md')): return d
        up = os.path.dirname(d)
        if up == d: return '/home/user/workspace/tdr_r6'
        d = up


REPO = _find_repo()
TEXT_FILE = os.path.join(REPO, 'game-plan', 'GAME-PLAN-text.md')
CATALOGUE_FILE = os.path.join(REPO, 'game-plan', 'GAME-PLAN-catalogue.md')
BUILD_FILE = os.path.join(REPO, 'game-plan', 'BALANCE-build.md')


# Keys the rulings created and game-plan/GAME-PLAN-text.md does not hold yet (asked by the lead, 12:38 PM MT, Nov 30,
# 2026). Source: dk_decisions/round7/lead/RULINGS-6.md; each entry names its row. The words are the row's, letter for
# letter. A room is given only where the row gives one (`fine` is 12 pt, STATED dk/README.md, the type scale).
# Once the text file holds a key, the file's row is used and the entry here is ignored.
# (key, words, room or None, row, the existing key it goes after in the text file, what the row says of it)
_R6_ACTIONS = ('Move Up', 'Move Down', 'Move Left', 'Move Right', 'Pause', 'Reroll', 'Banish', 'Hold', 'Skip', 'Quick-pick 1', 'Quick-pick 2',
               'Quick-pick 3', 'Previous Tab', 'Next Tab', 'Turn Plinth Left', 'Turn Plinth Right', 'Open Settings')      # STATED GAME-PLAN-settings.md line 234, in its order
# RULINGS-G2 P2C-85 (e) (5:57 AM MT, Dec 1, 2026): the two actions read `Turn Knight Left` and `Turn Knight Right`; the key names stay
# (`menu.remap.turn_plinth_left`, `_right`); `GAME-PLAN-settings.md` line 234 changes with them (the lead's, at the integration).
_R6_ACTION_WORDS = {'Turn Plinth Left': 'Turn Knight Left', 'Turn Plinth Right': 'Turn Knight Right'}
_R6_ACTION_RULED = 'RULINGS-G2 P2C-85 (e)'
RULED_NEW = [
    ('run.chest.war_gold', 'War chest: +{amount}', (300, 12, 1), 'R23 (LR356)', 'run.chest.gold', 'One line under the chest summary\'s gold number, only for a war chest; room 300 pt, `fine`, 1 line'),
    ('run.chest.redraw_dim_used', 'Used this run', (300, 12, 2), 'R22 (LR355)', 'run.chest.redraw', 'Reason line under a dimmed Redraw with no charge left; room 300 pt, `fine`, 2 lines'),
    ('run.chest.redraw_dim_none', 'Nothing to redraw in this chest', (300, 12, 2), 'R22 (LR355)', 'run.chest.redraw_dim_used', 'Reason line under a dimmed Redraw with a charge left and no other way to give the ranks'),
    ('run.victory.continue', 'CONTINUE', (150, 13, 1), 'R41 (LR374)', 'run.victory.next', 'The main button on every lord\'s level, in the place and room of `run.victory.next`'),
    ('menu.resume.incompatible', 'This run is from an older version of the game and cannot be resumed.', (312, 16, 3), 'M13 (LR390)', 'menu.resume.abandon', 'Reason line under the dimmed `RESUME` for a saved run this build cannot read'),
    ('menu.resume.discard', 'DISCARD RUN', (132, 16, 1), 'M13 (LR390)', 'menu.resume.incompatible', 'Stands in the place of `ABANDON` for such a run'),
    ('menu.resume.discard_title', 'DISCARD THIS RUN?', (312, 22, 1), 'M13 (LR390)', 'menu.resume.discard', 'Title of the discard prompt'),
    ('menu.resume.discard_body', 'It cannot be resumed. Your gold and unlocks stay as they are.', (312, 16, 3), 'M13 (LR390)', 'menu.resume.discard_title', 'Body of the discard prompt'),
    ('menu.resume.discard_btn', 'DISCARD', (132, 16, 1), 'M13 (LR390)', 'menu.resume.discard_body', 'Confirm button of the discard prompt'),
    ('menu.save.unreadable', 'This save is damaged and cannot be read. Export the code to keep what is left, or play without saving.', (312, 16, 4), 'N3 of NEW-SMALL-RULINGS.md (read with LR409)', 'menu.save.incompatible', 'Shown in the place of `menu.save.incompatible` when the save is broken and not from a newer version'),
    ('run.teach.ride_point', 'Point to ride', (331, 55, 1), 'RULINGS-G2 P2C-167 (b)', 'run.teach.ride',
     'The ride lesson\'s caption on the computer where the mouse steers: while `Mouse control` is `Steer` and `Hold click to steer` is off, shown with the unlit mouse in the place of `run.teach.ride` (RULINGS-G2 P2C-131 (e)); '
     'nothing is held then, the mount rides toward the pointer. The phones and the iPad keep `run.teach.ride`. '
     'Room: only the computer draws it, so it is the computer\'s box in px, not the upright phone\'s (PROPOSAL of the text tools builder): MEASURED by the Lessons writer on its layout: one line in `call` Bold at 55 px, 331 px wide, at Text size 100%'),
    ('run.pause.item_evolved', 'Evolved', (80, 11, 1), 'RULINGS-G2 P2C-179 (f)', 'run.pause.item_rank',
     'Build row of an evolved weapon on the Pause: it stands where `run.pause.item_rank` stands on a ranked row; no pips and no third line (RULINGS-G2 P2C-179 (e)). The room and the size are those of `run.pause.item_rank`'),
    ('run.pause.item_fused', 'Fused', (80, 11, 1), 'RULINGS-G2 P2C-179 (f)', 'run.pause.item_evolved',
     'Build row of a fused weapon on the Pause: it stands where `run.pause.item_rank` stands on a ranked row; no pips and no third line (RULINGS-G2 P2C-179 (e)). The room and the size are those of `run.pause.item_rank`'),
    ('menu.main.packs', 'PACKS', (59.5, 15, 1), 'RULINGS-G2 P2C-184 (l)', 'menu.main.codex',
     "The fourth `dock` door on Main, after `menu.main.codex` (RULINGS-G2 P2C-184 (c)). Drawn only where the build setting `packs` is on (RULINGS-G2 P2C-184 (b)). Room: the word's room in the door on the upright phone, where the four doors stand in one row with each icon over its word (RULINGS-G2 P2C-189 (a)): a door 79.5 pt wide less the plate's frame of 8 pt at each side leaves 63.5 pt, and the longest of the four words leaves 2 pt or more at each side (RULINGS-G2 P2C-191 (b)), so the room is 59.5 pt, the word at 15 on one line and not growing with the Text size (RULINGS-G2 P2C-192 (f), which replaces 63.5/16.5/1 in RULINGS-G2 P2C-190 (n); the row read 63.5/16.5/1 until 6:26 PM MT, Dec 1, 2026), MEASURED by the Title writer on `research/round7/compose/layouts/main_menu/packs_saved_upright_phone.json` (its mail of 6:05 PM MT, Dec 1, 2026; RULINGS-G2 P2C-61 (e)). Where packs are on, `menu.main.store`, `menu.main.stable` and `menu.main.codex` stand in the same room (`STABLE`, the longest, is 57.6 pt of the 59.5, MEASURED by the Title writer and by the text tools builder); their rows keep the room they have without packs"),
    ('menu.packs.title', 'PACKS', (300, 28, 1), 'RULINGS-G2 P2C-184 (l)', 'menu.store.lock_lord',
     "Title of the list of packs, in the Store's header bar (RULINGS-G2 P2C-184 (d)). The pack pages are drawn only where the build setting `packs` is on (RULINGS-G2 P2C-184 (b)). Room: the Store's header title, `title` at 28 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/three_packs_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures. The box there is laid to the word, so the width stays that of `menu.store.title` (PROPOSAL of the text tools builder)"),
    ('menu.packs.contents', 'IN THIS PACK', (361, 16, 1), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.title',
     "Heading over the things a pack gives, on a pack's page (RULINGS-G2 P2C-184 (e)). Room: the section head's room, `section` at 16 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s06_cancelled_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures"),
    ('menu.packs.owned', 'Owned', (321, 18, 1), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.contents',
     "With the tick, in the price's place on an owned pack's card and in the action place of its page (RULINGS-G2 P2C-184 (d), (e)). The price that stands there otherwise is the store's own string and not a key of this file; it is shown whole, on one line (RULINGS-G2 P2C-187 (b)). Its place is counted for 14 characters, one over the sample `Rp 249.000,00`, which has 13. The sample's measures (MEASURED by the text tools builder, `dk.measure`, at 16): 108.3 pt in a button's weight and 104.1 pt in the weight of `Owned`. The Store's plate of 90 pt is for prices in gold and is not the pack card's place, which the Packs writer lays 126 pt wide for 14 characters, in `number` at 18 on the upright phone (its mail of 5:23 PM MT, Dec 1, 2026); the sample is 117.1 pt there (MEASURED by the text tools builder). Room: a card's price place, `number` at 18 on one line, the tick standing in it before the word, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/three_packs_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures; on the pack's page the place is 345 pt"),
    ('menu.packs.pending', 'Pending', (345, 18, 1), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.owned',
     "In the action place while a purchase waits for approval; it cannot be pressed (RULINGS-G2 P2C-184 (f) 8). Room: the action place of a pack's page, `number` at 18 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s08_waiting_approval_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures"),
    ('menu.packs.unreachable', 'Cannot reach the store.', (160.5, 16, 3), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.pending',
     "The store cannot be reached or returns no product (RULINGS-G2 P2C-184 (f) 2). Room: the note part of the list, `body` Bold at 16 on up to three lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/store_not_reached_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures; on the pack's page it is `small` at 14 on up to two lines in 345 pt"),
    ('menu.packs.try_again', 'TRY AGAIN', (107, 18, 1), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.unreachable',
     "Button with `menu.packs.unreachable` (RULINGS-G2 P2C-184 (f) 2). Room: the word's room on the list's `small` button, a plate 131 pt wide, at 18 on one line, the tighter of its two places (the room MEASURED by the text tools builder with the library's `button_room`; the plate MEASURED by the Packs writer on `research/round7/compose/layouts/packs/store_not_reached_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures); on the pack's page it is a `second` plate 345 pt wide at 30"),
    ('menu.packs.payments_off', 'Purchases are turned off on this device.', (345, 14, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.try_again',
     "Purchases are not allowed on the phone: the price shows and the button is dimmed (RULINGS-G2 P2C-184 (f) 3). Room: the line over the action on a pack's page, `small` at 14 on up to two lines, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s03_purchases_off_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures"),
    ('menu.packs.failed', 'Purchase not completed.', (320, 16, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.payments_off',
     "Notice when a purchase fails; nothing is said about a charge (RULINGS-G2 P2C-184 (f) 7). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s07_failed_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures"),
    ('menu.packs.waiting', 'Waiting for approval. The pack arrives when the purchase is approved.', (320, 16, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.failed',
     "Notice when a purchase waits for approval; nothing is granted (RULINGS-G2 P2C-184 (f) 8). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s08_waiting_approval_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures"),
    ('menu.packs.added', '{pack} added.', (320, 16, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.waiting',
     "Notice when a pack is bought, or when its approval arrives (RULINGS-G2 P2C-184 (f) 5 and 8). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s05_bought_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures"),
    ('menu.packs.removed', '{pack} is no longer owned and was removed.', (320, 16, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.added',
     "Notice when a pack was refunded or revoked (RULINGS-G2 P2C-184 (f) 10). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s10_refunded_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures"),
    ('menu.packs.restore', 'RESTORE PURCHASES', (187.3, 17, 1), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.removed',
     "Button at the foot of the list of packs; it runs only on the player's press (RULINGS-G2 P2C-184 (d), (g)). Room: the word's room between the rivets of a `second` plate 236 pt wide, at 17 on one line; the word is 187.2 pt (the room and the word MEASURED by the text tools builder, the room with the library's `button_room`; the plate MEASURED by the Packs writer on `research/round7/compose/layouts/packs/three_packs_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone of the key's home layout, RULINGS-G2 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures)"),
    ('menu.packs.restored', 'Purchases restored.', (113, 14, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.restore',
     "One of the three answers of Restore, on a notice (RULINGS-G2 P2C-184 (g)). Room: the line beside the button `menu.packs.restore` in the foot's row of the list of packs, 113 pt, `text` at 14 on up to two lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/restore_restored_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, RULINGS-G2 P2C-61 (e)); in Settings it stands in the `tooltip` part over the button `menu.settings.restore`, 305 pt at 14 on up to two lines (MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026)"),
    ('menu.packs.restore_none', 'Nothing to restore.', (113, 14, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.restored',
     "One of the three answers of Restore, on a notice (RULINGS-G2 P2C-184 (g)). Room: the line beside the button `menu.packs.restore` in the foot's row of the list of packs, 113 pt, `text` at 14 on up to two lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/restore_none_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, RULINGS-G2 P2C-61 (e)); in Settings it stands in the `tooltip` part over the button `menu.settings.restore`, 305 pt at 14 on up to two lines (MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026)"),
    ('menu.packs.restore_failed', 'Could not restore. Try again.', (113, 14, 2), 'RULINGS-G2 P2C-184 (l)', 'menu.packs.restore_none',
     "One of the three answers of Restore, on a notice (RULINGS-G2 P2C-184 (g)). Room: at 100%; a row of its own at 125% and 150% (the lead, 7:55 PM MT, Dec 1, 2026). At 100% it is the line beside the button `menu.packs.restore` in the foot's row of the list of packs, 113 pt, `text` at 14 on up to two lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/restore_failed_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, RULINGS-G2 P2C-61 (e)); in Settings it stands in the `tooltip` part over the button `menu.settings.restore`, 305 pt at 14 on up to two lines (MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026). At Text size 125% and 150% the words would take three lines in the 113 pt (MEASURED by the Packs writer and by the text tools builder), so the list of packs lays them on a row of their own there, and Settings will lay them on a row of their own over `menu.settings.restore` at every size (the lead, 7:53 PM and 7:55 PM MT); that row's width is added here when the Settings writer names it"),
    ('menu.packs.kind_weapon', 'WEAPON', (101.5, 12, 1), 'RULINGS-G2 P2C-192 (h)', 'menu.packs.restore_failed',
     "The kind of a thing on its tile on a pack's page, in the singular: a weapon (RULINGS-G2 P2C-192 (h) (3), which changes RULINGS-G2 P2C-184 (l)). The Store's tab word, `menu.store.tab_weapons`, is not used there. Room: the tile's line for the kind, 101.5 pt, `small_dim` at 12 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/long_pack_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, RULINGS-G2 P2C-61 (e)); it is the room the text tools builder proposed at 6:32 PM MT. The word is 53.2 pt there (MEASURED by the text tools builder)"),
    ('menu.packs.kind_armour', 'ARMOUR', (101.5, 12, 1), 'RULINGS-G2 P2C-192 (h)', 'menu.packs.kind_weapon',
     "The kind of a thing on its tile on a pack's page, in the singular: an armour (RULINGS-G2 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_armour`. Room: as `menu.packs.kind_weapon`. The word is 54.0 pt there (MEASURED by the text tools builder)"),
    ('menu.packs.kind_dye', 'DYE', (101.5, 12, 1), 'RULINGS-G2 P2C-192 (h)', 'menu.packs.kind_armour',
     "The kind of a thing on its tile on a pack's page, in the singular: a dye (RULINGS-G2 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_dyes`. Room: as `menu.packs.kind_weapon`. The word is 23.5 pt there (MEASURED by the text tools builder)"),
    ('menu.packs.kind_banner', 'BANNER', (101.5, 12, 1), 'RULINGS-G2 P2C-192 (h)', 'menu.packs.kind_dye',
     "The kind of a thing on its tile on a pack's page, in the singular: a banner (RULINGS-G2 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_banners`. Room: as `menu.packs.kind_weapon`. The word is 49.7 pt there (MEASURED by the text tools builder)"),
    ('menu.packs.kind_card_frame', 'CARD FRAME', (101.5, 12, 1), 'RULINGS-G2 P2C-192 (h)', 'menu.packs.kind_banner',
     "The kind of a thing on its tile on a pack's page, in the singular: a card frame (RULINGS-G2 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_card_frames`. Room: as `menu.packs.kind_weapon`. The word is 78.9 pt there (MEASURED by the text tools builder)"),
    ('menu.packs.kind_horse_cloth', 'HORSE CLOTH', (101.5, 12, 1), 'RULINGS-G2 P2C-192 (h)', 'menu.packs.kind_card_frame',
     "The kind of a thing on its tile on a pack's page, in the singular: a horse cloth (RULINGS-G2 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_horse_cloth`. Room: as `menu.packs.kind_weapon`. The word is 84.0 pt there (MEASURED by the text tools builder)"),
    ('menu.settings.restore', 'RESTORE PURCHASES', (262.3, 23.5, 1), 'RULINGS-G2 P2C-184 (l); capitals RULINGS-G2 P2C-187 (a)', 'menu.settings.credits',
     "Row in Settings, a button among buttons, so in capitals as its neighbours and as `menu.packs.restore` (RULINGS-G2 P2C-187 (a)); it runs only on the player's press (RULINGS-G2 P2C-184 (g)). Drawn only where the build setting `packs` is on (RULINGS-G2 P2C-184 (b)). Room: the word's room between the rivets of a `second` plate 311 pt wide, one line at 23.5, MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026 (RULINGS-G2 P2C-61 (e))"),
    ('menu.save.play_unsaved', 'PLAY WITHOUT SAVING', (132, 16, 2), 'M32 (LR409); capitals RULINGS-G2 P2C-88 (c)', 'menu.save.incompatible', 'Second button on the view for a save this build cannot read'),
    ('menu.map.enter', 'ENTER', (132, 16, 1), 'RULINGS-7 TX5', 'menu.map.lock_place', 'The land\'s action in the World Map\'s land tip (RULINGS-6 M37); opens the Land view; room as `menu.land.start`'),
    ('menu.land.found_named', 'Found here: {weapon}', (312, 16, 2), 'M41 (LR418)', 'menu.land.found_hint', 'Takes the place of `menu.land.found_hint` once the level\'s weapon is revealed'),
    ('menu.stable.equip', 'EQUIP', (102, 32, 1), 'RULINGS-G2 P2-54, P2C-29 (N7, `stable 6`; first RULINGS-6 M64, LR441)', 'menu.stable.equipped',
     'Action of an owned mount that is not equipped: gold `main`. P2C-29: the plate is as wide as the word at `main` and the plate\'s ends ask (`equip_w`, about 148 on the upright phone); P2-22\'s 139 falls. The room is the word\'s own: MEASURED `EQUIP` is 101.7 pt at 32, 102 in whole numbers'),
    ('menu.abandon.action', 'ABANDON', (132, 16, 1), 'RULINGS-G2 P2C-26', 'menu.abandon.title_ride',
     'The action of the Abandon prompt on both of its titles, in place of `menu.common.confirm` (`CONFIRM`): a button that names its act is read without its title. Room as `menu.resume.abandon` (line 331)'),
    # RULINGS-G2 P2C-88 (d) (6:08 AM MT, Dec 1, 2026): two keys, because one key cannot wear two cases. Words by the lead; the ruling gives no
    # room, so each room is a PROPOSAL of the text tools builder and says why.
    ('run.card.tool_cancel', 'Cancel', (86, 12, 1), 'RULINGS-G2 P2C-88 (d)', 'run.card.tool_skip',
     'The tool plate\'s word while a card is being picked (the level-up and the banish prompt), in mixed case as the tools are; `run.card.cancel` (`CANCEL`) stays for command plates. '
     'Room PROPOSAL of the text tools builder: the room of the other tool words (`run.card.tool_skip`, line 150)'),
    ('menu.save.export_code', 'EXPORT CODE', (323, 23, 1), 'RULINGS-G2 P2C-88 (d)', 'menu.save.export_btn',
     'The gold plate of the prompt for a save that cannot be read (`save_notices/incompatible`), over `PLAY WITHOUT SAVING` and `DELETE SAVE`; `menu.save.export_btn` (`Export code`) stays for the small plates in notices. '
     'Room PROPOSAL of the text tools builder, by the rule of P2C-61 (e) (the upright phone\'s box in the layout that draws it): MEASURED on `layouts/save_notices/incompatible_upright_phone.json`, 6:35 AM MT, Dec 1, 2026: 323 pt wide at 23, one line (the word is 164.4 pt)'),
    # RULINGS-G2 P2C-43 (2:47 AM MT, Dec 1, 2026): keys the writers asked for. Words by the lead; a room the ruling does not give is a PROPOSAL of the text tools builder and says why.
    ('menu.loadout.mount_line', '{mount} \u2022 {state}', (478, 20, 1), 'RULINGS-G2 P2C-43 (a) (P2C-16)', 'menu.loadout.mount_lock',
     'The Loadout\'s focus line where it holds on one line (iPad, computer): the mount\'s name, the bullet, then `menu.loadout.owned`, `menu.loadout.equipped` or `menu.loadout.mount_lock`. On the two phones the name stands over the state, two lines, no mark, and this key is not drawn. '
     'Room: no phone draws it, so it is the iPad\'s box, not the upright phone\'s (PROPOSAL of the text tools builder): MEASURED by the Loadout writer on its layout, 3:03 AM MT, Dec 1, 2026: 478 pt wide at 20, one line, at Text size 100% (the computer: 922 px at 30). MEASURED (dk.measure, `item_name` at 20) the widest real line, `Wingless Drake \u2022 Beat The Ashen Monarch`, is 396.9 pt'),
    ('menu.achievements.reward_label', 'Reward:', (312, 14, 1), 'RULINGS-G2 P2C-43 (b)', 'menu.achievements.reward',
     'The label of an achievement\'s reward where the prize\'s name stands beside or under it; the name is the catalogue\'s shown name of the Reward ID. `menu.achievements.reward` stays where a layout draws one line. Room PROPOSAL of the text tools builder: the width of `menu.achievements.reward`, one line'),
    ('menu.codex.entry_name', '{item_caps}', (312, 22, 2), 'RULINGS-G2 P2C-43 (c)', 'menu.codex.title',
     'A Codex entry\'s name in capitals: an Armoury thing or a Bestiary body. Room PROPOSAL of the text tools builder: as `menu.upgrades.buy_title`, the other capitals name line'),
    ('menu.codex.attacks', 'ATTACKS', (312, 22, 1), 'RULINGS-G2 P2C-43 (d)', 'menu.codex.phases',
     'The head over an entry\'s attack plates. Room PROPOSAL of the text tools builder: as `menu.codex.rule_heading`, the page\'s other head'),
    ('menu.codex.attack_name', '{attack}', (312, 16, 2), 'RULINGS-G2 P2C-43 (d)', 'menu.codex.attacks',
     'An attack\'s shown name on its plate, as the `ENEMIES-*.md` files write it. Room PROPOSAL of the text tools builder: the lore block\'s 312 pt at the size of the rule names, two lines'),
    ('menu.codex.lesson_la1', 'This land has no rule of its own. Learn how each foe attacks.', (312, 16, 2), 'RULINGS-G2 P2C-43 (e)', 'menu.codex.rule_la8',
     'The Keep\'s land page: it stands where the other lands\' rule words stand; the page draws no `LAND RULE` head and no rule name (`SCREENS-menus.md` line 240)'),
    ('menu.upgrades.rank_count', '{rank}/5', (55, 18, 1), 'RULINGS-G2 P2-54 (`upgrades UQ7`)', 'menu.upgrades.rank',
     'A maxed row shows it where the price was, in `number`. Room PROPOSAL of the text tools builder: the price\'s place, as wide as the longest price `99,999` at 18 (MEASURED 54.7 pt); `5/5` is 26.7'),
    ('run.evolve.recipe', '{base_weapon} + {relic}', (250, 14, 1), 'RULINGS-G2 P2-54 (`evolution O7`, LR76)', 'run.evolve.continue',
     'Moment 3: the recipe line on its parchment strip, in `small`. The blank is `{base_weapon}`, not the ruling\'s `{weapon}` (PROPOSAL of the text tools builder, by P2-60: a relic evolves a base weapon). Room PROPOSAL: the card\'s 250 pt of `run.fuse.slot_freed`; MEASURED widest fill 228.8 pt at 14, widest real pair 204.7'),
    ('run.fuse.recipe', '{weapon_a} + {weapon_b}', (250, 14, 2), 'RULINGS-G2 P2-54 (`evolution O7`, LR76)', 'run.fuse.slot_freed',
     'Moment 3 of a fusion: the recipe line. An evolved weapon can be a parent (`GAME-PLAN-systems.md` line 218), so the blanks stay `{weapon_a}`, `{weapon_b}`. Room PROPOSAL of the text tools builder: 250 pt, two lines; MEASURED widest fill 336.1 pt at 14, widest real pair 264.0'),
    ('menu.save.incompatible_title', 'SAVE NOT LOADED', (312, 32, 1), 'RULINGS-G2 P2-54 (`remap_keys 10`)', 'menu.save.take_over',
     'Title of the panel for a save this build cannot read, in `display2` under its seal; stands before `menu.save.incompatible`. Room PROPOSAL of the text tools builder: the prompt\'s 312 pt; MEASURED 294.6 pt at 32'),
    ('menu.settings.needs_steer', 'Needs Mouse control set to Steer', (312, 14, 1), 'M22 (LR399)', 'menu.settings.mouse_steer_hold_required.label', 'Reason line under the dimmed `Hold click to steer`'),
    ('menu.settings.shake_reduced', '0 (Reduce Motion)', None, 'M19 (LR396)', 'menu.settings.screen_shake_pct.label', 'Value of Screen shake while Reduce Motion is active; the row gives no room'),
    ('menu.settings.save_browser', 'Saved in this browser', None, 'RULINGS-7 TX1 (words: RULINGS-6 M19, LR396)', 'menu.settings.save_ok',
     'Save status value, beside `menu.settings.save_ok`. M19 named `menu.settings.save_status`, which is the row\'s label `Save status` and stays (TX1); the row gives no room'),
    ('menu.settings.save_version', 'Save version {version}', None, 'M19 (LR396)', 'menu.settings.save_browser', 'In the Save group; the words of `menu.save.import_version`; the row gives no room'),
    ('menu.settings.save_scope', 'This save stays on this device. Importing a code replaces it.', (312, 14, 2), 'M19 (LR396)', 'menu.settings.save_version', 'In the Save group'),
    ('menu.settings.not_in_run', 'Not during a run. Open Settings from the main menu.', (312, 14, 2), 'M19 (LR396)', 'menu.settings.save_scope', 'Reason line under Import and Delete when Settings is opened from Pause'),
    ('menu.remap.title', 'REMAP KEYS', None, 'M24 (LR401)', 'menu.settings.choice.delay_s', 'Title of the Remap keys view; the row gives no room'),
    ('menu.remap.primary', 'Primary', None, 'RULINGS-7 TX2 (key: RULINGS-6 M24, LR401; word: M23, LR400)', 'menu.remap.title', 'Head of the first key slot; the row gives no room'),
    ('menu.remap.secondary', 'Secondary', None, 'RULINGS-7 TX2 (key: RULINGS-6 M24, LR401; word: M23, LR400)', 'menu.remap.primary', 'Head of the second key slot; the row gives no room'),
    ('menu.remap.reset', 'RESET TO DEFAULTS', None, 'RULINGS-7 TX4 (RULINGS-6 M24, LR401); capitals RULINGS-G2 P2C-88 (c)', 'menu.remap.secondary', 'Fixed outside the scroll; the row gives no room. Takes the place of `menu.settings.key_bindings.reset`, retired by TX4'),
    ('menu.remap.capture', 'Press any key, or Esc to cancel', None, 'RULINGS-7 TX4 (RULINGS-6 M24, LR401)', 'menu.remap.reset', 'The small prompt over the view while a slot waits for a key; the row gives no room. Takes the place of `menu.settings.key_bindings.prompt`, retired by TX4'),
] + [('menu.remap.' + re.sub(r'[^a-z0-9]+', '_', a.lower()), _R6_ACTION_WORDS.get(a, a), None,
      'RULINGS-7 TX3 (RULINGS-6 M24, LR401)' + ('; words ' + _R6_ACTION_RULED if a in _R6_ACTION_WORDS else ''),
      'menu.remap.' + (re.sub(r'[^a-z0-9]+', '_', _R6_ACTIONS[i - 1].lower()) if i else 'capture'),
      'Action name, row %d of 17 (`GAME-PLAN-settings.md` line 234)' % (i + 1)
      + ('. Words by %s: line 234 writes `%s` and changes with this key; the key\'s name stays' % (_R6_ACTION_RULED, a) if a in _R6_ACTION_WORDS else '')
      + '; the row gives no room')
     for i, a in enumerate(_R6_ACTIONS)] + [
    ('menu.remap.tab_keyboard', 'KEYBOARD', None, 'M26a (in LR403); capitals RULINGS-G2 P2C-88 (c)', 'menu.remap.open_settings', 'Tab of the keyboard list (M26a stays: RULINGS-G2 P2C-67 (e)). The room is the word\'s own inside the tab (the plate less its side rooms), the hardest a layout gives it; the row gives no room'),
    ('menu.remap.tab_controller', 'CONTROLLER', None, 'M26a (in LR403); capitals RULINGS-G2 P2C-88 (c)', 'menu.remap.tab_keyboard', 'Tab of the controller list (M26a stays: RULINGS-G2 P2C-67 (e)). The room is the word\'s own inside the tab (the plate less its side rooms), the hardest a layout gives it; the row gives no room'),
    ('menu.remap.capture_pad', 'Press a button, or B to cancel', None, 'M26a (in LR403)', 'menu.remap.tab_controller', 'The capture line of the controller list (M26a stays: RULINGS-G2 P2C-67 (e)); the row gives no room'),
]

# RULINGS-7 TX6, ruled in RULINGS-G2 P2C-61 (e): the 28 keys whose ruling row gives no room take the room of the
# layout that draws them: the key's home layout (Settings, Remap keys); the upright phone where it draws the key, else
# the iPad (no phone draws the Remap view). MEASURED by dk/tests/tx6_rooms.py on the layouts at 100%, 2:56 AM MT, Dec 1,
# 2026 (list/tx6_rooms.md, the table the lead read). Two changes by the ruling: every action name of the Remap view
# takes the list row's room; menu.remap.capture_pad takes the room of menu.remap.capture.
TX6_RULING = 'RULINGS-7 TX6, RULINGS-G2 P2C-61 (e)'
TX6_ROOMS = {
    'menu.settings.shake_reduced': (138, 16, 1),
    'menu.settings.save_browser': (185, 16, 2),
    'menu.settings.save_version': (311, 14, 1),
    'menu.remap.title': (390, 60, 1),
    'menu.remap.primary': (134, 26, 1),
    'menu.remap.secondary': (134, 26, 1),
    'menu.remap.reset': (211, 18, 1),
    'menu.remap.capture': (321, 20, 4),
    'menu.remap.move_up': (572, 26, 2),
    'menu.remap.move_down': (572, 26, 2),
    'menu.remap.move_left': (572, 26, 2),
    'menu.remap.move_right': (572, 26, 2),
    'menu.remap.pause': (572, 26, 2),
    'menu.remap.reroll': (572, 26, 2),          # read 133/44/1; ruled: an action name takes the list row's room
    'menu.remap.banish': (572, 26, 2),
    'menu.remap.hold': (572, 26, 2),
    'menu.remap.skip': (572, 26, 2),
    'menu.remap.quick_pick_1': (572, 26, 2),
    'menu.remap.quick_pick_2': (572, 26, 2),
    'menu.remap.quick_pick_3': (572, 26, 2),
    'menu.remap.previous_tab': (572, 26, 2),          # read 100/16/1; ruled: an action name takes the list row's room
    'menu.remap.next_tab': (572, 26, 2),          # read 68/16/1; ruled: an action name takes the list row's room
    'menu.remap.turn_plinth_left': (572, 26, 2),
    'menu.remap.turn_plinth_right': (572, 26, 2),
    'menu.remap.open_settings': (572, 26, 2),
    # The two tabs: the word's own room, the plate of 458 pt less the side room of 8 at each side (measure.tab_room). Ruled by the lead's mail
    # with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room is the hardest room any layout gives it. P2C-61 (e) had the plate's width, 458.
    # dk/tests/text_file_edits_g2.py stops when the layouts give another room.
    'menu.remap.tab_keyboard': (442, 26, 1),
    'menu.remap.tab_controller': (442, 26, 1),
    'menu.remap.capture_pad': (321, 20, 4),          # drawn by no layout at 2:56 AM; ruled: the room of menu.remap.capture
}
# The style of the box each room was read from (the two tabs are judged by the tab rule, so they are not here); the
# three action names and menu.remap.capture_pad take the style of the box whose room the ruling gives them.
# measure.style_for gives this style for the key, so the fit list judges the room in the face the layout draws.
TX6_STYLES = {
    # the three answers of Restore: the line beside the button on the list of packs is in `text` (the Packs writer's layouts
    # `layouts/packs/restore_restored_upright_phone.json`, `restore_none_upright_phone.json`, `restore_failed_upright_phone.json`, 6:55 PM MT, Dec 1, 2026)
    'menu.packs.restored': 'text',
    'menu.packs.restore_none': 'text',
    'menu.packs.restore_failed': 'text',
    'menu.settings.shake_reduced': 'number',
    'menu.settings.save_browser': 'number',
    'menu.settings.save_version': 'small_bold',
    'menu.remap.title': 'title',
    'menu.remap.primary': 'item_name',
    'menu.remap.secondary': 'item_name',
    'menu.remap.reset': 'button_on_iron',
    'menu.remap.capture': 'small_bold',
    'menu.remap.move_up': 'label',
    'menu.remap.move_down': 'label',
    'menu.remap.move_left': 'label',
    'menu.remap.move_right': 'label',
    'menu.remap.pause': 'label',
    'menu.remap.reroll': 'label',
    'menu.remap.banish': 'label',
    'menu.remap.hold': 'label',
    'menu.remap.skip': 'label',
    'menu.remap.quick_pick_1': 'label',
    'menu.remap.quick_pick_2': 'label',
    'menu.remap.quick_pick_3': 'label',
    'menu.remap.previous_tab': 'label',
    'menu.remap.next_tab': 'label',
    'menu.remap.turn_plinth_left': 'label',
    'menu.remap.turn_plinth_right': 'label',
    'menu.remap.open_settings': 'label',
    'menu.remap.capture_pad': 'small_bold',
}
assert all(room is None for key, _t, room, *_ in RULED_NEW if key in TX6_ROOMS) and sum(1 for r in RULED_NEW if r[2] is None) == len(TX6_ROOMS), 'TX6_ROOMS is not the keys of RULED_NEW that have no room'
RULED_NEW = [(key, txt, room if room is not None else TX6_ROOMS[key], row, after, what) for key, txt, room, row, after, what in RULED_NEW]

# A new key whose blank a caller may still fill under another name while the key is pending: key -> {blank: the other name}
_NEW_ALIAS = {'run.evolve.recipe': {'base_weapon': 'weapon'}}          # P2-54 wrote `{weapon} + {relic}`; the blank is `{base_weapon}` (see the row)

# Keys a ruling retired: old key -> (the key that takes its place or None, the ruling). get() on one raises RetiredKey
# (an UnknownKey) that names the new key, whether or not the text file still holds the old row. Where no key takes
# its place, RETIRED_WHY says in the ruling's words why the key is gone, and the error says that.
RETIRED = {
    'menu.settings.key_bindings.reset': ('menu.remap.reset', 'RULINGS-7 TX4'),
    'menu.settings.key_bindings.prompt': ('menu.remap.capture', 'RULINGS-7 TX4'),
    'menu.land.event_found': (None, 'RULINGS-G2 P2C-106 (b)'),
    'run.card.partner_none': (None, 'RULINGS-G2 P2C-179 (f)'),
}
RETIRED_WHY = {
    'menu.land.event_found': 'it is drawn nowhere: the FEATURED EVENT row names the event of Systems section 9, and a found weapon is told by its own row, '
                             '`menu.land.found_hint`, then `menu.land.found_named` once revealed',
    'run.card.partner_none': 'nothing draws it: no hand offers a final form (RULINGS-G2 P2C-165 (a)), and on the Pause the Build row of a final form reads `run.pause.item_evolved` or '
                             '`run.pause.item_fused` with no third line (RULINGS-G2 P2C-179 (e))',
}

# P2C-106 (a): the clock has one form on every screen, two digits of minutes, a colon, two digits of seconds.
CLOCK_FORM = re.compile(r'[0-9][0-9]:[0-5][0-9]')


def clock_ok(value):
    """A fill of `{clock}` is in the one form of P2C-106 (a) (`03:30`, `07:42`, `15:00`)."""
    return bool(CLOCK_FORM.fullmatch(str(value)))


class UnknownKey(KeyError):
    def __str__(self): return self.args[0] if self.args else ''


class RetiredKey(UnknownKey):
    pass


class Unfilled(ValueError):
    pass


_rows = None; _order = []; _ph = {}; _problems = []; _retired_in_file = {}; _ph_mean = {}; _ph_line = {}


def _cells(line):
    """Split one table row on the pipes that are not inside code marks."""
    out = []; cur = ''; code = False; s = line.strip()
    if s.startswith('|'): s = s[1:]
    if s.endswith('|'): s = s[:-1]
    i = 0
    while i < len(s):
        c = s[i]
        if c == '\\' and i + 1 < len(s) and s[i + 1] == '|': cur += '|'; i += 2; continue
        if c == '`': code = not code
        if c == '|' and not code: out.append(cur.strip()); cur = ''
        else: cur += c
        i += 1
    out.append(cur.strip()); return out


def _uncode(cell):
    m = re.fullmatch(r'`(.*)`', cell, re.S)
    return m.group(1) if m and '`' not in m.group(1) else None


# PENDING: what a ruling changed in a key or a placeholder row the text file holds, or a placeholder row it added, until
# the text file carries it (asked by the lead, 1:12 AM MT, Dec 1, 2026: RULINGS-G2.md, G2R-13 Part 2, P2-54 and P2-60).
# get(), fill(), longest(), placeholders() and so the lint read each entry as if the file carried it. Each falls away
# by itself: a key's words when the file's words are no longer the ones named here as today's; a new placeholder row
# when the file's table names the placeholder; a changed value when the table's value is no longer the one named here.
# New KEYS stay in RULED_NEW above. pending() lists all of it. set_pending(False) gives the file as it stands (the
# plan's gate asks so).
#   key -> (the file's words today, the ruled words, the ruling, {new placeholder: the old one a caller may still pass})
PENDING_TEXT = {
    'run.card.tool_reroll': ('Reroll {n}', 'Reroll {charges}', 'N17 (2)', {'charges': 'n'}),
    'run.card.tool_banish': ('Banish {n}', 'Banish {charges}', 'N17 (2)', {'charges': 'n'}),
    'run.card.tool_hold': ('Hold {n}', 'Hold {charges}', 'N17 (2)', {'charges': 'n'}),
    'run.card.partner_evolves_one': ('Evolves {weapon}', 'Evolves {base_weapon}', 'RULINGS-G2 P2-60', {'base_weapon': 'weapon'}),
    # SHARED S11: in the pane or foot bar the achievement's name stands on one line (a name: from the catalogue by its
    # id, no key), and under it the goal and the count. One key, not two: PROPOSAL of the text tools builder.
    # RULINGS-G2 P2C-61 (f): no-break spaces (U+00A0) after the dot and inside the count, so the count never splits; with
    # P2C-61 (g) the dot is not drawn where the count starts a line (measure._lay).
    'menu.store.achievement_task': ('{achievement}: {done} of {count}', '{goal} \u2022\u00a0{done}\u00a0of\u00a0{count}', 'RULINGS-G2 P2-54 (SHARED S11), P2C-61 (f)', {'goal': None}),
    # RULINGS-G2 P2C-111 (d): a no-break space (U+00A0) between `Saved` and `time`, so that where the line breaks the label
    # stays whole and the clock stands under it (on the iPad's Resume panel the last-two-words glue gave `Saved` over `time 04:30`).
    'menu.resume.clock': ('Saved time {clock}', 'Saved\u00a0time {clock}', 'RULINGS-G2 P2C-111 (d)', {}),
    # RULINGS-G2 P2C-112 (c): a no-break space between the number and `quarter` or `quarters`, in both plural forms, so that
    # where the label takes two lines it breaks after the comma (it broke after the `3` at some widths).
    'run.result.survival_bonus': ('{n, plural, one {Survival bonus, 1 quarter} other {Survival bonus, # quarters}}',
                                  '{n, plural, one {Survival bonus, 1\u00a0quarter} other {Survival bonus, #\u00a0quarters}}', 'RULINGS-G2 P2C-112 (c)', {}),
    'run.card.partner_evolves_two': ('Evolves {weapon_a} or {weapon_b}', 'Evolves {base_weapon_a} or {base_weapon_b}', 'RULINGS-G2 P2-60',
                                     {'base_weapon_a': 'weapon_a', 'base_weapon_b': 'weapon_b'}),
}
# RULINGS-G2 P2C-88 (c) (6:08 AM MT, Dec 1, 2026): a command plate's word and a tab's word are in capitals. The 17 of its 21 keys
# that the text file holds; the same words in capitals (the other 4 are new by a ruling and stand in RULED_NEW).
P2C88 = 'RULINGS-G2 P2C-88 (c)'
P2C88_CAPS = (('run.card.banish_confirm', 'Banish'), ('run.card.cancel', 'Cancel'), ('run.chest.collect', 'Collect'), ('run.chest.not_now', 'Not now'),
              ('run.evolve.continue', 'Continue'), ('run.pause.leave_save_btn', 'Save and leave'), ('run.pause.leave_end_btn', 'End the run'),
              ('run.pause.leave_cancel', 'Cancel'), ('run.pause.restart_btn', 'Restart'), ('run.revive.rise', 'Rise again'), ('run.revive.fall', 'Fall'),
              ('menu.main.view_victory', 'View victory'), ('menu.settings.key_bindings.label', 'Remap keys'), ('menu.settings.export', 'Export save code'),
              ('menu.settings.import', 'Import save code'), ('menu.settings.delete', 'Delete save'), ('menu.settings.credits', 'Credits'))
for _k, _was in P2C88_CAPS:
    PENDING_TEXT[_k] = (_was, _was.upper(), P2C88 + (' (amends Part 2 `title 9`, P2-26)' if _k == 'menu.main.view_victory' else ''), {})


def _target(key):
    """The count an achievement's task line is filled with: the number in its Fills cell (the text file, section 15:
    `18`, or "`achievement_kill_total`, 250,000 shown with a thousands mark")."""
    m = re.search(r'\d[\d,]*', re.sub(r'`[^`]*`', '', _rows[key]['fills']))
    return m.group(0) if m else None


def goal(achievement_id):
    """An achievement's goal sentence: its own line of the text file, `achievement.<id>.task`, its count filled with
    the target (`Win all 80 levels.`). It fills `{goal}` (RULINGS-G2 P2-54, SHARED S11)."""
    _load(); key = f'achievement.{achievement_id}.task'
    if key not in _rows: raise UnknownKey(f'no key "{key}" in {TEXT_FILE}')
    t = _target(key)
    return _resolve(_rows[key]['text'], {'count': t} if t else {}, key)


def _goals(): _load(); return [goal(m.group(1)) for m in (re.fullmatch(r'achievement\.([a-z0-9_]+)\.task', k) for k in _order) if m]


def _longest_goal():
    g = _goals(); return max(g, key=len) if g else ''


def _goal_from_name(vals):
    """The goal of the achievement whose NAME a caller passed as achievement= (the key's old blank), or None."""
    ids = names.find(str(vals.get('achievement', '')))
    try: return goal(ids[0]) if ids else None
    except UnknownKey: return None


def _longest_base_weapon():
    """The base weapon's name with the most letters, read from the catalogue (the Base ID column of "Armoury and
    build IDs"); P2-60 names it: `Cinder Hatchets`. The lint fills with the WIDEST name in the style drawn, as for
    every name (measure.widest_fill reads values('base_weapon'))."""
    c = [names.name(i) for i in names.of('base_weapon')]
    return max(c, key=len) if c else 'Cinder Hatchets'


_attacks = None
# A shown name the lead ruled to be spelled otherwise than the plan's file spells it today. Read in place of the plan's
# word until the plan carries the ruled one (then the old word is found nowhere and the row does nothing).
#   the plan's word today -> (the ruled word, the ruling)
RULED_SPELLING = {
    'Judgment Halberd-Cross': ('Judgement Halberd-Cross', 'RULINGS-G2 P2C-61 (b): spelled as the weapon `Thurible of Judgement` is; the shown words are British'),
}


def lord_phases():
    """RULINGS-G2 P2C-61 (d): the attack a lord's Codex entry names on each phase, by the rule that gives Castellan
    Vane's line (SCREENS-menus.md line 254) from his `Fight order` line in ENEMIES-lords.md: each phase names the first
    card of its order that no earlier phase used; Phase III names the signature as well where that is another card.
    -> [dict(lord, file, line (of the Fight order), phases=[[attack name, ...], [..], [..]], cards=[[code, ...], ...])]"""
    gp = os.path.dirname(TEXT_FILE); out = []; lord = None
    by = {(r['body'], r['code']): r['name'] for r in attack_rows() if r['code']}
    with open(os.path.join(gp, 'ENEMIES-lords.md'), encoding='utf-8') as f:
        for n, l in enumerate(f, 1):
            if l.startswith('## '): m = re.match(r'## [^:]+: (.+?)\s*$', l); lord = m.group(1) if m else None
            m = re.match(r'- \*\*Fight order\*\*: I: (.+?)\. II: (.+?)\. III: (.+?)\. Plain fallback: .+?\. Signature: (\w\d+)\.', l) if lord else None
            if not m: continue
            used = set(); cards = []
            for seg in m.group(1, 2, 3):
                order = re.findall(r'\b[A-Z]\d+\b', seg); first = next((c for c in order if c not in used), None)
                cards.append([first] if first else []); used.update(order)
            if m.group(4) not in cards[2]: cards[2].append(m.group(4))
            out.append(dict(lord=lord, file='ENEMIES-lords.md', line=n, cards=cards, phases=[[by[(lord, c)] for c in ph] for ph in cards]))
    return out


def attack_rows():
    """The attacks the plan names for the bodies whose Codex entry shows attack plates (SCREENS-menus.md line 236): the
    16 named elites (`#### Name, Elite` in ENEMIES-elites.md) and the 8 lords (`### V1. Name, Lord` in
    ENEMIES-lords.md). A name in RULED_SPELLING is given as ruled, with the plan's word of today in `plan_name`.
    -> [dict(body (the shown name), name, file, line, code (a lord's card, else ''), plan_name)]"""
    global _attacks
    if _attacks is None:
        out = []; gp = os.path.dirname(TEXT_FILE)
        try:
            ls = open(os.path.join(gp, 'ENEMIES-elites.md'), encoding='utf-8').read().split('\n')
            el = [m.group(1) for m in (re.match(r'### \d+\. (.+?) \(LA\d Named Elite \d\)\s*$', l) for l in ls) if m]
            for n, l in enumerate(ls, 1):
                b = next((e for e in el if l.startswith('#### ') and l.rstrip().endswith(', ' + e)), None)
                if b: out.append(dict(body=b, name=l.rstrip()[5:-len(b) - 2].strip(), file='ENEMIES-elites.md', line=n, code=''))
            ls = open(os.path.join(gp, 'ENEMIES-lords.md'), encoding='utf-8').read().split('\n'); lord = None
            for n, l in enumerate(ls, 1):
                m = re.match(r'## [^:]+: (.+?)\s*$', l)
                if l.startswith('## '): lord = m.group(1) if m else None
                m = re.match(r'### (\w\d+)\. (.+), ' + re.escape(lord) + r'\s*$', l) if lord else None
                if m: out.append(dict(body=lord, name=m.group(2).strip(), file='ENEMIES-lords.md', line=n, code=m.group(1)))
        except OSError: pass
        for r in out: r['plan_name'] = r['name']; r['name'] = RULED_SPELLING.get(r['name'], (r['name'],))[0]
        _attacks = out
    return [dict(r) for r in _attacks]


def _widest_of(words, key):
    """The widest of the words in the real typeface, in the style and at the size the key is checked in (the plan's
    table carries the widest since LR327; the gate, dk.tests.check_text_real, asks so). Most letters if it cannot
    be measured."""
    if not words: return ''
    try:
        from dk import measure          # measure imports strings; this runs after both are loaded
        size = _rows[key]['room'][1]; st = measure.style_for(words[0], size, key=key)
        return max(words, key=lambda w: (measure.width(w, st, size), len(w)))
    except Exception: return max(words, key=len)


def _longest_attack(): return _widest_of([r['name'] for r in attack_rows()], 'menu.codex.attack_name')


def _states():
    """What can fill `{state}` in the Loadout's focus line (P2C-16, P2C-43 (a)): Owned, Equipped, or the lock sentence
    `menu.loadout.mount_lock` with a lord's name."""
    _load(); names._load()
    out = [_rows[k]['text'] for k in ('menu.loadout.owned', 'menu.loadout.equipped') if k in _rows]
    lords = [names.name(i) for i in names.ids() if names.get(i)['row'].get('kind and role', '').split(':')[0] == 'Lord']
    if 'menu.loadout.mount_lock' in _rows: out += [_resolve(_rows['menu.loadout.mount_lock']['text'], {'lord': l}, 'menu.loadout.mount_lock') for l in lords]
    return out


def _longest_state(): return _widest_of(_states(), 'menu.loadout.mount_line')


#   (placeholder names, longest value or a function that reads it from the plan, what the row says, the ruling,
#    the table's value the ruling replaces or None for a new row)
PENDING_PH = [
    (('charges',), '9', 'Charges left of a card tool: Reroll, Banish, Hold (`starting_rerolls` and `extra_reroll_charges`, `starting_banishes`, `starting_holds`; 2 at most today). '
                        'One digit is the bound: a setting that lets a tool hold ten charges is a layout change, and the level up layouts are linted again.', 'N17 (1)', None),
    (('xp',), '9,999', 'Skip\'s experience: `skip_xp_share` of the level\'s cost, 2,551 at run level 199; four digits hold to about run level 400.', 'N17 (3)', '99,999'),
    (('base_weapon', 'base_weapon_a', 'base_weapon_b'), _longest_base_weapon, 'A base weapon a relic evolves', 'RULINGS-G2 P2-60', None),
    (('state',), _longest_state, 'A mount\'s state in the Loadout\'s focus line: `menu.loadout.owned`, `menu.loadout.equipped`, or the lock sentence `menu.loadout.mount_lock` with its lord', 'RULINGS-G2 P2C-43 (a)', None),
    (('attack',), _longest_attack, 'An attack\'s shown name, as `ENEMIES-elites.md` and `ENEMIES-lords.md` write it in the head of its card (`GAME-PLAN-catalogue.md`, Attacks, holds them by ID)', 'RULINGS-G2 P2C-43 (d); the spelling `Judgement` is P2C-61 (b), and the cards of `ENEMIES-elites.md` still write `Judgment` until that row of the plan is made', None),
    (('goal',), _longest_goal, 'An achievement\'s goal sentence: its line `achievement.<id>.task` with the count filled (`strings.goal(id)`)', 'RULINGS-G2 P2-54 (SHARED S11)', None),
    (('pack',), 'Sample pack of 25 letters', "A pack's name, from the pack list: 2 to 25 characters. No pack is named yet; `Sample pack of 25 letters` is the sample the check counts with. A pack's name and its one line (45 characters at most) are data of the pack list, not keys", 'RULINGS-G2 P2C-184 (j), (l)', None),
]

# A placeholder row whose words (its last cell) a ruling changed, its value unchanged: (name, the cell the ruling
# replaces, the ruled cell, the ruling). pending() lists it as 'placeholder meaning' until the file carries it.
PENDING_PH_MEANING = [
    ('clock', 'Wave clock, minutes and seconds (`BALANCE.md`, level length)', 'Wave clock, two digits of minutes and two of seconds', 'RULINGS-G2 P2C-106 (a)'),
]


def _achievement_cases():
    """One case for each achievement: its goal, and the count it ends at (`{done}` at its most is `{count}`)."""
    _load(); out = []
    for k in _order:
        m = re.fullmatch(r'achievement\.([a-z0-9_]+)\.task', k)
        if m: t = _target(k) or '1'; out.append({'goal': goal(m.group(1)), 'done': t, 'count': t})
    return out


def _reward_cases():
    """One case for each achievement's reward: the shown name of its Reward ID (the catalogue's achievements table)."""
    names._load(); out = []
    for i in names.ids():
        rid = (names.get(i)['row'].get('reward id') or '').strip('` ')
        if i.startswith('achievement_') and rid:
            try: out.append({'look': names.name(rid)})
            except KeyError: pass
    return out


BALANCE_FILE = os.path.join(REPO, 'game-plan', 'BALANCE.md')
_UP_RANKS = 5          # STATED `BALANCE.md`, Permanent upgrades: "Ten kinds with five ranks each"
_UP_PCT = ('up_damage', 'up_health', 'up_attack_speed', 'up_area', 'up_mount_speed', 'up_pickup', 'up_xp', 'up_gold')        # the eight kinds its table writes in percent


def upgrade_worths():
    """The worth of one rank of each permanent upgrade: `BALANCE.md`, the settings row "Worth of each permanent rank"
    (ten IDs in its first cell, ten numbers in its second). -> ({id: worth}, the row's line number)"""
    with open(BALANCE_FILE, encoding='utf-8') as f:
        for no, line in enumerate(f, 1):
            c = [x.strip() for x in line.strip().strip('|').split('|')]
            if len(c) >= 3 and c[2].startswith('Worth of each permanent rank'):
                ids = re.findall(r'`(up_\w+)`', c[0]); nums = [x.strip() for x in c[1].split(',')]
                if len(ids) == len(nums) and ids: return {i: float(n) for i, n in zip(ids, nums)}, no
    raise KeyError(f'no row "Worth of each permanent rank" in {BALANCE_FILE}')


def _upgrade_cases(blank, kinds, form):
    """A function -> one case for each value a rank (1 to five) of these kinds can show: rank times the kind's worth."""
    def cases():
        w = upgrade_worths()[0]; seen = []
        for k in kinds:
            for r in range(1, _UP_RANKS + 1):
                v = form(r * w[k])
                if v not in seen: seen.append(v)
        return [{blank: v} for v in sorted(seen, key=float, reverse=True)]          # the full rank first: the figures are of one width, and a tie goes to the first
    return cases


def _mount_line_cases():
    """One case for each state a mount can show: Owned and Equipped for all nine, and the lock sentence with the lord
    of the mount's own row (the Stable table, column Opened by: `First clear LA1 level 10, Castellan Vane`)."""
    _load(); names._load(); out = []
    own = [_rows[k]['text'] for k in ('menu.loadout.owned', 'menu.loadout.equipped') if k in _rows]
    for i in names.of('mount'):
        nm = names.name(i); m = re.search(r'level \d+, (.+?)\s*$', names.get(i)['row'].get('opened by', ''))
        out += [{'mount': nm, 'state': s} for s in own]
        if m and 'menu.loadout.mount_lock' in _rows: out.append({'mount': nm, 'state': _resolve(_rows['menu.loadout.mount_lock']['text'], {'lord': m.group(1)}, 'menu.loadout.mount_lock')})
    return out


_CODEX_TABLES = ('Armoury and build IDs', 'Relics')
def _entry_name_cases():
    """One case for each thing the Codex gives an entry: the Armoury's (the catalogue's `Armoury and build IDs` and
    `Relics` tables) and the Bestiary's 176 bodies (its tables `LA1:` to `LA8:`), the name in capitals."""
    names._load(); seen = []
    for i in names.ids():
        t = names.get(i)['table']
        if t in _CODEX_TABLES or re.match(r'LA\d: ', t):
            n = names.name(i).upper()
            if n not in seen: seen.append(n)
    return [{'item_caps': n} for n in seen]


# RULINGS-G2 Part 2 corrections 1, P2C-24: a key's longest value is its own where a rule or a measure bounds it.
# No bound without one: a writer who wants a bound mails the rule's file and line.
#   (key, {blank: value}, or a function -> [{blank: value}] (the cases the plan allows; their blanks are tied),
#    the rule or the measure that bounds it, the ruling)
# Used by longest() and by the lint's --longest (measure.widest_fill) until the text file's row carries the bound in
# its last cell, as `Longest: `{blank}` `value``; a case function reads the plan's own tables and stays.
_HUD_M = 'MEASURED by the HUD writer on the plan\'s model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026)'          # its table: dk_compose/out/hud/look/VALUES.md
_HUD_STEP = 'past them the numeral steps down to `fine` Bold (RULINGS-G2 P2C-23 (a))'
KEY_LONGEST = [
    ('run.hud.level', {'run_level': '99'}, f'No rule caps the run level. {_HUD_M}: the largest seen is 48. Two digits are laid for; {_HUD_STEP}.', 'RULINGS-G2 P2C-23 (a), P2C-24'),
    ('run.hud.health', {'hp': '200', 'max_hp': '200'}, 'STATED `BALANCE-build.md` line 40: `max_health_mult_cap` = 2.00, times `knight_health` = 100 (`BALANCE.md` line 69).', 'RULINGS-G2 P2C-23 (a), P2C-24'),
    ('run.hud.gold', {'gold': '99,999'}, f'No rule caps gold in a run. {_HUD_M}: the largest seen is 6,190. Five digits are laid for; {_HUD_STEP}.', 'RULINGS-G2 P2C-23 (a), P2C-24'),
    ('run.hud.kills', {'kills': '99,999'}, f'No rule caps kills in a run. {_HUD_M}: the largest seen is 11,578. Five digits are laid for; {_HUD_STEP}.', 'RULINGS-G2 P2C-23 (a), P2C-24'),
    ('run.hud.levelups_waiting', {'n': '9'}, f'No rule caps the count. {_HUD_M}: the largest seen is +2, from one boss. One digit is laid for.', 'RULINGS-G2 P2C-23 (a), P2C-24'),
    ('run.chest.gold', {'amount': '9,999'}, 'MEASURED by Project Planner in `BALANCE.md` (lines 398, 404, 406, 410, 110; the lead\'s mail of 12:51 AM MT, Dec 2, 2026): the most one chest pays is '
     '(250 + 300 + 5 x 25) x 2.75 x 1.30 = 2,413 gold (a chest of five, a caught Runner\'s war chest, five items with no legal rank, land 8, Gold gain at rank 5). Four digits are laid for. '
     'The bound is the chest\'s alone: a run\'s total on the same block takes the bound its caller names.', 'P2C-24, P2C-194'),
    ('run.chest.redraw', {'n': '9'}, 'STATED `BALANCE.md` line 1046: `chest_redraw_charges` = 1. One digit is the bound: a setting of ten or more is a layout change.', 'RULINGS-G2 P2C-24'),
    ('menu.store.achievement_task', _achievement_cases, 'The goal and the count are one achievement\'s: the rows `achievement.<id>.task` and their counts (section 15); `{done}` ends at `{count}`.', 'RULINGS-G2 P2C-24'),
    ('menu.loadout.mount_line', _mount_line_cases, 'STATED `GAME-PLAN-catalogue.md`, the Stable table, column Opened by: a locked mount names its own lord; an owned one reads `menu.loadout.owned` or `menu.loadout.equipped`.', 'RULINGS-G2 P2C-43 (a), P2C-24'),
    ('menu.codex.entry_name', _entry_name_cases, 'STATED `GAME-PLAN-catalogue.md`: a Codex entry is a row of `Armoury and build IDs`, `Relics` or the Bestiary\'s eight land tables; a look is not an entry.', 'RULINGS-G2 P2C-43 (c), P2C-24'),
    ('menu.upgrades.value_pct', _upgrade_cases('pct', _UP_PCT, lambda x: str(int(round(x * 100)))), 'STATED `BALANCE.md` lines 97 to 110 (Permanent upgrades) and line 1014 (the row "Worth of each permanent rank"): five ranks, rank times the kind\'s worth; no percent kind passes +50% (Health, Pickup range).', 'RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)'),
    ('menu.upgrades.value_armour', _upgrade_cases('s', ('up_armour',), lambda x: f'{x:.1f}'), 'STATED `BALANCE.md` line 103 and line 1014: Armour is 0.6 a rank, 3.0 at rank 5.', 'RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)'),
    ('menu.upgrades.value_healing', _upgrade_cases('s', ('up_healing',), lambda x: f'{x:.1f}'), 'STATED `BALANCE.md` line 104 and line 1014: Healing is +0.1 a second a rank, +0.5 at rank 5.', 'RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)'),
    ('run.result.survival_bonus', {'n': '3'}, 'STATED `BALANCE.md` line 1007: `quarter_bonus_marks` are three, a quarter, a half and three quarters of the level\'s length; a clear pays the three it has passed.',
     'RULINGS-G2 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)'),
    ('run.result.damage_dps', {'dps': '9,999'}, 'No rule caps it. MEASURED in the plan, `BALANCE.md` line 162, the model\'s arithmetic: the whole build\'s ceiling, all six weapons evolved with all upgrades, is 3,960 crowd DPS, and one weapon is a share of it; '
     'the largest in the sample runs of lines 705 to 722 is 103. Four digits are laid for.', 'RULINGS-G2 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)'),
    ('run.revive.subline', {'pct': '50', 'n': '1'}, 'STATED `BALANCE.md` line 117: one revive in every run, back on the field at 50% health; line 1019: `revive_health` 0.50; line 1047: `revive_charges` 1; `SCREENS-run.md` line 1086 gives the same line. '
     'The prompt is shown only while a revive is left. Two digits and one digit are laid for: 100% or ten revives is a layout change.', 'RULINGS-G2 P2C-24 (asked by the Results writer, Dec 1, 2026, for P2C-100 (a))'),
    ('menu.achievements.reward', _reward_cases, 'STATED `GAME-PLAN-catalogue.md` lines 160 to 168, column Reward ID: the nine rewards an achievement gives.', 'RULINGS-G2 P2C-24'),
]
_BOUND = re.compile(r'Longest: ((?:`\{\w+\}` `[^`]*`(?:, | and )?)+)')


def key_longest(key):
    """P2C-24: the bound of a key's own longest values, or None.
    -> dict(cases=[{blank: value}], bound, ruling, landed (the text file's row carries it), source)"""
    r = get(key); m = _BOUND.search(r.get('fills') or '') if r['kind'] == 'text' else None
    ent = next((e for e in KEY_LONGEST if e[0] == key), None)
    if m:
        case = dict(re.findall(r'`\{(\w+)\}` `([^`]*)`', m.group(1)))
        return dict(cases=[case], bound=r['fills'], ruling=ent[3] if ent else None, landed=True, source='the text file')
    if ent is None and r['kind'] == 'text' and re.fullmatch(r'achievement\.[a-z0-9_]+\.task', key) and '{count}' in (r.get('text') or '') and _target(key):
        # the lead's mail of 3:05 AM MT, Dec 2, 2026, point 8 (asked by the Codex writer, 2:31 AM MT): a deed's task line takes the deed's own target
        return dict(cases=[{'count': _target(key)}], bound=r['fills'], ruling="P2C-24; the lead's mail of 3:05 AM MT, Dec 2, 2026, point 8", landed=True, source='the text file')
    if ent is None or not _pending_on: return None
    spec = ent[1]; cases = [dict(c) for c in spec()] if callable(spec) else [dict(spec)]
    landed = callable(spec) and 'Longest:' in (r.get('fills') or '')
    return dict(cases=cases, bound=ent[2], ruling=ent[3], landed=landed, source='the plan\'s tables' if callable(spec) else 'strings.KEY_LONGEST') if cases else None


# The Banish prompt's two bodies end with a full stop, as the file's other prompt bodies do (the lead's mail of 8:21 PM MT, Dec 1, 2026;
# PROPOSAL of the text tools builder for the first of the two, the twin of the one the lead named). No line turns for it in the rows' rooms.
_STOP = "the lead's mail of 8:21 PM MT, Dec 1, 2026"
PENDING_TEXT['run.card.banish_new'] = ('Remove {item} from choices for this run', 'Remove {item} from choices for this run.', _STOP, {})
PENDING_TEXT['run.card.banish_carried'] = ('Keep {item}, but it cannot gain more ranks from cards or chests this run', 'Keep {item}, but it cannot gain more ranks from cards or chests this run.', _STOP, {})
# The game's name never breaks across two lines: a no-break space (U+00A0) stands between `Dusk` and `Knight` in every string that carries
# the name (the lead's mail of 9:12 PM MT, Dec 1, 2026, a PROPOSAL of Project Planner seen on `menu.save.import_newer`).
_NAME = "the lead's mail of 9:12 PM MT, Dec 1, 2026"
# Words the system draws, not the game (key -> why, and who ruled it): they never take the game's Text size, so the fit list
# (measure.fit_all) judges them at 100% alone, whatever `scales` the layout that shows them carries.
SYSTEM_TEXT = {'menu.app.name': "the name under the icon is the system's label; it never takes the game's Text size (the lead's mail of 9:31 PM MT, Dec 1, 2026)"}
for _k, _was in (('menu.app.name', 'Dusk Knight'),
                 ('menu.save.import_newer', 'This code is from a newer version of Dusk Knight. Update the game to use it. Your save has not changed.'),
                 ('menu.save.other_tab', 'Dusk Knight is open in another tab')):
    assert _k not in PENDING_TEXT and _was.count('Dusk Knight') == 1
    PENDING_TEXT[_k] = (_was, _was.replace('Dusk Knight', 'Dusk\u00a0Knight'), _NAME, {})
# NO-BREAK-SPACES begin (generated)
# A no-break space (U+00A0) stands between a figure and the unit that follows it (`gold`, `XP`, `DPS`, `s`, `health`, `degrees`),
# and between a word that names a figure and the figure (`Level`, `Rank`, `rank`, `Phase`, `Stage`, `LEVEL`). A progress of the form
# figure, `of`, figure is one group, with no-break spaces from its first figure to its last, and from the word that names it where
# one stands (`Phase 3 of 3`); `menu.store.achievement_task` holds its group already.
# Rulings: a the lead's mail of 9:43 PM MT, Dec 1, 2026 (point 3); b the lead's mail of 10:02 PM MT, Dec 1, 2026; c the lead's mail of 10:22 PM MT, Dec 1, 2026 (points 1, 2 and 4).
# (key, the words, the groups with plain blanks, the ruling): every blank of a group becomes U+00A0.
# These keep the plain blank, for the no-break space would cost a line or miss the room: `menu.achievements.progress`.
_NBSP = {'d': "the lead's mail of 1:52 AM MT, Dec 2, 2026, point 4", 'a': "the lead's mail of 9:43 PM MT, Dec 1, 2026", 'b': "the lead's mail of 10:02 PM MT, Dec 1, 2026", 'c': "the lead's mail of 10:22 PM MT, Dec 1, 2026", 'ab': "the lead's mails of 9:43 PM and 10:02 PM MT, Dec 1, 2026", 'ac': "the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026", 'bc': "the lead's mails of 10:02 PM and 10:22 PM MT, Dec 1, 2026"}
for _k, _was, _gs, _r in (
        ('run.hud.level', 'Level {run_level}', ('Level {run_level}',), 'a'),
        ('run.card.rank_change', 'Rank {from} to {to}', ('Rank {from}',), 'a'),
        ('run.card.fallback_gold_text', 'Gain {amount} gold.', ('{amount} gold.',), 'a'),
        ('run.card.tool_skip_xp', '+{xp} XP', ('+{xp} XP',), 'a'),
        ('run.chest.rank_change', 'Rank {from} to {to}', ('Rank {from}',), 'a'),
        ('run.chest.choice_uses_evolve', 'Uses {weapon} at rank 5. {relic} stays.', ('rank 5.',), 'a'),
        ('run.pause.item_rank', 'Rank {rank}', ('Rank {rank}',), 'a'),
        ('run.pause.leave_end_desc', 'You keep {amount} gold. No survival or clear bonuses.', ('{amount} gold.',), 'ac'),
        ('run.pause.restart_desc', 'You keep {amount} gold. No survival or clear bonuses.', ('{amount} gold.',), 'ac'),
        ('run.pause.restart_kept', 'Kept {amount} gold from the last run.', ('{amount} gold',), 'a'),
        ('run.revive.subline', 'Rise with {pct}% health. Revives left this run: {n}', ('{pct}% health.',), 'ac'),
        ('run.result.damage_dps', '{dps} DPS', ('{dps} DPS',), 'a'),
        ('run.result.weapon_price', 'Buy it in the Store or Loadout for {price} gold.', ('{price} gold.',), 'a'),
        ('menu.main.land_line', '{land} • Level {level}', ('Level {level}',), 'a'),
        ('menu.resume.level', 'Level {level}', ('Level {level}',), 'a'),
        ('menu.abandon.body', 'You keep {amount} gold. No survival or clear bonuses.', ('{amount} gold.',), 'a'),
        ('menu.abandon.receipt', 'Run abandoned. {amount} gold kept.', ('{amount} gold',), 'a'),
        ('menu.map.lock_place', '{land} • Level 10', ('Level 10',), 'a'),
        ('menu.upgrades.rank', 'Rank {rank} of 5', ('Rank {rank} of 5',), 'ab'),
        ('menu.upgrades.single_revive_desc', 'A second life once in every run, in any fight, with {pct}% health.', ('{pct}% health.',), 'ac'),
        ('menu.upgrades.refund_body', 'You get {amount} gold back. All upgrade ranks and single purchases reset. Weapons and looks stay owned.', ('{amount} gold',), 'a'),
        ('menu.stable.trigger_2', 'Stage 2: that weapon reaches rank 3.', ('Stage 2:', 'rank 3.'), 'ac'),
        ('menu.codex.recipe_evolve', '{weapon} at rank 5 with {relic}', ('rank 5',), 'a'),
        ('menu.codex.recipe_fuse', '{weapon_a} and {weapon_b}, both at rank 5', ('rank 5',), 'a'),
        ('menu.codex.hint_evolve', 'A weapon at rank 5 and its relic, at a chest.', ('rank 5',), 'a'),
        ('menu.codex.hint_fuse', 'Two weapons at rank 5, at a chest.', ('rank 5,',), 'a'),
        ('menu.codex.found_where', 'Found on {land} • Level {level}', ('Level {level}',), 'a'),
        ('menu.codex.rank_note', 'Rank 5 and a chest', ('Rank 5',), 'a'),
        ('menu.settings.choice.delay_s', '{s} s', ('{s} s',), 'a'),
        ('card.stat.arc', 'Arc +{deg} degrees', ('+{deg} degrees',), 'ac'),
        ('card.stat.root', 'Root +{s} s', ('+{s} s',), 'a'),
        ('card.stat.bleed', 'Bleed +{s} s', ('+{s} s',), 'a'),
        ('card.stat.rot', 'Rot +{s} s', ('+{s} s',), 'a'),
        ('card.stat.lasts', 'Lasts +{s} s', ('+{s} s',), 'a'),
        ('card.stat.couch_time', 'Couches {s} s sooner', ('{s} s',), 'a'),
        ('card.stat.recharge', 'Shield back {s} s sooner', ('{s} s',), 'a'),
        ('card.relic.trolls_heart.mend', 'Heal {s} health a second', ('{s} health',), 'ac'),
        ('run.card.queue', '{from} of {to}', ('{from} of {to}',), 'b'),
        ('run.boss.phase', 'Phase {phase} of {phases}', ('Phase {phase} of {phases}',), 'bc'),
        ('run.result.achievement_moved', '{achievement}: {done} of {count}', ('{done} of {count}',), 'b'),
        ('run.defeat.ring_heading_lord', '{boss}, Phase {phase} of {phases}', ('Phase {phase} of {phases}',), 'bc'),
        ('menu.codex.bestiary_count', '{met} of {met_total} met', ('{met} of {met_total}',), 'b'),
        ('menu.codex.phases', 'Phase {phase} of {phases}', ('Phase {phase} of {phases}',), 'bc'),
        ('menu.achievements.count', '{granted} of {total}', ('{granted} of {total}',), 'b'),
        ('card.mutation.stage', 'Stage {n} of 3', ('Stage {n} of 3',), 'bc'),
        ('achievement.progress', '{done} of {count}', ('{done} of {count}',), 'b'),
        ('menu.land.level', 'LEVEL {level}', ('LEVEL {level}',), 'c'),
        ('menu.stable.trigger_3', 'Stage 3: that weapon evolves. A fusion counts for both its elements.', ('Stage 3:',), 'c'),
        ('menu.stable.trigger_1_fire', 'Stage 1: carry a Fire weapon.', ('Stage 1:',), 'c'),
        ('menu.stable.trigger_1_storm', 'Stage 1: carry a Storm weapon.', ('Stage 1:',), 'c'),
        ('menu.stable.trigger_1_steel', 'Stage 1: carry a Steel weapon.', ('Stage 1:',), 'c'),
        ('menu.stable.trigger_1_blight', 'Stage 1: carry a Blight weapon.', ('Stage 1:',), 'c'),
        ('menu.stable.trigger_1_frost', 'Stage 1: carry a Frost weapon.', ('Stage 1:',), 'c'),
        ('menu.stable.trigger_1_holy', 'Stage 1: carry a Holy weapon.', ('Stage 1:',), 'c'),
        ('run.ctrl.lost_body', 'Connect it again, or carry on with keys, mouse or touch. The run waits until you press a button.', ('carry on',), 'd'),):          # `on` stays with its verb: the line rule would send it down alone
    assert _k not in PENDING_TEXT; _now = _was
    for _g in _gs: assert _now.count(_g) == 1; _now = _now.replace(_g, _g.replace(' ', '\u00a0'))
    PENDING_TEXT[_k] = (_was, _now, _NBSP[_r], {})
# NO-BREAK-SPACES end
PENDING_TEXT['menu.store.achievement_task'][3]['goal'] = _goal_from_name      # a caller that still passes achievement=<the name> gets that achievement's goal
_pending_on = True; _ph_lazy = {}; _pending_seen = []; _old_used = {}


def set_pending(on):
    """on False: the text file as it stands, without PENDING (RULED_NEW's keys stay). Clears what was read."""
    global _pending_on, _rows
    _pending_on = bool(on); _rows = None; names._rows = None


def pending():
    """Every change a ruling made that the text file does not carry, or carries now: [dict(what ('new key', 'words',
    'placeholder row', 'placeholder value', 'placeholder meaning'), name, was, now, ruling, landed (the file carries it), line)]."""
    _phs(); out = [dict(what='new key', name=r['key'], was=None, now=r['text'], ruling=_rows[r['key']].get('new') or r['row'], landed=r['in_file'], line=_rows[r['key']]['line']) for r in ruled_new()]
    out += [dict(d) for d in _pending_seen]
    for key, spec, bound, ruling in KEY_LONGEST:          # P2C-24
        if key not in _rows: continue
        kl = key_longest(key) or {}
        out.append(dict(what='longest of a key', name=key, was=None, now=(', '.join(f'{{{b}}} {v}' for b, v in kl['cases'][0].items()) if len(kl.get('cases', ())) == 1 else f'{len(kl.get("cases", ()))} cases read from the plan'),
                        ruling=ruling, landed=bool(kl.get('landed')), line=_rows[key]['line'], bound=bound))
    for d in out:          # how often, in this run, a blank of the key was filled under its old name (the lint prints each: a note now, a failure once the file lands)
        if d['what'] in ('new key', 'words'): d['old_names_used'] = sum(n for (k, _o, _n), n in _old_used.items() if k == d['name'])
    return out


def old_names(key, vals):
    """[(old name, new name)]: the blanks of a pending key that these fills give under the old name only."""
    al = get(key).get('alias') or {}; out = []
    for new, old in al.items():
        o = 'achievement' if callable(old) else old
        if new not in vals and o in vals: out.append((o, new))
    return out


def old_names_used():
    """{(key, old name, new name): times} for this run."""
    return dict(_old_used)


def _phs():
    """The placeholder table with the pending rows read (a value read from the catalogue is read here, not in
    _load(): the names need the keys first)."""
    _load()
    if _ph_lazy:
        lazy = dict(_ph_lazy); _ph_lazy.clear()
        for nm, f in lazy.items():
            _ph[nm] = f()
            for d in _pending_seen:
                if d['what'] == 'placeholder row' and d['name'] == nm: d['now'] = _ph[nm]
    return _ph


def _load():
    global _rows, _order, _ph, _problems
    if _rows is not None: return
    rows = {}; order = []; ph = {}; problems = []; head = None; section = ''; body_room = None; rank = []; _ph_mean.clear(); _ph_line.clear()
    with open(TEXT_FILE, encoding='utf-8') as f: lines = f.read().split('\n')
    for n, line in enumerate(lines, 1):
        if line.startswith('#'): section = line.lstrip('#').strip(); head = None; continue
        if not line.startswith('|'):
            head = None; m = re.search(r'Room for the joined body: (\d+)/(\d+)/(\d+)', line)
            if m: body_room = (float(m.group(1)), float(m.group(2)), int(m.group(3)))
            continue
        c = _cells(line)
        if all(re.fullmatch(r':?-+:?', x) for x in c): continue
        if head is None: head = [x.lower() for x in c]; continue
        if head == ['key', 'weapon id', 'rank', 'lines and fills']:
            key = _uncode(c[0]) if c else None
            if key is None or len(c) != 4: problems.append((TEXT_FILE, n, 'rank card row not read: ' + line[:80])); continue
            if key in rows: problems.append((TEXT_FILE, n, f'key twice: {key} (first on line {rows[key]["line"]})')); continue
            parts = []
            for p in c[3].split(';'):
                m = re.fullmatch(r'`([a-z0-9_.]+)`((?: [a-z_]+=[0-9.,+-]+)*)(?: from `([A-Za-z0-9_]+)`)?', p.strip())
                if not m: problems.append((TEXT_FILE, n, f'{key}: part not read: {p.strip()[:60]}')); parts = None; break
                parts.append((m.group(1), dict(x.split('=') for x in m.group(2).split()), m.group(3)))
            if parts is None: continue
            rows[key] = dict(key=key, text=None, room=body_room, status='', fills=c[3], line=n, section=section, kind='rank_card',
                             parts=parts, weapon=c[1], rank=int(c[2]) if c[2].isdigit() else c[2])
            order.append(key); rank.append(key); continue
        if head[:2] == ['placeholder', 'longest value used in the check']:
            val = _uncode(c[1]) if len(c) > 1 else None
            names = re.findall(r'`\{(\w+)\}`', c[0])
            if val is None or not names: problems.append((TEXT_FILE, n, 'placeholder row not read')); continue
            for nm in names: ph[nm] = val; _ph_mean[nm] = c[2] if len(c) > 2 else ''; _ph_line[nm] = n
            continue
        if head[0] != 'key' or 'text' not in head: continue
        d = dict(zip(head, c)); key = _uncode(d.get('key', '')); txt = _uncode(d.get('text', ''))
        if key is None or txt is None or len(c) != len(head):
            problems.append((TEXT_FILE, n, 'key or text not in code marks, or wrong number of cells: ' + line[:80])); continue
        room = None; m = re.fullmatch(r'(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)\s*/\s*(\d+)', d.get('room', ''))
        if m: room = (float(m.group(1)), float(m.group(2)), int(m.group(3)))
        elif 'room' in head: problems.append((TEXT_FILE, n, f'room not read for {key}: {d.get("room", "")[:60]}'))
        if key in rows: problems.append((TEXT_FILE, n, f'key twice: {key} (first on line {rows[key]["line"]})')); continue
        rows[key] = dict(key=key, text=txt, room=room, status=d.get('status', ''), fills=d.get('fills', ''), line=n, section=section, kind='text')
        order.append(key)
    _ph_lazy.clear(); del _pending_seen[:]
    for key, (was, now_, ruling, alias) in PENDING_TEXT.items():          # words a ruling changed: used until the text file's words change
        r = rows.get(key); d = dict(what='words', name=key, was=was, now=now_, ruling=ruling, landed=False, line=r['line'] if r else None); _pending_seen.append(d)
        if r is None: problems.append((TEXT_FILE, 0, f'{key}: {ruling} changes its words, and the text file does not hold the key')); continue
        if r['text'] == now_: d['landed'] = True; continue
        if r['text'] != was:
            d['landed'] = True; problems.append((TEXT_FILE, r['line'], f'{key}: the file\'s words `{r["text"]}` are neither those {ruling} changed (`{was}`) nor those it ruled (`{now_}`); the file\'s are used')); continue
        if _pending_on: r['file_text'] = was; r['text'] = now_; r['pending'] = ruling; r['alias'] = dict(alias)
    for nms, val, meaning, ruling, was in PENDING_PH:
        for nm in nms:
            d = dict(what='placeholder row' if was is None else 'placeholder value', name=nm, was=was, now=None if callable(val) else val, ruling=ruling, landed=False, line=None, meaning=meaning)
            _pending_seen.append(d)
            if (was is None and nm in ph) or (was is not None and ph.get(nm) != was): d['landed'] = True; d['now'] = ph.get(nm); continue
            if not _pending_on: continue
            if callable(val): _ph_lazy[nm] = val
            else: ph[nm] = val
    for nm, was, now_, ruling in PENDING_PH_MEANING:          # the words of a placeholder's row: nothing reads them but the reader of the file
        d = dict(what='placeholder meaning', name=nm, was=was, now=now_, ruling=ruling, landed=False, line=_ph_line.get(nm)); _pending_seen.append(d)
        have = _ph_mean.get(nm)
        if have is None: problems.append((TEXT_FILE, 0, f'{{{nm}}}: {ruling} changes the words of its row, and the placeholder table does not hold it')); continue
        if have == now_: d['landed'] = True; continue
        if have != was: d['landed'] = True; problems.append((TEXT_FILE, _ph_line[nm], f'{{{nm}}}: the words of its row `{have}` are neither those {ruling} changed nor those it ruled'))
    for key, txt, room, row, after, what in RULED_NEW:          # a key a ruling created: used until the text file holds it
        if key in rows: continue
        mark = row if (row.startswith('RULINGS-') or ' of NEW-SMALL-RULINGS.md' in row) else f'RULINGS-6 {row}'          # a row that names its own file is not a row of RULINGS-6
        rows[key] = dict(key=key, text=txt, room=(float(room[0]), float(room[1]), int(room[2])) if room else None, status=f'PROPOSAL ({mark})', fills=what,
                         line=None, section='new by a ruling, not in the text file yet', kind='text', new=mark)
        if key in _NEW_ALIAS and _pending_on: rows[key]['alias'] = dict(_NEW_ALIAS[key])
        order.append(key)
    global _retired_in_file
    _retired_in_file = {k: rows[k]['line'] for k in RETIRED if k in rows}
    for k in _retired_in_file: del rows[k]; order.remove(k)          # a retired key is not a key any more
    _rows, _order, _ph, _problems = rows, order, ph, problems
    for key in rank:          # a rank card body: each part is a stat key filled at the start value
        r = rows[key]; ls = []
        for sk, vals, setting in r['parts']:
            if sk not in rows or rows[sk]['kind'] != 'text': problems.append((TEXT_FILE, r['line'], f'{key}: stat key {sk} has no text')); continue
            try: ls.append(_resolve(rows[sk]['text'], vals, sk))
            except Unfilled as e: problems.append((TEXT_FILE, r['line'], f'{key}: {e}'))
        r['lines'] = ls; r['text'] = '\n'.join(ls)
        if r['room'] is None: problems.append((TEXT_FILE, r['line'], f'{key}: no room found for rank card bodies'))


def get(key):
    _load()
    if key in RETIRED:
        use, ruling = RETIRED[key]
        raise RetiredKey(f'key "{key}" is retired by {ruling}: use "{use}"' if use else f'key "{key}" is retired by {ruling} and no key takes its place: {RETIRED_WHY[key]}')
    if key not in _rows: raise UnknownKey(f'no key "{key}" in {TEXT_FILE}')
    return dict(_rows[key])


def text(key): return get(key)['text']


SENTENCE_LINES_MARK = 'Each sentence starts a line'          # the mark, in the Fills cell of the key's row in the text file
SENTENCE_LINES = {'run.teach.first_chest': "the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6"}          # marked here until the text file's row carries the mark


def sentence_lines():
    """The words of every key that carries the mark of the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6 (one key, by a mark
    in the text file's row): "a text of sentences that does not hold one sentence a line starts each sentence on a new line
    and breaks inside by the line rule". -> a frozenset of the words, blanks plain. measure.by_sentence() asks it by the
    words, so the mark serves a text with no blank to fill (PROPOSAL of the text tools builder: `run.teach.first_chest` has none)."""
    _load()
    return frozenset(re.sub(r'[ \u00a0]+', ' ', r['text'].replace('\u2060', '')).strip() for k, r in _rows.items()
                     if r.get('text') and '{' not in r['text'] and (k in SENTENCE_LINES or SENTENCE_LINES_MARK in (r.get('fills') or '')))


def ruled_new():
    """The keys of RULED_NEW: [dict(key, text, room, row, after, what, in_file, file_text, tx6)]. in_file: the text
    file holds the key now (then its row is the one get() gives; file_text is its words there). tx6: its room is
    one of TX6_ROOMS (read from the layout that draws the key), not its ruling row's."""
    _load(); out = []
    for key, txt, room, row, after, what in RULED_NEW:
        r = _rows[key]; inf = r.get('new') is None
        out.append(dict(key=key, text=txt, room=room, row=row, after=after, what=what, in_file=inf, file_text=r['text'] if inf else None, tx6=key in TX6_ROOMS))
    return out


def retired():
    """-> {old key: dict(use (the key that takes its place, None where none does), ruling, why (where none does),
    line (its row in the text file, None once the row is gone))}"""
    _load(); return {k: dict(use=v[0], ruling=v[1], why=RETIRED_WHY.get(k), line=_retired_in_file.get(k)) for k, v in RETIRED.items()}


def keys(): _load(); return list(_order)


def placeholders(): return dict(_phs())


def problems(): _load(); names._load(); return list(_problems) + list(names._problems)


def _plural_end(s, i):
    """s[i] is '{'; return the index after its matching '}'."""
    d = 0
    for j in range(i, len(s)):
        if s[j] == '{': d += 1
        elif s[j] == '}':
            d -= 1
            if d == 0: return j + 1
    raise Unfilled(f'bracket never closed in: {s}')


_PL = re.compile(r'\{(\w+),\s*plural,')


def _forms(body):
    """'one {a} other {b}' -> {'one': 'a', 'other': 'b'}"""
    out = {}; i = 0
    while i < len(body):
        m = re.compile(r'\s*(=\d+|\w+)\s*').match(body, i)
        if not m or m.end() >= len(body) or body[m.end()] != '{': break
        e = _plural_end(body, m.end()); out[m.group(1)] = body[m.end() + 1:e - 1]; i = e
    return out


def _num(v):
    try: return float(str(v).replace(',', ''))
    except ValueError: return None


def _resolve(s, vals, key, pick=None):
    """Fill plurals then plain placeholders. pick: None = by value, else a function (forms, var) -> form text."""
    out = ''; i = 0
    while True:
        m = _PL.search(s, i)
        if not m: out += s[i:]; break
        out += s[i:m.start()]; e = _plural_end(s, m.start()); var = m.group(1); forms = _forms(s[m.end():e - 1])
        if pick: form = pick(forms, var)
        else:
            if var not in vals: raise Unfilled(f'{key}: placeholder {{{var}}} was not given (plural)')
            n = _num(vals[var]); form = forms.get(f'={int(n)}') if n is not None and n == int(n) else None
            if form is None: form = forms.get('one') if n == 1 and 'one' in forms else forms.get('other')
            if form is None: raise Unfilled(f'{key}: plural has no form for {vals[var]}')
        out += _resolve(form.replace('#', '{' + var + '}'), vals, key, pick); i = e

    def sub(m):
        if m.group(1) not in vals: raise Unfilled(f'{key}: placeholder {{{m.group(1)}}} was not given')
        return str(vals[m.group(1)])
    return re.sub(r'\{(\w+)\}', sub, out)


def fill(key, **vars):
    """The words with every placeholder filled. A rank card body takes no fills (it is filled at the start values)."""
    r = get(key)
    return r['text'] if r['kind'] == 'rank_card' else joiner(_resolve(r['text'], _alias(r, vars), key))


WJ = '\u2060'
_DASH_NB = re.compile('([-\u2010\u2012\u2013\u2014])(?=\u00a0)')


def joiner(s):
    """A word joiner (U+2060) after a dash that a no-break space follows (the lead's mail of 10:22 PM MT, Dec 1, 2026, point 5):
    `• –` + U+2060 + no-break space + `of 176` stays one group. Chromium 159 ends a line after a hyphen or an en dash even
    where a no-break space follows (MEASURED by the text tools builder, 10:06 PM MT, Dec 1, 2026); the joiner forbids it.
    It has no width and draws nothing (dk/tests/test_joiner.py reads that in the browser); dk/measure.py counts it so.
    The dashes: hyphen-minus, U+2010, U+2012, the en dash U+2013, the em dash U+2014. Words that hold the joiner already are left."""
    return _DASH_NB.sub(lambda m: m.group(1) + WJ, s)


def _alias(r, vals):
    """While a key's new words are pending, a fill given under the placeholder's old name still fills it (so a
    module written for `Reroll {n}` holds through the change). It ends when the file carries the new words."""
    al = r.get('alias')
    if not al: return vals
    vals = dict(vals)
    for new, old in al.items():
        if new in vals: continue
        v = old(vals) if callable(old) else vals.get(old); o = 'achievement' if callable(old) else old
        if v is not None: vals[new] = v; _old_used[(r['key'], o, new)] = _old_used.get((r['key'], o, new), 0) + 1
    return vals


def used(key):
    """The placeholder names a key's text holds, in order."""
    r = get(key); out = []
    for nm in re.findall(r'\{(\w+)[,}]', r['text'] if r['kind'] == 'text' else ''):
        if nm not in out: out.append(nm)
    return out


def longest(key, **override):
    """Each placeholder at its longest value (the placeholder table); a plural in its longest form (most characters
    after filling). override: other values for some placeholders, e.g. longest(key, look='Black and white dye, quartered')."""
    r = get(key)
    if r['kind'] == 'rank_card': return r['text']
    vals = dict(_phs()); pick_form = lambda forms, var, v: max(forms.values(), key=lambda f: len(_resolve(f.replace('#', '{' + var + '}'), v, key, pick=lambda fo, v2: max(fo.values(), key=len))))
    kl = key_longest(key)
    if kl:          # P2C-24: the key's own longest values; of several cases the one with the most letters (the lint takes the widest: measure.widest_fill)
        try: vals.update(max(kl['cases'], key=lambda c: len(_resolve(r['text'], dict(vals, **c), key, pick=lambda forms, var: pick_form(forms, var, dict(vals, **c))))))
        except Unfilled: vals.update(kl['cases'][0])
    vals.update(_alias(r, override))
    return _resolve(r['text'], vals, key, pick=lambda forms, var: max(forms.values(), key=lambda f: len(_resolve(f.replace('#', '{' + var + '}'), vals, key, pick=lambda fo, v: max(fo.values(), key=len)))))


def find(text):
    _load(); return [k for k in _order if _rows[k]['kind'] == 'text' and _rows[k]['text'] == text]


class _Names:
    """Named things: id -> shown name. Sources are listed at the top of this file."""
    def __init__(self): self._rows = None; self._order = []; self._problems = []

    def _load(self):
        if self._rows is not None: return
        rows = {}; order = []; problems = []

        def add(i, nm, fpath, n, table, row):
            if i in rows:
                if rows[i]['name'] != nm: problems.append((fpath, n, f'id {i} has two names: "{rows[i]["name"]}" (line {rows[i]["line"]}) and "{nm}"'))
                else: rows[i].setdefault('also', []).append((os.path.basename(fpath), n))
                return
            rows[i] = dict(id=i, name=nm, line=n, file=os.path.basename(fpath), table=table, row=row); order.append(i)

        head = None; section = ''
        with open(CATALOGUE_FILE, encoding='utf-8') as f: lines = f.read().split('\n')
        for n, line in enumerate(lines, 1):
            if line.startswith('#'):
                section = line.lstrip('#').strip(); head = None
                m = re.fullmatch(r'(LA\d+): (.+)', section)
                if m: add(m.group(1), m.group(2), CATALOGUE_FILE, n, 'Lands (headings)', {})
                continue
            if not line.startswith('|'): head = None; continue
            c = _cells(line)
            if all(re.fullmatch(r':?-+:?', x) for x in c): continue
            if head is None: head = [x.lower() for x in c]; continue
            # an id column is one whose header ends in " id" or is "id"; its name is the next column with "name" in it
            pairs = []
            for j, h in enumerate(head):
                if h == 'id' or (h.endswith(' id') and h not in ('reward id',)):
                    k = next((q for q in range(j + 1, len(head)) if 'name' in head[q]), None)
                    if k is not None: pairs.append((j, k))
            if not pairs: continue
            if len(c) != len(head): problems.append((CATALOGUE_FILE, n, 'wrong number of cells: ' + line[:80])); continue
            d = dict(zip(head, c))
            for j, k in pairs:
                i = c[j].strip('`').strip(); nm = c[k].strip('`').strip()
                if not re.fullmatch(r'[A-Za-z0-9_]+', i) or not nm: problems.append((CATALOGUE_FILE, n, f'id or name not read ({head[j]}): ' + line[:80])); continue
                add(i, nm, CATALOGUE_FILE, n, section, d)
        # relics: BALANCE-build.md, first cell "`relic_x` / Name"
        try:
            with open(BUILD_FILE, encoding='utf-8') as f:
                for n, line in enumerate(f.read().split('\n'), 1):
                    m = re.match(r'\| `(relic_[a-z0-9_]+)` / ([^|]+?) \|', line)
                    if m: add(m.group(1), m.group(2).strip(), BUILD_FILE, n, 'Relics', {})
        except OSError as e: problems.append((BUILD_FILE, 0, f'relic names not read: {e}'))
        # mutation stages: GAME-PLAN-text.md, keys card.mutation.<id>.name
        _load()
        for k in _order:
            m = re.fullmatch(r'card\.mutation\.(mutation_[a-z0-9_]+)\.name', k)
            if m: add(m.group(1), _rows[k]['text'], TEXT_FILE, _rows[k]['line'], 'Mutation stages', {})
        self._rows, self._order, self._problems = rows, order, problems

    def get(self, id):
        self._load()
        if id not in self._rows: raise UnknownKey(f'no id "{id}" in {CATALOGUE_FILE} (nor a relic in BALANCE-build.md, nor a mutation stage in GAME-PLAN-text.md)')
        return dict(self._rows[id])

    def name(self, id): return self.get(id)['name']

    def find(self, name): self._load(); return [i for i in self._order if self._rows[i]['name'] == name]

    def ids(self): self._load(); return list(self._order)

    def longest(self, prefix=''):
        """The id with the longest name (most characters) among ids that start with prefix."""
        self._load(); c = [i for i in self._order if i.startswith(prefix)]
        return max(c, key=lambda i: len(self._rows[i]['name'])) if c else None

    def of(self, placeholder):
        """The ids whose names can fill a placeholder of the text file, where the tables say so: weapon, item,
        relic, look, mount, achievement, land, stage, lord. Else an empty list."""
        self._load(); t = lambda *tabs: [i for i in self._order if self._rows[i]['table'] in tabs]
        kind = lambda *w: [i for i in self._order if self._rows[i]['row'].get('kind and role', '').split(':')[0] in w]
        weapon = t('Weapons', 'Armoury and build IDs')
        base = []          # the base weapons: the Base ID column of "Armoury and build IDs" (a relic evolves one of these; RULINGS-G2 P2-60)
        for i in self._order:
            b = self._rows[i]['row'].get('base id', '').strip('`').strip() if self._rows[i]['table'] == 'Armoury and build IDs' else ''
            if b and b in self._rows and b not in base: base.append(b)
        return {'base_weapon': base, 'base_weapon_a': base, 'base_weapon_b': base, 'weapon': weapon, 'weapon_a': weapon, 'weapon_b': weapon, 'relic': t('Relics'), 'item': weapon + t('Relics'),
                'look': t('Armour', 'Dyes', 'Banners', 'Card Frames', 'Horse Cloth'), 'mount': t('Stable'), 'mount_caps': t('Stable'),
                'achievement': t('Achievements'), 'land': t('Lands (headings)'), 'land_caps': t('Lands (headings)'),
                'stage': t('Mutation stages'), 'stage_b': t('Mutation stages'), 'lord': kind('Lord'),
                'base_boss': kind('Boss', 'Giant', 'Lord')}.get(placeholder, [])


names = _Names()


SPINE_FILE = os.path.join(REPO, 'game-plan', 'SPINE.md')


def _values(placeholder):
    """-> (words, where they were read). Words that can fill a placeholder: names by id (names.of), and for
    {boss}, {upgrade}, {rule}, {class}, {element} the lists the placeholder table points at (ruled by the lead,
    2:05 AM MT, Nov 30, 2026: these five are checked against the plan's names)."""
    _load(); names._load(); p = placeholder
    if p.endswith('_caps') and p not in ('land_caps', 'mount_caps'):      # RULINGS-5 TT5: {item_caps}, {class_caps} are the base words in capitals
        w, src = _values(p[:-5]); return [x.upper() for x in w], src + ', set in capitals (RULINGS-5 TT5)'
    txt = lambda pre, skip=(): [_rows[k]['text'] for k in _order if k.startswith(pre) and not k.endswith(skip) and _rows[k].get('kind', 'text') == 'text']
    if p == 'boss':
        kind = lambda *w: [names.name(i) for i in names.ids() if names.get(i)['row'].get('kind and role', '').split(':')[0] in w]
        b = kind('Boss'); return b + kind('Giant', 'Lord') + ['Dread ' + x for x in b], \
            'the boss, giant and lord names of `GAME-PLAN-catalogue.md`, and each boss name with Dread in front (`ENEMIES-bosses.md` line 96)'
    if p == 'upgrade':
        st = [names.name(i) for i in names.ids() if names.get(i)['table'] == 'Weapons' and 'starter' in names.get(i)['row'].get('opened by', '').lower()]
        # ruled by the lead, 2:23 AM MT, Nov 30: {upgrade} stands inside a sentence, so the capitals names are set in mixed case
        return st + [w.title() for w in txt('menu.upgrades.up_', ('_desc',)) + txt('menu.upgrades.single_', ('_desc', '_note'))], \
            'the starter weapons of `GAME-PLAN-catalogue.md` (Opened by: starter) and the upgrade names `menu.upgrades.up_*` and `menu.upgrades.single_*` of the text file, set in mixed case (ruled by the lead, 2:23 AM MT, Nov 30)'
    if p == 'attack': return [r['name'] for r in attack_rows()], 'the attack cards\' heads of `ENEMIES-elites.md` (named elites) and `ENEMIES-lords.md` (lords) (`strings.attack_rows`)'
    if p == 'state': return _states(), 'the text file\'s keys `menu.loadout.owned`, `menu.loadout.equipped` and `menu.loadout.mount_lock` with each lord\'s name'
    if p == 'goal': return _goals(), 'the text file\'s keys `achievement.<id>.task`, each with its count filled (`strings.goal`)'
    if p == 'rule': return txt('menu.codex.rule_la'), 'the text file\'s keys `menu.codex.rule_la2` to `_la8` (the catalogue has no land rule names)'
    if p == 'element': return txt('card.element.'), 'the text file\'s keys `card.element.*` (the catalogue has no table of elements)'
    if p == 'class':
        out = []
        try:
            with open(SPINE_FILE, encoding='utf-8') as f:
                for line in f:
                    m = re.match(r'- (Speed|Health classes|Damage classes)[^:]*: (.+)', line)
                    if m: out += [re.sub(r'\s*[\d.]+%?(\s*\(.*\))?$', '', w.strip(' .')).strip() for w in m.group(2).rstrip('.\n').split(',')]
        except OSError: pass
        return [w for w in out if w], 'the speed, health and damage class words of `SPINE.md` lines 121 to 123 (the catalogue has no class words)'
    return [names.name(i) for i in names.of(p)], 'names of `GAME-PLAN-catalogue.md` by id (`strings.names.of`)'


def values(placeholder):
    """The words the plan holds that can fill a placeholder (an empty list for a number or a free value)."""
    return list(_values(placeholder)[0])


def values_source(placeholder): return _values(placeholder)[1]

def main(argv):
    if argv:
        for k in argv:
            try: r = get(k); print(k, '->', r); print('   longest:', longest(k))
            except UnknownKey:
                try: print(k, '->', names.get(k))
                except UnknownKey as e: print(e); return 1
        return 0
    ks = keys(); rk = [k for k in ks if get(k)['kind'] == 'rank_card']; ps = problems()
    print(f'{TEXT_FILE}: {len(ks)} keys ({len(ks) - len(rk)} with words, {len(rk)} rank card bodies), {len(placeholders())} placeholders')
    import collections
    src = collections.Counter(names.get(i)['file'] for i in names.ids())
    print(f'names: {len(names.ids())} ids (' + ', '.join(f'{v} from {k}' for k, v in src.items()) + ')')
    print(f'rows not parsed: {len(ps)}')
    for p in ps: print('  ', os.path.basename(p[0]), 'line', p[1], p[2])
    return 1 if ps else 0


if __name__ == '__main__':
    import sys
    sys.exit(main(sys.argv[1:]))
