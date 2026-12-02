#!/usr/bin/env python3
# Builds events.tsv for the run screens (groups U and R). No network, no ElevenLabs call.
# Run: python3 build_events.py
import re, sys
F = 'SCREENS-run.md'
S13A = 'yes: `Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound` (GAME-PLAN-systems.md section 13, line 607)'
S13B = 'yes: `The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time` (GAME-PLAN-systems.md section 13, line 608)'
NV = ' No voice, no music.'
ROWS = []
def r(key, group, event, ref, when, often, says, like, length, loop, variants, tier, shares=(), members=(), old='', note=''):
    ROWS.append(dict(key=key, group=group, event=event, plan_ref=ref, when=when, how_often=often, plan_says_sound=says,
                     sounds_like=like, length_s=length, loop=loop, variants=variants, tier=tier, shares=list(shares),
                     members=list(members), old_cue=old, note=note))

# ---------------- U: control families ----------------
r('focus', 'U', 'Focus ring moves one step between controls (controller or keys)',
  F + ', Shared visual kit and cross-screen findings; Screen 4 (UI3-1) Check',
  'Each time the focus ring lands on another card, tool plate, tab or button', 'per minute', 'no',
  'A light tick of a small iron stud against hammered iron, mid pitch, dull rather than bright, dry and close, ending at once. No ring, no voice, no music.',
  0.5, 'one-shot', 1, 'should', (),
  ['Screen 4 three cards and four tool plates', 'Screen 5 `COLLECT` and `Redraw`', 'Screen 9 `CONTINUE`', 'Screen 10 `CONTINUE`',
   'Screen 12 tabs and four buttons', 'Screen 13 buttons', 'Screen 14 buttons', 'Screen 20 State A short hand', 'Screen 20 State B `Banish` and `Cancel`',
   'Screen 21 choice cards and `NOT NOW`', 'Screen 22 three prompts', 'Screen 23 `RISE AGAIN`, `FALL` and the ad button', 'Screen 24 `RESUME`'],
  'U01', 'PROPOSAL: one family sound on every run screen; touch and mouse never move a focus ring, so they never play it. Code varies pitch a little. Trimmed from the take to about 0.1 s.')
r('press', 'U', 'Plain (iron) button or plate pressed',
  F + ', Screens 4, 5, 9, 10, 12, 13, 14, 21, 22, 23',
  'On the press of any iron button or plate that is live', 'per minute', 'no',
  'A thumb pressing a small hammered-iron plate into its wooden backing: one short dull clack, low-mid pitch, dry and close, no ring, ending at once.' + NV,
  0.5, 'one-shot', 1, 'must', (),
  ['Screen 12 `SETTINGS`', 'Screen 12 `RESTART` (opens the confirm)', 'Screen 12 `LEAVE` (opens the prompt)', 'Screen 13 `UPGRADES`', 'Screen 13 `RETRY`', 'Screen 13 `MAIN MENU`',
   'Screen 14 `UPGRADES`', 'Screen 14 `MAIN MENU`', 'Screen 21 `NOT NOW`', 'Screen 22 `END THE RUN` on the Leave prompt (opens the confirm)',
   'Screen 4 `Hold 1` plate (enters the pick step)', 'Screen 4 `Banish 1` plate (enters the pick step)',
   'Screen 5 `Skip` plate on moments 1 to 4', 'Screen 9 `Skip` on moments 1 to 3', 'Screen 10 `Skip` on moments 1 to 3',
   'skip by tap anywhere, Space, Enter, click or controller A', 'Screen 23 `FALL`', 'Screen 23 `WATCH AN AD TO RISE` (store 1.1, STORES.md section 11)'],
  'U02', 'PROPOSAL: one family sound serves every screen. A press on `Skip` also fades the running show sounds out over about 0.1 s so no tail hangs over the summary.')
r('accept', 'U', 'Primary (gold) button pressed',
  F + ', Screens 9, 10, 13, 14, 22',
  'On the press of the gold button of a screen, where that button has no sound of its own', 'per run', 'no',
  'A gilt iron plate pressed home with a firm hand: a short warm clack with a small bright edge of brass and a brief wooden settle, dry and close, then silence. No chime tail, no voice, no music.',
  0.5, 'one-shot', 1, 'must', (),
  ['Screen 9 `CONTINUE` (`run.evolve.continue`)', 'Screen 10 `CONTINUE`', 'Screen 13 `NEXT LEVEL`', 'Screen 13 `CONTINUE` on a lord level', 'Screen 14 `RETRY`', 'Screen 22 `SAVE AND LEAVE`'],
  'U03', 'PROPOSAL: one family sound. Four gold buttons do NOT use it and have their own row: `COLLECT`, `RESUME`, `RISE AGAIN`, and the card pick.')
r('back', 'U', 'Back or Cancel',
  F + ', Shared visual kit (Back table); Screens 4, 13, 20, 22; LEAD-RULINGS.md LR349',
  'On `Cancel`, or on Back where Back does what Cancel does', 'per run', 'no',
  'The same iron plate let go: a softer, lower clack with a short leather creak, falling slightly in pitch, dry and close, ending at once.' + NV,
  0.5, 'one-shot', 1, 'should', (),
  ['Screen 4 `Cancel` on the tool plate in the pick step of Hold and Banish', 'Screen 4 Back inside the pick step (LR349)', 'Screen 20 State B `Cancel`', 'Screen 20 State B Back',
   'Screen 22 `CANCEL` on `LEAVE THE RUN?`', 'Screen 22 `CANCEL` on `END THE RUN?`', 'Screen 22 `CANCEL` on `RESTART THE LEVEL?`', 'Screen 22 Back on the three prompts', 'Screen 13 Back (goes to Main Menu)'],
  'U04', 'PROPOSAL: one family sound. Where Back does nothing (Screen 4 outside the pick step, Screen 5, Screen 21, Screen 23) it stays silent.')
