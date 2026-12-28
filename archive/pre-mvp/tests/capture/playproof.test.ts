// The parts of tools/playproof.mjs with no browser in them: a rider's replay turned into device actions.
// The whole proof runs in the machine's Chromium (`node tools/playproof.mjs`), not here.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { ANSWER_KINDS, GATE_PHASES, INPUTS, LANDS_FILE, LANDS_OUT, LANDS_RECORD, OUT, ROUTES_ASKED, SEAM, WINDOWS, answersTaken, chestOwnPress, landLine, landRides, landsPlace, axesOf, firstLaunchInput, liveRiderEntry, focusFollower, gateLine, gatePairs, gateRecord, keysOf, padScript, riderDir, routesOf, sideArgs, stickOffset, tapeOf, windowSpecs } from '../../tools/playproof.mjs';
import * as policy from '../../bots/policy';
import { Focus } from '../../src/app/inputs/intents';
import { Stream, hashString } from '../../src/core/rng';
import { STEER_GRID, firstRideStart } from '../../src/sim/index';
import type { InputEvent, ReplayFile } from '../../src/sim/index';
import showcase from '../../config/showcase.json';
import { readLands } from '../../tools/lib/gate2.mjs';
import { levelId } from '../../src/sim/index';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a test, none on the
 * runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const K = SEAM.keys.steer;

describe('a steering as device actions', () => {
  it('holds the keys of the nearest of the eight ways, and none for no tilt', () => {
    expect(keysOf(0, 0)).toEqual([]);
    expect(keysOf(STEER_GRID, 0)).toEqual([K.right]);
    expect(keysOf(-STEER_GRID, 0)).toEqual([K.left]);
    expect(keysOf(0, -STEER_GRID)).toEqual([K.up]);
    expect(keysOf(0, STEER_GRID)).toEqual([K.down]);
    expect(keysOf(STEER_GRID, STEER_GRID)).toEqual([K.right, K.down].sort());
    expect(keysOf(-STEER_GRID, -STEER_GRID)).toEqual([K.left, K.up].sort());
    // A little off a straight way is still that way; a small tilt holds the same keys as a full one.
    expect(keysOf(STEER_GRID, 1)).toEqual([K.right]);
    expect(keysOf(1, 0)).toEqual([K.right]);
  });

  it('gives a controller the tilt as an axis pair and a finger as an offset of the stick\'s reach', () => {
    expect(axesOf(STEER_GRID, -STEER_GRID / 2, STEER_GRID)).toEqual([1, -0.5]);
    expect(axesOf(0, 0, STEER_GRID)).toEqual([0, 0]);
    const reach = 80;
    expect(stickOffset(STEER_GRID, 0, STEER_GRID, reach)).toEqual({ dx: reach, dy: 0 });
    expect(stickOffset(-STEER_GRID / 2, STEER_GRID, STEER_GRID, reach)).toEqual({ dx: -reach / 2, dy: reach });
  });
});

describe('a rider\'s replay as a tape', () => {
  it('keeps steerings, Pause and Resume by their tick, picks and Collects in order, and counts the rest', () => {
    const inputs: InputEvent[] = [
      { tick: 0, type: 'steer', x: STEER_GRID, y: 0 },
      { tick: 5, type: 'pick', position: 2 },
      { tick: 6, type: 'pause' },
      { tick: 9, type: 'resume' },
      { tick: 12, type: 'prompt', prompt: 'chestCollect' },
      { tick: 13, type: 'reroll' },
      { tick: 14, type: 'prompt', prompt: 'revive', rise: true },
      { tick: 15, type: 'steer', x: 0, y: 0 },
    ];
    const replay = { seed: 3, start: firstRideStart(), steps: 20, inputs } as unknown as ReplayFile;
    const tape = tapeOf(replay);
    expect(tape).toMatchObject({ seed: 3, level: firstRideStart().level, steps: 20, collects: 1 });
    expect(tape.timed).toEqual([
      { tick: 0, type: 'steer', x: STEER_GRID, y: 0 }, { tick: 6, type: 'pause' }, { tick: 9, type: 'resume' }, { tick: 15, type: 'steer', x: 0, y: 0 },
    ]);
    expect(tape.picks).toEqual([{ tick: 5, position: 2 }]);
    expect(tape.notTurned).toEqual({ reroll: 1, 'prompt:revive': 1 });
  });
});

