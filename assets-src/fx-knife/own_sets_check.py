"""THE KNIFE SHEET'S WORD AND FOLDERS OF OWN-ROW SETS, RUN ON STAND-IN WORDS (the keeper's row O2569, Dec 14, 2026).

WHY: tests/world/effects/line-end-sheet-own-sets.test.ts reads the TEXT of line_end_sheet.py; a read of text does not catch a
script that holds the words and does not do the thing. The two functions that decide where own-row sets lie, `own_word` (whether
the words after the window's open with `--caprow window`, and what is left) and `own_places` (the two folders), open nothing.
This script imports them and runs them on stand-in words. It stops (an assert) where an answer is otherwise than the lines
below say.

WHAT IT IS NOT: no proof of the hold on a window's own row, and no sheet. It does not run `main`: that the word is read after
the window's, and that the script stops where the records and the word do not agree, is the test's to read in the text. It
reads no file of the game but line_end_sheet.py and what that imports; it writes nothing.

PICK (row O2569, Dec 14, 2026; the plan and the kit say nothing of how the script of a working sheet is proved): a script of
its own beside the sheet's script and NO TEST, as row_said_check.py is. Undo: this file out; the test stands without it.

Run from the repository's root:
  python3 -B assets-src/fx-knife/own_sets_check.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import line_end_sheet as sheet  # noqa: E402

OTHER = 'a-stand-in-window'   # any word but the computer's: own_word asks only whether the window is the computer's
REST = ['a-stand-in-sha', 'a-stand-in-id']   # the words the script wants after its own: own_word hands them on unread
WORK, OUT = os.path.join('a-stand-in-folder', OTHER), os.path.join('a-stand-in-folder', 'sheet-' + OTHER)


def read(what, word, args, given, left):
    """One case of the word: whether it is given, and the words left."""
    before = list(args)
    got = sheet.own_word(word, args)
    assert got == (given, left), (what, got, (given, left), 'own_word answers otherwise')
    assert args == before, (what, args, before, 'own_word turned the words it was handed')
    print(f'{what}: given {got[0]}; left {got[1]}')


def stops(what, word, args):
    """One case of the word that must stop: an assert of the script's own, nothing else."""
    try:
        got = sheet.own_word(word, args)
    except AssertionError as stop:
        print(f'{what}: STOPS, as looked for: {stop.args[0][-1] if isinstance(stop.args[0], tuple) else stop.args[0]}')
        return
    raise AssertionError((what, got, 'own_word does not stop'))


read('the computer\'s window, no word', 'wide', list(REST), False, REST)
read('another window, no word', OTHER, list(REST), False, REST)
read('another window, the word and its value', OTHER, ['--caprow', 'window'] + REST, True, REST)
read('another window, the word after the words left and not before them', OTHER, REST + ['--caprow', 'window'], False, REST + ['--caprow', 'window'])
stops('the computer\'s window, the word and its value', 'wide', ['--caprow', 'window'] + REST)
stops('another window, the word with the computer\'s row for its value', OTHER, ['--caprow', 'computer'] + REST)
stops('another window, the word and no value', OTHER, ['--caprow'])

places = sheet.own_places(WORK, OUT)
assert places == (WORK + sheet.OWN_SETS, OUT + sheet.OWN_SETS), (places, 'own_places answers otherwise')
assert sheet.OWN_SETS and os.sep not in sheet.OWN_SETS, (sheet.OWN_SETS, 'the tail is empty or names a folder below')
assert len({WORK, OUT, places[0], places[1]}) == 4, (WORK, OUT, places, 'an own-row folder is one of the others')
assert os.path.dirname(places[0]) == os.path.dirname(WORK) and os.path.dirname(places[1]) == os.path.dirname(OUT), (places, 'an own-row folder does not stand beside the window\'s other')
print(f'the folders: the sets {WORK} and their sheet {OUT}; of the own row: the sets {places[0]} and their sheet {places[1]}')
print('ALL EIGHT CASES AS LOOKED FOR')
