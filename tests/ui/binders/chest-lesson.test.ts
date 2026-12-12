// The first chest's lesson on the show (kit/addenda/030-the-chests-show.md, rule 13: "`run.teach.first_chest`
// stands through the moving moments of the first chest, where Skip is (LR313), and its composed moment
// `teach_first_chest_reveal` is carried with the show"; game-plan/GAME-PLAN-text.md l.118: "First chest opened,
// on the reveal, where Skip is (LR313)"). The lead's row of Dec 6, 2026, 10:47 AM MT: "the first chest's lesson
// plate (rule 13) is laid by nothing: a row of the second screens helper (G2) for the plate and of the apps
// builder for the moment it is asked".
//   1. On every moving part of the first chest's show, in the four families at the three Text sizes, one lesson
//      plate stands with the lesson's words: over Skip, from Skip's left edge, inside the window, on no word,
//      card or item of the chest, its words whole in their box. Where a part's cards stand in the plate's
//      place (the peak, on the phones at the larger Text sizes) the cards stand whole and no plate is laid:
//      never on the parts before the peak, and on the peak only where a card does stand there.
//   2. No plate: a lesson the account has seen, a later chest, a ride whose app gives no lesson facts or no
//      word of the show, the calm frame of Reduce Motion (rule 10: "No moment moves"), and the summary.
//   3. What the app asks (the moment the lesson is asked is the app's): `firstChestLesson` answers the lesson
//      on the moving parts and null in each case of 2; a plate is carried for every family and Text size.
//   4. The record of the carried plates equals its source (skipped where the source's files are not on hand).
//   5. The script that carries the plates asks the remote for nothing (the lead's order of Dec 6, 2026, 3:07 PM
//      MT, on the red of tests/tools/git-reads.test.ts: "the same guard as the test"; tools/lib/git-hold.mjs,
//      "the named paths alone, no lazy fetch"): every call of git it makes carries GIT_NO_LAZY_FETCH.
// No number of the game and no English is typed: the chest is the one the rules open on a first ride.
import '../fit/limit-loop';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Modules, Sim, State } from '../../../src/sim/index';
import { find } from '../../../src/ui/bind';
import { standInPart } from '../../../src/ui/compose';
import { bind, chestFootGap, chestOf, rewardRows, showMoment, summaryMoment } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { firstChestLesson, holdsFirstChestLesson } from '../../../src/ui/binders/g2/first-chest-lesson';
import { CHEST_COLLECT, CHEST_MOMENTS, FIRST, FIRST_CHEST, platesOf } from '../../../src/ui/binders/teach_captions';
import type { LessonPlate } from '../../../src/ui/binders/teach_captions';
import { freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import { ITEM_IDS, itemOf } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { FAMILIES, G2_READS_FILES_MS, carried } from './g2-kit';
import type { Carried } from './g2-kit';

const SEED = 1;
const SCREEN = 'chest';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
const KEY_SKIP = 'run.chest.skip';
const CALM: ShowPart = 'calm';
const PEAK: ShowPart = 'peak';
/** The parts of the show that move, in their order (src/ui/binders/chest.ts, ShowPart). */
const MOVING: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock', 'peak'];

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
/** A file's mode: its owner may read, write and run it, the others read and run (a tool's number, none of the game). */
const OWNER_RUNS = 0o755; // eslint-disable-line @typescript-eslint/no-magic-numbers
/** Whether the commit on hand holds the source's files without asking for them (a sparse clone may not). */
const SOURCE_ON_HAND = ((): boolean => {
  try {
    execFileSync('git', ['cat-file', '-e', `HEAD:research/round7/compose/layouts/teach_captions/${CHEST_MOMENTS.reveal}_${FAMILIES[0]}.json`], { cwd: ROOT, stdio: 'pipe', env: { ...process.env, GIT_NO_LAZY_FETCH: String(FIRST) } });
    return true;
  } catch { return false; }
})();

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

/** What the app gives on a ride beside the rules' state: the lessons' facts, what the save has seen, where the show stands. */
type Given = RunUi & { lesson?: unknown; lessonsSeen?: readonly string[]; chestShow?: (ShowAt & { part?: ShowPart }) | null };
const FACTS = { device: 'touch', paletteDefault: true } as const;
const given = (part: ShowPart | null, more: Partial<Given> = {}): Given => ({
  ...freshRunUi(), lesson: FACTS, lessonsSeen: [], ...(part === null ? {} : { chestShow: { part, locked: 0, gold: null } }), ...more,
});

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const cross = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < right(b) - NEAR && box(b)[X]! < right(a) - NEAR && box(a)[Y]! < bottom(b) - NEAR && box(b)[Y]! < bottom(a) - NEAR;
const filesOf = (moment: string): Carried[] => carried(SCREEN).filter((c) => c.moment === moment);
function bound(state: State, file: LayoutFile, ui: Given): LayoutElement[] {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: SCREEN, state, ui, file });
  return elements;
}
/** The lesson plates a bound file shows. */
const plates = (elements: LayoutElement[]): LessonPlate[] => platesOf(elements).filter((p) => p.plate.hidden !== true && p.lines.some((l) => l.hidden !== true));
/** The window of a file: the layer that dims the run under the chest fills it. */
const windowOf = (elements: LayoutElement[]): LayoutElement => elements.find((el) => el.dim !== undefined && el.dim !== false)!;
const holdsItem = (el: LayoutElement): boolean => find([el], (d) => { const id = d.picture === undefined ? null : itemOf(d.picture); return id !== null && ITEM_IDS.has(id); }) !== null;
const holdsWords = (el: LayoutElement): boolean => find([el], (d) => d.text_key !== undefined || d.text !== undefined || d.name_id !== undefined) !== null;
/** What of the chest stands on the page over the dim: every shown thing that is not pinned to the window (the HUD) and holds words, a card or an item. */
function ofChest(elements: LayoutElement[], but: LayoutElement): LayoutElement[] {
  const from = elements.indexOf(windowOf(elements));
  return elements.filter((el, i) => i > from && el !== but && el.hidden !== true && el.pin === undefined && el.box !== undefined && (holdsWords(el) || holdsItem(el) || rewardRows([el]).length > 0));
}

