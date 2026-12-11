// ONE OFFER FOR THE LAID WING THAT READS AS A PALE SKIRT, A PROOF PAGE'S ALONE (the lead's order of Dec 10, 2026,
// 11:56 PM MT: `then one offer for the laid wing that reads as a pale skirt`; my own finding on the sheet of the halt,
// the gallop and the halt: at the stand, while the wings of Holy stage 3 are not yet raised, the near wing lies under
// the fallen cape and only its pale feather tips show under the cape's hem: one thing reads as another).
// THE OFFER (assets-src/mount-destrier/wing-over.json; index.ts, `Proof.wingOver`, WingOver): on a key of the halt,
// while the wings swing up, the near wing is laid ONCE MORE OVER THE CAPE and under the knight, at the share it is not
// yet raised: whole when it lies along the flank, so that the whole wing is seen and not its tips; thinner with every
// tick of the swing; gone when the wing stands raised behind the cape, as the look has it. THE GAME GIVES NONE: what
// the painter lays without the offer is what it laid before. Each clause is one test here. No ride, no picture.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { stepHz } from '../../../src/sim/contract/ticks';
import { CAPE, FLASH_LINE, HOLY, KNIGHT, MOUNT, poseAt, riderPainter, riderPlan, wingRaised } from '../../../src/world/rider/index';
import type { FrameBook, Proof, WingOver } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const raised = (rig as unknown as { wing: { raised: { fromStage: number; near: string; swingS: number } } }).wing.raised;
const HIGH = `${HOLY}${raised.fromStage}`;
/** The swing's length in the rules' ticks, as the rig tells it. */
const SWING = raised.swingS * stepHz();
// THE TEST'S OWN TICK at which the scene says he came to a stand (`gaitFrom`), no number of the game.
const FROM = 500;
const OFFER = (JSON.parse(readFileSync('assets-src/mount-destrier/wing-over.json', 'utf8')) as { offer: WingOver }).offer;
const NIGH = 1e-12;

type Told = Partial<WorldItem> & { gaitFrom?: number };
const item = (over: Told = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: HIGH, form: '', t: 0, value: 1, flags: 0, speed: 0, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; by: string };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const paint = (over: Told, now: number, proof: Proof = {}, sinceEnd?: number): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = {
    now, ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'picture' }); },
    shapeOf: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'shapeOf' }); },
  } as WorldSink;
  riderPainter(every, CAPE, true, FLASH_LINE, proof)(item(over), sink);
  return laid;
};

