// THE CLOSING RIM ECHO HOLDS BACK ITSELF ALONE (the keeper's row O3108; the lead's el51, Dec 11, 2026, 6:45 AM
// MT). A RED: a test alone, no line of src is changed with it.
//
// THE PLAN. game-plan/ENEMIES-elites.md l.479, the veteran Countess's Fairy Ring Snare: "Level 6 veteran trim
// adds Closing Rim Echo (... elite-only secondary ring on Countess's existing warning place): 0.20 s after S1,
// locks a separately warned hollow outer crimson ring from 1.40 L to 2.10 L radius with a 0.85 s tell, ...
// verifying `EscapeGap` 2.1 L". game-plan/ENEMIES-behaviours.md l.37: "A tell starts only when the full hurt
// shape is readable ... Attack attempts blocked by walls, obscured by UI, or denied room do not enter
// wind-up". The lead's reading: "by the letter of l.479 the Closing Rim Echo is a tell of its own, 0.20 s
// after S1, and by behaviours l.37 a tell whose form is not whole in the window does not begin: the ring holds
// back ITSELF ALONE, the disk plays on its own room (l.472); held back, she goes to her Recovery (l.476);
// working picks where silent".
//
// THE GAME AS BUILT, READ before this file was written: the hand asks every shape of the act that hurts on
// the card's first tick, the echo's ring with the disk, for the window (src/sim/enemies/elites/play.ts
// `inFull`) and for the rider's way out (`askedOf`: it leaves out only a mark that ends a shot or that asks
// for itself). So where the ring alone is cut by the window, or the ring alone leaves no way out, the whole
// Snare does not begin: a gap to the player's side, the Countess then lays no Snare at all.
//
// WHAT IS ASKED. Two worlds, each with its controls (the made state holds, or the file says so with an error
// and not with a failed expectation):
//  - THE WINDOW shows the disk's paint whole and cuts the ring's: the plain Countess begins her Snare there
//    (the disk is whole), and the veteran begins it too; the disk pulses, no ring is laid in that cast, and
//    the card comes to its end.
//  - THE WAY OUT is kept beside the disk and not beside the ring: the same.
// Held at every view a ride may start at, as ./cards-window.test.ts holds its cases. No number of the game
// is typed: the two shapes are read off the card's own marks on the lock the hand took.
import { describe, expect, it } from 'vitest';
import { buildData, fieldZoomChoices, fieldZoomStart, firstRideStart, makeFixture, ZOOM_NONE } from '../../../../src/sim/contract/index';
import type { State } from '../../../../src/sim/contract/index';
import { settingNumber } from '../../../../src/data/index';
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { rider as riderModule } from '../../../../src/sim/rider/index';
import { half, loopBound, makeEliteBed, NEVER, PLAYS } from './bed';
import type { EliteBed } from './bed';

/** The time limit of a test of this file, in milliseconds: a count of the test, of its own (it reads the data's cards in a bed, no ride of the loop). */
const LIMIT_MS = 60_000;
const HEADING = 'Fairy Ring Snare, Armillary Countess';
const ELITE = HEADING.slice(HEADING.indexOf(',') + 1).trim();
/** How far the paint of a mark lies past the shape that hurts (BALANCE-feel.md l.189). */
const PAINT = settingNumber('mark_paint_outset_L');

const DATA = buildData();
/** The views held: the window itself, the data's start and every row a ride may give, each once. */
const VIEWS: readonly number[] = [...new Set([ZOOM_NONE, fieldZoomStart(firstRideStart(DATA), DATA), ...fieldZoomChoices(DATA)])].sort((a, b) => b - a);
const viewName = (zoom: number): string => (zoom === ZOOM_NONE ? `the window itself (${zoom})` : `a start of ${zoom}`);

interface Box { x0: number; y0: number; x1: number; y1: number }

/** The view as the game's camera has it at a start of `zoom` (the rider's own module's first tick), its ground then laid as this box, no strip and no part of the HUD. */
function show(state: State, zoom: number, clear: Box): void {
  const f = makeFixture({ start: { fieldZoomStart: zoom }, modules: { rider: riderModule } });
  const w = clear.x1 - clear.x0;
  const h = clear.y1 - clear.y0;
  state.view = { ...f.state.view, x: half(clear.x0 + clear.x1), y: half(clear.y0 + clear.y1), w, h, base: { w: w / zoom, h: h / zoom, hudTop: 0 } };
  expect(state.view.zoom, viewName(zoom)).toBe(zoom);
}

/** The Countess, plain or a veteran, with the rider where the Snare's "When" has him and nothing begun. */
function set(veteran: boolean): EliteBed {
  const play = PLAYS.find((p) => p.heading === HEADING)!;
  const bed = makeEliteBed(ELITE, false, veteran);
  const n = (key: string): number => (eliteHas(HEADING, key) ? eliteNumber(HEADING, key) : 0);
  play.setup?.(bed, n);
  const spot = play.rider(n);
  bed.rider(spot.x, spot.y);
  return bed;
}

/** The Snare is the one card free to begin: one tick, and whether it began. */
function begins(bed: EliteBed): boolean {
  const at = bed.cards.findIndex((c) => c.heading === HEADING);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  bed.step();
  return bag.card === at;
}