/** The chest a bound file draws: what stands at its top, not pinned, with a picture that stands in for a piece of the kit. */
const chestIn = (elements: LayoutElement[]): LayoutElement | undefined => elements.find((el) => el.hidden !== true && el.pin === undefined && standInPart(el.picture, () => true) !== undefined);

describe('the first chest\'s lesson on the show', () => {
  let sim: Sim;
  beforeAll(async () => { await widths(); sim = opened(); }, G2_READS_FILES_MS);
  /** The moving parts whose composed moment is carried (the lock's is out of the carry: tests/ui/binders/chest-show.test.ts). */
  const parts = (): ShowPart[] => MOVING.filter((part) => filesOf(showMoment(part, chestOf(sim.state)!)).length > 0);

  it('the chest the rules open on a first ride is the run\'s first, in its show', () => {
    expect(chestOf(sim.state)!.stage).toBe('reveal');
    expect(sim.state.stats.chests).toBe(FIRST);
    expect(parts().length).toBeGreaterThan(FIRST);
  });

  it('THE PLATE STANDS on every moving part of the first chest: one plate with the lesson\'s words, over Skip from Skip\'s left edge, inside the window, on nothing of the chest, its words whole', () => {
    const faults: string[] = [];
    /** The files of the peak whose cards stand in the plate's place. */
    const gaveWay: string[] = [];
    let files = 0;
    for (const part of parts()) {
      for (const c of filesOf(showMoment(part, chestOf(sim.state)!))) {
        files++;
        const at = `${part} ${c.name}`;
        const elements = bound(structuredClone(sim.state), c.file, given(part));
        const shown = plates(elements);
        if (shown.length === 0 && part === PEAK) {
          // No plate on a peak: only where a card stands in the place the plate has on the part before it, or the
          // chest in its file's own box (the lead's ruling of Dec 9, 2026, 10:08 AM MT: at the peak the chest
          // stands by its file's box, whole and clear; tests/ui/binders/chest-peak-own-box.test.ts).
          const before = bound(structuredClone(sim.state), filesOf(showMoment(parts()[parts().indexOf(PEAK) - FIRST]!, chestOf(sim.state)!)).find((b) => b.family === c.family && b.size === c.size)!.file, given(part));
          const place = plates(before)[0]?.plate;
          const chest = chestIn(elements);
          if (place === undefined || !(ofChest(elements, place).some((el) => cross(place, el)) || (chest !== undefined && cross(place, chest)))) faults.push(`${at}: no lesson plate, and neither a card nor the chest stands in its place`);
          else gaveWay.push(c.name);
          continue;
        }
        if (shown.length !== FIRST) { faults.push(`${at}: ${shown.length} lesson plates`); continue; }
        const { plate, lines } = shown[0]!;
        const keys = lines.filter((l) => l.hidden !== true).map((l) => l.text_key);
        if (JSON.stringify(keys) !== JSON.stringify([FIRST_CHEST])) faults.push(`${at}: the plate says ${JSON.stringify(keys)}`);
        if (!elements.includes(plate)) { faults.push(`${at}: the plate lies inside another thing`); continue; }
        const skip = elements.find((el) => el.text_key === KEY_SKIP && el.hidden !== true);
        if (skip === undefined) { faults.push(`${at}: no Skip`); continue; }
        if (Math.abs(box(plate)[X]! - box(skip)[X]!) > NEAR) faults.push(`${at}: the plate begins at ${box(plate)[X]}, Skip at ${box(skip)[X]}`);
        if (bottom(plate) > box(skip)[Y]! + NEAR) faults.push(`${at}: the plate's foot ${bottom(plate)} lies under Skip's top ${box(skip)[Y]}`);
        if (elements.indexOf(plate) < elements.indexOf(skip)) faults.push(`${at}: the plate is drawn before Skip`);
        const win = windowOf(elements);
        if (box(plate)[X]! < box(win)[X]! - NEAR || right(plate) > right(win) + NEAR || box(plate)[Y]! < box(win)[Y]! - NEAR || bottom(plate) > bottom(win) + NEAR) faults.push(`${at}: the plate ${JSON.stringify(box(plate))} leaves the window ${JSON.stringify(box(win))}`);
        for (const el of ofChest(elements, plate)) if (cross(plate, el)) faults.push(`${at}: the plate ${JSON.stringify(box(plate))} lies on ${el.name} ${JSON.stringify(box(el))}`);
        for (const line of lines) {
          const need = needOf(line, c.file);
          if (need === null) faults.push(`${at}: the words are not measured`);
          else if (need.height > box(line)[H]! + NEAR) faults.push(`${at}: the words ask ${need.lines} lines, ${need.height} high, in a box ${box(line)[H]} high`);
          if (right(line) > box(plate)[W]! + NEAR || bottom(line) > box(plate)[H]! + NEAR) faults.push(`${at}: the words' box leaves the plate`);
        }
      }
    }
    console.log(`the first chest's lesson: ${parts().join(', ')}; ${files} files, ${faults.length} faults; the plate gave way to the peak's cards or its chest on ${gaveWay.length}: ${gaveWay.join(', ')}`);
    expect(gaveWay.length).toBeLessThan(files / parts().length);
    expect(files).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('WHAT THE APP ASKS: the lesson stands on every moving part, by its moment and its key, and a plate is carried for every family and Text size', () => {
    for (const part of parts()) {
      expect(firstChestLesson(sim.state, given(part)), part).toEqual({ moment: CHEST_MOMENTS.reveal, keys: [FIRST_CHEST] });
      for (const c of filesOf(showMoment(part, chestOf(sim.state)!))) expect(holdsFirstChestLesson(c.file), c.name).toBe(true);
    }
  }, G2_READS_FILES_MS);

  (SOURCE_ON_HAND ? it : it.skip)('THE RECORD equals its source: the plates as the planning composed them, by src/ui/carry-first-chest-lesson.mjs --check (skipped where the source is not on hand)', () => {
    expect(() => execFileSync('node', ['src/ui/carry-first-chest-lesson.mjs', '--check'], { cwd: ROOT, stdio: 'pipe' })).not.toThrow();
  }, G2_READS_FILES_MS);

  it('THE SCRIPT ASKS THE REMOTE FOR NOTHING: every call of git it makes carries GIT_NO_LAZY_FETCH, read by a git of this test\'s own on its PATH; a file it cannot read it names', () => {
    const dir = mkdtempSync(join(tmpdir(), 'g2-lesson-'));
    try {
      const log = join(dir, 'calls.txt');
      // A git that writes the guard it was given and its words, and gives nothing: the script reads no file by it.
      writeFileSync(join(dir, 'git'), `#!/bin/sh\necho "\${GIT_NO_LAZY_FETCH:-} $*" >> "${log}"\nexit ${String(FIRST)}\n`);
      chmodSync(join(dir, 'git'), OWNER_RUNS);
      // The script is started with no guard of its own: what a call carries, the script gave it.
      const { GIT_NO_LAZY_FETCH: _none, ...env } = process.env;
      const ran = spawnSync(process.execPath, ['src/ui/carry-first-chest-lesson.mjs', '--check'], { cwd: ROOT, stdio: 'pipe', env: { ...env, PATH: `${dir}${delimiter}${process.env.PATH ?? ''}` } });
      const calls = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter((line) => line !== '') : [];
      const bare = calls.filter((line) => !line.startsWith(`${String(FIRST)} `));
      console.log(`chest-lesson: the carrying script made ${calls.length} call(s) of git (none where the tree holds the source), ${bare.length} without the guard${calls.length > 0 ? `; the first: ${calls[0]!}` : ''}`);
      expect(bare, bare.join('\n')).toEqual([]);
      // Where it did call, this git gave it nothing: it ends in a fault and names the file it could not read.
      if (calls.length > 0) {
        expect(ran.status).not.toBe(0);
        expect(ran.stderr.toString()).toContain(`${CHEST_MOMENTS.reveal}_${FAMILIES[0]}.json:`);
      }
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, G2_READS_FILES_MS);

  it('THE PLATE STANDS CLEAR OF THE CHEST AS THE PAGE LAYS IT (the mapper\'s O1869): with the window\'s other files to hand the chest stands on its one foot line; the plate shares no ground with it, and a plate under the chest stands the foot\'s own gap under it', () => {
    const faults: string[] = [];
    const feet = new Map<string, Set<number>>();
    let under = 0;
    const all = carried(SCREEN);
    for (const part of parts()) {
      for (const c of filesOf(showMoment(part, chestOf(sim.state)!))) {
        const own = all.filter((o) => o.family === c.family && o.size === c.size);
        const sibling = (moment: string): LayoutFile | null => own.find((o) => o.moment === moment)?.file ?? null;
        const lay = (ui: Given): LayoutElement[] => {
          const elements = structuredClone(c.file.elements);
          bind(elements, { screen: SCREEN, state: structuredClone(sim.state), ui, file: c.file, sibling });
          return elements;
        };
        const elements = lay(given(part));
        const chest = chestIn(elements);
        if (chest === undefined) continue;
        // ONE FOOT: the chest of a window and Text size ends on one line, the lesson standing or seen, on the
        // parts before the peak; the peak's chest stands by its file's own box (the ruling of Dec 9, 2026, 10:08 AM MT).
        const window = `${c.family}${c.size}`;
        if (part !== PEAK) for (const el of [chest, chestIn(lay(given(part, { lessonsSeen: [FIRST_CHEST] })))]) if (el !== undefined) feet.set(window, (feet.get(window) ?? new Set()).add(bottom(el)));
        const plate = plates(elements)[0]?.plate;
        if (plate === undefined) continue;
        const at = `${part} ${c.name}`;
        if (cross(plate, chest)) faults.push(`${at}: the plate ${JSON.stringify(box(plate))} lies on the chest ${JSON.stringify(box(chest))}`);
        const across = box(plate)[X]! < right(chest) - NEAR && box(chest)[X]! < right(plate) - NEAR;
        if (!across || box(plate)[Y]! < box(chest)[Y]!) continue;
        under++;
        const gap = chestFootGap(c.file, sibling);
        if (!(gap > 0)) faults.push(`${at}: no gap is read`);
        if (box(plate)[Y]! - bottom(chest) < gap - NEAR) faults.push(`${at}: the plate's top ${box(plate)[Y]} stands ${box(plate)[Y]! - bottom(chest)} under the chest's foot ${bottom(chest)}; the gap is ${gap}`);
      }
    }
    for (const [window, lines] of feet) if (lines.size !== FIRST) faults.push(`${window}: the chest ends on ${JSON.stringify([...lines])}`);
    console.log(`the first chest's lesson and the chest: ${under} files hold the plate under the chest; ${faults.length} faults`);
    expect(under).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 16).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('NO PLATE: a lesson seen, a later chest, no lesson facts, no word of the show, the calm frame, the summary', () => {
    const faults: string[] = [];
    const none = (why: string, state: State, c: Carried, ui: Given): void => {
      const shown = plates(bound(state, c.file, ui));
      if (shown.length > 0) faults.push(`${why}, ${c.name}: ${shown.length} lesson plates`);
      if (firstChestLesson(state, ui) !== null) faults.push(`${why}, ${c.name}: the lesson is said to stand`);
    };
    const later = structuredClone(sim.state);
    later.stats.chests += FIRST;
    for (const part of parts()) {
      for (const c of filesOf(showMoment(part, chestOf(sim.state)!))) {
        none('a lesson seen', structuredClone(sim.state), c, given(part, { lessonsSeen: [FIRST_CHEST] }));
        none('a later chest', structuredClone(later), c, given(part));
        const bare = given(part);
        delete bare.lesson;
        none('no lesson facts', structuredClone(sim.state), c, bare);
        none('no word of the show', structuredClone(sim.state), c, given(null));
      }
    }
    for (const c of filesOf(showMoment(CALM, chestOf(sim.state)!))) none('the calm frame', structuredClone(sim.state), c, given(CALM));
    // The summary: the rules' own stage after the show, no part of the show standing.
    const summary = structuredClone(sim.state);
    chestOf(summary)!.stage = 'summary';
    const files = filesOf(summaryMoment(summary, chestOf(summary)!));
    expect(files.length).toBeGreaterThan(0);
    // The summary's own lesson (`run.teach.first_chest_collect`, tests/ui/binders/chest-collect-lesson.test.ts)
    // is out of this case's way as one the account has seen: the reveal's plate is the one held off here.
    for (const c of files) none('the summary', structuredClone(summary), c, given(null, { lessonsSeen: [CHEST_COLLECT] }));
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);
});