describe('one offer for the laid wing that reads as a pale skirt, a proof page\'s alone', () => {
  const NEAR = `${MOUNT}/${raised.near}`;
  const KNIGHT_KEY = `${KNIGHT}/knight`;
  const wings = (laid: Laid[]): Laid[] => laid.filter((l) => l.by === 'picture' && l.frame === NEAR);
  const index = (laid: Laid[], test: (l: Laid) => boolean): number => laid.findIndex(test);
  /** The ticks of a swing at a stand, the first and the last with them. */
  const swing = Array.from({ length: SWING + 1 }, (_, i) => FROM + i);
  const stood = { speed: 0, gaitFrom: FROM };

  it('reads a swing of whole ticks from the rig and an ease over nothing from the picks', () => {
    expect(Number.isInteger(SWING)).toBe(true);
    expect(SWING).toBeGreaterThan(1);
    expect(OFFER.ease).toBeGreaterThan(0);
  });

  it('lays without the offer what it laid before: the near wing once, under the cape', () => {
    for (const now of swing) {
      const laid = paint(stood, now);
      expect(wings(laid).length, `${now}`).toBe(1);
      const cape = `${KNIGHT}/${poseAt(item(stood), now).cape}`;
      expect(index(laid, (l) => l.frame === NEAR), `${now}`).toBeLessThan(index(laid, (l) => l.frame === cape));
    }
  });

  it('lays the near wing once more over the cape and under the knight while the wings swing up at a stand', () => {
    for (const now of swing.slice(0, -1)) {
      const laid = paint(stood, now, { wingOver: OFFER });
      const cape = `${KNIGHT}/${poseAt(item(stood), now).cape}`;
      const at = laid.map((l, i) => (l.frame === NEAR && l.by === 'picture' ? i : -1)).filter((i) => i >= 0);
      expect(at.length, `${now}`).toBe(2);
      expect(at[0]!, `${now}`).toBeLessThan(index(laid, (l) => l.frame === cape));
      expect(at[1]!, `${now}`).toBeGreaterThan(index(laid, (l) => l.frame === cape));
      expect(at[1]!, `${now}`).toBeLessThan(index(laid, (l) => l.frame === KNIGHT_KEY));
    }
  });

  it('lays it where the wing under the cape lies, at its size and its turn, in its own paint', () => {
    for (const now of swing.slice(0, -1)) {
      const [under, over] = wings(paint(stood, now, { wingOver: OFFER }));
      expect({ ...over!, alpha: 1 }, `${now}`).toEqual(under);
      expect(under!.alpha, `${now}`).toBe(1);
    }
  });

  it('lays it at the share the wing is not yet raised, by the offer\'s ease: whole when the wing lies along the flank', () => {
    for (const now of swing.slice(0, -1)) {
      const over = wings(paint(stood, now, { wingOver: OFFER }))[1]!;
      expect(Math.abs(over.alpha - (1 - wingRaised(true, 0, FROM, now)) ** OFFER.ease), `${now}`).toBeLessThan(NIGH);
    }
    expect(wings(paint(stood, FROM, { wingOver: OFFER }))[1]!.alpha).toBe(1);
  });

  it('thins it with every tick of the swing and never thickens it: nothing of it pops', () => {
    const shares = swing.map((now) => wings(paint(stood, now, { wingOver: OFFER }))[1]?.alpha ?? 0);
    for (let i = 1; i < shares.length; i++) expect(shares[i]!, `${i}`).toBeLessThan(shares[i - 1]!);
    expect(shares[shares.length - 1]).toBe(0);
  });

  it('lays what it laid before once the wings stand raised, and where the scene tells no swing', () => {
    for (const now of [FROM + SWING, FROM + SWING + 1, FROM + SWING * 2]) expect(paint(stood, now, { wingOver: OFFER }), `${now}`).toEqual(paint(stood, now));
    expect(paint({ speed: 0 }, FROM, { wingOver: OFFER })).toEqual(paint({ speed: 0 }, FROM));
  });

  it('lays what it laid before on every key of the gallop, through the whole swing down', () => {
    const ride = { speed: riderPlan().rideSpeed, gaitFrom: FROM };
    for (const now of swing) expect(paint(ride, now, { wingOver: OFFER }), `${now}`).toEqual(paint(ride, now));
  });

  it('keeps it for the white\'s length of the death moment, where he stays as he was struck, and lays none once the fall is told', () => {
    const plan = riderPlan();
    const felled = { ...stood, state: 'down', stateSince: FROM + 1 };
    expect(plan.flashTicks).toBeGreaterThan(0);
    for (let since = 0; since < plan.flashTicks; since++) {
      expect(poseAt(item(felled), FROM + 1, plan, undefined, since).fall, `${since}`).toBeNull();
      expect(wings(paint(felled, FROM + 1, { wingOver: OFFER }, since)).map((l) => l.alpha), `${since}`).toEqual(wings(paint(stood, FROM + 1, { wingOver: OFFER })).map((l) => l.alpha));
    }
    for (const since of [plan.flashTicks, plan.deathTicks - 1]) {
      expect(paint(felled, FROM + 1, { wingOver: OFFER }, since), `${since}`).toEqual(paint(felled, FROM + 1, {}, since));
    }
  });

  it('lays what it laid before where he wears no raised wing', () => {
    for (const now of swing) expect(paint({ ...stood, look: '' }, now, { wingOver: OFFER }), `${now}`).toEqual(paint({ ...stood, look: '' }, now));
  });

  it('lays no shape of a hit for the wing over the cape: the flash covers him once, as before', () => {
    const hit = { ...stood, hitAt: FROM + 1, flags: 1 };
    const shapes = (laid: Laid[]): Laid[] => laid.filter((l) => l.by === 'shapeOf');
    expect(shapes(paint(hit, FROM + 1, { wingOver: OFFER }))).toEqual(shapes(paint(hit, FROM + 1)));
  });
});
