# Dusk Knight: In-Run Screens Audit

## Redraw list for the reference chat

Every gameplay and overlay screen below is drawn at the true play-view scale (`px/L` from `game-plan/BALANCE-feel.md` at `view_area_L2 = 324.0 L^2`, unless the `View choice` row compares `225 / 324 / 400 L^2`) for its canonical device pixel size (`1920x1080` computer, `2048x1536` iPad, `1179x2556` upright phone, `2556x1179` sideways phone), with a crowd as thick as `game-plan/BALANCE.md` gives for the minute shown.

| Screen | Device shape | What changes | New or redraw | Drawn code |
| --- | --- | --- | --- | --- |
| Run HUD | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`) | Draw at true play-view scale (`80.0 / 98.5 / 96.4 px/L` in waves, `64.0 / 81.4 / 96.4 px/L` in the `8 L` lord ring, replacing the close-up mockup view widths of `8.80 / 7.70 / 4.83 L` against the plan's `24.00 / 20.78 / 12.23 L`, where the knight takes `2.73x / 2.70x / 2.53x` more of the screen width); unify on kit `UI17-1`; crimson wax seal on top-left level badge on every shape with NO second seal on the boss plate (`LR57`); move Whetstone to relic row; add rank pips, `READY` mark, thin under-mount health bar, off-screen chest arrow (`LR83` split), stacked mount mutations, and Borderland Keep `8 L` stake-and-banner arena wall with ordinary enemies cleared (no kill increment per `LR33`; dropped gems and coins stay on grass per `LR62`); kill count beside gold on computer and iPad, under gold right-aligned on upright phone (`LR35`); parked `15:00` with Castellan Vane; translatable live text (`LR36`, `game-plan/GAME-PLAN-text.md`). | Redraw | `UI2-1`, `UI18-1`, `UI18-2` |
| Run HUD | Phone held sideways (`2556x1179`) | Compact landscape HUD in kit `UI17-1` at true play-view scale (`96.4 px/L` in waves, `77.2 px/L` in the `8 L` lord ring), crimson wax seal on top-left level badge (`LR57`), kill count beside gold, touch-safe Pause and slot spacing, lower 40% steering zone clear, and `game-plan/BALANCE.md` crowd density for the minute shown (`LR18`). | New | None |
| Run HUD, land rules (LA2 to LA8) | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale (`80.0 / 98.5 / 96.4 / 96.4 px/L`) with minute-matched wave crowd; distinct ground marks and non-blocking first-meeting captions (`land_rule_caption_s = 4.5 s`, text in `game-plan/GAME-PLAN-text.md`) for LA2 `Briar Snags`, LA3 `Lingering Bile`, LA4 `Sand Ridges`, LA5 `Shatter Shards`, LA6 `Cinder Fall`, LA7 `Fae Glamour` (step-through copy per `LR55`), and LA8 `Geometric Formation` (`LR42`, `LR46`). | New | None |
| First-run teaching captions | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale (opening medians `15` at `0:15` and `16` at `0:30`; later captions use minute-matched crowds); non-blocking `Hold to ride` (`teach_ride_caption_s = 5.0 s`) with active-device icon, first-card `Choose a weapon or relic` with tool captions, first-chest Skip caption on the reveal and Collect caption on the summary (LR340), and first-boss danger-mark caption (`game-plan/GAME-PLAN-text.md`); fades cleanly without covering knight, danger marks, or boss bar. | New | None |
| Found-weapon banner | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale (level-entry crowd); non-blocking level-entry banner `A weapon can be found on this level: {weapon}` (`run.found.banner`, `found_weapon_banner_s = 4.0 s`) on reveal levels until bought (`LR23`, `LR76`, `LR81`); fades without stealing focus. | New | None |
| Level-up cards | Computer (`1920x1080`) | True play-view scale dimmed behind modal (minute-matched wave crowd); kit `UI17-1`; 3 vertical cards (`LR9`); uniform equipped Card Frame border (`LR8`); labelled badges (`Weapon` or `Relic`, `New`, `Evolve Ready`, `Mutation`, `Found`); 6+6 build strip; `1 of 3` queue counter; `Hold` button; Banish carried-item confirmation (`LR38`); live Skip XP amount; exact stat-tag lines and helper copy (`game-plan/GAME-PLAN-text.md`); controller focus ring; `overlay_safety_s = 0.4 s` on close (`LR60`). | Redraw | `UI3-1` |
| Level-up cards (layouts, short/fallback hand, Banish confirm) | iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`), plus computer (`1920x1080`) proof of fallback/Banish | True play-view scale dimmed behind modal; 3 columns on iPad, wide rows on sideways phone, 3 stacked horizontal rows on upright phone (`LR9`, `LR18`); one proof of the short and fallback-only hand (`Supplies`: `Heal` + `Gold` with tools dimmed, `LR24`); carried-item Banish confirmation (`LR38`). | New | None |
| Boss warning | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale with boss camera ease (`game-plan/BALANCE-feel.md`); `3.0 s` (`boss_warning_s = 3.0`) danger-coloured top banner with boss name and kind, pulsing edge vignette (1/s max), always-on entry-edge marker (`LR83`), faint moving arena ring locking at `3.0 s` (`LR29`), ordinary enemies fading to ash with no kills added (`LR33`), and dropped gems and coins staying where they fell (`LR62`). | New | None |
| Boss bar | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`) | True play-view scale; remove the second crimson seal from the boss plate (`LR57`); add lord 3-phase bar on all shapes (two notches at 2/3 and 1/3 health, `Phase 1 of 3`, `Guarded` phase-break shield hatch, `LR41`); on upright phone fill the right-of-slots span (moved down below the `LR35` kill pill, ending flush with slot bottom, `LR11`, `LR35`). | Redraw | `UI2-1`, `UI18-1`, `UI18-2` |
| Boss bar variants (Dread, Giant, Runner escape clock, Twin divider, sideways phone) | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale; no second seal (`LR57`); `Dread {boss}` + second iron band, Giant bar, Runner escape bar (`runner.escape_s = 30 s`, paused while Runner cannot be hit per `LR63`, always-on Runner marker and gate marks per `LR83`, switching to `Escaping` when expired per `LR32` revised), Twin Forge-Wardens divider (`One health for both`), and sideways phone centered boss bar (`LR18`). | New | None |
| Live lord overlays (`UI51`: Phase break and Level clear) | iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`); same live treatment on computer (`1920x1080`, no extra tile) | Per `LR92` and `game-plan/ENEMIES-lords.md`, one 2-moment strip per shape with a compact underbar caption centered on the lord bar (on the upright phone `Guarded` starts at the left end of the right-of-slots column, because the phase tag shares its row, and `Level clear` stands alone, centred, `LR109`), neutral light text on dark backing, no arena dimmer, and only the top-left level seal (`LR57`): Moment 1 **Phase break** switches the badge to `Phase 2 of 3` or `Phase 3 of 3` (`run.boss.phase`), hatches the held fill without hiding either notch, and shows `Guarded` (`run.boss.phase_break`) for `lord_phase_break_s = 2.0 s` until the next full tell; Moment 2 **Level clear** clears danger art on the final hit, holds the empty bar and both notches, and swaps to `Level clear` (`run.boss.stage_clear`, `120/14/1`) through `lord_death_s = 3.0 s` + `victory_settle_s = 1.2 s` before Victory (still camera/no flash and still settlement under Reduce Motion; rider defeat snapshots actual bar under `LR68`). | New | None (new code `UI51`) |
| Chest opening (5 moments and 1/3/5 peaks) | Computer (`1920x1080`) | True play-view scale dimmed behind modal; preserve lighting and art; unify keyhole lock plate, banner trim, and tile frames (`LR8`); add rank changes (`Rank {from} to {to}`), exact stat-tag lines (`game-plan/GAME-PLAN-text.md`), `Skip` cue from chest 1, `Redraw (1)` dimming to `(0)` when owned and hidden when unowned (`LR21`), verified `BALANCE.md` gold (`+60`, `+150`, `+250`; caught Runner war chest 3 or 5 items never 1 per `LR66`), and `overlay_safety_s = 0.4 s` on Collect (`LR60`). | Redraw | `UI13-1`, `UI13-2`, `UI13-3`, `UI13-4` |
| Chest opening (mobile/tablet layouts) and Evolve/Fuse choice | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale dimmed behind modal; iPad (centered chest + horizontal arc + side gold plate), upright phone (stacked vertical item rows above chest + sticky bottom `Collect` / `Redraw`), and sideways phone (compact chest + horizontal row + side buttons) (`LR18`); plus the new Evolve or Fuse choice screen (`LR25`) showing each ready transformation card (uses, gives, mount change, closes for this run) and `Not now`. | New | None |
| Evolution and fusion | Computer (`1920x1080`) | True play-view scale dimmed behind modal; keep `UI14-3` spark loop (swap Sunderlance text line only); in `UI14-1` Moment 2 keep `Gilded Spurs` whole (`LR13`) and use `card.evolved.evolved_sunderlance.desc`; in `UI14-2` restore Moment 4 crimson wax seal, use `card.fusion.comet_flail.desc`, state `One weapon slot freed` (`run.fuse.slot_freed`), and draw the freed slot empty (`LR13`); add `Skip` cue. | Redraw | `UI14-1`, `UI14-2` |
| Evolution and fusion | iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale dimmed behind modal; iPad (centered vortex and resting card + bottom `Continue`), upright phone (stacked source cards pulling to center + tall resting card + bottom `Continue`), and sideways phone (wide split source cards + centered resting card + side/bottom `Continue`) matching `UI14-1`, `UI14-2`, and `UI14-3` (`LR18`). | New | None |
| Pause | Computer (`1920x1080`) | True play-view scale dimmed behind modal (minute `07:42` crowd of about 105 enemies); widened two-area tabbed panel (`BUILD` + `STATS`) in kit `UI17-1`; run time, gold so far, hits taken, 6+6 ranks, live weapon damage, evolution/fusion partners, four buttons (`RESUME`, `SETTINGS`, `RESTART`, `LEAVE`), with `LEAVE` opening the new `Save and leave` / `End the run` prompt (`LR59`). | Redraw | `UI11-1` |
| Pause | iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale dimmed behind modal; landscape two-area on iPad and sideways phone; single-column scroll with sticky bottom action bar on upright phone (`LR18`). | New | None |
| Leave prompt (`LR59`) and Restart confirm | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | New `LR59` Leave prompt offering `Save and leave` (keeps saved run for Title/Main Menu `Resume`) or `End the run` (requires separate confirmation, `END THE RUN?`, key `run.pause.end_title`; keeps `gold_kept_on_death = 75%` start value, with no bonuses or defeat floor) plus `Cancel` (Back cancels); plus companion Restart confirm showing `You keep {amount} gold. No survival or clear bonuses.` (`GAME-PLAN-exact-rules.md` G6, `game-plan/GAME-PLAN-text.md`). | New | None |
| Revive prompt and post-revive safety window | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale with minute-matched crowd or boss ring; frozen lethal frame with `Rise again` (remaining charge) and `Fall`; Back does nothing (`LR28`); plus proof of the `2.0 s` post-revive safety window (`revive_health = 50%`, `revive_safety_s = 2.0 s`, `revive_boss_rest_s = 2.0 s` per `LR34`, cleared shots/marks). | New | None |
| Victory | Computer (`1920x1080`) | True play-view scale settled battlefield behind modal; remove `SEALS 2/3` (`LR12`); fix `TIME` to `10:00` (sample A `Seed 20015`) or `16:59` (`15:00` parked, sample C `Seed 20069`) and real kill count from `BALANCE.md` section 10; two-column layout with itemized gold (`Collected`, `Unopened chests` if any, `Survival bonus, 3 quarters`, `Clear bonus`, `First clear bonus`, `Total gold`, `Already in your purse`), level reached, `Damage by weapon` + DPS, unlocks + `Weapon revealed: {weapon}` with price (`LR23`), and four buttons (`NEXT LEVEL` or, on a lord's level, `CONTINUE` per LR374; `UPGRADES`, `RETRY`, `MAIN MENU`, `LR151`). | Redraw | `UI11-2` |
| Victory | iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale dimmed behind modal; two-column on iPad and sideways phone; stacked single column on upright phone (`LR18`). | New | None |
| Defeat | Computer (`1920x1080`) | Keep the `UI11-4` background as Brandon picked it (`LR75`); two-column layout with `TIME`, `KILLS`, `LEVEL`, itemized gold separating `Gold kept` and `Gold lost` (`gold_kept_on_death = 75%` start value, `LR22`), `Survival bonus, {n} quarters`, `Base pay` (`defeat_floor = 10`), `Total gold`, `Already in your purse`, first-defeat buy hint (`LR58`), `Damage by weapon` + DPS, and three buttons (`RETRY`, `UPGRADES`, `MAIN MENU`). | Redraw | `UI11-4` |
| Defeat (mobile/tablet and defeat-inside-ring proof) | iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`), plus computer (`1920x1080`) defeat-in-ring proof | Keep `UI11-4` background as picked (`LR75`); two-column on iPad and sideways phone, stacked single column on upright phone (`LR18`); plus defeat-inside-ring state (`LR68`) showing the boss's or lord's name and its health bar as it stood at defeat (with phase notches at 2/3 and 1/3 for a lord, e.g. `Castellan Vane`). | New | None |
| Controller lost | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | True play-view scale paused behind modal; pause overlay on controller disconnect mid-run (`game-plan/GAME-PLAN-text.md`); reconnect alone does not resume; any fresh input or `RESUME` tap clears it without leaking into play (`GAME-PLAN-exact-rules.md` I5). | New | None |
| Size check (true play-view scale) | Computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), sideways phone (`2556x1179`) | Line-up on Borderland Keep grass showing Knight (`1.00 L` body / `1.71 x 0.95 L` full sprite), Fodder (`0.55 L`), Heavy (`1.05 L`), Elite (`1.35 L`, steady gold rim per `LR70`), Boss (`1.85 L`), and Lord (`2.20 L`) side by side at exact true play-view `px/L` (`80.0 / 98.5 / 96.4 / 96.4 px/L` at `view_area_L2 = 324.0 L^2`) across all four device shapes (`game-plan/BALANCE-feel.md`). | New | None |
| View choice (three play-view sizes for Brandon) | Computer (`1920x1080`), upright phone (`1179x2556`) | Same live Borderland Keep minute `07:42` combat scene (about 105 enemies on screen, danger marks active, kit `UI17-1` HUD with `LR57` single top-left seal) rendered at three equal-area view sizes agreed with `game-plan/BALANCE-feel.md`: Option A Close `225 L^2` (`96.0 / 115.7 px/L`), Option B Recommended `324 L^2` (`80.0 / 96.4 px/L`), and Option C Wide `400 L^2` (`72.0 / 86.8 px/L`), so Brandon can pick gameplay zoom. Picked: Option B (LR339). | New | None |

Totals in the redraw list above: **26 rows** (**8 Redraw** rows covering 13 distinct drawn pictures, plus **18 New** rows for undrawn screens, states, device shapes, `UI51` live lord overlays, true-scale Size check, and View choice). `UI14-3` (Evolved moving frame) is `Keep as it is` (swap the single Sunderlance benefit text line only to match `UI14-1`).

Out-of-run screens owned by `game-plan/SCREENS-menus.md` (not repeated here): Title, Main menu (layout B), Settings, World map, Land view, Locked tooltip, Loadout, Outfitter, Upgrades, Buy or Refund confirm, Store, Stable, Codex, Resume run, Abandon confirm, Import confirm, Delete save confirm, Progress cannot be saved, Open in another tab, Mount won, and Campaign ending and credits.

---

Audit date: November 28, 2026 (Mountain Time).
Scope: All 14 drawn reference pictures for screens seen during a run (Screens 1 to 14: three HUD views, level-up cards, four chest-opening views, three evolution and fusion views, pause, victory, and defeat) plus all 12 undrawn in-run screens, states, and scale proofs (Screens 15 to 26, including `UI51` live lord overlays under Screen 18), updated to apply `LEAD-RULINGS.md` (`LR1` through `LR94`, including Round 2 and closing rulings `LR55`, `LR57`, `LR58`, `LR59`, `LR60`, `LR62`, `LR63`, `LR66`, `LR68`, `LR70`, `LR75`, `LR76`, `LR77`, `LR80`, `LR81`, `LR82`, `LR83`, `LR88`, `LR91`, `LR92`, `LR93`, `LR94`), `game-plan/GAME-PLAN-systems.md`, `game-plan/GAME-PLAN-exact-rules.md`, `game-plan/GAME-PLAN-text.md`, `game-plan/GAME-PLAN-settings.md`, `game-plan/GAME-PLAN-catalogue.md`, `game-plan/BALANCE.md`, `game-plan/BALANCE-feel.md`, `game-plan/BALANCE-build.md`, `game-plan/BALANCE-weapons.md`, `game-plan/ENEMIES-behaviours.md`, `game-plan/ENEMIES-bosses.md`, and `game-plan/ENEMIES-lords.md`.
Sources checked: `SPINE.md`, `LEAD-RULINGS.md` (`LR1` to `LR94`), `LEAD-NOTES-ROUND2.md`, `game-plan/GAME-PLAN-systems.md`, `game-plan/GAME-PLAN-exact-rules.md`, `game-plan/GAME-PLAN-text.md`, `game-plan/GAME-PLAN-settings.md`, `game-plan/GAME-PLAN-catalogue.md`, `game-plan/BALANCE.md`, `game-plan/BALANCE-feel.md`, `game-plan/BALANCE-build.md`, `game-plan/BALANCE-weapons.md`, `game-plan/ENEMIES-behaviours.md`, `game-plan/ENEMIES-bosses.md`, `game-plan/ENEMIES-lords.md`, `game-plan/SCREENS-menus.md`, `PLAN.md` (his words of about 5:20 and 5:42 PM MT, Nov 28, 2026), `PLAN.md`, `BASE-PLAN.md`, `ROUND3-DECISIONS.md`, `rules.md`, `bosses.md`, `ui_ux_menu_researcher.md`, `visual_and_interface_bar.md`, Round 4 `README.md`, and `SHEETS-PLAN.md`.

Fact ownership follows `LEAD-RULINGS.md` and `LEAD-NOTES-ROUND2.md`: `game-plan/GAME-PLAN-systems.md` owns run rules, weapons, relics, evolutions, fusions, mutations, and the screen list; `game-plan/GAME-PLAN-exact-rules.md` owns exact execution rules; `game-plan/GAME-PLAN-text.md` owns every player-facing word (`LR76`, `LR81`); `game-plan/GAME-PLAN-settings.md` owns every setting, default, colour set, and control map (`LR77`); `game-plan/GAME-PLAN-catalogue.md` owns store, mount, achievement, and Bestiary lists (`LR77`); `game-plan/BALANCE.md` owns run economy, pacing, crowd budgets, and checked fixed-seed samples; `game-plan/BALANCE-feel.md` owns viewport scale in `L`, camera zoom, body lengths, steering, and fields; `game-plan/BALANCE-weapons.md` owns all 42 weapon tables; `game-plan/BALANCE-build.md` owns all 12 relics per rank, statuses (`status_freeze_s = 0.75 s` on regulars, half on elites; `snare_root_s = 0.80 s`), push/root/Freeze, and mutation stages; `game-plan/ENEMIES-behaviours.md`, `game-plan/ENEMIES-bosses.md`, and `game-plan/ENEMIES-lords.md` own land rules, boss warnings, arenas, boss bars, and lord phases. Numbers read off the existing Round 3 and Round 4 pictures remain in the Inventory tables strictly as `MEASURED` samples on the current art.

Claim labels follow `SPINE.md`: STATED (written in a plan file, lead ruling, or owner message), MEASURED (read directly from the picture, pixel grid, or model), PROPOSAL (our recommendation, not an owner decision), UNKNOWN (not stated in any plan file or opened source). Decision IDs (`DR-1` through `DR-15`) link to the Decision records table at the end.

## Canonical device sizes and true play-view scale

Agreed with the feel numbers writer (`game-plan/BALANCE-feel.md` section 1, MEASURED via Pillow and `game-plan/model/check_feel.py`):

| Device shape | Canonical pixel size | Point / density | Aspect | Visible play view (`324 L^2`) | True scale (`px/L`) | Full knight sprite (`1.71 x 0.95 L`) | Ordinary crowd cap (`BALANCE.md`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Computer 16:9 | `1920 x 1080 px` | `1920 x 1080 @1x` | 1.778 | `24.00 x 13.50 L` | `80.0 px/L` | `137 x 76 px` | `300` (`450` event) |
| iPad 4:3 | `2048 x 1536 px` | `1024 x 768 pt @2x` | 1.333 | `20.78 x 15.59 L` | `98.5 px/L` | `169 x 93 px` | `220` (`300` event) |
| Upright phone 9:19.5 | `1179 x 2556 px` | `393 x 852 pt @3x` | 0.462 | `12.23 x 26.50 L` | `96.4 px/L` | `165 x 91 px` | `150` (`220` event) |
| Sideways phone 19.5:9 | `2556 x 1179 px` | `852 x 393 pt @3x` | 2.168 | `26.50 x 12.23 L` | `96.4 px/L` | `165 x 91 px` | `150` (`220` event) |

Why every redraw must change figure scale (`game-plan/BALANCE-feel.md` section 1, MEASURED):

- The three HUD pictures Brandon passed (`UI2-1`, `UI18-1`, `UI18-2`) drew `1 L` (the horse's core body length) at `190`, `188`, and `195 px` inside smaller canvases (`1672`, `1448`, and `941 px` wide), giving drawn view widths of `8.80 L`, `7.70 L`, and `4.83 L` (`41.4` to `44.5 L^2` visible area) against the live play-view widths of `24.00 L`, `20.78 L`, and `12.23 L` at `view_area_L2 = 324.0 L^2`. On a like-for-like screen-width share, the knight takes **2.73 times** (`24.00 / 8.80`), **2.70 times** (`20.78 / 7.70`), and **2.53 times** (`12.23 / 4.83`) more of the screen's width in the drawn pictures than he will at `324.0 L^2` (`80.0 / 98.5 / 96.4 px/L` on the canonical screens). At `8.80 x 4.95 L`, a `12.0 L` boss ring or `5.0 L` Bolt lane cannot fit on screen and a `4.4 L/s` enemy reaches the knight in `0.56 s`.
- Every run screen in the redraw list above must therefore be painted at its device's true `px/L` scale (`80.0 / 98.5 / 96.4 / 96.4 px/L`, or `64.0 / 81.4 / 96.4 / 77.2 px/L` inside an `8 L` lord ring with `boss_camera_fit` on per `game-plan/BALANCE-feel.md` section 2) and show a crowd as thick as `game-plan/BALANCE.md` section 6 gives for the minute shown: about `15` to `25` enemies at `0:00` to `0:30` (teaching and found-weapon screens), about `100` to `130` mixed enemies (`55%` Fodder, `25%` Light, `14%` Medium, `6%` Heavy) at `07:42` (wave combat, Pause, Level-up, and View choice), and `0` ordinary enemies inside the locked boss or lord ring at `15:00` (with dropped gems and coins remaining on the grass per `LR62`).
- Two dedicated reference sheets prove scale before bulk redraws begin: **Screen 25 (Size check)** shows Knight, Fodder, Heavy, Elite, Boss, and Lord side by side at true `px/L` on all four canonical pixel sizes, and **Screen 26 (View choice)** shows the same `07:42` combat scene at three agreed equal-area sizes (`225`, `324`, and `400 L^2`) on computer (`1920x1080`) and upright phone (`1179x2556`) for Brandon to pick.

Caption auto-fade start values set here (`PROPOSAL`, owned by `game-plan/SCREENS-run.md`):

- `teach_ride_caption_s = 5.0` (seconds before `Hold to ride` fades if the player has not yet steered; clears immediately on steering; Screen 15).
- `found_weapon_banner_s = 4.0` (seconds the `A weapon can be found on this level: {weapon}` level-entry banner, key `run.found.banner` in `game-plan/GAME-PLAN-text.md` per `LR23`, `LR76`, `LR81`, stays before a `0.4 s` fade; Screen 16).
- `land_rule_caption_s = 4.5` (seconds each Lands 2 to 8 first-meeting land-rule caption stays on level 1 before fading; Screen 19).

## Shared visual kit and cross-screen findings

On November 28, 2026 (message 37), Brandon picked interface kit `UI17-1`: dark hammered iron panels, warm gold trim, and a crimson wax seal bearing an eight-point star flanked by gold fern leaves (STATED). Two of the 14 pictures (`UI2-1` and `UI3-1`) are from Round 3 and still use the older kit without the crimson seal and leaves (MEASURED). The title of the game is `DUSK KNIGHT` everywhere.

Cross-screen rulings governing all redraws and new screens below:

- Gold scale (`LR19`, `DR-1`): Gold counts in hundreds and thousands, matching the scale already drawn on the HUD and Store. Every sample amount below uses `game-plan/BALANCE.md` start values: `coin` = 1, `pouch` = 10, `purse` = 50, `boss_gold_pile` = 40, `chest_gold` = 60 / 150 / 250, `quarter_bonus` = 25, `clear_bonus` = 150, `first_clear_bonus` = 200, `lord_clear_bonus` = 300, `lord_first_clear_bonus` = 400, `gold_kept_on_death` = 0.75 (75%), `defeat_floor` = 10, and `land_gold_step` = 0.25 (`1 + 0.25 x (land - 1)`) (STATED, `LEAD-RULINGS.md`, `game-plan/BALANCE.md`).
- HUD contents, single top-left wax seal, run level, kill count, and boss arrival (`LR10`, `LR33`, `LR35`, `LR57`, `LR62`, `DR-2` to `DR-7`): Brandon asked on November 28, 2026 (message 37): "I'm looking at the user interface HUD on iPad and it shows our level I actually think levels are really cool but is that something we had anticipated and planned?" (STATED). The game has an in-run experience level starting at 1 every run and resetting between runs, with no account level (`game-plan/GAME-PLAN-systems.md`). Per `LR10`, `LR35`, and `LR57`, the HUD keeps what Brandon passed (top-left level badge wearing the crimson wax seal on every device shape as on `UI18-1` with **no second seal on the boss plate**, full-length health bar top left, full-width cyan-blue experience bar, centered timer, gold, pause, two rows of six slots), puts the kill count **beside** the gold on computer, iPad, and sideways phone and **under the gold, right aligned** on the upright phone (`LR35`), adds a thin health bar under the mount (with a setting in `game-plan/GAME-PLAN-settings.md` to hide it), adds rank pips on filled slots and a `READY` mark on any weapon ready to evolve, and never places a relic in the weapon row. Per `LR33` and `LR62`, ordinary enemies fade to ash at boss arrival with no kills added, and dropped gems and coins stay where they fell (`GAME-PLAN-exact-rules.md` F2 stands; no pull at boss warning).
- Card borders, count, fallbacks, Banish, and return safety (`LR8`, `LR9`, `LR23`, `LR24`, `LR38`, `LR60`, `DR-8`, `DR-9`): On the level-up screen, the card border is the player's equipped Card Frame cosmetic and never carries gameplay meaning (`LR8`). All cards wear the same frame style; kind and state show through labelled badges (`Weapon` or `Relic`, `New`, `Evolve Ready`, `Mutation`, `Found`, `Supplies`) and the partner icon (`game-plan/GAME-PLAN-text.md`). Three cards show side by side on computer and iPad, wide rows on sideways phone, and three stacked horizontal rows on upright phone (`LR9`, `LR18`). With fewer than three legal picks, the hand fills with `Heal` (`full_build_heal` = 10% max health, start value) then `Gold` (`full_build_gold` = 25 gold x land factor, start value), showing a 2-card `Supplies` hand with all four tools dimmed when no legal picks remain (`LR24`). Banishing a carried item shows an explicit confirmation warning before spending the charge (`LR38`). When the last reward overlay closes and returns to live play, the rider gets `overlay_safety_s = 0.4 s` of brief safety (not between chained overlays and not after Pause, `LR60`, `game-plan/GAME-PLAN-exact-rules.md`).
- Chests, Redraw, Runner war chests, Evolve/Fuse choice, and end of level (`LR6`, `LR13`, `LR21`, `LR25`, `LR26`, `LR60`, `LR66`): Chest redraw (`single_chest_redraw` = 6,000 gold once, start value) grants one redraw charge per run (`chest_redraw_charges` = 1), shown as `Redraw (1)` on the chest summary, dimming to `Redraw (0)` after use, and absent when not owned (`LR21` revised). A caught Runner's war chest pays 3 or 5 items (never 1, `war_chest_odds`), and a Dread Runner always pays 5 (`runner.dread_chest`, `LR66`). When an evolution or fusion is ready, the chest shows each ready change as a choice card (what it uses, gives, does to the mount, and closes for this run) plus `Not now` (`LR25`). Closing the last chest back to live play grants `overlay_safety_s = 0.4 s` (`LR60`). On the last kill of a level, danger stops, gems and coins fly in over `victory_settle_s`, no hand opens, ground chests pay base chest gold only, then Victory opens; after a lord's first clear (including `Mount won: White Hart` after The Gloaming Queen, a cosmetic look with the same stats, `LR111`) `CONTINUE` (LR374) plays the mount reveal (`game-plan/SCREENS-menus.md`) then the map with fog lifting, and after the Dawn Archon's first clear `CONTINUE` plays the Gryphon reveal, ending, and Credits (`game-plan/SCREENS-menus.md`), then the fully open map (per `GAME-PLAN-exact-rules.md` F6/I4, Back on Mount won or ending returns to Victory pending, and Back on Credits before first completion returns to ending; `LR26` revised).
- Text size (`text_size_pct` in `game-plan/GAME-PLAN-settings.md`, LR321): at 125% and 150% reading text scales, which is every word set in mixed case (names, descriptions, values, captions, teach lines, card text); a label set in capitals on a control or a bar, the title lettering and the HUD's numerals and name plate do not. A row or card grows in height, then a pair of controls side by side stacks, then a line wraps; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 x 48 pt. The level-up hand, the chest and every prompt show every choice without scrolling at every text size on every shape; to make room the layout gives up spare padding down to 8 pt, then the card picture down to 48 pt, and if it still misses the layout's writer reports it. LR360 amends this for the chest's Evolve or Fuse choice (Screen 21) alone: there three or more ready changes scroll where they do not fit after these give-ups.
- Leave prompt, Back rules, and translation-ready text (`LR27`, `LR28`, `LR36`, `LR59`, `LR76`, `LR81`): Pause has no standalone Save button on its four-button bar (`RESUME`, `SETTINGS`, `RESTART`, `LEAVE`); pressing `LEAVE` opens the new `LR59` Leave prompt (`LEAVE THE RUN?`) offering `Save and leave` (`Your run is kept. Resume it from the menu.`; if saving fails, the run stays frozen and shows `Progress cannot be saved`) or `End the run` (`You keep {amount} gold. No survival or clear bonuses.`, settles as defeat, `game-plan/GAME-PLAN-exact-rules.md` G6) plus `Cancel`. Every screen obeys the Back table (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4): in live combat Back opens Pause; on Level-up cards, Chest, Evolution/Fusion, and Revive prompt Back does nothing, except that inside the pick step of Hold or Banish on the Level-up cards it does what the step's `Cancel` does and nothing else (LR349 (4)). Per `LR36`, `LR76`, and `LR81`, every player-facing word is owned by `game-plan/GAME-PLAN-text.md` and rendered live as translatable text with horizontal padding for longer languages.
- Four canonical device shapes and true play-view scale (`LR18`, `game-plan/BALANCE-feel.md`): Every run screen is planned for computer (`1920x1080`), iPad (`2048x1536`), upright phone (`1179x2556`), and sideways phone (`2556x1179`), painted at true `px/L` scale (`80.0 / 98.5 / 96.4 / 96.4 px/L` at `view_area_L2 = 324.0 L^2`) with crowd thickness matching `game-plan/BALANCE.md` for the minute shown.
- Edge warning cues vs `offscreen_arrows` (`LR83`, `game-plan/GAME-PLAN-settings.md`): Attack-entry chevrons for off-screen attacks, the boss/lord/Runner direction marker, and the Runner's gate marks are **always on** and cannot be turned off; the `offscreen_arrows` setting in `game-plan/GAME-PLAN-settings.md` hides **only** chest and elite arrows.
- Hit and dodge moments in pictures (LR333 (10), PROPOSAL of Project Planner): In any picture, preview or lesson: a hit moment shows the pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside. The painted footprint is the card's shape grown outward by `mark_paint_outset_L` (0.47 L) on every side (LR333 (3)).
- Weapon hit visuals (`LR82`, `LR78`): A foe takes at most one Greatsword side cut in one attack (the 20-degree front overlap closes any gap, and the evolved circle is its own hit); when a chain or bounce weapon has no unhit foe in reach, each unused jump is drawn leaving and coming back to the last-hit target at the weapon's jump gap; the returns together deal the weapon's configured share of the first hit.
- Passing notices, rule PN (LR346, LR367; PROPOSAL of Project Planner): A notice that passes on its own is drawn in `ribbon.caption`, one at a time. It stays `found_weapon_banner_s` (4.0 s) and fades over 0.4 s (Screen 16, `How long it stays`). It never takes focus and never stops the clock. Two that arise together are shown in the order they arose. A boss warning or a boss bar that needs the place takes it at once and the notice is not brought back. The rows that use it: LR346 (`{boss} got away.`, Screen 18) and LR367 (`Kept {amount} gold from the last run.`, Screen 22).
- A dimmed control says why, rule DR (LR350, LR355; PROPOSAL of Project Planner): Any dimmed button that the player could expect to work carries one reason line under it, as the hand's tools already do (`run.card.tool_dim_reroll` and `run.card.tool_dim_used` in `GAME-PLAN-text.md`). The rows that use it: LR350 (the hand's dimmed tools, Screens 4 and 20) and LR355 (the chest's dimmed Redraw, Screen 5).

---

## Screen 1: HUD on a computer (`UI2-1`)

File: `references/drafts/round-3/Rouge lite Game - Round 3 UI2-1 - 1672x1054.jpg` (1672 by 1054 pixels; top gray label bar is 113 pixels tall, gameplay art is 1672 by 941 pixels) (MEASURED).
Device shape covered: Computer only (`1920 x 1080 px` canonical target; see `UI18-1` for iPad, `UI18-2` for upright phone; sideways phone HUD still to draw per `LR18`).

### Inventory (`UI2-1`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI2-1` in white inside a black rounded box on a flat gray strip | Top-left header strip | MEASURED |
| Experience bar | Full-width bright cyan-blue bar in a dark iron and gold frame with pointed diamond endcaps, about 52% filled | Across top edge of gameplay area | MEASURED |
| Run level pill | `Level 12` in white serif inside a dark iron hexagon-sided gold-trimmed frame | Top-left, just below experience bar | MEASURED |
| Player health bar | Red bar labeled `120 / 150` in white serif inside a pointed dark iron frame, about 75% filled, joined to the right side of the `Level 12` pill | Top-left, beside `Level 12` | MEASURED |
| Top slot row | 6 square iron-framed slots: slot 1 Greatsword, slot 2 Knight's Lance (with red tassel), slot 3 Whetstone (grey rectangular bar), slots 4 to 6 empty; no rank pips or badges | Top-left, below `Level 12` and health bar | MEASURED |
| Bottom slot row | 6 square iron-framed slots: slot 1 Gilded Spurs, slots 2 to 6 empty; no rank pips or badges | Top-left, below top slot row | MEASURED |
| Run clock | `07:42` in large white serif numerals, no box | Top-center, below experience bar | MEASURED |
| Boss nameplate | `Castellan Vane` in gold serif inside a dark iron beveled plaque with gold rivets | Top-center, directly below `07:42` | MEASURED |
| Boss health bar | Long red bar inside a pointed dark iron frame, about 75% filled, no numbers | Top-center, directly below `Castellan Vane` | MEASURED |
| Gold counter | Stacked gold coin icon beside `1,284` in white serif inside a dark iron gold-trimmed plate | Top-right, left of pause button | MEASURED |
| Pause button | Two vertical white bars (`||`) inside a square chamfered dark iron gold-trimmed button | Top-right corner | MEASURED |
| Gameplay scene | Mounted knight riding right in sunlit Borderland Keep ruins at `190 px/L` on a `1672 px` canvas (`8.80 L` wide vs `24.00 L` planned, `2.73x` share of screen width); Castellan Vane upper right; Boar Raiders and Gargoyle Hounds scattered across the field; cyan XP gems and gold coins on grass; no health bar under horse; no arena ring | Full background | MEASURED |

Spelling check: every word and number in the HUD is spelled cleanly and readable (MEASURED). Note that the file name outside the image uses `Rouge lite` instead of `Roguelite` (MEASURED).

### Check (`UI2-1`)

- True play-view scale (`game-plan/BALANCE-feel.md` section 1): CHANGE. The current picture draws `1 L` at `190 px` across `1672 px` (`8.80 L` wide, `43.6 L^2` visible) against the `1920 x 1080` play view's `24.00 L` width (`324.0 L^2`), so the knight takes `2.73x` more of the screen's width than he will in play. Redraw at true play-view `px/L` (`80.0 px/L` in open waves at `324.0 L^2`; `64.0 px/L` at `1.25x` `boss_camera_fit` inside Castellan Vane's `8 L` lord ring) so the knight, lord, arena wall, and readable attack tells match actual gameplay (MEASURED, `game-plan/BALANCE-feel.md`).
- Interface kit and single top-left wax seal (`UI17-1`, `LR57`): CHANGE. `SPINE.md` and Brandon (Nov 28, message 37) picked `UI17-1`. Per `LR57`, put the crimson wax seal on the top-left `Level 36` badge (as on `UI18-1`), and put **no second seal** on the boss nameplate (STATED).
- Experience bar (full width, cyan-blue) and `Level` badge beside health bar: MATCHES THE PLAN (`LR10`, `LR57`, `GAME-PLAN-systems.md`, `DR-2`). On a parked `15:00` Castellan Vane fight in Land 1 level 10, `game-plan/BALANCE.md` section 10 checked sample C (`Seed 20069`, 13 permanent ranks per `LR58`) sets the rider's level at `Level 36` (MEASURED from model).
- Health bar `120 / 150` top-left: MATCHES THE PLAN for position and format (`LR10`, `GAME-PLAN-systems.md`; `game-plan/BALANCE.md` start values: `knight_health` = 100, `up_health` = +10% per rank up to 5 ranks = 150 max health; `112 / 120` in checked sample C `Seed 20069`), CHANGE for missing the thin health bar under the mount (`LR10`, `DR-3`).
- Two rows of 6 slots: MATCHES THE PLAN for slot counts (`GAME-PLAN-systems.md` D21, `LR10`), CHANGE for contents because slot 3 of the top (weapon) row holds Whetstone, which is a relic (`GAME-PLAN-systems.md` section 4, `### The 12 relics`). Move Whetstone to the bottom (relic) row (`LR10`, `DR-5`).
- Run clock `07:42` with `Castellan Vane`: CHANGE (impossible combination). `ENEMIES-bosses.md` (`### The 3 second warning`, `### The clock`) and `ENEMIES-lords.md` (`### Fight, space and warnings`, `### Phases, loops, helpers and the wall`) state that the clock parks during boss fights, and Castellan Vane is the Borderland Keep level 10 lord who arrives only at a parked `15:00` with three phases, two notches (at two-thirds and one-third health remaining on one continuous bar, no refills), and a current-phase indicator (`LR41`, STATED). Either keep Castellan Vane with a parked `15:00` clock plus lord phase notches, or show a mid-level wave scene at `07:42` with ~105 enemies (`game-plan/BALANCE.md` section 6).
- Boss nameplate `Castellan Vane` and red boss health bar: MATCHES THE PLAN for position (`LR11` keeps boss bar position as drawn on computer and iPad), CHANGE to add the lord bar's two phase notches and `Phase 1 of 3` indicator (`run.boss.phase` in `game-plan/GAME-PLAN-text.md`, `LR41`, `ENEMIES-lords.md`, `### Phases, loops, helpers and the wall`) with **no second crimson seal** on the boss plate (`LR57`).
- Gold counter `1,284`: MATCHES THE PLAN for position and hundreds-and-thousands scale (`LR19`, `DR-1`). In `game-plan/BALANCE.md` section 10 checked sample C (`Seed 20069`, Land 1 level 10 Castellan Vane fight, MEASURED from the model), collected gold at `15:00` is `1,118` (`1,160` collected and `1,935` total banked on clear).
- Pause button `||`: MATCHES THE PLAN (`LR10`, `SHEETS-PLAN.md`). Back (`Escape`, controller `B`, Back arrow) opens Pause (`LR28`).
- Ordinary enemies swarming during boss fight and gem handling: CHANGE (`LR33`, `LR62`). `ENEMIES-bosses.md` section 1 states that when a boss arrives, ordinary enemies fade to ash (not counted as kills on the HUD, `LR33`) and a `0.4 L` arena band with inward ticks rises into a low wall of Borderland Keep sharpened stakes and torn blue banners (`8 L` radius for a lord, `6 L` for a boss) (STATED). Per `LR62`, dropped gems and coins **stay where they fell** on the grass (`GAME-PLAN-exact-rules.md` F2 stands; no pull at boss warning).
- Mount look has no visible mutations: CHANGE. Carrying `Greatsword` at rank 3 and `Knight's Lance` at rank 5 triggers stacked mount mutations (`War Barding` flank/rump plates for Steel Stage 2 and `Wings of Light` brighter halo and small folded wings for Holy Stage 2, `GAME-PLAN-systems.md` section 7 and D30, `game-plan/BALANCE-build.md`) that must show on the horse.
- Translation-ready live text: CHANGE (`LR36`, `LR76`, `LR81`). Every HUD word (`Level`, boss name, `Phase 1 of 3`, `READY`, owned by `game-plan/GAME-PLAN-text.md`) is rendered live as translatable text with padding, never baked into frame art.

Plan has it, picture does not (`UI2-1`):

- True play-view figure scale (`1920 x 1080 px` at `80.0 px/L` in open waves, `64.0 px/L` inside Castellan Vane's `8 L` ring with `boss_camera_fit` on per `game-plan/BALANCE-feel.md`).
- Single crimson wax seal on the top-left `Level 36` badge (matching `UI18-1`, with no second seal on the boss plate, `LR57`).
- Thin red health bar directly under the mount (with a setting in `game-plan/GAME-PLAN-settings.md` to hide it; `LR10`, `DR-3`).
- Kill count beside the gold counter (`LR10`, `LR35`, `DR-4`; `game-plan/BALANCE.md` section 10 checked sample C, `Seed 20069`, gives `7,989` kills at `15:00` on Land 1 level 10, MEASURED from the model, not play; excludes boss-warning field clear per `LR33`).
- Rank pips on equipped weapon and relic slots (`LR10`, `DR-5`).
- Evolution `READY` mark on a rank-5 weapon paired with its relic (`LR10`, `DR-5`).
- Off-screen edge arrow pointing to an unopened chest (`GAME-PLAN-systems.md` D23, `DR-6`; per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-settings.md` hides only chest and elite arrows, while attack-entry chevrons, the boss/lord/Runner marker, and Runner gate marks stay always on).
- Lord bar phase notches (two notches at two-thirds and one-third health remaining on one continuous bar) and small current-phase mark (`Phase 1 of 3`), plus a parked `15:00` clock (`LR41`, `ENEMIES-lords.md`, `### Phases, loops, helpers and the wall`).
- Borderland Keep arena band (`0.4 L` band with inward ticks) and low wall of sharpened stakes and torn blue banners (`8 L` radius), with ordinary enemies cleared (`LR33`) and dropped gems and coins remaining on the grass (`LR62`).
- Stacked mount mutations visible on the Destrier matching the equipped weapons (`GAME-PLAN-systems.md` D30).
- Revive count, mutation readout, or card tool counts: NOT IN ANY PLAN for the live HUD (`GAME-PLAN-systems.md` shows mutations on the mount itself, revives on Pause/death, and card tools on the level-up screen; `DR-6`).

### Verdict (`UI2-1`)

Draw again (computer shape, `1920 x 1080 px`). Paint at true play-view scale (`64.0 px/L` at `1.25x` lord ring fit on `1920x1080`, `game-plan/BALANCE-feel.md`), update to kit `UI17-1` with the crimson wax seal on the top-left `Level 36` badge and **no second seal** on the boss plate (`LR57`), fix the impossible `07:42` + Castellan Vane pairing (park at `15:00` with two phase notches at 2/3 and 1/3 health and `Phase 1 of 3`, `LR41`), move Whetstone out of the weapon row into the relic row, add slot rank pips and an evolution `READY` mark, add the kill count beside gold (`7,989` from checked sample C, `Seed 20069`, excluding field clear per `LR33`), add the thin health bar under the mount, add an off-screen chest pointer (`LR83` split), show stacked mount mutations on the horse, set sample numbers from `game-plan/BALANCE.md` section 10 checked sample C (`Seed 20069`: `Level 36`, `112 / 120` health, `1,118` gold collected at `15:00`, `7,989` kills, 7 chests), render all text live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), and draw the Borderland Keep `8 L` stake-and-banner arena wall with ordinary enemies cleared (`LR33`) and dropped gems and coins staying where they fell (`LR62`).

---

## Screen 2: HUD on an iPad (`UI18-1`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI18-1 - 1448x1178.jpg` (1448 by 1178 pixels; top dark label bar is 92 pixels tall, gameplay art is 1448 by 1086 pixels) (MEASURED).
Device shape covered: iPad only (`2048 x 1536 px @2x` canonical target).

### Inventory (`UI18-1`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI18-1` (bold white) and `HUD on iPad` (light gray) on a dark strip | Top-left header strip | MEASURED |
| Experience bar | Full-width cyan-blue bar in an iron and gold frame with pointed diamond endcaps, about 65% filled | Across top edge of gameplay area | MEASURED |
| Crimson wax seal | Round red wax seal stamped with an eight-point star, no fern leaves | Overlapping left end of `Level 12` pill, top-left | MEASURED |
| Run level pill | `Level 12` in white serif inside a dark iron gold-trimmed plate | Top-left, right of the crimson seal | MEASURED |
| Player health bar | Red bar labeled `120 / 150` in white serif inside a pointed dark iron frame, about 75% filled, joined to `Level 12` | Top-left, beside `Level 12` | MEASURED |
| Top slot row | 6 square iron-framed slots: slot 1 Greatsword, slot 2 Knight's Lance, slot 3 Whetstone (grey rectangular bar), slots 4 to 6 empty; no rank pips or badges | Top-left, below `Level 12` and health bar | MEASURED |
| Bottom slot row | 6 square iron-framed slots: slot 1 Gilded Spurs, slots 2 to 6 empty; no rank pips or badges | Top-left, below top slot row | MEASURED |
| Run clock | `07:42` in large white serif numerals, flanked left and right by tapered gold spear-point lines and four-point diamonds | Top-center, below experience bar | MEASURED |
| Boss frame | Single unified dark iron beveled panel with gold trim and side rivets containing `Castellan Vane` in gold serif above a red health bar (about 75% filled, no numbers) | Top-center, directly below `07:42` | MEASURED |
| Gold counter | Stacked gold coin icon beside `1,284` in white serif inside a chamfered dark iron gold-trimmed plate | Top-right, left of pause button | MEASURED |
| Pause button | Two vertical white bars (`||`) inside a square chamfered dark iron gold-trimmed button | Top-right corner | MEASURED |
| Gameplay scene | Mounted knight riding right in Borderland Keep ruins at `188 px/L` on a `1448 px` canvas (`7.70 L` wide vs `20.78 L` planned, `2.70x` share of screen width); Castellan Vane at upper right; Boar Raiders and Gargoyle Hounds scattered around; cyan XP gems and gold coins; no under-horse health bar; no arena ring | Full background | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Check (`UI18-1`)

- True play-view scale (`game-plan/BALANCE-feel.md` section 1): CHANGE. The current picture draws `1 L` at `188 px` across `1448 px` (`7.70 L` wide, `44.5 L^2` visible) against the `2048 x 1536` play view's `20.78 L` width (`324.0 L^2`), so the knight takes `2.70x` more of the screen's width than he will in play. Redraw at canonical `2048 x 1536 px @2x` (`98.5 px/L` in open waves at `324.0 L^2`; `81.4 px/L` at `1.21x` `boss_camera_fit` inside Castellan Vane's `8 L` lord ring) (MEASURED).
- Interface kit `UI17-1` and single top-left wax seal (`LR57`): MATCHES THE PLAN (`SPINE.md`, Brandon message 37, `LR57`). Per `LR57`, `UI18-1`'s placement of the crimson wax seal on the top-left level badge is the standard for **all four device shapes**, and the boss plate has **no second seal**.
- Experience bar and `Level` badge: MATCHES THE PLAN (`LR10`, `LR57`, `DR-2`; `Level 36` at `15:00` in checked sample C `Seed 20069` per `game-plan/BALANCE.md` section 10).
- Health bar top-left: MATCHES THE PLAN (`LR10`, `112 / 120` at `15:00` in checked sample C `Seed 20069`; `knight_health` = 100 base and `up_health` = 10% per rank (150 max health at 5 ranks), start values per `game-plan/BALANCE.md`), CHANGE for missing the thin bar under the mount (`LR10`, `DR-3`).
- Slots (6 and 6): MATCHES THE PLAN for slot counts (`LR10`), CHANGE for contents because Whetstone (a relic raising Damage via `relic_whetstone`, `game-plan/BALANCE-build.md`) sits in weapon slot 3 (MEASURED).
- Clock `07:42` and unified boss panel (`Castellan Vane` + red bar): MATCHES THE PLAN for placement (`LR10`, `LR11` keeps iPad boss bar where drawn, `LR57` keeps no seal on the boss plate), CHANGE for the impossible `07:42` + Castellan Vane pairing (park at `15:00` with two phase notches at 2/3 and 1/3 health and `Phase 1 of 3`, `run.boss.phase` in `game-plan/GAME-PLAN-text.md`, `LR41`, `ENEMIES-lords.md`, `### Phases, loops, helpers and the wall`).
- Gold counter `1,284`: MATCHES THE PLAN for position and hundreds-and-thousands scale (`LR19`; `1,118` collected at `15:00` in checked sample C `Seed 20069` per `game-plan/BALANCE.md` section 10).
- Kill counter: CHANGE (`LR10`, `LR35`). On iPad, the kill count sits **beside** the gold counter (`7,989` from `game-plan/BALANCE.md` section 10 checked sample C, `Seed 20069`, at `15:00` on Land 1 level 10, excluding boss-warning field clear per `LR33`).
- Pause button `||`: MATCHES THE PLAN (`LR10`). Back opens Pause (`LR28`).
- Ordinary enemies, gems, and unmutated horse around Castellan Vane: CHANGE (`LR33`, `LR62`). `ENEMIES-bosses.md` section 1 clears ordinary enemies without counting kills (`LR33`) and raises the Borderland Keep `8 L` stake-and-banner arena wall; dropped gems and coins stay where they fell (`LR62`); `GAME-PLAN-systems.md` D30 shows stacked mutations on the horse.

Plan has it, picture does not (`UI18-1`):

- True play-view figure scale (`2048 x 1536 px` at `98.5 px/L` in open waves, `81.4 px/L` inside Castellan Vane's `8 L` ring per `game-plan/BALANCE-feel.md`).
- Thin red health bar directly under the mount (with a setting in `game-plan/GAME-PLAN-settings.md` to hide it; `LR10`, `DR-3`).
- Kill count beside the gold counter (`LR10`, `LR35`, `DR-4`; excludes field clear per `LR33`).
- Slot rank pips and evolution `READY` mark (`LR10`, `DR-5`).
- Off-screen edge arrow for an unopened chest (`GAME-PLAN-systems.md` D23, `DR-6`; per `LR83`, `offscreen_arrows` hides only chest and elite arrows, while attack-entry chevrons, boss/lord/Runner markers, and Runner gate marks stay always on).
- Lord bar phase notches (2/3 and 1/3 health) and `Phase 1 of 3` indicator at parked `15:00` (`LR41`, `ENEMIES-lords.md`, `### Phases, loops, helpers and the wall`).
- Borderland Keep `8 L` stake-and-banner arena wall with regular enemies cleared (`LR33`), dropped gems and coins left on the grass (`LR62`), and stacked mount mutations visible on the horse (`GAME-PLAN-systems.md` D30).

### Verdict (`UI18-1`)

Draw again (iPad shape, `2048 x 1536 px`). Paint at true play-view scale (`81.4 px/L` inside Castellan Vane's `8 L` ring, `game-plan/BALANCE-feel.md`), keep `UI18-1`'s top-left crimson wax seal on the `Level 36` badge with no second seal on the boss plate (`LR57`), fix the impossible `07:42` + Castellan Vane pairing (park at `15:00` with lord phase notches at 2/3 and 1/3 health and `Phase 1 of 3`, `LR41`), move Whetstone out of weapon slot 3 into the relic row, add slot rank pips and an evolution `READY` mark, add the kill count **beside** gold (`LR35`, `7,989` from checked sample C, `Seed 20069`, excluding field clear per `LR33`), add the thin health bar under the mount, add an off-screen chest pointer (`LR83` split), set sample numbers from `game-plan/BALANCE.md` section 10 checked sample C (`Seed 20069`: `Level 36`, `112 / 120`, `1,118` gold), render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), show stacked mount mutations on the horse, and draw Castellan Vane inside the Borderland Keep `8 L` stake-and-banner arena wall with regular enemies cleared (`LR33`) and dropped gems and coins remaining on the grass (`LR62`).

---

## Screen 3: HUD on an upright phone (`UI18-2`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI18-2 - 941x1764.jpg` (941 by 1764 pixels; top dark label bar is 92 pixels tall, gameplay art is 941 by 1672 pixels, running from y = 92 to y = 1763) (MEASURED).
Device shape covered: Upright phone only (`1179 x 2556 px @3x` canonical target; sideways phone HUD at `2556 x 1179 px` still to draw per `LR18`).

### Inventory (`UI18-2`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI18-2` (bold white) and `HUD on upright phone` (light gray) on a dark strip | Top-left header strip (y = 0 to 91) | MEASURED |
| Experience bar | Full-width cyan-blue bar in an iron and gold frame with pointed diamond endcaps, about 68% filled | Top edge of gameplay area (x = 8 to 932, art y = 10 to 45) | MEASURED |
| Run level oval | `Level 12` in white serif inside an oval dark iron gold-trimmed frame (no crimson wax seal here) | Top-left below experience bar (x = 12 to 145, art y = 54 to 134) | MEASURED |
| Player health bar | Red bar labeled `120 / 150` in white serif inside a pointed dark iron frame, about 75% filled, joined to `Level 12` | Top-left, beside `Level 12` (x = 145 to 402, art y = 54 to 134) | MEASURED |
| Run clock | `07:42` in large white serif numerals, no box or dividers | Top-center, below experience bar (x = 467 to 590, art y = 70 to 124) | MEASURED |
| Gold counter | Stacked gold coin icon beside `1,284` in white serif inside a chamfered dark iron gold-trimmed plate | Top-right, left of pause button (x = 668 to 840, art y = 67 to 128) | MEASURED |
| Pause button | Two vertical white bars (`||`) inside a square chamfered gold-trimmed button | Top-right corner (x = 851 to 927, art y = 61 to 134) | MEASURED |
| Top slot row | 6 square iron-framed slots (x = 19 to 369): slot 1 Greatsword, slot 2 Knight's Lance, slot 3 Whetstone, slots 4 to 6 empty; no rank pips or badges | Below `Level 12` and health bar, left side (art y = 148 to 204) | MEASURED |
| Bottom slot row | 6 square iron-framed slots (x = 19 to 369, bottom at art y = 272): slot 1 Gilded Spurs, slot 2 Whetstone (second copy of Whetstone), slots 3 to 6 empty; no rank pips or badges | Directly below top slot row, left side (art y = 214 to 272) | MEASURED |
| Boss seal and leaves | Crimson eight-point-star wax seal flanked by gold fern leaves | Centered above `Castellan Vane` (x = 460 to 699, art y = 124 to 179) | MEASURED |
| Boss nameplate | `Castellan Vane` in gold serif inside a dark iron pointed-end plaque | Right of top slot row (x = 410 to 714, art y = 171 to 220) | MEASURED |
| Boss health bar | Red bar inside a pointed dark iron frame, about 75% filled, no numbers | Directly below `Castellan Vane` (x = 383 to 745, art y = 222 to 260) | MEASURED |
| Gameplay scene | Mounted knight near vertical center at `195 px/L` on a `941 px` canvas (`4.83 L` wide vs `12.23 L` planned, `2.53x` share of screen width) surrounded by two spinning flaming axes (a weapon not shown in his slots); Castellan Vane at upper right; Boar Raiders and Gargoyle Hounds across the field; cyan and yellow XP gems and gold coins; lower 83.3% of art height is free of HUD elements | Full background | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Exact pixel measurement and collision check on the upright phone (`UI18-2`)

Brandon noted on November 28, 2026 (message 37): "Both the heights look good to me, but on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there." (STATED). Lead rulings `LR11`, `LR35`, and `LR57` settle this cleanly:

- Under `LR11`, the boss bar fills all the space to the right of the slots, from 20 px past the slots to the right margin (`x = 389` to `927` on the 941 px audit picture, width `538 px`, midpoint `x = 658`, scaling cleanly onto the canonical `1179 x 2556 px @3x` phone at `x = 487` to `1161`, width `674 px`), with `Castellan Vane` centered above it (STATED, `LEAD-RULINGS.md`).
- Under `LR35`, the health bar keeps its full drawn length (`x = 12` to `402`), the timer stays centered (`x = 467` to `590`), the kill count sits **under the gold, right aligned** (instead of squeezing onto Row 2), and the boss bar ends level with the bottom of the slot rows (`art y = 272`) (STATED, `LEAD-RULINGS.md`).
- Under `LR57`, the crimson wax seal moves to the **top-left level badge** on every device shape (as on `UI18-1`), and the boss name plate has **no second seal**. Removing the second seal above `Castellan Vane` completely eliminates the earlier seal-vs-Gold collision and leaves generous breathing room under the `LR35` kill pill (STATED, `LEAD-RULINGS.md`).

All audit coordinates below are in pixels on the existing 941 by 1672 gameplay canvas (`x = 0` at left edge, `x = 941` at right edge, `art y = 0` at top of gameplay art below the 92 px label strip), with proportional equivalents for the canonical `1179 x 2556 px @3x` upright phone (`scale = 1.253x` horizontally, with safe-area top inset above the XP bar on notched phones) (MEASURED):

| Element on current `UI18-2` | Horizontal span (x) | Vertical span (art y) | Notes |
| --- | --- | --- | --- |
| Experience bar | 8 to 932 | 10 to 45 | Full width |
| `Level 12` oval + `120 / 150` health bar | 12 to 402 | 54 to 134 | Width 390 px (oval 12 to 145, HP bar 145 to 402) |
| Timer `07:42` | 467 to 590 | 70 to 124 | Width 123 px (65 px gap left, 78 px gap right) |
| Gold box (`1,284`) | 668 to 840 | 67 to 128 | Width 172 px |
| Pause button (`||`) | 851 to 927 | 61 to 134 | Width 76 px (11 px gap from Gold) |
| 6+6 slot grid (inner frames) | 19 to 369 | 148 to 272 | Ends at x = 369; outer glow 10 to 377 |
| Boss seal + gold fern leaves (current, removed by `LR57`) | 460 to 699 | 124 to 179 | Centered at x = 562; collided with Gold when moved right; removed by `LR57` |
| Boss nameplate `Castellan Vane` (current) | 410 to 714 | 171 to 220 | Width 304 px, centered at x = 562 |
| Boss health bar (current) | 383 to 745 | 222 to 260 | Width 362 px; only 14 px from slots vs 182 px from Pause right edge |

Read with LR302 of Nov 30, 2026: the Pause, Gold and Kill boxes of the table below are superseded. No control, word or readout lies outside the upright safe box (x 16 to 377, y 60 to 818 pt), the Pause box is its top right corner (x 329 to 377, y 60 to 108 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236). The composed HUD follows LR302 and its layout file; the px tables of Screen 3 are superseded (LR334). No number below is edited by hand; the table stands as Round 6 wrote it.

Exact zero-collision pixel layout for the redrawn upright phone HUD (`LR10`, `LR11`, `LR35`, `LR57`, `DR-7`; shown on the 941 px audit grid and scaled by `1.253x` horizontally to the canonical `1179 x 2556 px @3x` phone):

| Element in redrawn `UI18-2` | Audit grid x (941 px) | Canonical x (1179 px) | Audit grid art y | Width / gap check |
| --- | --- | --- | --- | --- |
| Experience bar | 8 to 932 | 10 to 1168 | 10 to 45 | Full width below top safe-area inset |
| Crimson wax seal + `Level 36` badge + full-length health bar (`112 / 120`) | 12 to 402 | 15 to 504 | 54 to 134 | Width 390 px (seal on `Level 36` per `LR57`, full HP length kept per `LR35`) |
| Timer (parked `15:00`) | 467 to 590 | 585 to 739 | 70 to 124 | Width 123 px; centered on Row 2 (unchanged per `LR35`) |
| Gold pill (coin icon + `1,118`, `BALANCE.md` checked sample C) | 630 to 800 | 789 to 1003 | 67 to 128 | Width 214 px canonical; 50 px gap from Timer, 14 px gap from Pause (Round 6 correction, `LR141`) |
| Pause button (`||`) | 812 to 927 | 1017 to 1161 | 61 to 176 (144 px canonical tall) | 144 x 144 px canonical = 48 x 48 pt touch floor (Round 6 correction; was 76 audit px = 95 px = 32 pt); right edge locked to margin |
| 6+6 slot grid | 19 to 369 | 24 to 462 | 148 to 272 | Unchanged; 14 px vertical gap below Row 2 |
| Kill count pill (skull icon + `7,989`, `BALANCE.md` checked sample C) | 654 to 800 | 819 to 1003 | 142 to 182 | Width 184 px canonical; under Gold, right aligned with Gold's right edge (Round 6 correction: Pause is now taller, so the pill no longer aligns with Pause); at least 8 px clear of Pause |
| Boss nameplate (`Castellan Vane` only, NO second seal per `LR57`) | 518 to 798 | 649 to 1000 | 194 to 232 | Width 351 px canonical for `Castellan Vane`; the plate grows with longer names (up to the bar's 674 px, `Dread Gold-Thief on a Sand Strider` about 583 px at 33 px type), always centred over the boss bar at x = 824 (bar centre (487 + 1161) / 2) within 6 px; name type at least 33 px tall (11 pt); 18 audit px below the Pause bottom (`176`) (Round 6 correction, `LR140`) |
| Boss health bar (`LR11`, `LR35`, `LR41`) | 389 to 927 | 487 to 1161 | 238 to 272 | Width 538 px (674 px canonical); 20 px right of slots (`369`), right edge locked to Pause, bottom flush with slot bottom (`272`), two notches at 2/3 and 1/3 |
| Phase tag `Phase 1 of 3` (Round 6, `LR140`, `LR109`) | about 717 to 927 | about 899 to 1161 | under the bar, at the right end of the underbar row | Right end at x = 1161 (bar's right end) within 6 px; 14 pt type (42 px); at least 8 px clear of the caption, which starts at the bar's left end (`Guarded` about 487 to 640); after the last hit `Level clear` replaces both and stands alone, centred under the bar (about 704 to 944) |
| Evolution `READY` mark on a slot (Round 6, `LR142`) | inside the slot | inside the slot | inside the slot | Slot is about 73 px (24 pt) wide, too narrow for `READY` at 11 pt; on both phones READY is a gold double frame plus a corner star on the slot, no word; the word stays on computer and iPad |

Lower thumb zone and edge clearance check: the lowest HUD edge stays at `art y = 272` (`326` on a lord level, the underbar row) out of 1672 pixels (16.3% from top, or ~13.3% plus safe-area inset on `1179 x 2556`), leaving more than 80% of the upright phone screen free for play and steering, well clear of the lower 40% thumb zone (`GAME-PLAN-systems.md` section 3) (MEASURED). Three extra layout rules apply on the upright phone: keep any right-edge off-screen chest arrow below the boss bar (`art y >= 330` on the audit grid; per `LR83`, `offscreen_arrows` hides only chest and elite arrows while attack-entry chevrons, boss/lord/Runner markers, and Runner gate marks stay always on), place the thin Runner escape bar (`LR32`, `LR63`, `ENEMIES-bosses.md`, `### What the HUD shows`) directly below the boss bar at `x = 389` to `927`, `art y = 276` to `292`, clear of the slots, and place the `UI51` compact live lord underbar caption (`Guarded` during Phase break, `Level clear` at the final hit; `LR92`, `game-plan/ENEMIES-lords.md`) in that same right-of-slots column (`x = 389` to `927`, `art y = 276` to `326`), with `Guarded` starting at the bar's left end (`x = 389`, `487 px` canonical) and `Level clear` alone, centred (`LR109`), clear of the slots and arena silhouette.

### Check (`UI18-2`)

- True play-view scale (`game-plan/BALANCE-feel.md` section 1): CHANGE. The current picture draws `1 L` at `195 px` across `941 px` (`4.83 L` wide, `41.4 L^2` visible) against the `1179 x 2556` play view's `12.23 L` width (`324.0 L^2`), so the knight takes `2.53x` more of the screen's width than he will in play. Draw on the canonical `1179 x 2556 px @3x` upright phone at `96.4 px/L` (`12.23 x 26.50 L`, `1.00x` inside boss and lord rings; full knight `165 x 91 px`) (MEASURED).
- Boss bar, single top-left wax seal, and kill count position: CHANGE (`LR11`, `LR35`, `LR57`, `DR-7`). Move the crimson wax seal to the top-left `Level 36` badge (as on `UI18-1`) and remove the second seal from above `Castellan Vane` (`LR57`); keep the full-length health bar and centered timer (`LR35`); put the kill count under Gold right-aligned (`LR35`); put `Castellan Vane` alone in the plate, centred over the boss bar (`x = 824` on the `1179 px` picture), with `Phase 1 of 3` (key `run.boss.phase` in `game-plan/GAME-PLAN-text.md`) under the bar's right end (`LR140`); and stretch the boss bar across the full right-of-slots span ending flush with the slot bottom.
- Impossible `07:42` + Castellan Vane pairing: CHANGE (`LR41`, `ENEMIES-lords.md`, `### Fight, space and warnings` and `### Phases, loops, helpers and the wall`). Park the timer at `15:00` and add Castellan Vane's two phase notches (at 2/3 and 1/3 health) and `Phase 1 of 3` mark.
- Duplicate and misplaced Whetstone: CHANGE (`LR10`). Whetstone (a relic raising Damage via `relic_whetstone`, `game-plan/BALANCE-build.md`) sits in weapon slot 3 AND again in relic slot 2 (MEASURED). Remove it from weapon slot 3; keep one copy in relic slot 2.
- Spinning flaming axes on knight while slots only show Greatsword and Knight's Lance: CHANGE. Show the knight using a weapon actually carried in his slots (MEASURED).
- Other HUD checks match `UI18-1`: gold (`1,118`), level (`36`), kills (`7,989`, excluding field clear per `LR33`), and health (`112 / 120`) from `game-plan/BALANCE.md` section 10 checked sample C (`Seed 20069`, MEASURED from model, `LR19`), bright-blue XP bar kept (`LR10`, `DR-2`), add thin under-mount health bar (`LR10`, `DR-3`), add rank pips and `READY` mark (`LR10`, `DR-5`), add off-screen chest pointer below the boss bar (`DR-6`, `LR83` split), render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), show stacked mount mutations on the horse (`GAME-PLAN-systems.md` D30), and draw the top and bottom arcs of the Borderland Keep `8 L` stake-and-banner arena wall (`ENEMIES-bosses.md`, `### The arena ring`) with regular enemies cleared (`LR33`) and dropped gems and coins staying where they fell (`LR62`).

Plan has it, picture does not (`UI18-2`): true play-view figure scale (`1179 x 2556 px` at `96.4 px/L`), top-left crimson wax seal on `Level 36` with no second seal on the boss plate (`LR57`), under-mount health bar, kill count under gold right-aligned (`LR35`), slot rank pips, evolution `READY` mark, off-screen chest arrow (`LR83` split), lord phase notches at parked `15:00`, Borderland Keep `8 L` stake-and-banner arena wall with regular enemies cleared (`LR33`) and gems left on grass (`LR62`), and stacked mount mutations on the horse.

### Verdict (`UI18-2`)

Draw again (upright phone shape, `1179 x 2556 px @3x`). Paint at true play-view scale (`96.4 px/L`, `1.00x` inside the `8 L` ring, `game-plan/BALANCE-feel.md`), apply `LR11`, `LR35`, and `LR57` with the exact zero-collision layout above: crimson wax seal on the top-left `Level 36` badge and **no second seal** on the boss plate (`LR57`), full-length health bar and centered parked `15:00` timer (`LR35`), kill count under Gold right-aligned (`LR35`), `Castellan Vane` alone in the plate, centred over the boss bar (`x = 824` on the `1179 px` picture), with `Phase 1 of 3` (key `run.boss.phase`) under the bar's right end (`LR140`), and the boss bar stretching across the full right-of-slots span ending flush with the slot bottom. Add Castellan Vane's two phase notches (`LR41`), remove misplaced and duplicate Whetstone, match the knight's visible weapon to his slots, show stacked mount mutations on the horse, add rank pips and `READY` mark, add the thin health bar under the mount, place the off-screen chest arrow below the boss bar (`LR83` split), use `game-plan/BALANCE.md` section 10 checked sample C (`Seed 20069`: `Level 36`, `112 / 120`, `1,118` gold, `7,989` kills excluding field clear per `LR33`), render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), and draw the top and bottom arcs of the Borderland Keep `8 L` stake-and-banner arena wall with regular enemies cleared (`LR33`) and dropped gems and coins remaining on the grass (`LR62`).

---

Round 6 tables for the other three shapes (gap 41, `LR147`). Boxes are outer edges of each element, measured by code (non-grass mask, connected parts) and checked by eye on the picture; the timer, nameplate and chest marker boxes were read by eye because they merge with the ring in the mask; about plus or minus 3 px at 1100 px wide, so plus or minus 5 to 7 px at reference size. On these three shapes the nameplate keeps the name and the phase tag in one plate, as measured (`LR147`); `LR140` moves the phase tag under the bar on the upright phone only.

Computer HUD, `UI19-1` (`1920 x 1080 px`; MEASURED from the round 5 clean original at 1100 px wide, scaled x 1.745; PROPOSAL as the layout of record; no touch floor, mouse and controller):

| Element | x (px) | y (px) | Size |
| --- | --- | --- | --- |
| Experience bar | 21 to 1901 | 10 to 42 | 1880 x 32 px; n/a (mouse; no pt grid) |
| Crimson wax seal + `Level 36` badge + health bar (`112 / 120`) | 16 to 478 | 54 to 134 | 462 x 80 px; n/a (mouse; no pt grid) |
| Timer `15:00` with flourishes | 815 to 1108 | 61 to 119 | 293 x 58 px; n/a (mouse; no pt grid) |
| Gold pill (`1,118`) | 1480 to 1646 | 68 to 129 | 166 x 61 px; n/a (mouse; no pt grid) |
| Kill count pill (`7,989`) | 1672 to 1819 | 68 to 127 | 147 x 59 px; n/a (mouse; no pt grid) |
| Pause button (`||`) | 1834 to 1901 | 61 to 128 | 67 x 67 px, square (LR241; 61 to 122 and 67 x 61 px until Nov 30, 2026); n/a (mouse; no touch rectangle test) |
| 6+6 slot grid | 17 to 482 | 141 to 311 | 465 x 170 px; n/a (mouse; no pt grid) |
| Boss nameplate (`Castellan Vane` + `Phase 1 of 3` in one plate) | 632 to 1288 | 126 to 178 | 656 x 52 px; n/a (mouse; no pt grid) |
| Boss health bar | 560 to 1360 | 182 to 223 | 800 x 41 px; n/a (mouse; no pt grid) |
| Chest edge marker | 1824 to 1911 | 494 to 550 | 87 x 56 px; n/a (mouse; no pt grid) |

iPad HUD, `UI19-2` (`2048 x 1536 px` @2x; MEASURED from the round 5 clean original at 1100 px wide, scaled x 1.862; PROPOSAL as the layout of record; touch floor `96 x 96 px`):

| Element | x (px) | y (px) | Size |
| --- | --- | --- | --- |
| Experience bar | 24 to 2013 | 15 to 48 | 1989 x 33 px; 994 x 16 pt |
| Crimson wax seal + `Level 36` badge + health bar | 20 to 590 | 71 to 156 | 570 x 85 px; 285 x 42 pt |
| Timer `15:00` with flourishes | 856 to 1192 | 74 to 141 | 336 x 67 px; 168 x 34 pt |
| Gold pill (`1,118`) | 1517 to 1720 | 74 to 155 | 203 x 81 px; 102 x 40 pt |
| Kill count pill (`7,989`) | 1743 to 1921 | 76 to 156 | 178 x 80 px; 89 x 40 pt |
| Pause button (`||`) | 1936 to 2028 | 74 to 160 | 92 x 86 px; 46 x 43 pt |
| 6+6 slot grid | 20 to 590 | 177 to 378 | 570 x 201 px; 285 x 100 pt |
| Boss nameplate (name + phase tag in one plate) | 707 to 1361 | 158 to 218 | 654 x 60 px; 327 x 30 pt |
| Boss health bar | 631 to 1441 | 222 to 270 | 810 x 48 px; 405 x 24 pt |
| Chest edge marker | 1933 to 2041 | 752 to 830 | 108 x 78 px; 54 x 39 pt |
| Pause button, corrected (Round 6) | 1932 to 2028 | 74 to 170 | 96 x 96 px; 48 x 48 pt; right edge kept; Kill pill keeps 1743 to 1921 (11 px gap) |

Read with LR302 and LR241 of Nov 30, 2026: the Pause, Gold and Kill boxes of the table below are superseded. No control, word or readout lies outside the sideways safe box (x 59 to 793 pt, y 12 to 369 pt), the Pause box is its top right corner (x 745 to 793 pt, y 12 to 60 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236). The composed HUD follows LR302 and its layout file; the px tables of Screen 3 are superseded (LR334). No number below is edited by hand; the table stands as Round 6 wrote it.

Sideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x; MEASURED from the round 5 clean original at 1100 px wide, scaled x 2.324; PROPOSAL as the layout of record; touch floor `144 x 144 px`):

| Element | x (px) | y (px) | Size |
| --- | --- | --- | --- |
| Experience bar | 156 to 2403 | 12 to 56 | 2247 x 44 px; 749 x 15 pt |
| Crimson wax seal + `Level 36` badge + health bar | 149 to 685 | 63 to 144 | 536 x 81 px; 179 x 27 pt |
| Timer `15:00` with flourishes | 1115 to 1441 | 70 to 139 | 326 x 69 px; 109 x 23 pt |
| Gold pill (`1,118`) | 1917 to 2105 | 74 to 153 | 188 x 79 px; 63 x 26 pt |
| Kill count pill (`7,989`) | 2138 to 2307 | 77 to 146 | 169 x 69 px; 56 x 23 pt |
| Pause button (`||`) | 2319 to 2405 | 70 to 153 | 86 x 83 px; 29 x 28 pt |
| 6+6 slot grid | 149 to 665 | 156 to 342 | 516 x 186 px; 172 x 62 pt |
| Boss nameplate (name + phase tag in one plate) | 1004 to 1657 | 153 to 214 | 653 x 61 px; 218 x 20 pt |
| Boss health bar | 897 to 1659 | 221 to 263 | 762 x 42 px; 254 x 14 pt |
| Chest edge marker | 2407 to 2542 | 516 to 595 | 135 x 79 px; 45 x 26 pt |
| Pause button, corrected (Round 6) | 2261 to 2405 | 70 to 214 | 144 x 144 px; 48 x 48 pt; right edge kept |
| Gold pill, moved (Round 6) | 1857 to 2045 | 74 to 153 | 188 x 79 px; shifted 60 px left |
| Kill count pill, moved (Round 6) | 2078 to 2247 | 77 to 146 | 169 x 69 px; shifted 60 px left; 14 px clear of the corrected Pause |

## Comparison across the three HUDs (`UI2-1`, `UI18-1`, `UI18-2`)

| Element | Computer (`UI2-1`) | iPad (`UI18-1`) | Upright phone (`UI18-2`) | Consistent? |
| --- | --- | --- | --- | --- |
| Play-view figure scale (`game-plan/BALANCE-feel.md`) | `8.80 L` wide vs `24.00 L` planned (`2.73x` share of screen width; drawn `190 px/L` on `1672 px`) | `7.70 L` wide vs `20.78 L` planned (`2.70x` share of screen width; drawn `188 px/L` on `1448 px`) | `4.83 L` wide vs `12.23 L` planned (`2.53x` share of screen width; drawn `195 px/L` on `941 px`) | Consistently wrong: redraw at canonical `1920x1080` (`80.0 px/L`, `64.0` in lord ring), `2048x1536` (`98.5`, `81.4` in lord ring), `1179x2556` (`96.4` always), `2556x1179` (`96.4`, `77.2` in lord ring) |
| Interface kit & wax seal | Old Kit 1 (no seal) | Kit `UI17-1` (seal on `Level 12`, no seal on boss) | Kit `UI17-1` (no seal on `Level 12`, seal + leaves on boss) | No: unify on `UI17-1` with crimson wax seal on top-left level badge on every shape and NO second seal on the boss plate (`LR57`) |
| Top XP bar | Full width, cyan-blue (~52%) | Full width, cyan-blue (~65%) | Full width, cyan-blue (~68%) | Yes (`LR10`) |
| Run level frame | Hex-sided iron plate `Level 12` | Plate with crimson wax seal `Level 12` | Oval gold-trimmed plate `Level 12` | No: unify on `UI18-1`'s crimson wax seal level badge across all four shapes (`LR57`) |
| Player HP bar | Top-left `120 / 150`, joined to level | Top-left `120 / 150`, joined to level | Top-left `120 / 150`, joined to level | Yes (full length kept on all shapes per `LR35`; all missing thin bar under mount, `LR10`) |
| Weapon slots (top row) | 6 slots: Greatsword, Lance, Whetstone | 6 slots: Greatsword, Lance, Whetstone | 6 slots: Greatsword, Lance, Whetstone | Consistently wrong: Whetstone is a relic (`LR10`) |
| Relic slots (bottom row) | 6 slots: Gilded Spurs | 6 slots: Gilded Spurs | 6 slots: Gilded Spurs, Whetstone | No: phone duplicates Whetstone |
| Slot rank pips / `READY` mark | None | None | None | Consistently missing (`LR10`) |
| Timer vs Boss | `07:42` with Castellan Vane | `07:42` with Castellan Vane | `07:42` with Castellan Vane | Consistently impossible: Castellan Vane comes at parked `15:00` (`ENEMIES-lords.md`) |
| Boss frame | Separate nameplate + bar below timer, no phase notches | Unified frame enclosing name + bar, no phase notches | Seal + leaves + nameplate + bar, pushed left, no phase notches | No: remove second seal on phone (`LR57`); add 2 phase notches + `Phase 1 of 3` (`LR41`); keep computer/iPad position (`LR11`), widen phone right of slots ending flush with slot bottom (`LR11`, `LR35`); `UI51` adds Phase break and Level clear underbar caption (`LR92`) |
| Gold counter | Top-right `1,284` | Top-right `1,284` | Top-right `1,284` | Yes (scale matches `LR19`; Land 1 level 10 checked sample C `1,118` at `15:00` per `BALANCE.md` section 10) |
| Kill counter | Absent | Absent | Absent | Consistently missing: beside Gold on computer/iPad/sideways phone, under Gold right-aligned on upright phone (`LR10`, `LR35`); never counts field clear (`LR33`) |
| Pause button | Top-right square `||` | Top-right square `||` | Top-right square `||` | Yes (Back opens Pause, `LR28`) |
| Under-mount HP bar | Absent | Absent | Absent | Consistently missing (`LR10`) |
| Boss arena wall & field clear | Absent (regular mobs present) | Absent (regular mobs present) | Absent (regular mobs present) | Consistently wrong: `8 L` stake-and-banner wall + ordinary enemies cleared (`LR33`); dropped gems and coins stay on grass (`LR62`) |
| Mount mutations on horse | Absent | Absent | Absent | Consistently missing (`GAME-PLAN-systems.md` D30) |
| Sideways phone HUD & LA2 to LA8 land marks | Not drawn | Not drawn | Not drawn | Still to draw (`LR18`, `LR42`, `LR55`) |

---

## Screen 4: Level-up cards (`UI3-1`)

File: `references/drafts/round-3/Rouge lite Game - Round 3 UI3-1 - 1672x1054.jpg` (1672 by 1054 pixels; Round 3, Kit 1) (MEASURED).
Device shape covered: Computer only (`1920 x 1080 px` canonical target; iPad `2048x1536`, upright phone `1179x2556` with 3 stacked horizontal rows per `LR9`, sideways phone `2556x1179`, plus short/fallback hand per `LR24` and Banish carried-item confirmation per `LR38` still to draw).

### Inventory (`UI3-1`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI3-1` in white inside a black rounded box on a gray header strip | Top-left header strip | MEASURED |
| Screen heading | `LEVEL UP` in large gold serif, flanked by gold horizontal lines and four-point diamonds | Top-center over darkened gameplay | MEASURED |
| Current-build strip | Small dark iron bar holding only 2 square icon slots: Greatsword (left) and Gilded Spurs (right), with no rank pips | Centered directly below `LEVEL UP` | MEASURED |
| Card 1 (left) | Iron frame, parchment face, Greatsword art, `Greatsword` (gold), `Damage +15%` (white), 5 diamond pips (3 gold filled, 2 dark) | Left of center row | MEASURED |
| Card 2 (mid-left) | Silver chamfered frame, parchment face, Longbow art, `Longbow` (gold), `+1 Arrow` (white), 5 diamond pips (1 gold filled, 4 dark) | Mid-left of center row | MEASURED |
| Card 3 (mid-right) | Gold inward-notched frame, top ribbon badge `Evolve Ready` (red/gold), Knight's Lance art, `Knight's Lance` (gold), `Pierce +2` (white), 5 diamond pips (5 gold filled, 0 dark) | Mid-right of center row | MEASURED |
| Card 4 (right) | Crimson barbed/spiked frame, top ribbon badge with gold horseshoe icon + `Mutation`, Gilded Spurs art, `Gilded Spurs` (gold), `Speed +10%` (white), 5 diamond pips (2 gold filled, 3 dark) | Right of center row | MEASURED |
| Reroll button | Gold metallic button with circular arrow icon and `Reroll 2` | Bottom-left of button row | MEASURED |
| Skip button | Dark iron button with fast-forward icon and `Skip` (no count) | Bottom-center of button row | MEASURED |
| Banish button | Gold metallic button with crossed-circle icon and `Banish 1` | Bottom-right of button row | MEASURED |
| Background | Dimmed gameplay scene showing mounted knight and enemy swarm | Behind modal | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Check (`UI3-1`)

- Dimmed play-view scale and crowd behind modal (`game-plan/BALANCE-feel.md`, `game-plan/BALANCE.md`): CHANGE. Show the dimmed `1920 x 1080 px` battlefield at true play-view scale (`80.0 px/L`) with a minute-matched crowd (for example ~105 mixed enemies at `07:42`), not the close-up mockup scale.
- Interface kit (Round 3 Kit 1): CHANGE. Update to `UI17-1` with crimson wax seal and gold fern leaves on the `LEVEL UP` header (`SPINE.md`, Brandon message 37).
- Four cards instead of three: CHANGE (`LR9`, `GAME-PLAN-systems.md` D13, `DR-8`). Offer strictly **3** unique cards, side by side on computer and iPad, as **3 wide rows** on sideways phone, and as **3 stacked rows** on upright phone (`LR9`, `LR18`). When fewer than 3 legal picks exist, fill the missing slot(s) with `Heal` (`full_build_heal` = 10% max health, start value) then `Gold` (`full_build_gold` = 25 gold x land factor, start value), showing a 2-card `Supplies` hand (`Heal` + `Gold`) with all four tools dimmed when no legal picks exist (`LR24`, see Screen 20).
- Four different metallic card borders (iron, silver, gold, crimson): CHANGE (`LR8`, `DR-8`). Under `LR8`, the border is the player's equipped **Card Frame** cosmetic bought in the Store and never carries gameplay meaning; the Round 3 four-rarity-borders sheet note is retired. Draw all three cards in the **same** Card Frame style, and communicate kind and state only through labelled badges (`Weapon` or `Relic`, `New`, `Evolve Ready`, `Mutation`, `Found`, `Supplies`) and the partner icon, never by border colour alone (`LEAD-RULINGS.md`, `game-plan/GAME-PLAN-text.md`).
- Current-build strip shows only 2 slots: CHANGE (`GAME-PLAN-systems.md` section 5). Expand to show all 6 weapon slots and 6 relic slots with rank pips and `READY` marks so the player can read their build while choosing.
- Card 1 (`Greatsword`, `Damage +15%`) and Card 2 (`Longbow`, `+1 Arrow` or `Whetstone`): CHANGE. Every rank card uses the exact stat-tag lines in `game-plan/GAME-PLAN-text.md` sections 12 and 13 (`250/11/3` room) backed by owner setting names in `game-plan/BALANCE-weapons.md` and `game-plan/BALANCE-build.md`: `Greatsword` `Rank 2 to 3` (`card.weapon.greatsword.rank3`) reads `Damage +17%`, `Attack speed +5%`, `Arc +10 degrees`, `Bleed +0.5 s` (`w_greatsword_damage`, `w_greatsword_cooldown_s`, `w_greatsword_arc_deg`, `w_greatsword_bleed_s`); `Whetstone` `New` (`card.relic.whetstone.desc`, `card.relic.whetstone.damage`) reads `Sharpens every weapon you carry.` with stat tag `Damage +8%` per rank (`relic_whetstone`, start value in `game-plan/BALANCE-build.md`) and partner line `Evolves Greatsword or Spiked Flail`.
- Card 3 (`Knight's Lance`, 5/5 filled pips, `Pierce +2`, `Evolve Ready`): CHANGE. A weapon already at rank 5 cannot be offered on level-up; evolutions happen at the next chest (`GAME-PLAN-systems.md` section 4 and D10). Show an upgrade taking `Knight's Lance` from rank 4 to rank 5 (4 solid pips + 1 highlighted new pip, labelled `Rank 4 to 5` per `run.card.rank_change`), badges `Weapon` + `Evolve Ready`, exact stat-tag lines from `game-plan/GAME-PLAN-text.md` (`card.weapon.knight_lance.rank5`: `Damage +33%`, `Couched damage +10%`, `Attack speed +4%`, `Couches 0.2 s sooner`, backed by `w_lance_jab_damage`, `w_lance_couch_damage`, `w_lance_cooldown_s`, `w_lance_couch_s` in `game-plan/BALANCE-weapons.md`), and partner line `Evolves with Gilded Spurs` (`run.card.partner_evolve` with an owned icon).
- Card 4 (`Gilded Spurs` with horseshoe `Mutation` badge): CHANGE. Mount mutations follow **weapons** carried (Stage 1 carried, Stage 2 at rank 3, Stage 3 evolved), NOT relics (`GAME-PLAN-systems.md` section 7 and D29, `game-plan/BALANCE-build.md`). `Gilded Spurs` is a relic raising riding speed (`card.relic.gilded_spurs.mount_speed`: `Mount speed +2.5%` per rank via `relic_gilded_spurs`, raising total from `+2.5%` at rank 1 to `+5%` at rank 2, start values in `game-plan/BALANCE-build.md`). Move the `Mutation` badge onto a weapon card reaching rank 1 or rank 3, naming the exact mount change (for example, `Greatsword` hitting rank 3 triggers Steel Stage 2 `War Barding`).
- Found-weapon loan card (`LR23`): On a weapon-reveal level (until that weapon is bought in the Store), the first hand of the run guarantees the featured weapon (for example `Pyre Nova` on Land 1 level 5) with a `Found` badge (`run.card.badge_found`, STATED, `game-plan/GAME-PLAN-exact-rules.md` E1).
- Rank pips without clear before/after change: CHANGE (`GAME-PLAN-systems.md` section 5, `ROUND3-DECISIONS.md`). Label each card `New` or `Rank {from} to {to}` (`run.card.badge_new`, `run.card.rank_change`) alongside the 5 pips so players never guess whether lit pips mean current or new rank.
- Tool buttons `Reroll 2`, `Skip`, `Banish 1`: PARTIAL MATCH (`GAME-PLAN-systems.md` section 5, `game-plan/GAME-PLAN-exact-rules.md` C1 to C6, `DR-9`). Keep `Reroll` (1 free + 1 if `single_extra_reroll` bought at 6,000 gold, start value), `Banish` (1 per run, with carried-item confirmation per `LR38`), and free `Skip` (returns `skip_xp_share` = 10% of the paid level's XP cost, start value, displaying the exact XP returned before committing), and add **Hold** (`Hold 1`, 1 per run). Pull exact helper captions from `game-plan/GAME-PLAN-text.md` (`run.card.*` matching `game-plan/GAME-PLAN-exact-rules.md` C6).
- Input, Back, and return safety (`LR28`, `LR60`, `game-plan/GAME-PLAN-exact-rules.md` I4): Back (`Escape`, controller `B`, Back arrow, Android Back) does **nothing** on the level-up screen so a player cannot lose a pick by accident, except that inside the pick step of Hold or Banish Back does what the step's `Cancel` does and nothing else and never closes the hand (LR349 (4)); brief input delay (`card_input_delay_s`, owned by `game-plan/BALANCE-feel.md`) blocks accidental double-taps when the hand opens; no card is pre-picked until confirmed; closing the **last** reward overlay back to live play grants `overlay_safety_s = 0.4 s` of brief safety (`LR60`, not between chained hands).
- Translation-ready text (`LR36`, `LR76`, `LR81`): Every card name, badge, rank label, stat-tag line, and button label comes from `game-plan/GAME-PLAN-text.md` as live translatable text, never painted into card or button artwork.

Plan has it, picture does not (`UI3-1`):

- **Hold** tool button (`Hold 1`, keeps one chosen card for the next hand; `GAME-PLAN-systems.md` section 5, `DR-9`).
- Exact plain-English helper captions for all four tools (`game-plan/GAME-PLAN-text.md`, `game-plan/GAME-PLAN-exact-rules.md` C6) plus live Skip XP amount (`skip_xp_share` = 10% start value) and Banish carried-item confirmation (`LR38`, see Screen 20).
- Uniform Card Frame border on all 3 cards with labelled badges (`Weapon` or `Relic`, `New`, `Evolve Ready`, `Mutation`, `Found`, `Supplies`) (`LR8`, `LR23`, `DR-8`).
- Element tag, mount mutation line (on weapons triggering a new stage), and partner icon with the matching line from the text file on each item card (`GAME-PLAN-systems.md` section 5, `LR8`, `game-plan/GAME-PLAN-text.md`).
- Full 6+6 current-build strip above the cards (`GAME-PLAN-systems.md` section 5).
- Explicit `New` or `Rank {from} to {to}` label on each card, with exact stat-tag lines from `game-plan/GAME-PLAN-text.md` sections 12 and 13 backed by `game-plan/BALANCE-weapons.md` and `game-plan/BALANCE-build.md`.
- Optional chained level-up counter (`1 of 3`) when multiple level-ups queue (`GAME-PLAN-systems.md` D17).
- Short and fallback-only hand proof (`LR24`, Screen 20), plus iPad, upright phone (3 stacked rows per `LR9`), and sideways phone layouts (`LR18`), all over true play-view scale backgrounds.

### Verdict (`UI3-1`)

Draw again (computer shape, `1920 x 1080 px`), AND draw new sheets for iPad (`2048x1536`), upright phone (`1179x2556`, 3 stacked rows per `LR9`), sideways phone (`2556x1179`, `LR18`), the short/fallback-only hand (`LR24`), and Banish carried-item confirmation (`LR38`), all over true play-view scale dimmed gameplay (`game-plan/BALANCE-feel.md`). Cut from 4 cards to 3, update to kit `UI17-1`, put the exact same Card Frame border on all three cards (`LR8`), add labelled badges (`Weapon` or `Relic`, `New`, `Evolve Ready`, `Mutation`, `Found`), expand the top build strip to 6+6 slots with ranks, show explicit `New` or `Rank {from} to {to}` labels, partner icons with the matching text, and exact stat-tag lines from `game-plan/GAME-PLAN-text.md` backed by `game-plan/BALANCE-weapons.md` and `game-plan/BALANCE-build.md`, fix `Knight's Lance` to show `Rank 4 to 5`, move `Mutation` off the relic onto a weapon hitting rank 1 or 3, add `Hold 1`, show exact tool helper captions from `game-plan/GAME-PLAN-text.md` with live Skip XP (`skip_xp_share` = 10%), enforce Back-does-nothing (`LR28`), and apply `overlay_safety_s = 0.4 s` when the final hand closes back to live play (`LR60`).

---

- Round 6 correction for `UI21` (all four shapes, `LR143`): one card face in every moment, the face of `UI21-3` moment 3 (dark ink item name on parchment, `Found` tile on the left); the arrangement on each shape stays as `LR9` gives it. Item name fill against the card ground measures at least 4.5:1 (WCAG 1.4.3); the round 5 square cards' gold names on parchment measured 1.05:1. Tool buttons on phones and iPad meet the touch floor (144 x 144 px on both phone pictures, 96 x 96 px on a 2048-wide iPad picture). The four tools (Reroll, Hold, Banish, Skip) are second actions, drawn as iron plates 52 pt high (73 px on the computer); the cards are the main action; on the upright phone the four tools stand two by two (LR240, LR241).

## Screen 5: Chest opening as five moments (`UI13-1`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI13-1 - 6965x930.jpg` (6965 by 930 pixels; five panels in one horizontal strip) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone layouts still to draw per `LR18`).

Note: On November 28, 2026 (message 37), Brandon said: "The new treasure screens look great and the evolve cards" (STATED). Keep the visual framing, lighting, and ceremony intact; only add missing plan information, true play-view scale behind the modal, and Round 2 mechanics.

### Inventory (`UI13-1`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Strip header | `UI13-1` (bold white) and `Chest opening as five moments` (light gray) | Top dark strip | MEASURED |
| Top banner (all 5 panels) | Dark iron gold-trimmed plate with crimson eight-point-star wax seal and gold fern leaves, gold serif title `TREASURE` | Top-center of each panel | MEASURED |
| Moment 1 (`The chest lands, the fight frozen behind it`) | Closed iron-bound wooden chest with gold keyhole lock plate resting on darkened battlefield; coin counter plate to right reads `+0` | Bottom-center chest, bottom-right counter | MEASURED |
| Moment 2 (`Open`) | Chest lid bursts open upward with warm golden glow spilling out; coin counter reads `+0` | Bottom-center chest, bottom-right counter | MEASURED |
| Moment 3 (`Light bursts upward, the items stream past`) | Vertical pillar of golden rays and flying coins erupting from open chest; three unframed item icons (Knight's Lance, Greatsword, Gilded Spurs) rising in the beam; coin counter reads `+0` | Center beam, bottom-right counter | MEASURED |
| Moment 4 (`Each item locks in with a flash, the gold counts up`) | Three framed item tiles (Knight's Lance in silver chamfered frame, Greatsword in gold notched frame, Gilded Spurs in gold notched frame flashing bright white-gold); coin counter reads `+90` | Mid-screen arc, bottom-right counter | MEASURED |
| Moment 5 (`The finished screen`) | Three framed item tiles with separate dark iron nameplates beneath each: `Knight's Lance`, `Greatsword`, `Gilded Spurs` (no rank numbers or stat lines); open chest glowing softly below; coin counter reads `+150`; wide gold button `Collect` at bottom center | Mid-screen row, bottom-right counter, bottom-center button | MEASURED |
| Background (all 5 panels) | Dimmed frozen Borderland Keep fight with mounted knight and enemy swarm | Full background | MEASURED |

Spelling check: every word and number across all five panels and captions is spelled cleanly and readable (MEASURED).

### Check (`UI13-1`)

- Dimmed play-view scale (`game-plan/BALANCE-feel.md`): CHANGE. Paint the frozen battlefield behind the chest at true play-view scale (`80.0 px/L` on `1920x1080`) with minute-matched enemy density.
- Interface kit `UI17-1` and staged ceremony freezing the fight: MATCHES THE PLAN (`GAME-PLAN-systems.md` section 6, Brandon message 37) (STATED).
- Three-item chest paying upgrades to carried items plus gold: MATCHES THE PLAN (`GAME-PLAN-systems.md` D20) (STATED). Per `LR66`, a caught Runner's war chest always rolls 3 or 5 items (never 1, `war_chest_odds`), and a Dread Runner always pays a 5-item chest (`runner.dread_chest`).
- Moment 5 summary shows item names, gold, and `Collect`: PARTIAL MATCH. `rules.md`, `game-plan/GAME-PLAN-systems.md`, and `game-plan/GAME-PLAN-exact-rules.md` D7 require the summary to show every item, its **rank change**, and its benefit line alongside gold (`DR-10`). Moment 5 omits rank changes and benefit wording.
- Gold counter `+150`: MATCHES `game-plan/BALANCE.md` (`chest_gold` = 150 for a 3-item chest in Land 1, start value, `LR19`, `DR-1`).
- Missing `Redraw` variant on Moment 5: CHANGE (`LR6`, `LR21` revised, `game-plan/GAME-PLAN-exact-rules.md` D6, `DR-11`). Chest redraw (`single_chest_redraw` = 6,000 gold bought once, start value) grants one charge per run (`chest_redraw_charges` = 1). When owned and unspent, Moment 5 shows `Redraw (1)` beside `Collect`; after use it dims to `Redraw (0)` with the reason line `Used this run` (`run.chest.redraw_dim_used`) under it; if unspent but no other legal rank distribution exists, it dims at `Redraw (1)` with `Nothing to redraw in this chest` (`run.chest.redraw_dim_none`) under it (rule DR, LR355); when not owned in Upgrades, the button is absent.
- Evolution/Fusion choice step before Moment 5 (`LR25`, `game-plan/GAME-PLAN-exact-rules.md` D3, D4): when any evolution or fusion is ready, the chest opens the Evolve or Fuse choice screen (Screen 21) showing each ready change plus `Not now` before normal rank rolls resolve.
- Back, Skip, and return safety rules (`LR28`, `LR60`, `game-plan/GAME-PLAN-exact-rules.md` D7, I4): Back does **nothing** on the chest screen; deliberate `Skip` goes straight to the next decision or, if none remains, to Moment 5, starting from the first chest; it does not press `Collect`; the plated Skip button is drawn on every reveal and holds focus (`LR144` stands), and a tap anywhere on the reveal also skips, as do `Space`, `Enter`, a click and controller `A`; on a choice and on the summary only the buttons act, and a tap elsewhere does nothing (LR358); closing the last chest back to live play grants `overlay_safety_s = 0.4 s` (`LR60`).
- Translation-ready live text (`LR36`, `LR76`): `TREASURE`, item names, rank changes, benefit lines, `Skip`, `Redraw (1)`, and `Collect` come from `game-plan/GAME-PLAN-text.md` as live translatable text, never painted into button art.

Plan has it, picture does not (`UI13-1`):

- True play-view scale dimmed battlefield behind the ceremony (`game-plan/BALANCE-feel.md`).
- **Rank change** (`Rank {from} to {to}`, key `run.chest.rank_change` in `game-plan/GAME-PLAN-text.md`) and exact stat-tag lines on each item tile in Moment 5 (`DR-10`).
- **Skip cue** during Moments 1 to 4 (`GAME-PLAN-systems.md` section 6 and D24: skippable from the first chest; `DR-10`).
- **Chest redraw Moment 5 variant** showing `Redraw (1)` beside `Collect` when owned, dimming to `Redraw (0)` once used, dimming at `Redraw (1)` if no alternate exists, and absent when unowned (`LR6`, `LR21` revised, `DR-11`).
- Consistent item frame style across the tiles (matching the player's Card Frame rather than mixed silver/gold rarity frames, per `LR8`).

### Verdict (`UI13-1`)

Draw again (light polish preserving the praised look; computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` layouts per `LR18`). Keep the five-moment art and lighting Brandon liked over a true play-view scale dimmed battlefield (`game-plan/BALANCE-feel.md`); add rank-change tags (`Rank {from} to {to}`) and exact stat-tag lines from `game-plan/GAME-PLAN-text.md` under each item in Moment 5 (backed by `game-plan/BALANCE-weapons.md` and `game-plan/BALANCE-build.md`), add the `LR144` `Skip` cue during Moments 1 to 4, keep the verified `+150` 3-item Land 1 gold sample (`chest_gold` = 150, start value; note `LR66` caught Runner war chest 3 or 5 items), unify tile frames, render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), enforce Back-does-nothing (`LR28`) and `overlay_safety_s = 0.4 s` on Collect back to live play (`LR60`), and deliver the required companion Moment 5 variant showing `Redraw (1)` beside `Collect` (`LR21` revised) alongside the new Evolve/Fuse choice screen (Screen 21, `LR25`).

---

## Screen 6: Chest peak, one item (`UI13-2`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI13-2 - 1672x1033.jpg` (1672 by 1033 pixels) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI13-2`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI13-2` (bold white) and `Chest peak: one item` (light gray) | Top dark strip | MEASURED |
| Top banner | Dark iron plate with crimson eight-point-star wax seal and gold fern leaves above, plus small curved gold leaf flourishes inside the plate flanking `TREASURE` | Top-center | MEASURED |
| Item card | Single upright parchment card in a gold-trimmed frame with a small crimson wax seal centered at top; Greatsword art; `Greatsword` (gold serif); `Damage +15%` (white) | Center | MEASURED |
| Open chest | Iron-bound wooden chest with gold keyhole lock plate, open lid with gentle golden glow and sparkles | Bottom-center | MEASURED |
| Gold counter | Stacked gold coin icon beside `+60` in white serif inside a dark iron gold-trimmed plate, with a stream of gold coins flying into it from the chest | Bottom-right of chest | MEASURED |
| Background | Dimmed frozen Borderland Keep fight with mounted knight and enemy swarm | Full background | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Check (`UI13-2`)

- True play-view scale dimmed behind modal (`game-plan/BALANCE-feel.md`): CHANGE. Paint the dimmed `1920 x 1080 px` battlefield behind the chest at true play-view scale (`80.0 px/L`) with a minute-matched crowd.
- Interface kit `UI17-1` and one-item chest celebration: MATCHES THE PLAN (`GAME-PLAN-systems.md` section 6, Brandon message 37). Minor trim drift: `UI13-2` adds extra inner leaf flourishes flanking `TREASURE` that do not appear on `UI13-1`, `UI13-3`, or `UI13-4` (MEASURED).
- Single item card shows name (`Greatsword`) and effect line (`Damage +15%`): PARTIAL MATCH. Still misses the **rank change** (`Rank 3 to 4`, key `run.chest.rank_change`) (`DR-10`), and its effect lines must use the exact stat tags in `game-plan/GAME-PLAN-text.md` (`card.weapon.greatsword.rank4`: `Damage +14%`, `Attack speed +17%`, backed by `w_greatsword_damage` and `w_greatsword_cooldown_s` in `game-plan/BALANCE-weapons.md`).
- Gold counter `+60`: MATCHES `game-plan/BALANCE.md` (`chest_gold` = 60 for a 1-item chest in Land 1, start value, `LR19`, `DR-1`).
- Back does nothing (`LR28`); text rendered live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

Plan has it, picture does not (`UI13-2`):

- True play-view scale dimmed battlefield behind the chest (`game-plan/BALANCE-feel.md`).
- Rank change (`Rank 3 to 4`) and exact `game-plan/GAME-PLAN-text.md` stat tags (`Damage +14%`, `Attack speed +17%`) on the Greatsword card (`DR-10`).
- `Skip` cue during reveal (`GAME-PLAN-systems.md` D24, `DR-10`).

### Verdict (`UI13-2`)

Draw again (small polish; computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`). Keep the composition and verified `+60` Land 1 gold sample (`chest_gold` = 60, start value) over a true play-view scale dimmed battlefield (`game-plan/BALANCE-feel.md`); add the rank change (`Rank 3 to 4`) and exact `game-plan/GAME-PLAN-text.md` stat tags (`Damage +14%`, `Attack speed +17%`), add the `LR144` `Skip` cue, match the `TREASURE` banner trim to `UI13-1`, and render all text live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

---

## Screen 7: Chest peak, three items (`UI13-3`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI13-3 - 1672x1033.jpg` (1672 by 1033 pixels) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI13-3`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI13-3` (bold white) and `Chest peak: three items` (light gray) | Top dark strip | MEASURED |
| Top banner | Dark iron plate with crimson eight-point-star wax seal and gold fern leaves, `TREASURE` in gold serif (no inner flourishes) | Top-center | MEASURED |
| Three item tiles | Three framed square icon tiles suspended in golden light rays: left Knight's Lance (silver chamfered frame), center Greatsword (gold notched frame), right Gilded Spurs (gold notched frame); no names, no rank changes, no stat lines | Mid-screen row | MEASURED |
| Open chest | Iron-bound wooden chest with open lid; lock plate has an embossed eight-point star instead of a keyhole (differs from `UI13-1`, `UI13-2`, and `UI13-4`) | Bottom-center | MEASURED |
| Gold counter | Stacked gold coin icon beside `+150` in white serif inside a dark iron gold-trimmed plate, with coins arcing into it | Bottom-right of chest | MEASURED |
| Background | Dimmed frozen Borderland Keep fight | Full background | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Check (`UI13-3`)

- True play-view scale dimmed behind modal (`game-plan/BALANCE-feel.md`): CHANGE. Paint the dimmed `1920 x 1080 px` battlefield behind the chest at true play-view scale (`80.0 px/L`) with a minute-matched crowd.
- Three-item burst escalation over `UI13-2`: MATCHES THE PLAN (`GAME-PLAN-systems.md` section 6, Brandon message 37).
- Missing item names and rank changes: CHANGE (`DR-10`). Even at the peak reveal moment, compact name and rank-change plates (`Rank {from} to {to}`) let players read what upgraded, matching `UI13-2` and `UI13-1` Moment 5.
- Mixed silver/gold tile frames and star lock plate instead of keyhole lock: minor visual drift across the `UI13` set; unify on the keyhole lock plate and one consistent tile frame style (`LR8`).
- Gold counter `+150`: MATCHES `game-plan/BALANCE.md` (`chest_gold` = 150 for a 3-item chest in Land 1, start value, `LR19`, `DR-1`).
- Back does nothing (`LR28`); text rendered live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

Plan has it, picture does not (`UI13-3`):

- True play-view scale dimmed battlefield behind the chest (`game-plan/BALANCE-feel.md`).
- Item names and rank changes (`Rank {from} to {to}`, `DR-10`).
- The `LR144` `Skip` cue (`GAME-PLAN-systems.md` D24, `DR-10`).

### Verdict (`UI13-3`)

Draw again (small polish; computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`). Keep the golden burst composition and verified `+150` Land 1 gold sample (`chest_gold` = 150, start value) over a true play-view scale dimmed battlefield (`game-plan/BALANCE-feel.md`); add compact name and rank-change plates (`Rank {from} to {to}`) beneath the three tiles, unify the chest lock plate to the keyhole design and unify tile frames (`LR8`), add the `LR144` `Skip` cue, and render all text live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

---

## Screen 8: Chest peak, five items (`UI13-4`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI13-4 - 1672x1033.jpg` (1672 by 1033 pixels) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI13-4`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI13-4` (bold white) and `Chest peak: five items` (light gray) | Top dark strip | MEASURED |
| Top banner | Dark iron plate with crimson eight-point-star wax seal and gold fern leaves, `TREASURE` in gold serif | Top-center | MEASURED |
| Five item tiles | Five framed square icon tiles in a grand curved arc across a bright golden burst ring: far left Longbow (silver frame), mid-left Knight's Lance (silver frame), top-center Greatsword (gold notched frame), mid-right Gilded Spurs (gold notched frame), far right Whetstone (silver frame); no names, no rank changes, no stat lines | Upper-to-mid screen arc | MEASURED |
| Celebration effects | Expanding circular golden shockwave, radial light rays, sparkling confetti embers, and raining coins | Full center | MEASURED |
| Open chest | Iron-bound wooden chest with gold keyhole lock plate, lid open and glowing brightly | Bottom-center | MEASURED |
| Gold counter | Stacked gold coin icon beside `+250` in white serif inside a dark iron gold-trimmed plate | Bottom-right of chest | MEASURED |
| Background | Dimmed frozen Borderland Keep fight | Full background | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Check (`UI13-4`)

- True play-view scale dimmed behind modal (`game-plan/BALANCE-feel.md`): CHANGE. Paint the dimmed `1920 x 1080 px` battlefield behind the chest at true play-view scale (`80.0 px/L`) with a minute-matched crowd.
- Five-item jackpot ceremony: MATCHES THE PLAN (`GAME-PLAN-systems.md` section 6, Brandon message 37) and delivers a clear step up in spectacle over 1-item and 3-item peaks.
- Missing names and rank changes: CHANGE (`DR-10`). Five tiles in an arc have room for compact name and rank-change tags (for example `Longbow, Rank 2 to 3`) without crowding the burst. Unify the five tile frames so frame style does not suggest rarity (`LR8`).
- Gold counter `+250`: MATCHES `game-plan/BALANCE.md` (`chest_gold` = 250 for a 5-item chest in Land 1, start value, `LR19`, `DR-1`). (If a chest also comes from a caught Runner, `war_chest_gold` adds `+300` gold in Land 1, start value; any overflow rank slot above maxed items pays `chest_overflow_gold` = 25 gold in Land 1, `game-plan/GAME-PLAN-exact-rules.md` J5.) The summary's gold is one number, `+{amount}` (`run.chest.gold`), the sum of every source. Each extra is told once, where it arises: an overflow by its item, in the place of that item's rank line (`run.chest.overflow`); a war chest by one line under the number, `War chest: +{amount}` (`run.chest.war_gold`). A plain chest shows the number alone (LR356).
- Back does nothing (`LR28`); text rendered live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

Plan has it, picture does not (`UI13-4`):

- True play-view scale dimmed battlefield behind the chest (`game-plan/BALANCE-feel.md`).
- Item names and rank changes (`Rank {from} to {to}`, `DR-10`).
- The `LR144` `Skip` cue (`GAME-PLAN-systems.md` D24, `DR-10`).

### Verdict (`UI13-4`)

Draw again (small polish; computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`). Keep the five-item arc, golden ring, and verified `+250` Land 1 gold sample (`chest_gold` = 250, start value) over a true play-view scale dimmed battlefield (`game-plan/BALANCE-feel.md`); add compact name and rank-change tags (`Rank {from} to {to}`) below each tile, unify tile frame style (`LR8`), add the `LR144` `Skip` cue, and render all text live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

---

## Screen 9: Evolution as four moments (`UI14-1`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI14-1 - 5571x930.jpg` (5571 by 930 pixels; four panels in one horizontal strip) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI14-1`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Strip header | `UI14-1` (bold white) and `Evolution as four moments: Knight's Lance and Gilded Spurs become the Sunderlance` (light gray) | Top dark strip | MEASURED |
| Top banner (all 4 panels) | Dark iron plate with crimson eight-point-star wax seal and gold fern leaves, gold serif title `EVOLUTION` | Top-center of each panel | MEASURED |
| Moment 1 (`The two are pulled toward each other`) | Two tilted parchment cards with small red wax seals drawn toward a swirling golden light vortex: left card `Knight's Lance`, right card `Gilded Spurs` | Mid-screen left and right | MEASURED |
| Moment 2 (`They meet in a flash`) | Bright white-gold explosion at center; BOTH parent cards (`Knight's Lance` and `Gilded Spurs`) visibly crack and shatter into fragments | Center | MEASURED |
| Moment 3 (`The new card springs out larger`) | Larger crimson-and-gold spiked card tilted slightly upward, glowing rays behind, red wax seal at top, ornate winged lance art, `Sunderlance` in gold serif (no stat text yet) | Center | MEASURED |
| Moment 4 (`It rests in its frame`) | Upright crimson-and-gold spiked card with red wax seal at top, bright traveling spark bead on right border, `Sunderlance` (gold serif), `Damage +100%` (white); wide gold button `Continue` below | Center card, bottom-center button | MEASURED |
| Background (all 4 panels) | Dimmed frozen Borderland Keep fight with mounted knight and enemy swarm | Full background | MEASURED |

Spelling check: every word and number across all four panels and captions is spelled cleanly and readable (MEASURED).

### Check (`UI14-1`)

- True play-view scale dimmed behind modal (`game-plan/BALANCE-feel.md`): CHANGE. Paint the dimmed `1920 x 1080 px` battlefield behind the ceremony at true play-view scale (`80.0 px/L`).
- Interface kit `UI17-1` and evolution recipe (`Knight's Lance` + `Gilded Spurs` -> `Sunderlance`): MATCHES THE PLAN (`GAME-PLAN-systems.md` section 4, the weapons table; Brandon message 37 praised the evolve cards) (STATED).
- Moment 2 shatters BOTH cards (including `Gilded Spurs`): CHANGE (`LR13`, `GAME-PLAN-systems.md` D10, `DR-12`). In an evolution, the evolved weapon replaces the base weapon and **the relic stays whole and stays in its slot** (`LEAD-RULINGS.md` LR13). Shattering `Gilded Spurs` teaches players the wrong rule.
- Moment 4 effect line `Damage +100%`: CHANGE. Replace the invented `+100%` placeholder with the exact `game-plan/GAME-PLAN-text.md` description (`card.evolved.evolved_sunderlance.desc`): `The couched thrust pierces a whole line of the screen and ends in a burst of light.` (`weapon_evolved_mult` = `4.5` vs rank 1, start value in `game-plan/BALANCE-weapons.md`) (`DR-12`).
- Strip header wording (`Knight's Lance and Gilded Spurs become the Sunderlance`): minor caption note; `Knight's Lance` evolves into `Sunderlance` while `Gilded Spurs` stays in its slot.
- Back and Skip rules (`LR28`, `LR60`, `game-plan/GAME-PLAN-exact-rules.md` D7, I4): Back does **nothing** on the evolution screen; deliberate `Skip` goes to the chest summary without pressing `Continue` or collecting. All text is live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

Plan has it, picture does not (`UI14-1`):

- True play-view scale dimmed battlefield behind the ceremony (`game-plan/BALANCE-feel.md`).
- Visual proof in Moment 2 that `Gilded Spurs` stays whole (channels golden energy into `Knight's Lance` and returns intact to its slot) (`LR13`, `DR-12`).
- Exact `game-plan/GAME-PLAN-text.md` Sunderlance description on Moment 4 (`The couched thrust pierces a whole line of the screen and ends in a burst of light.`), plus the quiet note `Uses Knight's Lance at rank 5. Gilded Spurs stays.` (`run.chest.choice_uses_evolve`) and Holy Stage 3 mount-mutation cue (`Radiant Glory`, `GAME-PLAN-systems.md` section 7) (`DR-12`).
- The `LR144` `Skip` cue during Moments 1 to 3 (`GAME-PLAN-systems.md` D24).

### Verdict (`UI14-1`)

Draw again (targeted animation and text update; computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`). Keep the crimson-gold Sunderlance reveal Brandon praised over a true play-view scale dimmed battlefield (`game-plan/BALANCE-feel.md`); revise Moment 2 so `Gilded Spurs` stays whole and channels light into `Knight's Lance` (`LR13`), replace `Damage +100%` in Moment 4 with `The couched thrust pierces a whole line of the screen and ends in a burst of light.` (`card.evolved.evolved_sunderlance.desc`) plus `Gilded Spurs stays.` and `Radiant Glory` mount cue, add the `LR144` `Skip` cue on Moments 1 to 3, render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), and enforce Back-does-nothing (`LR28`).

---

- Round 6 correction for `UI24` (`LR144`): every moment names `Sunderlance` in words; the one Skip cue on every chest, evolution and fusion moment (Screens 5 to 10) is `UI22`'s plated button (dark iron plate, gold rim, fast-forward icon and the word `Skip`, bottom left), at least 144 x 144 px on both phone pictures and 96 x 96 px on a 2048-wide iPad picture. That floor is its touch rectangle; Skip is a second action, drawn as the kit's iron plate 52 pt high (LR240, LR223; 73 px on the computer, LR241) and 2.3 to 2.5 times as wide, about 125 x 52 pt, one kit part laid by code inside the safe box (LR303). The chest's `Redraw` is the same kind of plate (LR240).

## Screen 10: Fusion as four moments (`UI14-2`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI14-2 - 5572x930.jpg` (5572 by 930 pixels; four panels in one horizontal strip) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI14-2`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Strip header | `UI14-2` (bold white) and `Fusion as four moments: Spiked Flail and Fireball become the Comet Flail` (light gray) | Top dark strip | MEASURED |
| Top banner (all 4 panels) | Dark iron plate with crimson eight-point-star wax seal and gold fern leaves, gold serif title `FUSION` | Top-center of each panel | MEASURED |
| Moment 1 (`The two are pulled toward each other`) | Two tilted parchment cards with red wax seals pulled into a fiery orange-gold vortex: left card `Spiked Flail`, right card `Fireball` | Mid-screen left and right | MEASURED |
| Moment 2 (`They meet in a flash`) | Intense fiery white-orange burst at center; both cards (`Spiked Flail` and `Fireball`) crack and shatter into the flash | Center | MEASURED |
| Moment 3 (`The new card springs out larger`) | Larger crimson-and-gold spiked card tilted upward with blazing comet-flail art, red wax seal at top, `Comet Flail` in gold serif | Center | MEASURED |
| Moment 4 (`It rests in its frame`) | Upright crimson-and-gold spiked card with blazing comet-flail art, `Comet Flail` (gold serif), `Fire damage +100%` (white); **the crimson wax seal at the top of the card has vanished** (present in Moment 3, missing in Moment 4); wide gold button `Continue` below | Center card, bottom-center button | MEASURED |
| Background (all 4 panels) | Dimmed frozen Borderland Keep fight | Full background | MEASURED |

Spelling check: every word and number across all four panels and captions is spelled cleanly and readable (MEASURED).

### Check (`UI14-2`)

- True play-view scale dimmed behind modal (`game-plan/BALANCE-feel.md`): CHANGE. Paint the dimmed `1920 x 1080 px` battlefield behind the ceremony at true play-view scale (`80.0 px/L`).
- Fusion of two rank-5 weapons (`Spiked Flail` + `Fireball` -> `Comet Flail`) shattering both cards in Moment 2: MATCHES THE PLAN (`LR13`, `GAME-PLAN-systems.md` section 4, `### The 6 fusions`, `D11`). Both weapons are used up and one weapon slot comes free.
- Missing crimson wax seal on the Moment 4 card: CHANGE (continuity bug between Moment 3 and Moment 4, and breaks consistency with `UI14-1` and `UI14-3`) (MEASURED).
- Effect line `Fire damage +100%`: CHANGE (`LR13`, `DR-12`). Replace the invented `+100%` placeholder with the exact `game-plan/GAME-PLAN-text.md` description (`card.fusion.comet_flail.desc`): `The ball becomes a burning comet. Each full turn hurls a fireball.` (`weapon_evolved_mult` = `4.5` vs rank 1, start value in `game-plan/BALANCE-weapons.md`) AND add the explicit freed-slot callout `One weapon slot freed` (`run.fuse.slot_freed` in `game-plan/GAME-PLAN-text.md`, `LR13`).
- Back and Skip rules (`LR28`, `LR60`, `game-plan/GAME-PLAN-exact-rules.md` D7, I4): Back does **nothing** on the fusion screen; deliberate `Skip` goes to the chest summary without pressing `Continue` or collecting. All text is live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

Plan has it, picture does not (`UI14-2`):

- True play-view scale dimmed battlefield behind the ceremony (`game-plan/BALANCE-feel.md`).
- Restored crimson wax seal at the top of the Moment 4 card (continuity fix).
- Exact `game-plan/GAME-PLAN-text.md` Comet Flail description (`The ball becomes a burning comet. Each full turn hurls a fireball.`) and explicit `One weapon slot freed` callout (`run.fuse.slot_freed`) on the Moment 4 card, with the freed slot visibly empty in a mini weapon slot strip (`GAME-PLAN-systems.md` section 6, `### Evolution and fusion (UI14)`, `LR13`).
- The `LR144` `Skip` cue during Moments 1 to 3 (`GAME-PLAN-systems.md` D24).

### Verdict (`UI14-2`)

Draw again (small fix on Moment 4 and text; computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`). Restore the missing crimson wax seal at the top of the Moment 4 `Comet Flail` card over a true play-view scale dimmed battlefield (`game-plan/BALANCE-feel.md`), replace `Fire damage +100%` with `The ball becomes a burning comet. Each full turn hurls a fireball.` (`card.fusion.comet_flail.desc`) plus `One weapon slot freed` (`run.fuse.slot_freed`) and an empty freed slot (`LR13`), add the `LR144` `Skip` cue on Moments 1 to 3, render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), and enforce Back-does-nothing (`LR28`).

---

## Screen 11: The evolved card's moving frame (`UI14-3`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI14-3 - 4172x930.jpg` (4172 by 930 pixels; three panels in one horizontal strip) (MEASURED).
Device shape covered: Computer landscape (`1920 x 1080 px`; effect reference applies across all four device shapes; card scales with the evolution modal on iPad, upright phone, and sideways phone).

### Inventory (`UI14-3`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Strip header | `UI14-3` (bold white) and `The evolved card's frame: three frames of its loop` (light gray) | Top dark strip | MEASURED |
| Top banner (all 3 panels) | Dark iron plate with crimson eight-point-star wax seal and gold fern leaves, `EVOLUTION` in gold serif | Top-center of each panel | MEASURED |
| Resting card (all 3 panels) | Upright crimson-and-gold spiked card with crimson wax seal at top, Sunderlance art, `Sunderlance` (gold serif), `Damage +100%` (white), golden rays behind | Center | MEASURED |
| Moving border highlight (`Loop frame 1`) | Bright white-gold glowing spark bead with trailing light glint near the top-left corner of the card border | Top-left border | MEASURED |
| Moving border highlight (`Loop frame 2`) | Bright glowing spark bead traveling down the lower-right side of the card border | Lower-right border | MEASURED |
| Moving border highlight (`Loop frame 3`) | Bright glowing spark bead traveling along the bottom-left edge of the card border | Bottom-left border | MEASURED |
| Button (all 3 panels) | Wide gold metallic button labeled `Continue` | Bottom-center | MEASURED |
| Background (all 3 panels) | Dimmed frozen Borderland Keep fight | Full background | MEASURED |

Spelling check: every word and number across all three panels and captions is spelled cleanly and readable (MEASURED).

### Check (`UI14-3`)

- Animated moving light loop around the evolved card border: MATCHES THE PLAN (`GAME-PLAN-systems.md` section 6, `### Evolution and fusion (UI14)`, `SHEETS-PLAN.md`; Brandon message 37 praised the evolve cards) (STATED).
- Card effect line `Damage +100%`: minor sync item; swap to `The couched thrust pierces a whole line of the screen and ends in a burst of light.` (`card.evolved.evolved_sunderlance.desc` in `game-plan/GAME-PLAN-text.md`) when `UI14-1` is updated so both sheets agree (`DR-12`). All text is live translatable text (`LR36`, `LR76`, `LR81`).

Plan has it, picture does not (`UI14-3`):

- Only the synced Sunderlance description matching `UI14-1` Moment 4; everything else for a moving-frame loop reference is complete.

### Verdict (`UI14-3`)

Keep as it is (swap the single text line `Damage +100%` to `The couched thrust pierces a whole line of the screen and ends in a burst of light.` per `card.evolved.evolved_sunderlance.desc` only to stay synced with `UI14-1`; no layout redraw needed, and the border loop scales cleanly across all four device shapes).

---

## Screen 12: Pause (`UI11-1`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI11-1 - 1672x1033.jpg` (1672 by 1033 pixels) (MEASURED).
Device shape covered: Computer landscape only (iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI11-1`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI11-1` (bold white) and `Pause` (light gray) | Top dark strip | MEASURED |
| Modal panel | Tall narrow dark iron gold-trimmed rectangle with corner rivets and subtle inner border, topped with crimson eight-point-star wax seal and gold fern leaves | Center | MEASURED |
| Heading | `PAUSED` in large gold serif above a thin gold diamond divider | Top of modal panel | MEASURED |
| Resume button | Wide gold metallic button with triangular play icon and `RESUME` in dark serif | Upper button slot | MEASURED |
| Settings button | Wide dark iron gold-trimmed button with gear icon and `SETTINGS` in white serif | Middle button slot | MEASURED |
| Quit button | Wide dark iron gold-trimmed button with open-door icon and `QUIT RUN` in white serif | Bottom button slot | MEASURED |
| Background | Sunlit Borderland Keep battlefield with mounted knight, Castellan Vane, and enemy swarm (HUD hidden) | Full background | MEASURED |

Spelling check: every word is spelled cleanly and readable (MEASURED).

### Check (`UI11-1`)

- Dimmed play-view scale and crowd behind modal (`game-plan/BALANCE-feel.md`, `game-plan/BALANCE.md`): CHANGE. Paint the paused `1920 x 1080 px` battlefield at true play-view scale (`80.0 px/L`) showing the minute `07:42` wave crowd (~105 mixed enemies, matching `game-plan/BALANCE.md` section 6) instead of the close-up Castellan Vane mockup.
- Interface kit `UI17-1`, `PAUSED` heading, `RESUME`, and `SETTINGS`: MATCHES THE PLAN visually (`SPINE.md`, `game-plan/GAME-PLAN-systems.md` section 11 `Pause`) (STATED). CHANGE button label `QUIT RUN` to `LEAVE` (`game-plan/GAME-PLAN-systems.md` section 11 `Pause`: `RESUME`, `SETTINGS`, `RESTART`, `LEAVE`; keys in `game-plan/GAME-PLAN-text.md`).
- No standalone Save button on Pause (`LR27`, `LR59`, `game-plan/GAME-PLAN-exact-rules.md` H2): MATCHES THE PLAN. Checkpoints save automatically every `run_checkpoint_s` (`10 s`, `LR27`) and on Pause; saving to exit now lives inside the new `LEAVE` prompt (`Save and leave` vs `End the run`, `LR59`, Screen 22).
- Missing build list, weapon damage so far, evolution partners, time, gold so far, hits taken, stats tab, and `RESTART` button: MAJOR CHANGE (`game-plan/GAME-PLAN-systems.md` section 11 `Pause` and D54: Pause shows build with ranks and evolution partners, time, gold so far, hits taken, and actions `RESUME`, `SETTINGS`, `RESTART`, `LEAVE`; `BASE-PLAN.md` and `ui_ux_menu_researcher.md` 2.2 add live damage per weapon and a `STATS` tab) (STATED; `DR-13`).
- `LEAVE` and `RESTART` routing (`LR59`, `game-plan/GAME-PLAN-exact-rules.md` G6): pressing `LEAVE` opens the new `LR59` Leave prompt (`LEAVE THE RUN?`, offering `Save and leave` or `End the run` plus `Cancel`, Screen 22); pressing `RESTART` opens the Restart confirm (`RESTART THE LEVEL?`, banking `gold_kept_on_death` = `0.75` = 75% of collected gold with no survival or clear bonuses). Closing Pause back to live play does **not** grant `overlay_safety_s` (`LR60`, `game-plan/GAME-PLAN-exact-rules.md`).
- Back rule (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4): pressing Back (`Escape`, controller `B`, Back arrow, Android Back) on Pause resumes the run cleanly without triggering Leave or Restart.
- Translation-ready live text (`LR36`, `LR76`): `PAUSED`, tab names, labels, weapon/relic text, and all four button labels come from `game-plan/GAME-PLAN-text.md` (`run.pause.*`) as live translatable text, never painted into button artwork.

Plan has it, picture does not (`UI11-1`):

- True play-view scale dimmed battlefield at minute `07:42` (~105 enemies, `game-plan/BALANCE-feel.md`, `game-plan/BALANCE.md`).
- **Run header strip** showing time so far (`07:42`), gold collected so far (`624` from `game-plan/BALANCE.md` section 10 checked sample A, `Seed 20015`, Land 1 level 1 at `07:42`, health `79 / 100`, kills `2,504`, level `21`, chests `5`; or `560` gold in checked sample C, `Seed 20069`, Land 1 level 10 at `07:42`, health `91 / 120`, kills `2,234`, level `21`, chests `3`), and hits taken (`game-plan/GAME-PLAN-systems.md` section 11 `Pause`).
- **Build tab** showing all equipped weapons (up to 6) and relics (up to 6), each with current rank (`Rank {rank}`), the exact stat tags, live per-weapon `Damage dealt` (effective HP removed, excluding overkill) and recipe partners (Systems D54, `DR-13`). Reuse `run.card.partner_evolve`, `run.card.partner_evolves_one` and `run.card.partner_evolves_two`; their wording does not depend on being in a card hand. The run header uses `run.pause.stat_time`, `run.pause.stat_gold`, `run.pause.stat_kills` and `run.pause.stat_hits`; use the live count of hits that took health, not blocked attacks. BALANCE section 10's 07:42 sample A gives neither hits nor live damage per weapon: leave live damage per weapon unfilled in its picture and show Hits taken as a dash (LR362) rather than copying end-of-run totals. Runtime always reads its actual counters, including zero.
- **Stats tab** uses the section 8 `run.pause.stat_*` keys for current/max Health, Armour in HP, Ride speed in L/s, Damage and Area multipliers, Attack rate multiplier (not one shared cooldown), Critical chance and Chest luck bonus (percentage-point shift from eligible one-item rolls, not a generic Luck number), Pickup range in L, and remaining Rerolls, Banishes, Holds, Chest redraws and Revives. Use actual build totals from `BALANCE-build.md` sections Stat order and limits and Critical hits and Luck; use 0 for unowned redraw/revive. Keep the header and four actions in the same place when switching tabs; on upright phone the rows scroll above the sticky actions only where they miss at LR223 sizes, in whole rows with one cut row; rows and text never shrink (LR363).
- **Round 6 proof (PROPOSAL):** Preserve the Round 5 Build and add a selected Stats view on the same shell. For its illustrative widget values use no permanent upgrades, carried Greatsword rank 3, Knight's Lance rank 5, Gilded Spurs rank 2, Whetstone rank 1 and unused starting charges. With the reference header's health this yields, in row order: 79 / 100, 0 HP, 4.20 L/s, 1.08×, 1.00×, 1.00×, 5%, 0 percentage points, 1.50 L, 1, 1, 1, 0, 0. These are calculable UI fixture inputs, not the Round 5 Build tab’s actual loadout or measured 07:42 run telemetry; use the same shell but label the Stats proof as illustrative outside the screen. For a real before/after tab capture use a single runtime build snapshot for both. Hits taken shows a dash with the `Layout fixture: values not modelled` label (`LR102`) until the hits of seed 20015 at 07:42 are read from its trace (LR362).

Controller proof (STATED, Settings section 4; PROPOSAL, visual proof for UI26/UI31): when the controller owns focus, Pause opens on the active BUILD or STATS tab, not RESUME; the gold primary remains a recommendation. Draw a detached warm-gold outer focus outline with a dark separation from the control and a weight shift, on gold and iron alike. For proof, use at least a 2 logical-pixel outline, a visible nonzero gap and at least 3:1 contrast against the same pixels with focus off, measured in gray. The five UI31 start examples are first card, Collect, active Build tab, Next Level and Retry; the last two follow normal visual order (working examples, not new navigation rules). Keep Cancel focused on End the run.
- **Restart** button alongside `RESUME`, `SETTINGS`, and `LEAVE` (`game-plan/GAME-PLAN-systems.md` section 11 `Pause`, D35), with `LEAVE` opening the `LR59` `Save and leave` / `End the run` prompt (Screen 22).

### Verdict (`UI11-1`)

Draw again (computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`). Paint the dimmed background at true play-view scale (`80.0 px/L` on computer) with minute `07:42` crowd density (~105 enemies), widen the pause panel into a clean two-area tabbed layout (`BUILD` + `STATS`) in kit `UI17-1` showing time, gold so far, hits taken, every carried weapon and relic with ranks, evolution/fusion partners, and live damage per weapon, plus four buttons (`RESUME`, `SETTINGS`, `RESTART`, `LEAVE`, with `LEAVE` routing to the new `LR59` `Save and leave` / `End the run` prompt in Screen 22), Back-to-resume (`LR28`), and live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

---

## Screen 13: Victory (`UI11-2`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI11-2 - 1672x1033.jpg` (1672 by 1033 pixels) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI11-2`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI11-2` (bold white) and `Victory` (light gray) | Top dark strip | MEASURED |
| Modal panel | Tall dark iron gold-trimmed rectangle with corner rivets, topped with crimson eight-point-star wax seal and gold fern leaves | Center | MEASURED |
| Heading | `VICTORY` in large gold serif | Top of modal panel | MEASURED |
| Victory banner emblem | Forked red cloth pennant bearing a gold eight-point star, flanked by faint gold lines | Directly below `VICTORY` | MEASURED |
| Time row | Gold hourglass icon, label `TIME`, value `9:12` | Stat row 1 | MEASURED |
| Kills row | Gold skull icon, label `KILLS`, value `1,284` | Stat row 2 | MEASURED |
| Gold row | Stacked gold coins icon, label `GOLD`, value `+90` | Stat row 3 | MEASURED |
| Seals row | Three small wax seal icons (two bright red filled, one dark empty), label `SEALS`, value `2/3` | Stat row 4 | MEASURED |
| Action button | Wide gold metallic button labeled `CONTINUE` | Bottom of modal panel | MEASURED |
| Background | Sunlit Borderland Keep grass with mounted knight riding at center-right; dead Boar Raiders and Gargoyle Hounds lying on the grass as bodies | Full background | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Check (`UI11-2`)

- Dimmed play-view scale behind modal (`game-plan/BALANCE-feel.md`): CHANGE. Paint the settled Borderland Keep background at true play-view scale (`80.0 px/L` on `1920x1080`, or `64.0 px/L` inside the cleared `8 L` lord ring).
- Interface kit `UI17-1` and `VICTORY` heading: MATCHES THE PLAN (`game-plan/GAME-PLAN-systems.md` section 11 `Victory`).
- End-of-level sequence and post-Victory flow (`LR26` revised, `game-plan/GAME-PLAN-exact-rules.md` F4 to F6 and I4, `game-plan/GAME-PLAN-systems.md` section 11 `Victory`): on the last kill, enemy attacks and danger marks vanish, the rider cannot be hurt, all gems and coins on the field fly in over `victory_settle_s` and count (updating the run level without opening a card hand), unopened ground chests pay their base chest gold only (recorded as a separate `Unopened chests` line), and **Victory opens first** with all gold already in the player's purse. Pressing `NEXT LEVEL` goes to the next level's Loadout on levels 1 to 9; on every lord's level the main button reads `CONTINUE` (`run.victory.continue`), where it never opens a level (LR374): on the first defeat of a lord in Lands 1 to 7, `CONTINUE` opens the `Mount won` screen (`game-plan/SCREENS-menus.md`) and then the World Map with fog lifting on the next land; on the first defeat of the Dawn Archon (Land 8 level 10), `CONTINUE` opens the `Gryphon` mount reveal (`game-plan/SCREENS-menus.md`), then the ending and Credits (`game-plan/SCREENS-menus.md`), then the fully open World Map; a replay goes straight to the World Map (per `F6`/`I4`, Back on Mount won or ending returns to Victory pending, and Back on Credits before first completion returns to ending).
- `TIME 9:12`: CHANGE (impossible on Victory). A win requires killing the final boss, which arrives at the level length (`10:00` on levels 1 to 9, or `15:00` parked during a level 10 lord fight, finishing at `16:59` total run time in checked sample C `Seed 20069` with a `119 s` lord fight; `game-plan/GAME-PLAN-systems.md` section 2, `game-plan/ENEMIES-bosses.md` section 1, `LR14`). Show `16:59` (with `15:00` parked at lord arrival) for a level 10 Castellan Vane clear, or `10:00` for a level 1 clear.
- `KILLS 1,284`: CHANGE sample value. `1,284` duplicates the drawn HUD gold counter (`1,284` on `UI2-1`, `UI18-1`, `UI18-2`) and is far below `game-plan/BALANCE.md` section 10 checked samples (MEASURED from the model, not play: `3,846` in checked sample A `Seed 20015` Land 1 level 1 clear; `7,989` in checked sample C `Seed 20069` Land 1 level 10 Castellan Vane clear; excludes field clear per `LR33`).
- Single lump-sum gold line `GOLD +90`: CHANGE (`game-plan/GAME-PLAN-systems.md` section 8 and section 11 `Victory`, D55; `LR19`, `LR26`, `LR76`, `LR81`, `DR-14`). Show **separate gold lines** using the exact keys in `game-plan/GAME-PLAN-text.md` section 9 and `game-plan/BALANCE.md` section 10 checked samples (MEASURED from the model, gold whole, rounded down per line per G3): in checked sample C (`Seed 20069`, Land 1 level 10 Castellan Vane first clear, 13 ranks per `LR58`): `Collected 1,160`, `Survival bonus, 3 quarters 75` (`3 x 25` via `quarter_bonus`), `Clear bonus 300` (`lord_clear_bonus`), `First clear bonus 400` (`lord_first_clear_bonus`), `Total gold 1,935`, plus `Already in your purse` (`run.result.banked`, and a separate `Unopened chests` line per `run.result.ground_chests` whenever unopened chests remained on the field per `LR26`); in checked sample A (`Seed 20015`, Land 1 level 1 first clear, no ranks): `Collected 825`, `Survival bonus, 3 quarters 75` (`3 x 25`), `Clear bonus 150` (`clear_bonus`), `First clear bonus 200` (`first_clear_bonus`), `Total gold 1,250`, plus `Already in your purse`.
- `SEALS 2/3` row: **REMOVE** (`LR12`, `DR-15`). It is in no plan and was invented by the painter (`LEAD-RULINGS.md`).
- The single `CONTINUE` button of the drawn picture (`UI11-2`): CHANGE (`LR26` revised, `game-plan/GAME-PLAN-systems.md` section 11 `Victory`, `DR-14`; the four buttons are LR151's). Show four direct buttons: `NEXT LEVEL` on levels 1 to 9 or `CONTINUE` on every lord's level (primary gold, LR374), `UPGRADES`, `RETRY`, and `MAIN MENU`. Back (`Escape`, controller `B`, Back arrow) goes to `MAIN MENU` (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4).
- Weapon revealed callout (`LR23`, `game-plan/GAME-PLAN-exact-rules.md` E2, `game-plan/GAME-PLAN-text.md` `run.result.weapon_revealed` / `run.result.weapon_price`): on a reveal level where a new weapon was unlocked for the Store (for example `Pyre Nova` on Land 1 level 5), show `Weapon revealed: Pyre Nova` and `Buy it in the Store or Loadout for 400 gold.` (`price_found_weapon_base` = 400 gold in Land 1, `+150` per later land via `price_found_weapon_step`, start values).
- Dead enemy bodies lying on the grass in the background: minor tone mismatch. `game-plan/GAME-PLAN-systems.md` section 2 specifies elemental fading deaths with short fading sprays, not piles of lingering corpses.
- Translation-ready live text (`LR36`, `LR76`, `LR81`): all Victory headings, stat rows, unlock lines, and button labels come from `game-plan/GAME-PLAN-text.md` (`run.victory.*`, `run.result.*`) as live translatable text.

Plan has it, picture does not (`UI11-2`):

- True play-view scale settled battlefield behind modal (`game-plan/BALANCE-feel.md`).
- **Separate gold breakdown lines** (`game-plan/GAME-PLAN-text.md` section 9): `Collected`, `Unopened chests` (when unopened chests were left on the field per `LR26`), `Survival bonus, 3 quarters`, `Clear bonus`, `First clear bonus` (when earned), `Total gold` (all start values from `game-plan/BALANCE.md`), plus `Already in your purse` (`game-plan/GAME-PLAN-systems.md` D55, `DR-14`).
- **Run level reached** (`Level 38` in checked sample C `Seed 20069` on Land 1 level 10, `Level 27` in checked sample A `Seed 20015` on Land 1 level 1, MEASURED from the model in `game-plan/BALANCE.md` section 10; `game-plan/GAME-PLAN-systems.md` section 11 `Victory`).
- **Damage by weapon** (`run.result.damage_heading`) with per-weapon total damage and DPS, top weapon highlighted (in checked sample C `Seed 20069`: Greatsword `100,025` at `98` DPS, Fireball `91,590` at `93`, Blight Curse `84,510` at `90`, Frost Horn `66,132` at `74`, Thunder Bell `50,796` at `51`, Spiked Flail `35,001` at `43`; in checked sample A `Seed 20015`: Longbow `38,077` at `65` DPS, Greatsword `22,095` at `37`, Fireball `18,059` at `31`, Blight Curse `13,277` at `31`, Frost Horn `11,007` at `20`, Censer `4,066` at `14`; `game-plan/GAME-PLAN-systems.md` section 11 `Victory`, `DR-14`).
- **Round 6 UI27 proof:** Keep the existing inline Damage by weapon list; no separate damage view, tab, button or modal. Use `run.result.damage_dps` only for a ledger-backed inline DPS value on Results. The portrait edit in `research/round6/ROUND5-DECISIONS.md` (UI27 row) only improves the four touch targets. Show `run.result.ground_chests` only if a receipt records a separate amount; six total chests in sample A does not tell us how many were left. One fixture shows the line: sample A with one unopened one-item chest, `Unopened chests 60`, total 1,310, the tile labelled by `LR102` because the sum is not a checked sample (LR373).
- **Unlocks list** (`game-plan/GAME-PLAN-text.md` section 9) recording rewards earned (`Mount won: Giant Boar` and `Blackwood Weald is open.` on Borderland Keep level 10, with `CONTINUE` opening the `Mount won` reveal screen per `LR26` revised and LR374; or `Weapon revealed: Pyre Nova` + `Buy it in the Store or Loadout for 400 gold.` on Land 1 level 5 per `LR23`). `Mount won: {mount}`, `{land} is open.`, `Weapon revealed: {weapon}` with its price line, and `Look won: {look}` stand in one strip directly under the title and the header's values: above the gold lines on the upright phone, at the head of the left column on the two-column shapes. They are never in the scrolling rows. Each is one line in `name` (18 pt, gold); the price line is in `small`. No cap on their number (LR371). `{achievement}: {done} of {count}` lines are detail: all of them, no cap, in `small`, after the gold lines, in the rows that scroll; a look that an achievement pays is a thing won and stands in the strip (LR372).
- **Four action buttons**: `NEXT LEVEL` on levels 1 to 9 or `CONTINUE` on every lord's level (primary gold, LR374), `UPGRADES`, `RETRY`, and `MAIN MENU` (`LR151`, `DR-14`).

### Verdict (`UI11-2`)

Draw again (computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`). Expand into a clean two-column Victory panel in kit `UI17-1` over a true play-view scale settled battlefield (`game-plan/BALANCE-feel.md`): remove `SEALS 2/3` (`LR12`), fix `TIME` to `16:59` (`15:00` parked at lord arrival) for checked sample C (`Seed 20069`, level 10 Castellan Vane clear) or `10:00` for checked sample A (`Seed 20015`, level 1 clear), use `game-plan/BALANCE.md` section 10 checked samples (`KILLS 7,989`, `LEVEL 38`, itemized gold totaling `1,935` with `Already in your purse` in sample C; or `KILLS 3,846`, `LEVEL 27`, total `1,250` in sample A), show the things won (`Mount won: Giant Boar` and `Blackwood Weald is open.`, noting `CONTINUE` leads into `Mount won` per `LR26` revised and LR374) or `Weapon revealed: Pyre Nova` (`LR23`) in one strip at the head of the left column, directly under the title and the header's values (LR371), put `Damage by weapon` with total damage and DPS (top weapon highlighted, matching checked sample C/A) on the right, put `NEXT LEVEL` (or `CONTINUE` on a lord's level, LR374), `UPGRADES`, `RETRY`, and `MAIN MENU` along the bottom (Back goes to Main Menu per `LR28`), render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`), and clear lingering corpses from the background.

---

## Screen 14: Defeat (`UI11-4`)

File: `references/drafts/round-4/Rouge lite Game - Round 4 UI11-4 - 1672x1033.jpg` (1672 by 1033 pixels) (MEASURED).
Device shape covered: Computer landscape only (`1920 x 1080 px` canonical target; iPad, upright phone, and sideways phone still to draw per `LR18`).

### Inventory (`UI11-4`)

| Element | Exact text or appearance | Where it sits | Status |
| --- | --- | --- | --- |
| Reference label | `UI11-4` (bold white) and `Defeat` (light gray) | Top dark strip | MEASURED |
| Modal panel | Dark iron gold-trimmed rectangle with corner rivets, topped with crimson eight-point-star wax seal and gold fern leaves | Center | MEASURED |
| Heading | `DEFEAT` in large gold serif above a thin gold diamond divider | Top of modal panel | MEASURED |
| Time row | Gold hourglass icon, label `TIME`, value `6:40` | Stat row 1 | MEASURED |
| Kills row | Gold skull icon, label `KILLS`, value `812` | Stat row 2 | MEASURED |
| Gold row | Stacked gold coins icon, label `GOLD`, value `+54` | Stat row 3 | MEASURED |
| Retry button | Gold metallic button labeled `RETRY` | Bottom-left of modal panel | MEASURED |
| Main Menu button | Dark iron gold-trimmed button labeled `MAIN MENU` | Bottom-right of modal panel | MEASURED |
| Background | Dimmed moody Borderland Keep field with fallen knight, fallen horse, dropped sword, Castellan Vane's fallen banner, and dead enemies | Full background | MEASURED |

Spelling check: every word and number is spelled cleanly and readable (MEASURED).

### Check (`UI11-4`)

- Defeat background (`LR75`): **KEEP AS PICKED**. Per `LR75`, Brandon picked the `UI11-4` Defeat background art; keep it as drawn and do not ask the painter to replace the fallen horse or background scene. (Hold the store age-rating check solely as a later store-release question, not a redraw change.)
- Interface kit `UI17-1`, `DEFEAT` heading, `RETRY` (primary), and `MAIN MENU`: MATCHES THE PLAN (`game-plan/GAME-PLAN-systems.md` section 11 `Defeat`). Replace the illustrative `TIME 6:40` / `KILLS 812` with `game-plan/BALANCE.md` section 10 checked sample B (`Seed 21329`, Borderland Keep level 1 first defeat, no ranks, MEASURED from the model): `TIME 06:39`, `KILLS 2,014`, `LEVEL 19` (4 chests opened).
- Single lump-sum gold line `GOLD +54`: CHANGE (`LR19`, `LR22`, `LR76`, `LR81`, `game-plan/GAME-PLAN-systems.md` section 8 and section 11 `Defeat`, D34, D55; `DR-14`). Per `LR22` (Brandon, Nov 27, 2026: "if you die, you lose a portion of your gold"), Defeat must show **Gold kept** and **Gold lost** (`run.result.gold_kept`, `run.result.gold_lost` in `game-plan/GAME-PLAN-text.md`) as two explicit lines using `gold_kept_on_death` (`0.75` = 75%, rounded down per line per G3, start value in `game-plan/BALANCE.md`). In checked sample B (`Seed 21329`, Land 1 level 1 first defeat at `06:39`, `535` collected, separate fresh-save state from sample A with no ranks or singles owned): `Gold kept 401`, `Gold lost 134`, `Survival bonus, 2 quarters 50` (`2 x 25` via `quarter_bonus`), `Base pay 10` (`defeat_floor` = 10), `Total gold 461`, plus `Already in your purse` (`run.result.banked`). In companion checked sample D (`Seed 20072`, Land 1 level 10 defeat inside Castellan Vane's lord ring at `15:55`, 13 ranks per `LR58`, `7,021` kills, `Level 36`, `991` collected): `Gold kept 743`, `Gold lost 248`, `Survival bonus, 3 quarters 75` (`3 x 25`), `Base pay 10`, `Total gold 828`, plus `Already in your purse`.
- Missing `UPGRADES` button and first-defeat buy hint (`LR58`): CHANGE (`game-plan/GAME-PLAN-systems.md` section 11 `Defeat`, `DR-14`). Add a one-tap `UPGRADES` button so defeated players can spend banked gold before retrying. Per `LR58` (aligned with `game-plan/SCREENS-menus.md` menu handoff), on a player's **first defeat on Borderland Keep level 1 at or after the first boss time** using checked sample B (`Seed 21329`, `06:39`, `461` total gold in purse with no ranks or singles owned yet), show `Your gold can buy MIGHT.` (`run.defeat.first_buy_hint`) beside `UPGRADES`, pointing to `MIGHT` rank 1 (`menu.upgrades.up_damage`) (`280` gold, leaving `181` in purse on buy). Back (`Escape`, controller `B`, Back arrow) goes to `MAIN MENU` (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4).
- Defeat inside a boss or lord ring (`LR68`, `game-plan/ENEMIES-lords.md`, `game-plan/GAME-PLAN-exact-rules.md` G7): CHANGE. Whenever the run ends inside a formed boss's or lord's ring, Defeat must show **the boss's or lord's name and its actual remaining-health bar as it stood at defeat** (`game-plan/GAME-PLAN-text.md` `run.defeat.ring_heading` / `run.defeat.ring_heading_lord`: `{boss}` for a boss, with no Runner escape bar; `{boss}, Phase {phase} of {phases}` for a lord, showing both vertical phase notches at `2/3` and `1/3` remaining health). In checked sample D (`Seed 20072`, Land 1 level 10), this reads `Castellan Vane, Phase 2 of 3` with **62% of the bar left**. This readout pays nothing and carries no combat damage into the next attempt; the level's map entry keeps the best (lowest remaining health) lord progress.
- Weapon revealed on a lost run (`LR23`, `game-plan/GAME-PLAN-exact-rules.md` E2): if the player unlocked a reveal-level weapon before dying, show `Weapon revealed: {weapon}` and `Buy it in the Store or Loadout for {price} gold.` (`400` gold in Land 1 via `price_found_weapon_base`, start value) because unlocks stick even on defeat. It stands in the things-won strip directly under the title and the header's values, as on Victory, with any `Look won: {look}` line (LR371).
- Translation-ready live text (`LR36`, `LR76`, `LR81`): every Defeat label, gold line, boss/lord ring readout, first-defeat hint, and button label comes from `game-plan/GAME-PLAN-text.md` (`run.defeat.*`, `run.result.*`) as live translatable text.

Plan has it, picture does not (`UI11-4`):

- **Two explicit kept/lost gold lines (`LR22`)** plus bonuses using exact `game-plan/GAME-PLAN-text.md` labels: `Gold kept`, `Gold lost` (`gold_kept_on_death` = 75% start value), `Survival bonus, {n} quarters` (`quarter_bonus` = 25 start value), `Base pay` (`defeat_floor` = 10 start value), `Total gold`, and `Already in your purse` (`game-plan/GAME-PLAN-systems.md` D34, D55, `DR-14`).
- **Run level reached** (`game-plan/GAME-PLAN-systems.md` section 11 `Defeat`).
- **Damage by weapon** (`run.result.damage_heading`) with per-weapon total damage and DPS, top weapon highlighted (in checked sample D `Seed 20072`: Greatsword `98,708` at `103` DPS, Spiked Flail `71,354` at `76`, Frost Horn `65,693` at `72`, Thunder Bell `59,291` at `66`, Longbow `33,175` at `43`, Iron Bulwark `33,048` at `45`; `game-plan/GAME-PLAN-systems.md` section 11 `Defeat`, `DR-14`).
- **`UPGRADES`** button alongside `RETRY` and `MAIN MENU`, plus the first-defeat buy hint (`LR58`, `run.defeat.first_buy_hint`: `Your gold can buy MIGHT.` on `Seed 21329`).
- **Boss or lord fight readout (`LR68`)** on any defeat inside a formed ring: boss or lord name plus its health bar as it stood at defeat, with both phase notches (`2/3` and `1/3`) and phase reached for a lord (`Castellan Vane, Phase 2 of 3`, `62%` left in checked sample D `Seed 20072`).
- **Round 6 UI28 proof:** Use the same UI28 moment 3 sample on all four shapes: Castellan Vane at 62% with notches at 1/3 and 2/3, each measured across the inner rail from its left edge. Draw fill and notches from the snapshot data, not a visual estimate. Moment 2 is the Giant Boar Raider loss, for which no checked sample exists. It stands as drawn in Round 5: a dash for every value the plan does not sample, no percent on the bar, a bar fill that states nothing, and no buy hint. Its tile is labelled by code `Layout fixture: values not modelled` (`LR102`); never reuse the lord fill. The LR75 background stays underneath all results, including both ring reads; the ring itself is not painted over it.

### Verdict (`UI11-4`)

Draw again (computer `1920 x 1080 px`, plus iPad `2048x1536`, upright phone `1179x2556`, and sideways phone `2556x1179` per `LR18`, plus a defeat-inside-ring proof per `LR68`). **Keep the `UI11-4` background as Brandon picked it (`LR75`).** Match the two-column structure of Victory (`UI11-2`) in kit `UI17-1`: left column with `TIME`, `KILLS`, `LEVEL`, the `LR68` boss/lord name and remaining-health bar snapshot (with `2/3` and `1/3` phase notches for a lord, `Castellan Vane, Phase 2 of 3` at `62%` left in checked sample D `Seed 20072`) whenever defeated inside a ring, and itemized Defeat gold lines separating `Gold kept` and `Gold lost` (`LR22`, `gold_kept_on_death` = 75% start value) plus `Survival bonus, {n} quarters`, `Base pay`, `Total gold`, and `Already in your purse`; right column with `Damage by weapon` and DPS; bottom row with `RETRY` (gold primary), `UPGRADES` (with first-defeat buy hint `Your gold can buy MIGHT.` on `Seed 21329` per `LR58`), and `MAIN MENU` (Back goes to Main Menu per `LR28`); render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).

---

## Undrawn in-run screens, states, and scale proofs (Screens 15 to 26)

Every undrawn run screen listed in `game-plan/GAME-PLAN-systems.md` section 11, required by `LR21` through `LR92`, or added for true-scale verification (`Size check` and `View choice`) is specified below without an Inventory table. All player-facing words are owned by `game-plan/GAME-PLAN-text.md` (`LR76`) and rendered live as translatable text (`LR36`) in kit `UI17-1`. Every gameplay scene uses the canonical device pixel sizes (`1920x1080`, `2048x1536`, `1179x2556`, `2556x1179`), true play-view `px/L` from `game-plan/BALANCE-feel.md`, and crowd thickness from `game-plan/BALANCE.md` for the minute shown.

## Screen 15 (New): First-run teaching captions

Sources: `LR28`, `LR36`, `LR76`, `LR88`, `game-plan/GAME-PLAN-systems.md` section 11 (`First-run teaching`), `game-plan/GAME-PLAN-exact-rules.md` section I2 and I4, `game-plan/GAME-PLAN-text.md` (`run.teach.*`).

What it shows: Lightweight, non-blocking teaching captions at four moments (five captions, since the first chest has two, LR340), shown once each at the first time its moment is reached (never a multi-screen tutorial or modal wall), drawn over true play-view scale combat (opening medians `15` at `0:15` and `16` at `0:30`; later captions use minute-matched crowds, per `game-plan/BALANCE.md` section 10). (1) At run start on the live battlefield: a compact dark iron ribbon with gold trim showing the icon of the device last used (touch, the ring and knob; keyboard, the `W` `A` `S` `D` caps; controller, the left stick in the glyph family the Settings row names; a mouse press counts as the keyboard's, so the caps show and no mouse icon is drawn; it changes at once when the player changes device; LR341; the mouse's part is a PROPOSAL of Project Planner, Nov 30, 2026) and steering cue. (2) On the first level-up hand (which arrived at a median of `11 s` in the model with `xp_first = 8`, target `8` to `17 s` per `LR88`, so `Hold to ride` fades well beforehand at `teach_ride_caption_s = 5.0 s`): a short header caption above the cards alongside the four tool helper captions. (3) On the first chest opening (about two minutes after the ride begins if the first elite is killed and its drop is touched; `2:06` is a model median, not a deadline): two captions, each where its control is: `run.teach.first_chest` on the reveal beside Skip and `run.teach.first_chest_collect` on the summary before Collect (LR340). (4) On the first boss warning: a one-time short danger-mark caption (`run.teach.first_boss` / `run.teach.first_boss_alt`).

Round 6 first-ride proof across all four devices (PROPOSAL snapshots for art; exact rules A2, B1 to B5, C1/C5, D1 to D8, E1 and I2 bind the setup):

- **UI53 m1, first hand:** Fresh Borderland Keep level 1, no upgrades or singles, Destrier with Steel stage 1 (Forged Plate), only Greatsword rank 1 carried, five empty weapon slots and six empty relic slots. Show 00:11, run Level 2, 100 / 100 HP and early crowd, about 15 bodies. The three illustrative legal offers are Longbow (New, guaranteed new weapon), Greatsword (Rank 1 to 2) and Whetstone (New relic), all still unpicked; no FOUND loan. Reroll 1, Banish 1 and Hold 1; Skip has no charge counter and shows `+1 XP` (`run.card.tool_skip_xp`; exact rule C5 never pays less than 1; LR234). Use actual early gold and kills if captured, not the later 07:42 values.
- **UI53 m2, first chest summary before Collect:** Use 02:06 and run Level 8 as authored screen inputs, not a required first-chest time or a measured build. On the same first ride, continue with these seven legal card picks in order: Longbow, Fireball, Greatsword rank 2, Whetstone, Barding, Longbow rank 2, Fireball rank 2. At opening the strip holds Greatsword, Longbow and Fireball all rank 2, Whetstone and Barding rank 1; keep the remaining slots empty. The Destrier shows only their Steel, Frost and Fire stage 1 forms. An elite was killed and the player touched its chest; use a base three-position, 150 gold roll in this example. First opening fixes three positions (D2); show a legal preview Greatsword, Longbow, Fireball each Rank 2 to 3 and +150, with no transformation, overflow, Redraw or payout yet. Only Collect changes ranks, mount stages and gold. Keep a caption during the skippable reveal and during the summary, each from its own key, so that each sentence stands where its control is: the reveal, where Skip is, prints `run.teach.first_chest` (`Skip the show any time. The reward is the same.`), and the summary prints `run.teach.first_chest_collect` (`Press Collect to take it.`); never add Skip to the summary to explain it (LR313). The cards on the first hand use the one card face of LR143, as UI58 draws it (LR313). Use actual HUD counters if captured; a checked first-chest build and exact HUD are UNKNOWN.

Every word on it (all keys owned by `game-plan/GAME-PLAN-text.md`, `LR76`):

- Run start (`run.teach.ride`): `Hold to ride` (`game-plan/GAME-PLAN-exact-rules.md` I2, STATED).
- First level-up hand (`run.teach.first_card`, `run.teach.first_card_tools`): `Choose a weapon or relic` (`game-plan/GAME-PLAN-exact-rules.md` I2, STATED) and `Reroll, Banish and Hold use charges. Skip is free.` plus the standard tool helper captions (`run.card.help_reroll`, `run.card.help_hold`, `run.card.help_banish`, `run.card.help_skip`).
- First chest opening, the reveal (`run.teach.first_chest`): `Skip the show any time. The reward is the same.`; the summary before Collect (`run.teach.first_chest_collect`): `Press Collect to take it.` (`game-plan/GAME-PLAN-text.md`, PROPOSAL; two keys since Nov 30, 2026, LR313).
- First boss warning (`run.teach.first_boss`): `A boss is coming. Red marks show where and when it will strike.` Use `A boss is coming. The marks show where and when it will strike.` (`run.teach.first_boss_alt`) when `danger_mark_palette` in `game-plan/GAME-PLAN-settings.md` is not `default`.

Controls, Back, timing, and clearance:

- What each control does: Non-blocking overlay; it never traps focus. Touch press/drag, movement keys (`WASD`/Arrows), the left stick, or a mouse press/drag where `mouse_control_mode` is `steer` (`game-plan/GAME-PLAN-settings.md`) immediately steers the knight and clears `Hold to ride` once the knight rides. On the first level-up and first chest, the caption needs no dismissal; the normal release and fresh-press guard still applies (exact rules B5 and D7).
- Where Back goes: Does not change the underlying screen's Back rule (`LR28`). On live play Back opens Pause; on the first level-up hand or first chest Back does nothing.
- How long it stays: `Hold to ride` fades as soon as the player steers, or after `teach_ride_caption_s = 5.0 s` (start value set here, PROPOSAL). The first-card and first-chest captions stay until that first hand or chest closes and do not repeat once shown. A missed first-chest caption can still be taught on a later run, without moving the first-run reward override (exact rules I2 and D2).
- What it must never cover: Never covers the knight or mount, any enemy danger mark on the ground, the boss bar, or any interactive card/button (`game-plan/GAME-PLAN-exact-rules.md` I2).

Layout on all four device shapes (true play-view scale `80.0 / 98.5 / 96.4 / 96.4 px/L`):

- Computer (`1920x1080`): slim centered ribbon above the bottom fifth of the screen (`Hold to ride`), or tucked directly beneath the `LEVEL UP` / `TREASURE` banner.
- iPad (`2048x1536`): same centered ribbon with slightly wider touch padding, well clear of the top HUD and lower steering edge.
- Upright phone (`1179x2556`): place the ribbon below slots (`art y >= 290` on the 941 px audit grid) or in the reserved overlay gutter and above the lower 40% steering zone. Keep the tools and chest lines at their planned type size, in up to two rows; reflow the layer rather than shrinking text or covering a card or button.
- Phone held sideways (`2556x1179`): slim centered ribbon in the upper-middle band below the timer, clear of thumbs on both lower edges.

## Screen 16 (New): Found-weapon banner

Sources: `LR23`, `LR28`, `LR36`, `LR76`, `game-plan/GAME-PLAN-systems.md` section 11 (`Found-weapon banner`), `game-plan/GAME-PLAN-exact-rules.md` section E1 and E2, `game-plan/GAME-PLAN-text.md` (`run.found.banner`).

- What it shows: A non-blocking announcement banner at the start of any weapon-reveal level (such as Land 1 level 5 for `Pyre Nova`, Land 1 level 8 for `Rune Stones`, through Land 7 level 3 for `Storm Falcons`) until that weapon has been bought in the Store, drawn over true play-view scale level start (`~15` opening enemies per `game-plan/BALANCE.md` section 6). Uses a slim `UI17-1` dark iron plate with warm gold trim and the featured weapon's icon on the left.
- Every word on it (`game-plan/GAME-PLAN-text.md` `run.found.banner`): `A weapon can be found on this level: {weapon}` (for example `A weapon can be found on this level: Pyre Nova`; replaces earlier `ride` phrasing for consistency across `game-plan/GAME-PLAN-text.md`).
- What each control does: Purely informational, non-blocking, and non-interactive across mouse, finger, keyboard, and controller; riding and aiming work normally while it shows.
- Where Back goes: Same as live Run HUD: Back (`Escape`, controller `B`, Back arrow, Android Back) opens Pause (`LR28`).
- How long it stays: Shows at level start for `found_weapon_banner_s = 4.0 s` (start value set here, PROPOSAL) followed by a `0.4 s` fade-out. Never pauses the clock.
- What it must never cover: Never covers the knight, any danger mark, the boss bar, the top-left health/slots, or the Pause button.

Layout on all four device shapes (true play-view scale `80.0 / 98.5 / 96.4 / 96.4 px/L`):

- Computer (`1920x1080`): slim horizontal banner centered directly below the top-center run clock.
- iPad (`2048x1536`): slim horizontal banner centered directly below the top-center run clock.
- Upright phone (`1179x2556`): same icon and one dark plate, with two lines at no less than 12 pt. Break the English proof after the colon, with the full weapon name on its own line; localised text wraps without clipping the name. Use the zone below slots (`art y = 286` to `372` on the 941 px audit grid; PROPOSAL: 108 px canonical, two lines of 36 px type at 1.2 line height, 86 px, plus 11 px of plate above and below), clear of HUD, danger marks, rider and lower steering area.
- Phone held sideways (`2556x1179`): slim centered banner directly below the top-center run clock.

## Screen 17 (New): Boss warning

Sources: `LR29`, `LR33`, `LR62`, `LR76`, `LR83`, `game-plan/ENEMIES-bosses.md` section 1 (`Arrival and arena`), `game-plan/GAME-PLAN-systems.md` section 11 (`Boss warning`), `game-plan/GAME-PLAN-exact-rules.md` section F2 and I4, `game-plan/GAME-PLAN-text.md` (`run.boss.*`), `game-plan/BALANCE-feel.md` section 2.

What it shows: A `3.0 s` danger-coloured top warning sequence when a boss, Giant, Runner, Dread boss, or Land Lord arrives (`boss_warning_s = 3.0 s`, STATED in `game-plan/ENEMIES-bosses.md` section 1), painted at true play-view scale while the camera smoothly eases toward the ring's `boss_camera_fit` zoom (`game-plan/BALANCE-feel.md` section 2). Includes a danger-red iron and gold top banner naming the boss and its kind (no second crimson seal per `LR57`), a soft danger-red edge vignette pulsing at most once per second (no rapid strobe), an always-on entry-edge directional marker showing where the boss will ride in (per `LR83`, attack-entry chevrons, the boss/lord/Runner marker, and Runner gate marks are always on and never hidden by `offscreen_arrows`), the arena boundary (`6 L` radius for a boss, `8 L` for a lord, `9 L` for a Runner) appearing first as a faint ring that moves with the knight during the `3.0 s` warning and locks where the knight stands at `3.0 s` (`LR29`) into the land's `0.4 L` arena band with inward ticks and low wall, and on-screen ordinary enemies dying `1.0 s` into the warning and fading to ash over `0.4 s` without adding kills to the HUD (`LR33`). Per `LR62`, **dropped gems and coins stay on the ground where they fell** (`GAME-PLAN-exact-rules.md` F2 stands; no pull at boss warning; any existing pillars stay inside the ring per `LR71`).

Every word on it (`game-plan/GAME-PLAN-text.md` `run.boss.*`, `LR76`):

- Banner title (`run.boss.name_banner` / `run.boss.dread_name`): `{boss}` or `Dread {boss}` (for example `Giant Battering Rammer`, `Dread Hollow Sentinel`, `Fox Plunder-Rider`, or `Castellan Vane`, STATED in `game-plan/ENEMIES-bosses.md` and `game-plan/ENEMIES-lords.md`).
- Kind word (`run.boss.kind_boss`, `run.boss.kind_giant`, `run.boss.kind_dread`, `run.boss.kind_runner`, `run.boss.kind_lord`): `BOSS`, `GIANT`, `DREAD BOSS`, `RUNNER`, or `LORD`, on its own row above the name. The warning is the kit part `banner.danger`; the name is never shortened and never under its size; the room grows, then wraps to a second line (LR345).

Controls, Back, timing, and clearance:

- What each control does: Live combat stays active throughout the `3.0 s` warning; mouse, finger, keyboard, and controller steer the knight normally so the player can choose where the moving arena ring locks at `3.0 s` (`LR29`).
- Where Back goes: Opens Pause (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4), freezing the `3.0 s` warning timer until resumed.
- How long it stays: Exactly `3.0 s` (`boss_warning_s = 3.0 s`). At `3.0 s`, the banner smoothly swaps into the active Boss bar (Screen 18), the arena locks, and the boss enters.
- What it must never cover: Never covers the knight, any danger mark, the top-left health/slots, or the Pause button; the edge vignette stays thin along the border so edge danger marks remain readable.

Layout on all four device shapes (true play-view scale per `game-plan/BALANCE-feel.md`):

- Computer (`1920x1080`): danger-red banner centered below the parked clock (`05:00`, `07:00`, `10:00`, or `15:00`), occupying the same slot the boss bar will replace at `3.0 s`; edge arrow pinned to the entry border.
- iPad (`2048x1536`): same centered banner below the parked clock; entry arrow on the screen border.
- Upright phone (`1179x2556`): banner occupies the boss-bar zone to the right of the slots (`x = 389` to `927`, `art y = 194` to `272` on the 941 px audit grid, below the `LR35` kill pill) so it never touches the slots or Gold; entry arrow kept below `art y = 280` on the right edge.
- Phone held sideways (`2556x1179`): compact centered banner below the parked clock, well clear of both thumb zones.

## Screen 18 (New): Boss bar variants and Live lord overlays (`UI51`)

Sources: `LR11`, `LR32` (revised), `LR35`, `LR41`, `LR57`, `LR63`, `LR68`, `LR76`, `LR83`, `LR92`, `game-plan/ENEMIES-bosses.md` section 1 and Runner section, `game-plan/ENEMIES-lords.md` section 1 and `### Live lord overlays (UI51)`, `game-plan/GAME-PLAN-exact-rules.md` sections F3 and F4, `game-plan/GAME-PLAN-settings.md`, `game-plan/GAME-PLAN-text.md` (`run.boss.*`).

What it shows across all live boss-bar variants built on the shared `UI17-1` boss bar (`UI2-1`, `UI18-1`, `UI18-2`, **no second crimson seal on the boss plate per `LR57`**; boss, lord, and Runner off-screen markers and Runner gate marks stay always on per `LR83`):

- Standard boss and Giant: red health bar with boss name (for example `Siege-Breaker Ogre` or `Giant Battering Rammer`), no numbers, no seal on the boss plate (`LR57`).
- Dread boss: `Dread {boss}` prefix (`run.boss.dread_name`, for example `Dread Hollow Sentinel`) plus a second outer iron band framing the health bar (`game-plan/ENEMIES-bosses.md` section 1, STATED).
- Land Lord (`LR41`): all 8 lords use one continuous red bar (no refills) with two crisp vertical phase notches at `2/3` and `1/3` max health remaining and a small current-phase badge (`run.boss.phase`: `Phase 1 of 3`, `Phase 2 of 3`, `Phase 3 of 3`; `game-plan/ENEMIES-lords.md` section 1, STATED).
- Runner (`LR32` revised, `LR63`, `game-plan/GAME-PLAN-exact-rules.md` F3): a second thin bar directly beneath the Runner's health bar showing a gate icon on its left end and draining over `runner.escape_s = 30 s` of live fight time. Per `LR63`, the escape clock **visibly pauses whenever the Runner cannot be hit** (during level-ups, chests, pause, revive, AND during any card-defined untargetable move). When the `30 s` clock runs out, the Runner finishes its current attack and runs for the arena gate farthest from the knight while the second bar's text switches to `Escaping` (`run.boss.escape`, STATED). If it escapes, `{boss} got away.` (`run.boss.escaped`) stands where the boss's name stood on its bar, in `ribbon.caption`, as the bar empties, and follows rule PN (LR346); the bar clears, spilled coins stay on the ground, no chest or boss gold pile drops, and half a middle boss's experience (`runner.escape_payout_levels = 0.75` levels, `LR32`) is paid. If caught, its war chest always pays 3 or 5 items (never 1, `war_chest_odds`, and Dread Runner always pays 5, `LR66`).
- Twin Forge-Wardens: single shared-width boss bar split by a crisp center iron divider with `One health for both` (`run.boss.twin_label`) showing both wardens' remaining health side by side (`game-plan/ENEMIES-bosses.md` section 1, STATED).

Live lord overlays (`UI51`, `LR92`, `game-plan/ENEMIES-lords.md`, `### Live lord overlays (UI51)`):

- Deliverable scope: Draw one 2-moment strip (`Phase break` and `Level clear`) each on **iPad (`2048x1536`)**, **upright phone (`1179x2556`)**, and **sideways phone (`2556x1179`)**. Live computer (`1920x1080`) plays the exact same visual behavior, with no extra `UI51` tile requested. Read with LR347 of Nov 30, 2026: Guarded and Level clear get a composed computer picture, as every screen does (LR231); the words `no extra tile` here, in the redraw list, in this screen's computer layout line, in the coverage table and in brief G speak of generated tiles only.
- Shared treatment: Use a compact underbar caption centered directly beneath the existing lord bar (inside the right-of-slots column `x = 389` to `927`, `art y = 276` to `326` on the upright phone 941 px audit grid / `487` to `1161 px` canonical). On the upright phone `Guarded` starts at the bar's left end and the phase tag ends at its right end; only `Level clear` is centred (`LR109`). Neutral light letters on a small dark backing, no danger colour, no full-screen arena dimmer, and only the single top-left level wax seal (`LR57`). Keep the lord name, both notch locations, rider, lord silhouette/body change, arena floor, parked `15:00`, rider health, level badge, and 6+6 slots readable.
- Upright UI51 proof: phase badge and both underbar captions use 14 pt, at least 42 px nominal at 1179 px wide. Widen or pad each plate without covering health, slots, Pause, other fields, or the rider and lord. Keep the iPad and sideways picture treatments.
- Moment 1 (**Phase break**): At the phase gate (`2/3` or `1/3`), switch the existing phase badge to `Phase 2 of 3` or `Phase 3 of 3` (`run.boss.phase`), apply a steady hatch over the held health fill without obscuring either notch, and show `Guarded` (`run.boss.phase_break`) in the underbar caption for `lord_phase_break_s = 2.0 s` while the rider steers freely and watches the lord's body change. Remove the hatch and caption as the next full tell starts (phase badge stays; adds no rest to the `LR40` schedule per `LR41`, `LR64`).
- Moment 2 (**Level clear**): Only on the final lord hit, clear all danger art, keep the lord's now-empty bar frame and both notches visible, and replace the phase badge and any `Guarded` caption with `Level clear` (`run.boss.stage_clear`, text room `120/14/1` in `game-plan/GAME-PLAN-text.md`) in the same underbar caption position. Hold through the 6-pose death and ring release (`lord_death_s = 3.0 s`) plus `victory_settle_s = 1.2 s` before opening Victory (`game-plan/GAME-PLAN-exact-rules.md` F4). The rider does not move during the finish, and the caption adds no input, wait, or payout. On rider defeat, `Level clear` never shows; Defeat snapshots the actual remaining-health bar with both notches (`LR68`).
- Reduce Motion (`game-plan/GAME-PLAN-settings.md`, `game-plan/GAME-PLAN-exact-rules.md` F4): Keep the exact same words, placement, timings, and readable body change using a steady hatch and cut or quiet opacity fade; camera stays still with no flash, pulse, shake, or zoom, and still settlement replaces gem fly-in.

Words, controls, Back, timing, and clearance:

- Every word on it (`game-plan/GAME-PLAN-text.md` `run.boss.*`): Boss name (`run.boss.bar_name` / `run.boss.dread_name`), `Phase {phase} of {phases}` (`run.boss.phase`), `Guarded` (`run.boss.phase_break`), `Level clear` (`run.boss.stage_clear`), `Escaping` (`run.boss.escape`), `{boss} got away.` (`run.boss.escaped`), and `One health for both` (`run.boss.twin_label`). No numeric HP on boss bars.
- What each control does: Purely informational HUD widget; does not capture mouse, touch, keyboard, or controller input.
- Where Back goes: Live combat rule: Back opens Pause (`LR28`), freezing boss health and Runner escape clock.
- How long it stays: Appears at `3.0 s` when Boss warning ends and remains until the boss dies (or through `lord_death_s = 3.0 s` + `victory_settle_s = 1.2 s` on `UI51` Level clear) or the Runner escapes through the farthest gate.
- What it must never cover: Never covers the knight, lord silhouette or body change, arena floor, any danger mark, the 6+6 slot rows, parked `15:00`, Gold/Kill counters, or Pause button.

Layout on all four device shapes (true play-view scale per `game-plan/BALANCE-feel.md`):

- Computer (`1920x1080`, `UI2-1`): centered directly below the parked run clock (`LR11`, no seal per `LR57`); Runner escape bar or `UI51` underbar caption (`Guarded` / `Level clear`) sits centered directly beneath the health bar (no extra `UI51` tile requested).
- iPad (`2048x1536`, `UI18-1`, `UI51` strip): centered directly below the parked run clock (`LR11`, no seal per `LR57`); Runner escape bar or `UI51` underbar caption sits centered directly beneath the health bar.
- Upright phone (`1179x2556`, `UI18-2`, `UI51` strip): fills `x = 389` to `927`, `art y = 238` to `272` on the 941 px audit grid (`487` to `1161 px` on `1179 px`, `LR11`, `LR35`, flush with slot bottom), nameplate at `art y = 194` to `232` below the `LR35` kill pill with no second seal (`LR57`); Runner escape bar sits at `x = 389` to `927`, `art y = 276` to `292`; `UI51` underbar caption sits in that same right-of-slots column at `x = 389` to `927`, `art y = 276` to `326`, clear of slots and arena silhouette, `Guarded` from the left end, `Level clear` centred (`LR109`).
- Phone held sideways (`2556x1179`, `UI51` strip): centered directly below the parked run clock in compact height (no second seal per `LR57`), with Runner escape bar or `UI51` underbar caption centered directly beneath the health bar so the center combat lane and lower 40% steering zone stay open.

- Round 6 correction for `UI20` moments 2 to 7 (`LR145`): behind each bar stands the fight the bar names, at that fight's ring scale (`BALANCE-feel.md` rings table). Moment 2 Giant Battering Rammer (`EN3-5`) in its `6 L` ring on Borderland Keep ground (`LA1`); moment 3 Dread Hollow Sentinel (`EN64-1`) in its `6 L` ring on Blackwood Weald ground (`LA2`); moments 4, 5 and 6 the Fox Plunder-Rider (`EN5-3`) in its `9 L` Runner ring on Borderland Keep ground with gate marks on (`LR83`); moment 7 the Twin Forge-Wardens (`EN26-3`, both bodies) in their `6 L` ring on Ashen Citadel ground (`LA6`). No lord ring and no Castellan Vane in moments 2 to 7. Regulars cleared inside the ring (`LR33`); gems and coins stay (`LR62`). Boss and Giant bodies 1.85 L long.

## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions

Sources: `LR42`, `LR46`, `LR55`, `LR76`, `game-plan/ENEMIES-behaviours.md` (`What changes from one land to the next`), `game-plan/GAME-PLAN-systems.md` section 9 (`The eight lands`), `game-plan/GAME-PLAN-text.md` (`run.hud.land_rule_la2` to `run.hud.land_rule_la8`).

What it shows across Lands 2 to 8 at true play-view scale (`80.0 / 98.5 / 96.4 / 96.4 px/L`, with minute-matched wave crowd):

- LA2 (`Briar Snags`, Blackwood Weald): `0.60 s` broken amber root circle (`0.90 L` diameter) turning into a `2.00 s` tangling patch (`BriarSpeedShare = 0.85` of current speed, no damage).
- LA3 (`Lingering Bile`, Blighted Mire): `0.60 s` inward fill (`1.00 L` diameter) turning into a `2.50 s` olive-green bubbling disk (no purple, `LR219`) with solid crimson rim (deals Graze once). The two-pool art proof uses level 4 in an ordinary wave with two independent legal carrier attacks and the one-time caption flag unset (authored fixture). Keep two distinct disjoint pools and an open route; the first lesson on levels 1 to 3 still caps pending and live pools at one. Do not paint an inactive splash as a second pool.
- LA4 (`Sand Ridges`, Scorched Wastes): `0.70 s` neutral broken tan bracket (`1.50 × 0.45 L`, from the behaviour card; drawn flat and placed by code together with the carrier, clear of its body: LR230, LR314) crosswise to the carrier's strike with an inward-graining animation and soft rattle, raising a low packed-sand crest with dark side shadow that stays solid for `2.00 s` then crumbles (no damage; blocks riding, grounded Rams, and enemy bolts; `LR46`).
- LA5 (`Shatter Shards`, Frostpeak Pass): `0.75 s` three narrow Bolt warning lines (center plus 35 degrees each side) firing three `0.18 L` ice disks up to `2.30 L` (Graze once for the group).
- LA6 (`Cinder Fall`, Ashen Citadel): `0.85 s` fixed `FX6-7` Landing ring (`0.70 L` radius) on the fallen corpse with sparse ember points, pulsing Graze for `0.12 s`.
- LA7 (`Fae Glamour`, Gloaming Glade, `LR55`): shadowless teal-outlined copy (formula-driven offset, cap 1 in lessons and 3 thereafter) with no damage and no danger mark of its own; any weapon hit or riding through pops it without a kill or reward. Show the beat after the carrier's `0.22 s` physical step: the copy body is gone and the real hound, on its own shadow at its new feet, is in the first key of its full `0.72 s` wind-up (LR474 (1)). A regular carrier has no ground lane (LR467 (1) point 3); an elite, giant or named carrier shows its mark from this beat and never before the step. That beat is moment 6 of `UI86` on every shape; a frame with the copy still standing is the wrong beat (LR314, LR474 (1)). Check the sequence against `AT23-4` moments 1 to 3, or three matched captures: copy with no mark, ribbon and moving shadow with no mark, then the full wind-up at the new feet (LR474 (1)). Use the behaviour card rather than the drawn length.
- LA8 (`Geometric Formation`, Highdawn Terrace): neutral broken ivory file brackets (`0.40 s` arrival grace) guiding the Cantor's cardinal bolts and parallel staggered Ram lanes; a regular Cantor's bolt has no ground mark before release (LR467 (1) point 4) and its wind-up is the warning (LR467 (2)), and the Ram lane stays (LR467 (1) point 2); LR467 follows Brandon's words of Nov 30, 2026.

Words, controls, Back, layout, timing, and clearance:

- Every word on it (all keys owned by `game-plan/GAME-PLAN-text.md`, `LR76`): LA2 (`run.hud.land_rule_la2`) `Root patches slow your horse. They do not hurt. Ride a clean path.`; LA3 (`run.hud.land_rule_la3`) `Hits can leave pools. Stay clear until they dry.`; LA4 (`run.hud.land_rule_la4`, locked in `ENEMIES-behaviours.md`) `Ride around the sand ridge. Use it to block bolts.`; LA5 (`run.hud.land_rule_la5`) `Ice shards fly on after a strike. Leave on a slant.`; LA6 (`run.hud.land_rule_la6`) `Some foes burst when they fall. Wait for the embers, then take the gems.`; LA7 (`run.hud.land_rule_la7`, `LR55`) `Some foes cast a copy with no shadow. Strike it, or keep both on one side.`; LA8 (`run.hud.land_rule_la8`) `Foes here march in files and shoot in straight lines. Look for the gaps.`
- What each control does: Non-blocking HUD caption; all steering and combat inputs remain live.
- Where Back goes: Live combat rule: Back opens Pause (`LR28`).
- Layout on all four device shapes: one level, dark iron ribbon with neutral light text and the same gold trim and padding across all seven lands; no slanted plates, extra seal or danger-colour trim. Use the Screen 16 zone (centered below clock on computer, iPad and sideways phone; `art y = 286` to `372` below slots on the upright phone audit grid; PROPOSAL: 108 px canonical, two lines of 36 px type at 1.2 line height, 86 px, plus 11 px of plate above and below), up to two lines at 12 pt or larger (36 px at 1179 px width). The ribbon is one kit part, at least 36 pt high on the touch shapes (the computer draws at 1.40 times the pt sizes, LR241), laid by code with its words inside the safe box; it grows to keep 8 pt above and below its words where the caption takes two lines or the text size is larger, which replaces the 11 px of plate above and below given here (LR314). Each `UI54` tile is labelled by code `Layout fixture: values not modelled` (`LR102`).
- How long it stays: Shown once on the player's first meeting with that land's rule for `land_rule_caption_s = 4.5 s` (start value set here, PROPOSAL).
- What it must never cover: Never covers the knight, any ground danger mark, the boss bar, or top HUD widgets.

## Screen 20 (New): Short and fallback-only Level-up hand + Banish carried-item confirm

Sources: `LR24`, `LR28`, `LR36`, `LR38`, `LR60`, `LR76`, `game-plan/GAME-PLAN-exact-rules.md` sections B3, C1, C4, C6, `game-plan/GAME-PLAN-text.md` (`run.card.*`), `game-plan/BALANCE.md` section 11 (`full_build_heal = 0.10`, `full_build_gold = 25`).

What it shows (two companion states of Screen 4 `UI3-1` in kit `UI17-1` with uniform equipped Card Frame borders per `LR8` over true play-view scale dimmed gameplay):

- State A (Short and fallback-only hand, `LR24`): When only 2 legal items remain in the pool, slot 3 fills with `Heal` (`full_build_heal = 10%` of current max health, start value). When only 1 legal item remains, slots 2 and 3 fill with `Heal` and `Gold` (`full_build_gold = 25` gold x land factor, start value; `25` gold in Land 1). When no legal items remain (all carried slots maxed and no new items legal), the screen shows a 2-card centered hand (`Heal` and `Gold`) with all four tool buttons (`Reroll`, `Hold`, `Banish`, `Skip`) visibly dimmed and disabled while keeping their remaining counts unchanged (`game-plan/GAME-PLAN-exact-rules.md` B3, C1). Draw one proof of the 2-card fallback-only hand (`Heal` + `Gold`) with tools dimmed.
- State B (Banish carried-item confirmation, `LR38`): When the player clicks/taps `Banish` and selects a card, a compact dark iron confirm sheet appears over the hand before spending the Banish charge, displaying different warning text depending on whether the item is unowned or already carried (`game-plan/GAME-PLAN-exact-rules.md` C4). After confirming Banish, the banished card is replaced by 1 fresh legal card (or the next fallback card if none exists), and the player still picks from the hand.

Every word on it (`game-plan/GAME-PLAN-text.md` `run.card.*`, `LR76`):

- Fallback cards: badge `Supplies` (`run.card.fallback_badge`), `Heal` (`run.card.fallback_heal_name`, `Restore 10% of your health.` via `run.card.fallback_heal_text`), and `Gold` (`run.card.fallback_gold_name`, `Gain 25 gold.` via `run.card.fallback_gold_text`).
- Banish confirm title (`run.card.banish_title`): `BANISH?`.
- Banish confirm (unowned item, `run.card.banish_new`): `Remove {item} from choices for this run`, with buttons `Banish` (`run.card.banish_confirm`) and `Cancel` (`run.card.cancel`).
- Banish confirm (carried item, `run.card.banish_carried`): `Keep {item}, but it cannot gain more ranks from cards or chests this run` (for example `Keep Greatsword, but it cannot gain more ranks from cards or chests this run`), with buttons `Banish` and `Cancel`.

Controls, Back, timing, and clearance:

- Fallback hand controls: Mouse click, touch tap, keyboard (`1`/`2`, Left/Right + `Enter`/`Space`), or controller D-pad/stick + `A` picks `Heal` or `Gold`; dimmed tools ignore input; the four tool helper lines are always visible, on every device, and a dimmed tool shows its reason in the helper's place, so Reroll shows `No choices to redraw` (`run.card.tool_dim_reroll`) there (rule DR, LR350).
- Banish confirm controls: Mouse click, touch tap, keyboard (`Enter`/`Space` on focused button), or controller `A` confirms `Banish` or `Cancel`; the confirm opens with `Cancel` in focus, cancel left and confirm right (LR354); `Cancel` returns cleanly to the hand with the Banish charge unspent.
- Where Back goes: On the short/fallback hand, Back does nothing (`LR28`). Inside the Banish confirmation box, Back (`Escape`, controller `B`, Android Back; a prompt draws no Back arrow, LR242) activates `Cancel` and returns to the level-up hand without spending Banish (`game-plan/GAME-PLAN-exact-rules.md` I4). Closing the final hand back to live play grants `overlay_safety_s = 0.4 s` (`LR60`).
- How long it stays: Freezes the run indefinitely until the player picks a card (or cancels/confirms Banish and then picks a card).
- What it must never cover: Banish confirm must not hide the top 6+6 build strip's carried status if space allows; live combat is frozen behind the modal.

Layout on all four device shapes:

- Computer (`1920x1080`): 2 centered vertical cards in the fallback proof; Banish confirm centered as a compact iron modal over dimmed cards.
- iPad (`2048x1536`): same 2 centered vertical cards and centered Banish confirm modal.
- Upright phone (`1179x2556`): 2 stacked full-width horizontal card rows (`LR9`) centered vertically; Banish confirm fills 88% width with `Cancel` on the left and `Banish` on the right (LR354); where the two words do not stand whole side by side they are stacked, `Banish` above `Cancel`, and `Cancel` still holds the focus (LR354; the stacked order is a PROPOSAL of Project Planner, Nov 30, 2026).
- Phone held sideways (`2556x1179`): 2 wide horizontal card rows centered below the build strip; compact centered Banish confirm modal.

## Screen 21 (New): Chest Evolve or Fuse choice screen

Sources: `LR13`, `LR25`, `LR28`, `LR36`, `LR76`, `game-plan/GAME-PLAN-exact-rules.md` sections D3, D4, I4, `game-plan/GAME-PLAN-text.md` (`run.chest.choice_*`).

What it shows: Shown inside a chest opening whenever one or more evolutions or fusions are ready (for example, `Knight's Lance` rank 5 + `Gilded Spurs` ready to evolve into `Sunderlance`, and `Knight's Lance` rank 5 + `Iron Bulwark` rank 5 ready to fuse into `Unbroken Charge`, or any single ready evolution/fusion), over true play-view scale dimmed gameplay. Displays a `UI17-1` header banner with crimson wax seal and gold fern leaves, one rich choice card per ready transformation, and a clearly separated `Not now` option below (`LR25`). The choice shows every ready change and `Not now`, with no cap (`game-plan/GAME-PLAN-exact-rules.md` D3). One or two ready changes are shown whole without scrolling at every text size on every shape; a miss there is a layout fault. Three or more are shown whole wherever they fit after the give-ups of LR321 (3); where they do not, the cards scroll along their own run (down where they are stacked, across where they stand side by side), whole cards with one cut card to show there is more, and `Not now` with its helper stays fixed outside the scroll (LR360). Each choice card explicitly states four things required by `LR25` and `game-plan/GAME-PLAN-exact-rules.md` D4: what items it uses (and whether a relic stays whole or a weapon slot frees), what weapon it gives with its plan effect, what it does to the mount (Stage 3 mutation name and look), and what other ready evolution or fusion it closes for this run (if any). Choosing a transformation immediately plays its 4-moment ceremony (`UI14-1` or `UI14-2`) and previews chest gold; only `Collect` commits the change, ranks and gold; choosing `Not now` skips transformations for this chest and opens normal chest rank rolls (and allows `Redraw` if owned).

Every word on it (`game-plan/GAME-PLAN-text.md` `run.chest.*`, `LR76`):

- Header: `CHOOSE ONE CHANGE` (`run.chest.choice_title_multi`) when 2+ are ready, `EVOLUTION READY` (`run.chest.choice_title_evolve`) or `FUSION READY` (`run.chest.choice_title_fuse`) when 1 is ready.
- Sample Card 1 (Evolution): `Sunderlance`, badge `Evolution` (`run.chest.choice_badge_evolve`), `Uses Knight's Lance at rank 5. Gilded Spurs stays.` (`run.chest.choice_uses_evolve`), `The couched thrust pierces a whole line of the screen and ends in a burst of light.` (`card.evolved.evolved_sunderlance.desc`), `Your mount gains Radiant Glory.` (`run.chest.choice_mount_one`). No lockout in this example; when shown beside Unbroken Charge, use `Sunderlance can still be fused at a later chest.` (`run.chest.choice_keeps_fusion`). An evolved parent still qualifies for fusion (D3).
- Sample Card 2 (Fusion; rank-5 Iron Bulwark and no Barding so only two ready choices): `Unbroken Charge`, badge `Fusion` (`run.chest.choice_badge_fuse`), `Uses Knight's Lance and Iron Bulwark. One weapon slot is freed.` (`run.chest.choice_uses_fuse`), `Shielded while you gallop. Each lance hit sends a shockwave.` (`card.fusion.unbroken_charge.desc`), `Your mount gains Radiant Glory and Ironclad.` (`run.chest.choice_mount_two`), `Neither Knight's Lance nor Iron Bulwark can evolve this run.` (`run.chest.choice_closes_both`). Put two distinct cut-outs next to the named stages: Holy halo and wings (MU6-6), Steel crest and mail (MU5-3). The lockout takes at least 14 pt and gets its own space; wrap and give it room rather than shrinking it. In other builds list only the unevolved parents affected (D4, LR25). The fixture for three ready changes is this sample build with Barding carried, which adds a third card and needs no new number (LR360).
- Decline button (`run.chest.not_now`, `run.chest.not_now_helper`): `Not now` (`LR25`, `game-plan/GAME-PLAN-exact-rules.md` D3, STATED) with helper caption `Take ranks instead. The change stays ready for a later chest.`

Controls, Back, timing, and clearance:

- What each control does: Mouse click, touch tap, keyboard (Left/Right/Up/Down + `Enter`/`Space`), or controller D-pad/stick + `A` selects a transformation card (launches `UI14-1` or `UI14-2`) or selects `Not now` (rolls normal chest upgrades). The choice opens with the first card in focus, as the hand does. On this choice only, a press that lands inside `card_input_delay_s` is ignored and starts the delay again, so the choice arms only after 0.35 s without a press (`build check`, LR359).
- Where Back goes: Back (`Escape`, controller `B`, Back arrow, Android Back) does nothing (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4), preventing accidental skips of an evolution or fusion.
- How long it stays: Freezes the run indefinitely until the player chooses one transformation or presses `Not now`.
- What it must never cover: Live combat is frozen behind the modal; `Not now` must sit visually apart from the transformation cards so a quick tap never declines by accident.

Layout on all four device shapes:

- Computer (`1920x1080`): every ready change as a vertical card, side by side (three or more scroll across only where they do not fit, LR360) with `Not now` dark iron button centered below.
- iPad (`2048x1536`): every ready change as a vertical card, side by side (three or more scroll across only where they do not fit, LR360) with `Not now` centered below.
- Upright phone (`1179x2556`): stacked full-width horizontal cards (three or more scroll down only where they do not fit, LR360) with sticky bottom `Not now` button.
- Phone held sideways (`2556x1179`): every ready change as a wide compact card, side by side (three or more scroll across only where they do not fit, LR360) with `Not now` centered below.

## Screen 22 (New): Leave prompt (`LR59`) and Restart confirm

Sources: `LR27`, `LR28`, `LR36`, `LR59`, `LR76`, `game-plan/GAME-PLAN-systems.md` section 11 (`Leave or Restart confirm`), `game-plan/GAME-PLAN-exact-rules.md` sections G6, I4, `game-plan/GAME-PLAN-text.md` (`run.pause.leave_*`, `run.pause.restart_*`), `game-plan/BALANCE.md` (`gold_kept_on_death = 0.75`).

What it shows (two compact `UI17-1` dark iron prompts opened over the Pause panel `UI11-1` with crimson wax seal):

- State A (Leave prompt, `LR59`): Opened whenever the player presses `LEAVE` on Pause. Offers two clear exit paths plus `Cancel`: (1) **Save and leave** (gold primary): persists the saved run checkpoint (locked hands/chests cannot be rerolled on resume) and returns cleanly to Main Menu with `Resume` available on Title and Main Menu. If saving fails, the run **stays frozen** and shows the `Progress cannot be saved` banner (`game-plan/GAME-PLAN-exact-rules.md` G6, `game-plan/SCREENS-menus.md`). (2) **End the run** (muted crimson/iron warning): requires an explicit confirm showing exact kept gold (`floor(collected x 0.75)` via `gold_kept_on_death = 0.75`, no survival or clear bonuses or defeat floor), ends the run, clears the saved run, and returns to Main Menu. (3) **Cancel**: returns to Pause.
- State B (Restart confirm): Opened whenever the player presses `RESTART` on Pause. Shows exact gold kept (`floor(collected x 0.75)` with no survival or clear bonuses or defeat floor), with `Cancel` (gold default) and `Restart` (muted warning). On restart, `Kept {amount} gold from the last run.` (`run.pause.restart_kept`) is a passing notice (rule PN) at the place of the Found banner, as the restarted level opens at `0:00`; where the level also has a Found banner the kept line goes first (LR367).

Every word on it (`game-plan/GAME-PLAN-text.md` `run.pause.*`, `LR76`):

- Leave prompt (`LR59`): title `LEAVE THE RUN?` (`run.pause.leave_title`); Option 1 `Save and leave` (`run.pause.leave_save_btn`) with `Your run is kept. Resume it from the menu.` (`run.pause.leave_save_desc`); Option 2 `End the run` (`run.pause.leave_end_btn`) with `You keep {amount} gold. No survival or clear bonuses.` (`run.pause.leave_end_desc`, e.g. `468` gold in checked sample A `Seed 20015` at `07:42`, `floor(624 x 0.75)`); and `Cancel` (`run.pause.leave_cancel`). Pressing `End the run` opens its own confirmation (`game-plan/GAME-PLAN-exact-rules.md` G6): title `END THE RUN?` (`run.pause.end_title`), the same body (`run.pause.leave_end_desc`), and buttons `End the run` (`run.pause.leave_end_btn`) and `Cancel` (`run.pause.leave_cancel`), with focus on `Cancel` as it opens.
- Restart confirm: title `RESTART THE LEVEL?` (`run.pause.restart_title`); body `You keep {amount} gold. No survival or clear bonuses.` (`run.pause.restart_desc`); buttons `Restart` (`run.pause.restart_btn`) and `Cancel` (`run.pause.leave_cancel`). After restart: `Kept {amount} gold from the last run.` (`run.pause.restart_kept`).

Controls, Back, timing, and clearance:

- What each control does: Mouse click, touch tap, keyboard (Up/Down/Left/Right + `Enter`/`Space`), or controller D-pad + `A` triggers `Save and leave`, `End the run` (opens final confirm before ending the run), `Restart`, or `Cancel`.
- Where Back goes: Back (`Escape`, controller `B`, Android Back; a prompt draws no Back arrow, LR242) triggers `Cancel`: on the Leave prompt and the Restart confirm it returns to Pause, and on the End the run confirm it returns to Leave (LR366; `LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4).
- How long it stays: Freezes the run indefinitely until the player chooses an option or cancels.
- What it must never cover: Combat is frozen behind Pause; keeps Pause visible dimmed behind it so context is clear. The End the run confirm takes the Leave prompt's place over the dimmed Pause, and the Restart confirm stands over the dimmed Pause (LR366).

Layout on all four device shapes:

- Computer (`1920x1080`): compact centered modal (~38% screen width) with stacked option cards (`Save and leave`, `End the run`) and `Cancel` below.
- iPad (`2048x1536`): centered modal (~52% screen width) with touch-sized option buttons.
- Upright phone (`1179x2556`): centered modal (~88% screen width) with stacked full-width buttons and generous vertical gaps.
- Phone held sideways (`2556x1179`): compact centered modal (~56% screen width) with clean button spacing.

## Screen 23 (New): Revive prompt and post-revive safety window

Sources: `LR21`, `LR28`, `LR34`, `LR36`, `LR76`, `game-plan/GAME-PLAN-systems.md` section 11 (`Revive prompt`), `game-plan/GAME-PLAN-exact-rules.md` sections G1, G2, I4, `game-plan/GAME-PLAN-text.md` (`run.revive.*`), `game-plan/BALANCE.md` section 11 (`single_revive = 15,000`, `revive_health = 0.50`, `revive_safety_s = 2.0`, `revive_boss_rest_s = 2.0`), `game-plan/BALANCE-feel.md`.

What it shows (two linked moments over true play-view scale combat when the knight hits 0 health while holding an unused Revive charge, 1 per run once `single_revive` is bought for `15,000` gold, start value):

- Moment 1 (Revive prompt): The battlefield freezes on the lethal frame under a crimson-dark vignette at the screen's edges only: nothing is tinted within 4 L of the rider's ground pivot and, at its strongest, at the edge, the ground still shows (LR369; its strength is a `build check`); a `UI17-1` dark iron modal topped by the crimson wax seal offers the revive choice and shows the remaining revive charge and returned health (`50% health`, `revive_health = 0.50` start value).
- Moment 2 (Post-revive `2.0 s` safety window, `LR34`): Upon pressing `Rise again`, the modal closes and combat resumes at true play-view scale once any pending cards or touched chests are resolved with the knight at `50%` max health (`75 / 150` on a 150 HP knight) glowing with a clear golden safety aura for `2.0 s` (`revive_safety_s = 2.0`, start value). Enemy shots and danger marks vanish instantly, lingering ground pools remain visible but cannot hurt the knight during the `2.0 s` window, nearby regular enemies are pushed back to clear riding room (`game-plan/BALANCE-feel.md`), any active boss or lord rests for `2.0 s` (`revive_boss_rest_s = 2.0`, STATED in `LR34`) before restarting its current phase loop from the first attack (an escaping Runner instead resumes leaving without attacking), and existing boss helpers stay on the field (`game-plan/GAME-PLAN-exact-rules.md` G2).

Every word on it (`game-plan/GAME-PLAN-text.md` `run.revive.*`, `LR76`):

- Heading (`run.revive.title`): `FALLEN`.
- Subline (`run.revive.subline`): `Rise with 50% health. Revives left this run: 1` (`revive_health = 0.50`, `revive_charges` remaining).
- Buttons (`run.revive.rise`, `run.revive.fall`): `Rise again` (primary gold, STATED in `game-plan/GAME-PLAN-exact-rules.md` G1) and `Fall` (dark iron, STATED in G1).

Controls, Back, timing, and clearance:

- What each control does: Mouse click, touch tap, keyboard (`Left`/`Right` + `Enter`/`Space`), or controller D-pad + `A` picks `Rise again` (spends the run's Revive charge and triggers the `2.0 s` safety window) or `Fall` (ends the run and opens Defeat `UI11-4` after the death moment). No auto-confirm.
- Where Back goes: Back (`Escape`, controller `B`, Back arrow, Android Back) does nothing (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4), so a frantic button press at death never throws away a revive.
- How long it stays: Prompt stays indefinitely until `Rise again` or `Fall` is chosen; post-revive safety glow lasts exactly `2.0 s` (`revive_safety_s = 2.0`, start value).
- What it must never cover: During Moment 1 the fight is frozen; during Moment 2 the golden safety ring/aura wraps the mount itself without adding any extra HUD clutter or blocking enemy danger marks.
- Round 6 frozen-field proof: use a compact iron prompt in a clear area to the side of the fallen rider on wide screens and below the rider on upright phone, above the bottom safe area. Keep the last live frame at its original positions, with no full-screen fog (the edge vignette of LR369 is not a fog; the panel stands where `LR153` puts it, with its own local dim); verify the prompt does not intersect the rider or its nearest existing tell. On a crowded frame choose a clear area for the panel; don't move gameplay to make room. The gold post-Revive safety treatment stays.

Layout on all four device shapes:

- Computer (`1920x1080`): compact side modal with `Rise again` (left/gold) and `Fall` (right/iron) side by side.
- iPad (`2048x1536`): side modal with large touch targets side by side.
- Upright phone (`1179x2556`): lower modal with stacked full-width buttons (`Rise again` above `Fall`, with disjoint hit areas).
- Phone held sideways (`2556x1179`): compact side modal with buttons side by side.

## Screen 24 (New): Controller lost interruption

Sources: `LR28`, `LR36`, `LR76`, `game-plan/GAME-PLAN-systems.md` section 11 (`Controller lost`), `game-plan/GAME-PLAN-exact-rules.md` sections I4, I5, `game-plan/GAME-PLAN-text.md` (`run.ctrl.*`).

What it shows: A crisp, lightweight `UI17-1` dark iron interruption modal over true play-view scale paused combat that pauses the game immediately whenever the active gamepad disconnects during a run (live combat, boss warning, or an in-run modal). Shows a controller-disconnected icon, clear recovery instructions, and a single `RESUME` button. Reconnecting the controller alone does not resume play (`game-plan/GAME-PLAN-exact-rules.md` I5); the player must press any fresh input (controller button, keyboard key, mouse click, or touch tap on `RESUME`) so play never resumes behind their back.

Every word on it (`game-plan/GAME-PLAN-text.md` `run.ctrl.*`, `LR76`):

- Heading (`run.ctrl.lost_title`): `CONTROLLER LOST`.
- Body text (`run.ctrl.lost_body`): `Connect it again, or carry on with keys, mouse or touch. The run waits until you press a button.`
- Button (`run.ctrl.lost_resume`): `RESUME` (primary gold).

Controls, Back, timing, and clearance:

- Controller (once reconnected): any fresh button press (including `A` or `Start`) clears the interruption and returns to the exact paused state without leaking that button press into combat or an open card/chest screen (`game-plan/GAME-PLAN-exact-rules.md` I5).
- Keyboard: any fresh key press (`Enter`, `Space`, `Escape`) clears the interruption cleanly without leaking.
- Mouse: any fresh click, on `RESUME` or anywhere else, clears the interruption cleanly without firing a card pick or movement press (LR370).
- Touch: any fresh tap, on `RESUME` or anywhere else, clears the interruption cleanly without starting a steering hold (LR370).
- Where Back goes: Back (`Escape`, controller `B`, Back arrow, Android Back) clears the interruption cleanly and returns to the underlying screen without leaking a second Back action into Pause or menus (`game-plan/GAME-PLAN-exact-rules.md` I4, I5).
- How long it stays: Freezes the run indefinitely until cleared by a fresh input after reconnect or via mouse/keyboard/touch.
- What it must never cover: Combat and all clocks are frozen while shown; leave the top HUD, rider, and nearest ground tell readable.
- Round 6 frozen-field proof: put the same compact iron prompt to the side of the rider on wide screens or below the rider above the bottom safe area on upright phone. Show the rider and nearest ground tell in place against the last paused frame; do not mask them with the panel or a full-screen veil. Over a hand, a chest or Pause it is the same prompt in the same place as over live play (`LR153`): what is under it keeps its choices, its focus and its layout and is drawn dimmed as a whole, as any screen under a prompt; over live play the dim stays local (LR370). CONTROLLER LOST has no vignette (LR369). Confirm separately that disconnect over a reward screen retains the same queued choice and focus after a fresh consumed press (I5).

Layout on all four device shapes:

- Computer (`1920x1080`): compact side modal on the paused frame.
- iPad (`2048x1536`): side modal with large touch-safe `RESUME` button.
- Upright phone (`1179x2556`, when a Bluetooth controller disconnects): lower modal with full-width `RESUME` button.
- Phone held sideways (`2556x1179`): compact side modal with centered `RESUME` button inside the panel.

## Screen 25 (New): Size check (true play-view scale across all four shapes)

Sources: `LEAD-NOTES-ROUND2.md` item 5, `LR70`, `game-plan/BALANCE-feel.md` sections 1 and 4 (agreed with the feel numbers writer).

What it shows: A clean side-by-side scale verification sheet painted on sunlit Borderland Keep grass (no HUD clutter other than a subtle top-left scale ruler and figure labels) placing six core silhouettes next to each other at **exact true play-view pixels per `L`** (`view_area_L2 = 324.0 L^2`) on all four canonical device pixel sizes. Purpose: verify before bulk redraws that every figure, weapon tell, and enemy silhouette reads crisply at true play-view size (replacing the drawn HUD close-up view widths of `8.80 / 7.70 / 4.83 L` against the plan's `24.00 / 20.78 / 12.23 L`, where the knight took `2.73x / 2.70x / 2.53x` more of the screen width on `UI2-1`, `UI18-1`, and `UI18-2`).

Exact drawn figure lengths in `L` and pixels across the four canonical shapes (`game-plan/BALANCE-feel.md` sections 1 and 4, MEASURED):

| Figure | Drawn length (`L`) | Computer `1920x1080` (`80.0 px/L`) | iPad `2048x1536` (`98.5 px/L`) | Upright phone `1179x2556` (`96.4 px/L`) | Sideways phone `2556x1179` (`96.4 px/L`) | Visual check notes |
| --- | --- | --- | --- | --- | --- | --- |
| Knight + Destrier | `1.00 L` horse core body (`1.71 x 0.95 L` full sprite) | `80 px` body (`137 x 76 px` full) | `99 px` body (`169 x 93 px` full) | `96 px` body (`165 x 91 px` full) | `96 px` body (`165 x 91 px` full) | Under-mount thin HP bar + `War Barding` / `Wings of Light` silhouette readable |
| Fodder (Boar Raider) | `0.55 L` | `44 px` | `54 px` | `53 px` | `53 px` | Smallest enemy; attack wind-up stays above readable floor (`>= 17.7 pt` on phone) |
| Heavy (Ogre-Knight) | `1.05 L` | `84 px` | `103 px` | `101 px` | `101 px` | Clearly heavier and wider than Fodder and horse core |
| Elite (Ironclad Captain) | `1.35 L` | `108 px` | `133 px` | `130 px` | `130 px` | Steady thin gold rim + dark outer outline (`LR70`, never pulsing, readable against red danger marks) |
| Boss (Siege-Breaker Ogre) | `1.85 L` | `148 px` | `182 px` | `178 px` | `178 px` | `1.60 L` torso width; unmistakable centerpiece in a `6 L` ring |
| Lord (Castellan Vane) | `2.20 L` | `176 px` (`141 px` at `1.25x` ring zoom) | `217 px` (`179 px` at `1.21x` ring zoom) | `212 px` (`1.00x`) | `212 px` (`170 px` at `1.25x` ring zoom) | Dominant silhouette inside `8 L` stake-and-banner ring |

Layout and verification notes:

- Show a `1.0 L` ground scale bar directly beneath the Knight's horse body on each of the four device canvases (`80 / 99 / 96 / 96 px` wide).
- Include one active red danger mark (`0.60 L` Landing circle on its card, painted grown outward by `mark_paint_outset_L`, 0.47 L, on every side; what the player sees is tested on that painted footprint, LR333 (3) and (8)) and one `0.22 L` enemy bolt disk beside the Fodder and Knight so mark visibility at true scale is proven simultaneously.
- No modal buttons or interactive controls (pure art-scale reference sheet).

- Round 6 notes on `UI49` (`LR146`): the `0.60 L` Landing circle is a diameter; the enemy bolt is a disk `0.22 L` across (`ENEMIES-behaviours.md`, Single Bolt), not `0.18 L`; the knight's `1.71 x 0.95 L` is the body without lance tip and cloak; the lord's `2.20 L` is head to feet, halberd above.

## Screen 26 (New): View choice (three play-view sizes for Brandon)

Sources: `LEAD-NOTES-ROUND2.md` item 5, `game-plan/BALANCE-feel.md` (agreed with the feel numbers writer), `game-plan/BALANCE.md` section 6.

What it shows: One identical live Borderland Keep wave combat scene at **minute `07:42` of Land 1 level 1** (about **105 mixed enemies** on screen per `game-plan/BALANCE.md` section 6: `55%` Fodder, `25%` Light, `14%` Medium, `6%` Heavy, plus 1 active gold-rimmed Elite per `LR70`, active red danger marks, dropped cyan XP gems and gold coins, and the unified kit `UI17-1` HUD with `LR57` single top-left wax seal), rendered at **three equal-area view sizes** on **Computer (`1920 x 1080 px`)** and **Upright phone (`1179 x 2556 px @3x`)** so Brandon can pick his preferred gameplay zoom directly. The pick is made: Option B, `324 L^2` (LR339); the sheet stands as the record of what he chose from.

Exact three view sizes agreed with the feel numbers writer (`game-plan/BALANCE-feel.md`, MEASURED via `game-plan/model/check_feel.py`):

| Option | `view_area_L2` | Computer `1920x1080` (`L` span, `px/L`, full knight) | Upright phone `1179x2556` (`L` span, `px/L`, full knight) | Gameplay trade-off shown to Brandon |
| --- | --- | --- | --- | --- |
| Option A (Close / Hero-forward) | `225 L^2` | `20.00 x 11.25 L`, `96.0 px/L`, knight `164 x 91 px` | `10.19 x 22.09 L`, `115.7 px/L` (`38.6 pt/L`), knight `198 x 110 px` | `+20%` larger painted figures than Option B; sprint warning tightens 17% (`1.16 s` upright); `6 L` boss floor no longer fits upright phone at `1.00x`; crowd caps drop to ~`105 / 155 / 210` to avoid crowding. |
| Option B (Recommended / Balanced, plan baseline) | `324 L^2` | `24.00 x 13.50 L`, `80.0 px/L`, knight `137 x 76 px` | `12.23 x 26.50 L`, `96.4 px/L` (`32.1 pt/L`), knight `165 x 91 px` | Caps `150 / 220 / 300` sit cleanly at `0.46 / 0.68 / 0.93` per `L^2`; `6 L` boss floor fits upright phone at `1.00x`; sprint warning `1.39 s` upright; `10 L` Rune Stones box fits shortest side (`12.23 L`). |
| Option C (Wide / Tactical) | `400 L^2` | `26.67 x 15.00 L`, `72.0 px/L`, knight `123 x 68 px` | `13.58 x 29.45 L`, `86.8 px/L` (`28.9 pt/L`), knight `149 x 82 px` | `-10%` smaller figures, `+23%` visible ground; full `12.8 L` outer `6 L` boss ring fits computer, iPad, and upright phone at `1.00x` with zero zoom-out; sprint warning grows `+11%` (`1.54 s` upright); smallest Fodder wind-up `47.7 px` (`15.9 pt`) on upright phone. |

Presentation rules for the View choice sheets:

- Keep the exact same knight position, camera center, HUD bar sizes (in physical device pixels/points, NOT scaled with world zoom), lighting, and enemy seed across Options A, B, and C so the ONLY variable Brandon judges is gameplay zoom vs crowd readability.
- Label each frame cleanly in the top dark reference strip (`Option A: Close 225 L^2`, `Option B: Balanced 324 L^2 (Recommended)`, `Option C: Wide 400 L^2`) with its `px/L` and visible world span in `L`.

---

- Round 6 notes on `UI50` (`LR146`): the `55 / 25 / 14 / 6%` crowd of `UI50` is a density sample for judging the view size, drawn with the land's whole roster; it is not the level 1 wave. What appears at level 1 is what `game-plan/ENEMIES-rosters.md` says. The picture stands (Project Planner's ruling, Round 6; `LR148`). The build shown (Greatsword 3, Knight's Lance 5 READY, Gilded Spurs 2, Whetstone 1, Level 21, 624 gold, 2,504 kills) is illustrative. Ground marks are drawn flat at card sizes in `UI50` as it stands (no foreshortening; top-down view); LR333 (3) paints every floor mark that can hurt the rider as the card's shape grown outward by `mark_paint_outset_L` (0.47 L) on every side. XP gem and coin pile are 0.24 L tall and 0.30 L wide on screen.

## Summary verdict table (all 14 pictures)

| # | Picture | File | Verdict | Key reason |
| --- | --- | --- | --- | --- |
| 1 | Computer HUD | `Rouge lite Game - Round 3 UI2-1 - 1672x1054.jpg` | Draw again | Paint at true play-view scale (`1920x1080`, `80.0 px/L` waves / `64.0 px/L` in `8 L` lord ring, `game-plan/BALANCE-feel.md`); kit `UI17-1` with single top-left wax seal on `Level 36` and NO second seal on boss plate (`LR57`); impossible `07:42` + Castellan Vane pairing (park `15:00` + two phase notches + `Phase 1 of 3`, `LR41`); Whetstone in weapon row (`LR10`); missing kill count beside gold (`LR35`, no field clear kills per `LR33`), under-mount HP bar, rank pips, `READY` mark, off-screen pointer (`LR83` split), mount mutations, `BALANCE.md` checked sample C (`Seed 20069`), live text (`game-plan/GAME-PLAN-text.md`), and `8 L` arena wall with dropped gems left on grass (`LR62`) |
| 2 | iPad HUD | `references/drafts/round-4/Rouge lite Game - Round 4 UI18-1 - 1448x1178.jpg` | Draw again | Paint at true play-view scale (`2048x1536`, `98.5 px/L` waves / `81.4 px/L` in `8 L` lord ring, `game-plan/BALANCE-feel.md`); keep `UI18-1` top-left crimson seal on `Level 36` with NO seal on boss plate (`LR57`); impossible `07:42` + Castellan Vane pairing (park `15:00` + 2 phase notches + `Phase 1 of 3`, `LR41`); Whetstone in weapon row (`LR10`); missing kill count beside gold (`LR35`), under-mount HP bar, rank pips, `READY` mark, off-screen pointer (`LR83` split), mount mutations, `8 L` arena wall with gems left on grass (`LR62`), and `BALANCE.md` checked sample C (`Seed 20069`) |
| 3 | Upright phone HUD | `references/drafts/round-4/Rouge lite Game - Round 4 UI18-2 - 941x1764.jpg` | Draw again | Paint at true play-view scale (`1179x2556`, `96.4 px/L` always `1.00x`, `game-plan/BALANCE-feel.md`); apply `LR11` + `LR35` + `LR57`: move crimson wax seal to top-left `Level 36` badge and remove second seal from boss plate (`LR57`), keep full-length HP bar and centered parked `15:00` Timer, put kill count under Gold right-aligned, center `Castellan Vane` below kill pill, stretch boss bar full right-of-slots flush with slot bottom; add 2 phase notches; remove duplicate Whetstone; match knight's weapon and mount mutations; add pips, `READY` mark, under-mount HP bar, off-screen pointer (`LR83` split), and top/bottom wall arcs with gems left on grass (`LR62`) |
| 4 | Level-up cards | `Rouge lite Game - Round 3 UI3-1 - 1672x1054.jpg` | Draw again | True play-view scale dimmed wave crowd (`1920x1080`, `80.0 px/L`); kit `UI17-1`; cut 4 cards to 3 (`LR9`); uniform Card Frame style with labelled badges (`Weapon` or `Relic`, `New`, `Evolve Ready`, `Mutation`, `Found`) (`LR8`, `LR23`); expand build bar to 6+6; add `Hold`, exact tool captions (`game-plan/GAME-PLAN-text.md`) + live Skip XP (`skip_xp_share = 10%`), Banish carried confirm (`LR38`), rank changes, element/mount-change lines, `1 of 3` counter, partner icons, `game-plan/GAME-PLAN-text.md` stat-tag lines backed by `BALANCE-weapons.md`/`BALANCE-build.md` owner names (`LR81`), `overlay_safety_s = 0.4 s` on final close (`LR60`), and Back does nothing (`LR28`) |
| 5 | Chest opening (5 moments) | `references/drafts/round-4/Rouge lite Game - Round 4 UI13-1 - 6965x930.jpg` | Draw again (light polish) | True play-view scale dimmed background; preserve lighting and verified `+150` gold (`chest_gold = 150`, caught Runner 3 or 5 items per `LR66`); add rank changes and exact `game-plan/GAME-PLAN-text.md` stat tags in Moment 5, the `LR144` `Skip` cue in Moments 1 to 4, uniform tile frames (`LR8`), live text (`game-plan/GAME-PLAN-text.md`), `overlay_safety_s = 0.4 s` on Collect (`LR60`), and required Moment 5 variant with `Redraw (1)` dimming to `(0)` when owned and hidden when unowned (`LR21` revised) |
| 6 | Chest peak (1 item) | `references/drafts/round-4/Rouge lite Game - Round 4 UI13-2 - 1672x1033.jpg` | Draw again (small polish) | True play-view scale dimmed background; preserve look and verified `+60` gold (`chest_gold = 60` start value); add rank change (`Rank 3 to 4`) and exact `game-plan/GAME-PLAN-text.md` Greatsword stat tags (`card.weapon.greatsword.rank4`), the `LR144` `Skip` cue, and match banner trim to `UI13-1` |
| 7 | Chest peak (3 items) | `references/drafts/round-4/Rouge lite Game - Round 4 UI13-3 - 1672x1033.jpg` | Draw again (small polish) | True play-view scale dimmed background; preserve look and verified `+150` gold (`chest_gold = 150` start value); add item names and rank changes, unify lock plate to keyhole and tile frames (`LR8`), and add the `LR144` `Skip` cue |
| 8 | Chest peak (5 items) | `references/drafts/round-4/Rouge lite Game - Round 4 UI13-4 - 1672x1033.jpg` | Draw again (small polish) | True play-view scale dimmed background; preserve look and verified `+250` gold (`chest_gold = 250` start value); add compact item names and rank changes, unify tile frames (`LR8`), and add the `LR144` `Skip` cue |
| 9 | Evolution (4 moments) | `references/drafts/round-4/Rouge lite Game - Round 4 UI14-1 - 5571x930.jpg` | Draw again (targeted) | Preserve Sunderlance reveal; Moment 2 must keep `Gilded Spurs` whole (`LR13`); replace `Damage +100%` with exact `game-plan/GAME-PLAN-text.md` Sunderlance text (`card.evolved.evolved_sunderlance.desc`) + `Uses Knight's Lance at rank 5. Gilded Spurs stays.` + `Radiant Glory`; add `Skip` cue; Back does nothing (`LR28`) |
| 10 | Fusion (4 moments) | `references/drafts/round-4/Rouge lite Game - Round 4 UI14-2 - 5572x930.jpg` | Draw again (small fix) | Restore vanished crimson wax seal on Moment 4 `Comet Flail`; replace `Fire damage +100%` with exact `game-plan/GAME-PLAN-text.md` Comet Flail text (`card.fusion.comet_flail.desc`) + `One weapon slot freed` (`run.fuse.slot_freed`) and empty freed slot (`LR13`); add `Skip` cue; Back does nothing (`LR28`) |
| 11 | Evolved moving frame | `references/drafts/round-4/Rouge lite Game - Round 4 UI14-3 - 4172x930.jpg` | Keep as it is | Clean 3-frame border spark loop; swap `Damage +100%` text line only to match `UI14-1` (`card.evolved.evolved_sunderlance.desc`) |
| 12 | Pause | `references/drafts/round-4/Rouge lite Game - Round 4 UI11-1 - 1672x1033.jpg` | Draw again | True play-view scale minute `07:42` crowd (~105 enemies) dimmed behind modal; rename `QUIT RUN` to `LEAVE`; add time, gold so far, hits taken, `BUILD` + `STATS` tabs with 6+6 ranks, live damage per weapon, evolution partners, `RESTART`, four-button bar routing `LEAVE` to the new `Save and leave` / `End the run` prompt (`LR59`), Back-to-resume (`LR28`), and live text (`game-plan/GAME-PLAN-text.md`) |
| 13 | Victory | `references/drafts/round-4/Rouge lite Game - Round 4 UI11-2 - 1672x1033.jpg` | Draw again | True play-view scale settled battlefield; remove `SEALS 2/3` (`LR12`); fix impossible `TIME 9:12` to `16:59` (`15:00` parked, sample C `Seed 20069`) or `10:00` (sample A `Seed 20015`); use `BALANCE.md` section 10 checked samples (`7,989` kills / `Level 38` / `1,935` gold in sample C, or `3,846` kills / `Level 27` / `1,250` gold in sample A); itemized gold (`Collected`, `Unopened chests` if any, `Survival bonus, 3 quarters`, `Clear bonus`, `First clear bonus`, `Total gold`, `Already in your purse`), `Damage by weapon`, unlocks (`Mount won: Giant Boar`, `Blackwood Weald is open.`) + `Weapon revealed: {weapon}` (`LR23`), and 4 buttons (`NEXT LEVEL`, `UPGRADES`, `RETRY`, `MAIN MENU`, with `CONTINUE` in place of `NEXT LEVEL` on a lord's level (LR374), opening `Mount won` on lord clear or `Gryphon` -> ending & credits on Dawn Archon per `LR26` revised) |
| 14 | Defeat | `references/drafts/round-4/Rouge lite Game - Round 4 UI11-4 - 1672x1033.jpg` | Draw again | **Keep `UI11-4` background as Brandon picked it (`LR75`)**; separate `Gold kept` and `Gold lost` lines (`LR22`, `gold_kept_on_death = 75%` start value) plus `Survival bonus, # quarters`, `Base pay` (`10` start value), `Total gold`, `Already in your purse`, `BALANCE.md` checked sample B (`Seed 21329`) / sample D (`Seed 20072`) kills & level, `Damage by weapon`, `UPGRADES` button with first-defeat buy hint (`Your gold can buy MIGHT.`, `LR58`), and companion defeat-inside-ring state (`LR68`) showing boss/lord name + remaining-health bar as it stood (`62%` left with phase notches for `Castellan Vane, Phase 2 of 3`) |

---

## Device-shape coverage (`LR18`)

Per `LR18` and `game-plan/BALANCE-feel.md`, every run screen is planned at true play-view scale for four canonical device pixel sizes: **Computer (`1920x1080`, `80.0 px/L`)**, **iPad (`2048x1536`, `98.5 px/L`)**, **Upright phone (`1179x2556`, `96.4 px/L`)**, and **Sideways phone (`2556x1179`, `96.4 px/L`)**. Out-of-run screens (`Mount won`, `Resume run`, `Campaign ending and credits`, etc.) are owned by `game-plan/SCREENS-menus.md` and omitted here.

| Run screen or state | Computer (`1920x1080`) | iPad (`2048x1536`) | Upright phone (`1179x2556`) | Sideways phone (`2556x1179`) |
| --- | --- | --- | --- | --- |
| Run HUD & Lord boss bar (true scale, single top-left wax seal `LR57`, parked `15:00`, 2 phase notches, `LR35`, `LR62`) | Drawn (`UI2-1`), redraw (true scale, kills beside Gold) | Drawn (`UI18-1`), redraw (true scale, kills beside Gold) | Drawn (`UI18-2`), redraw (true scale, kills under Gold right-aligned, no boss seal, full right-of-slots bar) | Still to draw (true scale, compact landscape, kills beside Gold, lower 40% clear) |
| Run HUD, land rules LA2 to LA8 (Screen 19, `LR42`, `LR46`, `LR55`) | Still to draw (true scale + ground marks + centered ribbon) | Still to draw (true scale + ground marks + centered ribbon) | Still to draw (true scale + ground marks + ribbon below slots) | Still to draw (true scale + ground marks + compact centered ribbon) |
| First-run teaching captions (Screen 15, `teach_ride_caption_s = 5.0 s`) | Still to draw (true scale + slim centered ribbon) | Still to draw (true scale + slim centered ribbon) | Still to draw (true scale + ribbon below slots, above knight) | Still to draw (true scale + slim centered ribbon below timer) |
| Found-weapon banner (Screen 16, `LR23`, `found_weapon_banner_s = 4.0 s`) | Still to draw (true scale + slim banner below clock) | Still to draw (true scale + slim banner below clock) | Still to draw (true scale + wrapped banner below slots) | Still to draw (true scale + slim banner below clock) |
| Boss warning (Screen 17, `LR29`, `LR33`, `LR62`, `LR83`) | Still to draw (true scale + banner below clock + always-on entry marker + moving ring) | Still to draw (true scale + banner below clock + always-on entry marker + moving ring) | Still to draw (true scale + banner right of slots, marker below boss bar) | Still to draw (true scale + compact banner below clock + always-on entry marker) |
| Boss bar variants: Dread, Giant, Runner `30 s` paused when untargetable / `Escaping` (`LR32`, `LR63`, `LR83`), Twin divider (Screen 18) | Still to draw (centered below clock, no seal per `LR57`) | Still to draw (centered below clock, no seal per `LR57`) | Still to draw (right of slots; Runner bar directly below boss bar) | Still to draw (compact centered below clock, no seal per `LR57`) |
| Live lord overlays (`UI51`: Phase break and Level clear, Screen 18, `LR92`) | Live behavior mirrors underbar caption (no extra `UI51` tile requested) | Still to draw (`UI51`, 2-moment strip centered under lord bar) | Still to draw (`UI51`, 2-moment strip in right-of-slots column under lord bar) | Still to draw (`UI51`, 2-moment strip centered under lord bar) |
| Level-up cards (`UI3-1`, `LR9`), plus short/fallback hand (`LR24`) and Banish carried confirm (`LR38`, Screen 20) | Drawn (`UI3-1`), redraw (true scale behind modal, 3 vertical columns + fallback & Banish proofs) | Still to draw (3 vertical columns) | Still to draw (3 stacked horizontal rows, `LR9`; 2 stacked rows on fallback) | Still to draw (3 wide horizontal rows; 2 wide rows on fallback) |
| Chest opening 5 moments & 1/3/5 peaks (`UI13-1` to `UI13-4`, `Redraw (1)`/`(0)` per `LR21`, `LR66`) | Drawn (`UI13-1` to `UI13-4`), polish + Redraw variant | Still to draw (centered chest + 1/3/5 horizontal arc + side gold plate) | Still to draw (stacked vertical 1/3/5 card rows above chest + sticky bottom `Collect` / `Redraw`) | Still to draw (compact chest left/bottom + 1/3/5 horizontal row + side buttons) |
| Chest Evolve or Fuse choice (Screen 21, `LR25`) | Still to draw (2 to 3 vertical cards + `Not now` below) | Still to draw (2 to 3 vertical cards + `Not now` below) | Still to draw (stacked full-width cards + sticky `Not now`) | Still to draw (2 to 3 compact side-by-side cards + `Not now`) |
| Evolution & Fusion (`UI14-1`, `UI14-2`, `LR13`) | Drawn (`UI14-1`, `UI14-2`), targeted fix | Still to draw (centered vortex & resting card + bottom `Continue`) | Still to draw (stacked source cards pulling to center + tall resting card + bottom `Continue`) | Still to draw (wide split source cards + centered resting card + right/bottom `Continue`) |
| Evolved moving frame (`UI14-3`) | Drawn (`UI14-3`), keep as it is (text line sync only) | Covered by `UI14-3` border spark loop | Covered by `UI14-3` border spark loop | Covered by `UI14-3` border spark loop |
| Pause (`UI11-1`, `LR27`, `LR59`) | Drawn (`UI11-1`), redraw (true scale `07:42` crowd behind 2-area tabbed panel) | Still to draw (2-area tabbed panel) | Still to draw (single-column scroll + sticky 4-button bar) | Still to draw (compact 2-area tabbed panel) |
| Leave prompt (`Save and leave` / `End the run`, `LR59`) and Restart confirm (Screen 22) | Still to draw (compact centered modal) | Still to draw (centered modal) | Still to draw (88% width modal, stacked buttons) | Still to draw (compact centered modal) |
| Revive prompt & `2.0 s` safety window (Screen 23, `LR34`) | Still to draw (true scale + centered modal + golden safety aura) | Still to draw (true scale + centered modal + golden safety aura) | Still to draw (true scale + 88% width stacked modal + golden safety aura) | Still to draw (true scale + compact centered modal + golden safety aura) |
| Victory (`UI11-2`, `LR12`, `LR26`) | Drawn (`UI11-2`), redraw (true scale settled field, 2-column) | Still to draw (2-column) | Still to draw (stacked single column + 2x2 button grid) | Still to draw (compact 2-column + 4-button row) |
| Defeat (`UI11-4`, `LR22`, `LR58`, `LR68`, `LR75` keep background) | Drawn (`UI11-4`), redraw + defeat-inside-ring proof (2-column) | Still to draw (2-column) | Still to draw (stacked single column + stacked/row buttons) | Still to draw (compact 2-column + 3-button row) |
| Controller lost (Screen 24) | Still to draw (compact centered modal) | Still to draw (centered modal) | Still to draw (86% width modal for paired gamepad) | Still to draw (compact centered modal) |
| Size check (Screen 25, true play-view line-up of 6 silhouettes) | Still to draw (`1920x1080`, `80.0 px/L`) | Still to draw (`2048x1536`, `98.5 px/L`) | Still to draw (`1179x2556`, `96.4 px/L`) | Still to draw (`2556x1179`, `96.4 px/L`) |
| View choice (Screen 26, `225 / 324 / 400 L^2` at minute `07:42`) | Still to draw (`1920x1080`, 3 zoom frames) | Covered by Computer + Upright phone choice | Still to draw (`1179x2556`, 3 zoom frames) | Covered by Computer + Upright phone choice |
| Controller focus ring across run modals | Still to draw | Still to draw | N/A (touch default; shown if paired) | Still to draw |

---

## Painter redraw briefs (ready to paste)

Use kit `UI17-1` across every screen below: dark hammered iron frames, warm gold trim, crimson eight-point-star wax seal with gold fern leaves (placed on the top-left level badge on every HUD shape, with NO second seal on the boss plate per `LR57`), crisp gold serif headers, and clean white serif numerals. Keep the painterly sunlit Borderland Keep look and avoid dark muddiness. Every player-facing word comes from `game-plan/GAME-PLAN-text.md` (`LR76`) and must be rendered live as translatable text with padding, never painted into button or frame art (`LR36`). Every gameplay canvas must be painted at its canonical device pixel size (`1920x1080`, `2048x1536`, `1179x2556`, `2556x1179`) using true play-view `px/L` from `game-plan/BALANCE-feel.md` (`80.0 / 98.5 / 96.4 / 96.4 px/L` at `324.0 L^2`, or `64.0 / 81.4 / 96.4 / 77.2 px/L` inside an `8 L` lord ring) and crowd density from `game-plan/BALANCE.md` section 6 for the minute shown.

### Redraw brief A: Run HUDs (`UI2-1` computer, `UI18-1` iPad, `UI18-2` upright phone, plus new sideways phone HUD and Lands 2 to 8 land rules)

1. Paint every HUD at true play-view scale for its canonical device pixel size (`game-plan/BALANCE-feel.md`): computer `1920 x 1080 px` (`64.0 px/L` in Castellan Vane's `8 L` ring, `80.0 px/L` in waves), iPad `2048 x 1536 px` (`81.4 px/L` in ring, `98.5 px/L` in waves), upright phone `1179 x 2556 px` (`96.4 px/L` always `1.00x`), and sideways phone `2556 x 1179 px` (`77.2 px/L` in ring, `96.4 px/L` in waves).
2. Unify all four HUD shapes on kit `UI17-1` with identical widget shapes (`LR10`, `LR35`, `LR57`): full-width bright cyan-blue experience bar across the top edge, **top-left `Level 36` badge wearing the crimson wax seal on every shape (as on `UI18-1`) with NO second seal on the boss plate (`LR57`)**, joined to the full-length red numeric health bar (`112 / 120`, from `game-plan/BALANCE.md` section 10 checked sample C `Seed 20069`), two 6-slot rows below it, top-center parked `15:00` clock (for Borderland Keep level 10 Lord `Castellan Vane`), gold counter (`1,118` collected at `15:00` in checked sample C), kill count (`7,989` in checked sample C, excluding boss-warning field clear per `LR33`), and square `||` pause button in the top-right corner. Place the kill count **beside** Gold on computer, iPad, and sideways phone, and **under Gold, right aligned** on the upright phone (`LR35`).
3. Add Castellan Vane's lord-bar markers on all four HUDs (`LR41`, `game-plan/ENEMIES-lords.md` section 1): one continuous red bar (no refills) with two crisp vertical phase notches at `2/3` and `1/3` health remaining, plus a small `Phase 1 of 3` badge (`game-plan/GAME-PLAN-text.md` `run.boss.phase`). No second crimson seal above the boss nameplate (`LR57`).
4. Use this illustrative build, separate from the checked counters, for the equipped slots on all four HUDs (`LR10`): top row (6 weapon slots) holds Greatsword (3 gold rank pips), Knight's Lance (5 gold rank pips, glowing gold rim, and the `READY` mark (the word on computer and iPad; on both phones a gold double frame plus a corner star, no word, `LR142`) because Gilded Spurs is carried), and 4 empty slots. Bottom row (6 relic slots) holds Gilded Spurs (2 gold rank pips), Whetstone (1 gold rank pip), and 4 empty slots. Never place a relic in the weapon row, and remove the duplicate Whetstone on the upright phone HUD.
5. Add a thin, crisp red health bar directly beneath the mounted knight's horse on all four HUDs (toggleable off in `game-plan/GAME-PLAN-settings.md`, `LR10`), and add one clean edge arrow with a small chest icon on the right border showing an off-screen chest indicator (kept below the boss bar on the upright phone so it never collides with Pause or the expanded boss bar). Per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-settings.md` hides only chest and elite arrows, while attack-entry chevrons, the boss/lord/Runner marker, and Runner gate marks stay always on.
6. Boss bar placement (`LR11`, `LR35`, `LR57`): keep the boss bar centered below `15:00` as drawn on computer (`UI2-1`) and iPad (`UI18-1`). On the upright phone (`UI18-2`), keep the lower 40% completely free of UI and use the exact `LR11` + `LR35` + `LR57` zero-collision coordinates listed directly below.
7. Draw the new sideways phone HUD (`2556 x 1179 px`, `LR18`) using the compact landscape layout from computer/iPad with top-left crimson wax seal on `Level 36` (`LR57`), kill count beside Gold, touch-safe Pause and slot spacing, and the lower 40% steering zone clear.
8. Draw the Lands 2 to 8 land-rule ground marks and first-meeting captions (`LR42`, `LR46`, `LR55`, `land_rule_caption_s = 4.5 s`, text in `game-plan/GAME-PLAN-text.md`, Screen 19) at true play-view scale with minute-matched wave crowds: LA2 `Briar Snags`, LA3 `Lingering Bile`, LA4 `Sand Ridges` (`0.70 s` neutral broken tan bracket raising a `2.00 s` packed-sand crest; `Ride around the sand ridge. Use it to block bolts.`), LA5 `Shatter Shards`, LA6 `Cinder Fall`, LA7 `Fae Glamour` (shadowless teal-outlined copy with no danger mark, plus taut teal ribbons on the carrier's `0.22 s` step per `LR55`), and LA8 `Geometric Formation`.
9. In the Borderland Keep gameplay scene behind the four main HUDs (`game-plan/ENEMIES-bosses.md` section 1; `game-plan/GAME-PLAN-systems.md` D30; `LR33`; `LR62`; `LR82`): draw the Borderland Keep boss arena (`8 L` radius for Castellan Vane, `0.4 L` ground band with dark borders, lighter fill, and inward ticks, topped by a low wall of sharpened stakes and torn blue banners; on the upright phone show only the top and bottom wall arcs because side walls extend off-screen). Clear all ordinary Boar Raiders and Gargoyle Hounds from the grass (not counted as kills per `LR33`), and **leave dropped cyan XP gems and gold coins on the grass where they fell (`LR62`)**. Show the knight wielding his equipped Greatsword or Knight's Lance (no unequipped flaming axes; per `LR82`, a foe takes at most one Greatsword side cut in an attack, and chain/bounce returns are drawn leaving and returning to the last-hit target), and show the stacked mount mutations on his Destrier matching his slots: Steel Stage 2 `War Barding` (flank and rump plates) plus Holy Stage 2 `Wings of Light` (brighter halo and small folded wings).

Exact zero-collision pixel coordinates for the redrawn upright phone HUD (`UI18-2`, shown on the 941 px audit grid with `1.253x` canonical horizontal scaling onto `1179 x 2556 px`, `LR11` + `LR35` + `LR57`):

- Row 1 (XP bar): `x = 8` to `932` (`10` to `1168 px` canonical), `art y = 10` to `45` (below top safe-area inset on notched phones).
- Row 2 (`art y = 54` to `134`): crimson wax seal + `Level 36` badge + full-length health bar (`112 / 120`) at `x = 12` to `402` (`15` to `504 px` canonical; seal on level badge per `LR57`, full HP length kept per `LR35`); centered parked Timer `15:00` at `x = 467` to `590` (`585` to `739 px` canonical); Gold pill (`1,118`) at `x = 630` to `802` (`789` to `1003 px` canonical); Pause `||` at `x = 812` to `927` (`1017` to `1161 px` canonical), `art y = 61` to `176`, `144 x 144 px` canonical (`48 x 48 pt`, `LR141`); this place and those of Gold and Kills in this list are superseded by LR302: the Pause box is the top right corner of the safe box (x 329 to 377 pt, y 60 to 108 pt) and the HUD layout file is the layout of record once it is composed.
- Row 3 Left (6+6 slot grid): `x = 19` to `369` (`24` to `462 px` canonical), `art y = 148` to `272`.
- Row 3 Right (`LR35` kill count + expanded boss cluster, NO second seal per `LR57`): Kill count pill (`7,989`) under Gold, right-aligned with Gold at `x = 654` to `802` (`819` to `1003 px` canonical), `art y = 142` to `182` (`14 px` below Gold, `10 px` left of Pause); `Castellan Vane` nameplate (name only) centred over the boss bar at `x = 658` (`x = 518` to `798`, `649` to `1000 px` canonical, `824` centre, growing with longer names up to the bar's width), `art y = 194` to `232` (`12 px` below Kill pill, `18 px` below Pause); expanded boss health bar filling `x = 389` to `927` (`487` to `1161 px` canonical, `538 px` / `674 px` wide, `20 px` gap from slots, right-aligned with Pause, `art y = 238` to `272`, ending flush with slot bottom, two phase notches at 2/3 and 1/3).
- Extra edge clearances: right-edge chest arrow below `art y = 330`; Runner escape bar on its own thin row directly below `art y = 272` (`x = 389` to `927`, `art y = 276` to `292`); `UI51` live lord underbar row in that same right-of-slots column at `x = 389` to `927`, `art y = 276` to `326`, in 14 pt type (`LR155`, `LR109`): `Phase 1 of 3` with its right end at `x = 927` (`1161 px` canonical); during a phase break `Guarded` with its left end at `x = 389` (`487 px` canonical), at least `8 px` clear of the phase tag; after the last hit `Level clear` replaces both and stands alone, centred under the bar, as on the other three shapes. Evolution `READY` on both phones is the slot's gold double frame plus a corner star, no word (`LR142`).

### Redraw brief B: Level-up cards (`UI3-1` computer, plus iPad, upright phone, sideways phone, fallback proof, and Banish confirm)

Sample run state for Brief B (illustrative, before Whetstone is picked): the knight carries `Greatsword` (Rank 2), `Knight's Lance` (Rank 4), and `Gilded Spurs` (Rank 2), so offering `Whetstone` as `New` is consistent with Brief A's later `15:00` build. Paint the dimmed battlefield behind the modal at true play-view scale (`80.0 / 98.5 / 96.4 / 96.4 px/L`) with a minute `07:42` wave crowd (~105 enemies).

1. Restyle in kit `UI17-1`: `LEVEL UP` in gold serif inside a dark iron header topped with the crimson eight-point-star wax seal and gold fern leaves, with a compact queued-level counter sample `1 of 3` (`game-plan/GAME-PLAN-systems.md` D17). Render all text live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).
2. Directly below the header, draw a compact 2-row current-build strip showing all 6 weapon slots (top: Greatsword Rank 2, Knight's Lance Rank 4, 4 empty) and 6 relic slots (bottom: Gilded Spurs Rank 2, 5 empty) with small rank pips on owned items.
3. Draw **3** cards (`LR9`), never a repeat: side by side as 3 vertical columns on computer (`1920x1080`) and iPad (`2048x1536`), **3 wide horizontal rows** on sideways phone (`2556x1179`), and **3 stacked full-width horizontal rows** on an upright phone (`1179x2556`, `LR9`, `LR18`). Include a visible controller focus ring on computer/iPad/sideways phone state references.
4. Apply `LR8` strictly: give **all three cards the exact same border style** (the player's default Card Frame cosmetic). Never vary card border colour by item type, rank, or rarity. Show kind and state only through labelled badges (`Weapon` or `Relic`, `New`, `Evolve Ready`, `Mutation`, `Found`) and the partner icon, using the three sample cards listed directly below.
5. Below the three cards, place four buttons in one row (or 2 by 2 on upright phone for touch target size), all four second actions drawn as dark iron plates 52 pt high, each with its icon before the word (LR240, LR247; Reroll, Banish and Hold were gold here until Nov 30, 2026): `Reroll 2` (1 free + 1 from `single_extra_reroll = 6,000` gold start value), `Banish 1`, `Hold 1`, and `Skip` (free, showing live returned XP from `skip_xp_share = 10%` start value, e.g. `Skip` + `+18 XP`). Show the exact helper captions from `game-plan/GAME-PLAN-text.md` (`run.card.help_*`, matching `game-plan/GAME-PLAN-exact-rules.md` C6). Note that closing the last hand back to live play grants `overlay_safety_s = 0.4 s` (`LR60`).
6. Draw two required computer companion proofs (Screen 20): (a) the **short/fallback-only hand** (`LR24`) showing 2 centered cards (`Supplies` badge; `Heal`: `Restore 10% of your health.`; `Gold`: `Gain 25 gold.`) with all four tools visibly dimmed and counts unchanged; and (b) the **Banish carried-item confirmation** (`LR38`) showing `BANISH?` and `Keep Greatsword, but it cannot gain more ranks from cards or chests this run` with `Banish` and `Cancel` buttons. (Also include a `Found` loan-card badge callout on a reveal-level first hand such as `Pyre Nova` on Land 1 level 5 per `LR23`.)

Three sample cards for Brief B (all wearing the same Card Frame border, using exact stat-tag lines from `game-plan/GAME-PLAN-text.md` sections 12 and 13 backed by owner setting names from `game-plan/BALANCE-weapons.md` and `game-plan/BALANCE-build.md` per `LR76` and `LR81`):

- Card 1: `Greatsword`, badges `Weapon` + `Mutation`, element `Steel`, `Rank 2 to 3` (2 solid + 1 highlighted pip out of 5), stat tags (`card.weapon.greatsword.rank3`) `Damage +17%`, `Attack speed +5%`, `Arc +10 degrees`, `Bleed +0.5 s` (`w_greatsword_damage`, `w_greatsword_cooldown_s`, `w_greatsword_arc_deg`, `w_greatsword_bleed_s`), mount change line `Your mount gains War Barding.`, partner icon + `Evolves with Whetstone`.
- Card 2: `Knight's Lance`, badges `Weapon` + `Evolve Ready`, element `Holy`, `Rank 4 to 5` (4 solid + 1 highlighted pip out of 5), stat tags (`card.weapon.knight_lance.rank5`) `Damage +33%`, `Couched damage +10%`, `Attack speed +4%`, `Couches 0.2 s sooner` (`w_lance_jab_damage`, `w_lance_couch_damage`, `w_lance_cooldown_s`, `w_lance_couch_s`), no new mount stage at rank 5, partner icon with an owned mark + `Evolves with Gilded Spurs`.
- Card 3: `Whetstone`, badges `Relic` + `New`, `New` (1 highlighted pip out of 5), effect line `Sharpens every weapon you carry.` (`card.relic.whetstone.desc`) with stat tag `Damage +8%` per rank (`card.relic.whetstone.damage`, `relic_whetstone = 0.08` start value in `game-plan/BALANCE-build.md`), partner icons + `Evolves Greatsword or Spiked Flail`.

### Redraw brief C: Chest opening set (`UI13-1`, `UI13-2`, `UI13-3`, `UI13-4`, plus iPad, upright phone, sideways phone, and Evolve/Fuse choice screen)

1. Preserve the exact lighting, golden rays, chest art, and celebratory feel Brandon approved, painted over a true play-view scale dimmed battlefield (`game-plan/BALANCE-feel.md`). Unify the chest lock plate (keyhole design), `TREASURE` banner trim (crimson seal + gold fern leaves, no extra inner flourishes), and item tile frames (one consistent frame style matching `LR8`) across all four sheets. Render all text live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).
2. Keep the verified Land 1 `game-plan/BALANCE.md` start gold samples (`chest_gold = +60` for 1 item, `+150` for 3 items, `+250` for 5 items; `war_chest_gold` adds `+300` on caught Runner chests which roll 3 or 5 items never 1 per `LR66`, Dread Runner always 5; `chest_overflow_gold = 25` per overflow slot).
3. On `UI13-1` Moments 1 to 4 and on `UI13-2`, `UI13-3`, and `UI13-4`, add the one Skip cue of `LR144`: `UI22`'s plated button (dark iron plate, gold rim, fast-forward icon and the word `Skip`) at the bottom left inside the safe box, a second action drawn as an iron plate 52 pt high (LR240) and 2.3 to 2.5 times as wide (about 125 x 52 pt, LR303), touch rectangle at least 48 x 48 pt (skippable from chest 1; Back does nothing per `LR28`; closing the final chest grants `overlay_safety_s = 0.4 s` per `LR60`).
4. On `UI13-1` Moment 5 and `UI13-2`, show each upgraded item's name, rank change (`Rank X to Y`), and exact `game-plan/GAME-PLAN-text.md` stat tags (`LR76`, `LR81`): `Greatsword` (`Rank 3 to 4`, `card.weapon.greatsword.rank4`: `Damage +14%`, `Attack speed +17%`), `Knight's Lance` (`Rank 4 to 5`, `card.weapon.knight_lance.rank5`: `Damage +33%`, `Couched damage +10%`, `Attack speed +4%`, `Couches 0.2 s sooner`), `Gilded Spurs` (`Rank 1 to 2`, `card.relic.gilded_spurs.mount_speed`: `Mount speed +2.5%` per rank via `relic_gilded_spurs` in `game-plan/BALANCE-build.md`). On `UI13-3` (3 items) and `UI13-4` (5 items: `Longbow`, `Knight's Lance`, `Greatsword`, `Gilded Spurs`, `Whetstone`), add compact name and `Rank X to Y` plates below each tile.
5. Deliver the required Moment 5 proofs for `UI13-1` (`LR21` revised) showing the bought Chest Redraw perk (`single_chest_redraw = 6,000` gold once, `chest_redraw_charges = 1` per run, start values): `Redraw (1)` button (a second action: the kit's dark iron plate with gold trim, 52 pt high; LR240) sitting cleanly beside primary gold `Collect`, plus a dimmed `Redraw (0)` reference once spent, with its reason line `Used this run` under it (LR355), and no button when unowned.
6. Deliver the new **Evolve or Fuse choice screen** (Screen 21, `LR25`) showing two ready choices side by side (`CHOOSE ONE CHANGE`: `Sunderlance` evolution vs `Unbroken Charge` fusion) using the exact `game-plan/GAME-PLAN-text.md` lines (`Uses`, `Gives`, `Your mount gains`, and closes-for-this-run), plus a separated `Not now` button below.
7. Produce matching iPad (`2048x1536`), upright phone (`1179x2556`), and sideways phone (`2556x1179`) layouts (`LR18`), with controller focus highlight on `Collect` / `Redraw`.

### Redraw brief D: Evolution and Fusion strips (`UI14-1`, `UI14-2`, plus iPad, upright phone, and sideways phone sheets; text sync on `UI14-3`)

1. `UI14-1` (Evolution): Keep the crimson-gold `Sunderlance` reveal and `EVOLUTION` banner. Redraw Moment 2 per `LR13` so `Gilded Spurs` does NOT crack or shatter: instead, `Gilded Spurs` glows bright gold, channels a beam of golden light into `Knight's Lance`, and remains whole as `Knight's Lance` transforms into `Sunderlance`. In Moment 4, replace `Damage +100%` with the exact plan wording from `game-plan/GAME-PLAN-text.md` `card.evolved.evolved_sunderlance.desc` (`The couched thrust pierces a whole line of the screen and ends in a burst of light.`, `weapon_evolved_mult = 4.5` start value), plus `Uses Knight's Lance at rank 5. Gilded Spurs stays.` (`run.chest.choice_uses_evolve`) and Holy Stage 3 mount cue `Radiant Glory`. Add the `LR144` `Skip` cue on Moments 1 to 3; render live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).
2. `UI14-2` (Fusion): Keep the fiery two-weapon merge (both `Spiked Flail` and `Fireball` shattering is correct per `LR13`). Restore the missing crimson eight-point-star wax seal at the top center of the Moment 4 `Comet Flail` card so it matches Moment 3. Replace `Fire damage +100%` with the exact plan wording from `game-plan/GAME-PLAN-text.md` `card.fusion.comet_flail.desc` (`The ball becomes a burning comet. Each full turn hurls a fireball.`, `weapon_evolved_mult = 4.5` start value), add a clear badge reading `One weapon slot freed` (`run.fuse.slot_freed`, `LR13`), and draw the freed weapon slot visibly empty in the mini weapon slot strip. Add the `LR144` `Skip` cue on Moments 1 to 3; render live translatable text (`LR36`, `LR76`, `LR81`).
3. `UI14-3` (Moving frame): Swap only the `Damage +100%` text line to match `UI14-1` Moment 4 (`The couched thrust pierces a whole line of the screen and ends in a burst of light.`); keep the 3-frame spark loop as drawn.
4. Produce matching iPad (`2048x1536`), upright phone (`1179x2556`), and sideways phone (`2556x1179`) layouts for `UI14-1` and `UI14-2` (`LR18`).

### Redraw brief E: Pause (`UI11-1`, plus iPad, upright phone, sideways phone, and `LR59` Leave prompt / Restart confirm)

1. Paint the dimmed battlefield behind Pause at true play-view scale (`80.0 / 98.5 / 96.4 / 96.4 px/L`) showing the minute `07:42` wave crowd (~105 mixed enemies per `game-plan/BALANCE.md` section 6). Widen the `UI17-1` dark iron modal (crimson seal + gold fern leaves above `PAUSED`) into a clean two-area layout with a compact top strip showing current run time (`07:42`), gold collected so far (`624` from `game-plan/BALANCE.md` section 10 checked sample A `Seed 20015`, health `79 / 100`, kills `2,504`, level `21`, chests `5`; or checked sample C `Seed 20069`: health `91 / 120`, kills `2,234`, gold `560`, level `21`, chests `3`), and hits taken, plus two tabs: `BUILD` (active) and `STATS`. Never put a standalone Save button on Pause (`LR27`). Render all text live from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).
2. In the `BUILD` tab, list carried weapons (up to 6) and relics (up to 6) with icon, name, rank pips (`Rank 3`), exact plan-backed stat tags from `game-plan/GAME-PLAN-text.md`, live damage dealt this run for weapons (excluding overkill, within `game-plan/BALANCE-weapons.md` DPS budgets), and evolution or fusion partner (`Needs: Gilded Spurs` or `Ready at next chest`).
3. At the bottom of the panel, place four buttons (`game-plan/GAME-PLAN-systems.md` section 11 `Pause`): primary gold `RESUME`, and dark iron `SETTINGS`, `RESTART`, and `LEAVE`.
4. Draw the new **`LR59` Leave prompt** and companion **Restart confirm** (Screen 22, `game-plan/GAME-PLAN-text.md` `run.pause.*`): (a) `LEAVE THE RUN?` offering `Save and leave` (`Your run is kept. Resume it from the menu.`), `End the run` (`You keep 468 gold. No survival or clear bonuses.`, `75%` of `624` rounded down per line in checked sample A `Seed 20015`, opening an explicit confirm before ending the run: `END THE RUN?`, the same line, `End the run` and `Cancel`, with focus on `Cancel`), and `Cancel`; and (b) `RESTART THE LEVEL?` showing `You keep 468 gold. No survival or clear bonuses.`, `Restart`, and `Cancel`.
5. Produce matching iPad (`2048x1536`), upright phone (`1179x2556`, single-column scrolling Build/Stats with sticky bottom 4-button bar), and sideways phone (`2556x1179`) layouts (`LR18`), with controller focus state shown on computer/iPad/sideways phone.

### Redraw brief F: Victory (`UI11-2`) and Defeat (`UI11-4`, plus iPad, upright phone, sideways phone, and `LR68` defeat-inside-ring sheet)

1. Widen both `UI17-1` modals into matching two-column layouts on computer (`1920x1080`), iPad (`2048x1536`), and sideways phone (`2556x1179`), and stacked single column on upright phone (`1179x2556`, `LR18`), with controller focus state on computer/iPad/sideways phone and live translatable text from `game-plan/GAME-PLAN-text.md` (`LR36`, `LR76`, `LR81`).
2. Left column on Victory (`UI11-2`, true play-view scale settled battlefield behind modal; Borderland Keep level 10 checked sample C `Seed 20069` beating Castellan Vane, MEASURED from the model; Victory shows **first**, and pressing `CONTINUE` opens the `Mount won` reveal per `LR26` revised and LR374): `VICTORY` header with red forked star banner; compact run stats (`TIME 16:59`, parked at `15:00` for `119 s` lord fight, `KILLS 7,989`, `LEVEL 38`); itemized Gold box (`Collected 1,160`, `Survival bonus, 3 quarters 75` from `3 x 25`, `Clear bonus 300`, `First clear bonus 400`, divider, `Total gold 1,935`, plus `Already in your purse`); plus, in one strip at the head of this column, directly under the title and the header's values (LR371), `Mount won: Giant Boar` and `Blackwood Weald is open.` (and on a weapon-reveal level such as Land 1 level 5, `Weapon revealed: Pyre Nova`, `Buy it in the Store or Loadout for 400 gold.` per `LR23`). Remove `SEALS 2/3` (`LR12`). (For Land 1 level 1 first-clear checked sample A `Seed 20015`, use `TIME 10:00`, `KILLS 3,846`, `LEVEL 27`, `Collected 825`, `Survival bonus, 3 quarters 75`, `Clear bonus 150`, `First clear bonus 200`, `Total gold 1,250`, `Already in your purse`.)
3. Left column on Defeat (`UI11-4`, **keep the `UI11-4` background as Brandon picked it per `LR75`**; Land 1 level 1 first defeat checked sample B `Seed 21329` at `06:39`, fresh save with 0 prior ranks, MEASURED from the model): `DEFEAT` header; compact run stats (`TIME 06:39`, `KILLS 2,014`, `LEVEL 19`); itemized Gold box separating **Gold kept** and **Gold lost** (`LR22`, `gold_kept_on_death = 75%` rounded down per line per G3): `Gold kept 401`, `Gold lost 134` (from `535` collected), `Survival bonus, 2 quarters 50`, `Base pay 10`, divider, `Total gold 461`, and `Already in your purse` (enough to buy `MIGHT` rank 1 (`menu.upgrades.up_damage`) at `280` gold, leaving `181` in purse per `LR58`). Also deliver the companion **defeat-inside-ring state** (`LR68`, checked sample D `Seed 20072`, independent Castellan Vane ring-defeat proof distinct from the Land 2 map best-lord story in `game-plan/SCREENS-menus.md`) showing `TIME 15:55`, `KILLS 7,021`, `LEVEL 36`, the `LR68` fight readout (`Castellan Vane, Phase 2 of 3` above **Castellan Vane's actual remaining-health bar as it stood at defeat showing `62%` health remaining and both vertical phase notches at `2/3` and `1/3`**), `Gold kept 743`, `Gold lost 248` (from `991` collected), `Survival bonus, 3 quarters 75`, `Base pay 10`, `Total gold 828`, and `Already in your purse`. (For any boss ring defeat outside a lord, show `{boss}` and its remaining-health bar without any Runner escape bar.)
4. Right column on both Victory and Defeat: `Damage by weapon` breakdown (`game-plan/GAME-PLAN-text.md` `run.result.damage_heading`) listing each weapon carried with icon, final rank, total damage, and DPS with a gold highlight on the top damage dealer (checked sample C `Seed 20069` DPS: Greatsword `100,025` at `98`, Fireball `91,590` at `93`, Blight Curse `84,510` at `90`, Frost Horn `66,132` at `74`, Thunder Bell `50,796` at `51`, Spiked Flail `35,001` at `43`; checked sample A `Seed 20015` DPS: Longbow `38,077` at `65`, Greatsword `22,095` at `37`, Fireball `18,059` at `31`, Blight Curse `13,277` at `31`, Frost Horn `11,007` at `20`, Censer `4,066` at `14`; checked sample D `Seed 20072` DPS: Greatsword `98,708` at `103`, Spiked Flail `71,354` at `76`, Frost Horn `65,693` at `72`, Thunder Bell `59,291` at `66`, Longbow `33,175` at `43`, Iron Bulwark `33,048` at `45`).
5. Bottom button row on Victory: primary gold `NEXT LEVEL` on levels 1 to 9 (routes to next level Loadout) or `CONTINUE` (`run.victory.continue`) on every lord's level (`Mount won` -> World Map on first defeat of lords 1 to 7, `Gryphon` -> ending and credits -> open World Map on Dawn Archon per `LR26` revised, or straight to the World Map on a replay; LR374), plus dark iron `UPGRADES`, `RETRY`, and `MAIN MENU`. Bottom button row on Defeat: primary gold `RETRY`, plus dark iron `UPGRADES` (accompanied on a player's first defeat on Borderland Keep level 1 at or after the first boss time by `Your gold can buy MIGHT.` per `LR58`, set on its own line beside the button and outside its plate, `run.defeat.first_buy_hint`, LR318) and `MAIN MENU`.
6. On Victory, clear lingering enemy corpses from the sunlit Borderland Keep grass to match elemental fading deaths. On Defeat, **keep the `UI11-4` background as Brandon picked it (`LR75`)**.

### Redraw brief G: New in-run overlays, special boss bars, and `UI51` live lord overlays (Screens 15 to 18, 23, and 24)

Paint every gameplay background below at true play-view scale (`game-plan/BALANCE-feel.md`) with minute-matched crowd density (`game-plan/BALANCE.md` section 6) and all strings live from `game-plan/GAME-PLAN-text.md` (`LR76`).

1. **First-run teaching captions (Screen 15, `LR88`)** and **Found-weapon banner (Screen 16, `LR23`, `LR81`)**: slim `UI17-1` non-blocking ribbons (`Hold to ride` with active-device icon, `teach_ride_caption_s = 5.0 s`, fading well before the first card (median `11 s` in the model) with `xp_first = 8`; `Choose a weapon or relic`; `Skip the show any time. The reward is the same.` on the first chest's reveal and `Press Collect to take it.` on its summary (two keys, LR313), a median of `2:06` in the model; the first-boss danger-mark caption, using `run.teach.first_boss` or `run.teach.first_boss_alt`; `A weapon can be found on this level: Pyre Nova`, `found_weapon_banner_s = 4.0 s`), positioned clear of knight, danger marks, boss bar, and lower 40% steering zone on all four shapes with minute-matched crowds.
2. **Boss warning (Screen 17, `LR29`, `LR33`, `LR62`, `LR83`)**: `3.0 s` danger-red iron banner (`LORD` on its own row above `Castellan Vane`, LR345; no second crimson seal per `LR57`), soft 1/s edge vignette, always-on entry-edge marker (`LR83`), and faint arena ring tracking the knight before locking at `3.0 s`, with ordinary enemies fading to ash (no kill increment per `LR33`) and dropped gems and coins remaining on the grass (`LR62`).
3. **Special boss bars (Screen 18, `LR32` revised, `LR41`, `LR57`, `LR63`, `LR83`)**: draw these variants on all four shapes: `Giant Battering Rammer` (standard bar), `Dread Hollow Sentinel` (double iron band, no seal), `Fox Plunder-Rider` (second thin bar beneath health bar with gate icon draining over `30 s`, visibly paused whenever untargetable per `LR63`, always-on Runner marker and gate marks per `LR83`, plus its `Escaping` state after `30 s`), and `Twin Forge-Wardens` (split center divider with `One health for both`).
4. **Live lord overlays (`UI51`, Screen 18, `LR92`, `game-plan/ENEMIES-lords.md`, `### Live lord overlays (UI51)`)**: draw one 2-moment strip (`Phase break` and `Level clear`) each on **iPad (`2048x1536`)**, **upright phone (`1179x2556`)**, and **sideways phone (`2556x1179`)** (live computer `1920x1080` plays the same visual behavior with no extra tile requested). Place a compact underbar caption (neutral light text on dark backing, no danger colour, no arena dimmer, only the single top-left level wax seal per `LR57`) centered directly under the lord bar (on the upright phone `Guarded` starts at the left end of the right-of-slots column, `x = 389` to `927`, `art y = 276` to `326`, with the phase tag at its right end, and `Level clear` stands alone, centred, `LR109`; on the upright phone audit grid). Moment 1 (**Phase break**) switches the badge to `Phase 2 of 3` or `Phase 3 of 3` (`run.boss.phase`), keeps both notches visible under a steady hatch on the held fill, and shows `Guarded` (`run.boss.phase_break`) for `lord_phase_break_s = 2.0 s` until the next full tell. Moment 2 (**Level clear**) clears danger art on the final hit, holds the empty bar frame and both notches, and swaps out the phase badge and `Guarded` for `Level clear` (`run.boss.stage_clear`, room `120/14/1`) through `lord_death_s = 3.0 s` + `victory_settle_s = 1.2 s` before Victory (still camera/no flash and still settlement under Reduce Motion; rider defeat snapshots actual remaining bar under `LR68`). Keep silhouette, arena floor, parked `15:00`, rider health, level badge, and 6+6 slots clear.
5. **Revive prompt and `2.0 s` safety window (Screen 23, `LR34`)**: draw Moment 1 (`FALLEN`, `Rise again` gold / `Fall` iron, `Rise with 50% health. Revives left this run: 1`) and Moment 2 (live combat resumed at true play-view scale, `75 / 150` health with golden safety aura around mount, cleared enemy shots/marks, pushed regular enemies, resting boss).
6. **Controller lost (Screen 24)**: draw the compact `UI17-1` pause interruption modal (`CONTROLLER LOST`, `Connect it again, or carry on with keys, mouse or touch. The run waits until you press a button.`, and `RESUME`) across computer, iPad, upright phone, and sideways phone.

### Redraw brief H: True-scale proofs (Screen 25 `Size check` and Screen 26 `View choice`)

Paint these two sheets **first**, before bulk run-screen redraws, so Brandon and the art team verify figure readability and lock gameplay zoom (`LEAD-NOTES-ROUND2.md` item 5, `game-plan/BALANCE-feel.md`). The zoom is locked since Nov 29, 2026: Option B (LR339).

1. **Size check (Screen 25, all four canonical device pixel sizes)**: paint four canvases (`1920x1080` at `80.0 px/L`, `2048x1536` at `98.5 px/L`, `1179x2556` at `96.4 px/L`, and `2556x1179` at `96.4 px/L`) on sunlit Borderland Keep grass showing six silhouettes standing in a clean horizontal row (or two rows of three on upright phone) at exact pixel heights/lengths from `game-plan/BALANCE-feel.md`: Knight + Destrier (`1.00 L` horse core / `1.71 x 0.95 L` full sprite = `137x76`, `169x93`, `165x91`, `165x91 px`), Fodder (`0.55 L` = `44`, `54`, `53`, `53 px`), Heavy (`1.05 L` = `84`, `103`, `101`, `101 px`), Elite (`1.35 L` = `108`, `133`, `130`, `130 px`, wearing steady thin gold rim + dark outer outline per `LR70`), Boss (`1.85 L` = `148`, `182`, `178`, `178 px`), and Lord Castellan Vane (`2.20 L` = `176`, `217`, `212`, `212 px`). Include a `1.0 L` ground ruler bar, one `0.60 L` red Landing danger mark (the card's size; painted grown outward by `mark_paint_outset_L`, 0.47 L, on every side, LR333 (3)), and one `0.22 L` enemy bolt disk to verify readability at true scale.
2. **View choice (Screen 26, Computer `1920x1080` and Upright phone `1179x2556`, three zoom options each = 6 panels total)**: paint one identical live Borderland Keep minute `07:42` wave combat scene (~105 mixed enemies, 1 gold-rimmed Elite per `LR70`, active red danger marks, dropped gems and coins, and the unified `UI17-1` HUD with `LR57` single top-left wax seal drawn at constant physical UI pixel size across all three frames) at the three equal-area view sizes agreed with `game-plan/BALANCE-feel.md`:
- Option A (`Close / Hero-forward`, `view_area_L2 = 225 L^2`): computer `20.00 x 11.25 L` (`96.0 px/L`, full knight `164 x 91 px`); upright phone `10.19 x 22.09 L` (`115.7 px/L`, full knight `198 x 110 px`).
- Option B (`Recommended / Balanced`, `view_area_L2 = 324 L^2`): computer `24.00 x 13.50 L` (`80.0 px/L`, full knight `137 x 76 px`); upright phone `12.23 x 26.50 L` (`96.4 px/L`, full knight `165 x 91 px`).
- Option C (`Wide / Tactical`, `view_area_L2 = 400 L^2`): computer `26.67 x 15.00 L` (`72.0 px/L`, full knight `123 x 68 px`); upright phone `13.58 x 29.45 L` (`86.8 px/L`, full knight `149 x 82 px`).

---

## Remaining questions and store-release notes

All Round 1 and Round 2 in-run questions (`LR1` through `LR77`, including `LR57`, `LR59`, `LR62`, `LR68`, `LR75`, `LR76`, caption auto-fade start values, and true play-view device sizes) are now resolved across this file and the six part files (`BALANCE-weapons.md`, `BALANCE-build.md`, `BALANCE-feel.md`, `GAME-PLAN-catalogue.md`, `GAME-PLAN-settings.md`, `GAME-PLAN-text.md`). Of the two forward-looking sign-off items below, the first is settled (LR339) and the second remains:

1. **Brandon's gameplay zoom pick (Screen 26 `View choice`)**: picked. Brandon, about 12:24 PM MT, Nov 29, 2026: "Pick the Recommended view size for the Round 5 run screens" (STATED, `PLAN.md`). That is Option B (`324 L^2`, recommended baseline) of the three shown on computer (`1920x1080`) and upright phone (`1179x2556`), beside A (`225 L^2`) and C (`400 L^2`); LR339 is the record of the pick.
2. **Store age-rating check on the `UI11-4` Defeat background (store-release note only, NOT a redraw change per `LR75`)**: Keep the Defeat background exactly as Brandon picked it for Round 5; revisit the fallen horse and enemy bodies only if platform age-rating questionnaires require a softer rating tier at store submission.

---

## Rulings of Nov 30, 2026 on these screens (LR334 to LR377)

These 44 rows answer the questions the plan left open when every screen and state was listed. Each is a PROPOSAL of Project Planner made under Brandon's words of about 12:30 AM MT, Nov 30, 2026; he has not seen them, and the row in `LEAD-RULINGS.md` holds the ruling and its reasons.

| Screen | Row | What it settles |
| --- | --- | --- |
| Screen 1: HUD on a computer (`UI2-1`); Screen 2: HUD on an iPad (`UI18-1`); Screen 3: HUD on an upright phone (`UI18-2`) | LR334 | HUD px tables or LR302: which does the composed HUD follow |
| Screen 1: HUD on a computer (`UI2-1`); Screen 2: HUD on an iPad (`UI18-1`); Screen 3: HUD on an upright phone (`UI18-2`) | LR335 | Where the waiting level-up count `+{n}` sits |
| Screen 1: HUD on a computer (`UI2-1`); Screen 2: HUD on an iPad (`UI18-1`); Screen 3: HUD on an upright phone (`UI18-2`) | LR336 | Which run screens are shown at Text size 125% and 150% |
| Screen 1: HUD on a computer (`UI2-1`); Screen 2: HUD on an iPad (`UI18-1`); Screen 3: HUD on an upright phone (`UI18-2`) | LR337 | Key cap or controller cap on the live HUD |
| Screen 1: HUD on a computer (`UI2-1`); Screen 2: HUD on an iPad (`UI18-1`); Screen 3: HUD on an upright phone (`UI18-2`) | LR338 | Touch stick: fixed placement, small and large sizes |
| Screen 1: HUD on a computer (`UI2-1`); Screen 2: HUD on an iPad (`UI18-1`); Screen 3: HUD on an upright phone (`UI18-2`); Screen 26 (New): View choice (three play-view sizes for Brandon) | LR339 | Is the zoom pick still open |
| Screen 15 (New): First-run teaching captions | LR340 | What the first-chest summary prints |
| Screen 15 (New): First-run teaching captions | LR341 | Which device icon on Hold to ride |
| Screen 15 (New): First-run teaching captions | LR342 | HUD values on the first boss warning (05:00) |
| Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions | LR343 | HUD values on the seven land-rule lessons |
| Screen 17 (New): Boss warning | LR344 | One banner with a swapped word, or five pictures |
| Screen 17 (New): Boss warning | LR345 | Room for the longest boss name on the upright phone |
| Screen 18 (New): Boss bar variants and Live lord overlays (`UI51`) | LR346 | `{boss} got away.`: where, how long, which part |
| Screen 18 (New): Boss bar variants and Live lord overlays (`UI51`) | LR347 | Composed computer picture for Guarded and Level clear |
| Screen 18 (New): Boss bar variants and Live lord overlays (`UI51`) | LR348 | Plain level boss and Giant: one picture for both |
| Screen 4: Level-up cards (`UI3-1`) | LR349 | Hold and Banish pick steps: prompt, badge, cancel |
| Screen 4: Level-up cards (`UI3-1`); Screen 20 (New): Short and fallback-only Level-up hand + Banish carried-item confirm | LR350 | Tool helper lines on touch (no hover) |
| Screen 4: Level-up cards (`UI3-1`) | LR351 | Tool key caps and controller caps on the hand |
| Screen 4: Level-up cards (`UI3-1`) | LR352 | What number Skip shows on the first hand |
| Screen 4: Level-up cards (`UI3-1`) | LR353 | Text size 150% on the upright hand: scroll or change |
| Screen 20 (New): Short and fallback-only Level-up hand + Banish carried-item confirm | LR354 | Which button opens in focus |
| Screen 5: Chest opening as five moments (`UI13-1`) | LR355 | A dimmed `Redraw (1)`: look and helper line |
| Screen 5: Chest opening as five moments (`UI13-1`) | LR356 | Where the overflow line sits; war chest gold as one sum or two |
| Screen 5: Chest opening as five moments (`UI13-1`) | LR357 | Quick chests: summary only, any mark of a skipped reveal |
| Screen 5: Chest opening as five moments (`UI13-1`) | LR358 | Tap anywhere to skip, or the one plated Skip button |
| Screen 21 (New): Chest Evolve or Fuse choice screen | LR359 | Which control opens in focus |
| Screen 21 (New): Chest Evolve or Fuse choice screen | LR360 | Fixture with three or more ready changes; does it scroll |
| Screen 9: Evolution as four moments (`UI14-1`); Screen 10: Fusion as four moments (`UI14-2`) | LR361 | Fusion and Evolution share `run.evolve.continue` |
| Screen 12: Pause (`UI11-1`) | LR362 | Which value Hits taken shows |
| Screen 12: Pause (`UI11-1`) | LR363 | Does Build or Stats scroll on other shapes |
| Screen 12: Pause (`UI11-1`) | LR364 | After a return from the background or a rotation |
| Screen 22 (New): Leave prompt (`LR59`) and Restart confirm | LR365 | Storage failed: is Save and leave dimmed, or a banner over the prompt |
| Screen 22 (New): Leave prompt (`LR59`) and Restart confirm | LR366 | What stands dimmed under the confirm |
| Screen 22 (New): Leave prompt (`LR59`) and Restart confirm | LR367 | `Kept {amount} gold from the last run.`: where and how long |
| Screen 23 (New): Revive prompt and post-revive safety window | LR368 | Which save the Revive screen uses (150 HP knight) |
| Screen 23 (New): Revive prompt and post-revive safety window; Screen 24 (New): Controller lost interruption | LR369 | Crimson vignette or local dim only |
| Screen 24 (New): Controller lost interruption | LR370 | Notice over a hand or chest: where, and what is dimmed |
| Screen 13: Victory (`UI11-2`) | LR371 | Where the unlock lines sit on a lord level |
| Screen 13: Victory (`UI11-2`) | LR372 | Where the achievement lines sit, and how many at once |
| Screen 13: Victory (`UI11-2`) | LR373 | Unopened chests: which fixture, what amount |
| Screen 13: Victory (`UI11-2`) | LR374 | Does the button keep NEXT LEVEL with no next level |
| Screen 14: Defeat (`UI11-4`) | LR375 | Defeat in a boss ring: which boss, health, gold |
| Screen 14: Defeat (`UI11-4`) | LR376 | Does the store age-rating check change what is composed |
| Screen 14: Defeat (`UI11-4`) | LR377 | Does Defeat scroll on the upright phone |

---

## Decision records

Every player-visible choice or divergence found in this audit is recorded below against opened sources for Vampire Survivors, Survivor.io, and top-regarded peers where needed, updated with `LEAD-RULINGS.md` (`LR1` to `LR77`). Claims not verified in an opened source are marked `UNKNOWN`.

| ID | Screen & decision | Vampire Survivors | Survivor.io | Best-regarded peer (if needed) | Dusk Knight choice & why |
| --- | --- | --- | --- | --- | --- |
| DR-1 | In-run gold number scale (`LR19`) | Gold Coin = 1, Coin Bag = 10, Rich Coin Bag = 100 ([Pickups](https://vampire.survivors.wiki/w/Pickups)); chests pay 100 to 1,000 base gold ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)); runs yield hundreds to low thousands of gold ([Economy](https://teemo.dev/game-design/vampire-survivors/systems/economy-and-resource-design/)). | Lost runs pay 2,500 gold into 100 to 200 gold upgrade nodes ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)); chests award a large lump sum of gold ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)). | N/A | STATED (`LR19`, `game-plan/BALANCE.md`): Count gold in hundreds and thousands (`coin` = 1, `pouch` = 10, `purse` = 50, `chest_gold` = 60/150/250, `clear_bonus` = 150, `lord_clear_bonus` = 300, start values). Screens strictly use `game-plan/BALANCE.md` start values. |
| DR-2 | Run level display, single top-left wax seal, & XP bar color (`LR10`, `LR57`) | Full-width XP bar across the top edge with the run level number at the top-left corner ([UI Walkthrough](https://survivorslikes.com/videogame/vampire-survivors/), [Level up](https://vampire.survivors.wiki/w/Level_up)). | XP/dust bar spans the top center of the battle screen ([Talk Android](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/)); exact level label placement UNKNOWN. | Halls of Torment shows Player Level directly alongside the XP meter and Health/Max ([Halls of Torment UI](https://survivorslikes.com/videogame/halls-of-torment/)). | STATED (`LR10`, `LR57`): Keep full-width bright cyan-blue XP bar across the top and run level badge (`Level 36` at `15:00` in checked sample C `Seed 20069`) top-left wearing the crimson wax seal on every device shape (as on `UI18-1`), with NO second seal on the boss plate. |
| DR-3 | Player health display: top-left bar + thin bar under mount (`LR10`) | Short red health bar directly under the character sprite, NOT on the top bar, so eyes stay on the hero ([UI/UX Design](https://teemo.dev/game-design/vampire-survivors/systems/ui-ux-design/)). | Has a battle HP bar ([Pocket Gamer](https://www.pocketgamer.com/survivor-io/guide/)); exact on-screen placement UNKNOWN from opened sources. | Halls of Torment shows numeric Health/Max on the HUD ([Halls of Torment UI](https://survivorslikes.com/videogame/halls-of-torment/)). | STATED (`LR10`, `LR35`): Show both the thin red bar directly under the mount (with a setting in `game-plan/GAME-PLAN-settings.md` to hide it) and the full-length numeric health bar top-left (`112 / 120` at `15:00` in checked sample C `Seed 20069`; `knight_health = 100` base, `150` at 5 ranks of `up_health`, start values). |
| DR-4 | Kill counter on the live HUD (`LR10`, `LR33`, `LR35`) | Shows enemy kill count in the top-right corner beside gold ([UI Walkthrough](https://survivorslikes.com/videogame/vampire-survivors/), [UI/UX Design](https://teemo.dev/game-design/vampire-survivors/systems/ui-ux-design/)). | Tracks run kills (`17`, `80`, `176`, `202` kills measured; [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)); exact live HUD placement UNKNOWN. | Halls of Torment shows Enemies Slain count on the live HUD ([Halls of Torment UI](https://survivorslikes.com/videogame/halls-of-torment/)). | STATED (`LR10`, `LR33`, `LR35`): Compact skull icon + kill count (`7,989` at `15:00` in checked sample C `Seed 20069`, `game-plan/BALANCE.md` section 10) **beside Gold** on computer, iPad, and sideways phone, and **under Gold, right aligned** on upright phone (`LR35`). Never counts boss-warning field clear or helper fade as kills (`LR33`). |
| DR-5 | Equipped slots (6+6), rank pips, and evolution `READY` mark (`LR10`) | 6 weapon slots and 6 passive slots in the top-left corner ([UI Walkthrough](https://survivorslikes.com/videogame/vampire-survivors/)); weapon levels shown when leveling up and pausing ([Level up](https://vampire.survivors.wiki/w/Level_up)). | 6 Active Skill slots and 6 Passive Skill slots, each leveling to 5 stars plus Evo ([Skill Guide](https://onechilledgamer.com/survivor-io-skill-guide/), [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). | N/A | STATED (`LR10`): Keep 6 weapon slots (top row) and 6 relic slots (bottom row), never place a relic in the weapon row, show rank pips on every filled slot, and show a `READY` mark when a rank-5 weapon has its relic. Beats VS's bare icons by showing evolution readiness mid-fight. |
| DR-6 | Off-screen arrows, boss arena clarity, gems left on grass, and true play-view scale | Edge-of-screen directional arrows point to pickups and treasure chests ([UI Walkthrough](https://survivorslikes.com/videogame/vampire-survivors/)); no live boss HP bar in base HUD ([UI/UX Design](https://teemo.dev/game-design/vampire-survivors/systems/ui-ux-design/)). | Directional on-screen pointer leads directly to dropped elite chests ([Pocket Gamer](https://www.pocketgamer.com/survivor-io/guide/)); boss arrival clears the field into a fixed boss arena (`game-plan/ENEMIES-bosses.md` section 1, `game-plan/GAME-PLAN-systems.md` D28). | Halls of Torment uses edge arrows for objectives and ends stages with a dedicated boss encounter ([Halls of Torment UI](https://survivorslikes.com/videogame/halls-of-torment/)). | STATED (`LR29`, `LR32`, `LR41`, `LR42`, `LR55`, `LR62`, `LR63`, `game-plan/BALANCE-feel.md`): Edge arrows for unopened chests, lord bar with 3-phase notches (`LR41`), Runner `30 s` / `Escaping` bar paused when untargetable (`LR32`, `LR63`), moving-then-locking arena ring (`LR29`), dropped gems/coins left on grass (`LR62`), Lands 2 to 8 ground marks (`LR42`, `LR55`), and true play-view `px/L` scale (`Size check` & `View choice`). |
| DR-7 | Upright phone boss bar, single top-left seal, & kill count placement (`UI18-2`, `LR11`, `LR35`, `LR57`) | Mobile portrait mode exists ([Options](https://vampire.survivors.wiki/w/Options)), but VS has no live boss bar to place ([UI/UX Design](https://teemo.dev/game-design/vampire-survivors/systems/ui-ux-design/)). | Portrait-first mobile HUD; exact boss bar coordinates UNKNOWN from opened sources. | N/A (specific to Dusk Knight's `UI18-2` layout and Brandon message 37). | STATED (`LR11`, `LR35`, `LR57`) + MEASURED fix: Move crimson wax seal onto top-left `Level 35` badge and remove second seal from boss plate (`LR57`); keep full-length HP bar and centered Timer; put kill count **under Gold, right aligned** (`x = 780..927`, `art y = 142..182` on 941 px grid); center `Castellan Vane` below kill pill (`art y = 194..232`); stretch boss bar full right-of-slots (`x = 389..927`, `art y = 238..272`, flush with slot bottom). |
| DR-8 | Level-up card count, uniform Card Frame border, labelled badges, fallback hand, and phone rows (`UI3-1`, `LR8`, `LR9`, `LR23`, `LR24`, `LR60`) | Offers 3 choices by default (4th only via Luck); no rarity frames on level-up; shows NEW, level, and discovered evolution partner ([Level up](https://vampire.survivors.wiki/w/Level_up)). | Always 3 choices per level-up ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/), [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)); rarity frames, NEW badges, and evolution synergy reminder text on level-up cards UNKNOWN from opened sources. | N/A | STATED (`LR8`, `LR9`, `LR23`, `LR24`, `LR60`): Strictly 3 unique cards (3 columns on computer/iPad, 3 wide rows on sideways phone, 3 stacked rows on upright phone); short hands fill with `Heal` (`full_build_heal = 10%`) then `Gold` (`full_build_gold = 25 x land factor`), or 2 fallback cards with tools dimmed (`LR24`). All cards wear the equipped Card Frame cosmetic; badges carry all meaning; `overlay_safety_s = 0.4 s` on final close back to live play (`LR60`). |
| DR-9 | Level-up card tools (`Reroll`, `Banish`, `Hold`, `Skip`) (`UI3-1`, `LR28`, `LR38`) | Reroll, Skip (retaining some experience, exact percentage not stated on wiki), and Banish ([Level up](https://vampire.survivors.wiki/w/Level_up)). No Hold/Lock. | Reroll unlocked via Evolution Tree; cannot skip or drop choices ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)). No Banish or Hold. | Halls of Torment provides Reroll, Banish (without losing your pick), and Memorize/Hold via Potion of Memories ([Potions](https://hot.fandom.com/wiki/Potion)); Brotato provides free Lock ([Shop](https://brotato.wiki.spellsandguns.com/Shop)). | STATED (`LR28`, `LR38`, `game-plan/GAME-PLAN-exact-rules.md` C1 to C6): Keep all four tools (`Reroll`, `Banish` with carried-item confirmation per `LR38`, `Hold`, and `Skip` returning `skip_xp_share = 10%` start value) with exact helper captions (`game-plan/GAME-PLAN-text.md`) and Back disabled (`LR28`). |
| DR-10 | Chest summary details, Runner war chests, & chest animation skipping (`UI13-1` to `UI13-4`, `LR25`, `LR28`, `LR60`, `LR66`) | Chests grant 1, 3, or 5 upgrades plus gold; skipping is locked for the first 6 chests (and 5-item chests until 50 seen), then ESC/right-click/B skips ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)). | Chests award 1, 3, or 5 owned-item upgrades plus lump gold ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)). Skip behavior UNKNOWN from opened sources. | N/A | STATED (`LR25`, `LR28`, `LR60`, `LR66`, `game-plan/GAME-PLAN-exact-rules.md` D1 to D5): Show Evolve/Fuse choice screen + `Not now` when ready (`LR25`); caught Runner war chest pays 3 or 5 items never 1 (`LR66`); show item name, rank change, plan wording, and verified `BALANCE.md` gold (`+60`/`+150`/`+250`); skippable from chest 1; Back does nothing (`LR28`); `overlay_safety_s = 0.4 s` on Collect back to live play (`LR60`). |
| DR-11 | Chest redraw perk button (`UI13-1`, `LR6`, `LR21` revised) | Base Vampire Survivors chests cannot be rerolled ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)). | Chest reroll UNKNOWN / not present in opened guides. | Halls of Torment's Hallucinogenic Elixir rerolls chest items ([Potions](https://hot.fandom.com/wiki/Potion)). | STATED (`LR6`, `LR21` revised): `single_chest_redraw` (`6,000` gold once, start value) grants 1 redraw charge per run (`chest_redraw_charges = 1`). Shown as `Redraw (1)` beside `Collect` when owned, dims to `Redraw (0)` after use, or stays at `Redraw (1)` dimmed if no alternate roll exists, and is absent until bought. |
| DR-12 | Evolution vs Fusion animation clarity, freed slot, and plan-backed text (`UI14-1`, `UI14-2`, `LR13`) | Evolution replaces base weapon and leaves passive intact; Union removes both base weapons and frees 1 weapon slot ([Evolution](https://vampire.survivors.wiki/w/Evolution)). | Evolved weapon replaces base weapon (5 stars + level-1 passive), passive stays ([Skill Guide](https://onechilledgamer.com/survivor-io-skill-guide/)). | N/A | STATED (`LR13`, `game-plan/GAME-PLAN-systems.md` D10, D11): In `UI14-1`, `Gilded Spurs` stays whole and stays in its slot while `Knight's Lance` becomes `Sunderlance` (exact plan wording + `Uses Knight's Lance at rank 5. Gilded Spurs stays.` + `Radiant Glory`). In `UI14-2`, both weapons shatter into `Comet Flail`, the crimson wax seal is restored on Moment 4, exact plan wording is shown, the card states `One weapon slot freed`, and the freed slot is drawn empty. |
| DR-13 | Pause screen contents and `LR59` Leave prompt (`UI11-1`, `LR27`, `LR28`, `LR59`) | Pause opens current build, full stats sidebar, map, Grim Grimoire evolution recipes, Options, Resume, and Quit ([UI Walkthrough](https://survivorslikes.com/videogame/vampire-survivors/), [Options](https://vampire.survivors.wiki/w/Options)). | Pause includes a Total Damage tab tracking damage by skill/weapon ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)) alongside build and pause options ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). | Halls of Torment Pause offers tabbed Character stats, Traits and Abilities, Settings, and Quit ([Halls of Torment UI](https://survivorslikes.com/videogame/halls-of-torment/)). | STATED (`LR27`, `LR28`, `LR59`, `game-plan/GAME-PLAN-systems.md` D35, D54): Redraw `UI11-1` with run time, gold so far, hits taken, tabbed `BUILD` + `STATS` showing 6+6 items with ranks, live damage per weapon, evolution/fusion partners, four buttons (`RESUME`, `SETTINGS`, `RESTART`, `LEAVE`), no standalone Save button on Pause (`LR27`), Back-to-resume (`LR28`), and `LEAVE` opening the `LR59` Leave prompt (`Save and leave` or `End the run` + `Cancel`). |
| DR-14 | Victory and Defeat breakdowns, `LR68` fight readout, `LR58` buy hint, `LR75` background, and post-clear flow (`UI11-2`, `UI11-4`) | Results show stage, time, gold, level reached, enemies defeated, full weapon table (Level, Damage, Time Used, DPS with top Damage and top DPS highlighted), item list, Unlocks, and `DONE` ([Results](https://vampire.survivors.wiki/w/Results)). | Results show run time, kills, gold and XP rewards ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)), and per-skill damage chart ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)). | Halls of Torment Results show run stats and completed quests before returning to Camp ([Halls of Torment UI](https://survivorslikes.com/videogame/halls-of-torment/)). | STATED (`LR19`, `LR22`, `LR23`, `LR26` revised, `LR58`, `LR68`, `LR75`): Victory shows **first** with itemized gold, level, weapon damage/DPS, unlocks + `Weapon revealed: {weapon}`, and 4 buttons (the main one reads `NEXT LEVEL` on levels 1 to 9 and, by LR374, a PROPOSAL of Project Planner, `CONTINUE` on a lord's level, where it opens `Mount won` -> map on lords 1 to 7, or `Gryphon` -> ending & credits on Dawn Archon). Defeat keeps Brandon's `UI11-4` background (`LR75`), separates `Gold kept` and `Gold lost` (`LR22`), adds first-defeat buy hint (`LR58`), shows boss/lord name + remaining-health bar as it stood (with phase marks for a lord) on any defeat inside a ring (`LR68`), and offers `RETRY`, `UPGRADES`, `MAIN MENU`. |
| DR-15 | `SEALS 2/3` stage rating on Victory (`UI11-2`, `LR12`) | No 3-star or 3-seal per-run rating on Victory ([Results](https://vampire.survivors.wiki/w/Results)). | No 3-seal rating mentioned on battle results in opened sources; chapter challenge tiers live outside the main victory popup ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). | N/A | STATED (`LR12`): Removed. It is in no plan and was added by the painter; removing it keeps Victory clear and focused on progression and unlocks. |
