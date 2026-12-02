# Library notes for the lead after Group 3 of LIBRARY-2

Written by the layout library builder, Nov 30, 1:52 PM MT. Labels as COMMON.md asks.

## 1. Calls whose meaning changed since Group 1 (told here as LIBRARY-2 asks)

- Every `w.L` is laid for its key's widest fill, in the styles it may be drawn in. A row may be one line higher
  than before where a blank can hold a long word.
- `L.make` keeps its whole box. Centred or set right with an icon, the tool places icon and words as one group.
- Amounts in `w.result_rows`, damage and DPS in `w.damage_rows` are set right in a box as wide as the widest fill.
- `w.panel(title, crest=True)`: the title starts under the crest's foot, not on it.
- `w.card(frame='evolved')`: words in the colours of a dark frame (the floor is read from `parts/parts.json`).
- `chrome.header`: a title that fits no role beside Back and the wallet takes a row of its own inside the bar;
  the bar grows. Read `.body`.
- `w.tabs` step (c) on the computer: sizes 19.6 and 18.2 px (type size of `tab` times pt over 15).
- `w.sheet_caption`: as wide as its words by default; `fill=True` for the old form.
- `chrome.title_banner(short=True)`: `head`, or `name` where the word does not fit; gold in both.
- `w.cap`: width rounded up to a half point. A value row is as high as its value's lines.
- `chrome.side_panel` stands inside `S.page`, not `S.box` (Nov 30, 2:33 PM MT): on the iPad and the computer it moved in by
  the page's margin (asked by the Pause writer: it read as cut by the screen).
- `w.caption` and `w.caption_h` are laid for the key's widest fill: a ribbon may be one line higher (Nov 30, 2:33 PM MT).
- A card, slot or row with states `selected` and `locked` keeps the gold glow (Nov 30, 2:33 PM MT).
- A `w.Scroll` that holds a focused thing whose ring its window cuts now prints a WARN (Nov 30, 2:33 PM MT); exit codes are
  unchanged. MEASURED at 100%: loadout 1, main_menu 2, outfitter 7, stable 5, store 2 layouts.
- `chrome.prompt`: a title whose key has blanks is laid for the key's widest fill (Nov 30, 2:50 PM MT): a Buy prompt's title
  box is two lines high for every item, and the panel 26.5 pt higher (37 on the computer) for a short name.
- `w.cap(kind='cap.small')` with a word of more than one character (Menu, Options), or any cap whose word is
  wider than its painted piece: drawn on `key.wide` (added Nov 30, 1:56 PM MT; the box's size is the same as before).

## 2. PROPOSALS for the lead to rule (mine unless a writer is named)

- `S.main_max_w` (361, 272, 320, 448 pt): the most a lone main action is wide. Why: a button as wide as a
  sideways screen reads as a bar, not a button.
- `CREST_LAP` 0.15: how far the crest of a title plate stands over its top edge. Why: reads as one piece.
- `LETTER_LAP` 0.35: compact lettering on phones. Why: the rider needs the height.
- `EMPTY_SLOT` 0.35: opacity of a slot nothing is carried in. Why: seen, but not taken for a thing.
- `w.local_dim` reach, 4 times `S.pad`. Why: the panel lifts off the field and the rider stays in view.
- The NEW badge stands above a tab's top right corner. Why: it must not cover the tab's word.
- `SKIP_ASPECT` 2.4 (STATED by the Evolve writer from the plan; I did not check the line).
- Turn caps `[` `]` and LT RT on `w.turn_arrows` (STATED by the writers; I did not check the plan).
- Header title on a row of its own (asked by the Land view writer). Why: a land's name is never cut or shrunk
  under `name`.
- `.inner` of a crest panel with no title to start at `.crest_foot`, once victory, revive_prompt,
  controller_lost, credits and land_view drop their own crest room. Not done: it would move their content.
- A tapped `value_row` with an arrow that says it opens a choice (Settings writer). Not built.
- The hand's build strip in one row at the HUD's slot size (Level up writer). Its private stand-in.
- A cap that carries a word is drawn on `key.wide` (found by the Saves writer in Remap: the word hung out of
  the piece). Why: a kit `piece` cannot grow. Better end: the kit paints `cap.small` as a plate with a run.
- `w.Scroll(ring=True)` keeps 7 pt free inside the window for the focus ring (asked by the Codex and Stable
  writers). Why: the window may not leave the design box, so the room must come from the content.
- Selected and locked: the selection's glow stays (Stable writer; Round 6 Stable shows it, STATED by the writer).
- `chrome.prompt(art=)`: the item's picture beside the body (Level up writer, for the Banish confirm).
- Side panel inside the page, and with the crest (Pause writer).
- A fixed role, 18 pt, for a capitals section heading inside a panel (Land view writer): at 150% a heading in
  `name` (27 pt) stands larger than the panel's title in `head` (22 pt, fixed). Not built: the type scale is
  the lead's.
- A text wholly under a panel or ribbon drawn after it should count as covered, as under a dim layer, and not
  be measured for contrast (Pause writer). The check is the compose tool's; passed on.
- Prompt title laid for the widest fill (Store writer's `--longest` MISS on buy_confirm, 28 lines). Why: the
  lint reads the box that is laid; the body's lines were already laid so. The other way, for the lead to weigh:
  the panel fits the words shown and the lint learns that a prompt's panel grows (the text tools builder's
  file); the Store writer holds that a short title in a two-line box is worse for the player.
- An effect set beside `locked` should be drawn outside the locked filter (Stable writer: the glow comes out
  grey). The tool's; passed to the compose tool builder.
- `SLIDER_MIN` 120 pt: the least groove beside its number; under it the number goes over the groove (Settings
  writer's MISS at 150%). Why: a groove shorter than that is hard to set by thumb; over, not under, so the finger
  on the knob does not cover the number.
- `w.Scroll(ring=)`: at the right the ring stays `S.pad_s / 2` clear of the scroll bar (Codex writer's MEASURED
  fault: ring to 356, bar from 355, gold on gold). Why: two gold shapes that touch read as one.
- `chrome.header(within=)` (Nov 30, 4:35 PM MT): where the bar stops inside the page, Back, the title and the wallet keep `S.pad`
  from that end (Land view writer's MEASURED 0 pt between the pill and the bar's end). Why: a pill that touches
  the bar's end reads as cut.
- `w.card` (Nov 30, 4:47 PM MT): on a tall card the name stands at the foot of its box (Loadout writer: a name laid for two lines
  and drawn on one left a gap over the line under it). `words_h=` with `w.card_words_h()` is new: the pictures
  of a grid's cards are one size and at one height (Store writer: Tourney Champion's picture stood higher than
  its neighbours'). Left as built, for the lead to weigh with the pictures: a NEW badge on a tall card lies over
  the top left corner of the picture (out/store/new_badge_sideways_phone.webp: it covers the tip of the art).
- `w.toggle_w(S)` (Nov 30, 4:47 PM MT): the toggle keeps the ruled height (LR-K3 (1): 32, iPad 34) and takes the width of the
  kit's track at that height (395 by 198: 64, iPad 68), since the track is a fixed piece that may not be
  stretched (G2R-2; compose tool builder MEASURED 60 by 32 lays it 30.1 high). Until the kit is loaded it is 60.
- FINDINGS passed on, not mine to change: a lock line breaks before its last number (`Dawnbringer: 9 of / 80`,
  Store writer; the words are the text file's, the breaking is the tool's); the `Gold lost` row has a dim label
  and a plain amount because styles.json holds a number in two styles only, plain and gold (Results writer); a
  focused button's ring grazes the panel frame's inner line at the panel's inner edge (Results writer; UNKNOWN
  by me, not looked at yet).
- The turning plinth (Nov 30, 4:55 PM MT), lifted from screens/loadout.py and screens/store.py, which each held a copy
  (`PLINTH`, `STAND`, `MARK`, `cap_room`; screens/stable.py holds `_cap_room`): `w.turning`, `w.on_plinth`,
  `w.turn_arrows(caps=, at=)`, `w.turn_arrows_h`, `w.turn_cap_room`. Where the two copies differed I took, for
  the player: the figure's box sized by the room (Loadout), so a look does not change size from one look to the
  next; never above its own pixels and the lowest painted hoof on the plinth (Store). The writers' modules still
  use their own copies until they switch; the calls they use now are unchanged.
  MEASURED by me (Nov 30, 5:03 PM MT) on out/_example_parts/shared_upright_phone.webp and shared_computer.webp:
  the figure stands on the plinth, the arrows at the lower corners, the caps under them on the computer; PASS, exit 0.
- `w.fitted(S, box, fill, ring=, name=)` (Nov 30, 5:04 PM MT): a list laid with no room for the scroll bar where its
  content fits, and again with the room where it scrolls. STATED RULINGS-6 R30: Build and Stats scroll only where
  the rows miss. That the bar's room goes to the rows where nothing scrolls is a PROPOSAL the Pause writer
  (screens/pause.py, `for bar in (False, True)`) and the Loadout writer (screens/loadout.py, `fitted`) each built;
  why: rows 10 pt wider on a phone where there is no bar. The other lists (Store, Stable, Upgrades, Codex, Level
  Up, Outfitter, Main Menu) keep the room always; the lead may rule one way for all.
- Found reading screens/loadout.py and screens/outfitter.py (Nov 30, 5:04 PM MT): the picker has no part that fights the
  library. Private and left so: the row card (`_wide_card_h`, picture left, words right; one screen), `small_w`
  (one screen), `_card_name` in role `label` (MEASURED by the Loadout writer: a gold 18 pt name on a locked card
  stood at 2.9 to 1). `SPARE = 1` in screens/outfitter.py: the writer MEASURED the lint's width of a word at 147.3
  against the widget's 147.0; UNKNOWN why (dk/measure.py and compose.py are not mine); passed to the lead.
- `chrome.side_panel(within=, side=)` (Nov 30, 5:46 PM MT), asked by the Results writer: on the sideways phone at
  125% and 150% the FALLEN panel, centred on the page, stood with its crest over the HUD's rows (MEASURED by the
  Results writer: crest from 79 and 74, the open field from 126). `within=` keeps the panel and the crest's rise
  inside a box; `side=` names the side. With neither, the panel stands where it stood (MEASURED by me: the same
  box on four shapes with `within=S.page`).
