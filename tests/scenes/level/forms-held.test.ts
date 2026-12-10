// The table of the forms a body can be listed in (src/scenes/level/kinds.ts, FORMS_OF_KIND and landBodies;
// table.ts, casesOf) is a PICK of the scene: the data has no such table. The manager's BUILD-33, point 3,
// lets it stand on one condition: "the table is held from the other side by a test with a red control.
// Every pair of body and form that a headless play or a stored ride puts on the field is in the table, and
// a pair outside it turns the test red."
//
// This is that test. It plays, by the rules of today and with no picture:
//   - every stored ride of replays/, by the ride's own start, seed, cap row and inputs, for the ride's own
//     count of steps (the file's hash of the data is not asked: where the data moved since the ride was
//     stored, the play is today's rules on the ride's inputs, a headless play all the same);
//   - a ride of the first level of every land, from the start of a first Ride, by a rider who turns in a
//     circle and takes the first answer of whatever stands open, to its end or to twice a level's length.
// After every step each body on the field is read: its id of the bestiary and its form. Every pair must be
// one the table lists. The red controls: a body put on the field by hand in a form the table does not give
// it is found and named; and no pair of the bestiary outside the table passes the judge.
//
// AND THE LIST OF THE LEVEL (the lead's ruling of Dec 9, 2026, 3:57 AM MT, (1): "a test holds that every
// body the rules of the level can field stands in that list, so the narrowing hides no body a player
// meets"): every pair a ride puts on the field must also be one the list asks with that ride's own level
// in hand (table.ts, casesOf with the level's name). The red control: a body of the land that the level's
// list does not name, put on the field by hand, is found and named.
//
// No number of the game is typed here: the bodies, the forms, the levels and the length are read from the
// data and the rules; the seed of a play, the count of steps between two turns of the rein and the turn are
// the test's own.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, InputEvent, ReplayFile, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { PHASE_1_BODIES, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { ENEMY_FORMS, bodyLook, landBodies } from '../../../src/scenes/level/kinds';
import { casesOf } from '../../../src/scenes/level/table';

const REPLAYS = 'replays';
/** The seed of the test's own plays, the steps between two turns of the rein and the turn, in radians: no numbers of the game. */
const SEED = 7;
const REIN_EVERY = 40;
const REIN_TURN = 0.35;
/** A stored ride of the real rules takes a while to play again: the test's own patience, in milliseconds. */
const PATIENCE_MS = 600_000;

const key = (look: string, form: string): string => `${look} as ${form}`;

/** The table, as the painters' list reads it: every body of every land in each form it can be listed in. */
const TABLE = new Set(casesOf('enemy').map(([look, form]) => key(look, form)));

/** The pairs of body and form seen on a field, by the body as the rules write it: read at every step, so kept cheap. */
type Seen = Map<string, Set<string>>;

/** Reads every body on the field now, gone or not: a body's form may be written after it came. */
function look(state: State, seen: Seen): void {
  for (const e of state.enemies) {
    const forms = seen.get(e.body);
    if (forms === undefined) seen.set(e.body, new Set([e.form]));
    else if (!forms.has(e.form)) forms.add(e.form);
  }
}

/** The pairs seen, by the look the scene lists each body with (kinds.ts, bodyLook). */
function pairsOf(seen: Seen): Set<string> {
  const out = new Set<string>();
  for (const [body, forms] of seen) for (const form of forms) out.add(key(bodyLook(body).id, form));
  return out;
}

/** The pairs the table does not list. */
function outside(pairs: Iterable<string>): string[] {
  return [...pairs].filter((pair) => !TABLE.has(pair)).sort();
}

/** The pairs the list of a level does not ask (table.ts, casesOf with the level's name). */
function outsideLevel(level: string, pairs: Iterable<string>): string[] {
  const list = new Set(casesOf('enemy', level).map(([look, form]) => key(look, form)));
  return [...pairs].filter((pair) => !list.has(pair)).sort();
}

/** The answer to whatever stands open: Rise again at the prompt, the first choice of every other. */
function answer(state: State): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null) return [];
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

/** A stored ride played again headless by its inputs: the pairs it put on the field, and the level it rode. */
function storedRide(name: string): { pairs: Set<string>; level: string } {
  const file = JSON.parse(readFileSync(`${REPLAYS}/${name}`, 'utf8')) as ReplayFile;
  const sim = createSim(file.start, file.seed, file.capRow, buildModules());
  // The inputs of a step are those of its gate tick (src/sim/loop/sim.ts: a step stamps its inputs with the gate's tick).
  const at = new Map<number, InputEvent[]>();
  for (const input of file.inputs) {
    const list = at.get(input.tick);
    if (list) list.push(input);
    else at.set(input.tick, [input]);
  }
  const seen: Seen = new Map();
  const state: State = sim.state;
  for (let step = 0; step < file.steps; step++) {
    sim.step(at.get(state.run.gateTick) ?? []);
    look(state, seen);
  }
  return { pairs: pairsOf(seen), level: String(file.start.level) };
}

