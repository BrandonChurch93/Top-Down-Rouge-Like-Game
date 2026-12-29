// The binder of Pause (both tabs) and of its three prompts. See src/ui/bind.ts for a binder's shape.
import { bodyLines, partnerLine } from '../card-lines';
import { chestLuckShift } from '../../sim/chests/index';
import type { Slot, State } from '../../sim/contract/index';
import { NO_VALUE, bindHud, byKey, clockText, coins, count, each, find, healthVars, kids, named, setPips, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import { composedPicture, showItem, shownItem } from '../item-art';
import { LINES } from './stable';
import type { LayoutElement, LayoutFile } from '../layouts';
import { closeRoom, growOwnWords, lineCount, needOf } from '../own-words';
import type { Composed } from '../own-words';
import { layPointedRules } from '../pointed-rule';
import { sizeAt } from '../text-size';
import { nameOf, words } from '../words';
import { troubleOf } from './g2/banner-room';
import { layClear } from './g2/prompt-clear';
import { layPromptLines } from './g2/prompt-lines';
import { layCells, layLines, topIn } from './g2/row-lines';
import { toldRoom } from './g2/told-room';
import { STAT_PLATE } from '../strip-words';

export const screens = ['pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm'] as const;

/** The value beside each label of the run's stats, by the label's text key. */
function statValues(state: State): Record<string, string> {
  const c = state.charges;
  return {
    'run.pause.stat_time': clockText(state.clock.wave),
    'run.pause.stat_gold': coins(state.gold.collected),
    'run.pause.stat_hits': count(state.stats.hitsTaken),
    'run.pause.stat_kills': count(state.stats.kills),
    'run.pause.stat_health': words('run.hud.health', healthVars(state.rider)),
    'run.pause.stat_reroll_left': count(c.reroll),
    'run.pause.stat_banish_left': count(c.banish),
    'run.pause.stat_hold_left': count(c.hold),
    'run.pause.stat_redraw_left': count(c.redraw),
    'run.pause.stat_revive_left': count(state.rider.reviveLeft),
  };
}

/** The stats shown with a unit: the number is the run's; the form (its decimals and the unit after it) is the layout's own sample. */
function statNumbers(state: State): Record<string, number> {
  const d = state.build.derived;
  return {
    'run.pause.stat_armour': d.armour,
    'run.pause.stat_speed': d.mountSpeed,
    'run.pause.stat_might': d.damageMult,
    'run.pause.stat_area': d.areaMult,
    'run.pause.stat_attack_rate': d.attackRateMult,
    'run.pause.stat_crit': d.critChancePct,
    // Row O3227 (game-plan/SCREENS-run.md l.765, "Chest luck bonus (percentage-point shift from eligible one-item rolls ...)"): the points the build moves at a chest's drop, by the chests' own rule.
    'run.pause.stat_chest_luck': chestLuckShift(state),
    'run.pause.stat_pickup': d.pickupRadius,
  };
}

/** A number written as the sample writes its own: as many decimals, the same words after it. Null when the sample is no number. */
export function writtenLike(sample: unknown, value: number): string | null {
  const m = /^(\d[\d,]*)(\.\d+)?(.*)$/.exec(String(sample ?? ''));
  if (m === null) return null;
  const decimals = m[2] === undefined ? 0 : m[2].length - 1;
  return `${value.toFixed(decimals)}${m[3] ?? ''}`;
}

/** The label of the chest luck's row: the one row of the stats whose figure grows by a digit and more with the build (see `bindStats`). */
const KEY_LUCK = 'run.pause.stat_chest_luck';

function bindStats(elements: LayoutElement[], state: State, file: LayoutFile): void {
  const values = statValues(state);
  const numbers = statNumbers(state);
  /** The label and the value of the chest luck's row, as bound. */
  const luck: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => {
    list.forEach((el, i) => {
      if (el.text_key !== undefined && el.text_key.startsWith('run.pause.stat_') && el.text_key !== 'run.pause.stat_value' && / label$/.test(el.name)) {
        const value = list.slice(i + 1).find((n) => / value$/.test(n.name));
        if (value !== undefined && value.name.replace(/ value$/, '') === el.name.replace(/ label$/, '')) {
          const n = numbers[el.text_key];
          const written = n === undefined ? null : writtenLike(value.vars?.['stat_value'] ?? value.text, n);
          // A stat the state does not hold shows the dash.
          setText(value, written ?? values[el.text_key] ?? NO_VALUE);
          if (el.text_key === KEY_LUCK) luck.push(el, value);
        }
      }
      if (el.children) walk(el.children);
    });
  };
  walk(elements);
  // THE CHEST LUCK'S ROW AS HIGH AS ITS OWN WORDS (row O3227): the files compose the row for a build that moves
  // no point ("0 percentage points"); a build that moves ten points and more writes a figure of a digit more,
  // which takes a line more in six of the twelve files (tests/ui/binders/pause-chest-luck-row.test.ts). The
  // row then grows by that line, its label with its value, and the rows under it move down: the list scrolls
  // (./../own-words.ts `growOwnWords`, as the rows of the Build grow). Before the table of widths has come the
  // row stands as the file lays it; the app lays the screen again when it has. No other row of the stats is
  // grown here: their figures are as long as the files' samples.
  if (luck.length > 0) growOwnWords(elements, file, (el) => luck.includes(el));
}

/** The places of a box's top and height in its four lengths (src/ui/layouts/SCHEMA.md), and the two halves of a length. */
const [ROW_TOP, ROW_TALL] = [1, 3] as const;
const TWO = 2;
/** A row's picture and the line beside it, by their names in the files: they stand in the row's height, not with its words. */
const [TILE, HAIRLINE] = [/^tile /, / hairline$/] as const;

/**
 * The rows of the build list: the sample's rows are the pattern, the run's build is the content.
 * EACH ROW IS AS HIGH AS ITS OWN WORDS (a fault of the first ten minutes, named to the lead Dec 9, 2026, 7:35 AM
 * MT; tests/ui/binders/pause-row-lines.test.ts). The composed files lay each row as high as its words: a name of
 * two lines, a partner's line of two or three, make a taller row, with its picture in the middle of its height
 * and the line beside the picture as long as the row but its pads. The binder gave every row the height of the
 * file's FIRST row and laid them at the first two rows' pitch: a relic whose partner's line takes more lines than
 * the sample's had its last line on the row's foot rim, and where a weapon's row is taller than a relic's (it
 * tells its damage on a line of its own at Text 125 and 150) every relic stood in a weapon's height, its words
 * high in it. NOW: a row begins as its pattern, at its pattern's height, under the row before by the file's own
 * gap; its name and its partner's line take the lines of their own words (src/ui/own-words.ts `growOwnWords`,
 * against the pattern's own room: the row grows or closes by the difference, what stands under moves; PICK: a
 * room the file left over its sample's words, a line more than they take in 13 of its 48 rows, closes too, for
 * the row is as high as its words); a partner's line not shown (an evolved or fused weapon has taken its partner)
 * gives its room back (`closeRoom`); no row is lower than its picture between the row's pads; the picture is set
 * in the middle of the row's height and the line beside it runs between the pads, as the files lay both. Before the table of widths has come the rows stand as their patterns; the
 * app lays the screen again when it has.
 * THE LINES TOGETHER (the lead's order of Dec 9, 2026, 6:47 AM MT, (2): the name, the partner's line and the rank
 * of a row 3 px too HIGH on the upright phone at Text 100, by the words' judge): the words of a row and the pips
 * beside them then move by one step so that the middle of their body stands on the middle of the row's painted
 * face (./g2/row-lines.ts `layLines`; `rowLines` below, after the last thing that moves the list).
 */
function bindBuildList(elements: LayoutElement[], state: State, file: LayoutFile): void {
  const list = named(elements, 'build list');
  if (list === null) return;
  const rows = kids(list).filter((r) => r.name.startsWith('row '));
  const weaponRow = rows.find((r) => kids(r).some((k) => / damage dealt$/.test(k.name)));
  const relicRow = rows.find((r) => !kids(r).some((k) => / damage dealt$/.test(k.name))) ?? weaponRow;
  const [first, second] = rows;
  if (weaponRow === undefined || relicRow === undefined || first?.box === undefined) return;
  // The room between two rows, as the file lays its first two.
  const gap = second?.box !== undefined ? second.box[ROW_TOP]! - first.box[ROW_TOP]! - first.box[ROW_TALL]! : 0;
  const slots: [Slot, boolean][] = [...state.build.weapons.map((s): [Slot, boolean] => [s, true]), ...state.build.relics.map((s): [Slot, boolean] => [s, false])];
  // Evolved slots retain their base identity for fusion and damage totals.
  // Only the relic readout should retire that completed evolution.
  const evolved = state.build.weapons.filter(s => s.form === 'evolved').map(s => s.item);
  const remaining = { ...state.build, closed: [...state.build.closed, ...evolved] };
  // What the pattern's own words need, taken before the held thing's words are laid; and the lines not shown.
  const composed: Composed = new Map();
  const gone: LayoutElement[] = [];
  let top = first.box[ROW_TOP]!;
  const made = slots.map(([slot, isWeapon]) => {
    const pattern = isWeapon ? weaponRow : relicRow;
    const row = structuredClone(pattern);
    const tall = pattern.box?.[ROW_TALL] ?? first.box![ROW_TALL]!;
    row.box = [first.box![0]!, top, first.box![2]!, tall];
    top += tall + gap;
    row.name = `row ${slot.item}`;
    // The row's picture is the held thing's own (the pattern row's is its sample's).
    for (const k of each([row])) showItem(k, shownItem(slot));
    for (const k of kids(row)) {
      // The pattern's room is taken as what its own words need: a room the file left over its sample's words closes too.
      if ((/ name$/.test(k.name) || / partner$/.test(k.name)) && k.box !== undefined && needOf(k, file) !== null) composed.set(k, { lines: k.lines ?? [k].length, height: k.box[ROW_TALL]! });
      // THE NAME IS THE SHOWN THING'S (row O3236; game-plan/LEAD-RULINGS.md LR498 (2): "A final form's row reads
      // its name, then `Evolved` ... or `Fused`"): an evolved weapon keeps its base weapon's id in its slot and
      // tells the form (src/sim/weapons/recipes.ts `makeRecipe`), so its name is asked of the same id as its
      // picture above (`shownItem`: the final form's); a fusion's slot holds the fusion's own id.
      if (/ name$/.test(k.name)) setText(k, nameOf(shownItem(slot)));
      else if (k.text_key === 'run.pause.item_rank') {
        if (slot.form === 'evolved') { k.text_key = 'run.pause.item_evolved'; delete k.vars; }
        else if (slot.form === 'fusion') { k.text_key = 'run.pause.item_fused'; delete k.vars; }
        else k.vars = { rank: slot.rank };
      } else if (/ damage dealt$/.test(k.name)) setText(k, count(state.stats.damageByWeapon[slot.item] ?? 0));
      else if (/ rank marks$/.test(k.name)) {
        if (slot.form === 'evolved' || slot.form === 'fusion') k.hidden = true;
        else setPips(kids(k), slot.rank);
      } else if (/ partner$/.test(k.name)) {
        // The partner line of the build (SCREENS-run.md l.764): the same words as a card's. An evolved or fused
        // weapon has taken its partner: the line is not shown again.
        const partner = !isWeapon
          ? partnerLine('relic', slot.item, remaining) ?? bodyLines('relic', slot.item, slot.rank, state.meta.level.land)[0] ?? null
          : slot.form === 'base' ? partnerLine('weapon', slot.item, state.build) : null;
        if (partner === null) { k.hidden = true; gone.push(k); } else { k.text_key = partner.key; k.vars = partner.vars; }
      }
    }
    return row;
  });
  // Mount stages persist even when a fusion spends a slot. Use the earned
  // lines, not the remaining weapons, and keep them separate from gear ranks.
  for (const [element, stage] of Object.entries(state.build.mutation)) {
    const id = LINES[element.toLowerCase()]?.[stage - 1];
    if (!id || !relicRow.box) continue;
    const row = structuredClone(relicRow);
    row.name = 'mount stage ' + id;
    row.box = [first.box[0]!, top, first.box[2]!, relicRow.box[ROW_TALL]!];
    top += row.box[ROW_TALL]! + gap;
    const name = kids(row).find(k => / name$/.test(k.name));
    for (const k of each([row])) {
      if (k.picture) {
        k.picture = composedPicture(id);
        k.crop = [0, 0, 1, 1]; // Select the dedicated whole cue, not the Stable painting.
      }
      if (k.box && (k === name || / partner$/.test(k.name))) {
        composed.set(k, { lines: k.lines ?? 1, height: k.box[ROW_TALL]! });
        setText(k, k === name ? nameOf(id) : words(`card.mutation.${id}.line`));
      } else if (/ rank marks$/.test(k.name)) k.hidden = true;
      else if (k.text_key === 'run.pause.item_rank' && k.box && name?.box) {
        k.text_key = 'card.mutation.stage';
        k.vars = { n: stage };
        k.box[0] = name.box[0]!;
        k.box[2] = name.box[2]!;
      }
    }
    made.push(row);
  }
  list.children = [...kids(list).filter((r) => !r.name.startsWith('row ')), ...made];
  for (const k of gone) { composed.delete(k); closeRoom(elements, k); }
  growOwnWords(elements, file, (el) => composed.has(el), composed);
  // A BOX OF OWN WORDS IS AS HIGH AS THE LINES THE PAGE DRAWS (row O3253; ./g2/told-room.ts, with its PICK; tests/ui/
  // binders/pause-name-told.test.ts): `growOwnWords` counts the lines a browser makes of the words, the page draws
  // the breaker's; where the two stand apart (the evolved censer's name on the computer) the row stood a line too high.
  for (const row of made) for (const k of kids(row)) if (composed.has(k)) toldRoom(row, k, file);
  // The rows one under the other again by their own heights: none lower than its picture between the row's pads.
  top = first.box[ROW_TOP]!;
  for (const row of made) {
    const [tile, hairline] = [TILE, HAIRLINE].map((name) => kids(row).find((k) => name.test(k.name) && k.box !== undefined));
    const least = tile === undefined ? 0 : tile.box![ROW_TALL]! + (hairline?.box![ROW_TOP] ?? 0) * TWO;
    const tall = Math.max(row.box![ROW_TALL]!, least);
    row.box = row.box!.map((n, i) => (i === ROW_TOP ? top : i === ROW_TALL ? tall : n));
    top += tall + gap;
    if (tile !== undefined) tile.box = tile.box!.map((n, i) => (i === ROW_TOP ? Math.round(tall - tile.box![ROW_TALL]!) / TWO : n));
    if (hairline !== undefined) hairline.box = hairline.box!.map((n, i) => (i === ROW_TALL ? tall - hairline.box![ROW_TOP]! * TWO : n));
  }
}

/**
 * THE LINES OF EACH ROW OF THE BUILD TOGETHER, in the middle of the row's painted face (see `bindBuildList`):
 * laid last, when every row stands where the window shows it, for a line stands on a whole unit of the window.
 */
function rowLines(elements: LayoutElement[], file: LayoutFile): void {
  const list = named(elements, 'build list');
  for (const row of list === null ? [] : kids(list).filter((r) => r.name.startsWith('row ') || r.name.startsWith('mount stage '))) {
    layLines(row, kids(row).filter((k) => !TILE.test(k.name) && !HAIRLINE.test(k.name)), file, 0, topIn(elements, row) ?? 0);
  }
}

// PAUSE SAYS WHY WHEN THE GAME PAUSED ITSELF (the lead's row of Dec 6, 2026, 7:54 AM MT: "one line under the
// head PAUSED, shown only when the pause was laid by the game and not by the player").

/** The words of the line (the data builder's key). */
const KEY_STALLED = 'run.pause.stalled';
const KEY_HEAD = 'run.pause.title';
/** The file's small label: the line is written as it is (its style, its size, one line as high as its box). */
const KEY_SMALL = 'run.pause.stat_time';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The composed boxes stand on halves of a unit of the layout: a unit's part, not a number of the game. */
const HALVES = 2;

/**
 * The cause, as the app gives it on the run's own words: non-null only while a Pause stands that the game laid
 * by itself over a stall (the apps builder's fact, `RunFacts.selfPause` of src/ui/run-moments.ts on his branch).
 * PICK (the field is the app's to give; `RunUi` is the apps builder's file): it is read as `selfPause`, by its
 * type here, until `RunUi` names it.
 */
export const selfPauseOf = (ui: RunUi): { seconds: number; tick: number } | null => (ui as RunUi & { selfPause?: { seconds: number; tick: number } | null }).selfPause ?? null;

/**
 * The line, added to the file when the cause stands (no carried file of Pause holds it: the composed files are
 * of research/round7/compose/ and are not edited).
 * PICK (the row says "under the head"; under the head stand the run's plate and the tabs, a gap of 8 to 11
 * units below the head's rule in every file, and the panel stands on the window's own margin in both phones, so
 * a line there moves what is composed): BESIDE THE HEAD, at its right, in the band the head stands in, where
 * that band holds the words whole: nothing composed moves. Where it does not (the upright phone, whose head
 * fills the panel's width), UNDER THE HEAD: what stands between the head and the list moves down by the line
 * and the head's own gap, and the list, which scrolls, gives that room; the buttons stay.
 */
function bindStalled(elements: LayoutElement[], file: LayoutFile, ui: RunUi): void {
  if (selfPauseOf(ui) === null) return;
  const panel = named(elements, 'Pause panel');
  const head = panel === null ? null : find(kids(panel), (k) => k.text_key === KEY_HEAD);
  const small = find(elements, (el) => el.text_key === KEY_SMALL);
  if (panel?.box === undefined || head?.box === undefined || small?.box === undefined) return;
  const [left, top, wide] = panel.box as [number, number, number, number];
  // The head's parts (its crest, its word, its rule), from the panel's corner.
  const parts = kids(panel).filter((k) => k.box !== undefined && k.hidden !== true && k.name.startsWith(head.name.replace(/ word$/, '')));
  const headRight = left + Math.max(...parts.map((k) => k.box![X]! + k.box![W]!));
  const headFoot = top + Math.max(head.box[Y]! + head.box[H]!, ...parts.filter((k) => k.box![Y]! > head.box![Y]!).map((k) => k.box![Y]! + k.box![H]!));
  const headMid = top + head.box[Y]! + head.box[H]! / HALVES;
  // What stands in the panel under the head: the plate, the tabs, the list, the buttons.
  const under = elements.filter((el) => el !== panel && el.pin === undefined && el.hidden !== true && el.box !== undefined && el.box[X]! >= left && el.box[X]! + el.box[W]! <= left + wide && el.box[Y]! > headMid);
  if (under.length === 0) return;
  const first = Math.min(...under.map((el) => el.box![Y]!));
  const [from, to] = [Math.min(...under.map((el) => el.box![X]!)), Math.max(...under.map((el) => el.box![X]! + el.box![W]!))];
  const gap = Math.max(0, first - headFoot);
  const high = small.box[H]!;
  const said = words(KEY_STALLED);
  const line: LayoutElement = { name: 'Pause stalled line', style: small.style, size: small.size, scales: small.scales, text_key: KEY_STALLED } as LayoutElement;
  const linesIn = (room: number): number | null => (room > 0 ? lineCount(said, line.style, sizeAt(line, file), room) : null);

  // Beside the head: from the head's right to the right edge of what stands under it, between the panel's top and the first thing under the head.
  const [bandTop, bandFoot] = [top + gap, first - gap];
  const room = to - (headRight + gap);
  // The table of the faces' widths may not have come yet: the line is laid as one line till it has (the page lays the screen again then).
  const beside = room > 0 ? linesIn(room) ?? [line].length : null;
  if (beside !== null && beside * high <= bandFoot - bandTop) {
    const tall = beside * high;
    const y = Math.min(Math.max(Math.round((headMid - tall / HALVES) * HALVES) / HALVES, bandTop), bandFoot - tall);
    line.box = [headRight + gap, y, room, tall];
    line.lines = beside;
  } else {
    // Under the head: the line takes the first place under it; what stood there, down to the list, moves down, and the list gives the room.
    const takes = linesIn(to - from) ?? [line].length;
    const tall = takes * high;
    const list = under.find((el) => el.clip !== undefined);
    if (list === undefined) return;
    const down = tall + gap;
    for (const el of under) if (el.box![Y]! < list.box![Y]!) el.box = [el.box![X]!, el.box![Y]! + down, el.box![W]!, el.box![H]!];
    list.box = [list.box![X]!, list.box![Y]! + down, list.box![W]!, list.box![H]! - down];
    line.box = [from, first, to - from, tall];
    line.lines = takes;
  }
  elements.splice(elements.indexOf(panel) + [panel].length, 0, line);
}

/** The words of the plate of the ride so far stand together in the middle of its face (./g2/row-lines.ts `layCells`), after the figures are written. */
function statLines(elements: LayoutElement[], file: LayoutFile): void {
  for (const plate of each(elements)) {
    if (plate.part === STAT_PLATE) layCells(plate, kids(plate).filter((k) => k.text !== undefined || k.text_key !== undefined), file, topIn(elements, plate) ?? 0);
  }
}

function bindPause(elements: LayoutElement[], state: State, file: LayoutFile): void {
  bindStats(elements, state, file);
  statLines(elements, file);
  bindBuildList(elements, state, file);
}

function bindPrompt(elements: LayoutElement[], state: State, ui: RunUi): void {
  const amount = coins((ui as RunUi & { endKeeps?: number }).endKeeps ?? state.gold.collected);
  for (const key of ['run.pause.leave_end_desc', 'run.pause.restart_desc', 'run.pause.restart_kept']) setVars(elements, key, { amount });
  // Save and leave is live where the app says the ride can be saved and left (the lead's sb11 of Dec 10, 2026, OWED O1360; exact-rules l.103, G6); on every other ride it shows dim and leads nowhere (the manager's ruling O10).
  const writing = ui.leaveWrite === 'pending' || ui.leaveWrite === 'delayed';
  if (!ui.leaveSaves || writing) for (const el of byKey(elements, 'run.pause.leave_save_btn')) el.off = true;
  if (writing) for (const el of byKey(elements, 'run.pause.leave_end_btn')) el.off = true;
  if (ui.leaveWrite === 'pending') for (const el of byKey(elements, 'run.pause.leave_cancel')) el.off = true;
  if (ui.leaveWrite) for (const line of byKey(elements, 'run.pause.leave_save_desc')) {
    line.text = words(ui.leaveWrite === 'delayed' ? 'run.pause.leave_delayed' : 'run.pause.leave_saving');
  }
}
const bindPaused: Binder = (elements, { state, screen, file, ui }) => {
  if (state === null) return;
  bindHud(elements, state);
  // Under a prompt the Pause it was opened from still shows, dimmed: it holds the run's content too.
  bindPause(elements, state, file);
  bindStalled(elements, file, ui);
  rowLines(elements, file);
  if (screen !== 'pause') bindPrompt(elements, state, ui);
};
/** The Pause itself, the first screen of this binder; and the words of the prompts over it that say the gold the ride keeps (`bindPrompt` sets the figure of each). */
const PAUSE: string = screens[0];
const GOLD_WORDS: readonly string[] = ['run.pause.leave_end_desc', 'run.pause.restart_desc', 'run.pause.restart_kept'];
/**
 * THE POINTED RULE (the look sample's lines chest 281 and defeat 98; src/ui/pointed-rule.ts): after the tree is
 * laid, every rule of it that stands in for the kit's pointed divider is the kit's three parts, in its own box.
 * PICK (rule 24; the list names the line on the chest and on Defeat, and names none for the heads of Pause, its
 * prompts and Settings, which hold the same rule by code): every screen G2 binds lays it alike, so that a head's
 * rule is one look from the Pause to the Defeat of one ride.
 */
export const bind: Binder = (elements, ctx) => {
  bindPaused(elements, ctx);
  // The words of a prompt that say the gold the ride keeps stand at their full size on the lines they need (./g2/prompt-lines.ts; row O2284).
  if (ctx.screen !== PAUSE) layPromptLines(elements, ctx.file, GOLD_WORDS);
  // A prompt over the Pause stands clear of the head of the Pause dimmed under it (./g2/prompt-clear.ts; row O1750 (a)).
  layClear(elements, ctx.file);
  layPointedRules(elements);
  // G6, H6: keep the button and its room, but do not promise resumption while storage
  // refuses or another tab owns the save. The old tab can be ahead of the last checkpoint.
  const trouble = troubleOf(ctx.sibling);
  if (ctx.screen === 'leave_prompt' && trouble !== null && !ctx.ui.leaveWrite) {
    for (const line of byKey(elements, 'run.pause.leave_save_desc')) line.hidden = true;
  }
  // H5–H7: a failed write still lets the owner bank gold in memory. A former owner
  // cannot bank it at all, even if Take over came after the confirmation opened.
  if (trouble === 'other_tab' && (ctx.screen === 'leave_prompt' || ctx.screen === 'end_run_confirm')) {
    for (const line of byKey(elements, 'run.pause.leave_end_desc')) line.hidden = true;
  }
};