/** The disk and the echo's ring as the veteran's card lays them on the lock the hand takes in the open. */
function shapes(): { disk: { x: number; y: number; r: number }; ring: { x: number; y: number; rOuter: number } } {
  const bed = set(true);
  if (!begins(bed)) throw new Error('the veteran\'s Snare does not begin in the open of the bed: the made state holds nothing');
  const lock = { ...bed.bag().lock! };
  const laid = bed.cards[bed.bag().card]!.acts[0]!.marks.filter((m) => m.cls !== null).map((m) => m.make({ ...lock }).shape);
  const disk = laid.find((s) => s.kind === 'circle');
  const ring = laid.find((s) => s.kind === 'ring');
  if (!disk || disk.kind !== 'circle' || !ring || ring.kind !== 'ring') throw new Error('the veteran\'s Snare is not a disk and a ring round it: the made state holds nothing');
  if (!(ring.rOuter > disk.r)) throw new Error('the echo\'s ring does not lie outside the disk: the made state holds nothing');
  return { disk, ring };
}

/** The cast from its first tick to its end: the forms of the marks that hurt it laid, and whether the disk went live. */
function ride(bed: EliteBed): { forms: string[]; pulsed: boolean; ended: boolean } {
  const at = bed.bag().card;
  const forms = new Set<string>();
  let pulsed = false;
  const note = (): void => {
    for (const h of bed.hazards()) {
      if (h.own['harm'] !== true) continue;
      forms.add(String(h.own['form']));
      if (h.own['form'] === 'disk' && h.phase === 'live') pulsed = true;
    }
  };
  note();
  const turn = loopBound(bed, HEADING);
  while (bed.bag().card === at) {
    turn();
    bed.step(1, note);
  }
  return { forms: [...forms].sort(), pulsed, ended: bed.bag().card !== at };
}

describe('the veteran Countess\'s Closing Rim Echo holds back itself alone, and the Fairy Ring Snare plays on its own room (ENEMIES-elites.md l.472, l.476, l.479; ENEMIES-behaviours.md l.37; O3108)', () => {
  it('in the open of the bed the veteran\'s Snare is a disk and then a ring round it, and both are laid', () => {
    const bed = set(true);
    expect(begins(bed)).toBe(true);
    expect(ride(bed)).toEqual({ forms: ['disk', 'donut'], pulsed: true, ended: true });
  }, LIMIT_MS);

  it.each(VIEWS)('at a view of %s, a window that shows the disk\'s paint whole and cuts the ring\'s: the Snare begins and the disk pulses; the ring is not laid, and the card comes to its end', (zoom) => {
    const { disk, ring } = shapes();
    const hair = set(true).e.radius;
    // The ground shown: the ring's paint and a hair on three sides, the rider inside it; the fourth side
    // either past the ring's paint (whole) or between the disk's paint and the ring's (cut).
    const rider = set(true).state.rider.pos;
    const whole: Box = {
      x0: Math.min(ring.x - ring.rOuter - PAINT, rider.x) - hair, y0: Math.min(ring.y - ring.rOuter - PAINT, rider.y) - hair,
      x1: Math.max(ring.x + ring.rOuter + PAINT, rider.x) + hair, y1: ring.y + ring.rOuter + PAINT + hair,
    };
    const cut: Box = { ...whole, y1: disk.y + disk.r + PAINT + half(ring.rOuter - disk.r) };
    expect(cut.y1).toBeGreaterThan(disk.y + disk.r + PAINT);
    expect(cut.y1).toBeLessThan(ring.y + ring.rOuter + PAINT);
    expect(rider.y).toBeLessThan(cut.y1);
    // The controls: the veteran begins where the window shows both; the plain Countess begins where it cuts the ring alone.
    const both = set(true);
    show(both.state, zoom, whole);
    if (!begins(both)) throw new Error(`${viewName(zoom)}: the veteran's Snare does not begin in a window that shows the disk and the ring whole: the made state holds nothing`);
    const plain = set(false);
    show(plain.state, zoom, cut);
    if (!begins(plain)) throw new Error(`${viewName(zoom)}: the plain Snare does not begin in the window that cuts the ring's place alone: the made state holds nothing`);
    // The veteran in the window that cuts the ring alone.
    const bed = set(true);
    show(bed.state, zoom, cut);
    expect(begins(bed), `${viewName(zoom)}: the Snare begins: the disk is whole in the window`).toBe(true);
    expect(ride(bed), viewName(zoom)).toEqual({ forms: ['disk'], pulsed: true, ended: true });
  }, LIMIT_MS);

  it('a way out kept beside the disk and not beside the ring: the Snare begins and the disk pulses; the ring is not laid, and the card comes to its end', () => {
    const ringless = (bed: EliteBed): void => {
      bed.out = (laid) => !laid.some((l) => l.shape.kind === 'ring');
    };
    // The control: the plain Countess, who lays no ring, begins under the same answer.
    const plain = set(false);
    ringless(plain);
    if (!begins(plain)) throw new Error('the plain Snare does not begin with a way out beside its disk: the made state holds nothing');
    const bed = set(true);
    ringless(bed);
    expect(begins(bed), 'the Snare begins: the disk has its way out').toBe(true);
    expect(ride(bed)).toEqual({ forms: ['disk'], pulsed: true, ended: true });
    // The ring asked for itself, once its own tell was to begin, and was refused there.
    expect(bed.asked.some((a) => a.laid.some((l) => l.shape.kind === 'ring')), 'the ring was asked of the way out').toBe(true);
  }, LIMIT_MS);
});
