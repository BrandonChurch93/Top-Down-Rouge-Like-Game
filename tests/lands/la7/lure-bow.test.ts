// THE BOW OF A LURE BOLT, the keeper's row O2887 (his mail of Dec 10, 2026, 5:25 PM MT): a Lure Bolt may bow
// MORE than `courtier.lure_bulge_L`.
//
// The plan: game-plan/boss-cards/LA7-gloaming-glade.md l.76, the land table's row of the kit card M2: "Three
// curved Bolt lines (new FX: the 0.25 L Bolt line drawn as an arc), each passing through the rider's position
// at its lock and bowing `courtier.lure_bulge_L` = 1.0 L to one side at mid-length, left, right, left".
//
// THE FAULT IT HELD (src/sim/boss/marksman-la7-lure.ts, lureArc): of the circles through the bow's mouth and
// the rider's place the file took the gentlest whose bow is AT LEAST the plan's length. The bow of such a
// circle's arc is no even thing: where an arc comes clear of the ring's wall it runs on to a half turn, and
// its bow leaps from under the length to far over it. There the file answered the arc that leapt, a half
// circle that bows its whole radius. It was found by the sweep of small changes over the file
// (tests/lands/la7/small-changes.test.ts: the limits of its search changed by one lived, and where they
// changed an answer it was such an arc).
//
// THE CURE, the lead's ruling of Dec 10, 2026, 5:43 PM MT: "Where the bow leaps over the plans length the arc
// is null and the kits straight line is told, the plain attack as its card has it." The test that stood here
// as EXPECTED FAIL O2887 is plain in the head that holds the cure, and a scene that leaps is held to null.
//
// WHAT IS READ: the seam itself (`lureLines`, the Marksman's seam `lines`), handed the kit's straight line as
// the role makes it (marksman.ts, showLine: from the edge of her body on her line of aim to the first wall),
// in the Courtier's own fight of the fixture: its ring, its floor, her body and the data's numbers. THE BOW
// is read here from the pieces the seam answers, never from the file under test: the circle through the
// first point, a middle joint and the last point, and how far its arc stands at mid-length from the straight
// line between its two ends (the file's PICK of the line the bow is measured from, its l.131 to l.137: the
// row names none).
//
// THE SCENES are a lattice of the ring, the tests' own, no numbers of the game: her middle and his on even
// turns round the ring's middle at even shares of the way out to where a body of each may stand, each scene
// once bowing left and once right.
//
// MEASURED Dec 10, 2026, over main caf5e0f3: before the cure the seam bent 4,128 bolts of the lattice's 4,192
// and 48 of them bowed more than the length, the worst 4.82 L; with it the seam bends 4,080, each bowing the
// length itself, and leaves 112 straight. The figures of the head are in the mail of its hand-in.
import { describe, expect, it, vi } from 'vitest';
import { marksman } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { lureLines } from '../../../src/sim/boss/marksman-la7-lure';
import { toFirstWall } from '../../../src/sim/boss/role';
import { at, rideTo, roleFixture } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { LA7_READ_MS } from './limits';

vi.setConfig({ testTimeout: LA7_READ_MS });

const LAND = 7;
type F = RoleFixture<MarksmanKit>;
type P = { x: number; y: number };

/** The lattice: the turns round the ring's middle her middle and his are tried on, and the shares of the way out. */
const HER_TURNS = 8;
const HIS_TURNS = 16;
const SHARES = 4;
/** As near as two numbers of a search that closes in by halves need be (the unit file's CLOSE): no number of the game. */
const CLOSE = 9;

const fixture = (): F =>
  roleFixture((frame) => marksman(frame, [{ land: LAND, role: 'Marksman', name: 'the arc alone', key: 'lure.bow.test', seams: { lines: lureLines } }]), 'Marksman', false, LAND);

/** The places of the lattice: the ring's middle, and `turns` places on each of `SHARES` rings out to `most`. */
function lattice(middle: P, most: number, turns: number): P[] {
  const places: P[] = [{ x: middle.x, y: middle.y }];
  for (let s = 1; s <= SHARES; s++) for (let t = 0; t < turns; t++) places.push(at(middle, (t / turns) * 2 * Math.PI, (s / SHARES) * most));
  return places;
}

/** The middle of the circle through three places. */
function middleOf(a: P, b: P, c: P): P {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const aa = a.x * a.x + a.y * a.y;
  const bb = b.x * b.x + b.y * b.y;
  const cc = c.x * c.x + c.y * c.y;
  return { x: (aa * (b.y - c.y) + bb * (c.y - a.y) + cc * (a.y - b.y)) / d, y: (aa * (c.x - b.x) + bb * (a.x - c.x) + cc * (b.x - a.x)) / d };
}

/**
 * How far a bent bolt stands at its mid-length from the straight line between its two ends: its pieces'
 * joints lie on one circle's arc, and the arc's mid-length is where the circle stands farthest from that
 * line on the joints' side.
 */
