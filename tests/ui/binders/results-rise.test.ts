// A results screen rises (the lead's ruling of Dec 6, 2026, 9:32 AM MT, on "DEFEAT DOES NOT RISE": "a results
// screen rises: by the plan's own line for a screen's coming if SCREENS-run.md has one (name it to me); if it has
// none, the dim eases in over 0.25 s and the panel settles over 0.3 s, and under Reduce Motion both are a plain
// fade of 0.15 s. The same for Victory if it is laid the same way"; game-plan/SCREENS-run.md has no line for the
// coming of Screen 12 or 13, said to the lead; Victory is laid the same way and bound by the same binder).
// A binder has no clock: the app tells how far the coming is as shares (`ui.resultsRise`: the dim's, the panel's,
// and whether a place moves), the lengths are the app's. Held here against shares alone, on the binder as the
// page calls it, in every carried file of the two screens: with no word of the app, or every share whole, the
// screen at rest to the unit, as before this row. No number of the game is typed: the shares are the test's own.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { carried, G2_READS_FILES_MS } from './g2-kit';

const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [, Y] = [0, 1] as const;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** The shares the coming is asked at: none, the whole, and the steps between, the test's own. */
const NONE = 0, WHOLE = 1;
const STEPS = '0123456789'.length;
const SHARES = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
interface Rise { dim: number; panel: number; moves: boolean }
type Ui = ReturnType<ReturnType<typeof makeCore>['ui']>;

function ended(): { state: State; ui: Ui } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}

