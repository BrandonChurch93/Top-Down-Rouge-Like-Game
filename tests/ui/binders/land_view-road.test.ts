// The Land view's reducer and the view it shows: the level picked, the lane up to the level to win next, and
// START. Every expectation is read from the data or from the layouts as carried: a composed moment is a view.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { buildData, levelId } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { clockText, each, kids, named } from '../../../src/ui/bind';
import { BINDERS } from '../../../src/ui/bound';
import type { LayoutElement } from '../../../src/ui/layouts';
import { LOCK, START, bind, featuredKey, frontierOf, isOpenLevel, momentOf, press, screens, sealControl, show, viewOf } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import { emptyKept, levelName } from '../../../src/ui/binders/g2/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { FAMILIES, boundOf, carried, look, plain, pressable, ruled, unanswered, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const LAND = levels[NONE]!;
const ALL = LAND.levels.map((l) => l.level);
const sealsOn = (elements: LayoutElement[]): { level: number; seal: LayoutElement }[] =>
  [...each(elements)].flatMap((seal) => { const m = /^seal (\d+)$/.exec(seal.name); return m === null ? [] : [{ level: Number(m[ONE]), seal }]; });
const ringOn = (elements: LayoutElement[]): string | undefined => [...each(elements)].find((el) => el.name.startsWith('selected ring'))?.name;
/**
 * The view a composed moment shows, read off its file: a seal with a tick is a level won; a line of the longest
 * ride and a bar of the lord's best are the level's records (row O2012), the clock in the wave clock's ticks.
 */
function viewOn(elements: LayoutElement[]): LandView {
  const all = [...each(elements)];
  const title = all.find((el) => el.text_key === 'menu.map.land_name')!.vars!['land_caps'];
  const level = Number(all.find((el) => el.text_key === 'menu.land.level')!.vars!['level']);
  const clock = all.find((el) => el.text_key === 'menu.land.longest')?.vars?.['clock'];
  const share = all.find((el) => el.name === 'best lord fight bar fill')?.amount;
  let ticks = NONE;
  if (clock !== undefined) while (clockText(ticks) !== clock) ticks += ONE;
  return {
    gold: plain(named(elements, 'wallet')!.text!),
    land: levels.find((l) => l.name.toUpperCase() === title)!.code!,
    level,
    cleared: sealsOn(elements).filter(({ seal }) => kids(seal).some((k) => k.name.endsWith(' tick'))).map((s) => s.level),
    ...(clock === undefined ? {} : { longest: { [level]: ticks } }),
    ...(share === undefined ? {} : { lordBest: share }),
  };
}
/**
 * The view a carried file shows. A file of the planning is one save: its lane tells the view. A file of the
 * build of a level that holds a weapon (pipeline/compose/moments/land_view.py, not approved) keeps the lane of
 * the planning's save, so that every file of the screen has one lane, under the panel of that save further on:
 * its lane tells another moment than its own, and its panel tells the view: the level won where it says so,
 * else the level to win.
 */
const ROWS = 'level panel rows';
const WON = 'menu.land.cleared';
const oneSave = (of: Carried): boolean => momentOf(viewOn(of.file.elements)) === of.moment;
function viewBy(of: Carried): LandView {
  const view = viewOn(of.file.elements);
  if (oneSave(of)) return view;
  const won = [...each(of.file.elements)].some((el) => el.text_key === WON);
  return { ...view, cleared: ALL.filter((n) => (won ? n <= view.level : n < view.level)) };
}
/**
 * A carried file as it stands, with the one blank the composing does not give it: the lock line's `level`, the
 * level before the one shown in its land (the lead's rulings of Dec 6, 2026, 2:12 to 2:41 AM MT; the binder's
 * `LOCK`). With words that name no blank the line reads as the file's own.
 */
function owed(elements: LayoutElement[], view: LandView): LayoutElement[] {
  const out = structuredClone(elements);
  const order = levels.find((l) => l.code === view.land)!.levels.map((l) => l.level);
  for (const el of each(out)) if (el.text_key === LOCK) el.vars = { ...el.vars, level: order[order.indexOf(view.level) - ONE] ?? view.level };
  return out;
}
const shown = (elements: LayoutElement[], view: LandView): LayoutElement[] => { const out = structuredClone(elements); show(out, view); return out; };
const DEAD: Record<string, string> = { back: 'Back leaves the Land view for the World Map, the same land picked: the road\'s to take (a null)' };
const NEW: LandView = { gold: NONE, land: LAND.code!, level: ALL[NONE]!, cleared: [] };

