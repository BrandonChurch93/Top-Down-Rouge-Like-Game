// The binder of Pause (both tabs) and of its three prompts. See src/ui/bind.ts for a binder's shape.
import { partnerLine } from '../card-lines';
import type { Slot, State } from '../../sim/contract/index';
import { NO_VALUE, bindHud, byKey, clockText, count, each, find, healthVars, kids, named, setPips, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import { showItem, shownItem } from '../item-art';
import type { LayoutElement, LayoutFile } from '../layouts';
import { lineCount } from '../own-words';
import { sizeAt } from '../text-size';
import { nameOf, words } from '../words';

export const screens = ['pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm'] as const;

/** The value beside each label of the run's stats, by the label's text key. */
function statValues(state: State): Record<string, string> {
  const c = state.charges;
  return {
    'run.pause.stat_time': clockText(state.clock.wave),
    'run.pause.stat_gold': count(state.gold.collected),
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

function bindStats(elements: LayoutElement[], state: State): void {
  const values = statValues(state);
  const numbers = statNumbers(state);
  const walk = (list: LayoutElement[]): void => {
    list.forEach((el, i) => {
      if (el.text_key !== undefined && el.text_key.startsWith('run.pause.stat_') && el.text_key !== 'run.pause.stat_value' && / label$/.test(el.name)) {
        const value = list.slice(i + 1).find((n) => / value$/.test(n.name));
        if (value !== undefined && value.name.replace(/ value$/, '') === el.name.replace(/ label$/, '')) {
          const n = numbers[el.text_key];
          const written = n === undefined ? null : writtenLike(value.vars?.['stat_value'] ?? value.text, n);
          // A stat the state does not hold (chest luck) shows the dash.
          setText(value, written ?? values[el.text_key] ?? NO_VALUE);
        }
      }
      if (el.children) walk(el.children);
    });
  };
  walk(elements);
}

/** The rows of the build list: the sample's rows are the pattern, the run's build is the content. */
function bindBuildList(elements: LayoutElement[], state: State): void {
  const list = named(elements, 'build list');
  if (list === null) return;
  const rows = kids(list).filter((r) => r.name.startsWith('row '));
  const weaponRow = rows.find((r) => kids(r).some((k) => / damage dealt$/.test(k.name)));
  const relicRow = rows.find((r) => !kids(r).some((k) => / damage dealt$/.test(k.name))) ?? weaponRow;
  const [first, second] = rows;
  if (weaponRow === undefined || relicRow === undefined || first?.box === undefined) return;
  const pitch = second?.box !== undefined ? second.box[1]! - first.box[1]! : first.box[3]!;
  const slots: [Slot, boolean][] = [...state.build.weapons.map((s): [Slot, boolean] => [s, true]), ...state.build.relics.map((s): [Slot, boolean] => [s, false])];
  const made = slots.map(([slot, isWeapon], i) => {
    const row = structuredClone(isWeapon ? weaponRow : relicRow);
    row.box = [first.box![0]!, first.box![1]! + pitch * i, first.box![2]!, first.box![3]!];
    row.name = `row ${slot.item}`;
    // The row's picture is the held thing's own (the pattern row's is its sample's).
    for (const k of each([row])) showItem(k, shownItem(slot));
    for (const k of kids(row)) {
      if (/ name$/.test(k.name)) setText(k, nameOf(slot.item));
      else if (k.text_key === 'run.pause.item_rank') {
        if (slot.form === 'evolved') { k.text_key = 'run.pause.item_evolved'; delete k.vars; }
        else if (slot.form === 'fusion') { k.text_key = 'run.pause.item_fused'; delete k.vars; }
        else k.vars = { rank: slot.rank };
      } else if (/ damage dealt$/.test(k.name)) setText(k, count(state.stats.damageByWeapon[slot.item] ?? 0));
      else if (/ rank marks$/.test(k.name)) setPips(kids(k), slot.rank);
      else if (/ partner$/.test(k.name)) {
        // The partner line of the build (SCREENS-run.md l.764): the same words as a card's. An evolved or fused
        // weapon has taken its partner: the line is not shown again.
        const partner = slot.form === undefined || slot.form === 'base' ? partnerLine(isWeapon ? 'weapon' : 'relic', slot.item) : null;
        if (partner === null) k.hidden = true; else { k.text_key = partner.key; k.vars = partner.vars; }
      }
    }
    return row;
  });
  list.children = [...kids(list).filter((r) => !r.name.startsWith('row ')), ...made];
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

function bindPause(elements: LayoutElement[], state: State): void {
  bindStats(elements, state);
  bindBuildList(elements, state);
}

function bindPrompt(elements: LayoutElement[], state: State, ui: RunUi): void {
  const amount = count((ui as RunUi & { endKeeps?: number }).endKeeps ?? state.gold.collected);
  for (const key of ['run.pause.leave_end_desc', 'run.pause.restart_desc', 'run.pause.restart_kept']) setVars(elements, key, { amount });
  // The manager's ruling O10: Save and leave shows, dim, and leads nowhere in Phase 1.
  for (const el of byKey(elements, 'run.pause.leave_save_btn')) el.off = true;
}
export const bind: Binder = (elements, { state, screen, file, ui }) => {
  if (state === null) return;
  bindHud(elements, state);
  // Under a prompt the Pause it was opened from still shows, dimmed: it holds the run's content too.
  bindPause(elements, state);
  bindStalled(elements, file, ui);
  if (screen !== 'pause') bindPrompt(elements, state, ui);
};
