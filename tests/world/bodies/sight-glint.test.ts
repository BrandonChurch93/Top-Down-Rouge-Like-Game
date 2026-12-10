// THE SIGHT'S GLINT ON THE BRIGAND CROSSBOWMAN'S W3, LAID IN THE GAME (the lead's order bod166 of Dec 10, 2026,
// 1:40 AM MT, a fault of the first ten minutes found by the knight's painter: "at W3 of the Brigand Crossbowman your
// painter calls sightGlint with the sights place from assets-src/body-la1-brigand-crossbowman/release.json ... and the
// share of W3 gone. A failing test first, then the cure"). The plan: game-plan/ENEMIES-behaviours.md l.246, "W3 holds
// the straight aiming silhouette, sight glint at the origin"; l.244, "No ground mark for a regular before release ...
// The wind-up is the warning"; first met in Level 2 (game-plan/ENEMIES-rosters.md l.67).
// What is held, on the painter itself, a step of the rules at a time: on every step of the key his painter's file
// names for the sight (release.json, `sight_key`) the shapes laid are the effects' painter's glint
// (src/world/effects/shots.ts, sightGlint), at the sight's place laid as the key is laid (mirrored by his facing,
// the up scaled by the pose's squash, turned by the pose's lean about his ground point: regular.ts), with the share of
// that key's own time that is gone and the radius of his shot's disk by the card; and on no other step a shape at all.
// No number of the game is typed here.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { behaviourAttackNumber } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { frameOf, poseAt } from '../../../src/world/bodies/clip';
import type { FrameBook, RegularBody } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, momentOf, regularBody, regularPainter } from '../../../src/world/bodies/regular';
import { sightOf, sightParts } from '../../../src/world/bodies/sight';
import { PAINTED } from '../../../src/world/bodies/index';
import { sightGlint } from '../../../src/world/effects/shots';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOWMAN = { id: 'enemy_la1_brigand_crossbowman', part: 'body-la1-brigand-crossbowman', card: 'Single Bolt, Skirmisher' } as const;
/** The card of his elite (game-plan/ENEMIES-behaviours.md l.252). */
const ELITE_CARD = 'Fan Shot, elite Skirmisher';
const HERALD = { id: 'enemy_la1_warhorn_herald', part: 'body-la1-warhorn-herald', card: 'Rally, War Banner' } as const;

interface Release { sight_key: string; sight_forward_L: number; sight_up_L: number }
const RELEASE = JSON.parse(readFileSync(`assets-src/${BOWMAN.part}/release.json`, 'utf8')) as Release;

/** The shapes the glint is made of (src/world/effects/shots.ts, sightGlint): the ice of code lays none of them. */
const GLINT_SHAPES: readonly string[] = ['diamond', 'disc'];
type Shape = readonly [string, number, number, number, number, number, number, number];
const near = (n: number): number => Math.round(n * 1e6) / 1e6;
/** A sink that writes down the shapes laid on it and nothing of the pictures. */
function shapesOf(now: number): { sink: WorldSink; shapes: Shape[] } {
  const shapes: Shape[] = [];
  const sink = withWord({ now, add: (shape, x, y, sx, sy, rot, colour, alpha) => { shapes.push([shape, near(x), near(y), near(sx), near(sy), near(rot), colour, near(alpha)]); }, picture: () => {} } as WorldSink);
  return { sink, shapes };
}
const book = (part: string): FrameBook => (name) => (name === SHADOW_FRAME ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1 / 2 } : name.startsWith(`${part}/`) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1, baked: true } : null);
const item = (look: string, over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form: 'regular', t: 0, value: 1, flags: 0, ...over }) as unknown as WorldItem;

/** The glint as the effects' painter lays it for this item at this tick, by this test's own sum of the place: null where the key laid is not the sight's. */
function glintAt(body: RegularBody, it: WorldItem, now: number, scale: number, rel: Release = RELEASE, card: string = BOWMAN.card): Shape[] | null {
  const pose = poseAt(body.clips, momentOf(it), now);
  if (frameOf(pose) !== rel.sight_key) return null;
  const c = body.clips.attacks.get(card as typeof BOWMAN.card)!.windup;
  const from = c.starts[pose.key]!, to = c.starts[pose.key + 1] ?? c.ticks;
  const share = (pose.t - from) / (to - from);
  const rot = pose.tilt * it.facing, tall = 1 + pose.squash;
  const lx = it.facing * rel.sight_forward_L * scale, ly = -rel.sight_up_L * tall * scale;
  const { sink, shapes } = shapesOf(now);
  sightGlint(sink, it.x + lx * Math.cos(rot) - ly * Math.sin(rot), it.y + lx * Math.sin(rot) + ly * Math.cos(rot), share, (behaviourAttackNumber(BOWMAN.card, 'shotDiameter_L') / 2) * scale);
  return shapes;
}

