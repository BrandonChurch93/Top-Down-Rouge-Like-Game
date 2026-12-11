#!/usr/bin/env python3
"""KIT 160, THE PICTURE MEMORY: THREE MORE PICTURES HELD OVER A RIDE, AS CUT AND AT THEIR WIDEST DRAW, in the judged
windows that draw each: the parchment panel's frame with its corner ornament, and the tooltip's plate. A sheet for
the lead's look, laid by KIT 159's script (proof_memory_menus.py: its cells, its count and its proof that the two
states differ are that script's; this one names its own rows and words). PAINTED PIXELS MOVE; it judges nothing.

  node tests/world/kit/stills.mjs --source --out <folder> buy_confirm/single_purchase settings/save_export_done main_menu/cannot_save_tooltip_codex_not_approved
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_memory_over.py <folder before> <folder after> "<before, short sha>" "<after, short sha>"

The upright phone's main menu lays no tooltip in the carried files, so its cell of the tooltip's row is the moment of
Settings that does (the save's code copied). Reads no clock and no random number.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import proof_memory_menus as sheet  # noqa: E402
from proof_memory import WINDOWS  # noqa: E402

sheet.ROWS = [
    ('panel.parchment.frame and panel.parchment.ornament: buying an upgrade, Text 100', {w: 'buy_confirm/single_purchase_%s' % w for w, _ in WINDOWS}),
    ('tooltip: the main menu, a save that cannot be written (upright phone: Settings, the code copied), Text 100', {'wide': 'main_menu/cannot_save_tooltip_codex_not_approved_wide', 'ipad': 'main_menu/cannot_save_tooltip_codex_not_approved_ipad', 'phoneUpright': 'settings/save_export_done_phoneUpright', 'phoneSideways': 'main_menu/cannot_save_tooltip_codex_not_approved_phoneSideways'}),
]
sheet.NOT_DRAWN = {}
sheet.HEAD = 'Three more pictures held over a ride: as cut (upper) and at their widest draw (lower). NOT JUDGED.'
sheet.KIT = 'KIT 160'
sheet.OUT = 'three more pictures held over a ride as cut and at their widest draw, judged windows, not judged'

if __name__ == '__main__':
    sheet.main()