function bowOf(joints: P[]): number {
  const first = joints[0]!;
  const last = joints[joints.length - 1]!;
  const mid = joints[Math.floor(joints.length / 2)]!;
  const c = middleOf(first, mid, last);
  const r = Math.hypot(first.x - c.x, first.y - c.y);
  const long = Math.hypot(last.x - first.x, last.y - first.y);
  // The line's own side, turned to where the joints are.
  let nx = -(last.y - first.y) / long;
  let ny = (last.x - first.x) / long;
  if ((mid.x - first.x) * nx + (mid.y - first.y) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return (c.x - first.x) * nx + (c.y - first.y) * ny + r;
}

type Laid = { her: P; him: P; nth: number; bow: number };

/** Every bolt the seam bends over the lattice, with its bow. */
function laid(f: F): Laid[] {
  const ring = f.fight.ring!;
  const bounds = f.state.field.bounds ?? null;
  const out: Laid[] = [];
  for (const her of lattice(ring, ring.r - f.body.radius, HER_TURNS)) {
    f.body.pos = { ...her };
    f.body.prev = { ...her };
    for (const him of lattice(ring, ring.r - f.data.number('rider_body_radius_L'), HIS_TURNS)) {
      // Where he stands inside her body no bolt is aimed at him from its edge.
      if (Math.hypot(him.x - her.x, him.y - her.y) <= f.body.hurtRadius) continue;
      rideTo(f, him);
      rideTo(f, him);
      const aim = Math.atan2(him.y - her.y, him.x - her.x);
      const mouth = at(her, aim, f.body.hurtRadius);
      const end = at(mouth, aim, toFirstWall(bounds, ring, mouth, aim));
      // The burst's lines bow \"left, right, left\" (l.76): the first and the second are the two sides.
      for (const nth of [0, 1]) {
        const answer = lureLines(f.state, f.ctx, f.fight, f.body, 'burst', nth, [{ x0: mouth.x, y0: mouth.y, x1: end.x, y1: end.y }]);
        if (!answer) continue;
        const joints = [{ x: answer.lines[0]!.x0, y: answer.lines[0]!.y0 }, ...answer.lines.map((s) => ({ x: s.x1, y: s.y1 }))];
        if (joints.length < 3) throw new Error(`a bent bolt of ${answer.lines.length} piece(s): no circle is read from it`);
        out.push({ her, him, nth, bow: bowOf(joints) });
      }
    }
  }
  return out;
}

describe('the bow of a Lure Bolt over the Courtier\'s ring (LA7-gloaming-glade.md l.76), the keeper\'s row O2887', () => {
  it('the seam bends bolts over the lattice, and none bows less than courtier.lure_bulge_L', () => {
    const f = fixture();
    const bulge = f.data.number('courtier.lure_bulge_L');
    const all = laid(f);
    expect(all.length).toBeGreaterThan(0);
    // One at least bows the plan's length itself: the reading of the bow here and the file's are one.
    expect(all.some((b) => Math.abs(b.bow - bulge) < 10 ** -CLOSE)).toBe(true);
    const under = all.filter((b) => b.bow < bulge - 10 ** -CLOSE);
    expect(under.map((b) => `her ${b.her.x},${b.her.y} him ${b.him.x},${b.him.y} line ${b.nth}: ${b.bow}`)).toEqual([]);
  });

  it('every bolt the seam bends over the lattice bows courtier.lure_bulge_L at its mid-length, and none bows more (the keeper\'s row O2887)', () => {
    const f = fixture();
    const bulge = f.data.number('courtier.lure_bulge_L');
    const over = laid(f).filter((b) => b.bow > bulge + 10 ** -CLOSE);
    expect(over.map((b) => `her ${b.her.x},${b.her.y} him ${b.him.x},${b.him.y} line ${b.nth}: ${b.bow}`)).toEqual([]);
  });

  it('where the bow leaps the seam answers null and the kit\'s straight line stands (the lead\'s ruling of Dec 10, 2026, 5:43 PM MT)', () => {
    // A scene of the lattice that leapt before the cure, to either side: her middle half the way out to where
    // her body may stand, he three quarters of the way out to where his may, straight outward of her. Every
    // gentler arc through his place meets the ring's wall before it has bowed the length, and the first that
    // comes clear of the wall is a half circle that bows more than it.
    const f = fixture();
    const ring = f.fight.ring!;
    const bounds = f.state.field.bounds ?? null;
    const outward = 0;
    const her = at(ring, outward, ((SHARES / 2) / SHARES) * (ring.r - f.body.radius));
    const him = at(ring, outward, ((SHARES - 1) / SHARES) * (ring.r - f.data.number('rider_body_radius_L')));
    f.body.pos = { ...her };
    f.body.prev = { ...her };
    rideTo(f, him);
    rideTo(f, him);
    const mouth = at(her, outward, f.body.hurtRadius);
    // He stands ahead of the bow's mouth, on the ground: no other PICK of the file answers null here.
    expect(Math.hypot(him.x - ring.x, him.y - ring.y)).toBeGreaterThan(Math.hypot(mouth.x - ring.x, mouth.y - ring.y));
    const end = at(mouth, outward, toFirstWall(bounds, ring, mouth, outward));
    for (const nth of [0, 1]) {
      expect(lureLines(f.state, f.ctx, f.fight, f.body, 'burst', nth, [{ x0: mouth.x, y0: mouth.y, x1: end.x, y1: end.y }]), `line ${nth}`).toBeNull();
    }
  });
});