r('denied', 'U', 'Press on a dimmed control',
  F + ', Screen 4 (rule DR), Screen 5 moment 5, Screen 20 State A; STORES.md section 11',
  'On a press of a control that is dimmed and shows its reason', 'per run', 'no',
  'A dull knuckle rap on a locked iron plate with a short chain rattle that goes nowhere, low pitch, dry and close, stopping dead. No buzzer, no voice, no music.',
  0.5, 'one-shot', 1, 'should', (),
  ['Screen 4 dimmed `Reroll`', 'Screen 4 dimmed `Hold`', 'Screen 4 dimmed `Banish`', 'Screen 20 State A all tools dimmed', 'Screen 5 `Redraw (0)` with `Used this run`',
   'Screen 5 `Redraw (0)` with `Nothing to redraw in this chest`', 'Screen 23 `No ad is ready right now.` (store 1.1)'],
  'U05', 'PROPOSAL: one family sound. Presses swallowed by `card_input_delay_s` (0.35 s) and by `overlay_safety_s` (0.4 s) stay silent, or the guard would sound on every late fight press.')
r('prompt_open', 'U', 'Compact iron prompt opens over the frozen fight',
  F + ', Screen 20 State B, Screen 22, Screen 24',
  'As the prompt panel appears', 'per run', 'no',
  'A small iron panel set down on a wooden table with a soft slide of cloth before it: one muffled thud, low-mid pitch, dry and close, no ring.' + NV,
  0.6, 'one-shot', 1, 'should', (),
  ['Screen 20 State B `BANISH?`', 'Screen 22 `LEAVE THE RUN?`', 'Screen 22 `END THE RUN?`', 'Screen 22 `RESTART THE LEVEL?`', 'Screen 24 `CONTROLLER LOST`'],
  'U06', 'PROPOSAL: one family sound for the small prompts. Pause, the level-up hand, the chest, the Fallen prompt, Victory and Defeat each open with their own sound.')
r('prompt_close', 'U', 'Prompt or panel closes',
  F + ', Screens 12, 20, 22, 24',
  'As a prompt closes', 'per run', 'no',
  'The iron panel lifted off the table: a short soft scrape of iron on wood and a cloth brush, low, dry and close, ending at once.' + NV,
  0.5, 'one-shot', 1, 'could', ('back',), (), 'U07',
  'PROPOSAL: no sound of its own; the button that closes the prompt (Cancel, Resume, a confirm) is heard instead. Listed because the Nov 27 list has U07.')
r('tab', 'U', 'Tab switched on Pause',
  F + ', Screen 12 (UI11-1)', 'On a press of the tab that is not showing', 'per run', 'no',
  'A parchment leaf turned over on a board: a short dry rustle and a soft tap as it lands, mid pitch, close, ending at once.' + NV,
  0.5, 'one-shot', 1, 'should', (), ['Screen 12 `BUILD` tab', 'Screen 12 `STATS` tab'], 'U08',
  'PROPOSAL: the run has these two tabs only; the menu tabs can share this sound if the menu reader agrees.')
r('scroll', 'U', 'A list scrolls',
  F + ', Screen 12 (upright phone rows), Screen 21 (three or more choice cards)', 'While rows or cards are dragged', 'per run', 'no',
  'Parchment sliding a short way over wood, soft and papery, mid pitch, close, stopping with the finger.' + NV,
  0.5, 'one-shot', 1, 'could', (), ['Screen 12 scrolling rows on the upright phone', 'Screen 21 scrolling choice cards'], '',
  'PROPOSAL: leave silent in the first pass; a scroll sound repeats too easily.')
r('destructive', 'U', 'A costly choice confirmed',
  F + ', Screen 22 (LR59; GAME-PLAN-exact-rules.md G6)', 'On the confirm press that ends or restarts the run', 'rare', 'no',
  'A wax seal snapped and an iron bolt thrown home: a dry crack, then a low heavy clunk, close, no tail.' + NV,
  0.7, 'one-shot', 1, 'should', (), ['Screen 22 `END THE RUN` on `END THE RUN?`', 'Screen 22 `RESTART` on `RESTART THE LEVEL?`'], '',
  'PROPOSAL: its own sound so that a costly press never sounds like an ordinary one. Both confirms open with focus on `CANCEL`.')
r('pause_open', 'U', 'Pause opens and the fight freezes',
  F + ', Screen 12 (UI11-1); Screens 1 to 3 Pause button; LR28; LR364', 'As the `PAUSED` panel appears', 'per run', 'no',
  'A heavy iron latch dropping into its keep with a short settle of chain: one low clunk, close, after which everything is still.' + NV,
  0.7, 'one-shot', 1, 'should', (),
  ['Screen 1 Pause button `||`', 'Screen 2 Pause button `||`', 'Screen 3 Pause button `||`', 'sideways phone HUD (UI19-4) Pause button', 'Back, Escape or controller B during play (LR28)',
   'Screen 17 Back during the boss warning (opens Pause and freezes the timer)', 'Pause shown after a return from the background or a rotation (LR364)'],
  'U09', 'PROPOSAL: all looping fight sounds stop with the freeze and the music drops (group S). On the automatic Pause of LR364 the sound may be left out, since the player did not press anything.')
r('resume', 'U', 'Resume: the fight goes on',
  F + ', Screen 12 (UI11-1), Screen 24', 'On `RESUME`, or on Back from Pause', 'per run', 'no',
  'The iron latch lifted and a leather strap pulled taut: a short upward clack and creak, slightly rising, dry and close, ending at once.' + NV,
  0.6, 'one-shot', 1, 'should', (), ['Screen 12 `RESUME`', 'Screen 12 Back (resumes)', 'Screen 24 `RESUME`', 'Screen 24 any fresh input that clears the prompt'], 'U10',
  'STATED: no `overlay_safety_s` after Pause, so play is live at once and the sound must be short.')
