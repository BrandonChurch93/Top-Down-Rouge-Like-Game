// THE PLAY PROOF OWNS NO RIDER THAT ANSWERS A CHEST'S CHOICE WITH ANOTHER CHOICE THAN THE FIRST (row O3074, the
// keeper's of Dec 11, 2026, 4:21 AM MT; found by a read of bots/policy.ts beside the rows O2926, O2995 and
// O2997, then measured here).
//
// THE PLAN. game-plan/rulings/LR487.md l.213 (f), of a hand and, by the lead's ruling of Dec 10, 2026, 8:06 PM
// MT, of the chest's choice "in every cell that is one open": "The first choice is open when the hand arrives.
// A tap on a closed choice opens it; a tap on the open one takes it [...]; with a controller or keys, moving
// the focus opens and confirm takes." So a choice that is not the first is taken by another way than the
// first: it is opened, then taken. The plan holds no line that says which choice a rider of the play proof
// takes; what is asked below is the row's.
//
// THE PROOF AS BUILT (READ). Its one rider that reads the page's state is `window.__proofRider`, bundled from
// the text of tools/playproof.mjs `liveRiderEntry`: bots/policy.ts `decide` over the page's state, the answer
// to a chest's choice given its place among the choices on show; `playRoute` presses the card of that place.
// bots/policy.ts `answerChest` answers `chest.choices[0]`, whatever the seed and however many changes stand
// ready. So every ride of the proof, in every window and by every device, takes the choice that stood open
// when the chest arrived, and none meets a choice opened and then taken: the case of the three rows above is
// ridden by no proof.
//
// WHAT IS ASKED: of the riders the proof owns, started as the proof starts them, on a chest that stands on a
// choice of more changes than one, one at least answers a change that is not the first, and says its place.
// Which rider, by which seed or by which option of the proof, is the cure's pick.
//   THE LIST `RIDERS` below is every way the proof starts a rider that reads the page's state: one today. A
//   cure that gives the proof another rider (an option of its start, a second entry) adds its line to the
//   list; a cure that changes the answer of the one rider adds none. A cure in bots/policy.ts moves what the
//   stored rides were made by, and goes to the lead before it is typed (the keeper's word in the row).
//
// HOW IT IS SAID HERE. No page is opened and no browser is run. The rider is the proof's own text, written
// where the proof writes it (tools/playproof.mjs `riderDir`, under out/work, removed after) and loaded as it
// stands; his facts are read as `buildLiveRider` reads them; his seeds are the gate's (`--gate`: "the model's
// seeds from its first"). The page's part is played by the rules themselves (createSim, the first ride's
// start, the real modules): the four calls of the frame interface the rider makes are answered from the
// rules' own state. The chest is made as tests/app/closed-choice.ts makes it on the heads of row O2926: both
// parents of a fusion whose parents are always open at the rank cap, the partner relic of one parent or of
// both, and an elite's chest dropped under the rider at the first tick; its reveal is skipped by the press the
// proof makes itself (`chestOwnPress`: a `skip`). WRITTEN BY THE TEST: the enemies' module makes no enemy and
// grants and drops as said; nothing else. No name and no number of the game is typed.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { CHEST_CHOICES, liveRiderEntry, riderDir, riderStartOf } from '../../tools/playproof.mjs';
import * as bots from '../../bots/index';
import { fusions, settingNumber } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import type { ChestOverlay, Ctx, DataId, InputBody, Modules, Sim, State } from '../../src/sim/index';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: each test steps the real loop to a chest's choice once a seed (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: at least 240,000 for a test that rides the real loop).
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS, hookTimeout: REAL_LOOP_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8');
const data = buildData();
const start = firstRideStart(data);

/** The first tick of the rules, at which the test's chest is dropped. */
const FIRST = 1;
/** The place of the choice that stands open when the chest arrives: the first. */
const FIRST_PLACE = 0;
/** No answer. */
const NONE = 0;
/** How many steps a ride may take to its chest's choice: the steps of the level's own length, no number typed. */
const TO_CHOICE = Math.round(bots.levelFactsOf(start.level, data).lengthS * data.stepHz);