describe('the Land view shown from a view of the road', () => {
  it('each composed moment is its own view shown: the wallet, the level\'s panel, the lane', () => {
    expect(FILES.length).toBeGreaterThan(NONE);
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    let [one, two] = [NONE, NONE];
    for (const of of FILES) {
      const view = viewBy(of);
      expect(momentOf(view), of.name).toBe(of.moment);
      const bound = boundOf(bind, SCREEN, of, view);
      if (oneSave(of)) { one += ONE; expect(look(bound), of.name).toEqual(look(ruled(owed(of.file.elements, view)))); continue; }
      // A file of the build: its rows and what no other file holds are its own, as it stands; all else, the
      // lane with it, is what a file of one save shows of the same view in the same window at the same Text size.
      two += ONE;
      const twin = FILES.find((f) => f.family === of.family && f.size === of.size && oneSave(f))!;
      const theirs = new Map(boundOf(bind, SCREEN, twin, view).map((el) => [el.name, el]));
      const own = new Map(ruled(owed(of.file.elements, view)).map((el) => [el.name, el]));
      for (const el of bound) {
        const from = el.name !== ROWS && theirs.has(el.name) ? theirs.get(el.name)! : own.get(el.name)!;
        expect(look([el]), `${of.name}: ${el.name}`).toEqual(look([from]));
      }
    }
    // Files of one save and files of the build are both read, and every file is one or the other (since row
    // O2012 the build's are as many as the planning's: its two files of a level's records came with it).
    expect(one).toBeGreaterThan(NONE);
    expect(two).toBeGreaterThan(NONE);
    expect(one + two).toBe(FILES.length);
  });
  it('a pick, of a locked level too, moves the ring and the panel and nothing of the lane\'s states; a level won moves the knight\'s level on', () => {
    for (const of of FILES) {
      const view = viewOn(of.file.elements), frontier = frontierOf(view);
      for (const level of ALL) {
        const made = shown(of.file.elements, { ...view, level });
        expect(ringOn(made), `${of.name} ${level}`).toBe(`selected ring (seal ${level})`);
        expect([...each(made)].find((el) => el.text_key === 'menu.land.level')!.vars, of.name).toEqual({ level });
        expect(sealsOn(made).map((s) => s.seal.state), of.name).toEqual(sealsOn(of.file.elements).map((s) => s.seal.state));
      }
      const won = shown(of.file.elements, { ...view, cleared: [...view.cleared, frontier] });
      const states = sealsOn(of.file.elements).map((s) => s.seal.state);
      expect(sealsOn(won).map((s) => s.seal.state), of.name).toEqual(sealsOn(won).map((s) => (s.level <= frontier ? states[NONE] : s.level === frontier + ONE ? states[frontier - ONE] : states[states.length - ONE])));
    }
  });
});