r('return_play', 'U', 'A hand or a chest closes and live play returns',
  F + ', Screen 4 Check (`overlay_safety_s = 0.4 s`), Screen 5', 'As the modal leaves and the 0.4 s of safety begins', 'per minute', 'no',
  'As the Resume sound: the latch lifted and a strap pulled taut, short and slightly rising, dry and close.' + NV,
  0.6, 'one-shot', 1, 'could', ('resume',), ['Screen 4 hand closes after the last pick', 'Screen 5 chest closes after `COLLECT`'], '',
  'PROPOSAL: no new sound; the card pick or the Collect sound is the last thing heard and the fight sounds come back. Listed as a move between screens.')
# ---------------- U: HUD ----------------
r('hud_silent', 'U', 'HUD bars, counters and markers change during play',
  F + ', Screen 1 (UI2-1), Screen 2 (UI18-1), Screen 3 (UI18-2), Comparison across the three HUDs, Screens 25 and 26',
  'Whenever a HUD value moves', 'many per second', 'no',
  'If one is ever wanted: a single small wooden tally bead clicked along a wire, soft, mid pitch, dry and close, ending at once.' + NV,
  0.5, 'one-shot', 1, 'could', (),
  ['Screen 1 HUD on a computer', 'Screen 2 HUD on an iPad', 'Screen 3 HUD on an upright phone', 'sideways phone HUD (UI19-4)', 'XP bar filling', 'gold counter', 'kill counter', 'run clock',
   'health bar and the thin bar under the mount', 'weapon and relic slots', 'rank pips', 'touch stick (LR338)', 'off-screen chest arrow', 'off-screen elite arrow',
   'attack-entry chevrons (LR83)', 'boss, lord and Runner marker (LR83)', 'Runner gate marks (LR83)', 'mount mutations shown on the mount',
   'Screen 25 size check (a picture of the play view, no control and no event)', 'Screen 26 view choice (a picture of three play-view sizes, no control and no event)'],
  '', 'PROPOSAL: no sound of their own. The pickup sounds (group P), the hurt sounds (group M), the chest drop (P) and the elite arrival (L) already mark the same moment; a second sound on the counter would double it. One row so that every HUD part stands in a members cell.')
r('ready_mark', 'R', 'Ready mark appears on a weapon slot (`run.hud.ready`)',
  F + ', Screen 1 Inventory (HUD slots); Screen 3 pixel check (line 275, LR492)', 'When a rank-5 weapon first has its partner and can evolve', 'per run', 'no',
  'A small bronze hand bell struck once with a cloth-wrapped mallet: warm, mid-high, a short ring damped by the hand within half a second, close.' + NV,
  0.7, 'one-shot', 1, 'should', (), ['HUD ready mark on the slot (gold double frame and corner star, no word since LR492)', 'Screen 4 card badge `Evolve Ready`'], 'U14',
  'PROPOSAL: quiet, since it arrives in live play; the mark is its picture. U14 of the Nov 27 list (unlock notice) is the nearest old cue.')
r('notice', 'U', 'A passing notice or caption plate arrives',
  F + ', Shared visual kit (rule PN, LR346, LR367); Screens 15, 16, 19', 'As the notice plate appears; never while another is up', 'per run', 'no',
  'A small parchment slip laid on a wooden board: a soft dry rustle and one light tap, mid pitch, close, gone in a moment.' + NV,
  0.5, 'one-shot', 1, 'should', (),
  ['Screen 15 `Hold to ride`', 'Screen 15 `Point to ride`', 'Screen 15 `Choose a weapon or relic` and the tools line', 'Screen 15 `Skip the show any time. The reward is the same.`',
   'Screen 15 `Press Collect to take it.`', 'Screen 15 `A boss is coming. Red marks show where and when it will strike.`', 'Screen 16 found-weapon banner `A weapon can be found on this level: {weapon}`',
   'Screen 19 LA2 `Briar Snags` caption', 'Screen 19 LA3 `Lingering Bile` caption', 'Screen 19 LA4 `Sand Ridges` caption', 'Screen 19 LA5 `Shatter Shards` caption', 'Screen 19 LA6 `Cinder Fall` caption',
   'Screen 19 LA7 `Fae Glamour` caption', 'Screen 19 LA8 `Geometric Formation` caption', 'Screen 22 `Kept {amount} gold from the last run.`', 'Screen 14 first-defeat hint `Your gold can buy MIGHT.`'],
  '', 'PROPOSAL: one quiet family sound; a notice `never takes focus and never stops the clock` (rule PN), so its sound must sit under the fight. The fade-out is silent.')
r('la4_rattle', 'A', 'Sand Ridges form across the strike (Land 4 land rule)',
  F + ', Screen 19, LA4 Sand Ridges (line 1014)', 'As the ridge grains inward and rises', 'per minute',
  'yes: `inward-graining animation and soft rattle` (' + F + ' line 1014)',
  'Dry sand and small pebbles sliding together into a low ridge: a soft grainy rattle that gathers and stops as the crest packs firm, mid-low, open desert air, no tail.' + NV,
  1.0, 'one-shot', 2, 'should', (), (), '',
  'STATED in my file but NOT my group: this is the only sound word in the whole file. Row given so it is not lost; the reader of lands or enemies owns it. The other six land rules (LA2, LA3, LA5 to LA8) state no sound here.')
# ---------------- U: boss warning and boss bar ----------------
r('boss_banner', 'U', 'Boss warning banner arrives',
  F + ', Screen 17 (`boss_warning_s` = 3.0 s, LR29, LR57)', 'At the start of the 3.0 s warning, as the danger-red banner drops in and the clock parks', 'per run', S13A + '; ' + S13B,
  'One great iron-bound war drum struck in a stone hall with a low ox-horn swell rising under it for about two seconds: deep and dark, a long hall tail that dies before the three seconds are over. No tune, no voice, no music.',
  3.0, 'one-shot', 1, 'must', (),
  ['kind `BOSS`', 'kind `GIANT`', 'kind `DREAD BOSS`', 'kind `RUNNER`', 'kind `LORD`', 'run clock parks at `05:00`, `07:00`, `10:00` or `15:00`', 'entry-edge marker appears', 'faint ring starts to move with the knight'],
  'B02', 'STATED: `the same every time` and with a picture (the banner). PROPOSAL: one sound for all five kinds. The boss reader (B) and the music reader (S) may list this moment too; keep one.')
