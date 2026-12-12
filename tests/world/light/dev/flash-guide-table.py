#!/usr/bin/env python3
"""The records of the one method (assets-src/fx-flare/flash_guide.py, the effects painter's) on the films of the
light, laid in one table: python3 tests/world/light/dev/flash-guide-table.py <record.json> [<record.json> ...].
It counts nothing; every figure is the tool's own, by the tool's own names."""
import json, sys

for f in sys.argv[1:]:
    d = json.load(open(f))
    print(f)
    for word, m in d['words'].items():
        p, t, r = m['byThePlace'], m['byTheMoment'], m['red']
        print(f"  {word:8} most flashes of a block in a second {m['mostFlashesOfABlockInAOneSecondPeriod']}; BY THE PLACE {p['pxOfBlocksOverThreeFlashes_inOneAndTheSameSecond']:,} px over three flashes in one "
              f"second, {p['thatWithinOneField_px']:,} px in one field, {p['shareOfTheSafeArea']} of the safe area; BY THE MOMENT {t['shareOfTheSafeArea']} of the safe area, large transitions "
              f"{t['largeTransitions']}, most large flashes in a second {t['mostLargeFlashesInAOneSecondPeriod']}; RED transitions {r['redTransitions']}; OVER THE GUIDE'S BAR {m['overTheGuidesBar']}")
