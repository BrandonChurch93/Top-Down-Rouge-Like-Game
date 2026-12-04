// Between the Stilts, the signature of the Hollow Herald (game-plan/boss-cards/LA7-gloaming-glade.md l.164 to
// l.170): one describe a line of its card, Sees, Happens, Can do, Never. Every expected number is read from
// the data by its name, never from the role's kit or the signature's file.
//
// The role asks at every seam of the signature (`begin`, `tick`, `staggers`), and the tests ride the role's
// own loop: the knight is put on one side of the line between the Herald's feet and then on the other, a
// stride a tick, as the rider's module would move him once the Herald's body gives no shove (WAITS, below).
//
// Every number of this signature has its name in the data: no stand-in is used.
import { describe, expect, it, vi } from 'vitest';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { BETWEEN_THE_STILTS_KEY, betweenTheStilts, stiltsOwn } from '../../../src/sim/boss/warlord-la7';
import { NEAR, rideTo, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, landFixture, saidAt } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;
type P = { x: number; y: number };

const LAND = 7;

/** The Hollow Herald: the Warlord's role with the Glade's signature. */
const herald = (strong = false): F => landFixture((frame) => warlord(frame, [betweenTheStilts()]), LAND, 'Warlord', strong);
/** The role with no signature handed in. */
const plain = (strong = false): F => landFixture(warlord, LAND, 'Warlord', strong);
const own = (f: F) => warlordOwn(f.fight);
const stilts = (f: F) => stiltsOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const gap = (f: F) => n(f, 'herald.stilt_gap_L');
const toppleTicks = (f: F) => f.ctx.ticks(n(f, 'herald.topple_open_s'));

/** True in the phases the card plants the stilts wide in (l.165). */
const plantsIn = (phase: string, attack: string) => (phase === 'tell' && (attack === 'call' || attack === 'roar')) || (phase === 'recovery' && attack === 'call');

/** Run to the tick the signature sees the stilts planted wide in a phase of an attack. */
function planted(f: F, phase: string, attack: string): void {
  until(f, () => stilts(f).wide && own(f).phase === phase && own(f).attack === attack, `the stilts planted wide in the ${attack}'s ${phase}`);
}

/** The two feet, the middle between them, the step of length one along them, and the one across them. */
function feet(f: F) {
  const s = stilts(f);
  const a = { x: s.x0, y: s.y0 };
  const b = { x: s.x1, y: s.y1 };
  const long = far(a, b);
  const along = { x: (b.x - a.x) / long, y: (b.y - a.y) / long };
  return { a, b, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, along, across: { x: -along.y, y: along.x } };
}

/** A place by the line between the feet: so far along it from its middle, so far across it. */
function by(f: F, along: number, across: number): P {
  const s = feet(f);
  return { x: s.mid.x + s.along.x * along + s.across.x * across, y: s.mid.y + s.along.y * along + s.across.y * across };
}

/** A stride of the knight's, as long as his speed gives in a tick. */
const stride = (f: F) => n(f, 'knight_ride_speed_L_s') / f.ctx.ticks(1);

/** The knight rides one stride over the line of the feet, so far along it from its middle: the tick of the crossing. */
function ridesOver(f: F, along = 0): void {
  rideTo(f, by(f, along, stride(f) / 2));
  const to = by(f, along, -stride(f) / 2);
  rideTo(f, to);
  tick(f);
  // He stands where the stride left him (the rider's stand-in of these tests moves nobody).
  rideTo(f, to);
}

