// THREE FAULTS SEEN ON THE EFFECTS' STRIPS OF DEC 10, 2026 THAT ARE OTHER OWNERS' TO CURE (the keeper's rows O2876, O2877, O2878;
// his lot SZ of Dec 12, 2026, 1:52 AM MT: "one line each on whether a failing test of yours already shows the fault; if none,
// write it in your folder, not in theirs"). None did. Each is shown here on the scene's own list, in the effects' folder; the
// cure is in no file of the effects.
//
// EACH FAULT NOT YET CURED IS AN EXPECTED FAILURE (`it.fails`): the day its owner cures it the clause passes, vitest calls that
// a failure, and `it.fails` is made `it`. So it went with O2876, whose clause is a plain `it` now; O2877 and O2878 are expected
// failures still. Beside each stands a plain clause that says the bed is true, so that an expected failure never rests on a
// bed that shows nothing.
//
// THE BED: the real rules and the real scene. A run of Borderland Keep level 1 begun as the stored ride
// replays/la1-1-none-seed-0.json begins (its start and its row of the cap, read and not changed) but for the starter, which is
// the weapon of the row; seed 20261202; no tap: the knight stands and the weapon fires on its own beat. No stored ride of
// replays/ carries the Rune Stones or the Thunder Bell (MEASURED Dec 12, 2026, 1:58 AM MT: the six rides played through, the
// first step of every weapon's shape read). Nothing is stored.
//
// O2876, A RUNE STONE STOOD BEFORE IT FLEW: CURED, and its clause is a plain `it` now. MEASURED THEN on
// agent/world-effects-looks over main c8fa7029: the rules throw the stone on tick 9 and fly it one step every tick from that
// tick (0.1167 L, 0.2333, 0.35, ...); the scene's item was at 0.1167 L in the picture of tick 9 AND of tick 10, then one step
// behind the rules on every tick. So the standing was ONE tick and was the scene's (floor reader 8 read the same on main,
// Dec 11, 7:28 AM MT), not a wait of the rules. WHOSE: the scene's builder's. THE CURE, each ground as what it is, the first
// as floor reader 9's mail of Dec 15, 2026, 12:24 PM MT gave it, the second as the prober's of 12:27 PM MT: READ by floor
// reader 9 by the api, Dec 15, 2026: the cure 46f68ae1 is not in main 14f710cd and the trial tip 00d26944 stands over it.
// MEASURED on that tip by the landing builder, in the second part of the whole list of the eleventh round, ended Dec 15, 2026,
// 12:15 PM MT, read by the prober from his print (his line of 12:18:40 PM MT; the count in the runner's own words by his mail
// of 12:37 PM MT): of the 7 cases of this file 1 failed, 4 passed and 2 were expected failures that held; the one that failed
// is the case of O2876 (l.150 of the file as it stood), the runner saying it expected the test to fail. So the mark is off.
// NOT RIDDEN by the effects' painter.
//
// O2877, THE STONE OVER THE KNIGHT'S FACING BLADE reads with it as a spear's head. The blade is the marks' painter's piece on
// the scene's item (warning, facing), listed before every body; the stone's item is listed after the knight, so it is drawn
// over the blade, and a stone thrown the way he faces crosses it. MEASURED on the same tree: thrown on tick 9, the stone's disc
// lies on a part of the blade, drawn over it, in the pictures of ticks 12 to 16 (five ticks, a twelfth of a second), and on
// none before or after of the eight read. WHOSE: the scene's builder's (the order, or where a stone is first shown); the
// effects' painter can move neither.
//
// O2878, THE THUNDER BELL: THE HIT FIGURE AND THE BLOOD OVER THE BOLT. MEASURED on the same tree: the blood of the body the
// bolt kills (the scene's `burst`) and the hit spark are listed BEFORE the bolt, so they lie UNDER it: that half of the row
// does not stand on this tree, and a plain clause holds it. The hit figure is listed after the bolt and lies over it: that
// half stands (MEASURED: in the picture of tick 75 the figure is the list's 16th thing, the first bolt its 10th). MY READING,
// said beside it: a figure must read, and over the bolt it does; whether it belongs under is the scene's builder's and the
// lead's to say. The clause is the row's words, no ruling of mine.
//
// Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { DAMAGE_NUMBERS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import type { ReplayFile } from '../../../src/sim/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { FACING, FACING_KIND } from '../../../src/world/marks/facing';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { windowPx } from '../../scenes/level/run';
import { inPart, recorder } from '../marks/raster';
import type { Part } from '../marks/raster';

