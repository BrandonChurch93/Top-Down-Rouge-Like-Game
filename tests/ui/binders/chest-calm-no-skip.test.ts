// The calm frame of the chest's show holds no Skip (kit/addenda/030-the-chests-show.md, rule 10: "Reduce Motion.
// No moment moves. The chest stands as the calm open-chest frame, which fades ... into the next decision"; rule
// 8: "the plated Skip button stands on every moving moment"). The lead's row of Dec 6, 2026, 11:54 AM MT: "the
// calm frame of the chest's show (Reduce Motion ...) draws the Skip of chest_open's file, and rule 10's calm
// frame has none (a press there cuts nothing). Your binder, part is given".
//   1. On the calm frame (the app's word of the show names the part `calm`) no Skip is shown, in every family
//      and Text size, on the run's first chest and on a later one; the chest, the title and the gold stand.
//   2. The same files as a moving part (the lid opens), and with no word of the show, keep their Skip.
// No number of the game and no English is typed: the chest is the one the rules open on a first ride.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Modules, Sim, State } from '../../../src/sim/index';
import { kids } from '../../../src/ui/bind';
import { bind, chestOf, showMoment } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { FIRST } from '../../../src/ui/binders/teach_captions';
import { standInPart } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { G2_READS_FILES_MS, carried } from './g2-kit';
import type { Carried } from './g2-kit';

const SEED = 1;
const SCREEN = 'chest';
const KEY_SKIP = 'run.chest.skip';
const KEY_TITLE = 'run.chest.title';
const KEY_GOLD = 'run.chest.gold';
const CALM: ShowPart = 'calm';
const LID: ShowPart = 'lid';

/** A first ride whose first tick drops a chest under the rider: the rules open it, and its show stands (the stage `reveal`). */
function opened(): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  return sim;
}

type Given = RunUi & { chestShow?: (ShowAt & { part?: ShowPart }) | null };
const given = (part: ShowPart | null): Given => ({ ...freshRunUi(), ...(part === null ? {} : { chestShow: { part, locked: 0, gold: null } }) });
const filesOf = (moment: string): Carried[] => carried(SCREEN).filter((c) => c.moment === moment);
function bound(state: State, file: LayoutFile, ui: Given): LayoutElement[] {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: SCREEN, state, ui, file });
  return elements;
}
/** Everything a bound file shows: a thing not shown shows nothing of what it holds. */
function shown(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.hidden === true) return; out.push(el); for (const k of kids(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}
const says = (elements: LayoutElement[], key: string): number => shown(elements).filter((el) => el.text_key === key).length;
/** The piece an element is drawn as: its part, else the kit's piece its picture stands in for (src/ui/compose.ts `standInPart`). */
const anyCut = (): boolean => true;
const pieceOf = (el: LayoutElement): string | undefined => el.part ?? standInPart(el.picture, anyCut);
/** The chest by the name the carried file gives it: the piece an element of its own stands in for, as the binder finds a file's chest. */
const chestsOf = (file: LayoutFile): string[] => file.elements.filter((el) => el.part === undefined).map(pieceOf).filter((piece): piece is string => piece !== undefined);
const stands = (elements: LayoutElement[], piece: string): number => shown(elements).filter((el) => pieceOf(el) === piece).length;

describe('the calm frame of the chest\'s show', () => {
  let sim: Sim;
  let later: State;
  beforeAll(async () => {
    await widths();
    sim = opened();
    later = structuredClone(sim.state);
    later.stats.chests += FIRST;
  }, G2_READS_FILES_MS);
  const calm = (): Carried[] => filesOf(showMoment(CALM, chestOf(sim.state)!));

  it('NO SKIP on the calm frame: in every family and Text size, on the first chest and on a later one; the title and the gold stand', () => {
    const faults: string[] = [];
    const files = calm();
    expect(files.length).toBeGreaterThan(FIRST);
    for (const c of files) {
      const chests = chestsOf(c.file);
      if (chests.length !== FIRST) faults.push(`${c.name}: the carried file names ${chests.length} chests`);
      for (const [which, state] of [['the first chest', sim.state], ['a later chest', later]] as const) {
        const elements = bound(structuredClone(state), c.file, given(CALM));
        const skips = says(elements, KEY_SKIP);
        if (skips > 0) faults.push(`${which}, ${c.name}: ${skips} Skip shown on the calm frame`);
        if (says(elements, KEY_TITLE) !== FIRST) faults.push(`${which}, ${c.name}: ${says(elements, KEY_TITLE)} titles`);
        if (says(elements, KEY_GOLD) !== FIRST) faults.push(`${which}, ${c.name}: ${says(elements, KEY_GOLD)} gold figures`);
        for (const chest of chests) if (stands(elements, chest) !== FIRST) faults.push(`${which}, ${c.name}: ${stands(elements, chest)} of ${chest} shown`);
      }
    }
    console.log(`the calm frame: ${files.length} files, each on the first chest and a later one; ${faults.length} faults`);
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('THE SAME FILES KEEP THEIR SKIP as a moving part (the lid) and with no word of the show', () => {
    expect(showMoment(LID, chestOf(sim.state)!)).toBe(showMoment(CALM, chestOf(sim.state)!));
    const faults: string[] = [];
    for (const c of calm()) {
      for (const [which, ui] of [['the lid', given(LID)], ['no word of the show', given(null)]] as const) {
        const skips = says(bound(structuredClone(sim.state), c.file, ui), KEY_SKIP);
        if (skips !== FIRST) faults.push(`${which}, ${c.name}: ${skips} Skip shown`);
      }
    }
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);
});