describe('Between the Stilts, Sees (LA7 l.165)', () => {
  it('the stilts are planted wide through the tells of the Call to Arms and the Rallying Roar and the call\'s recovery, and in no other phase, in both forms', () => {
    for (const strong of [false, true]) {
      const f = herald(strong);
      expect(f.fight.own[BETWEEN_THE_STILTS_KEY]).toEqual({ wide: false, x0: f.body.pos.x, y0: f.body.pos.y, x1: f.body.pos.x, y1: f.body.pos.y, crossed: false, fell: -1, down: false });
      const wideIn = new Set<string>();
      const narrowIn = new Set<string>();
      until(f, () => {
        // The signature is asked before the role's phase turns: it has seen the phase the tick began in.
        const began = { phase: own(f).phase, attack: own(f).attack };
        tick(f);
        expect(stilts(f).wide).toBe(plantsIn(began.phase, began.attack));
        // Drawn in, both feet are under its body.
        if (!stilts(f).wide) expect(stilts(f)).toMatchObject({ x0: f.body.prev.x, y0: f.body.prev.y, x1: f.body.prev.x, y1: f.body.prev.y });
        else expect(far(feet(f).a, feet(f).b)).toBeGreaterThan(0);
        (stilts(f).wide ? wideIn : narrowIn).add(`${began.phase} ${began.attack}`.trim());
        return own(f).loop >= 2;
      }, 'two loops');
      expect([...wideIn].sort()).toEqual(['recovery call', 'tell call', 'tell roar']);
      expect(narrowIn).toContain('strike roar');
      expect(narrowIn).toContain('recovery roar');
      expect(narrowIn).toContain('rest');
      expect(narrowIn).toContain('opening');
      if (strong) expect(narrowIn).toContain('tell muster');
    }
  });

  it('herald.stilt_gap_L of clear floor between its feet, its middle between them, to its left and its right as it faces the knight', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    const s = feet(f);
    expect(far(s.a, s.b)).toBeCloseTo(gap(f), 9);
    expect(far(s.mid, f.body.pos)).toBeLessThan(NEAR * NEAR);
    const knight = f.state.rider.pos;
    const toward = { x: knight.x - f.body.pos.x, y: knight.y - f.body.pos.y };
    expect(far(toward, { x: 0, y: 0 })).toBeGreaterThan(gap(f));
    expect(toward.x * s.along.x + toward.y * s.along.y).toBeCloseTo(0, 9);
  });

  it('the arch is neutral: the signature lays no hazard, and the fight of a knight who never rides under is the role\'s own', () => {
    const f = herald(true);
    const p = plain(true);
    let seen = 0;
    until(f, () => {
      expect(JSON.stringify(f.state.hazards)).toBe(JSON.stringify(p.state.hazards));
      expect(f.body.pos).toEqual(p.body.pos);
      expect(own(f)).toEqual(own(p));
      expect(f.fight.open).toBe(p.fight.open);
      seen += f.state.hazards.length;
      tick(p);
      return own(f).loop >= 2;
    }, 'two loops');
    expect(seen).toBeGreaterThan(0);
    expect(p.fight.own[BETWEEN_THE_STILTS_KEY]).toBeUndefined();
    expect(JSON.parse(JSON.stringify(f.fight.own[BETWEEN_THE_STILTS_KEY]))).toEqual(f.fight.own[BETWEEN_THE_STILTS_KEY]);
  });
});