// The real loop of the rules: a time limit of its own by name (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 ms).
const LOOP_MS = 240_000;
vi.setConfig({ testTimeout: LOOP_MS });

const BEGINS_AS = 'replays/la1-1-none-seed-0.json';
const SEED = 20261202;
const WINDOW = 'wide';
const STONES = 'rune_stones';
const BELL = 'thunder_bell';
/** How long a bed is ridden for its weapon's first shape, in steps: the test's own patience, no number of the game. */
const PATIENCE = 2400;
/** How many pictures of a stone's first flight are read: the test's own. */
const PICTURES = 8;
/** How near two places in L are one: the test's own. */
const NEAR = 1e-9;
/** A stone's disc is asked at this many rings of this many places, and at its middle: the test's own. */
const RINGS = 4;
const SPOKES = 24;

type Sim = ReturnType<typeof createSim>;
interface Bed { sim: Sim; model: SceneModel; step(): void }

function bed(starter: string): Bed {
  const file = JSON.parse(readFileSync(BEGINS_AS, 'utf8')) as ReplayFile;
  const sim = createSim({ ...file.start, loadout: { ...file.start.loadout, starter } }, SEED, file.capRow, buildModules(), { buildCommit: file.buildCommit });
  const model = new SceneModel();
  const win = windowPx(WINDOW);
  model.setScreen(win.width, win.height);
  return { sim, model, step: () => { const report = sim.step([]); model.tick(sim.state, report.events); } };
}

interface StonePicture {
  tick: number;
  /** The stone's place by the rules and in the scene's list, and where the list holds the stone and the blade. */
  rules: { x: number; y: number; r: number };
  item: DrawItem;
  stoneAt: number;
  bladeAt: number;
  blade: Part[];
  knight: { x: number; y: number };
}

/** The first stone the rules throw, in every picture of its first PICTURES ticks. */
function firstStone(): StonePicture[] {
  installMarks();
  const painter = lookFor(FACING_KIND, FACING.look, '');
  if (painter === null) throw new Error('no painter answers (warning, facing)');
  const b = bed(STONES);
  const out: StonePicture[] = [];
  let id = -1;
  for (let n = 0; n < PATIENCE && out.length < PICTURES; n++) {
    b.step();
    const flown = (b.sim.state.shapes ?? []).filter((s) => s.weapon === STONES && s.flight === true);
    if (id < 0 && flown.length > 0) id = flown[0]!.id;
    const sh = flown.find((s) => s.id === id);
    if (!sh) { if (id >= 0) break; continue; }
    const g = sh.shape as { x: number; y: number; r: number };
    const list = b.model.list(b.sim.state, 0);
    const item = list.find((d) => d.kind === 'shape' && d.look === STONES && d.id === id);
    const own = list.find((d) => d.kind === FACING_KIND && d.look === FACING.look);
    if (!item) throw new Error(`tick ${b.sim.state.clock.tick}: the scene lists no item of the stone the rules fly`);
    const rec = recorder(0, b.sim.state.clock.tick);
    if (own) painter(own as unknown as WorldItem, rec.sink);
    out.push({
      tick: b.sim.state.clock.tick, rules: { x: g.x, y: g.y, r: g.r }, item: { ...item },
      stoneAt: list.indexOf(item), bladeAt: own ? list.indexOf(own) : -1, blade: rec.parts,
      knight: { x: b.sim.state.rider.pos.x, y: b.sim.state.rider.pos.y },
    });
  }
  return out;
}

/** How many of the places asked of a stone's disc lie on a part of the blade. */
function onTheBlade(p: StonePicture): number {
  const places: [number, number][] = [[p.item.x, p.item.y]];
  for (let ring = 1; ring <= RINGS; ring++) {
    for (let k = 0; k < SPOKES; k++) {
      const a = (k / SPOKES) * Math.PI * 2;
      places.push([p.item.x + Math.cos(a) * (p.item.size * ring) / RINGS, p.item.y + Math.sin(a) * (p.item.size * ring) / RINGS]);
    }
  }
  return places.filter(([x, y]) => p.blade.some((part) => inPart(part, x, y))).length;
}