- `w.on_plinth`, the room taken (Nov 30, 5:46 PM MT), asked by the Stable writer: on the sideways phone the mount, held
  by its own pixels (172 pt wide), was the same size in both rooms, and the room over the arrows only lifted the
  plinth about 56 pt over empty floor. Now the first room (between the arrows) stands where the picture comes out
  the same size in both. PROPOSAL (the Stable writer's, taken): a plinth at the arrows' foot reads as the floor
  the figure stands on. The cost, UNKNOWN in practice: on one screen two pictures of unlike pixel sizes could
  take unlike rooms.
- G2R-1 (ruled 2:55 PM): prompt title laid for the widest fill; the title and the body's lines stand centred,
  top to bottom, in their room (STATED: SCHEMA.md line 126, `valign` default `center`; `chrome.prompt` sets none).
  MEASURED by me (Nov 30, 3:39 PM MT) on out/_example_parts/buy_upright_phone_measures.json: the title's one line, 26.4 pt high,
  in its room of 53 pt has 13.3 pt over it and 13.3 pt under it. No change to `chrome.prompt` was needed.
- THE KIT'S REAL PIECES (loaded 5:48 PM MT; what I changed 6:05 to 6:45 PM, all PROPOSALS; README section 7a).
  MEASURED by me on the kit's pieces (alpha scan, `w.band_pt`): bands dark 8.6 pt, gold 10.0, default 11.7,
  evolved 22.25, cosmetic 15.4 to 17.8, panel.frame 11.0, plate.row 8.5, panel.parchment 8.5, tooltip 8.8,
  ribbon.caption 11.0, field.text 5.5. The stand-ins had thinner bands, so words and controls laid 8 pt in sat
  on the pieces' inner gold lines (seen 1:1 by the Store, Stable, Settings, Saves and Upgrades writers and by me).
  (a) One rule, `w.frame_in`: what a frame holds starts at its band plus `FRAME_AIR` (0.25) of `S.pad_s`.
      Why: one number of air (2 pt) inside every inner line reads as one game; less touches, more wastes rows.
  (b) Row plates (`w.row_in`, 10.5 pt): rows grew. A stepper row 52 to 61 pt on the phones; a two-line list row
      64 to 77; a row with a picture is at least 65 (the picture keeps 44 pt; the other way, a 31 pt picture in a
      52 pt row, is too small to tell two mounts apart). The cost: fewer rows on a page; lists scroll.
      MEASURED in memory: one layout no longer builds, loadout `focus_ride_out`, sideways phone, 150% (the
      turning preview is left 38.5 pt of height); its writer is told.
  (c) Words on a riveted plate keep to the run between the plate's ends (`w.plate_ends`, `w.button_room`).
      MEASURED (run of 6:23 PM, every module, three sizes): 356 button warnings in 11 modules (pause 85,
      _example_pause 58, victory 54, leave_prompt 38, buy_confirm 24, loadout 24, controller_lost 19,
      end_run_confirm 19, restart_confirm 19, _example_parts 9, revive_prompt 7); warnings do not fail a build.
      The cure is a wider button (`w.button_w`), stacked buttons, or, the lead's to say, a plate with no rivets
      for narrow buttons. `chrome.prompt` already stacks.
  (d) `w.bar` fills the track's well (`w.bar_well`); a full bar leaves the track's two points dark. PROPOSAL to
      the tool's builder: a fill cut to the well's shape.
  (e) NOT changed, for the lead: `S.card_in` on the phones is 8 pt against a dark band of 8.6 and a gold band
      of 10.0, so a card's words begin on the inner line. MEASURED in memory (three runs of every module, 6:14 to 6:33 PM): at 10, 11
      or 12 pt on the phones the same 5 layouts at 150% stop building (chest `chest_war_chest` sideways; level_up
      `hand_focus_first_card`, `hand_key_caps` upright; loadout `focus_ride_out` sideways; outfitter
      `focus_tab_grid` sideways).
  (f) NOT changed, for the lead: `S.panel_in` against the focus ring (panel.frame band 11.0 pt, ring reach 7):
      upright 18 leaves 0 to 0.2 pt, sideways 16 overlaps by about 2 pt, iPad 20 leaves 2, computer 28 leaves 10.
  (g) The caption ribbon (changed 6:49 PM on the Lessons writer's ask; three writers use it): `w.ribbon_in(S)` is
      `S.ribbon_pad` (8 pt, STATED: RULINGS-3 F12) or the band of the piece (11 pt, uniform on its four sides,
      seen by me on the piece) plus the air: 13.5 pt. F12's 8 pt stays as the least. One line 36 to 41.5 pt,
      two lines 45 to 56. MEASURED in memory: found_banner, teach_captions, chest, boss_bar, land_rules,
      restart_confirm, mount_won, boss_warning build whole.
  (h) Pill, chip and badge keep their own padding: their ends are plain, and a wider pill broke
      codex_achievements on the sideways phone (live about 6:14 to 6:19 PM, taken back).
- RULED Nov 30, 6:50 PM MT (RULINGS-G2 G2R-5 to G2R-8), in the library since 7:19 PM MT. What became of (a) to (h):
  (a), (e), (g) G2R-6: `w.frame_in` is the one rule for every framed piece. `S.card_in` and `S.ribbon_pad` are no
      numbers of their own: a dark card holds its content 11 pt in, a gold card 12 (band 8.6 and 10.0 plus 2 pt, up
      to the half point; computer 11.5 and 13; before: 8, 8, 10, 14 for both), the ribbon 13 on all four sides
      (was 13.5 over and under: I had rounded up; the ruling says 13). The tooltip keeps its band too (11 pt;
      computer 12). The text field (8) and the parchment (inside `S.panel_in`) already held.
      MINE, for the lead to see: on the computer a dark card's room went DOWN, 14 to 11.5 pt, and on the iPad up,
      10 to 11, since the rule has no size of its own per shape beyond `S.pad_s`.
      MINE: a gold card now holds 1 pt less on each side than a dark one, so a card that turns gold (a finished
      achievement) has 2 pt less width for its words. Built as ruled; the other way is one room for the pair.
  (c) G2R-5: the rivets are read on the piece in the rows the word stands in (MEASURED by me, rows 40% to 60%:
      gold 84 and 83 px of 202; iron 76 and 74 of 179, the lead read 76 and 75; small 22 of 221), not from `caps`.
      A button whose content does not stand between them is a MISS of make.py (exit 1). `chrome.dock` and
      `chrome.prompt` follow the cure order (icons, words, stack); `w.buttons_step` gives it for a group a module
      lays itself. `chrome.skip_w(S)`: Skip is as wide as its icon and word need (132 pt, was 125; computer 185,
      was 175). PROPOSAL (mine): where one group is several docks and the last pair does not hold its icons, the
      whole group drops them (Pause on the wide shapes: RESUME alone in its row has no icon either). Why: the
      ruling says the same step for every button of the group.
  (f) G2R-7: `S.panel_in` 19 on both phones.
  (d) G2R-8: waits on the tool's shaped fill; `w.bar` is unchanged.
  (b), (h) stand as built.
  Found on the way, changed: `w.card_h`, `w.card_words_h`, `w.grid_cols`, `w.choice_fit` measured words for the
  plain share of a row, and `Box.across()` draws cells on the half point grid, up to a point narrower: a word
  that fitted in the sum could wrap in the card (Store, computer, 150%: `Fae Court`, 293.2 against 292.5 pt).
  They now measure for the cell that is drawn.
  MEASURED by me in memory (7:19 PM MT, every module, three sizes, 3477 layouts): 3464 build, 13 stop. Stopped, all
  at Text size 150% but the swatch: upgrades, 8 moments, sideways phone (the selected purchase card needs 193.5
  pt and has 156; builds with the old panel inset); defeat `defeat_weapon_revealed`, sideways phone (builds with
  the old panel inset); chest `chest_war_chest`, sideways phone; outfitter `focus_tab_grid`, sideways phone;
  kit_swatch on the computer at 125% and 150% (its tooltip is 2 pt higher and leaves the page). Level up's two
  hands and loadout's `focus_ride_out` build again (their writers' cures). Button misses: 144 (chest 84, its
  Skip room cut 125 pt wide; remap_keys 48, `Reset to defaults`; teach_captions 12, its own Skip).
- RULED Nov 30, 7:26 PM MT (RULINGS-G2 G2R-9, on my five points above), in the library since 7:39 PM MT:
  (1) The frame rule is a floor: `S.card_floor` (8, 8, 10, 14) is the inset a card had before; the computer's
      cards keep 14 pt, the iPad takes the rule's number.
  (2) One room for a card in all its states and for the cards of a set: `w.card_in(S, frame, among)`,
      `w.card(among=)`; `frame=` of the card helpers takes a list. PROPOSAL (mine), how a writer cannot forget:
      dark and gold are one pair by default, so every dark card holds its content at the gold card's 12 pt and
      `S.card_in` is 12; a dark card that is never gold may say `among='dark'` and take 11. Why: the library
      cannot know which dark card turns gold in another state, and 1 pt too much on a card that never does is no
      fault, while a word that moves is. For other mixes (default with evolved, a cosmetic frame) cards of one
      size on one screen at unlike rooms are a MISS of make.py. Rows and fields: `plate.row` and `field.text`
      have one piece in every state (selection and focus are effects), so nothing moves; the section strip now
      keeps one room in iron and gold (its two pieces' rivets end 0.5 pt apart).
  (3), (5) confirmed as built. (4) confirmed; the README says to widen the column first, and
      `screens/_example_pause.py` does: 329 pt on the sideways phone and the iPad, 461 on the computer, all four
      buttons with icons; words alone on the upright phone and on the sideways phone at 150% (the build list
      keeps `LIST_MIN` 240 pt, PROPOSAL).
  The tool builder STATED (7:35 PM MT) the rivet field: `clear_from` in parts/parts.json, not in yet; the
  library reads it first when it is there.
  Found by the Land view writer, changed: the kit's cleared seal is red wax; `w.node` gave its number dark ink
  (MEASURED by that writer: 2.1 to 2.2 to 1). Now cream on cleared, open and locked, dark ink on current only.
  Passed on, not mine: the node pieces are not square (350 by 352 px), so a seal in a 52 pt box is drawn 51.7 pt
  across and the tool says it is under 52. The kit's or the tool's; the Land view writer lays 52.5 pt boxes.
  MEASURED by me in memory (7:39 PM MT, every module, three sizes, 3477 layouts, the writers' modules as they stood
  then): 3475 build, 2 stop: level_up `hand_focus_first_card` and `hand_key_caps`, upright phone, 150%. Both
  are new with point (2): they build with `S.card_in` 11 and the module's sums use `S.card_in`. Button misses 0,
  card set misses 0. The 13 stops and 144 button misses of 7:17 PM are gone: their writers changed their modules.
- RULED Nov 30, 8:08 PM MT (RULINGS-G2 G2R-10: a level up tool's cap may take its trailing rivet's seat), the
  library's part in since 8:11 PM MT: `w.plate_seat(pid, h)` (the trailing rivet's outer edge, pt in from the trailing
  end, read on the piece: the rivet is the last run of marked columns in the rows 40% to 60%, parted from the
  band by a plain gap wider than 3% of the height, `SEAT_GAP`, PROPOSAL of mine for the scan), `w.plate_rivets`,
  `w.plate_seat_w`, `w.plate_seat_boxes`. MEASURED by me: `button.iron` trailing rivet 37 to 73 px, leading 39 to
  75 of 179 (the lead's numbers); `button.gold` 37 to 82 and 37 to 83 of 202; the small buttons have no rivet
  (`None`). PROPOSAL (mine): the cap's box is laid on the half point grid toward the word, so it stands at most
  0.25 pt short of the rivet's outer edge and never past it. `w.button()` takes no cap. The seat's paint and its
  lint are the compose tool's; if it writes the rivet's box in `parts/parts.json`, the library should read it
  from there (asked 8:11 PM MT).
- From Group 1, still open: `S.pip_l`, `S.slot_s`, prompt widths, the things-won strip, the `shapes` key of a
  moment, OWED gives exit 1, the HUD's four roles (its writer's).

## 3. Left to a writer, and why

- Group 2 parts (painted map, painted route, picker, forge art's place, three-stage selector, flame and
  lightning): one screen each, as LIBRARY-2 says. Not yet reviewed by me: no writer has reported one done.
- Evolve's `art_row`: one screen uses it.
- Level up's HUD-size build strip: one screen uses it; a PROPOSAL above.

## 4. Findings of `python3 -m dk.uses`

- MEASURED (my run, Nov 30, 1:52 PM MT): 138 kit parts in 1805 pictures of 42 modules; sizes from 791 layouts on disk, 990
  layouts built again in memory, 24 pictures with no layout. 18 parts are asked for a longer plain run than
  their painting has (`RUN TOO SHORT` lines at the foot of the print and in `out/USES.md`).
- The installed `compose.py` writes no `parts` list in its measures yet, so every size comes from a layout. When
  the tool's list is there, `dk.uses` reads it first (source `tool`).
- `make.py` writes a layout once per Text size over the same file, so the file on disk is the last size; that is
  why most are built again.
- Stat icons are named two ways: `icon.stat_area` (pause.py) and `icon.stat.area` (upgrades, victory, defeat).
  STATED: SCHEMA.md line 218 has `icon.stat.<name>`. Both writers told.

## 5. The look: RULINGS-G2 G2R-13 Part 1, its corrections, G2R-13a (stamp: see the README's foot)

What went into the library in one pass (the full list for a writer is `dk/README.md` section 0):

- The type table and the button kinds as G2R-13a left them; `name_s` gone; the computer's floor for a word on a
  plate 26 px; words step 1.0, 0.85, 0.72, 0.61; a group at one step; a pair at one height; equal widths first.
- The one head part (`w.head`, `w.head_h`: panel, plate, bare) under `w.panel(head=)`, `chrome.modal(head=)`,
  `chrome.prompt`, `chrome.title_banner`, `chrome.side_panel(head=)`; `chrome.header` in its new form;
  `chrome.panel_width`; `w.lettering` by the head's fit.
- The dim layers (`w.dim(S, over)`, `chrome.hud(dim=)`); the wallet plate; section heads (rules, pill, gold strip).
- Tabs by `dk/tabs2.py` (built by `/root/tab_row_helper`), picture tiles by `dk/tiles.py` (built by
  `/root/tile_form_helper`); the choice card, its foot, the riding badges, the kind pill, the build strip.
- Lifted from one writer's asks because the part is the library's: `corner_w=` on the choice card and `within=` on
  the prompt (Level up writer, Nov 30, 11:10 PM MT).

Ruled since by the lead's third list of corrections (`g2/RULINGS-G2.md` lines 366 to 396), now named values:

- 17 (a) the iPad's `row_h` is 62 (`rules.json` keeps 52 as the floor). 17 (b) the growth cap on the computer is
  7.5 and 15 px (the tool's key; the shapes read it). 17 (c) a stepper and a head's counter pill grow with their
  number. 17 (e) the computer's `hud`, `hud_name`, `hud_tag` are 26.
- 17 (d) `second2`'s word at `second`'s size, its helper line in `fine`; `title_plate_s_h` 56, 56, 76, 96;
  `gold_strip_h` 36, 36, 60, 82; `badge_h` 36 on the computer; `card_well` 64, 56, 88, 104; no rule under the
  header's word where the seal stands at its left; a prompt, and a panel by `chrome.panel_width`, at least as
  wide as lets its head stand at full `display2` on two lines; the `tall` card with the well at the left.
- 18 tabs: one row where a writer names none. 19 tiles: the name's place is the writer's argument, the padlock
  at the foot's centre, the ground's dim off unless asked, the picture keeps half the room.
- 20 (a) every Card Frame on a choice card is drawn with a band of `S.card_band` (6, 6, 8, 12): the element's
  `slice_pt` is the piece's own slice times the band over the band read on the piece (`w.choice_slice`).

PROPOSALS of mine still in it, for the lead to rule (each also sits where it is used in the code):

- `foot_art`, `slot_min`.
- The band of 20 (a) is put on the choice card (`w.choice_card`) only; the plain `w.card` keeps the kit's slice.
  Why: the ruling names the cards of a hand, and a plain card's words are laid by its writer against the old band.
- On the iPad and the computer the words stand `CHOICE_AIR` of `S.pad_s` inside the band (4 and 2 pt on the
  phones as ruled; 4 and 2 pt on the iPad, 5.5 and 3 px on the computer by the same shares).
- The `tall` card's name column is centred at the well's right (the Level up writer reads `UI58-1_m1` and
  `UI58-2_m1` so, MEASURED by eye, its mail of 11:10 PM MT).

The second step (stamped Dec 1; the fourth list of corrections, points 21 to 25, and the third list's 20 (b)
to (g)). Built: the upright phone's two-column card (20 (b)); the sideways phone's row (20 (g)) and the bare
head's `seal='fit'` and `counter_at='under'` for its rail; the hand shown one open (20 (f), 22 (c), (d)):
`open=`, `w.choice_card_w`, `w.choice_pane`; the air under the riding badges (24 (c)); the wide and the tall
tile (21, 25, by the tile form helper); the `tool` on `button.small` (23 (a)); one ink on parchment (24 (a));
the state badge as a gold word on the dark plate (24 (b)).
Left to the Level up writer, because one screen alone uses them: the tools in two rows of two and the rail's
stack (20 (c), 22 (f)), the helper lines (22 (a)), the strip's give-way and the HUD band (22 (b), (d)), the
computer's block (22 (e)), a tool's inside by state, its cap and its count (23 (b), (c)). 22 (g) (no HUD slot
rows under the sideways Level up) is the HUD writer's.

PROPOSALS of the second step (mine; for the lead to rule):

- The air of 24 (c) is counted to the capitals of the name's first line, not to its line box, and to the kind
  pill's top where the pill stands under the badges. Why: it is the gap the eye sees; counted to the line box
  the card would be about 2 pt higher again for the same look.
- The air is the first thing a hand gives up, before padding (the Level up writer reads the lead so too).
- A tapped card laid alone, with no `badge_air`, takes 8.
- The sideways row's well is `S.card_well` (56, the third list's 17 (d)); 20 (g) says 64. One named value per
  shape; the lead says which.
- A spent tool is `button.small` in iron, disabled, not `button.iron` disabled. The lead wrote "the spent state
  stays as built"; built so, a rivet would come with the last charge and the word's room would be counted for a
  plate it is not drawn on.
- 24 (b) is built on the choice card (parchment). `w.card` on its dark frames, the tabs' New mark, and every
  direct `w.badge(gold=True)` of a screen (the Store's New, the achievements' Done, the Evolution's own) keep
  the gold face: the ruling's reason is the parchment. `w.badge(gold='word')` is there for a writer who is told
  to follow.
- The tones `dim` and `tag` on parchment now give the one ink, as `bold` does: a dimmed line on parchment is no
  longer told by its colour. A writer that needs a line to read as off uses the card's or the row's `dimmed`
  state.
- The computer's `badge_air_min` is 3 px (2 pt as px).
- In the two-column card the left column and the right column's words are centred up and down where the other
  column rules; the foot stands at the card's foot.
- A name on two lines keeps the pill's width free on both lines (so no word runs under the pill).

Findings (MEASURED by me unless said):

- The kit's Card Frames have bands of 8.6 to 22.3 pt on their pieces (`card.frame.default` 11.7): each is asked
  painted to the ruled band; until then the scaled slice draws it.
- On the iPad and the computer the type grew by more than the page: a box cut at a phone number times `S.pt()`
  does not hold its words. The in-memory count does not see it where a writer's own box is the room; the lint does.

STAND-INS (K): the counter pill and the section pill on `pill.dark`; the kind pill on the iron badge; a spent
tool on `button.small` in iron, disabled; the choice card's frame for the painted bevel; a tile's selected and locked marks.

## The Part 2 stamp and its first corrections (Dec 1, 2:20 AM MT)

What is live is in `dk/README.md`, sections 0b and "The first corrections of Part 2". PROPOSALS of mine in it,
each for the lead to rule:

- The price group on a button: the gap from word to coin 0.30 of the word's size, the coin 0.95 high, coin to
  figure 0.20 (`PRICE_GAP`, `PRICE_COIN`, `PRICE_AIR`). Why: read off `store 8` by eye; no figure is ruled.
- The Buy prompt's price is `w.price_pill` (no plus sign). Why: a price must not read as gold won.
- The note's colours (`NOTE_INK`), the lined well's (`WELL_INK`), the war chest pill's (`WAR_PILL`), the flat
  notice plate's (`NOTICE_FLAT`, cut corners 4 pt): drawn by code until the kit paints them (K).
- A hint in an empty text box: `small` cream at `body` size. Why: it must read; the box is empty.
- A node's mark under its number is asked for by name (`under='tick'|'padlock'`), 0.27 of the seal.
- A named prompt width is where the prompt starts: it widens where its words do not hold the height. MEASURED by
  me: the Buy prompt on the sideways phone at 125% needs 361.5 pt of height at 470 wide and the box gives 357.
- `cancel_kind=` on a prompt, for Delete's first step.
- `chrome.header(lap=True)` is asked for by the screen (the five upright views of `store 2`).
- A notice takes one line more at 125% and 150% on every shape, not on the two phones only (P2C-31). MEASURED by
  my count (2:18 AM MT): the chest's lesson on the iPad at 150% needs three lines in 333 pt.
- A picture as a notice's lead gives way to one line's height before a line is added (P2C-31 names no size).
- `w.equip_w` is the word at the plate's full word size: 157, 147, 195, 274 (P2C-29 says about 148 on the
  upright phone; the least plate that holds the word at its smallest step is 120, 120, 148, 204).
- `w.line2`: a word space of 0.25 of the smaller size between two parts.
- The notice plate's skin left out is `lesson` (as built before P2C-4), so a passing notice must say
  `skin='notice'`. Why: no module in use stops at the stamp; the end read checks every notice's skin.

Changed calls that were in use: the banner's heights (S3); the foot bar's height (64, 60, 88, 113); the turn
arrows at `S.tool_h`; `w.equip_w`; `S.notice_w` on the sideways phone and the computer; the gold block's war
line over the block; a tile's name cream (tiles version 9); notices and buttons laid for the widest fill;
`w.Scroll`'s clip; button groups by dim layer; `w.head_fit`'s 3 lines; a warn prompt's gold Cancel.

Not lifted in this stamp (one screen each today): the stat plates and damage rows (Results); a one-line row plate
(Upgrades); the World map's header; `second2` variants (Title); a chip on two lines and a read gold plate
(Codex); a fact row's value of two words and the narrow wide cell (Saves); the worn mount's tick badge (Loadout).

## The third stamp: the writers' asks after the second, and P2C-42 (Dec 1, about 3:15 AM MT)

P2C-42 (the lead, 2:47 AM MT) rules the PROPOSALS above: they stand as built. One change: the hint of an empty
text box is the dim ink (`small_dim`) at `body` size. MEASURED by me: `#d9d0bd` on the box's floor `#0d0b09` is
12.8 to 1 (cream 16.7).

New PROPOSALS of mine, for the lead to rule:

- `drop_seal=True` on `chrome.header` is asked for by the screen. Why: the Codex probes the header's least width
  by the row a title takes, so a seal that gave way by itself took the Codex's seal away (MEASURED by my count:
  27 of 108 layouts of `codex_bestiary` changed, the sideways phone's).
- Every header that shows a wallet should give `coins_most=True`. Why: nothing under it then moves when the gold
  grows. Not forced in this stamp: it would change headers in use.
- A lined row keeps the rule's least gap itself (half of `S.gap` over and under its own box), and a tapped lined
  row is the rule's least tapped row and `S.gap` high: 60, 60, 62, 84. Why: two lined rows that are whole-row
  controls touched (MEASURED by the Saves writer's render, 2:59 AM MT: gap 0 of 8). The other way out is the
  lead's: a rule that lets the rows of one lined well touch. The library does not decide that.
- The mark under a node's number is gold, dark ink on the current seal (as painted on UI71: STATED by the Land
  view writer). The colours are the treatments `gold_plain` and `ink` of `styles.json`.
- A badge with an icon alone is as wide as the icon and `S.pad_s` at each side, never under its height.

Changed calls that were in use: a title on a row of its own stands between the plate's corner rivets (a lower
step where it did not hold there); a header whose title's key has a blank is laid for the widest fill; a lined
row cut with `lined=True` is higher where it is tapped; the hint's colour; the ring check of a list.

