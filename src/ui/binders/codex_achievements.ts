// The binder of the Codex's Achievements: the nine tasks, how far each has got, its target, its reward, and
// which are done (game-plan/SCREENS-menus.md l.33, l.269 to l.281; exact rules l.143; LR110, LR193, LR196).
// See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, count, each, kids, named, setText, share } from '../bind';
import { nameOf, words } from '../words';
import type { Binder } from '../bind';
import { codexHead } from '../codex-head';
import type { Kept } from './g2/account';
import { viewIn } from './g2/view';
import { titleInRoom } from '../head-room';
import type { LayoutElement } from '../layouts';
import { catalogue, settingNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { saveA } from './fixtures/account';
import type { Step } from '../road';
import { controlOf, tabStep } from './codex_armoury';
import { layPointedRules } from '../pointed-rule';

export const screens = ['codex_achievements'] as const;

/**
 * What the tab shows: the wallet, how far each achievement has got (by its id; none where no tally is known),
 * the ones granted, and the task chosen (the sideways phone shows one task whole beside the list: the app's,
 * by the row pressed; left out, the task the file chose stays).
 */
export interface AchievementsView { wallet: number; done: Record<string, number>; granted: readonly string[]; chosen?: string }

/**
 * The view shown until the save exists. PICK (research/round7/compose/list/SCREENS-menus.md l.200, "Save A:
 * Dawnbringer 3 of 80, Rider of Every Beast 0 of 9"; game-plan/SCREENS-menus.md l.492): the lists' fixture Save A.
 */
export function shownView(): AchievementsView {
  const a = saveA();
  return { wallet: a.wallet, done: a.achievements, granted: a.granted };
}

/**
 * The view of an account (the form the menus' screens share: src/app/roads.ts `row`; the keeper's row O2687):
 * the purse and how far each task has got are the account's own; the task chosen of the view it had stays,
 * and nothing else of that view.
 * PICK (the account keeps how far a task has got and no list of grants; the Store reads a deed's prize as owned
 * where its record has reached its target, src/ui/binders/store.ts, a lock of the kind `deed`): a task at its target is granted.
 */
export function viewOf(account: Kept, was?: AchievementsView): AchievementsView {
  const done = { ...account.records.achievements };
  return {
    wallet: account.gold, done, granted: achievementIds().filter((id) => (done[id] ?? 0) >= targetOf(id)),
    ...(was?.chosen === undefined ? {} : { chosen: was.chosen }),
  };
}

/**
 * The moment of a view: a list with a task done wears the done mark (`one_done`); else the plain list
 * (`list_save_a`). `list_save_b` is the same list as composed for the other fixture, and `list_scrolled` is
 * the app's: how far the list of a phone has been moved.
 */
export const achievementsMoment = (view: AchievementsView): string => (view.granted.length > 0 ? 'one_done' : 'list_save_a');

const GROUP = 'Achievements';
const TARGET = 'Target and unit';
const REWARD = 'Reward ID';
/** The achievements, in the catalogue's order. */
export const achievementIds = (): string[] => [...(catalogue[GROUP]?.order ?? [])];
/**
 * The target of an achievement, read from the catalogue's own cell: a setting it names (in backticks) by
 * that setting's value, else the number the cell starts with.
 */
export function targetOf(id: string): number {
  const raw = catalogue[GROUP]?.items[id]?.[TARGET]?.raw ?? '';
  const setting = /`(\w+)`/.exec(raw);
  if (setting !== null) return settingNumber(setting[1] as SettingName);
  const lead = /^[\d,]+/.exec(raw.trim());
  if (lead === null) throw new Error(`The catalogue gives no target for "${id}".`);
  return Number(lead[0].replaceAll(',', ''));
}
/** The id of an achievement's reward. */
export const rewardOf = (id: string): string => catalogue[GROUP]?.items[id]?.[REWARD]?.raw ?? '';

const ROW = 'row ';
const EMBLEM = 'emblem ';
/** The rows of the list in a file, each with the achievement it shows (told by its emblem) and the head its parts are named by. */
export interface TaskRow { row: LayoutElement; id: string; head: string }
export function rowsOf(elements: LayoutElement[]): TaskRow[] {
  const out: TaskRow[] = [];
  for (const row of each(elements)) {
    if (!row.name.startsWith(ROW)) continue;
    const emblem = kids(row).find((k) => k.name.startsWith(EMBLEM));
    if (emblem !== undefined) out.push({ row, id: emblem.name.slice(EMBLEM.length), head: row.name.slice(ROW.length) });
  }
  return out;
}
const part = (r: TaskRow, tail: string): LayoutElement | null => named([r.row], `${r.head} ${tail}`);
const tileOf = (r: TaskRow): LayoutElement | null => kids(r.row).find((k) => k.name.startsWith(`tile ${r.head} prize `)) ?? null;
const padlockOf = (tile: LayoutElement | null): LayoutElement | null => (tile === null ? null : kids(tile).find((k) => k.name.endsWith(' padlock')) ?? null);
/** A row wears the look of done by the tick at its count (the one mark every shape's row has). */
export const isDone = (r: TaskRow): boolean => part(r, 'count')?.icon !== undefined;
const SELECTED = 'selected';
/** The task a file's panel shows whole: its selected row (only the sideways phone has the panel). */
export const chosenIn = (elements: LayoutElement[]): string | null => rowsOf(elements).find((r) => r.row.state === SELECTED)?.id ?? null;
const taskKey = (id: string): string => `achievement.${id}.task`;

type Loose = LayoutElement & Record<string, unknown>;
/** The fields the count of a done row has over the count of a row not done (its tick), read at the two samples. */
const extraOf = (done: LayoutElement, plain: LayoutElement): string[] => Object.keys(done).filter((k) => !(k in plain));

/** Give a row the look of done or of not done, by the sample of the file: the done mark, the reward's tile and its padlock, the tick at the count. */
function wear(r: TaskRow, done: boolean, sample: { done: TaskRow | null; plain: TaskRow | null }): void {
  if (isDone(r) === done) return;
  const model = done ? sample.done : sample.plain;
  if (model === null) throw new Error(`The Achievements' layout holds no sample row ${done ? 'of a task done' : 'of a task not done'} to show "${r.id}" by.`);
  const rename = (el: LayoutElement): LayoutElement => {
    const copy = structuredClone(el);
    for (const c of each([copy])) if (c.name.startsWith(model.head)) c.name = `${r.head}${c.name.slice(model.head.length)}`;
    return copy;
  };
  const [tile, modelTile] = [tileOf(r), tileOf(model)];
  if (tile !== null && modelTile !== null) {
    if (modelTile.part !== undefined) tile.part = modelTile.part;
    const [lock, modelLock] = [padlockOf(tile), padlockOf(modelTile)];
    if (lock !== null && modelLock === null) tile.children = kids(tile).filter((k) => k !== lock);
    if (lock === null && modelLock !== null) {
      const copy = structuredClone(modelLock);
      copy.name = `${tile.name.slice('tile '.length)} padlock`;
      tile.children = [...kids(tile), copy];
    }
  }
  const [mark, modelMark] = [part(r, 'done'), part(model, 'done')];
  if (mark !== null && modelMark === null) r.row.children = kids(r.row).filter((k) => k !== mark);
  if (mark === null && modelMark !== null) {
    const at = kids(model.row).indexOf(modelMark);
    const list = [...kids(r.row)];
    const copy = rename(modelMark);
    // The mark stands astride the foot of the reward's tile: it keeps its place by this row's tile, not by the sample's row.
    if (tile !== null && modelTile !== null && copy.box !== undefined && tile.box !== undefined && modelTile.box !== undefined) {
      copy.box = [copy.box[0]! + tile.box[0]! - modelTile.box[0]!, copy.box[1]! + tile.box[1]! - modelTile.box[1]!, copy.box[2]!, copy.box[3]!];
    }
    list.splice(Math.min(at, list.length), 0, copy);
    r.row.children = list;
  }
  // The tick of a done count: the fields the done sample's count has and the plain sample's has not.
  const counted = part(r, 'count') as Loose | null;
  const doneCount = sample.done === null ? null : (part(sample.done, 'count') as Loose | null);
  const plainCount = sample.plain === null ? null : (part(sample.plain, 'count') as Loose | null);
  if (counted !== null && doneCount !== null && plainCount !== null) {
    for (const k of extraOf(doneCount, plainCount)) { if (done) counted[k] = structuredClone(doneCount[k]); else delete counted[k]; }
  }
}

const PANEL = 'chosen task words';
const FRAME = 'chosen task';
const PRIZE = 'chosen prize ';
const LOCKED = 'chosen prize locked';
const BADGE = 'chosen done';
// The CO13 enamel colours from the Store, in the composed chip beside the painted knight.
const swatches: Record<string, readonly string[]> = {
  dye_obsidian_ember: ['#39343b', '#ff901d', '#1c191e'],
  dye_galaxy: ['#24225e', '#29d9d6', '#141437'],
  dye_many_coloured: ['#e13a48', '#ffd23d', '#12b680', '#244ad1'],
};

function swatch(id: string, box: number[]): LayoutElement {
  const colours = swatches[id]!;
  const edge = box[2]! / 12;
  const width = (box[2]! - 2 * edge) / colours.length;
  return {
    name: `swatch ${id}`, box, fill: '#17141e', stroke: '#edbc52', stroke_w: 1,
    children: colours.map((fill, i) => ({
      name: `${id} band ${i}`, fill,
      box: [edge + i * width, edge, width, box[3]! - 2 * edge],
    })),
  };
}
/** The moments of the lists whose panel is composed done, and locked. */
const LOOKS = { done: 'one_done', locked: 'list_save_a' } as const;
/** Another moment's elements of the same family and Text size (BindContext.sibling); null while it has not come. */
export type Other = (moment: string) => LayoutElement[] | null;

/**
 * A file holds one look of the panel, done or locked. Where the chosen task wants the other, the panel (its
 * frame and its words) is a copy of the sibling moment's that is composed in that look, so every box is the
 * lists' own. With no sibling to hand the composed look stays (see showChosen).
 */
function wearPanel(elements: LayoutElement[], granted: boolean, other: Other | undefined): void {
  const panel = named(elements, PANEL);
  if (panel === null || other === undefined || (named([panel], BADGE) !== null) === granted) return;
  const twin = other(granted ? LOOKS.done : LOOKS.locked);
  if (twin === null) return;
  for (const name of [FRAME, PANEL]) {
    const [at, from] = [elements.findIndex((el) => el.name === name), twin.find((el) => el.name === name)];
    if (at >= 0 && from !== undefined) elements[at] = structuredClone(from);
  }
}

/**
 * The panel of the chosen task (the sideways phone's): its name, its goal with how far it has got, the bar,
 * the reward and its picture, and the row it stands for marked selected. The look (done or locked) is the
 * sibling moment's where the file's own is the other (wearPanel). Bound by hand with no sibling lookup: a
 * chosen task not done on a file composed done loses the done badge and shows its reward with no padlock; a
 * chosen task done on a file composed locked is refused. With a lookup whose file has not come yet, the done
 * task stands with the padlock hidden and no badge until the screen is laid again.
 */
function showChosen(elements: LayoutElement[], view: AchievementsView, rows: TaskRow[], other: Other | undefined): void {
  if (named(elements, PANEL) === null) return;
  const was = rows.find((r) => r.row.state === SELECTED);
  const now = view.chosen === undefined ? was : rows.find((r) => r.id === view.chosen);
  if (was === undefined || now === undefined) throw new Error(`The Achievements' panel has no row for "${view.chosen ?? ''}".`);
  if (now !== was) { delete was.row.state; now.row.state = SELECTED; }
  const [target, granted] = [targetOf(now.id), view.granted.includes(now.id)];
  wearPanel(elements, granted, other);
  const panel = named(elements, PANEL)!;
  const done = granted ? target : view.done[now.id];
  const prize = kids(panel).find((k) => k.name.startsWith(PRIZE) && k.name !== LOCKED);
  if (prize !== undefined) {
    const [old, reward] = [prize.name.slice(PRIZE.length), rewardOf(now.id)];
    prize.name = `${PRIZE}${reward}`;
    if (prize.picture !== undefined) prize.picture = prize.picture.replace(old, reward);
    if (prize.box && swatches[reward]) {
      const [x, y, w, h] = prize.box;
      const side = h! / 3;
      panel.children = [...kids(panel), swatch(reward, [x! + w! - side, y!, side, side])];
    }
  }
  const name = named([panel], 'chosen name');
  if (name !== null) name.name_id = now.id;
  const goal = named([panel], 'chosen goal and count');
  if (goal !== null) goal.vars = { ...goal.vars, goal: words(taskKey(now.id), { count: count(target) }), done: done === undefined ? NO_VALUE : count(done), count: count(target) };
  const fill = named([panel], 'chosen bar fill');
  if (fill !== null) fill.amount = share(done ?? 0, target);
  const reward = named([panel], 'chosen reward');
  if (reward !== null) reward.name_id = rewardOf(now.id);
  const badge = named([panel], BADGE);
  if (granted && badge === null) {
    if (other === undefined) throw new Error(`The Achievements' layout holds no done panel to show "${now.id}" by.`);
    const padlock = named([panel], LOCKED);
    if (padlock !== null) padlock.hidden = true;
  }
  if (badge !== null) { if (granted) delete badge.hidden; else badge.hidden = true; }
}

/** Lay a view over a copy of a file of the tab. */
export function show(elements: LayoutElement[], view: AchievementsView, other?: Other): void {
  setText(named(elements, 'wallet'), count(view.wallet));
  const rows = rowsOf(elements);
  // A file with no row of a look takes its sample of the sibling moment composed with one (the same family and size).
  const lent = (done: boolean): TaskRow | null => {
    const twin = other?.(done ? LOOKS.done : LOOKS.locked) ?? null;
    return twin === null ? null : rowsOf(twin).find((r) => isDone(r) === done) ?? null;
  };
  const sample = { done: rows.find(isDone) ?? lent(true), plain: rows.find((r) => !isDone(r)) ?? lent(false) };
  // The samples are read before a row changes: a copy of each, so a row that turns keeps the look it gives.
  const kept = { done: sample.done === null ? null : { ...sample.done, row: structuredClone(sample.done.row) }, plain: sample.plain === null ? null : { ...sample.plain, row: structuredClone(sample.plain.row) } };
  for (const r of rows) {
    const target = targetOf(r.id);
    const granted = view.granted.includes(r.id);
    const done = granted ? target : view.done[r.id];
    // With a lookup whose sibling has not come yet a row with no sample keeps its composed look until the screen is laid again.
    if ((granted ? kept.done : kept.plain) !== null || other === undefined) wear(r, granted, kept);
    const dye = rewardOf(r.id);
    if (swatches[dye]) {
      const chip = named([r.row], `PLACEHOLDER ART OWED: swatch ${dye}`);
      if (chip?.box) Object.assign(chip, swatch(dye, chip.box));
    }
    const counted = part(r, 'count');
    if (counted !== null) counted.vars = { ...counted.vars, done: done === undefined ? NO_VALUE : count(done), count: count(target) };
    const fill = part(r, 'bar fill');
    if (fill !== null) fill.amount = share(done ?? 0, target);
    const task = part(r, 'words 2');
    if (task !== null && task.vars !== undefined) task.vars = { ...task.vars, count: count(target) };
    const name = part(r, 'words 1');
    if (name !== null && name.name_id !== undefined) name.name_id = r.id;
    const reward = part(r, 'reward');
    if (reward !== null && reward.name_id !== undefined) reward.name_id = rewardOf(r.id);
  }
  showChosen(elements, view, rows, other);
  const tally = named(elements, 'count');
  if (tally !== null) tally.vars = { ...tally.vars, granted: count(view.granted.length), total: count(rows.length) };
}

export const bind: Binder = codexHead((elements, ctx) => {
  // The title of the short header stands in the middle of its room (src/ui/head-room.ts).
  titleInRoom(elements);
  show(elements, viewIn<AchievementsView>(ctx) ?? shownView(), ctx.sibling === undefined ? undefined : (moment) => ctx.sibling!(moment)?.elements ?? null);
  // Every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts: arm, star, arm
  // mirrored in the rule's own box), last, so that what is taken from
  // another moment's file wears it too.
  layPointedRules(elements);
});

/**
 * A press on the Achievements (src/ui/road.ts). A tab; a task's row (the row is chosen and its panel shows it).
 * Null for what is no control of the tab.
 */
export function press(view: AchievementsView, control: string): Step<AchievementsView> | null {
  const tab = tabStep(view, control, screens[0]);
  if (tab !== null) return tab;
  const task = achievementIds().find((id) => controlOf(`${ROW}${nameOf(id)}`) === control);
  return task === undefined ? null : { kind: 'stay', view: { ...view, chosen: task } };
}