r('boss_pulse', 'U', 'Edge vignette pulses during the warning',
  F + ', Screen 17 (line 943)', 'Each pulse, `at most once per second`, for 3.0 s', 'per run', 'no',
  'A slow, soft thud of a padded mallet on a slack drum skin, very low, wide and dark, fading before the next.' + NV,
  0.8, 'one-shot', 1, 'could', ('boss_banner',), (), '',
  'PROPOSAL: no sound of its own; the three beats sit inside the banner sound. With Reduce Motion or flashing Off the pulse is not drawn, so nothing may hang on it.')
r('ash', 'U', 'Ordinary enemies fade to ash at the boss warning',
  F + ', Screen 17 (LR33)', '1.0 s into the warning, over 0.4 s; no kills are added', 'per run', 'no',
  'A wide dry hiss of ash and grit blown across stone, soft, falling in pitch, open air, fading within half a second. No cries, no voice, no music.',
  0.8, 'one-shot', 1, 'should', (), (), '',
  'PROPOSAL: one sound for the whole field, not one per enemy. The reader of regular enemies (E) may hold this; keep one.')
r('ring_lock', 'U', 'Arena ring locks and the banner becomes the boss bar',
  F + ', Screen 17 (LR29), Screen 18', 'At 3.0 s: the ring locks into the arena band and low wall, the banner swaps into the bar, the boss enters', 'per run', 'no',
  'A ring of heavy stone and iron dropping into place around the rider: one deep ground thud, a short grind of stone and a chain pulled tight, wide open air, a short low tail.' + NV,
  1.2, 'one-shot', 1, 'should', (),
  ['6 L boss ring', '8 L lord ring', '9 L Runner ring', 'Screen 18 standard boss bar', 'Screen 18 Giant bar', 'Screen 18 Dread bar (second iron band)', 'Screen 18 Lord bar with two notches and `Phase {phase} of {phases}`',
   'Screen 18 Runner escape bar', 'Screen 18 Twin Forge-Wardens bar `One health for both`', 'sideways phone centred boss bar'],
  'B03', 'PROPOSAL: one sound for all ring sizes and bar kinds. The boss arrival itself belongs to the boss reader.')
r('phase_break', 'U', 'Lord phase break shows on the bar',
  F + ', Screen 18, UI51 Moment 1 (`lord_phase_break_s` = 2.0 s)', 'As the phase badge switches and the hatch closes over the fill with `Guarded`', 'per run', 'no',
  'An iron shutter slammed across a grate: a hard low clang with a short ring damped at once, close, heavy.' + NV,
  0.9, 'one-shot', 1, 'should', (), ['Screen 18 `Phase {phase} of {phases}` badge switch', 'Screen 18 `Guarded` hatch over the fill'], 'B15',
  'PROPOSAL: the bar part only. What the lord itself does at a phase break belongs to the lord reader (D); keep one if both rows describe the same beat.')
r('runner_escaping', 'U', 'Runner bar switches to `Escaping`',
  F + ', Screen 18 (line 975; `runner.escape_s = 30 s`, LR32, LR63)', 'When the 30 s clock runs out and the Runner turns for the far gate', 'per run', 'no',
  'A coarse rope running out fast over a wooden pulley, rising in pitch, ending in a hard knock as it runs taut, mid pitch, open air.' + NV,
  1.0, 'one-shot', 1, 'should', (), ['Screen 18 `Escaping` (`run.boss.escape`)'], '',
  'PROPOSAL: one warning at the switch; the 30 s of draining is silent. The bar text is its picture.')
r('runner_gone', 'U', 'Runner escapes: the bar empties',
  F + ', Screen 18 (line 975; LR346)', 'As `{boss} got away.` stands on the bar and the bar empties; no chest', 'rare', 'no',
  'A heavy wooden gate bar falling into empty brackets: one hollow low knock and a short breath of wind after it, open air, no ring.' + NV,
  1.0, 'one-shot', 1, 'should', (), ['Screen 18 `{boss} got away.` (`run.boss.escaped`)'], '',
  'PROPOSAL: its own short sound, since a reward was lost; it takes the place of the plain notice sound for this notice.')
r('level_clear', 'R', '`Level clear` on the final lord hit',
  F + ', Screen 18, UI51 Moment 2 (`run.boss.stage_clear`; `lord_death_s` = 3.0 s, `victory_settle_s` = 1.2 s)', 'On the last hit, as the danger art clears and `Level clear` is held', 'per run', 'no',
  'A long low note from a large bronze bell far across open ground, struck once, warm, left to ring for about three seconds and thin away. No tune, no voice, no music.',
  3.0, 'one-shot', 1, 'should', (), ['Screen 18 `Level clear` banner', 'danger art clears'], 'B18',
  'PROPOSAL: it lies under the 3.0 s lord death, which belongs to the lord reader (D); the music reader (S) may put a stinger here. Keep one long sound, not three.')
# ---------------- R: level-up hand ----------------
r('hand_open', 'R', 'Level-up hand opens',
  F + ', Screen 4 (UI3-1); Screen 20 State A; LR335', 'As `LEVEL UP` and the cards appear and the fight freezes; again for each hand in a queue', 'per minute', 'no',
  'Three parchment cards dealt onto an oak board in quick order, each a soft dry slap, over a low warm swell from a struck bronze bowl that settles as the third card lands; close and dry, ending clean. No fanfare, no voice, no music.',
  1.2, 'one-shot', 1, 'must', (),
  ['Screen 4 `LEVEL UP` heading and three cards', 'XP bar full and the level badge with its wax seal steps up', 'HUD waiting count `+{n}` (`run.hud.levelups_waiting`)',
   'queue counter `{from} of {to}` (next hand of a chain)', 'Screen 20 State A short or fallback hand', 'found-weapon loan card on the first hand of its level', 'Screen 21 Evolve or Fuse choice screen opens'],
  'R03', 'PROPOSAL: one sound for every hand, short or full. Heard about once every half minute, so it must stay gentle; code may vary pitch slightly.')