Not built, and whose it is: a dead button's price and word are under 3 to 1 (MEASURED by the Upgrades writer,
2:47 AM MT: 2.75 and 2.72): the compose tool draws a dead part's children inside the grey; its builder is told
by the writer. `plate.stat` does not hold at the results' block size as registered (three-slice by height; at
217 by 151 pt its corner is 25.7 pt and its rim 14.5): the lead has the measure. A lead wider than high and a
trailing part on a notice (`lead_h=`, `trail=`, the Lessons writer, 3:04 AM MT): the next stamp.

## The fourth stamp: P2C-45 (j) and the writers' asks after the third (Dec 1, 4:05 AM MT)

What was asked, by whom, and what was built. MEASURED lines are by my own tests on the four shapes at the
three Text sizes (`section_head`, `notice`, `button_w`, `header`), and by the count over every module.

- The lead, 3:11 AM MT, P2C-45 (j): `section_head` gains two forms. Built: `form='lead'` and `form='side'`,
  `w.section_head_h(S, form)`, `w.section_head_w(S, heads)`. PROPOSAL: the names. PROPOSAL: the lead form's
  row is one line of `section` and `S.pad_s / 2` of air, not `strip_h(S)` (MEASURED by me on `UI73-3_m1 take 2`,
  934 px wide: from the frame's top to the tiles about 50 px, 21 pt; `strip_h` is 32). PROPOSAL: after a side
  head the content starts `S.pad` on. `plate.row` holds at a group's size: STATED `parts/parts.json`, kind
  `frame`, nine-slice, `slice_pt` 8.5.
- Lessons, 3:04 AM MT: a lead wider than high and a part after the words on the notice plate. Built:
  `lead_h=`, `trail=`, `trail_w=`, `trail_h=` on `w.notice`, `notice_h`, `notice_in`, `notice_w`; `w.part_size`.
  PROPOSAL: on one line with no lead the words and the trail are one centred group; with a lead the group
  starts at the lead.
- Ending, 3:12 AM MT: (1) a locked plate counts its padlock. Built in `button_w`, `button_holds` (`state=`)
  and in `w.button`'s own step where the padlock holds; where only the word holds: drawn as before with a WARN
  (a MISS there broke the Main menu's doors, which hang the lock on the plate's top edge: MEASURED by my count,
  36 misses, taken back). `w.button(padlock=False)` says so in the call. (2) the plain sheet ground. Built: `w.backdrop(S, plain=True)`. PROPOSAL: the
  colour `#150f0f` (MEASURED by me on the two boards: `UI47-1` `#150f0f`, `UI55-1_c` `#29282d`).
- Codex, 3:28 AM MT: at the least width the header's title lay on the plate's two right rivets. Built: at an
  end with no control the title's room ends at the rivets (`w.plate_ends('header.plate', h, whole=True)`, 0.31
  of the height), on the plate with the title on its middle line (sideways phone, iPad, computer); the upright
  phone's plate with the seal over it is left as it was (a first build moved the World map's title from 28 to
  24 there with no measure behind it: taken back; UNKNOWN). The Codex's own cure (`screens/_codex.py` `RIVET_CLEAR` 0.32) still holds and may go at the
  end read.