describe('THE SIGHT\'S GLINT ON THE BRIGAND CROSSBOWMAN\'S W3 (game-plan/ENEMIES-behaviours.md l.246)', () => {
  const body = regularBody(BOWMAN.id, BOWMAN.part);
  const a = body.clips.attacks.get(BOWMAN.card)!;

  for (const [name, over, radiusL, scale] of [
    ['facing right, at his keys\' own size', { x: 3, y: -2 }, 0, 1],
    ['facing left: the place mirrored about his ground point', { x: -1, y: 4, facing: -1 }, 0, 1],
    ['drawn at twice his keys\' size: the place and the glint twice as far and as large', { x: 0, y: 0, size: 2 }, 1, 2],
  ] as const) {
    it(`is laid on every step of the sight's key and on no other step of the tell, at the sight's place as the key is laid (${name})`, () => {
      const paint = regularPainter(body, book(BOWMAN.part), radiusL);
      let lit = 0, keyed = 0;
      for (let now = 0; now < a.times.tell; now++) {
        const it = item(BOWMAN.id, { state: 'tell', until: a.times.tell, card: BOWMAN.card, ...over });
        const { sink, shapes } = shapesOf(now);
        paint(it, sink);
        const want = glintAt(body, it, now, scale);
        expect(`step ${now}: ${JSON.stringify(shapes)}`).toBe(`step ${now}: ${JSON.stringify(want ?? [])}`);
        if (want !== null) keyed++;
        if (shapes.length > 0) lit++;
      }
      // the key is held for some steps, and on all but the first of them (the share 0: it opens from nothing) the glint is seen
      expect(keyed).toBeGreaterThan(1);
      expect(lit).toBe(keyed - 1);
    });
  }

  it('is not laid in his strike, his recovery, his walk, his death, nor while the ice holds him in his tell', () => {
    const paint = regularPainter(body, book(BOWMAN.part));
    // the glint is made of the shapes this test tells it by, and the ice of none of them
    { const { sink, shapes } = shapesOf(0); sightGlint(sink, 0, 0, 1, 1); expect([...new Set(shapes.map((s) => s[0]))].sort()).toEqual([...GLINT_SHAPES].sort()); }
    const none = (over: Record<string, unknown>, ticks: number): void => {
      for (let now = 0; now < ticks; now++) {
        const { sink, shapes } = shapesOf(now);
        paint(item(BOWMAN.id, over), sink);
        expect(`step ${now}: ${shapes.filter((s) => GLINT_SHAPES.includes(s[0])).length}`).toBe(`step ${now}: 0`);
      }
    };
    none({ state: 'strike', until: a.times.strike, card: BOWMAN.card }, a.times.strike);
    none({ state: 'recover', until: a.times.recovery, card: BOWMAN.card }, a.times.recovery);
    none({}, Math.ceil(body.clips.move.ticks));
    none({ deadAt: 0 }, body.clips.death.ticks);
    // held: the ice of code lays shapes of its own (ice.ts: boxes and triangles); the glint's are diamonds and a disc
    none({ state: 'tell', until: a.times.tell, card: BOWMAN.card, flags: FLAG.stunned }, a.times.tell);
  });

  it('the sight is the part\'s own measure, read from its file and never typed: a part of his lays the glint where its own folder holds the measure, and borrows no other part\'s place', () => {
    expect(sightOf(BOWMAN.part)).toEqual({ key: RELEASE.sight_key, forwardL: RELEASE.sight_forward_L, upL: RELEASE.sight_up_L });
    expect(body.over).toBeDefined();
    const his = PAINTED.filter((b) => b.id === BOWMAN.id).flatMap((b) => [{ part: b.part, elite: b.elite === true }, ...(b.further ?? []).map((f) => ({ part: f.part, elite: false }))]);
    expect(his.map((h) => h.part).sort()).toEqual([BOWMAN.part, `${BOWMAN.part}-elite`, `${BOWMAN.part}-tougher`]);
    // each of his parts is of pictures of its own (its quarrel's head stands elsewhere in its W3): the file of its own folder or no glint
    const measured = his.filter((h) => existsSync(`assets-src/${h.part}/release.json`)).map((h) => h.part).sort();
    expect(measured).toContain(BOWMAN.part);
    expect(sightParts().filter((p) => his.some((h) => h.part === p))).toEqual(measured);
    for (const h of his) expect(`${h.part}: ${regularBody(BOWMAN.id, h.part, h.elite).over !== undefined}`).toBe(`${h.part}: ${measured.includes(h.part)}`);
  });

  it('the elite lays it on his own W3, at the measure of his own folder, and lays none on his W4 (l.245: "W3 holds the straight aiming silhouette, sight glint at the origin. Elite W4 reveals a forked charge at the muzzle")', () => {
    const part = `${BOWMAN.part}-elite`;
    const rel = JSON.parse(readFileSync(`assets-src/${part}/release.json`, 'utf8')) as Release;
    const windup = (JSON.parse(readFileSync(`assets-src/${part}/part.json`, 'utf8')) as { looks: { sets: { windup: string[] } }[] }).looks[0]!.sets.windup;
    // his W4 is the last key of his wind-up and comes after the sight's key
    const last = windup[windup.length - 1]!;
    expect(windup.indexOf(rel.sight_key)).toBeGreaterThanOrEqual(0);
    expect(windup.indexOf(last)).toBeGreaterThan(windup.indexOf(rel.sight_key));
    // the measure is of his own keys: it is not the regular's place
    expect([rel.sight_forward_L, rel.sight_up_L]).not.toEqual([RELEASE.sight_forward_L, RELEASE.sight_up_L]);
    const elite = regularBody(BOWMAN.id, part, true);
    // the card the rules give an elite of his (game-plan/ENEMIES-behaviours.md l.252 to l.256, "W3 hold aim, W4 muzzle
    // branches into three"), and the regular's card where the body holds it: the glint is of the key, whichever plays it
    const cards = [...elite.clips.attacks.keys()] as string[];
    expect(cards).toContain(ELITE_CARD);
    const paint = regularPainter(elite, book(part), 0);
    for (const card of cards) {
      const ea = elite.clips.attacks.get(card as typeof BOWMAN.card)!;
      const lit = new Map<string, number>(), stood = new Set<string>();
      let keyed = 0, drawn = 0;
      for (let now = 0; now < ea.times.tell; now++) {
        const it = item(BOWMAN.id, { form: 'elite', state: 'tell', until: ea.times.tell, card, x: 2, y: 1, facing: -1 });
        const { sink, shapes } = shapesOf(now);
        paint(it, sink);
        const want = glintAt(elite, it, now, 1, rel, card);
        expect(`${card}, step ${now}: ${JSON.stringify(shapes)}`).toBe(`${card}, step ${now}: ${JSON.stringify(want ?? [])}`);
        const frame = frameOf(poseAt(elite.clips, momentOf(it), now));
        stood.add(frame);
        if (shapes.length > 0) lit.set(frame, (lit.get(frame) ?? 0) + 1);
        if (want !== null) keyed++;
        if (want !== null && want.length > 0) drawn++;
      }
      expect(`${card}: ${keyed > 1}`).toBe(`${card}: true`);
      expect([...lit.keys()]).toEqual([rel.sight_key]);
      // a key that begins between two steps is lit from its first step; one that begins on a step, from its second
      expect(lit.get(rel.sight_key)).toBe(drawn);
      expect(keyed - drawn).toBeLessThanOrEqual(1);
      if (card === ELITE_CARD) expect(stood.has(last)).toBe(true);
    }
  });

  it('the Warhorn Herald, whose part names no sight, lays no shape through his tell', () => {
    const herald = regularBody(HERALD.id, HERALD.part);
    const h = herald.clips.attacks.get(HERALD.card)!;
    const paint = regularPainter(herald, book(HERALD.part));
    for (let now = 0; now < h.times.tell; now++) {
      const { sink, shapes } = shapesOf(now);
      paint(item(HERALD.id, { state: 'tell', until: h.times.tell, card: HERALD.card }), sink);
      expect(shapes).toEqual([]);
    }
  });
});