interface Carried { screen: string; moment: string; family: string; size: string; file: LayoutFile }
let kept: { state: State; ui: Ui; all: Carried[] } | null = null;
function ride(): { state: State; ui: Ui; all: Carried[] } {
  if (kept !== null) return kept;
  const { state, ui } = ended();
  const all: Carried[] = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
  return (kept = { state, ui, all });
}
/** The file bound as the page binds it, the app's word of the coming given (`undefined`: the field is not there). */
function bound(c: Carried, rise?: Rise | null): LayoutElement[] {
  const { state, ui, all } = ride();
  const form = c.moment === RING ? all.find((o) => o.moment === ROWS_FORM && o.family === c.family && o.size === c.size)?.file ?? null : null;
  const elements = structuredClone(c.file.elements);
  const told = (rise === undefined ? ui : { ...ui, resultsRise: rise }) as Ui;
  bindResults(elements, { screen: c.screen, state: structuredClone(state), ui: told, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
  return elements;
}
const at = (c: Carried): string => `${c.screen} ${c.moment} ${c.family}${c.size}`;
const shown = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.hidden !== true);
const light = (el: LayoutElement): number => el.opacity ?? WHOLE;
/** The dim laid over the ended field; a ground or a painting laid to the window's edge; every other thing laid: the panel and what stands on it. */
const isDim = (el: LayoutElement): boolean => el.dim !== undefined && el.dim !== false;
const isGround = (el: LayoutElement): boolean => el.bleed === true && !isDim(el);
const isPanelPart = (el: LayoutElement): boolean => !isDim(el) && !isGround(el);
const topOf = (el: LayoutElement): number => el.box?.[Y] ?? NONE;

describe('a results screen rises: the dim eases in, the panel settles, by the shares the app tells', () => {
  it('AT REST: with no word of the app, a word of none, or every share whole, every carried file of Victory and of Defeat is bound as with no coming, the same elements', () => {
    let files = 0;
    for (const c of ride().all) {
      const rest = bound(c);
      expect(shown(rest).filter(isDim).length, at(c)).toBe(1);
      expect(shown(rest).filter(isPanelPart).length, at(c)).toBeGreaterThan(1);
      expect(bound(c, null), at(c)).toEqual(rest);
      expect(bound(c, { dim: WHOLE, panel: WHOLE, moves: true }), at(c)).toEqual(rest);
      expect(bound(c, { dim: WHOLE, panel: WHOLE, moves: false }), at(c)).toEqual(rest);
      files += 1;
    }
    expect(files).toBeGreaterThan(0);
  }, G2_READS_FILES_MS);

  it('THE FIRST PICTURE: at a share of none the dim has no strength and no part of the panel any light; the panel and all that stands on it lie alike under their rest', () => {
    const faults: string[] = [];
    for (const c of ride().all) {
      const rest = shown(bound(c));
      const first = shown(bound(c, { dim: NONE, panel: NONE, moves: true }));
      expect(first.map((el) => el.name), at(c)).toEqual(rest.map((el) => el.name));
      const lower = new Set<number>();
      first.forEach((el, i) => {
        const was = rest[i]!;
        if (isDim(el)) { if (light(el) > HAIR) faults.push(`${at(c)}: the dim stands at ${light(el)}`); return; }
        // A ground keeps its place; one that is a piece of the kit (the painted knight) has no light yet, the ended field is untouched.
        if (isGround(el)) {
          if (topOf(el) !== topOf(was)) faults.push(`${at(c)}: ${el.name} moved`);
          if (el.part !== undefined ? light(el) > HAIR : light(el) !== light(was)) faults.push(`${at(c)}: ${el.name}, a ground, stands at a light of ${light(el)}`);
          return;
        }
        if (light(el) > HAIR) faults.push(`${at(c)}: ${el.name} stands at a light of ${light(el)}`);
        lower.add(Math.round((topOf(el) - topOf(was)) / HAIR));
      });
      if (lower.size !== 1 || [...lower][0]! <= 0) faults.push(`${at(c)}: the parts of the panel lie ${[...lower].map((n) => n * HAIR).join(', ')} under their rest`);
    }
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('THE COMING: share by share the dim gains strength and the panel light, the panel climbs to its rest and never past it, no part changes its size or its left edge', () => {
    const faults: string[] = [];
    for (const c of ride().all.filter((o) => o.size === '')) {
      const rest = shown(bound(c));
      let before: { dim: number; panel: number; under: number } | null = null;
      for (const share of SHARES) {
        const now = shown(bound(c, { dim: share, panel: share, moves: true }));
        const dim = light(now.find(isDim)!) / light(rest.find(isDim)!);
        const parts = now.map((el, i) => ({ el, was: rest[i]! })).filter(({ el }) => isPanelPart(el));
        const panel = Math.min(...parts.map(({ el, was }) => light(el) / light(was)));
        const under = Math.max(...parts.map(({ el, was }) => topOf(el) - topOf(was)));
        for (const { el, was } of parts) if (el.box !== undefined && (el.box[0] !== was.box![0] || el.box[2] !== was.box![2] || el.box[3] !== was.box![3])) faults.push(`${at(c)} at ${share}: ${el.name} is not the size or at the left edge it rests at`);
        if (under < -HAIR) faults.push(`${at(c)} at ${share}: the panel stands ${-under} over its rest`);
        if (before !== null && (dim < before.dim - HAIR || panel < before.panel - HAIR || under > before.under + HAIR)) faults.push(`${at(c)} at ${share}: the coming goes back (dim ${before.dim} to ${dim}, light ${before.panel} to ${panel}, under ${before.under} to ${under})`);
        if (share > NONE && share < WHOLE && !(dim > HAIR && dim < WHOLE - HAIR && panel > HAIR && panel < WHOLE - HAIR && under > HAIR)) faults.push(`${at(c)} at ${share}: on the way the dim is ${dim}, the light ${panel}, the panel ${under} under its rest`);
        before = { dim, panel, under };
      }
    }
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('REDUCE MOTION: where the app says no place moves, every part stands at its rest at every share and only the light changes, as with a place moved', () => {
    const faults: string[] = [];
    for (const c of ride().all.filter((o) => o.size === '')) {
      const rest = shown(bound(c));
      for (const share of SHARES) {
        const calm = shown(bound(c, { dim: share, panel: share, moves: false }));
        const moved = shown(bound(c, { dim: share, panel: share, moves: true }));
        calm.forEach((el, i) => {
          if (JSON.stringify(el.box) !== JSON.stringify(rest[i]!.box)) faults.push(`${at(c)} at ${share}: ${el.name} moved`);
          if (Math.abs(light(el) - light(moved[i]!)) > HAIR) faults.push(`${at(c)} at ${share}: ${el.name} has a light of ${light(el)}, with a place moved ${light(moved[i]!)}`);
        });
        if (share < WHOLE && !(light(calm.find(isDim)!) < light(rest.find(isDim)!) - HAIR)) faults.push(`${at(c)} at ${share}: the dim is whole`);
      }
    }
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('THE TWO SHARES ARE TWO: the dim goes by its own share and the panel by its own', () => {
    for (const c of ride().all.filter((o) => o.size === '')) {
      const rest = shown(bound(c));
      const dimOnly = shown(bound(c, { dim: WHOLE, panel: NONE, moves: true }));
      const panelOnly = shown(bound(c, { dim: NONE, panel: WHOLE, moves: true }));
      expect(light(dimOnly.find(isDim)!), at(c)).toBe(light(rest.find(isDim)!));
      expect(Math.max(...dimOnly.filter(isPanelPart).map(light)), at(c)).toBeLessThan(HAIR);
      expect(light(panelOnly.find(isDim)!), at(c)).toBeLessThan(HAIR);
      panelOnly.forEach((el, i) => { if (isPanelPart(el)) expect(el, `${at(c)}: ${el.name}`).toEqual(rest[i]!); });
    }
  }, G2_READS_FILES_MS);
});