- Evolve, 3:35 AM MT: a name for P2C-49 (b)'s ceiling. Built: `S.evolve_choice_art` (128, 96, 136, 192).
- Boss, 3:41 AM MT, P2C-51 (b): the got-away plate follows its words. Built: `follow=True` on `w.notice`,
  `notice_w`, `notice_h`, `notice_in`; `follow=<a width>` on `w.notice` lays the words' own box for the widest
  fill (the writer's ask, as its `name_plate()` does). MEASURED by my test, Fox Plunder-Rider's line: upright
  phone 150% 345 by 41 pt (the widest fill 361 by 70); sideways phone 100% 239 by 31.5 (364 by 31.5).
- The compose tool builder, 3:38 AM MT: `"break"` is live. Built: `break` in `el.KEYS`; `w.notice` sets
  `"break": "sentence"` on a sentence of two lines or more. PROPOSAL: the cut of the words' box by width (the
  stand-in for the key) stays for now, so no picture moves; it goes at the end read. `"hl"` stays with
  `screens/found_banner.py`, which plans the extra line.
- Store, 3:33 AM MT, and Upgrades, 2:47 AM MT: a dead priced plate's word and figure under 3.0 to 1. Not the
  library's: the compose tool's `"as_label"` on a child, asked of the lead by its builder at 3:13 AM MT. When
  it is live `w.button(price=)` marks the two children and `el.KEYS` takes the key.