describe('a Rune Stone\'s first pictures (the keeper\'s rows O2876 and O2877)', () => {
  const pictures = firstStone();
  afterAll(() => {
    for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  });

  it('the bed is true: the rules throw a stone and fly it a step on every tick from the tick it is thrown, and the scene lists it on each', () => {
    expect(pictures.length).toBe(PICTURES);
    for (let k = 1; k < pictures.length; k++) {
      const a = pictures[k - 1]!, b = pictures[k]!;
      expect(b.tick, 'one picture a tick').toBe(a.tick + 1);
      expect(Math.hypot(b.rules.x - a.rules.x, b.rules.y - a.rules.y), `tick ${b.tick}: the rules fly it`).toBeGreaterThan(NEAR);
    }
  });

  it('O2876, cured by the scene\'s builder: the stone moves in the picture from its first picture on, as it does in the rules (before the cure its first two pictures showed it at one place)', () => {
    const stood: number[] = [];
    for (let k = 1; k < pictures.length; k++) {
      const a = pictures[k - 1]!, b = pictures[k]!;
      if (!(Math.hypot(b.item.x - a.item.x, b.item.y - a.item.y) > NEAR)) stood.push(b.tick);
    }
    expect(stood, 'the ticks whose picture shows the stone where the picture before showed it').toEqual([]);
  });

  it('the bed of the blade is true: one blade is listed and painted in every picture, the stone is listed after it, and on its first picture the stone\'s middle is nearer the knight than a stone is across', () => {
    for (const p of pictures) {
      expect(p.bladeAt, `tick ${p.tick}: the blade is listed`).toBeGreaterThanOrEqual(0);
      expect(p.blade.length, `tick ${p.tick}: the blade is painted`).toBeGreaterThan(0);
      expect(p.stoneAt, `tick ${p.tick}: the stone is drawn after the blade`).toBeGreaterThan(p.bladeAt);
    }
    const first = pictures[0]!;
    expect(Math.hypot(first.item.x - first.knight.x, first.item.y - first.knight.y)).toBeLessThan(2 * first.item.size);
  });

  it.fails('O2877, the scene\'s builder\'s: in no picture of its first flight is the stone drawn over the knight\'s facing blade (today it crosses the blade, drawn over it)', () => {
    const over = pictures.filter((p) => p.stoneAt > p.bladeAt && onTheBlade(p) > 0).map((p) => p.tick);
    expect(over, 'the ticks whose picture shows the stone on the blade and over it').toEqual([]);
  });
});

interface BellPicture { tick: number; bolts: number[]; figures: number[]; blood: number[]; rider: number }

/** The first picture that lists a bolt of the Bell with a hit figure and the blood of a body at a bolt's place. */
function firstPeal(): BellPicture | null {
  const b = bed(BELL);
  // The player's word that shows every hit (game-plan/GAME-PLAN-settings.md l.38, `all`): under the setting's start a plain hit has no figure.
  b.model.setDamageNumbers(DAMAGE_NUMBERS.all);
  for (let n = 0; n < PATIENCE; n++) {
    b.step();
    const strikes = (b.sim.state.shapes ?? []).filter((s) => s.weapon === BELL).map((s) => s.shape as { x: number; y: number; r: number });
    if (strikes.length === 0) continue;
    const list = b.model.list(b.sim.state, 0);
    // A thing of the bolt's own hit: at a strike's place, inside its circle.
    const atAStrike = (d: DrawItem): boolean => strikes.some((s) => Math.hypot(d.x - s.x, d.y - s.y) <= s.r);
    const at = (pick: (d: DrawItem) => boolean): number[] => list.map((d, i) => (pick(d) ? i : -1)).filter((i) => i >= 0);
    const picture: BellPicture = {
      tick: b.sim.state.clock.tick,
      bolts: at((d) => d.kind === 'shape' && d.look === BELL),
      figures: at((d) => d.kind === 'number' && atAStrike(d)),
      blood: at((d) => d.kind === 'burst' && atAStrike(d)),
      rider: list.findIndex((d) => d.kind === 'rider'),
    };
    if (picture.bolts.length > 0 && picture.figures.length > 0 && picture.blood.length > 0) return picture;
  }
  return null;
}

describe('the Thunder Bell\'s bolt among the things of its own hit (the keeper\'s row O2878)', () => {
  const peal = firstPeal();

  it('the bed is true: a picture lists a bolt of the Bell, a hit figure and the blood of a body at a bolt\'s place', () => {
    expect(peal, `no such picture in ${PATIENCE} steps`).not.toBeNull();
  });

  it('the blood of the body it kills is listed before the bolt and lies under it (that half of the row does not stand on this tree)', () => {
    if (!peal) throw new Error('no peal');
    expect(Math.max(...peal.blood), `tick ${peal.tick}`).toBeLessThan(Math.min(...peal.bolts));
  });

  it.fails('O2878, the scene\'s builder\'s: the hit figure of its own hit is listed before the bolt and lies under it (today it lies over the bolt)', () => {
    if (!peal) throw new Error('no peal');
    expect(Math.max(...peal.figures), `tick ${peal.tick}`).toBeLessThan(Math.min(...peal.bolts));
  });
});