describe('Between the Stilts, Happens (LA7 l.166)', () => {
  it('the knight rides between the stilts in the call\'s tell: it topples for herald.topple_open_s, open, its standard down, and the call\'s mark that was not live is cleared', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    // The call's marks are its entry marks on the ring wall: no guard has stepped in yet.
    expect(own(f).marks.length).toBeGreaterThan(0);
    expect(own(f).guards).toEqual([]);
    ridesOver(f);
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
    expect(own(f).toppled).toBe(true);
    expect(standing(f)).toEqual([]);
    expect(stilts(f).fell).toBe(0);
    expect(stilts(f)).toMatchObject({ wide: false, crossed: false, x0: f.body.pos.x, y0: f.body.pos.y, x1: f.body.pos.x, y1: f.body.pos.y });
    const open = until(f, () => {
      expect(own(f).toppled).toBe(f.fight.open);
      return !f.fight.open;
    }, 'the topple ends');
    expect(open).toBe(toppleTicks(f));
    // The call that was broken off called nobody, and is not played after the topple.
    expect(own(f).guards).toEqual([]);
    expect(f.calls.helpers).toEqual([]);
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).attack).toBe('roar');
  });

  it('the same in the roar\'s tell and in the call\'s recovery', () => {
    for (const [phase, attack] of [['tell', 'roar'], ['recovery', 'call']] as const) {
      const f = herald();
      planted(f, phase, attack);
      ridesOver(f);
      expect(own(f).phase).toBe('beat');
      expect(own(f).toppled).toBe(true);
      expect(until(f, () => {
        // A roar that was broken off blows no gust.
        expect(own(f).gust).toBe(0);
        return !f.fight.open;
      }, 'the topple ends')).toBe(toppleTicks(f));
    }
  });

  it('after the topple it rises and the loop goes on: the standard stands again', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    ridesOver(f);
    until(f, () => !f.fight.open, 'the topple ends');
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).toppled).toBe(false);
    expect(own(f).loop).toBe(0);
  });

  it('the crossing counts between the feet and on a foot, and not beyond a foot', () => {
    for (const [along, falls] of [[0, true], [0.5 - NEAR, true], [-0.5, true], [0.5 + NEAR, false], [-0.5 - NEAR, false]] as const) {
      const f = herald();
      planted(f, 'tell', 'call');
      ridesOver(f, along * gap(f));
      expect(own(f).phase).toBe(falls ? 'beat' : 'tell');
    }
  });

  it('the crossing is the knight\'s middle passing over the line: a stride that ends on it counts, one that only nears it does not, nor one along it, nor standing on it', () => {
    const cases: [string, (f: F) => [P, P], boolean][] = [
      ['ends on the line', (f) => [by(f, 0, stride(f)), by(f, 0, 0)], true],
      ['nears the line', (f) => [by(f, 0, 2 * stride(f)), by(f, 0, stride(f))], false],
      ['leaves the line', (f) => [by(f, 0, 0), by(f, 0, stride(f))], false],
      ['along the line', (f) => [by(f, -stride(f), 0), by(f, stride(f), 0)], false],
      ['stands on the line', (f) => [by(f, 0, 0), by(f, 0, 0)], false],
      ['stands beside it', (f) => [by(f, 0, stride(f)), by(f, 0, stride(f))], false],
    ];
    for (const [what, ride, falls] of cases) {
      const f = herald();
      planted(f, 'tell', 'call');
      const [from, to] = ride(f);
      rideTo(f, from);
      rideTo(f, to);
      tick(f);
      expect(own(f).phase, what).toBe(falls ? 'beat' : 'tell');
    }
  });

  it('riding over the same line while the stilts are not planted wide topples nothing', () => {
    const f = herald();
    for (const [phase, attack] of [['rest', ''], ['strike', 'roar'], ['recovery', 'roar']] as const) {
      // Two ticks of the phase are left: both strides fall in it.
      until(f, () => !stilts(f).wide && own(f).phase === phase && own(f).attack === attack && own(f).until - f.state.clock.tick > 2, `${attack} ${phase}`);
      const middle = { ...f.body.pos };
      rideTo(f, { x: middle.x, y: middle.y - stride(f) / 2 });
      rideTo(f, { x: middle.x, y: middle.y + stride(f) / 2 });
      tick(f);
      rideTo(f, { x: middle.x - stride(f) / 2, y: middle.y });
      rideTo(f, { x: middle.x + stride(f) / 2, y: middle.y });
      tick(f);
      expect(own(f).phase).toBe(phase);
      expect(stilts(f).fell).toBe(-1);
      // He rides off, clear of where the stilts will be planted next.
      rideTo(f, { x: middle.x + gap(f), y: middle.y });
      rideTo(f, { x: middle.x + gap(f), y: middle.y });
    }
  });

  it('once per loop: a second ride under in the loop topples nothing; the next loop\'s does', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    ridesOver(f);
    until(f, () => !f.fight.open, 'the topple ends');
    planted(f, 'tell', 'roar');
    expect(own(f).loop).toBe(0);
    ridesOver(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).toppled).toBe(false);
    until(f, () => own(f).loop === 1, 'the next loop');
    planted(f, 'tell', 'roar');
    ridesOver(f);
    expect(own(f).phase).toBe('beat');
    expect(stilts(f).fell).toBe(1);
    expect(until(f, () => !f.fight.open, 'the topple ends')).toBe(toppleTicks(f));
  });

  // "While the stilts are planted wide the Herald's body gives no shove ... and the stilts are thin posts
  // that do not block the knight" (l.166): the rider's module reads `wide` of this state (src/sim/rider/
  // stand.ts, onWideStilts). Its test is a ridden fight in the real loop: warlord-la7-ride.test.ts.
});

describe('Between the Stilts, Can do (LA7 l.167)', () => {
  it('ride straight under it when it plants its stilts for a call: from before it, through its middle, a stride a tick', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    // He comes from where he stood when it planted them, straight at its middle and on.
    const start = { ...f.state.rider.pos };
    const whole = far(start, f.body.pos);
    const u = { x: (f.body.pos.x - start.x) / whole, y: (f.body.pos.y - start.y) / whole };
    let rode = whole - gap(f) / 2;
    rideTo(f, { x: start.x + u.x * rode, y: start.y + u.y * rode });
    until(f, () => {
      if (own(f).phase === 'beat') return true;
      expect(own(f).phase).toBe('tell');
      rode += stride(f);
      rideTo(f, { x: start.x + u.x * rode, y: start.y + u.y * rode });
      return false;
    }, 'the topple');
    expect(rode).toBeGreaterThanOrEqual(whole);
    expect(rode).toBeLessThan(whole + stride(f));
    expect(f.fight.open).toBe(true);
  });
});