## The fifth stamp: P2C-57, P2C-56 (b), P2C-60 (e), P2C-62 (b), P2C-64 (d) and the writers' asks after the fourth

- The lead, after 4:07 AM MT, P2C-57: one drawing of the rank marks in a slot. Built: `w.slot(rank=)` and
  `w.slot_ranks()`, the arithmetic of `dk/hud.py` `_pips` (MEASURED by my test: the same boxes and states on
  every shape, Text size, slot size and rank). `w.build_strip` uses it in both forms. PROPOSAL: the plain strip
  (the small slots, `of=5`) takes the marks inside its slots too, so its cells lose the row of pips under them;
  one sign everywhere is the ruling's point. Asked of the HUD writer: call `w.slot(rank=)` in place of `_pips`
  (its file; I do not edit it). Told: Level up, Pause, Title (the Resume panel draws the held ranks only in its
  tiles, by its own code: `w.slot_ranks(S, tile_box, rank)` is the same drawing for a tile).
- The lead, P2C-56 (b), and the Level up writer, 4:14 AM MT: the foot lines follow the card's lines. Built in
  `w.card_foot(align=)`; the card passes its form's. PROPOSAL: two foot items that stand side by side on one
  line stay side by side on the phones (the first on the edge, the second after the hairline); it costs no
  height. PROPOSAL: set left, point 41 is kept by cutting the words' box to the paired lines' width (the tool
  pairs only a centred paragraph); a key on the element would be cleaner and can replace it at the end read.
  The first build centred the words' box on the drawn words and the lint read 25, 34 and 9 LOOK lines on the
  Level up (the longest value in a box sized for a shorter one); the words are now a centred paragraph in the
  whole room and the lint reads none (MEASURED by me, `make.py level_up --no-render` in my private copy).
  P2C-56 (c) is the Level up writer's (`screens/level_up.py` line 312).