const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
/** The lots of ready changes: two (the first parent's evolution and the fusion), and more (the second parent's evolution too). */
const LOTS = [{ name: 'two changes', relics: [PARENT_A] }, { name: 'more than two', relics: [PARENT_A, PARENT_B] }] as const;
type Lot = (typeof LOTS)[number];

/** The rules of the game, whole, with no enemy made and an elite's chest dropped under the rider at the first tick: both parents at the rank cap, and the relic of each parent the lot names. */
function modulesOf(lot: Lot): Modules {
  const base = buildModules();
  return {
    ...base,
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const parent of [PARENT_A, PARENT_B]) {
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
          if ((lot.relics as readonly DataId[]).includes(parent)) ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}

const chestOf = (state: State): ChestOverlay | null => (state.run.overlay !== null && state.run.overlay.kind === 'chest' ? state.run.overlay : null);
/** The proof's own press on a reveal that still plays (tools/playproof.mjs `chestOwnPress`: the screen's Skip). */
const SKIP: InputBody = { type: 'skip' };

/** A ride of the rules stepped on until its chest stands on its choice and takes a press; the reveal is skipped. */
function toChoice(seed: number, lot: Lot): Sim {
  const sim = createSim(structuredClone(start), seed, bots.CAP_ROW, modulesOf(lot), { data });
  const waits = (): boolean => { const chest = chestOf(sim.state); return chest === null || chest.stage !== 'choice' || sim.state.run.gateTick < chest.inputFrom; };
  for (let n = 0; n < TO_CHOICE && waits(); n++) sim.step(chestOf(sim.state)?.stage === 'reveal' ? [SKIP] : []);
  const chest = chestOf(sim.state);
  expect(chest?.stage, `seed ${seed}, ${lot.name}: the chest stands on its choice`).toBe('choice');
  expect(sim.state.run.gateTick, `seed ${seed}, ${lot.name}: the choice takes a press`).toBeGreaterThanOrEqual(chest!.inputFrom);
  expect(chest!.choices.length, `seed ${seed}, ${lot.name}: the lot's changes stand ready, more than one`).toBeGreaterThan(lot.relics.length);
  return sim;
}

/** What the proof's rider says: the steps he let pass and what his device would send (tools/playproof.mjs `liveRiderEntry`, `ride`). */
interface Said { taken: number; inputs: (InputBody & { position?: number })[] }
interface ProofRider { start(o: Record<string, unknown>): void; ride(max: number): Said }
/** The page as the rider reads it: the four calls of the frame interface he makes (src/capture/game-interface.ts), answered from the rules' own state. */
interface Page { showcase: { gameState(): State | null; screen(): { id: string; moment: string }; clock(): object | null; advanceUntil(steps: number): void }; __proofRider?: ProofRider }
let sim: Sim | null = null;
const page: Page = {
  showcase: {
    gameState: () => sim?.state ?? null,
    screen: () => ({ id: sim?.state.run.overlay?.kind ?? 'none', moment: chestOf(sim!.state)?.stage ?? 'none' }),
    clock: () => (sim === null ? null : { step: sim.state.run.gateTick, tick: sim.state.clock.tick, minute: 0, overlay: sim.state.run.overlay?.kind ?? null, handNo: null, paused: sim.state.run.pause, ended: sim.state.run.end !== null }),
    advanceUntil: (steps) => { for (let n = 0; n < steps; n++) sim!.step([]); },
  },
};

/** The folder the proof bundles its rider in, one of this test's own beside the runs' (removed after). */
const DIR = join(ROOT, `${riderDir()}-choice-rider-test`);
afterAll(() => { rmSync(DIR, { recursive: true, force: true }); vi.unstubAllGlobals(); });

/** The proof's rider, loaded from the proof's own text as it stands. */
async function proofRider(): Promise<ProofRider> {
  if (page.__proofRider === undefined) {
    mkdirSync(DIR, { recursive: true });
    const entry = join(DIR, 'entry.ts');
    writeFileSync(entry, liveRiderEntry(relative(DIR, ROOT).split('\\').join('/')) as string);
    vi.stubGlobal('window', page);
    await import(/* @vite-ignore */ entry);
  }
  expect(typeof page.__proofRider?.ride, 'the proof\'s text makes its rider').toBe('function');
  return page.__proofRider!;
}

/** The facts the proof starts its rider with (tools/playproof.mjs `buildLiveRider`), read as it reads them. */
const facts = {
  score: bots.readCardScore(read(bots.MODEL_FILE)).value,
  recipes: bots.readRecipes(read(bots.SYSTEMS_FILE), read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value,
  lord: bots.levelFactsOf(start.level, data).lord,
};
/** The seeds the gate rides (tools/playproof.mjs `main`, --gate: the model's seeds from its first). */
const model = bots.readModelSeeds(read(bots.MODEL_FILE)).value;
const SEEDS = Array.from({ length: model.seeds }, (_, i) => model.from + i);

/**
 * Every way the proof starts a rider that reads the page's state (tools/playproof.mjs `playRoute`:
 * `window.__proofRider.start({ ...live.facts, seed })`). A cure that gives the proof another rider adds its
 * line here.
 */
const RIDERS: { name: string; start(rider: ProofRider, seed: number): void }[] = [
  { name: 'the state-reading rider', start: (rider, seed) => rider.start({ ...facts, seed }) },
  // THE CURE'S LINE (row O3074, the tools' builder; the list is lent by its file's head): the same rider started
  // as `playRoute` starts him under `--live --chest-choice last` (tools/playproof.mjs, riderStartOf, CHEST_CHOICES).
  { name: 'the state-reading rider told the last change (--chest-choice last)', start: (rider, seed) => rider.start(riderStartOf({ facts, chestChoice: CHEST_CHOICES.at(-1) }, seed)) },
];

/** The places the proof's riders answered on a lot's chest, one a rider and a seed, each checked against the choices on show. */
async function placesAnswered(lot: Lot): Promise<{ rider: string; seed: number; place: number; of: number }[]> {
  const rider = await proofRider();
  const out: { rider: string; seed: number; place: number; of: number }[] = [];
  for (const way of RIDERS) {
    for (const seed of SEEDS) {
      sim = toChoice(seed, lot);
      const choices = [...chestOf(sim.state)!.choices];
      way.start(rider, seed);
      const said = rider.ride(FIRST);
      const at = `${way.name}, seed ${seed}, ${lot.name}`;
      expect(said.inputs.map((i) => (i.type === 'prompt' ? i.prompt : i.type)), `${at}: he answers the choice at once`).toEqual(['chestChoice']);
      const answer = said.inputs[FIRST_PLACE] as { choice: DataId | null; position: number };
      // The answer is a change on show, and the place he says is that change's: the card the proof presses.
      expect(answer.choice === null ? [] : [choices.indexOf(answer.choice)], `${at}: his answer ${String(answer.choice)} is pressed at its place`).toEqual([answer.position]);
      out.push({ rider: way.name, seed, place: answer.position, of: choices.length });
    }
  }
  return out;
}

describe('the play proof\'s riders on a chest\'s choice of more changes than one', () => {
  for (const lot of LOTS) {
    it(`answer a change that is not the first, one of them at least: ${lot.name}`, async () => {
      const places = await placesAnswered(lot);
      expect(places.length, 'a rider and a seed each').toBe(RIDERS.length * SEEDS.length);
      const other = places.filter((p) => p.place !== FIRST_PLACE).length;
      expect(other, `${lot.name}: of ${places.length} answers (${RIDERS.length} of the proof's riders, the gate's ${SEEDS.length} seeds from ${Math.min(...SEEDS)} to ${Math.max(...SEEDS)}; a chest of ${[...new Set(places.map((p) => p.of))].join(' or ')} changes) the count that name another change than the first`).toBeGreaterThan(NONE);
    });
  }
});