r('card_pick', 'R', 'A card is chosen',
  F + ', Screen 4 (UI3-1), Screen 20 State A, Screen 21', 'On the press that commits the card', 'per minute', 'no',
  'A parchment card lifted and set firmly into an iron-edged wooden slot: a quick paper slide, a solid wood knock and a small iron click, mid-low pitch, dry and close, ending at once.' + NV,
  0.6, 'one-shot', 2, 'must', (),
  ['Screen 4 card with badge `Weapon`', 'Screen 4 card with badge `Relic`', 'Screen 4 card with badge `New`', 'Screen 4 card with badge `Evolve Ready`', 'Screen 4 card with badge `Mutation`',
   'Screen 4 card with badge `Found`', 'Screen 20 State A `Heal` card (`Supplies`)', 'Screen 20 State A `Gold` card (`Supplies`)', 'Screen 21 choice card (starts the ceremony)'],
  'R04', 'PROPOSAL: its own sound, not the button family; it is the most pressed control of a run. Two takes because it is frequent (lead decision 4).')
r('reroll', 'R', 'Hand rerolled or chest redrawn',
  F + ', Screen 4 `Reroll`; Screen 5 moment 5 `Redraw (1)`', 'On the press, as the cards or items are replaced', 'per run', 'no',
  'Cards swept off the board with the flat of a hand and three new ones dealt: a fast parchment scrape, then three light slaps, dry and close, ending clean.' + NV,
  0.9, 'one-shot', 1, 'should', (), ['Screen 4 `Reroll`', 'Screen 5 `Redraw (1)`'], 'R05',
  'PROPOSAL: Reroll and Redraw share one sound; both swap an offer for a new one.')
r('hold', 'R', 'A card is held',
  F + ', Screen 4 (`Hold 1`); LR349', 'As the picked card takes the badge `Held`', 'per run', 'no',
  'An iron pin pushed through parchment into wood: one small firm tick and a short wood creak, mid pitch, dry and close.' + NV,
  0.5, 'one-shot', 1, 'could', (), (), '', 'PROPOSAL: could share the card pick if the budget is short.')
r('banish', 'R', 'A card is banished and replaced',
  F + ', Screen 20 State B (`BANISH?`, LR354)', 'On `Banish` in the confirm: the charge is spent and a fresh card takes the place', 'per run', 'no',
  'A parchment card torn once across and dropped, then one new card slapped down on the board: a short rip, a flutter, one soft slap, dry and close.' + NV,
  0.9, 'one-shot', 1, 'should', (), ['Screen 20 State B `Banish`'], '', 'PROPOSAL: its own sound; the item is gone for the run, so it should not sound like an ordinary press.')
r('skip_xp', 'R', 'Hand skipped for XP',
  F + ', Screen 4 `Skip` (`+{xp} XP`, `run.card.tool_skip_xp`; LR234, LR352)', 'On `Skip` of a hand', 'per run', 'no',
  'Three cards gathered and squared off against the board with two soft taps, papery, mid pitch, dry and close.' + NV,
  0.6, 'one-shot', 1, 'could', (), (), '', 'PROPOSAL: could share the Reroll sound. This `Skip` is a choice on the hand; the `Skip` of a show is in the plain press family.')
# ---------------- R: chest ----------------
r('chest_land', 'R', 'Chest moment 1: the chest lands',
  F + ', Screen 5 (UI13-1) moment 1', 'As the chest lands under the `TREASURE` banner and the fight freezes', 'per run', S13A,
  'A heavy iron-bound oak chest dropped onto packed earth: a deep wooden thud with a rattle of iron fittings and one chain clink, low, close, settling at once.' + NV,
  0.8, 'one-shot', 1, 'must', (), ['Screen 5 moment 1', '`TREASURE` banner'], 'R06',
  'The chest falling in the field from a kill is the pickup reader\'s (P11). `Skip` cuts this and the next three with a short fade.')
r('chest_open', 'R', 'Chest moment 2: the lid bursts open',
  F + ', Screen 5 moment 2; Screen 6 (UI13-2)', 'As the lid flies back and the golden glow comes out', 'per run', S13A,
  'An iron latch snaps and a heavy oak lid is thrown back on its hinges: a sharp metal snap, a wooden bang, then a breath of warm air rushing out, bright but not shrill, close with a short bloom.' + NV,
  1.0, 'one-shot', 1, 'must', (), ['Screen 5 moment 2', 'Screen 6 one-item peak (gentle glow, `+60`)'], 'R07',
  'PROPOSAL: the one-item chest of Screen 6 uses this sound alone as its peak; the three and five item chests add their own peak after it.')
r('chest_pillar', 'R', 'Chest moment 3: pillar of light, coins and items rise',
  F + ', Screen 5 moment 3', 'As coins fly and the items stream up', 'per run', S13A,
  'A sack of small coins poured upward: a rising rush of air carrying a brightening shimmer of many coins, mid to high, widening, cut off as the first item lands.' + NV,
  1.5, 'one-shot', 1, 'should', (), ['Screen 5 moment 3'], '', 'PROPOSAL: one rising sound for coins and items together; the item locks of moment 4 cut it off.')
r('item_lock', 'R', 'Chest moment 4: an item locks in',
  F + ', Screen 5 moment 4', 'Once for each item (1, 3 or 5) as it locks in with its flash', 'per run', S13A,
  'One item card set into an iron frame: a firm latch click with a short bright strike of a small hammer on gilt metal, dry and close, damped within a quarter of a second.' + NV,
  0.5, 'one-shot', 3, 'must', (), ['Screen 5 moment 4 item lock', 'Screen 7 three items', 'Screen 8 five items'], '',
  'PROPOSAL: three takes, and code steps the pitch up from the first item to the last, so five in a row do not sound like one stuck sound. With flashing Off the flash is dimmed; the sound is unchanged.')
