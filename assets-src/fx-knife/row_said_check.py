"""THE KNIFE SHEET'S WORDS OF THE CAP ROW, RUN ON STAND-IN RECORDS (the keeper's row O2569, Dec 14, 2026).

WHY: tests/world/effects/line-end-sheet-own-row.test.ts reads the TEXT of line_end_sheet.py; a read of text does not catch a
script that holds the words and does not do the thing. The two functions that decide what the pages say of the cap row,
`rows_read` (which row every record says) and `row_said` (the pages' words), open no still and no file. This script imports
them and runs them on stand-in records: three sets whose `rideAs` says the computer's row; the window's own row by the rule;
a mix; nothing; and the computer's window. It stops (an assert) where an answer is otherwise than the lines below say.

WHAT IT IS NOT: no proof of the hold on a window's own row, and no sheet. The stand-in words are not the words of a ride: they
hold only what the script looks for (`cap row computer`, and the script's own OWN_ROW, which the test holds to the stills
tool's text). It reads no file of the game but line_end_sheet.py and what that imports; it writes nothing.

PICK (row O2569, Dec 14, 2026; the plan and the kit say nothing of how the script of a working sheet is proved): this is a
script of its own beside the sheet's script and NO TEST: the sheet's script is python and no test of the quick list runs it.
Undo: this file out; the test stands without it.

Run from the repository's root:
  python3 -B assets-src/fx-knife/row_said_check.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import line_end_sheet as sheet  # noqa: E402

OTHER = 'a-stand-in-window'   # any word but the computer's: the two functions ask only whether the window is the computer's
WHERE = 'the stand-in window'
COMPUTER = 'a stand-in record, cap row computer, and no more'
OWN = 'a stand-in record, cap row stand-in ' + sheet.OWN_ROW + ', and no more'
BOTH = 'a stand-in record, cap row computer ' + sheet.OWN_ROW + ', and no more'   # a window whose own row by the rule IS the computer's
LIMIT_SAID = 'THE LIMIT OF THE RIDE ON THIS WINDOW'
OWN_SAID = 'THE ROW OF THE RIDE ON THIS WINDOW'


def recs_of(before, after, none):
    """Three stand-in records as the script holds them: for each set (the record, its stills); None leaves rideAs out."""
    given = {'before': before, 'after': after, 'none': none}
    assert tuple(given) == sheet.SETS, (sheet.SETS, 'the script names other sets than this check lays')
    return {name: ({} if words is None else {'rideAs': words}, []) for name, words in given.items()}


def asked(what, word, recs, limit, own, opens):
    """One case: the two answers, and the one paragraph the pages get (by its opening words) or none."""
    got = sheet.rows_read(word, recs)
    assert got == (limit, own), (what, got, (limit, own), 'rows_read answers otherwise')
    ride_as = recs['after'][0].get('rideAs') or ''
    said = sheet.row_said(WHERE, got[0], got[1], ride_as)
    if opens is None:
        assert said == [], (what, said, 'the pages say a row where the records say neither')
    else:
        assert len(said) == 1 and said[0].startswith(opens + ': '), (what, said, 'the pages do not open with the words looked for')
        assert (LIMIT_SAID in said[0]) != (OWN_SAID in said[0]), (what, said, 'the pages say both rows, or neither')
        assert WHERE in said[0], (what, said, 'the pages do not name the window')
        if opens == OWN_SAID:
            assert ride_as in said[0], (what, said, 'the pages do not carry the words of the record of AFTER')
    print(f'{what}: rows_read {got}; the pages: {opens if opens else "nothing of the row"}')
    return said


asked('the computer\'s window, every record the computer\'s row', 'wide', recs_of(COMPUTER, COMPUTER, COMPUTER), False, False, None)
asked('the computer\'s window, every record the own row', 'wide', recs_of(OWN, OWN, OWN), False, False, None)
asked('another window, every record the computer\'s row', OTHER, recs_of(COMPUTER, COMPUTER, COMPUTER), True, False, LIMIT_SAID)
last = asked('another window, every record the own row', OTHER, recs_of(OWN, OWN, OWN), False, True, OWN_SAID)
asked('another window, one record the computer\'s row and two the own', OTHER, recs_of(COMPUTER, OWN, OWN), False, False, None)
asked('another window, one record with no rideAs', OTHER, recs_of(OWN, OWN, None), False, False, None)
asked('another window whose own row by the rule is the computer\'s', OTHER, recs_of(BOTH, BOTH, BOTH), True, True, OWN_SAID)
print('the paragraph of the own row, as the pages would hold it on the stand-in:')
print(last[0])
print('ALL SEVEN CASES AS LOOKED FOR')