- Results, 4:15 AM MT: `buttons_widths()` counted every plate of a row at the taller plate's height. Built: a
  row of more than two is counted at each kind's own height (P2-6); a pair as before. `Actions.own()` in
  `screens/victory.py` may go; the library's form gives the widths, the step is `w.buttons_step(...).i`.
- Chest, 4:13 AM MT, P2C-60 (e): `w.note(role='small')`, `w.note_h(role=)`, `w.note_w(most=)`. Built.
- Saves, after 4:17 AM MT, P2C-64 (d): `"break": "sentence"` on `chrome.prompt`'s body lines and on `w.note`'s
  words. Built (`w.L(brk=)`); the bare note hugs the lines the break gives, where its box still gives it.
- The lead, P2C-62 (b): the lettering by its width. Built: `w.mark_size`, `w.lettering_h(w=, width=)`; a box
  cut the old way keeps the old word with a WARN (a stop there would have stopped the Title, the Main menu and
  the Ending until their writers pass the two arguments). Told: Title, Ending.
- Title, 4:14 AM MT: a panel's head keeps no room for the Close X (its `head_step` in
  `screens/resume_panel.py` is the STAND-IN). Not built in this stamp: the head's room must give way only where
  the word's line meets the X's box, and `w.head_h` and the panel must then agree on it. For the end read.