r('gold_count', 'R', 'Gold counts up',
  F + ', Screen 5 moment 4 (`+0` to `+90` to `+150`); Screens 6, 7, 8; Screens 13 and 14 gold lines', 'While a gold figure is counting', 'per run', S13A,
  'A steady thin stream of small coins falling into a full leather purse, even and soft, mid-high, close, with no start or end so that it can repeat.' + NV,
  2.0, 'loop', 1, 'should', (),
  ['Screen 5 moment 4 gold count', 'Screen 6 coin stream into the counter (`+60`)', 'Screen 7 (`+150`)', 'Screen 8 (`+250`)', 'overflow gold note', '`War chest: +{amount}` pill',
   'Screen 13 gold lines (`Collected`, `Unopened chests`, `Survival bonus`, `Clear bonus`, `First clear bonus`)', 'Screen 14 gold lines (`Gold kept`, `Survival bonus`, `Base pay`)'],
  '', 'STATED for the chest: `the gold counts up`. UNKNOWN for Screens 13 and 14: the file does not say their gold lines count. PROPOSAL: they do, with this same loop (question 2).')
r('gold_total', 'R', 'A gold count ends on its total',
  F + ', Screen 5 moment 5 (gold total); Screen 13 and Screen 14 total figure', 'As the counting stops on the final figure', 'per run', 'no',
  'A full leather purse drawn shut and set down: one soft heavy clink of coin inside leather, low-mid, dry and close, ending at once.' + NV,
  0.5, 'one-shot', 1, 'should', (), ['Screen 5 moment 5 gold total', 'Screen 13 total figure', 'Screen 14 total figure', '`Already in your purse`'], '', 'PROPOSAL: ends the loop cleanly; the loop is faded under it.')
r('peak3', 'R', 'Chest peak, three items: golden burst',
  F + ', Screen 7 (UI13-3)', 'At the peak of a three-item chest', 'per run', S13A,
  'The pillar of warm air bursts: a broad soft whoomp with a scatter of coins striking wood and iron, fuller and lower than the plain opening, a short bloom.' + NV,
  1.2, 'one-shot', 1, 'should', (), ['Screen 7 three-item peak (`+150`)', 'Runner war chest of three items'], '', 'STATED: the three peaks step up in spectacle. PROPOSAL: the sound steps up with them.')
r('peak5', 'R', 'Chest peak, five items: jackpot',
  F + ', Screen 8 (UI13-4)', 'At the peak of a five-item chest: shockwave ring, rays, embers, raining coins', 'rare', S13A,
  'A deep ground thump with a ring of air rushing outward, then a heavy rain of coins on stone and wood that thins over a second while embers hiss faintly; wide, a hall tail. No fanfare, no voice, no music.',
  2.0, 'one-shot', 1, 'should', (), ['Screen 8 five-item peak (`+250`)', 'Runner war chest of five items', 'Dread Runner war chest (always five)'], 'R08',
  'The Nov 27 text of R08 says `No jackpot rhythm, coin shower`; the plan picture has `raining coins`. PROPOSAL: follow the plan picture (question 4).')
r('chest_summary', 'R', 'Chest moment 5: the summary stands',
  F + ', Screen 5 moment 5; LR357 (Quick Chests)', 'As the summary panel with names, ranks and stat tags appears', 'per run', S13A,
  'A parchment tally sheet unrolled and pinned to a board with one iron tack: a short paper roll and a small firm tick, mid pitch, dry and close.' + NV,
  0.7, 'one-shot', 1, 'should', (), ['Screen 5 moment 5 summary', 'Quick Chests: the summary alone (LR357)', 'summary reached by `Skip`'], '',
  'PROPOSAL: with Quick Chests on, the lid sound of moment 2 plays with this one, so a chest never opens in silence (question 5).')
r('collect', 'R', '`COLLECT` pressed',
  F + ', Screen 5 moment 5 (`COLLECT`)', 'On the press; only now are ranks, mount stages and gold committed', 'per run', S13B,
  'A full leather purse dropped into an iron strongbox and the lid shut: a weighty coin thump, then one firm iron clack, warm, low-mid, close, ending at once.' + NV,
  0.8, 'one-shot', 1, 'must', (), ['Screen 5 `COLLECT`'], '',
  'STATED: `the same every time`; its picture is the summary. PROPOSAL: its own sound, one take, never varied in pitch. A mount stage won here is the mutation reader\'s sound (old M17).')
# ---------------- R: evolution and fusion ----------------
r('evo_m1', 'R', 'Evolution moment 1: two cards pulled into a golden vortex',
  F + ', Screen 9 (UI14-1) moment 1', 'As the weapon and relic cards are drawn in under the `EVOLUTION` banner', 'per run', S13A,
  'Two parchment cards dragged across a board into a turning wind: paper flutter drawn into a rising whirl of air and fine grit, pitch climbing, close, cut by the flash.' + NV,
  1.2, 'one-shot', 1, 'should', (), ['Screen 9 moment 1', '`EVOLUTION` banner'], '', 'PROPOSAL: the banner has no sound apart from this one; they arrive together.')
r('evo_m2', 'R', 'Evolution moment 2: the relic sends a beam of gold light into the weapon',
  F + ', Screen 9 moment 2 (LR13: the relic stays whole)', 'On the flash and through the beam', 'per run', S13A,
  'A large bronze bell struck once whose note swells instead of fading, joined by a rush of hot air like forge bellows, bright and warm, hall-sized, rising to a peak and cut clean.' + NV,
  1.2, 'one-shot', 1, 'must', (), ['Screen 9 moment 2'], 'R09', 'The relic is not broken (LR13), so nothing shatters here; that sets it apart from Fusion.')
r('new_card', 'R', 'The new card springs out and rests in its frame',
  F + ', Screen 9 moments 3 and 4; Screen 10 (UI14-2) moments 3 and 4', 'As the larger card springs out and settles, before `CONTINUE`', 'per run', S13A,
  'A heavy gilt card snapped out flat and locked into an iron frame: a sharp snap of cloth and parchment, a firm iron latch, and a short warm ring of gilt metal that dies within half a second, close.' + NV,
  1.0, 'one-shot', 1, 'must', (), ['Screen 9 moment 3', 'Screen 9 moment 4', 'Screen 10 moment 3', 'Screen 10 moment 4 `One weapon slot freed`', 'mount gains its Stage 3 mutation (shown on the card)'], '',
  'PROPOSAL: Evolution and Fusion share this arrival; their second moments differ. The mount change itself is the mutation reader\'s (old M17).')