describe('the windows, the inputs and the seam', () => {
  it('rides every judged window of the config, the sideways phone with them (the lead\'s ruling of Dec 4, 2026, 9:53 PM MT)', () => {
    // config/showcase.json, windows: each judged window is an entry with a width and a height; its note is none.
    const judged = Object.entries(showcase.windows as unknown as Record<string, unknown>).filter(([, w]) => typeof w === 'object' && w !== null).map(([name]) => name);
    expect(WINDOWS).toEqual(judged);
    expect(WINDOWS).toContain('phoneSideways');
    expect(gatePairs().length).toBe(judged.length * INPUTS.length);
  });

  it('reads its windows from the config and the plan\'s reference shapes', () => {
    const specs = windowSpecs();
    expect(specs.map((w) => w.name)).toEqual(WINDOWS);
    const sizes = showcase.windows as unknown as Record<string, { width: number; height: number }>;
    for (const w of specs) expect({ width: w.width, height: w.height }).toEqual({ width: sizes[w.name]!.width, height: sizes[w.name]!.height });
    const shapes = JSON.parse(readFileSync(join(ROOT, 'src/scenes/test/plan-values.json'), 'utf8')).windows as Record<string, { touch: boolean }>;
    expect(specs.map((w) => w.touch)).toEqual(WINDOWS.map((name) => shapes[name]!.touch === true));
    expect(specs.some((w) => w.touch) && specs.some((w) => !w.touch)).toBe(true);
    expect(() => windowSpecs(['no-such-window'])).toThrow(/no window/);
  });

  it('plays the first launch with a window\'s own input', () => {
    const [wide, ipad] = windowSpecs();
    expect(firstLaunchInput(wide!, INPUTS)).toBe('keyboard');
    expect(firstLaunchInput(ipad!, INPUTS)).toBe('touch');
    expect(firstLaunchInput(ipad!, ['controller'])).toBe('controller');
  });

  it('rides ruling O2: the returning route in every pair, the first launch once a window by its own input', () => {
    // kit/PROGRESS.md l.828: the return route's proofs "in the three windows with the three inputs are owed
    // there"; the first launch "in each window at least". The gate rides the same (routesOf with nothing asked).
    const specs = windowSpecs();
    const rides = specs.flatMap((w) => INPUTS.map((input) => ({ window: w, input, routes: routesOf(input, [firstLaunchInput(w, INPUTS)]) })));
    expect(rides.length).toBe(WINDOWS.length * INPUTS.length);
    for (const r of rides) {
      expect(r.routes[0], `${r.window.name}-${r.input}`).toBe('returning');
      expect(r.routes.includes('first'), `${r.window.name}-${r.input}`).toBe(r.input === (r.window.touch ? 'touch' : 'keyboard'));
      for (const route of r.routes) expect(Object.keys(SEAM.routes)).toContain(route);
    }
    for (const w of specs) expect(rides.filter((r) => r.window === w && r.routes.includes('first')).length, w.name).toBe(1);
    expect(rides.flatMap((r) => r.routes).length).toBe(WINDOWS.length * INPUTS.length + WINDOWS.length);
    // With every input named for the first launch (--first-launch all), both routes in every pair.
    for (const input of INPUTS) expect(routesOf(input, INPUTS)).toEqual(ROUTES_ASKED.both);
  });

  it('rides otherwise only where --routes asks, by a name it knows', () => {
    expect(Object.keys(ROUTES_ASKED).sort()).toEqual(['both', 'first', 'returning']);
    for (const [asked, routes] of Object.entries(ROUTES_ASKED)) {
      for (const input of INPUTS) expect(routesOf(input, [], asked)).toEqual(routes);
      for (const route of routes) expect(Object.keys(SEAM.routes)).toContain(route);
    }
    expect(ROUTES_ASKED.both.slice().sort()).toEqual(Object.keys(SEAM.routes).sort());
    expect(routesOf(INPUTS[0]!, [], null)).toEqual(['returning']);
    expect(() => routesOf(INPUTS[0]!, [], 'neither')).toThrow(/--routes takes/);
  });

  it('opens both routes of ruling O2 at a moment of Title and leads on to the Loadout', () => {
    expect(Object.keys(SEAM.routes).sort()).toEqual(['first', 'returning']);
    expect(SEAM.lead({ id: 'title', moment: SEAM.routes.first.moment })).not.toBe(SEAM.lead({ id: 'title', moment: SEAM.routes.returning.moment }));
    for (const id of ['main_menu', 'world_map', 'land_view', 'loadout']) expect(SEAM.lead({ id, moment: null })).toEqual(expect.any(String));
    expect(SEAM.lead({ id: 'hud', moment: null })).toBeNull();
    expect(SEAM.controls.isCard(SEAM.controls.card(1))).toBe(true);
  });

  it('replaces navigator.getGamepads by a script that names no outside address', () => {
    const script = padScript();
    expect(script).toContain('getGamepads');
    expect(script).toContain(`length: ${SEAM.pad.buttons}`);
    expect(script).not.toMatch(/https?:/);
  });
});

