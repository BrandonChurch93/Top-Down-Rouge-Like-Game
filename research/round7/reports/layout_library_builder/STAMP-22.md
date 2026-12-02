# The twenty-second stamp of the layout library (Dec 1, 7:28 PM MT, with kit load 3 and release 4)

Layout library builder. Labels: MEASURED (by me, no render unless said), STATED, UNKNOWN, PROPOSAL.

## What is live

- `dk/widgets.py` 8446f283322e096ca43e3b116dc863fc, `dk/README.md` c448f78a55b796bd96c18f7d3a8ebbb1,
  `dk/chrome.py` e5495d7c9ddee089924e52ff3f39b2e1, `dk/tabs2.py` 4d464b4f018e15f99c081a30bb64c5ac. Not changed:
  `dk/shapes.py`, `dk/el.py`, `dk/tiles.py`, `make.py`, the three example pages.
- The stamp before it is kept whole at `/tmp/dk_live_before_s22/dk/`.
- What went in, each with its ruling: `dk/README.md`, section "The twenty-second stamp".
- What was held back: `STAND-INS-22.md` beside this file.

## The lines a module needs

- HUD (`dk/hud.py`, line 461, the HUD writer's): a final form's slot is
  `w.slot(S, box, art.path(pid), rank=rank, name=name, hud=True, final=rank is None)`. `final=True` needs
  `hud=True`, the art and no rank, else the build stops. Until that line is in, the ordinary HUD slot is drawn.
- Pause: no line. The stat plate grows by what its words ask (`w.stat_plate_h`); every layout of Pause and of the
  prompts over it moves. I found no `w.slot(..., hud=True)` in `screens/pause.py`; if its build list shows a final
  form in a HUD slot, the same `final=` argument is the line.
- Boss, corrected 7:55 PM MT: the module has a line of its own, not one the library asked for. STATED by the Boss
  writer (mail, 7:51 PM MT): since 7:34 PM MT `screens/boss_bar.py` lays the Dread frame as the bar's own track,
  `w.bar(S, band, hp, track='bar.boss.dread', fill='bar.fill.red')`, the red bar in `w.bar_well(S, band,
  'bar.boss.dread')`, a dark floor by code under the clear well; `bar.boss.track` is no longer laid inside the
  frame. What the library's count read before that edit, for `screens/boss_bar.py` and the HUD's boss rows: the
  kit's row of `bar.boss.dread` makes the frame
  14.5 pt higher on the phones, 21.5 pt on the iPad, 34.5 px on the computer; the health bar stands 6 to 14.5
  farther in at each side and 7 to 17 lower; the HUD's gate tile and gate strip move down by the same.
- Outfitter: `w.foot_bar(S, box, action=...)` has one form, the button inside the plate's inset (spanning `.inner`
  on the upright phone, centred and `w.equip_w` wide elsewhere); `w.foot_bar_h` gives 72, 68, 96 pt and 124 px with
  the button alone. Tabs in three over two fill both rows. The module of 7:11 PM MT counts 0 stops, 0 MISS.
- Stable, Loadout, Outfitter: the tick in `w.tick_badge` is one size at every Text size (11.5, 11.5, 14 pt,
  21.5 px). No line.
- Chest, Evolution, Fusion, Evolve or fuse, Mount won, Level up: the head on a plate keeps its word and its rule
  inside the plate's field. No line. The rule is gone under the upright Chest, the upright Evolution and Evolve or
  fuse on the computer; it stays under Evolve or fuse on the upright phone and the iPad.
- Evolution, Fusion: the kit's row of `card.frame.evolved` (`slice_pt` 52.7) makes `w.band_pt` read 15.64 pt where
  it read 3.26, so what the frame holds starts farther in: 36 layouts of Evolution and 24 of Fusion move by a few
  points. No line.
- Title: a locked door's padlock is drawn at its own height by `w.button`; the module's own cure for it is spare.
  `w.tooltip(..., avoid=[boxes])` is there for the Resume panel's tile name.
- Mount won, Ending, Title: `chrome.legend(..., ground=True)` is there for a legend over a painting. MEASURED by
  me at 7:55 PM MT (the files): the Ending (`campaign_ending.py`) and Mount won call it; no other module does.
- Codex: `tabs2.tab_inset` is not changed; the module keeps its own line.