/** A ride of a level from the start of a first Ride, by the circling rider: the pairs it put on the field. */
function circlingRide(level: ReturnType<typeof levelId>): Set<string> {
  const sim = createSim({ ...firstRideStart(), level }, SEED, 'computer', buildModules());
  const state: State = sim.state;
  const most = ticksOf(settingNumber('level_length_s')) * 2;
  const seen: Seen = new Map();
  for (let step = 0; step < most && state.run.end === null; step++) {
    const inputs: InputBody[] = answer(state);
    if (step % REIN_EVERY === 0) {
      const angle = (step / REIN_EVERY) * REIN_TURN;
      inputs.push({ type: 'steer', x: Math.cos(angle), y: Math.sin(angle) });
    }
    sim.step(inputs);
    look(state, seen);
  }
  return pairsOf(seen);
}

describe('the table of the forms a body can be listed in, held from the other side (BUILD-33, point 3)', () => {
  const rides = readdirSync(REPLAYS).filter((name) => name.endsWith('.json')).sort();

  it('there are stored rides to play', () => {
    expect(rides.length).toBeGreaterThan(0);
  }, PATIENCE_MS);

  for (const name of rides) {
    it(`every pair of body and form the stored ride ${name} puts on the field is in the table and in the list of its level`, () => {
      const { pairs, level } = storedRide(name);
      // Said in the run's log: what this ride held the table to.
      console.info(`forms-held: ${name}: ${[...pairs].sort().join('; ')}`);
      // The ride put bodies on the field: the test is not passed by an empty field.
      expect(pairs.size).toBeGreaterThan(0);
      expect(outside(pairs), `not in the table (src/scenes/level/kinds.ts, FORMS_OF_KIND): ${outside(pairs).join('; ')}`).toEqual([]);
      expect(outsideLevel(level, pairs), `not in the list of ${level} (src/scenes/level/table.ts, casesOf): ${outsideLevel(level, pairs).join('; ')}`).toEqual([]);
    }, PATIENCE_MS);
  }

  it('every pair a headless ride of the first level of each land puts on the field is in the table and in the list of that level', () => {
    for (const land of levels) {
      const level = levelId({ land: land.number, level: land.levels[0]!.level });
      const pairs = circlingRide(level);
      console.info(`forms-held: ${String(level)}: ${[...pairs].sort().join('; ')}`);
      expect(pairs.size, String(level)).toBeGreaterThan(0);
      // The ride is of that land: every body it showed is of the land's own bestiary.
      const own = new Set(landBodies(String(level).split('.')[0]!).flatMap((b) => b.forms.map((form) => key(b.id, form))));
      for (const pair of pairs) expect(own.has(pair) || !TABLE.has(pair), `${String(level)}: ${pair}`).toBe(true);
      expect(outside(pairs), `${String(level)}, not in the table: ${outside(pairs).join('; ')}`).toEqual([]);
      expect(outsideLevel(String(level), pairs), `not in the list of ${String(level)}: ${outsideLevel(String(level), pairs).join('; ')}`).toEqual([]);
    }
  }, PATIENCE_MS);

  it('red control: a body of the land that the list of the level does not name, put on the field by hand, is found and named', () => {
    const start = firstRideStart();
    const level = String(start.level);
    const named = new Set(casesOf('enemy', level).map(([body]) => body));
    // The first body of the level's own land that its list does not name, in the first form its row gives it.
    const body = landBodies(level.split('.')[0]!).find((b) => !named.has(b.id))!;
    const form = body.forms[0]!;
    expect(TABLE.has(key(body.id, form))).toBe(true);
    const sim = createSim(start, SEED, 'computer', buildModules());
    const state: State = sim.state;
    sim.step([]);
    const before: Seen = new Map();
    look(state, before);
    expect(outsideLevel(level, pairsOf(before))).toEqual([]);
    placeBody(state, { ...PHASE_1_BODIES[0], body: body.id, form }, 0, 0);
    const after: Seen = new Map();
    look(state, after);
    // In the table of every land, and outside the list of this level.
    expect(outside(pairsOf(after))).toEqual([]);
    expect(outsideLevel(level, pairsOf(after))).toEqual([key(body.id, form)]);
  }, PATIENCE_MS);

  it('red control: a body put on the field in a form the table does not give it is found and named', () => {
    // A body of the bestiary and a form of the contract its row lacks: the first such pair of the table's own rows.
    const body = landBodies().find((b) => ENEMY_FORMS.some((form) => !b.forms.includes(form)))!;
    const form = ENEMY_FORMS.find((f) => !body.forms.includes(f))!;
    expect(TABLE.has(key(body.id, form))).toBe(false);
    const sim = createSim(firstRideStart(), SEED, 'computer', buildModules());
    const state: State = sim.state;
    sim.step([]);
    const before: Seen = new Map();
    look(state, before);
    expect(outside(pairsOf(before))).toEqual([]);
    // The same field with that one body more, as a rule that the table does not know of would leave it.
    placeBody(state, { ...PHASE_1_BODIES[0], body: body.id, form }, 0, 0);
    const after: Seen = new Map();
    look(state, after);
    expect(outside(pairsOf(after))).toEqual([key(body.id, form)]);
  }, PATIENCE_MS);

  it('red control: the judge passes no pair of a body with a form outside its row, and every pair of its row', () => {
    let refused = 0;
    for (const body of landBodies()) {
      for (const form of ENEMY_FORMS) {
        const listed = body.forms.includes(form);
        expect(outside([key(body.id, form)]).length === 0, key(body.id, form)).toBe(listed);
        if (!listed) refused++;
      }
    }
    expect(refused).toBeGreaterThan(0);
  });
});