describe('the gate of a phase (--gate N)', () => {
  it('names every window with every input once, as --pairs takes them', () => {
    const pairs = gatePairs();
    expect(pairs.length).toBe(WINDOWS.length * INPUTS.length);
    expect(new Set(pairs).size).toBe(pairs.length);
    for (const w of WINDOWS) for (const i of INPUTS) expect(pairs).toContain(`${w}-${i}`);
  });

  it('gives a window\'s run side by side every option as it was given, its own window and its own file of lines', () => {
    const given = { _: [], gate: GATE_PHASES[1]!, 'side-by-side': true, windows: WINDOWS.join(','), json: 'elsewhere.json', seeds: '0,1', gpu: true };
    for (const window of WINDOWS) {
      expect(sideArgs(given, window)).toEqual(['--gate', GATE_PHASES[1], '--seeds', '0,1', '--gpu', '--windows', window, '--json', `${OUT}/playproof-${window}.json`]);
    }
    // A run's own folder for the rider it bundles: no two runs side by side write one file.
    expect(riderDir(1)).not.toBe(riderDir(2));
    expect(riderDir(1).startsWith(`${OUT}/`)).toBe(true);
  });

  it('makes the live rider\'s mind with the switches every rider of bots/ rides with (RIDES_WITH), read from bots/policy.ts', () => {
    // The lead's ruling of Dec 7, 2026, 5:54 AM MT ("the makers whose rides are STORED or SHOWN take RIDES_WITH
    // too") and the riders' line of 5:56 AM MT (tools/playproof.mjs, the live rider's makeMind). The rider is
    // bundled for the page from this text; the switches are bots/policy.ts's as they stand, none named here.
    expect(typeof (policy as { RIDES_WITH?: unknown }).RIDES_WITH).toBe('object');
    const text = liveRiderEntry('../../..') as string;
    expect(text).toContain("import { RIDES_WITH, decide, makeMind } from '../../../bots/policy';");
    expect(text).toContain("import { buildData } from '../../../src/sim/index';");
    // One mind is made in it, and the switches are spread into it before the ride's own words.
    expect(text.split('makeMind(').length - 1).toBe(1);
    expect(text).toContain('mind = makeMind({ ...RIDES_WITH, data, seed: o.seed, score: o.score, recipes: o.recipes, modelWay: false, lord: o.lord });');
    expect(text).toContain('window.__proofRider = {');
  });

  it('says the gate\'s line from the record alone: the word, the pairs passed of the pairs owed, the two times', () => {
    const names = gatePairs();
    const rec = { phase: GATE_PHASES[1]!, pass: true, notGreen: false, pairs: names.map((pair) => ({ pair, pass: true })), notPassed: [], missing: [], pastTime: [], distMovedDuringTheProof: false, commit: 'c'.repeat(40), dirty: false, dirtyPaths: 0, dist: { files: 1, bytes: 1, sha256: 'd'.repeat(64) }, wallMs: 2000 };
    expect(gateLine(rec, gateRecord(rec.phase), 1000)).toBe(`playproof: GATE ${rec.phase} PASS  ${names.length} of ${names.length} pairs passed; commit ${'c'.repeat(8)}, dist 1 files, sum ${'d'.repeat(16)}; this run 1 s, the record 2 s; record: ${gateRecord(rec.phase)}`);
    const red = gateLine({ ...rec, pass: false, pairs: rec.pairs.slice(1).map((p, n) => (n === 0 ? { ...p, pass: false } : p)), notPassed: [names[1]!], missing: [names[0]!] }, gateRecord(rec.phase), 1000);
    expect(red).toContain(`GATE ${rec.phase} FAIL  ${names.length - 2} of ${names.length} pairs passed; not played: ${names[0]}; not passed: ${names[1]}`);
    const late = gateLine({ ...rec, pass: false, notGreen: true, pastTime: ['the whole took its time'], command: 'the command' }, gateRecord(rec.phase), 1000);
    expect(late).toContain(`GATE ${rec.phase} NOT GREEN  ${names.length} of ${names.length} pairs passed; past its time: the whole took its time; run: the command`);
  });

  it('keeps one record a phase beside the stills', () => {
    for (const phase of GATE_PHASES) expect(gateRecord(phase)).toBe(`${OUT}/phase-${phase}.json`);
  });

  it('knows the phase the Phase 2 gate asks its record of, by the command the gate\'s own file names', () => {
    const asked = [...readFileSync(join(ROOT, 'tools', 'GATE-2.md'), 'utf8').matchAll(/tools\/playproof\.mjs --gate (\d+)/g)].map((m) => m[1]!);
    expect(asked.length).toBeGreaterThan(0);
    for (const phase of asked) expect(GATE_PHASES, phase).toContain(phase);
    expect(new Set(GATE_PHASES.map(gateRecord)).size).toBe(GATE_PHASES.length);
  });
});