- Still waiting on the compose tool's `"as_label"` (Store 3:33 AM MT, Upgrades 2:47 AM MT).

## The sixth stamp: the Stable's asks of P2C-65

- Stable, after 4:50 AM MT (P2C-65, 4:35 AM MT): (1) (d) a tapped row plate down to `S.row_min`. Built:
  `low=True` on `w.row_plate` and `w.row_plate_h`. The default is unchanged, so no other list moves.
  (2) (f) the turning thing with no plinth. Built: `w.turning(plinth=False)`, `w.on_floor`; MEASURED by my test
  equal to the Stable's `stand()`. (3) (a) the tick badge. Lifted as `w.tick_badge(S, cell)`; the Loadout's
  copy and the two imports of it can go (told: Stable, Loadout).
- The compose tool builder, 4:53 AM MT: `as_label`, `icon_filter` live. Built: both in `el.KEYS`; `w.button(price=)`
  marks its word and its figure (Store 3:33 AM MT, Upgrades 2:47 AM MT); `w.R(tone='dim')` sets the dim coin
  (Results, 4:59 AM MT), `w.L(icon_filter=)`.
- The lead, after 4:57 AM MT, P2C-67 (f): the kit's names owed, a named hook and no build. Built: `w.KIT_OWED`,
  `w.kit_piece()`, `w.slot(hud=True)`, `w.pause_box` by the hook. PROPOSAL: a piece that lands is switched in
  the table by hand, after a count, not by itself the moment the kit holds the id (a new rim or a new plate may
  ask a new inset). P2C-67 (g): the five PROPOSALS of the fifth stamp are taken.
- Saves, after 4:55 AM MT: a public name for `chrome._PROMPT_W`. Built: `chrome.PROMPT_W`,
  `chrome.prompt_widths(S)`. P2C-64 (c) in `chrome.prompt`: the sideways phone's unnamed prompt goes on to the
  design box. It changes only a prompt that stopped before.

## The seventh stamp: the Close X's room, P2C-71, P2C-72

- The lead, after 4:57 AM MT: the Close X's room in a panel's head (Title, 4:14 AM MT). Built: `w.head_h(...,
  close_x=True)` (`.x_side`), `w.panel(close_x=True, head=)`, `chrome.modal(head=)`. The head gives way only
  where the word's line meets the X's band and the word reaches the X. A head a writer already stepped down
  clear of the X is planned at that step and gives up nothing more. PROPOSAL: the word steps down and is not
  moved under the X.
- The text tools builder, 5:12 AM MT, P2C-71: `own_words` and `note` pass through `text()` and `w.L`. Built.
  `own_words` is in `el.KEYS` since 6:23 AM MT, with `layer` (`face`, `rim`; P2C-67 (b)): the compose tool's
  `EL_KEYS` has both since 6:17 AM MT (STATED by its builder, 6:18 AM MT; `SCHEMA.md` lines 560 and 561).
  Asked by Land view (5:27 AM MT) and read by World map (`'own_words' in el.KEYS`).
- The lead, P2C-72 (d): the header's two-line title on the upright phone. Built in `chrome.header`. PROPOSAL:
  the two-line box is the whole room between Back and the wallet, less `S.pad - S.pad_min` given up at each
  side that holds a control, and the words are centred in it; the rule keeps its place under the second line
  and gives way before the two lines do.
- The lead, P2C-75: `S.knight_land_h` (live 5:25 AM MT, before this stamp).
- Land view, 5:27 AM MT, P2C-72 (c): a rules head on a row as high as its line. Built: `row='line'` on
  `w.section_head` and `w.section_head_h`; MEASURED equal to its `_shead`.
- The compose tool builder, 5:29 AM MT: the element key `layer` (`face`, `rim`; the two-layer part `tile.art`,
  P2C-67 (b)) comes with its next move-in. It joins `el.KEYS` then, by hand.

## After the seventh stamp

- The lead, 5:58 AM MT, P2C-85 (a): the Stable's mount as high as its stall on the computer. Built:
  `w.turning(plinth=False, plate=)`, `w.on_floor(lap_x=)`, `w.PLATE_LAP`. PROPOSAL: the library does not name
  the shape; where the arrows leave no room it gives a smaller box (`.full` False) and stops under `S.art_min`,
  so the writer keeps the form under the plate there. P2C-87 (d): the two-line title stays as built.
- Stable, 6:05 AM MT: a plate row's value capped at half the row breaks the cloth row on two lines on the
  computer at 150% though label and value hold on one. Built in `_fact_plan`: the value passes half where every
  label and value of the set then hold on one line.
- Land view, 6:05 AM MT, on its picture of the two-line title: (1) the rule lies on the plate's rim. Built: no
  rule under two lines there. (2) The plate's corner rivets show half hidden behind Back and the wallet.
  MEASURED: the rivets reach 22.3 pt in at 72 pt, the controls stand 12 pt in; so on every upright header since
  the first stamp. Not changed: clear of the rivets the title loses about 21 pt. Put to the lead as a kit
  question (PROPOSAL: a header plate with no corner rivets for the phone; as built until then).
- The lead, 6:20 AM MT, the Pause writer's fault (6:18 AM MT): `chrome.prompt(width='plain')` counted each
  button of a pair at its own kind's height, the pair is drawn at the taller kind's. Built: the pair's width is
  counted at the pair's height (`w.row_h`).