r('fus_m1', 'R', 'Fusion moment 1: two weapon cards pulled into a fiery vortex',
  F + ', Screen 10 (UI14-2) moment 1', 'As the two weapon cards are drawn in under the `FUSION` banner', 'rare', S13A,
  'Two parchment cards dragged into a turning wind that catches fire: paper flutter, a rising whirl of air and a growing low roar of flame, close, cut by the burst.' + NV,
  1.2, 'one-shot', 1, 'could', ('evo_m1',), ['Screen 10 moment 1', '`FUSION` banner'], '', 'PROPOSAL: share the Evolution whirl in the first pass and add a fire take only if the budget allows.')
r('fus_m2', 'R', 'Fusion moment 2: both weapons crack and shatter in a white-orange burst',
  F + ', Screen 10 moment 2', 'On the burst', 'rare', S13A,
  'Two iron blades struck together until they break: a double crack of iron, then sparks and glowing shards scattering on stone, hot and bright, close with a short hall tail.' + NV,
  1.2, 'one-shot', 1, 'must', (), ['Screen 10 moment 2'], 'R10', 'Both weapons break here, which is the heard difference from Evolution, where the relic stays whole (LR13).')
r('evolved_frame', 'R', 'Evolved card at rest: a spark travels round its frame',
  F + ', Screen 11 (UI14-3)', 'All the while the evolved card rests', 'constant', 'no',
  'A slow-match fuse hissing along a cord with tiny sparks, very quiet, high and thin, close, even, with no start or end so that it can repeat.' + NV,
  3.0, 'loop', 1, 'could', (), ['Screen 11 moving frame'], '', 'PROPOSAL: leave silent; a loop under a resting card tires quickly and would sit under `CONTINUE`.')
# ---------------- U and R: revive ----------------
r('fallen', 'U', 'The Fallen prompt opens on the lethal frame',
  F + ', Screen 23 Moment 1 (LR34); STORES.md section 11', 'As the fight freezes on the lethal hit, with the crimson vignette, the red ring and `FALLEN`', 'per run', 'no',
  'Every sound of the fight stops short, then one slow low strike on a slack war drum with a breath of cold wind after it, dark and wide, a long soft tail. No cry, no voice, no music.',
  1.5, 'one-shot', 1, 'must', (), ['Screen 23 `FALLEN` panel', 'crimson edge vignette', 'red four-point ring round the fallen rider', 'state `Both ways` (store 1.1)', 'state `The ad alone` (store 1.1)', 'state `The Revive alone`'],
  '', 'PROPOSAL: its own sound. It is not the death; the knight\'s fall (old M16) is the knight reader\'s and comes only after `FALL`.')
r('rise', 'R', 'The knight rises again',
  F + ', Screen 23 Moment 2 (`revive_safety_s` = 2.0, line 1130); STORES.md section 11', 'On `RISE AGAIN`, or when the reward of an ad is written; the golden aura starts', 'per run', 'no',
  'A rush of air drawn in like great bellows, then a warm blast bursting outward from the rider with a low bronze bell note under it and grit blown away across stone; golden, wide, a tail of about one second. No words, no voice, no music.',
  1.8, 'one-shot', 1, 'must', (), ['Screen 23 `RISE AGAIN`', 'rise by the reward of an ad (store 1.1)', 'golden safety aura starts', 'enemy shots and danger marks vanish', 'nearby regulars are pushed back', 'boss rests 2.0 s'],
  '', 'PROPOSAL: one sound carries the press and the rise; both ways of rising sound the same, since the rise is `the Revive\'s own` (STORES.md section 11).')
r('aura_end', 'R', 'The safety aura ends',
  F + ', Screen 23 Moment 2', '2.0 s after the rise', 'per run', 'no',
  'A soft falling shimmer like fine sand poured off a shield, high to mid, close, gone in half a second.' + NV,
  0.6, 'one-shot', 1, 'could', (), (), '', 'PROPOSAL: quiet; it tells the player that harm is possible again. The aura fading is its picture.')
r('ad_states', 'U', 'The ad way on the Fallen prompt (store version 1.1 only)',
  'STORES.md section 11 (the prompt\'s states) and section 16; ' + F + ', Screen 23 (LR513)', 'Between the press on the ad button and the return to the prompt or the rise', 'rare', 'no',
  'As the plain press: one short dull clack of an iron plate, dry and close.' + NV,
  0.5, 'one-shot', 1, 'could', ('press',), ['state `Waiting` (`Getting an ad ready`)', 'the ad itself (not our sound)', 'ad closed early or failed: back on the prompt, nothing spent'],
  '', 'PROPOSAL: no new sound for the ad way. STATED (STORES.md section 4, line 165): `a gate that silences and restores the game\'s sound round anything that covers the whole screen`, so the game is silent while the ad shows. Not in the showcase or store 1.0.')
# ---------------- R: end of the run ----------------
r('settle', 'R', 'End of the level: gems and coins fly in',
  F + ', Screen 13 (UI11-2) Check (`victory_settle_s` = 1.2 s); GAME-PLAN-exact-rules.md line 85', 'After the last kill, as danger stops and every gem and coin flies to the rider', 'per run', 'no',
  'Many small gems and coins swept across the field to the rider: a rising rattle of stone beads and coin that gathers and ends in one soft purse thump, wide then close.' + NV,
  1.2, 'one-shot', 1, 'should', (), ['fly-in of gems and coins', 'still settlement under Reduce Motion (same sound)'], '',
  'PROPOSAL: the sound is the same under Reduce Motion, where the plan shows `a still settlement cue`. The pickup reader may hold a magnet sound (old P04); keep one.')