describe('Between the Stilts, Never (LA7 l.168)', () => {
  it('riding under it never hurts the knight: the topple lays no hazard', () => {
    const f = herald();
    planted(f, 'tell', 'roar');
    ridesOver(f);
    until(f, () => {
      expect(standing(f)).toEqual([]);
      return !f.fight.open;
    }, 'the topple ends');
  });

  it('the stilts never close on him: the feet stand where they were planted while the knight rides about', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    const was = feet(f);
    let k = 0;
    rideTo(f, { x: f.body.pos.x + gap(f), y: f.body.pos.y });
    rideTo(f, { x: f.body.pos.x + gap(f), y: f.body.pos.y });
    until(f, () => {
      if (!stilts(f).wide) return true;
      expect(feet(f).a).toEqual(was.a);
      expect(feet(f).b).toEqual(was.b);
      // He rides round it, beyond its feet.
      k += 1;
      rideTo(f, { x: f.body.pos.x + Math.cos(k / 7) * gap(f), y: f.body.pos.y + Math.sin(k / 7) * gap(f) });
      return false;
    }, 'the stilts are drawn in');
    expect(k).toBeGreaterThan(1);
    expect(stilts(f).fell).toBe(-1);
  });

  it('a Standard Reave is never told while the stilts are planted wide: with the knight beside it the whole fight', () => {
    for (const strong of [false, true]) {
      const f = herald(strong);
      let reaves = 0;
      until(f, () => {
        // Beside it, beyond its feet: near enough for the Reave, and never between the stilts.
        rideTo(f, { x: f.body.pos.x + gap(f), y: f.body.pos.y });
        rideTo(f, { x: f.body.pos.x + gap(f), y: f.body.pos.y });
        tick(f);
        if (own(f).attack === 'reave') reaves += 1;
        if (stilts(f).wide) expect(['call', 'roar']).toContain(own(f).attack === '' ? 'call' : own(f).attack);
        if (own(f).attack === 'reave') expect(stilts(f).wide && own(f).phase !== 'tell').toBe(false);
        return own(f).loop >= 2;
      }, 'two loops');
      expect(reaves).toBeGreaterThan(0);
      expect(stilts(f).fell).toBe(-1);
    }
  });
});

describe('Between the Stilts, its sounds (game-plan/sound/cues.tsv, B325 and B326)', () => {
  it('the data asks for both cues by a moment of the Hollow Herald, and of its stronger form', () => {
    for (const strong of [false, true]) {
      const f = herald(strong);
      expect(cueAsks(f, 'B325', 'bossBeat', 'B325')).toBe(true);
      expect(cueAsks(f, 'B326', 'bossBeat', 'B326')).toBe(true);
    }
  });

  it('B325, the topple clatter: not said while the stilts stand planted; said on the tick the knight rides between them, once', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    expect(saidAt(f, 'B325')).toEqual([]);
    ridesOver(f);
    expect(own(f).toppled).toBe(true);
    const fell = f.state.clock.tick;
    expect(saidAt(f, 'B325')).toEqual([fell]);
    expect(stilts(f).down).toBe(true);
    until(f, () => !f.fight.open, 'the topple ends');
    expect(saidAt(f, 'B325')).toEqual([fell]);
  });

  it('B326, the rise creak: not said through the topple; said on the tick after the stand\'s last, once', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    ridesOver(f);
    until(f, () => {
      expect(saidAt(f, 'B326')).toEqual([]);
      return !f.fight.open;
    }, 'the topple ends');
    tick(f);
    const rose = f.state.clock.tick;
    expect(saidAt(f, 'B326')).toEqual([rose]);
    expect(stilts(f).down).toBe(false);
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(saidAt(f, 'B326')).toEqual([rose]);
  });

  it('B326 is said for a topple broken off by a Rise again as well', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    ridesOver(f);
    expect(f.fight.open).toBe(true);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'herald.topple_open_s'));
    expect(saidAt(f, 'B326')).toEqual([]);
    tick(f);
    expect(saidAt(f, 'B326')).toEqual([f.state.clock.tick]);
    expect(stilts(f).down).toBe(false);
  });

  it('a crossing beyond a foot topples nothing and says nothing; nor does the role with no signature, nor a knight who never rides under', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    ridesOver(f, gap(f));
    expect(own(f).toppled).toBe(false);
    until(f, () => own(f).loop >= 1, 'a whole loop');
    expect(saidAt(f, 'B325')).toEqual([]);
    expect(saidAt(f, 'B326')).toEqual([]);
    const p = plain();
    until(p, () => own(p).loop >= 1, 'a whole loop');
    expect(saidAt(p, 'B325')).toEqual([]);
    expect(saidAt(p, 'B326')).toEqual([]);
  });

  it('each topple says its own pair: the next loop\'s topple says both again', () => {
    const f = herald();
    planted(f, 'tell', 'call');
    ridesOver(f);
    until(f, () => own(f).loop >= 1 && stilts(f).wide, 'the stilts planted in the next loop');
    ridesOver(f);
    expect(own(f).toppled).toBe(true);
    expect(saidAt(f, 'B325')).toHaveLength(2);
    until(f, () => !f.fight.open, 'the topple ends');
    tick(f);
    expect(saidAt(f, 'B326')).toHaveLength(2);
  });
});