describe('the focus of the keys and the controller, followed', () => {
  const hand = SEAM.screens.hand;
  const box = (id: string, enabled = true) => ({ id, enabled });
  const cards = [box(SEAM.controls.card(0)), box(SEAM.controls.card(1)), box(SEAM.controls.card(2))];

  /** The app's rule for a new moment of the same screen, asked of the app's own Focus: kept, or the first anew. */
  const appKeepsThroughMoments = (): boolean => {
    const app = new Focus();
    const before = { id: hand, moment: null };
    app.on(before, cards);
    app.move(before, cards, 1);
    expect(app.on(before, cards)).toBe(cards[1]!.id);
    const after = app.on({ id: hand, moment: 'again' }, cards);
    expect([cards[0]!.id, cards[1]!.id]).toContain(after);
    return after === cards[1]!.id;
  };

  it('stands where the app\'s own focus stands, move by move, while screens and controls change', () => {
    // The app's Focus and the proof's follower side by side over a walk drawn from the build's own random
    // stream: screens that come and go, controls that stop taking a press, moves both ways.
    const app = new Focus();
    const proof = focusFollower(undefined, { throughMoments: appKeepsThroughMoments() });
    const draw = new Stream(hashString('capture/focus'), 'capture/focus');
    const kinds = ['screen', 'controls', 'next', 'back'] as const;
    const ids = [...cards.map((c) => c.id), SEAM.controls.pause, 'a', 'b'];
    const screens = [{ id: hand, moment: null }, { id: SEAM.screens.chest, moment: null }, { id: hand, moment: 'again' }];
    let screen = screens[0]!;
    let controls = ids.map((id) => box(id));
    const walk = ids.length * ids.length * screens.length;
    let moved = 0;
    for (let n = 0; n < walk; n++) {
      const what = kinds[draw.int(kinds.length)]!;
      if (what === 'screen') screen = screens[draw.int(screens.length)]!;
      else if (what === 'controls') controls = ids.filter(() => draw.int(ids.length) > 0).map((id) => box(id, draw.int(ids.length) > 0));
      else {
        const step = what === 'next' ? 1 : -1;
        const a = app.move(screen, controls, step);
        expect(proof.move(screen, controls, step)).toBe(a);
        if (a) moved += 1;
      }
      expect(proof.on(screen, controls)).toBe(app.on(screen, controls));
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('never stands on the Pause button, and takes the first control anew on a screen it did not stand on', () => {
    const proof = focusFollower();
    const first = { id: hand, moment: null };
    expect(proof.on(first, [box(SEAM.controls.pause), ...cards])).toBe(cards[0]!.id);
    proof.move(first, cards);
    expect(proof.on(first, cards)).toBe(cards[1]!.id);
    expect(proof.on({ id: SEAM.screens.chest, moment: null }, cards)).toBe(cards[0]!.id);
    expect(proof.on(first, [box(SEAM.controls.pause)])).toBe(null);
  });

  it('holds both rules for a new moment of the same screen: the first control anew, or the control kept', () => {
    const before = { id: hand, moment: null };
    const after = { id: hand, moment: 'again' };
    const anew = focusFollower();
    const kept = focusFollower(undefined, { throughMoments: true });
    for (const proof of [anew, kept]) {
      proof.move(before, cards);
      expect(proof.on(before, cards)).toBe(cards[1]!.id);
    }
    expect(anew.on(after, cards)).toBe(cards[0]!.id);
    expect(kept.on(after, cards)).toBe(cards[1]!.id);
    // Kept only while it takes a press, and never across a new screen.
    expect(kept.on({ id: hand, moment: 'third' }, [cards[0]!, box(cards[1]!.id, false), cards[2]!])).toBe(cards[0]!.id);
    kept.move(after, cards);
    expect(kept.on(after, cards)).toBe(cards[1]!.id);
    expect(kept.on({ id: SEAM.screens.chest, moment: 'again' }, cards)).toBe(cards[0]!.id);
    // The page's word brings either to it, and the rule goes on from there.
    expect(kept.set(before, cards, cards[2]!.id)).toBe(true);
    expect(kept.on(after, cards)).toBe(cards[2]!.id);
    expect(anew.set(before, cards, cards[2]!.id)).toBe(true);
    expect(anew.on(after, cards)).toBe(cards[0]!.id);
  });

  it('is brought to the focus the page gave, where that is a control that takes a press', () => {
    const proof = focusFollower();
    const screen = { id: hand, moment: null };
    expect(proof.set(screen, cards, cards[2]!.id)).toBe(true);
    expect(proof.on(screen, cards)).toBe(cards[2]!.id);
    expect(proof.set(screen, cards, SEAM.controls.pause)).toBe(false);
    expect(proof.on(screen, cards)).toBe(cards[2]!.id);
  });
});

describe('the proof\'s own press on a chest', () => {
  const control = (id: string, enabled = true) => ({ id, x: 0, y: 0, width: 1, height: 1, enabled });
  const { collect, chestSkip, revealContinue, notNow } = SEAM.controls;

  it('is the Skip of a reveal that plays, before the Continue of a change at rest, and nothing else', () => {
    expect(chestOwnPress([control(collect), control(chestSkip)])?.id).toBe(chestSkip);
    expect(chestOwnPress([control(revealContinue)])?.id).toBe(revealContinue);
    expect(chestOwnPress([control(revealContinue), control(chestSkip)])?.id).toBe(chestSkip);
    // Neither to press: the rider waits a step.
    expect(chestOwnPress([])).toBeNull();
    expect(chestOwnPress([control(collect), control(notNow), control(SEAM.controls.card(0))])).toBeNull();
  });

  it('never presses a control that takes no press', () => {
    expect(chestOwnPress([control(chestSkip, false)])).toBeNull();
    expect(chestOwnPress([control(chestSkip, false), control(revealContinue)])?.id).toBe(revealContinue);
    expect(chestOwnPress([control(chestSkip, false), control(revealContinue, false)])).toBeNull();
  });

  it('names the screens of a reveal apart from the chest, the run and the results', () => {
    expect(SEAM.screens.reveals.length).toBeGreaterThan(0);
    const others = [...SEAM.screens.run, SEAM.screens.hand, SEAM.screens.chest, SEAM.screens.pause, ...SEAM.screens.results];
    for (const id of SEAM.screens.reveals) expect(others, id).not.toContain(id);
    expect(new Set([chestSkip, revealContinue, collect, notNow]).size).toBe(4);
  });
});

describe('the rider\'s answers against what the page took', () => {
  const hand = SEAM.screens.hand;
  const chest = SEAM.screens.chest;
  const ride = SEAM.screens.run[0]!;
  // Steps of a made-up run, each one later than the one before: no number of the game.
  const at = (n: number): number => n * INPUTS.length;
  const pick = (step: number, handNo: number, position: number) => ({ step, hand: handNo, stood: 1, type: 'pick', position });
  const input = (tick: number, body: Record<string, unknown>) => ({ tick, ...body });

  it('counts an answer taken as given once, however often the rider gave it', () => {
    const asked = [pick(at(1), 1, 0), pick(at(1) + 1, 1, 0), pick(at(3), 2, 0)];
    const stood = [{ id: ride, step: 0 }, { id: hand, step: at(1) }, { id: ride, step: at(2) }, { id: hand, step: at(3) }];
    const got = answersTaken([input(at(1) + 1, { type: 'pick', position: 0 }), input(at(3), { type: 'pick', position: 0 }), input(at(3) + 1, { type: 'steer', x: 0, y: 0 })], asked, stood);
    expect(got).toEqual({ given: 2, asGiven: 2, neverGiven: {}, never: 0, chestSkips: 0, notTaken: [], notGiven: [] });
  });

  it('names by kind what the page took and the rider never gave: another card, a tool of the hand, a cancel', () => {
    const asked = [pick(at(1), 1, 0), pick(at(3), 2, 1), pick(at(5), 3, 0), { step: at(6), hand: 3, stood: 2, type: 'cancel' }, pick(at(7), 3, 0)];
    const stood = [{ id: ride, step: 0 }, { id: hand, step: at(1) }];
    const got = answersTaken([
      input(at(1), { type: 'skip' }),
      input(at(3), { type: 'pick', position: 0 }),
      input(at(5), { type: 'banish', position: 0 }),
      input(at(6), { type: 'cancel' }),
      input(at(7), { type: 'pick', position: 0 }),
      input(at(7) + 1, { type: 'reroll' }),
    ], asked, stood);
    expect(got.given).toBe(asked.length);
    expect(got.asGiven).toBe(2);
    expect(got.neverGiven).toEqual({ skip: 1, pick: 1, banish: 1, reroll: 1 });
    expect(got.never).toBe(4);
    expect(got.chestSkips).toBe(0);
    expect(got.notTaken).toEqual([pick(at(1), 1, 0), pick(at(3), 2, 1), pick(at(5), 3, 0)].map(({ stood: _place, ...answer }) => answer));
    expect(got.notGiven.map((i: { tick: number }) => i.tick)).toEqual([at(1), at(3), at(5), at(7) + 1]);
  });

  it('keeps the Skip of a chest\'s reveal aside, and tells one chest choice from another', () => {
    const collect = (step: number) => ({ step, hand: null, stood: 2, type: 'prompt', prompt: 'chestCollect' });
    const choice = (step: number, id: string | null) => ({ step, hand: null, stood: 2, type: 'prompt', prompt: 'chestChoice', choice: JSON.stringify(id) });
    const stood = [{ id: ride, step: 0 }, { id: chest, step: at(1) }];
    const got = answersTaken([
      input(at(1), { type: 'skip' }),
      input(at(2), { type: 'prompt', prompt: 'chestChoice', choice: 'b' }),
      input(at(3), { type: 'prompt', prompt: 'chestCollect' }),
      input(at(4), { type: 'prompt', prompt: 'chestCollect' }),
    ], [choice(at(1), 'a'), collect(at(3))], stood);
    // Two Collects taken on one answer: two chests that stood back to back.
    expect(got).toMatchObject({ given: 3, asGiven: 2, neverGiven: { chestChoice: 1 }, never: 1, chestSkips: 1 });
    expect(got.notTaken).toEqual([{ step: at(1), hand: null, type: 'prompt', prompt: 'chestChoice', choice: JSON.stringify('a') }]);
  });

  it('counts only the inputs of an open reward', () => {
    for (const kind of ['steer', 'view', 'options', 'pause', 'resume', 'thaw', 'freeze']) expect(ANSWER_KINDS).not.toContain(kind);
    const got = answersTaken([input(at(1), { type: 'pause' }), input(at(2), { type: 'view' })], [], [{ id: ride, step: 0 }]);
    expect(got).toEqual({ given: 0, asGiven: 0, neverGiven: {}, never: 0, chestSkips: 0, notTaken: [], notGiven: [] });
  });
});

describe('the ride a land (--lands)', () => {
  const file = JSON.parse(readFileSync(join(ROOT, LANDS_FILE), 'utf8')) as { lands: { code: string; number: number; levels: { level: number }[] }[] };
  const codes = file.lands.map((l) => l.code);
  const firstOf = (land: { number: number; levels: { level: number }[] }): string => levelId({ land: land.number, level: land.levels[0]!.level });

  it('rides the first level of every land of the data, in the data\'s order', () => {
    const rides = landRides(file, levelId);
    expect(rides.map((r: { land: string }) => r.land)).toEqual(codes);
    expect(rides.map((r: { level: string }) => r.level)).toEqual(file.lands.map(firstOf));
    expect(rides[0]!.level).toBe(firstRideStart().level);
  });

  it('rides only the lands named, another level of a land where one is named, and refuses what the data does not hold', () => {
    const last = file.lands[file.lands.length - 1]!;
    const other = levelId({ land: last.number, level: last.levels[last.levels.length - 1]!.level });
    expect(landRides(file, levelId, [last.code])).toEqual([{ land: last.code, level: firstOf(last) }]);
    expect(landRides(file, levelId, [last.code], [other])).toEqual([{ land: last.code, level: other }]);
    expect(landRides(file, levelId, null, [other]).map((r: { level: string }) => r.level)).toEqual([...file.lands.slice(0, -1).map(firstOf), other]);
    expect(() => landRides(file, levelId, ['no-land'])).toThrow(/holds no land "no-land"/);
    expect(() => landRides(file, levelId, null, ['no-level'])).toThrow(/holds no level "no-level"/);
  });

  const ride = landRides(file, levelId)[0]!;
  // A made-up ride: its count of steps is any whole number (no number of the game); the line reads it from the ride.
  const steps = codes.length;
  const replay = { steps, end: { route: 'clear' } };
  const [results] = SEAM.screens.results as [string];
  const played = { run: { step: steps, end: { route: 'clear' }, hash: 'h' }, screen: { id: results, moment: null }, stateEqual: 'checkpoints', checkpointsMet: steps, file: 'a.png', sha256: 's', replay: 'a.json', seconds: 1 };

  it('passes a land whose ride the page played to its end, in the same state, with a Results screen up', () => {
    const line = landLine(ride, replay, played, null);
    expect(line).toMatchObject({ land: ride.land, level: ride.level, end: 'clear', passed: true, steps, screen: results, stateEqual: 'checkpoints' });
    expect(Object.hasOwn(line, 'fault')).toBe(false);
    // A death is a whole ride too: the end is the ride's, whatever it is.
    expect(landLine(ride, { steps, end: { route: 'death' } }, { ...played, run: { ...played.run, end: { route: 'death' } } }, null)).toMatchObject({ end: 'death', passed: true });
  });

  it('says a ride with the knight kept alive in its line, and keeps such a ride away from the record the gate reads', () => {
    const kept = landLine(ride, { ...replay, start: { keptAlive: true } }, played, null);
    expect(kept).toMatchObject({ passed: true, keptAlive: true });
    expect(landLine(ride, { ...replay, start: { keptAlive: true } }, null, null)).toMatchObject({ passed: false, keptAlive: true });
    expect(Object.hasOwn(landLine(ride, replay, played, null), 'keptAlive')).toBe(false);
    expect(Object.hasOwn(landLine(ride, { ...replay, start: {} }, played, null), 'keptAlive')).toBe(false);
    expect(landsPlace(false)).toEqual({ record: LANDS_RECORD, out: LANDS_OUT });
    const place = landsPlace(true);
    expect(place.record).not.toBe(LANDS_RECORD);
    expect(place.out).not.toBe(LANDS_OUT);
    expect(dirname(place.record)).toBe(dirname(LANDS_RECORD));
    expect(place.out.startsWith(`${LANDS_OUT}-`)).toBe(true);
  });

  it('fails a land with no ride, a page that faulted, another end, another step, and a screen that is no Results', () => {
    expect(landLine(ride, null, null, 'the rules cannot ride it')).toEqual({ land: ride.land, level: ride.level, end: null, passed: false, fault: 'the rules cannot ride it' });
    expect(landLine(ride, replay, { fault: 'the page does not meet the checkpoints' }, null)).toMatchObject({ end: 'clear', passed: false, fault: 'the page does not meet the checkpoints' });
    expect(landLine(ride, replay, null, null).passed).toBe(false);
    expect(landLine(ride, replay, { ...played, run: { ...played.run, end: null } }, null)).toMatchObject({ passed: false, fault: expect.stringMatching(/ends in nothing/) });
    expect(landLine(ride, replay, { ...played, run: { ...played.run, step: steps + 1 } }, null)).toMatchObject({ passed: false, fault: expect.stringMatching(/not the ride's last/) });
    expect(landLine(ride, replay, { ...played, screen: { id: SEAM.screens.hand, moment: null } }, null)).toMatchObject({ passed: false, fault: expect.stringMatching(/no Results/) });
  });

  it('writes the record the gate\'s line LANDS reads (tools/lib/gate2.mjs, readLands)', () => {
    const dist = { files: 1, bytes: 1, sha256: 'd' };
    const lands = landRides(file, levelId).map((r: { land: string; level: string }) => landLine(r, replay, played, null));
    const ask = { built: true, path: LANDS_RECORD, command: 'node tools/playproof.mjs --lands', lands: codes, fresh: dist };
    expect(readLands({ ...ask, record: { dist, lands } }).state).toBe('PASS');
    expect(readLands({ ...ask, record: { dist, lands: lands.slice(1) } }).state).toBe('FAIL');
    expect(readLands({ ...ask, record: { dist, lands: [landLine(ride, null, null, 'no ride'), ...lands.slice(1)] } }).state).toBe('FAIL');
    expect(readFileSync(join(ROOT, 'tools', 'GATE-2.md'), 'utf8')).toContain(LANDS_RECORD);
  });
});