describe('the road of the Land view', () => {
  it('keeps the replay ring but retires the frontier knight after the last seal is won', () => {
    const level = ALL.at(-2)!;
    const replay = { ...NEW, level, cleared: ALL };
    const file = FILES.find(f => f.moment === momentOf(replay))!.file;
    const knight = (lane: LayoutElement[]) => lane.filter(el => el.name.startsWith('knight ') && !el.hidden);
    const before = shown(file.elements, { ...replay, cleared: ALL.slice(0, -1) });
    expect(knight(before).some(el => el.name.startsWith('knight marker'))).toBe(true);
    const after = shown(file.elements, replay);
    expect(knight(after)).toEqual([]);
    expect(ringOn(after)).toBe(`selected ring (seal ${level})`);
    expect(press(replay, START)).toMatchObject({ screen: OPENS.loadout, with: { level: levelName(replay.land, level) } });
  });
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const of of FILES.filter((f) => f.family === family)) {
      const view = viewBy(of);
      const controls = pressable(of.file, shown(of.file.elements, view));
      expect(controls.length, of.name).toBeGreaterThan(NONE);
      expect(unanswered(controls, (id) => press(view, id), DEAD), of.name).toEqual([]);
      // Every seal is live: the frame leaves a locked seal its pointer (src/ui/compose.ts: `locked` is dimmed for the look and is no off state), and its press picks the locked level.
      expect(controls.filter((id) => ALL.some((n) => id === sealControl(n))).sort(), of.name).toEqual(ALL.map(sealControl).sort());
      for (const n of ALL.filter((l) => !isOpenLevel(view, l))) expect(press(view, sealControl(n)), of.name).toEqual({ kind: 'stay', view: { ...view, level: n } });
    }
  });
  it('a level is named as the rules name it', () => {
    for (const land of levels) for (const l of land.levels) expect(levelName(land.code!, l.level)).toBe(levelId({ land: land.number, level: l.level }));
  });
  it('a seal picks its level, a locked one too: the moment is then the locked level\'s, with the lock line and no START', () => {
    const [first, second, third] = ALL as [number, number, number];
    expect(press(NEW, sealControl(first))).toEqual({ kind: 'stay', view: NEW });
    expect(press(NEW, sealControl(second))).toEqual({ kind: 'stay', view: { ...NEW, level: second } });
    const won: LandView = { ...NEW, cleared: [first], level: second };
    expect(frontierOf(won)).toBe(second);
    expect(press(won, sealControl(first))).toEqual({ kind: 'stay', view: { ...won, level: first } });
    const locked = { ...won, level: third };
    expect(press(won, sealControl(third))).toEqual({ kind: 'stay', view: locked });
    expect(momentOf(won)).toBe('level_open');
    // A level won that has a featured event stands on the build's file of a level won, which holds the event's
    // row (the lead's ruling of Dec 8, 2026, 7:49 AM MT, LR129; tests/ui/binders/land_view-event.test.ts).
    expect(featuredKey(buildData().level(levelName(won.land, first) as LevelData['id']))).not.toBeNull();
    expect(momentOf({ ...won, level: first })).toBe('level_cleared_found_not_approved');
    expect(momentOf(locked)).toBe('level_locked');
    expect(press(locked, START)).toBeNull();
    // The composed moment of a locked level holds the lock line and no START; the other two hold START and no lock line.
    for (const of of FILES) {
      const keys = [...each(of.file.elements)].map((el) => el.text_key);
      expect([keys.includes('menu.land.level_lock'), keys.includes(START)], of.name).toEqual([of.moment === momentOf(locked), of.moment !== momentOf(locked)]);
    }
    expect(FILES.filter((f) => f.moment === momentOf(locked)).length).toBe(FILES.filter((f) => f.moment === momentOf(won)).length);
    // No part of a land that is not there is a pick.
    expect(press(won, sealControl(ALL.length + ONE))).toBeNull();
  });
  it('START opens the Loadout with the level picked, as the rules name it; not on a level that is not open; Back and another screen\'s control are not taken', () => {
    expect(press(NEW, START)).toEqual({ kind: 'open', view: NEW, screen: OPENS.loadout, with: { level: levelName(NEW.land, NEW.level) } });
    expect(BINDERS[OPENS.loadout]).toBeDefined();
    expect(press({ ...NEW, level: ALL[ONE]! }, START)).toBeNull();
    // A level won picked again: START rides that level, not the level to win next.
    const again: LandView = { ...NEW, cleared: [ALL[NONE]!], level: ALL[NONE]! };
    expect(frontierOf(again)).toBe(ALL[ONE]);
    expect(press(again, START)).toEqual({ kind: 'open', view: again, screen: OPENS.loadout, with: { level: levelName(again.land, ALL[NONE]!) } });
    for (const id of [...Object.keys(DEAD), 'menu.common.cancel']) expect(press(NEW, id)).toBeNull();
  });
  it('the view of an account: its wallet, the land the opener names or the land of the level to win next, its levels won, the pick kept while it is a level of the land', () => {
    const empty = emptyKept();
    expect(viewOf(empty)).toEqual(NEW);
    const next = levels[ONE]!, some = ALL.slice(NONE, ALL.length - ONE);
    const account = { ...empty, gold: ALL.length, clears: { [LAND.code!]: some } };
    expect(viewOf(account)).toEqual({ gold: account.gold, land: LAND.code, level: ALL[ALL.length - ONE], cleared: some });
    expect(viewOf(account, { land: LAND.code!, level: ALL[NONE]! }).level).toBe(ALL[NONE]);
    // A land under its lord: the opener names it, nothing of it is won; a locked level picked stays the pick, a level the land has not is none.
    expect(viewOf(account, { land: next.code! })).toEqual({ gold: account.gold, land: next.code, level: next.levels[NONE]!.level, cleared: [] });
    expect(viewOf(account, { land: next.code!, level: next.levels[ONE]!.level }).level).toBe(next.levels[ONE]!.level);
    expect(viewOf(account, { land: next.code!, level: next.levels.length + ONE }).level).toBe(next.levels[NONE]!.level);
    // Every level won: the last stays the pick, and every seal is open.
    const whole = viewOf({ ...empty, clears: { [LAND.code!]: ALL } }, { land: LAND.code! });
    expect(whole.level).toBe(ALL[ALL.length - ONE]);
    expect(ALL.every((n) => isOpenLevel(whole, n))).toBe(true);
    expect(viewOf(empty, { land: '' }).land).toBe(LAND.code);
  });
});