- The lead, 6:27 AM MT, P2C-91 (a): `dock` with no end rivets. Built: counted as `tool` is (`w.NO_RIVETS`,
  `frame_in` at each end); drawn as `w.kit_piece('button.dock')`, today `button.small` in iron (PROPOSAL: the
  kit's own plate with no rivets, so the compose tool needs no change), a marked STAND-IN. One caller:
  `screens/main_menu.py`. My count and the lead's sums differ by 3.5 to 8 pt a door; the rows hold in both.
- Stable, 6:26 AM MT, P2C-90 (a): the legend's gap may give from `S.pad` to `S.gap` before a second row.
  Built in `chrome.legend` for every legend (PROPOSAL), `w.legend(gap=)`.
- Lessons, 6:14 AM MT: on `plate.pointed` words on two lines lie on the ends' rim. MEASURED on the piece: the
  rim runs in at 45 degrees (0.10 of the height at the middle row, 0.48 at 12% from the top). Built in private
  and NOT live: `plate_ends(rows=)` and the side by the words' rows (24.5 pt on two lines at 50.5, 36 on three):
  17 stops (`teach_captions` 4 at 150%, `resume_panel` 13), 111 of 1,014 layouts moved. Put to the lead at
  6:33 AM MT with a PROPOSAL (from two lines a plate drawn by code with ends of the one-line size; `plate.lesson`
  ordered with ends that keep one size). Patch kept: `/tmp/s3/p25b.patch`.
  The lead, 6:41 AM MT, P2C-93 (a): accepted. Built (eleventh stamp): from two lines the lesson plate is drawn
  by code with the order's fixed sizes (`w.LESSON_CUT` 9 pt, `w.LESSON_RIM` 3, `w.LESSON_STUD` 6 across and 9 in),
  a marked STAND-IN until `plate.lesson` lands; one line stays `plate.pointed`. PROPOSAL of mine: the test is the
  plate's height (higher than one line), so a one-line lesson with a lead two lines high is drawn by code too.
  No width, height or word moves. SEEN by me on one picture (`teach_captions/teach_second_hand`, upright phone):
  the words stand clear of cut, rim and stud.
- The lead, 6:56 AM MT, P2C-96 (e): on the sideways phone Back and the wallet stand 8 pt in from the header
  plate's ends, not 4. Built in `chrome.header` (the side is `S.pad_s` at the least, where it was half of it).
- Settings, 6:56 AM MT: a way to name a button's group, so a module need not write `.btn`. Built:
  `w.button(group=)`; `chrome.Screen` joins buttons of one name on one layer. Settings' private lines
  (`screens/settings.py`, "One group, one size") come out when the writer takes the name.
- The lead, 7:24 AM MT, P2C-99 (a): the sideways header's side closes from 8 to 6 at a larger Text size before
  a second row. Built in `chrome.header` (`.side`). Land view at 125%: one row again.
- The lead, 7:24 AM MT, P2C-97 (c), P2C-99 (d): a chip whose word takes two lines. Built: `w.chips(wrap='row')`,
  `w.chips_h(wrap='row')` (`w._chip_row`). PROPOSALS of mine: the order of tries (size before line), the fall to
  rows at a larger Text size, the two-line chips' height (two lines and `S.pad_s`; 4 pt stood too near the plate's gold line in the one picture I looked at).
- Title, 7:17 AM MT: `second2` counted its icon at half the plate and drew it at 0.8 of the word's line. Built:
  counted as drawn (`w._btn_icon_h`), and the icon follows the word when the group steps (`.relay`). The hope
  that `LEVEL SELECT` holds at 28 on the sideways phone's plate of 74.5 does not come true: 239 pt in 232.4.
- Loadout, 7:19 AM MT, for the end read: `FreeTiles` (a mount tile with no words at a shape that is not the
  well's: `tiles.tile(..., name_at='under', low=True, words_h=0)`), `headed` / `head_art` / `HEAD_AT` (a head
  cut by a box from a picture: `crop` and `fit='cover'` on the tile's picture child). Not lifted yet.
- The lead, 7:50 AM MT, P2C-103: the twelfth stamp accepted with its three PROPOSALS (size before line; chips
  flow at a larger Text size; a two-line chip is two lines and `pad_s`). Asked, P2C-102 (e) / P2C-103 (e):
  `pic_least=` for `tile_grid` and the low tile. Built in `dk/tiles.py` (`low_least`).
- Title, 7:52 AM MT (to the lead too): a `second` does not step its icon with its word, so beside a `second2`
  the two discs differ (23 and 26 on the sideways phone; 29 and 34 on the iPad, 43 and 45 on the computer,
  MEASURED by me). Built in `chrome.Screen._button_groups`, ruled yes by P2C-111 (f), live with the fourteenth stamp: icons of the `second` and `second2`
  buttons of a group at one word size take the least height of them (a first cut over every kind made Level-up's
  tools 21 for 26; taken back before it was live).
- The lead, 8:08 AM MT, P2C-109 (a), (c): a group of buttons keeps at 125% and 150% the step it takes at 100% on
  that shape; equal widths at a larger Text size only where they cost no step against 100%. Built:
  `w.buttons_widths` and the group reading in `chrome.Screen._button_groups`; the 100% step is read from the
  module's own `build(S, m)` laid once more at 100% (`w._seen100`, `shapes.at100`). `w.KEEP_100` (False):
  True sets a group whose plates grow with the Text size back to its 100% step too (P2C-88 (f) to the letter);
  left off because it makes the Loadout's OUTFITTER 17 on a plate 325 wide at 125% (upright phone). The lead rules.
- The lead, 8:33 AM MT, P2C-111 (f) yes; (g): where the icon does not hold beside the word at the 100% step, the
  group's icons are not drawn at that Text size. Built (`.bare`, `.relay(step, icon_on=)`). PROPOSAL: where the
  plates do not hold the 100% step with no icon either, the nearest step they hold with no icon. (h) recorded:
  count the stretched `second2` plate again when `button.second2` lands.
- Codex, 8:41 AM MT: a picture tile with no words that takes a box of any shape; the Loadout asked the same at
  7:19 AM (`FreeTiles`). Two writers, so a library part: `w.tile(S, box, art, whole=True)`. Codex keeps
  `wrap=False` for the Armoury's chips on the phones at 125% and 150% and has told the lead why.
- The lead, 9:16 AM MT, P2C-120: a row of chips or tabs that scrolls sideways fades out at each side where more
  lies (a mask on the window, about 24 pt on the phones; no fade at a side whose end is reached; the lit chip
  whole in view and clear of the fade). Built: `S.fade_w` (24, 24, 28, 38; iPad and computer a PROPOSAL, half the
  Back box), `w.Scroll(fade=True)`, `.fades`, `w.FADE_KEY` (`'fade'`: asked of the compose
  tool's builder at 9:43 AM MT with a PROPOSAL for the key; taken at 9:51 AM; in the tool since 10:00 AM MT).
  A chosen cell that cannot stand whole between the fades stops the build (the tool's check would MISS it).
- The lead, P2C-121: a one-line row on the computer for the Upgrades' ranks and singles, floor 52 px; the writer
  calls `w.frame_in(S, 'plate.row', least=0)`. Checked: it is the right call. The tool's `one_line` kind
  (its builder, 9:26 AM MT) breaks no call; `S.row_min` still reads `row.h`. For the kit's switch: the ten
  plates hold only when the redrawn `plate.row`'s band is read as its thin border (about 3 px), not its cap.
- The lead, 9:40 AM MT, P2C-122: the fourteenth stamp accepted; `KEEP_100` stays off; the 13 sideways layouts at
  150% that hold 23.5 for 28 with no icons are STAND-IN (K), counted again when `button.second2` is loaded;
  COLLECT at 25.5 for 30 is the chest module's plate. (g): the plinth takes its proportion and its foot line from
  the piece's row when the kit's plinth is loaded (0.24 on the order's crop); 0.8 of the figure's box stands;
  0.16 until then. Built: `w.plinth_row()`, `w.KIT_OWED['plinth']` (None), `w.PLINTH_ROW_STAND` ('stand', a
  PROPOSAL for the key's name, asked of the compose tool builder).
