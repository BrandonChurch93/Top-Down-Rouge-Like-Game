#!/usr/bin/env python3
"""
THE JAVELIN, THE CINDER, THE LANTERN BOLT AND THE CANTOR'S BOLT IN FLIGHT AS THE GAME'S PAINTER LAYS THEM, EVERY TICK
OF A STRETCH OF A FLIGHT, BEFORE AND AFTER (src/world/effects/shots.ts: THROWN, FIGURES, thrownShot; game-plan/
BALANCE-feel.md l.196 to l.207, "The shot in flight"; the contract's WorldItem.by). NO TAKE: the four kept pieces.

  the lead's fx146 of Dec 12, 2026, 12:29 AM MT: "Your four picks stand as working looks under the guard: the javelin
  take 2, the icicle spear; the cinder take 1, the coal; the lantern bolt take 1, the flame; the Cantors bolt take 2,
  the banded lozenge. ... Cut them and build them."; and of Dec 10, 2026, 10:17 PM MT (fx92): "no look that moves is
  listed for a round on stills alone; a strip of every step in motion ... goes with the head".

THE MEASURES ARE NOT WRITTEN TWICE: this is assets-src/fx-thorn/flight_sheet.py (read its head: what the stills are,
NONE, BEFORE and AFTER, and the four things it proves on the drawn stills before a leaf is written), handed the four
missiles' own words. The four bodies are the regular Skirmishers of Lands 5 to 8; no level this tree's pack can show
holds one, so the stills are STAND-INS OF THE DEV PAGE, as the sheet says.

  node assets-src/fx-falcon/sheet_pack.mjs --parts fx-javelin,fx-cinder,fx-wispbolt,fx-chime     (a scratch copy of
       the common pack, never committed: the pack is the sheets builder's; --undo after)
  node src/world/effects/dev/still.mjs --quarrel floor:<tick> --quarrelways 16 --thrown <steps>
       --thrownof javelin,cinder,wispbolt,chime --windows wide --level <level> --packed public/assets --out out/work/<dir>
  python3 assets-src/fx-javelin/flight_sheet.py --stills out/work/<dir> --main <sha> [--look] [--faults <file>]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-thorn'))
import flight_sheet as F  # noqa: E402

CFG = {
    'names': {'javelin': "THE RIME JAVELINEER'S JAVELIN", 'cinder': "THE CINDER ACOLYTE'S CINDER", 'wispbolt': "THE WILL-O'-WISP'S LANTERN BOLT", 'chime': "THE CHOIR CANTOR'S BOLT"},
    'consts': {'javelin': 'JAVELIN', 'cinder': 'CINDER', 'wispbolt': 'WISPBOLT', 'chime': 'CHIME'},
    'word': 'The lead\'s fx146 of Dec 12, 2026, 12:29 AM MT: "Your four picks stand as working looks under the guard ... Cut them and build them."',
    'count': 'four',
    'title': 'DUSK KNIGHT. THE JAVELIN, THE CINDER, THE LANTERN BOLT AND THE CANTOR\'S BOLT IN FLIGHT, EVERY TICK, BEFORE AND AFTER. working looks, stand-ins of the dev page',
    'file': 'The javelin, the cinder, the lantern bolt and the Cantors bolt in flight',
    'out': HERE,
}

if __name__ == '__main__':
    F.main(CFG)