r('victory', 'R', 'Victory panel arrives',
  F + ', Screen 13 (UI11-2)', 'As the `VICTORY` panel and its red pennant appear', 'per run', 'no',
  'A red cloth pennant unfurled with a snap, and one large bronze bell struck once in a stone hall, warm and low, ringing out over about two seconds. No tune, no voice, no music.',
  2.2, 'one-shot', 1, 'must', (), ['Screen 13 `VICTORY` panel', 'stats `TIME`, `KILLS`, `LEVEL` appear'], 'R11',
  'PROPOSAL: must, where the Nov 27 list had should: it is one of the two ends of every run. The music reader (S) may put a stinger here; if so this row is the bell without the music.')
r('won_line', 'R', 'A thing won is named on the results',
  F + ', Screen 13 things-won strip and achievement lines', 'As each line of the strip appears', 'per run', 'no',
  'A crimson wax seal pressed onto parchment with a brass stamp: a soft thump, a small crack of wax and a faint bright ring from the stamp, dry and close.' + NV,
  0.6, 'one-shot', 1, 'should', (),
  ['`Mount won: {mount}`', '`{land} is open.`', '`Weapon revealed: {weapon}` with its price', '`Look won: {look}`', 'achievement line `{achievement}: {done} of {count}`'],
  'U14', 'PROPOSAL: one sound for every kind of thing won. The full `Mount won` reveal after a lord and the ending belong to the menu reader (SCREENS-menus.md).')
r('result_line', 'R', 'A result line lands',
  F + ', Screen 13 and Screen 14 Inventory', 'As each stat or gold line is written', 'per run', 'no',
  'A quill tip tapped once on parchment: one tiny dry tick, mid-high, close, ending at once.' + NV,
  0.5, 'one-shot', 1, 'could', (),
  ['`TIME`', '`KILLS`', '`LEVEL`', '`Damage by weapon` rows with DPS', 'top weapon highlight', 'Screen 14 defeat-inside-ring readout (LR68)', 'Screen 14 `Gold kept`'],
  '', 'UNKNOWN whether the lines arrive one by one; the file gives the lines, not their timing. PROPOSAL: silent unless they are staged.')
r('defeat', 'R', 'Defeat panel arrives',
  F + ', Screen 14 (UI11-4)', 'As the `DEFEAT` panel appears, after the death moment', 'per run', 'no',
  'A torn red pennant falling slack against its pole, and one low cracked iron bell struck once and damped by a hand, dark, in a stone hall, a short hollow tail. No cry, no voice, no music.',
  2.0, 'one-shot', 1, 'must', (), ['Screen 14 `DEFEAT` panel', 'run ended by `END THE RUN` (settles as defeat)'], 'R12',
  'PROPOSAL: must, where the Nov 27 list had could: most runs of a new player end here. It must not mock the player.')
r('gold_lost', 'R', '`Gold lost` is shown',
  F + ', Screen 14 (`Gold lost`, `gold_kept_on_death` = 75%)', 'As the lost quarter of the gold is written', 'per run', 'no',
  'A handful of coins spilling off a table onto stone and rolling away, thin, falling in pitch, close then further, fading within a second.' + NV,
  0.8, 'one-shot', 1, 'could', (), (), '', 'PROPOSAL: leave out in the first pass; the Defeat sound already carries the loss.')
r('run_again', 'U', 'The level starts again from a results or pause button',
  F + ', Screen 13 `RETRY`, Screen 14 `RETRY`, Screen 22 `RESTART`', 'As the level begins again', 'per run', 'no',
  'A bridle shaken and hooves stamping once on packed earth as the rider sets off: leather and iron jingle, two low thuds, open air, short.' + NV,
  1.0, 'one-shot', 1, 'could', (), ['Screen 13 `RETRY`', 'Screen 14 `RETRY`', 'Screen 22 `RESTART` confirmed'], 'R01',
  'PROPOSAL: use the run-start sound of whichever reader holds the Ride button and the start of a level (old R01); make no second one here.')
r('save_fail', 'U', 'A save failed: the banner stands',
  F + ', Screen 22 (LR365; GAME-PLAN-exact-rules.md G6, H7); GAME-PLAN-systems.md section 13 (LR408)', 'With the `Progress cannot be saved` banner, on the first screen where the banner stands', 'rare', S13B,
  'A cracked wooden clapper knocked twice against an iron plate: flat, plain and unmistakable, low-mid, dry and close, no ring. No buzzer, no voice, no music.',
  0.7, 'one-shot', 1, 'must', (), ['Screen 22 `Progress cannot be saved` on the Leave prompt', '`Retry save`'], '',
  'STATED: the sound and the banner come together and never over live play (LR408). The banner belongs to the menus (rule BN), so the menu reader may hold this row; keep one.')

COLS = ['row','group','event','plan_ref','when','how_often','plan_says_sound','sounds_like','length_s','loop','variants','tier','shares_cue_with','members','old_cue','note']
OFTEN = {'constant','many per second','per second','per minute','per run','rare'}
num = {d['key']: i+1 for i, d in enumerate(ROWS)}
out = ['\t'.join(COLS)]
for i, d in enumerate(ROWS):
    assert d['how_often'] in OFTEN, d['key']
    assert d['tier'] in ('must','should','could'), d['key']
    assert d['loop'] in ('loop','one-shot'), d['key']
    assert 1 <= d['variants'] <= 3, d['key']
    for m in d['members']:
        assert '; ' not in m, (d['key'], m)
    cells = [str(i+1), d['group'], d['event'], d['plan_ref'], d['when'], d['how_often'], d['plan_says_sound'], d['sounds_like'],
             ('%g' % d['length_s']), d['loop'], str(d['variants']), d['tier'], ', '.join(str(num[k]) for k in d['shares']),
             '; '.join(d['members']), d['old_cue'], d['note']]
    for c in cells:
        assert '\t' not in c and '\n' not in c and '"' not in c, (d['key'], c)
        c.encode('ascii')
        assert '--' not in c
    out.append('\t'.join(cells))
open('events.tsv', 'w', encoding='ascii', newline='\n').write('\n'.join(out) + '\n')
print('rows written:', len(ROWS))
