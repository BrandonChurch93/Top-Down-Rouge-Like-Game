// Contract 3 for the weapons (src/sim/contract; work/CONTRACT-3-ASKS.md W1, W3, W4, E14, V8, B15): the named
// moments (the event weaponFired), the status laid (statusLaid), what a body shows (Enemy.shown) and the
// shapes for the scene (state.shapes). No rule of the weapons reads any of them, and ONE rule of the game
// reads the shapes: the Fae Glamour copy's pop (O580; ENEMIES-behaviours.md l.597, "a swept rider weapon
// hitbox touching that circle ... pops it immediately"; src/sim/enemies/glamour.ts, `weaponTouched`, the land
// rules' builder's, by the lead's yes of Dec 5, 2026, 3:19 AM MT and his ruling of 3:59 AM MT: the pictures
// that are no box pop nothing, the fields that live between their beats stay in). The events, the status
// laid and what a body shows are read by no rule. These tests read what the weapons say against what the
// weapons did (the slot's own counts, the hits sent, the status a body shows). Every expected number is read
// from the data, from the slot or from the hits.
import { describe, expect, it } from 'vitest';
import { atan2, cos, sin } from '../../../src/core/math';
import { fusions, proseNumber, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { CONTRACT_3_EVENTS, EVENT_TYPES, LAID_STATUSES, noteDeparture, SHOWN_STATUSES, solidCapsule, solidCircle, WEAPON_BEATS } from '../../../src/sim/contract/index';
import type { BarrierAsk, Enemy, Fixture, LaidStatus, RiderHit, ShownStatus, SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { addShock, animScale, DEG, facingAngle, LEFT, LINE_SLOT, TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { bulwarkBlock } from '../../../src/sim/weapons/iron_bulwark';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { MARK } from '../../../src/sim/weapons/shape_hits';
import { isWait } from './falcons_wait';
import { checkRows, forward, fusionRow, rideStraight, rowSetting, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

describe('the events the weapons send are the contract\'s', () => {
  // A name of either list is a kind of the contract (src/sim/contract/README.md, pick 15; the integration
  // bed's own rule, tests/sim/integration/bed.ts, KINDS).
  const names: readonly string[] = [...EVENT_TYPES, ...CONTRACT_3_EVENTS];

  it('every weapon at its first rank and its evolved row and every fusion sends only events the contract names, weaponFired and statusLaid among them', () => {
    const all = new Set<string>();
    for (const c of CARRIED) {
      const id = `${c.id}, ${c.row.label}`;
      const fx = weaponFixture(c.id, c.row.rank, c.row.form);
      still(fx, 1, 0);
      const sent = new Set<string>();
      for (let i = 0; i < fx.ctx.ticks(settingNumber('status_shock_s')); i++) {
        weapons.fire(fx.state, fx.ctx);
        for (const e of fx.ctx.takeEvents()) sent.add(e.type);
        fx.state.clock.tick += 1;
      }
      expect([...sent].filter((type) => !names.includes(type)), id).toEqual([]);
      for (const type of sent) all.add(type);
    }
    expect(all.has('weaponFired')).toBe(true);
    expect(all.has('statusLaid')).toBe(true);
  });
});

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };
type Laid = Extract<SimEvent, { type: 'statusLaid' }> & { tick: number };

/** What the weapons said, tick by tick. */
interface Seen {
  fired: Fired[];
  laid: Laid[];
  /** The tick of each entry of `shapes` and `shown`. */
  ticks: number[];
  shapes: WeaponShape[][];
  /** What every body on the field shows after the tick; a body that shows nothing has no entry. */
  shown: Map<number, ShownStatus[]>[];
}

const nothing = (): Seen => ({ fired: [], laid: [], ticks: [], shapes: [], shown: [] });

/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with everything the weapons said kept. */
function watch(fx: Fixture, ticks: number, each?: (fx: Fixture) => void, seen: Seen = nothing()): Seen {
  for (let i = 0; i < ticks; i++) {
    each?.(fx);
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    for (const e of fx.ctx.takeEvents()) {
      if (e.type === 'weaponFired') seen.fired.push({ ...e, tick });
      if (e.type === 'statusLaid') seen.laid.push({ ...e, tick });
    }
    seen.ticks.push(tick);
    seen.shapes.push(fx.state.shapes.map((s) => ({ ...s })));
    seen.shown.push(new Map(fx.state.enemies.filter((e) => e.shown).map((e) => [e.id, [...e.shown!]])));
    fx.state.clock.tick += 1;
  }
  return seen;
}

/** A span every weapon starts an attack in, and a snare's whole armed life (asserted where it is leaned on). */
const span = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');

/**
 * True where a circle lies at a body's place: the tell of a dive, which the flock says AT THE FOE the dive goes
 * for beside the dive's own shape (storm_falcons.ts, `flock`; dive_tell.test.ts; the lead's row of Dec 6, 2026,
 * 5:41 PM MT). A dive's own shape, the witness of its start and of its flight, lies at the falcon.
 */
function atFoe(fx: Fixture, s: { shape: { kind: string; x?: number; y?: number } }): boolean {
  return s.shape.kind === 'circle' && fx.state.enemies.some((e) => e.pos.x === s.shape.x && e.pos.y === s.shape.y);
}

/**
 * Still bodies for every weapon to act on: one a body's width ahead, one half the aim's reach ahead, one
 * beside, one where the first snare of a line drops and one on the Maw's first jaw (iron_snares.test.ts,
 * `behind` and `jaw`).
 */
function field(fx: Fixture, form: Enemy['form'] = 'regular'): Enemy[] {
  const facing = forward(fx).x;
  const jaw = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[0]! * DEG;
  const ring = planWord('w_snares_ring_L_evolved');
  return [
    still(fx, body * facing, 0, form),
    still(fx, (reach / 2) * facing, 0, form),
    still(fx, 0, body + body, form),
    still(fx, -planWord('w_snares_line_first_L') * facing, 0, form),
    still(fx, cos(jaw) * ring, sin(jaw) * ring, form),
  ];
}

interface Carried { id: string; row: CheckRow }
/** Every weapon at its first rank and its evolved row, and every fusion. */
const CARRIED: Carried[] = [
  ...Object.keys(weaponRows).flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
  ...Object.keys(fusions).map((id) => ({ id, row: fusionRow(id) })),
];
const name = (c: Carried) => `${c.id}, ${c.row.label}`;
const slotOf = (fx: WeaponFixture) => fx.state.build.weapons.indexOf(fx.slot);
/** The name `shown` gives the status `statusLaid` names. */
const shownAs = (s: LaidStatus): ShownStatus => (s === 'freeze' ? 'frozen' : s);

describe('contract 3: what every weapon says holds together', () => {
  for (const c of CARRIED) {
    const fx = weaponFixture(c.id, c.row.rank, c.row.form);
    const bodies = field(fx);
    const seen = watch(fx, span(fx));

    it(`${name(c)}: every beat is one of the contract's, under the slot's item, index and form; \`last\` only on \`end\``, () => {
      for (const b of seen.fired) {
        expect(WEAPON_BEATS).toContain(b.beat);
        expect({ slot: b.slot, weapon: b.weapon, form: b.form }).toEqual({ slot: slotOf(fx), weapon: c.id, form: c.row.form });
        if (b.beat !== 'end') expect(b.last).toBeUndefined();
      }
    });

    it(`${name(c)}: a shape keeps its id, its start and its kind for its whole life, and no id comes back`, () => {
      const known = new Map<number, { from: number; kind: string; open: boolean }>();
      let greatest = 0;
      seen.shapes.forEach((shapes, i) => {
        const ids = shapes.map((s) => s.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const s of shapes) {
          expect({ slot: s.slot, weapon: s.weapon, form: s.form }).toEqual({ slot: slotOf(fx), weapon: c.id, form: c.row.form });
          // The tick is inside the shape's own life.
          expect(s.from).toBeLessThanOrEqual(seen.ticks[i]!);
          expect(s.until).toBeGreaterThanOrEqual(seen.ticks[i]!);
          const was = known.get(s.id);
          if (was) expect({ from: s.from, kind: s.shape.kind, open: true }).toEqual(was);
          else {
            // A new shape's id is past every id given before.
            expect(s.id).toBeGreaterThan(greatest);
            known.set(s.id, { from: s.from, kind: s.shape.kind, open: true });
          }
          greatest = Math.max(greatest, s.id);
        }
        for (const [id, was] of known) if (!ids.includes(id)) was.open = false;
      });
    });

    it(`${name(c)}: a status is told laid on the tick a body starts to show it, once, and on no other`, () => {
      for (const e of bodies) {
        for (const status of LAID_STATUSES) {
          const told = seen.laid.filter((l) => l.id === e.id && l.status === status).map((l) => l.tick);
          const gained = seen.ticks.filter((_, i) => {
            const now = seen.shown[i]!.get(e.id)?.includes(shownAs(status)) === true;
            const before = i > 0 && seen.shown[i - 1]!.get(e.id)?.includes(shownAs(status)) === true;
            return now && !before;
          });
          expect(told).toEqual(gained);
        }
      }
      for (const l of seen.laid) expect(l.weapon).toBe(c.id);
    });

    it(`${name(c)}: a body shows its statuses in the contract's order, each once, and nothing when it has none`, () => {
      for (const shown of seen.shown) {
        for (const list of shown.values()) {
          expect(list.length).toBeGreaterThan(0);
          expect(list).toEqual(SHOWN_STATUSES.filter((s) => list.includes(s)));
        }
      }
    });
  }
});

describe('contract 3: the beat `fire` is the start of an attack', () => {
  /** The weapons whose attack starts on their cooldown's own clock (frame.ts, cycle). */
  const STARTS = [
    'greatsword', 'fireball', 'longbow', 'cinder_hatchets', 'pyre_nova', 'frost_horn', 'thunder_bell', 'blight_curse',
    'plague_mire', 'iron_snares', 'iron_bulwark',
  ];
  for (const c of CARRIED.filter((x) => STARTS.includes(x.id))) {
    it(`${name(c)}: one \`fire\` for each attack the slot counts, where the knight stands`, () => {
      const fx = weaponFixture(c.id, c.row.rank, c.row.form);
      field(fx);
      const fires = watch(fx, span(fx)).fired.filter((b) => b.beat === 'fire');
      expect(fx.slot.own['attackNo']).toBeGreaterThan(0);
      expect(fires.length).toBe(fx.slot.own['attackNo']);
      for (const b of fires) expect(b.pos).toEqual(fx.state.rider.pos);
    });
  }

  for (const r of checkRows('knight_lance')) {
    it(`knight_lance, ${r.label}: a standing knight's thrusts are \`fire\`; a couched one is \`couchedThrust\` in its place, told \`couched\` before`, () => {
      const standing = weaponFixture('knight_lance', r.rank, r.form);
      field(standing);
      const jabs = watch(standing, span(standing)).fired;
      expect(jabs.filter((b) => b.beat === 'fire').length).toBe(standing.slot.own['attackNo']);
      expect(jabs.filter((b) => b.beat === 'couched' || b.beat === 'couchedThrust')).toEqual([]);

      const riding = weaponFixture('knight_lance', r.rank, r.form);
      field(riding);
      const seen = watch(riding, span(riding), rideStraight).fired;
      const told = seen.filter((b) => b.beat === 'couched');
      const couched = seen.filter((b) => b.beat === 'couchedThrust');
      const plain = seen.filter((b) => b.beat === 'fire');
      expect(couched.length).toBeGreaterThan(0);
      expect(couched.length + plain.length).toBe(riding.slot.own['attackNo']);
      // Never both for one attack; the couch is told at or before its first thrust, and before each one.
      for (const b of couched) expect(plain.some((p) => p.tick === b.tick)).toBe(false);
      expect(told.length).toBeGreaterThan(0);
      expect(told[0]!.tick).toBeLessThanOrEqual(couched[0]!.tick);
      // The couch clock runs from the tick before the first step is seen, so the first thrust is no couched one.
      expect(told[0]!.tick).toBeGreaterThanOrEqual(riding.ctx.ticks(rowSetting('w_lance_couch_s', r)));
    });
  }
});

describe('contract 3: the Censer', () => {
  const rows = checkRows('censer');
  for (const r of rows) {
    it(`${r.label}: \`burn\` once on each tick of the circle that burns a foe, none with no foe inside, and never \`fire\``, () => {
      const empty = weaponFixture('censer', r.rank, r.form);
      still(empty, reach + reach, 0);
      expect(watch(empty, span(empty)).fired).toEqual([]);
      expect(empty.slot.own['attackNo']).toBeGreaterThan(0);

      const fx = weaponFixture('censer', r.rank, r.form);
      still(fx, body, 0);
      still(fx, 0, body);
      const seen = watch(fx, span(fx));
      expect(seen.fired.every((b) => b.beat === 'burn')).toBe(true);
      expect(seen.fired.length).toBe(fx.slot.own['attackNo']);
      // The smoke stands for the scene on every tick, with one id.
      expect(new Set(seen.shapes.map((s) => s.map((x) => x.id).join())).size).toBe(1);
      expect(seen.shapes[0]!.length).toBeGreaterThan(0);
    });
  }

  const smiting = rows.filter((r) => rowSetting('w_censer_smite', r) as unknown as boolean);
  it('a body shows `smite` on the tick a hit took the bonus on it, and on no other', () => {
    expect(smiting.length).toBeGreaterThan(0);
    for (const r of smiting) {
      const fx = weaponFixture('censer', r.rank, r.form);
      const big = still(fx, body, 0, 'elite');
      const small = still(fx, 0, body);
      const seen = watch(fx, span(fx));
      const smote = seen.ticks.filter((t) => fx.hits.some((h) => h.tick === t && h.enemyId === big.id && h.smite === true));
      const shown = seen.ticks.filter((_, i) => seen.shown[i]!.get(big.id)?.includes('smite') === true);
      expect(smote.length).toBeGreaterThan(0);
      expect(smote.length).toBeLessThan(seen.ticks.length);
      expect(shown).toEqual(smote);
      expect(seen.shown.some((s) => s.get(small.id)?.includes('smite') === true)).toBe(false);
    }
  });
});

describe('contract 3: the things on the field', () => {
  it('plague_mire: a pool that ends says `end`; `last` is true on the one after which no pool is open, and the shapes are gone', () => {
    for (const r of checkRows('plague_mire')) {
      const fx = weaponFixture('plague_mire', r.rank, r.form);
      const foes = field(fx);
      const seen = watch(fx, span(fx));
      expect(seen.shapes.at(-1)!.length).toBeGreaterThan(0);
      // The foes go: no new pool is laid, and the ones open run out.
      for (const e of foes) e.gone = true;
      for (let i = 0; i < settingNumber('w_mire_max_pools') && fx.state.shapes.length > 0; i++) watch(fx, span(fx), undefined, seen);
      expect(fx.state.shapes).toEqual([]);
      const ends = seen.fired.filter((b) => b.beat === 'end');
      expect(ends.length).toBeGreaterThan(0);
      ends.forEach((b, i) => expect(b.last).toBe(i === ends.length - 1));
      // After the last, no pool: the tick of the last `end` is the first with no shape.
      const at = seen.ticks.indexOf(ends.at(-1)!.tick);
      expect(seen.shapes[at]).toEqual([]);
      expect(seen.shapes[at - 1]!.length).toBeGreaterThan(0);
      // Every pool was a tell before it was live, under one id.
      const phases = new Map<number, string[]>();
      for (const shapes of seen.shapes) for (const s of shapes) phases.set(s.id, [...(phases.get(s.id) ?? []), s.phase]);
      for (const list of phases.values()) expect(list).toEqual([...list].sort((a, b) => Number(a === 'live') - Number(b === 'live')));
    }
  });

  it('iron_snares: a snare is a tell, then armed; sprung, it says `snap` and is live; unsprung, it says `end` when its life is out', () => {
    for (const r of checkRows('iron_snares')) {
      const fx = weaponFixture('iron_snares', r.rank, r.form);
      const foes = field(fx);
      const seen = watch(fx, span(fx));
      const snaps = seen.fired.filter((b) => b.beat === 'snap');
      expect(snaps.length).toBeGreaterThan(0);
      // A snap is on a tick a blow of the snares landed, at a snare's place: a live shape of that tick is on it.
      for (const b of snaps) {
        expect(fx.hits.some((h) => h.tick === b.tick && h.kind !== 'status')).toBe(true);
        const live = seen.shapes[seen.ticks.indexOf(b.tick)]!.filter((s) => s.phase === 'live' && s.shape.kind === 'circle');
        expect(live.some((s) => s.shape.kind === 'circle' && s.shape.x === b.pos.x && s.shape.y === b.pos.y)).toBe(true);
      }
      const order = ['tell', 'armed', 'live'];
      const phases = new Map<number, string[]>();
      for (const shapes of seen.shapes) for (const s of shapes) phases.set(s.id, [...(phases.get(s.id) ?? []), s.phase]);
      for (const list of phases.values()) {
        expect(list[0]).toBe('tell');
        expect(list).toEqual([...list].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
      }
      // With no foe, the snares that wait run their life out: each says `end`, and none of them is the last
      // while the knight goes on dropping them.
      for (const e of foes) e.gone = true;
      const after = watch(fx, span(fx) + span(fx));
      const ends = after.fired.filter((b) => b.beat === 'end');
      expect(ends.length).toBeGreaterThan(0);
      expect(after.fired.filter((b) => b.beat === 'snap')).toEqual([]);
      for (const b of ends) expect(b.last).toBe(after.shapes[after.ticks.indexOf(b.tick)]!.length === 0);
    }
  });

  it('iron_bulwark: a block says `block` and `fire` at once, and `ready` once for each charge that comes back', () => {
    for (const r of checkRows('iron_bulwark')) {
      const fx = weaponFixture('iron_bulwark', r.rank, r.form);
      field(fx);
      const seen = watch(fx, span(fx));
      const before = seen.fired.length;
      expect(seen.fired.every((b) => b.beat === 'fire')).toBe(true);
      expect(bulwarkBlock(fx.state, fx.ctx)).toBe(true);
      const said = fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired');
      expect(said.map((e) => e.beat)).toEqual(['block', 'fire']);
      // Until the charge is whole again: one `ready`, and no other.
      for (let i = 0; i < settingNumber('rank_cap') && !seen.fired.some((b) => b.beat === 'ready'); i++) watch(fx, span(fx), undefined, seen);
      expect(seen.fired.length).toBeGreaterThan(before);
      expect(seen.fired.filter((b) => b.beat === 'ready').length).toBe(said.filter((e) => e.beat === 'block').length);
    }
  });

  /** A fight under way whose one bar the bodies named share (the contract's B10, BossFight.enemyIds). */
  const oneBar = (fx: WeaponFixture, bodies: Enemy[]) => {
    const now = fx.state.clock.tick;
    fx.state.boss = {
      fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: bodies[0]!.id, stage: 'fight', warningUntil: now, ring: null,
      open: false, openUntil: now, own: {}, enemyIds: bodies.map((e) => e.id),
    };
  };

  it('a giant, a boss and a part that is a body of the boss\'s bar take a hard body\'s slow for a root: `slow` is shown, `root` is neither told nor shown', () => {
    const r = checkRows('iron_snares')[0]!;
    for (const form of ['giant', 'boss', 'part'] as const) {
      const fx = weaponFixture('iron_snares', r.rank, r.form);
      const hard = field(fx, form);
      // A boss's part (B15): the fixture's stub gives a giant and a boss to the boss module and leaves a
      // part the enemies'; contract 3A3 made an enemies' part a body of its own kind (the test below).
      for (const e of hard) e.owner = 'boss';
      // The lead's order of Dec 4, 2026, 12:57 PM MT: a part that is a body takes what its owner's class
      // takes; it says it is a body by the fight's one bar (B10). A part that is a thing: the test below.
      if (form === 'part') oneBar(fx, hard);
      const seen = watch(fx, span(fx));
      expect(seen.fired.some((b) => b.beat === 'snap')).toBe(true);
      expect(seen.laid.filter((l) => l.status === 'root')).toEqual([]);
      const all = seen.shown.flatMap((s) => hard.flatMap((e) => s.get(e.id) ?? []));
      expect(all).toContain('slow');
      expect(all).not.toContain('root');
    }
    const fx = weaponFixture('iron_snares', r.rank, r.form);
    field(fx);
    const seen = watch(fx, span(fx));
    expect(seen.laid.some((l) => l.status === 'root')).toBe(true);
    expect(seen.shown.some((s) => [...s.values()].some((list) => list.includes('root')))).toBe(true);
  });

  // Contract 3A3's pick ("an enemies' part is aimed at and hit like the elite that holds it") under the lead's
  // order of Dec 4, 2026, 12:57 PM MT, which stands over it for a hold: on a part that is a thing NO push, NO
  // root and NO Freeze is laid, nor a slow that stands in for one (nor a Chill: the weapons' pick, frame.ts,
  // addChill). The hits, and every status that is no hold, are the elite's still.
  // The lead's ruling of Dec 4, 2026, 4:28 PM MT stands over the pick for Smite: no Smite on a part that is
  // a thing, "FOR EVERY SUCH PART (the staff an elite plants, the Warchief's standard, the slab of land 6, the
  // clapper of land 3)": "A hit flagged Smite lands plain on it: no bonus, no flag on the hit, nothing shown"
  // (his order of 4:00 PM MT). The Censer at a row that Smites is ridden with the three (frame.ts, smites).
  it('contract 3A3 under the order of the holds and the ruling of Smite: a part that is a thing is hit like the elite that holds it, the same hits and the same statuses but for the holds and for Smite: no root, Freeze, Chill, slow or push on it, and each Smite hit plain, the enemies\' part and the boss\'s alike', () => {
    const LAID_HOLDS: readonly LaidStatus[] = ['root', 'freeze', 'chill'];
    const SHOWN_HOLDS: readonly ShownStatus[] = ['root', 'frozen', 'slow', 'chill'];
    const smiteRow = checkRows('censer').find((row) => rowSetting('w_censer_smite', row) as unknown as boolean)!;
    for (const id of ['iron_snares', 'frost_horn', 'thunder_bell', 'censer'] as const) {
      const r = id === 'censer' ? smiteRow : checkRows(id)[0]!;
      const ride = (form: 'elite' | 'part', owner: Enemy['owner'], word = '') => {
        const fx = weaponFixture(id, r.rank, r.form);
        const bodies = field(fx, form);
        for (const e of bodies) e.owner = owner;
        for (const e of bodies) e.hpClass = word;
        const fresh = bodies.map((e) => e.slowMult);
        const pushes: unknown[] = [];
        const seen = watch(fx, span(fx), () => {
          // The body's owner applies a push and clears it; here it is read and cleared before each tick.
          for (const e of bodies) if (e.status.push) pushes.push([fx.state.clock.tick, e.id, JSON.stringify(e.status.push)]);
          for (const e of bodies) delete e.status.push;
        });
        return {
          hits: fx.hits.map((h) => [h.tick, h.enemyId, h.amount, h.kind, h.smite]),
          laid: seen.laid.map((l) => [l.tick, l.id, l.status] as const),
          shown: seen.shown.map((m) => [...m.entries()]),
          slow: bodies.map((e) => e.slowMult),
          fresh,
          pushes,
        };
      };
      const elite = ride('elite', 'enemies');
      const staff = ride('part', 'enemies', 'Light');
      const standard = ride('part', 'boss');
      expect(elite.hits.length).toBeGreaterThan(0);
      // The elite's ride with every hold taken out of what was told and shown.
      const noHoldsLaid = elite.laid.filter((l) => !LAID_HOLDS.includes(l[2]));
      const without = (held: readonly ShownStatus[]) => elite.shown.map((tick) => tick.map(([e, list]) => [e, list.filter((m) => !held.includes(m))] as const).filter(([, list]) => list.length > 0));
      const noHoldsNoSmiteShown = without([...SHOWN_HOLDS, 'smite']);
      // A thing: the elite's hits one for one, each Smite hit of them plain: no bonus, no flag, not shown.
      const bonus = 1 + settingNumber('status_smite_bonus');
      for (const thing of [staff, standard]) {
        expect(thing.hits.map((h) => [h[0], h[1], h[3]])).toEqual(elite.hits.map((h) => [h[0], h[1], h[3]]));
        expect(thing.hits.filter((h) => h[4] !== undefined)).toEqual([]);
        thing.hits.forEach((h, i) => expect(h[2] as number).toBeCloseTo((elite.hits[i]![2] as number) / (elite.hits[i]![4] === true ? bonus : 1), 9));
        expect(thing.shown).toEqual(noHoldsNoSmiteShown);
        expect(thing.laid).toEqual(noHoldsLaid);
        expect(thing.slow).toEqual(thing.fresh);
        expect(thing.pushes).toEqual([]);
      }
      // Where no hit of the elite's was a Smite, a thing's hits are the elite's to the last digit, as before.
      if (!elite.hits.some((h) => h[4] === true)) for (const thing of [staff, standard]) expect(thing.hits).toEqual(elite.hits);
      // The test's own teeth: the Censer's row smote the elite, and it was shown.
      if (id === 'censer') {
        expect(elite.hits.some((h) => h[4] === true)).toBe(true);
        expect(elite.shown.some((tick) => tick.some(([, list]) => list.includes('smite')))).toBe(true);
      }
      // The test's own teeth: the elite took the holds of these weapons.
      if (id === 'iron_snares') expect(elite.laid.some((l) => l[2] === 'root')).toBe(true);
      if (id === 'frost_horn') expect(elite.laid.some((l) => LAID_HOLDS.includes(l[2]))).toBe(true);
    }
  });
});

describe('contract 3: the weapons the helper built', () => {
  const named = (fx: WeaponFixture) => fx.slot.own['named'] as number;
  const open = (fx: WeaponFixture, key: string) => (fx.slot.own[key] as unknown[]).length;
  const count = (seen: Seen, beat: Fired['beat']) => seen.fired.filter((b) => b.beat === beat).length;

  for (const r of [checkRows('saints_ray')[0]!, checkRows('saints_ray').at(-1)!]) {
    it(`saints_ray, ${r.label}: a sweep that is through says \`end\`; \`last\` is true when no sweep is open after it`, () => {
      const fx = weaponFixture('saints_ray', r.rank, r.form);
      field(fx);
      const seen = watch(fx, span(fx));
      expect(count(seen, 'end')).toBeGreaterThan(0);
      expect(count(seen, 'fire') - count(seen, 'end')).toBe(open(fx, 'sweeps'));
      for (const b of seen.fired.filter((x) => x.beat === 'end')) {
        // The beams of a sweep that ended are not said on its last tick's end; an open sweep's are.
        expect(b.last).toBe(seen.fired.filter((x) => x.beat === 'fire' && x.tick <= b.tick).length === seen.fired.filter((x) => x.beat === 'end' && x.tick <= b.tick).length);
      }
    });
  }

  for (const r of [checkRows('rime_glaive')[0]!, checkRows('rime_glaive').at(-1)!]) {
    it(`rime_glaive, ${r.label}: every glaive thrown is in flight for the scene until it says \`catch\``, () => {
      const fx = weaponFixture('rime_glaive', r.rank, r.form);
      field(fx);
      const seen = watch(fx, span(fx));
      expect(count(seen, 'catch')).toBeGreaterThan(0);
      expect(count(seen, 'catch') + open(fx, 'glaives')).toBe(named(fx));
      expect(seen.shapes.at(-1)!.length).toBe(open(fx, 'glaives'));
      expect(seen.shapes.flat().every((s) => s.flight === true)).toBe(true);
    });
  }

  for (const r of [checkRows('rune_stones')[0]!, checkRows('rune_stones').at(-1)!]) {
    it(`rune_stones, ${r.label}: a stone bounces, and every stone thrown is on the field until it says \`end\``, () => {
      const fx = weaponFixture('rune_stones', r.rank, r.form);
      field(fx);
      const seen = watch(fx, span(fx));
      expect(count(seen, 'bounce')).toBeGreaterThan(0);
      expect(count(seen, 'end')).toBeGreaterThan(0);
      expect(count(seen, 'end') + open(fx, 'stones')).toBe(named(fx));
    });
  }

  for (const r of [checkRows('storm_falcons')[0]!, checkRows('storm_falcons').at(-1)!]) {
    it(`storm_falcons, ${r.label}: every bird says \`summon\` once, every dive \`fire\`, every strike \`land\` on a tick it hits`, () => {
      const fx = weaponFixture('storm_falcons', r.rank, r.form);
      field(fx);
      const seen = watch(fx, span(fx));
      expect(count(seen, 'summon')).toBe(rowSetting('w_falcons_count', r));
      expect(seen.fired.filter((b) => b.beat === 'summon').every((b) => b.tick === seen.ticks[0])).toBe(true);
      expect(count(seen, 'fire')).toBe(fx.slot.own['attackNo']);
      expect(count(seen, 'land')).toBeGreaterThan(0);
      // The dives still out, by their own shapes (a tell while the bird rises, a shot in flight): the tell each says at its foe is not one more dive.
      expect(count(seen, 'fire') - count(seen, 'land')).toBe(seen.shapes.at(-1)!.filter((s) => (s.flight === true || s.phase === 'tell') && !atFoe(fx, s)).length);
      for (const b of seen.fired.filter((x) => x.beat === 'land')) expect(fx.hits.some((h) => h.tick === b.tick)).toBe(true);
    });
  }

  // BUILD-30, point 1 (the manager's, Dec 3, 2026): the Hunt has two attacks and each tells its own start.
  // game-plan/SOUND.md l.318 and l.1775 (W044, "a falcon dives", the Hunt among its weapons); l.350 and l.1807
  // (W076, "two arrows leave", the Hunt's alone); l.351 (W077 stays on `land`). What the scene is shown new on
  // a tick is the witness: a dive's circle the tick its tell begins, an arrow's capsule the tick it leaves.
  it('the_wild_hunt: `fire` is said once for each dive on the tick the falcon begins it, `volley` once on each tick arrows leave, and the volley\'s clock says neither', () => {
    const r = fusionRow('the_wild_hunt');
    const fx = weaponFixture('the_wild_hunt', r.rank, r.form);
    field(fx);
    const at = { ...fx.state.rider.pos };
    const seen = nothing();
    const known = new Set<number>();
    const tally = { dives: 0, loosings: 0, clockAlone: 0 };
    for (let i = 0; i < span(fx); i++) {
      const volleysBefore = (fx.slot.own['attackNo'] ?? 0) as number;
      watch(fx, 1, undefined, seen);
      const tick = seen.ticks.at(-1)!;
      const fresh = seen.shapes.at(-1)!.filter((s) => !known.has(s.id));
      for (const s of fresh) known.add(s.id);
      // A circle that holds the contract's word (WeaponShape.what) is no dive and no tell: the circle of a mark
      // (the_wild_hunt.ts, held in the_wild_hunt_mark.test.ts). It is new on the tick its mark is laid, `live`.
      // Nor is the circle of a bird that waits (row O2951; falcons_wait.ts; held in falcons_perch_shape.test.ts):
      // new on the tick its bird joined or came back.
      for (const s of fresh.filter(isWait)) expect(s.from).toBe(tick);
      for (const s of fresh.filter((x) => 'what' in x && !isWait(x))) expect({ from: s.from, phase: s.phase, kind: s.shape.kind, what: s.what }).toEqual({ from: tick, phase: 'live', kind: 'circle', what: MARK });
      const circles = fresh.filter((s) => s.shape.kind === 'circle' && !('what' in s));
      // A dive that begins says two circles on its first tick: its own, at the falcon, and its tell at the foe.
      const began = circles.filter((s) => !atFoe(fx, s));
      const left = fresh.filter((s) => s.shape.kind === 'capsule');
      for (const s of circles) expect({ from: s.from, phase: s.phase }).toEqual({ from: tick, phase: 'tell' });
      expect(circles.length - began.length, `tells at the foe new at tick ${tick}`).toBe(began.length);
      for (const s of left) expect({ from: s.from, flight: s.flight }).toEqual({ from: tick, flight: true });
      const said = seen.fired.filter((b) => b.tick === tick);
      // A dive's start, and nothing else, says `fire`; arrows leaving, and nothing else, say `volley`, once a loosing.
      expect(said.filter((b) => b.beat === 'fire').length, `fire at tick ${tick}`).toBe(began.length);
      expect(said.filter((b) => b.beat === 'volley').length, `volley at tick ${tick}`).toBe(Math.sign(left.length));
      for (const b of said.filter((x) => x.beat === 'fire' || x.beat === 'volley')) expect(b.pos).toEqual(at);
      tally.dives += began.length;
      tally.loosings += Math.sign(left.length);
      // A tick on which the volley's clock starts an attack (the draw) and no dive begins and no arrow leaves.
      if ((fx.slot.own['attackNo'] as number) > volleysBefore && began.length === 0 && left.length === 0) {
        tally.clockAlone += 1;
        expect(said.filter((b) => b.beat !== 'land' && b.beat !== 'summon')).toEqual([]);
      }
    }
    // The span holds dives, loosings and starts of the volley's clock that stand alone: each case is asked above.
    expect(tally.dives).toBeGreaterThan(0);
    expect(tally.loosings).toBeGreaterThan(0);
    expect(tally.clockAlone).toBeGreaterThan(0);
    // Every dive the flock counted began with a `fire`; every volley the clock counted loosed its arrows with a
    // `volley`, but the last, which may still be in its draw.
    expect(count(seen, 'fire')).toBe((fx.slot.own['flock'] as { attackNo: number }).attackNo);
    expect(count(seen, 'fire')).toBe(tally.dives);
    expect(count(seen, 'volley')).toBe(tally.loosings);
    expect(count(seen, 'volley')).toBeGreaterThanOrEqual((fx.slot.own['attackNo'] as number) - 1);
    expect(count(seen, 'volley')).toBeLessThanOrEqual(fx.slot.own['attackNo'] as number);
    expect(count(seen, 'land')).toBeGreaterThan(0);
    expect(count(seen, 'summon')).toBeGreaterThan(0);
  });

  it('stormward_snares: a snap\'s bolt jumps, at most the row\'s jumps a bolt', () => {
    const r = fusionRow('stormward_snares');
    const fx = weaponFixture('stormward_snares', r.rank, r.form);
    field(fx);
    const seen = watch(fx, span(fx));
    expect(count(seen, 'snap')).toBeGreaterThan(0);
    expect(count(seen, 'jump')).toBeGreaterThan(0);
    expect(count(seen, 'jump')).toBeLessThanOrEqual(count(seen, 'snap') * settingNumber('f_stormward_jumps'));
  });

  it('unbroken_charge: each jab shows its lane, a capsule from the knight along the facing, the Lance\'s width and its last rank\'s jab length', () => {
    const r = fusionRow('unbroken_charge');
    const fx = weaponFixture('unbroken_charge', r.rank, r.form);
    field(fx);
    const at = { ...fx.state.rider.pos };
    const facing = forward(fx).x;
    const seen = watch(fx, span(fx));
    const lanes = seen.shapes.flat().filter((s) => s.shape.kind === 'capsule');
    // BUILD-37, 9 (a): the fusion shows its wind-up as its parents do, so a wind-up's shape stands beside the
    // lanes. The lanes counted are the LIVE ones: at most one an attack, as before.
    const ids = new Set(lanes.filter((s) => s.phase === 'live').map((s) => s.id));
    const told = new Set(lanes.filter((s) => s.phase !== 'live').map((s) => s.id));
    expect(ids.size).toBeGreaterThan(0);
    expect(ids.size).toBeLessThanOrEqual(fx.slot.own['attackNo'] as number);
    const lastRank = checkRows('knight_lance').filter((row) => row.form === 'base').at(-1)!;
    for (const s of lanes) {
      if (s.shape.kind !== 'capsule') continue;
      expect(s.weapon).toBe('unbroken_charge');
      // A lane is live for its whole life; what is not a lane is a wind-up's tell, a shape of its own that
      // never becomes one.
      expect(s.phase).toBe(ids.has(s.id) ? 'live' : 'tell');
      expect(ids.has(s.id) && told.has(s.id)).toBe(false);
      expect(s.flight).toBeUndefined();
      expect([s.shape.x0, s.shape.y0, s.shape.y1]).toEqual([at.x, at.y, at.y]);
      expect((s.shape.x1 - at.x) * facing).toBeCloseTo(rowSetting('w_lance_jab_length_L', lastRank));
      expect(s.shape.r).toBeCloseTo(settingNumber('w_lance_lane_width_L') / 2);
    }
  });

  it('unbroken_charge: the Lance\'s beats, `land` once for an attack that hits, `block` for a hit the shield turns', () => {
    const r = fusionRow('unbroken_charge');
    const standing = weaponFixture('unbroken_charge', r.rank, r.form);
    field(standing);
    const jabs = watch(standing, span(standing));
    expect(count(jabs, 'fire')).toBe(standing.slot.own['attackNo']);
    expect(count(jabs, 'land')).toBeGreaterThan(0);
    expect(count(jabs, 'land')).toBeLessThanOrEqual(count(jabs, 'fire'));
    expect(count(jabs, 'couched') + count(jabs, 'couchedThrust') + count(jabs, 'block')).toBe(0);

    const riding = weaponFixture('unbroken_charge', r.rank, r.form);
    field(riding);
    const seen = watch(riding, span(riding), rideStraight);
    expect(count(seen, 'couchedThrust')).toBeGreaterThan(0);
    expect(count(seen, 'couched')).toBeGreaterThan(0);
    expect(count(seen, 'couchedThrust') + count(seen, 'fire')).toBe(riding.slot.own['attackNo']);
    // Couched, the shield turns a hit: the weapons' own answer to the rider (guard of contract 1) says `block`.
    const blow: RiderHit = { class: 'Hit', raw: riding.state.rider.maxHp, attack: 'contact', from: -1, contact: true };
    expect(weapons.block?.(riding.state, riding.ctx, blow)).toBe(true);
    expect(riding.ctx.takeEvents().filter((e) => e.type === 'weaponFired').map((e) => e.beat)).toEqual(['block']);
  });
});

describe('contract 3: the mount\'s lines', () => {
  const cap = settingNumber('rank_cap');
  const pool = Object.keys(weaponRows).filter((id) => factsOf(id) !== undefined);
  const lines = [...new Set(pool.map((id) => factsOf(id)!.element.toLowerCase()))];
  /** The stages by their order (mutation.test.ts, AT): carried at the first rank, at the middle rank, evolved. */
  const AT: [number, 'base' | 'evolved'][] = [[checkRows(pool[0]!)[0]!.rank, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];

  for (const line of lines) {
    it(`${line}: a line's beats and shapes are under \`${mutationId(line)}\`, the slot of no weapon and the base form; its statuses are told under it`, () => {
      const said: Fired[] = [];
      let shown = 0;
      AT.forEach(([rank, form]) => {
        const id = pool.find((x) => factsOf(x)!.element.toLowerCase() === line)!;
        const fx = weaponFixture(id, rank, form);
        // The fixture takes the lines off; made again, the build shows the line of the weapon it carries.
        weapons.rebuild(fx.state, fx.ctx);
        fx.state.build.derived.critChancePct = 0;
        const bodies = field(fx);
        // Long enough for the slowest clock of a line to come round (asserted below: every line says a beat).
        const seen = watch(fx, span(fx) * cap, rideStraight);
        const own = seen.fired.filter((b) => b.weapon === mutationId(line));
        for (const b of own) expect({ slot: b.slot, form: b.form, beat: b.beat }).toEqual({ slot: LINE_SLOT, form: 'base', beat: 'fire' });
        for (const b of seen.fired) expect([id, mutationId(line)]).toContain(b.weapon);
        for (const s of seen.shapes.flat().filter((x) => x.weapon === mutationId(line))) expect({ slot: s.slot, form: s.form }).toEqual({ slot: LINE_SLOT, form: 'base' });
        for (const l of seen.laid) expect([id, mutationId(line)]).toContain(l.weapon);
        // Told laid on the tick a body starts to show it, whoever laid it.
        for (const e of bodies) {
          for (const status of LAID_STATUSES) {
            const told = seen.laid.filter((l) => l.id === e.id && l.status === status).map((l) => l.tick);
            const gained = seen.ticks.filter((_, i) => seen.shown[i]!.get(e.id)?.includes(shownAs(status)) === true
              && !(i > 0 && seen.shown[i - 1]!.get(e.id)?.includes(shownAs(status)) === true));
            expect(told).toEqual(gained);
          }
        }
        // A shape of a line that stands one tick is the place of an effect going off: the line says a beat on that tick.
        seen.shapes.forEach((list, i) => {
          for (const s of list.filter((x) => x.weapon === mutationId(line) && x.from === x.until)) {
            expect(s.from).toBe(seen.ticks[i]);
            expect(own.some((b) => b.tick === s.from), `${line}, tick ${s.from}`).toBe(true);
          }
        });
        shown += seen.shapes.flat().filter((x) => x.weapon === mutationId(line)).length;
        said.push(...own);
      });
      expect(said.length).toBeGreaterThan(0);
      // Every line whose effect has a place of its own on the ground shows it in these rides, but the two whose
      // only such effects answer a hit on the rider (the Steel line's pulse, the Blight line's puff) or a marked
      // body's death (the Blight line's spread): no rider is hurt here.
      if (!['steel', 'blight'].includes(line)) expect(shown).toBeGreaterThan(0);
    });
  }
});

describe('contract 3: a barrier that stops shots (Barrier.stopsShots; ENEMIES-behaviours.md l.564)', () => {
  const quarter = reach / 2 / 2;
  /** A foe before the barrier, a round barrier of the knight's own width on the arrow's way, a foe behind it. */
  function shoot(r: CheckRow, stopsShots: boolean | undefined) {
    const fx = weaponFixture('longbow', r.rank, r.form);
    const at = { ...fx.state.rider.pos };
    const facing = forward(fx).x;
    const near = still(fx, quarter * facing, 0);
    const far = still(fx, (reach - quarter) * facing, 0);
    // The barrier touches neither body.
    expect(quarter).toBeGreaterThan(body + near.hurtRadius + far.hurtRadius);
    const ask: BarrierAsk = { shape: solidCircle(at.x + (reach / 2) * facing, at.y, body), until: fx.state.clock.tick + span(fx), owner: 'enemies' };
    if (stopsShots !== undefined) ask.stopsShots = stopsShots;
    fx.modules.field.raise!(fx.state, fx.ctx, ask);
    const seen = watch(fx, span(fx));
    const on = (e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status').length;
    const reached = Math.max(...seen.shapes.flat().map((s) => (s.shape.kind === 'capsule' ? (s.shape.x1 - at.x) * facing : 0)));
    return { near: on(near), far: on(far), reached, attacks: fx.slot.own['attackNo'] as number };
  }

  const rows = [checkRows('longbow')[0]!, checkRows('longbow').at(-1)!];
  for (const r of rows) {
    it(`longbow, ${r.label}: an arrow ends at the near edge of a barrier that stops shots: the foe before it is hit, the foe behind it never`, () => {
      const stopped = shoot(r, true);
      expect(stopped.attacks).toBeGreaterThan(0);
      expect(stopped.near).toBeGreaterThan(0);
      expect(stopped.far).toBe(0);
      // No arrow is shown past the barrier's near edge.
      expect(stopped.reached).toBeLessThan(reach / 2 - body);
      // A barrier that does not stop shots, by its flag or by having none, changes nothing of the arrows' way.
      const open = shoot(r, false);
      const plain = shoot(r, undefined);
      expect(open).toEqual(plain);
      expect(open.near).toBe(stopped.near);
      expect(open.reached).toBeGreaterThan(reach / 2 + body);
    });
  }

  it('a row whose arrows pierce reaches the foe behind a barrier that stops no shot', () => {
    expect(rows.some((r) => shoot(r, false).far > 0)).toBe(true);
  });
});

describe('contract 3: a barrier that stops shots and the Cinder Hatchets', () => {
  const range = settingNumber('w_hatchets_range_L');
  /** A ridge across the whole fan half way down the hatchets' range, and a foe behind it on the way of the fan's left edge hatchet. */
  function volley(r: CheckRow, stopsShots: boolean | undefined) {
    const fx = weaponFixture('cinder_hatchets', r.rank, r.form);
    const at = { ...fx.state.rider.pos };
    const facing = forward(fx).x;
    // The fan's first hatchet (BALANCE-weapons.md l.129): on the facing when the row has one, else on the fan's left edge.
    const edge = rowSetting('w_hatchets_count', r) > 1 ? (rowSetting('w_hatchets_fan_deg', r) / 2) * DEG : 0;
    const way = facingAngle(fx.state) + LEFT * edge;
    const out = range - range / 2 / 2;
    const far = still(fx, out * cos(way), out * sin(way));
    // The foe stands behind the ridge.
    expect(out * cos(way) * facing).toBeGreaterThan(range / 2 + body + far.hurtRadius);
    expect(range / 2 / 2).toBeGreaterThan(body + far.hurtRadius + settingNumber('w_hatchets_radius_L'));
    const ask: BarrierAsk = {
      shape: solidCapsule(at.x + (range / 2) * facing, at.y, range + range, body + body, atan2(1, 0)),
      until: fx.state.clock.tick + span(fx), owner: 'enemies',
    };
    if (stopsShots !== undefined) ask.stopsShots = stopsShots;
    fx.modules.field.raise!(fx.state, fx.ctx, ask);
    const seen = watch(fx, span(fx));
    const flown = seen.shapes.flat().filter((s) => s.flight === true && s.shape.kind === 'capsule');
    const reached = Math.max(...flown.map((s) => (s.shape.kind === 'capsule' ? (s.shape.x1 - at.x) * facing : 0)));
    return { far: fx.hits.filter((h) => h.enemyId === far.id && h.kind !== 'status').length, reached, thrown: new Set(flown.map((s) => s.id)).size };
  }

  for (const r of [checkRows('cinder_hatchets')[0]!, checkRows('cinder_hatchets').at(-1)!]) {
    it(`cinder_hatchets, ${r.label}: every hatchet ends at the ridge's near edge; the foe behind it is hit only when the ridge stops no shot`, () => {
      const stopped = volley(r, true);
      expect(stopped.thrown).toBeGreaterThan(0);
      expect(stopped.far).toBe(0);
      expect(stopped.reached).toBeLessThan(range / 2 - body);
      const open = volley(r, false);
      expect(open).toEqual(volley(r, undefined));
      expect(open.thrown).toBe(stopped.thrown);
      expect(open.far).toBeGreaterThan(0);
      expect(open.reached).toBeGreaterThan(range / 2 + body);
    });
  }
});

describe('contract 3A2: a hit that spends a Shock says so (EnemyHit.shockSpent, W4)', () => {
  const bonus = settingNumber('status_shock_bonus');
  /** A still foe in the Greatsword's first cut, with a Shock laid on it before the first tick or with none. */
  function cuts(shocked: boolean) {
    const r = checkRows('greatsword')[0]!;
    const fx = weaponFixture('greatsword', r.rank, r.form);
    const foe = still(fx, (body + body) * forward(fx).x, 0);
    // The body outlives every cut of the ride.
    foe.maxHp = Number.MAX_SAFE_INTEGER;
    foe.hp = foe.maxHp;
    if (shocked) {
      addShock({ state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: 'thunder_bell', key: 'thunder_bell', prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false }, foe);
    }
    watch(fx, fx.ctx.ticks(settingNumber('status_shock_s')));
    return fx.hits.filter((h) => h.enemyId === foe.id && h.kind !== 'status');
  }

  it('greatsword: the first cut on a Shocked body spends the Shock: it carries the flag and the bonus; no other hit has the key', () => {
    const plain = cuts(false);
    const shocked = cuts(true);
    expect(plain.length).toBeGreaterThan(1);
    expect(shocked.map((h) => h.tick)).toEqual(plain.map((h) => h.tick));
    expect(shocked[0]!.shockSpent).toBe(true);
    expect(shocked[0]!.amount).toBeCloseTo(plain[0]!.amount * (1 + bonus));
    for (const h of shocked.slice(1)) expect('shockSpent' in h).toBe(false);
    expect(shocked.slice(1).map((h) => h.amount)).toEqual(plain.slice(1).map((h) => h.amount));
    for (const h of plain) expect('shockSpent' in h).toBe(false);
  });

  const bell = [checkRows('thunder_bell')[0]!, checkRows('thunder_bell').at(-1)!].filter((r) => rowSetting('w_bell_shock', r) as unknown as boolean);
  for (const r of bell) {
    it(`thunder_bell, ${r.label}: every hit that says it spent a Shock fell on a body that showed \`shock\` after the tick before, and some do`, () => {
      const fx = weaponFixture('thunder_bell', r.rank, r.form);
      for (const e of field(fx)) {
        e.maxHp = Number.MAX_SAFE_INTEGER;
        e.hp = e.maxHp;
      }
      const seen = watch(fx, span(fx) + span(fx));
      const spent = fx.hits.filter((h) => h.shockSpent === true);
      expect(spent.length).toBeGreaterThan(0);
      for (const h of spent) {
        const i = seen.ticks.indexOf(h.tick);
        expect(i).toBeGreaterThan(0);
        expect(seen.shown[i - 1]!.get(h.enemyId) ?? []).toContain('shock');
      }
      for (const h of fx.hits) expect(h.shockSpent ?? true).toBe(true);
    });
  }

  it('a row of the Thunder Bell lays Shock (or the cases above are empty)', () => {
    expect(bell.length).toBeGreaterThan(0);
  });
});

describe('contract 3: the Blight Curse shows each strike of a curse as a thread (W1; BALANCE-weapons.md l.102, l.924)', () => {
  const gap = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_curse_jump_gap_s'));
  const rows = [checkRows('blight_curse')[0]!, checkRows('blight_curse').at(-1)!];
  const at = (p: { x: number; y: number }) => `${p.x},${p.y}`;
  /** A thread's two ends: where it leaves and where it strikes. */
  function ends(s: WeaponShape): { leaves: string; strikes: string } {
    if (s.shape.kind !== 'capsule') throw new Error(`a thread of the kind ${s.shape.kind}`);
    return { leaves: at({ x: s.shape.x0, y: s.shape.y0 }), strikes: at({ x: s.shape.x1, y: s.shape.y1 }) };
  }
  /** The threads of a ride in the order they were shown, each with its tick. */
  const threadsOf = (seen: Seen) => seen.shapes.flatMap((shapes, i) => shapes.map((s) => ({ tick: seen.ticks[i]!, ...ends(s) })));

  for (const r of rows) {
    it(`blight_curse, ${r.label}: a tick shows one thread for each strike it lands, on that tick alone, ending on the body struck`, () => {
      const fx = weaponFixture('blight_curse', r.rank, r.form);
      const place = new Map(field(fx).map((e) => [e.id, at(e.pos)]));
      const seen = watch(fx, span(fx));
      expect(fx.hits.length).toBeGreaterThan(0);
      seen.ticks.forEach((tick, i) => {
        const struck = fx.hits.filter((h) => h.tick === tick).map((h) => place.get(h.enemyId)!);
        const shapes = seen.shapes[i]!;
        for (const s of shapes) expect({ from: s.from, until: s.until, phase: s.phase, flight: s.flight }).toEqual({ from: tick, until: tick, phase: 'live', flight: undefined });
        expect(shapes.map((s) => ends(s).strikes).sort()).toEqual(struck.sort());
      });
    });

    it(`blight_curse, ${r.label}: a cast's first thread leaves the knight, and each one after leaves the body the one before struck; a cast makes as many as its strike and its jumps`, () => {
      const fx = weaponFixture('blight_curse', r.rank, r.form);
      field(fx);
      const seen = nothing();
      const fires = () => seen.fired.filter((b) => b.beat === 'fire');
      // Until the second cast starts: the first cast's whole chain.
      for (let i = 0; i < span(fx) + span(fx) && fires().length <= 1; i++) watch(fx, 1, undefined, seen);
      const [first, second] = fires();
      expect(second).toBeDefined();
      const chain = threadsOf(seen).filter((t) => t.tick >= first!.tick && t.tick < second!.tick);
      expect(chain.length).toBe(1 + rowSetting('w_curse_jumps', r));
      expect(chain[0]!.leaves).toBe(at(fx.state.rider.pos));
      chain.slice(1).forEach((t, i) => expect(t.leaves).toBe(chain[i]!.strikes));
      // One jump gap apart, as the strikes are.
      chain.slice(1).forEach((t, i) => expect(t.tick - chain[i]!.tick).toBe(gap(fx)));
    });

    it(`blight_curse, ${r.label}: on a lone body every return's thread has both ends on the body (LR78), with a \`jump\` said there on its tick`, () => {
      const fx = weaponFixture('blight_curse', r.rank, r.form);
      const lone = still(fx, body * forward(fx).x, 0);
      const seen = watch(fx, span(fx));
      const threads = threadsOf(seen);
      expect(threads.length).toBe(fx.hits.length);
      const returns = threads.filter((t) => t.leaves !== at(fx.state.rider.pos));
      expect(returns.length).toBeGreaterThan(0);
      for (const t of returns) {
        expect({ leaves: t.leaves, strikes: t.strikes }).toEqual({ leaves: at(lone.pos), strikes: at(lone.pos) });
        expect(seen.fired.some((b) => b.beat === 'jump' && b.tick === t.tick && at(b.pos) === at(lone.pos))).toBe(true);
      }
      expect(seen.fired.filter((b) => b.beat === 'jump').length).toBe(returns.length);
    });
  }

  it('blight_curse, evolved: a Pestilence burst\'s first thread leaves the dead foe a jump gap after `burst` is said there, and each one after leaves the body the one before struck', () => {
    const r = rows.at(-1)!;
    const pestJumps = settingNumber('w_curse_pest_jumps_evolved');
    const fx = weaponFixture('blight_curse', r.rank, r.form);
    // A line away from the knight, each body half a jump range from the last (blight_curse.test.ts, line):
    // the one that dies, the bodies the burst strikes, and one more.
    const step = settingNumber('w_curse_jump_range_L') / 2;
    const bodies: Enemy[] = [];
    while (bodies.length <= 2 + pestJumps) bodies.push(still(fx, (bodies.length + 1) * step * forward(fx).x, 0));
    const place = new Map(bodies.map((e) => [e.id, at(e.pos)]));
    const seen = nothing();
    // Until the first strike; then the body it struck dies by another hand (blight_curse.test.ts, slay).
    for (let i = 0; i < span(fx) && fx.hits.length === 0; i++) watch(fx, 1, undefined, seen);
    const dead = bodies[0]!;
    expect(fx.hits.map((h) => h.enemyId)).toEqual([dead.id]);
    dead.hp = 0;
    dead.gone = true;
    noteDeparture(fx.state, dead, true, null).tick = fx.state.clock.tick - 1;
    const fires = seen.fired.filter((b) => b.beat === 'fire').length;
    // Until the next cast starts.
    for (let i = 0; i < span(fx) + span(fx) && seen.fired.filter((b) => b.beat === 'fire').length === fires; i++) watch(fx, 1, undefined, seen);
    const said = seen.fired.filter((b) => b.beat === 'burst');
    expect(said.map((b) => at(b.pos))).toEqual([place.get(dead.id)]);
    const threads = threadsOf(seen);
    const chain = threads.filter((t) => t.tick === said[0]!.tick + gap(fx) && t.leaves === place.get(dead.id));
    expect(chain.length).toBe(said.length);
    // The loop's bound: a chain holds no more threads than were seen.
    for (let turn = 0; turn < threads.length; turn++) {
      const last = chain.at(-1)!;
      const next = threads.find((t) => t.tick === last.tick + gap(fx) && t.leaves === last.strikes);
      if (!next) break;
      chain.push(next);
    }
    // The burst's first strike and its jumps, along the line from the dead foe.
    expect(chain.map((t) => t.strikes)).toEqual(bodies.slice(1, 2 + pestJumps).map((e) => place.get(e.id)));
    // And still a thread for each strike of each tick, the cast's and the burst's.
    seen.ticks.forEach((tick, i) => {
      expect(seen.shapes[i]!.map((x) => ends(x).strikes).sort()).toEqual(fx.hits.filter((h) => h.tick === tick).map((h) => place.get(h.enemyId)!).sort());
    });
  });
});

describe('a body no weapon has marked', () => {
  // The statuses' two readings pass such a body by (src/sim/weapons/frame.ts, tickStatuses and showStatuses):
  // what they leave of it is what the whole reading leaves of a body with nothing in its bag.
  it('every weapon at its first rank and its evolved row and every fusion: a body out of every reach shows nothing, is told nothing, keeps an empty bag, and its speed is made whole on every tick', () => {
    const lost = settingNumber('status_chill_slow_per_stack');
    let marked = 0;
    for (const c of CARRIED) {
      const id = name(c);
      const fx = weaponFixture(c.id, c.row.rank, c.row.form);
      field(fx);
      // Behind the rider and to his side, two views off: no weapon aims there and no shape reaches it.
      const far = still(fx, -(fx.state.view.w + fx.state.view.w) * forward(fx).x, fx.state.view.h + fx.state.view.h);
      const hp = far.hp;
      const untouched = (): void => {
        expect(far.slowMult, id).toBe(1);
        expect('shown' in far, id).toBe(false);
        expect(Object.keys(far.status), id).toEqual([]);
        expect(far.hp, id).toBe(hp);
      };
      let ticks = 0;
      const seen = watch(fx, span(fx), () => {
        if (ticks > 0) untouched();
        ticks += 1;
        // A slow another hand wrote: slowMult is the weapons' to write (types.ts, Enemy.slowMult), whole for a bare body.
        far.slowMult = 1 - lost;
      });
      untouched();
      expect(seen.laid.filter((l) => l.id === far.id), id).toEqual([]);
      expect(seen.shown.filter((s) => s.has(far.id)), id).toEqual([]);
      // The bodies in reach are marked meanwhile: the weapon was at work beside the bare body.
      marked += seen.shown.filter((s) => s.size > 0).length;
    }
    expect(marked).toBeGreaterThan(0);
  });
});

describe('contract 3: the wind-up of a thrust and of a wave is shown as a tell (W1; BALANCE-weapons.md l.125, l.133)', () => {
  /** One shape's whole life in a ride: the ticks it stood on and what it was on each. */
  type Life = { tick: number; s: WeaponShape }[];
  function lives(seen: Seen): Life[] {
    const by = new Map<number, Life>();
    seen.shapes.forEach((list, i) => {
      for (const s of list) by.set(s.id, [...(by.get(s.id) ?? []), { tick: seen.ticks[i]!, s }]);
    });
    return [...by.values()];
  }
  const tellsOf = (seen: Seen) => lives(seen).filter((l) => l[0]!.s.phase === 'tell');
  /** Every whole tick from `from` to `until`. */
  const range = (from: number, until: number) => Array.from({ length: until - from + 1 }, (_, i) => from + i);
  /** The scale of an attack's timings at the row's own period (frame.ts, animScale; no rank of attack speed in the fixture). */
  const scaleOf = (cooldown: number, end: number) => animScale(Math.max(settingNumber('cooldown_min_s'), cooldown), end);

  /**
   * What every tell of a ride is held to: the phase `tell` and one kind on every tick of its life, a life that
   * begins on the tick an attack began (`starts`), stands on every tick to its last and on none after, and
   * lasts `ticks` ticks; the shape that hits begins on the tick after it; the attack sends no hit on a tick of it.
   */
  function held(fx: WeaponFixture, seen: Seen, tells: Life[], starts: number[], ticks: number, kind: WeaponShape['shape']['kind'], own: (enemyId: number) => boolean = () => true, hit: { kind?: WeaponShape['shape']['kind']; count?: number } = {}): void {
    const last = seen.ticks.at(-1)!;
    // `hit`: the shape that hits, where it is of another kind than its tell (a ring told by its whole circle)
    // or more than one begins after one tell (the beams of one cast); unsaid, the tell's kind and one.
    const live = lives(seen).filter((l) => l[0]!.s.phase === 'live' && l[0]!.s.shape.kind === (hit.kind ?? kind));
    expect(ticks).toBeGreaterThan(0);
    for (const life of tells) {
      const { from, until } = life[0]!.s;
      for (const at of life) expect({ phase: at.s.phase, kind: at.s.shape.kind, from: at.s.from, until: at.s.until, flight: at.s.flight }).toEqual({ phase: 'tell', kind, from, until, flight: undefined });
      expect(starts).toContain(from);
      expect(until - from + 1).toBe(ticks);
      expect(life.map((at) => at.tick)).toEqual(range(from, Math.min(until, last)));
      // The shape that hits takes over on the next tick, under an id of its own.
      if (until < last) expect(live.filter((l) => l[0]!.s.from === until + 1 && l[0]!.tick === until + 1).length).toBe(hit.count ?? 1);
      // A status's own tick (the evolved wave's Bleed) is no hit of the attack: it runs on its own clock.
      // `own` names the bodies the told shape alone can hit, where the weapon has another shape at work beside it.
      expect(fx.hits.filter((h) => h.tick >= from && h.tick <= until && h.kind !== 'status' && own(h.enemyId))).toEqual([]);
    }
    // One tell an attack, and the shapes that hit are as they were: each begins on its own first tick.
    expect(tells.map((l) => l[0]!.s.from).sort((a, b) => a - b)).toEqual([...starts].sort((a, b) => a - b));
    for (const l of live) expect(l[0]!.tick).toBe(l[0]!.s.from);
  }

  for (const r of checkRows('knight_lance')) {
    it(`knight_lance, ${r.label}: a jab's wind-up shows the lane it will be, from the knight along the facing, for the wind-up's ticks`, () => {
      const fx = weaponFixture('knight_lance', r.rank, r.form);
      field(fx);
      const at = { ...fx.state.rider.pos };
      const facing = forward(fx).x;
      const seen = watch(fx, span(fx));
      const tells = tellsOf(seen);
      const scale = scaleOf(rowSetting('w_lance_cooldown_s', r), settingNumber('w_lance_anim_s'));
      expect(tells.length).toBe(fx.slot.own['attackNo']);
      held(fx, seen, tells, seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick), fx.ctx.ticks(settingNumber('w_lance_windup_s') * scale), 'capsule');
      expect(fx.hits.length).toBeGreaterThan(0);
      for (const { s } of tells.flat()) {
        if (s.shape.kind !== 'capsule') continue;
        expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'knight_lance', slot: slotOf(fx), form: r.form });
        expect([s.shape.x0, s.shape.y0, s.shape.y1]).toEqual([at.x, at.y, at.y]);
        expect((s.shape.x1 - at.x) * facing).toBeCloseTo(rowSetting('w_lance_jab_length_L', r));
        expect(s.shape.r).toBeCloseTo(settingNumber('w_lance_lane_width_L') / 2);
      }
    });

    it(`knight_lance, ${r.label}: a couched thrust's wind-up shows its lane from where the knight is on each tick, for the couched wind-up's ticks`, () => {
      const fx = weaponFixture('knight_lance', r.rank, r.form);
      field(fx);
      const facing = forward(fx).x;
      const place = new Map<number, { x: number; y: number }>();
      const seen = watch(fx, span(fx), (f) => {
        rideStraight(f);
        place.set(f.state.clock.tick, { ...f.state.rider.pos });
      });
      const couchedAt = seen.fired.filter((b) => b.beat === 'couchedThrust').map((b) => b.tick);
      expect(couchedAt.length).toBeGreaterThan(0);
      const tells = tellsOf(seen).filter((l) => couchedAt.includes(l[0]!.s.from));
      const scale = scaleOf(rowSetting('w_lance_cooldown_s', r), proseNumber('w_lance_couched_end_s'));
      held(fx, seen, tells, couchedAt, fx.ctx.ticks(proseNumber('w_lance_couched_hit_from_s') * scale), 'capsule');
      // Every attack of the ride has its tell, couched or not.
      expect(tellsOf(seen).length).toBe(fx.slot.own['attackNo']);
      for (const { tick, s } of tells.flat()) {
        if (s.shape.kind !== 'capsule') continue;
        const at = place.get(tick)!;
        expect([s.shape.x0, s.shape.y0, s.shape.y1]).toEqual([at.x, at.y, at.y]);
        expect((s.shape.x1 - at.x) * facing).toBeGreaterThan(0);
        expect(s.shape.r).toBeCloseTo(settingNumber('w_lance_lane_width_L') / 2);
        // The lane that hits, on its first tick, is as long as the tell was: one lane, told and then live.
        const lane = seen.shapes[seen.ticks.indexOf(s.until + 1)]?.find((x) => x.from === s.until + 1 && x.shape.kind === 'capsule');
        if (lane?.shape.kind === 'capsule' && r.form === 'base') expect(s.shape.x1 - s.shape.x0).toBeCloseTo(lane.shape.x1 - lane.shape.x0);
        if (r.form === 'base') expect((s.shape.x1 - at.x) * facing).toBeCloseTo(rowSetting('w_lance_couch_length_L', r));
      }
    });
  }

  for (const r of [checkRows('iron_bulwark')[0]!, checkRows('iron_bulwark').at(-1)!]) {
    it(`iron_bulwark, ${r.label}: a wave's wind-up shows the whole circle it will reach, round the knight, for the wind-up's ticks; a block's wave too`, () => {
      const fx = weaponFixture('iron_bulwark', r.rank, r.form);
      field(fx);
      const at = { ...fx.state.rider.pos };
      const scale = scaleOf(rowSetting('w_bulwark_pulse_s', r), settingNumber('w_bulwark_anim_s'));
      const windup = fx.ctx.ticks(settingNumber('w_bulwark_windup_s') * scale);
      const seen = watch(fx, span(fx));
      // A hit the shield turns, between two pulses: its wave is called on that tick and told from it.
      const blockedAt = fx.state.clock.tick;
      fx.ctx.takeEvents();
      expect(bulwarkBlock(fx.state, fx.ctx)).toBe(true);
      // The block says its wave's `fire` itself, outside step 7 (iron_bulwark.ts, bulwarkBlock).
      const blocks = fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired' && e.beat === 'fire');
      expect(blocks.length).toBeGreaterThan(0);
      watch(fx, span(fx), undefined, seen);
      const tells = tellsOf(seen);
      const starts = [...seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick), ...blocks.map(() => blockedAt)];
      held(fx, seen, tells, starts, windup, 'circle');
      expect(fx.hits.length).toBeGreaterThan(0);
      for (const { s } of tells.flat()) {
        if (s.shape.kind !== 'circle') continue;
        expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'iron_bulwark', slot: slotOf(fx), form: r.form });
        expect([s.shape.x, s.shape.y]).toEqual([at.x, at.y]);
        expect(s.shape.r).toBeCloseTo(rowSetting('w_bulwark_radius_L', r));
      }
      // The wave that hits ends at the reach its tell showed.
      const waves = lives(seen).filter((l) => l[0]!.s.phase === 'live' && l.at(-1)!.tick === l[0]!.s.until);
      expect(waves.length).toBeGreaterThan(0);
      for (const w of waves) {
        const end = w.at(-1)!.s.shape;
        if (end.kind === 'circle') expect(end.r).toBeCloseTo(rowSetting('w_bulwark_radius_L', r));
      }
    });
  }

  // The manager's BUILD-37, 9 (a), of Dec 3, 2026, 10:45 PM MT: the fusion shows its wind-ups as its parents do
  // (BALANCE-weapons.md l.1239, "Unbroken Charge as Lance and Bulwark"; l.1099, "Keeps from the Lance ... From
  // the Bulwark: the shockwave"; l.125, l.133).
  it('unbroken_charge: a thrust\'s wind-up shows the lane it will be, from the knight along the facing, for the Lance\'s wind-up\'s ticks', () => {
    const r = fusionRow('unbroken_charge');
    const fx = weaponFixture('unbroken_charge', r.rank, r.form);
    field(fx);
    const at = { ...fx.state.rider.pos };
    const facing = forward(fx).x;
    const seen = watch(fx, span(fx));
    const tells = tellsOf(seen).filter((l) => l[0]!.s.shape.kind === 'capsule');
    const scale = scaleOf(settingNumber('f_unbroken_cooldown_s'), settingNumber('w_lance_anim_s'));
    expect(tells.length).toBe(fx.slot.own['attackNo']);
    // The bodies out of the lane are the wave's alone; the thrust's own are those on the facing before the knight.
    const inLane = new Set(fx.state.enemies.filter((e) => e.pos.y === at.y && (e.pos.x - at.x) * facing > 0).map((e) => e.id));
    expect(inLane.size).toBeGreaterThan(0);
    held(fx, seen, tells, seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick), fx.ctx.ticks(settingNumber('w_lance_windup_s') * scale), 'capsule');
    expect(fx.hits.some((h) => inLane.has(h.enemyId))).toBe(true);
    const lastRank = checkRows('knight_lance').filter((row) => row.form === 'base').at(-1)!;
    for (const { s } of tells.flat()) {
      if (s.shape.kind !== 'capsule') continue;
      expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'unbroken_charge', slot: slotOf(fx), form: r.form });
      expect([s.shape.x0, s.shape.y0, s.shape.y1]).toEqual([at.x, at.y, at.y]);
      expect((s.shape.x1 - at.x) * facing).toBeCloseTo(rowSetting('w_lance_jab_length_L', lastRank));
      expect(s.shape.r).toBeCloseTo(settingNumber('w_lance_lane_width_L') / 2);
    }
  });

  it('unbroken_charge: a wave\'s wind-up shows the whole circle it will reach, round the knight, for the Bulwark\'s wind-up\'s ticks', () => {
    const r = fusionRow('unbroken_charge');
    const fx = weaponFixture('unbroken_charge', r.rank, r.form);
    field(fx);
    const at = { ...fx.state.rider.pos };
    const facing = forward(fx).x;
    const seen = watch(fx, span(fx));
    const tells = tellsOf(seen).filter((l) => l[0]!.s.shape.kind === 'circle');
    // A wave is called on the tick an attack's first hit lands (`land`), and told from that tick.
    const calls = seen.fired.filter((b) => b.beat === 'land').map((b) => b.tick);
    expect(calls.length).toBeGreaterThan(0);
    // The thrust goes on hitting in its lane while the wave is told: the wave's own are the bodies out of the lane.
    const inLane = new Set(fx.state.enemies.filter((e) => e.pos.y === at.y && (e.pos.x - at.x) * facing > 0).map((e) => e.id));
    expect(fx.hits.some((h) => !inLane.has(h.enemyId))).toBe(true);
    held(fx, seen, tells, calls, fx.ctx.ticks(settingNumber('w_bulwark_windup_s')), 'circle', (id) => !inLane.has(id));
    for (const { s } of tells.flat()) {
      if (s.shape.kind !== 'circle') continue;
      expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'unbroken_charge', slot: slotOf(fx), form: r.form });
      expect([s.shape.x, s.shape.y]).toEqual([at.x, at.y]);
      expect(s.shape.r).toBeCloseTo(settingNumber('f_unbroken_wave_radius_L'));
    }
  });

  // THE STRIKES THAT HANDED NOTHING BEFORE THE HIT (the lead's ruling of Dec 6, 2026, 5:41 PM MT, on the
  // reading of the arsenal: "one show in each file of C ... as the Lance has it, in the place and shape the
  // strike takes, from the first tick of the wind-up; where the place can still move in the wind-up the show
  // goes with it"; "NO hit moves by a tick": hits_before.test.ts holds that for each). One case a weapon here:
  // its tell, its ticks and its place with the knight standing; one case for all six below: it goes with him.

  /** The shape a tell gave way to: the shape that hits which began on the tick after the tell's last. */
  const after = (seen: Seen, tell: WeaponShape, kind: WeaponShape['shape']['kind']): WeaponShape[] =>
    (seen.shapes[seen.ticks.indexOf(tell.until + 1)] ?? []).filter((x) => x.phase === 'live' && x.from === tell.until + 1 && x.shape.kind === kind);
  /** The starts of the ride's attacks, each moved by `by` ticks, that fall on a tick of the ride. */
  const shifted = (seen: Seen, starts: number[], by: number) => starts.map((tick) => tick + by).filter((tick) => tick <= seen.ticks.at(-1)!);

  /** The names of the cuts' windows in the data, in the order of the cuts (BALANCE-weapons.md l.124). */
  const CUT_WINDOWS = [
    ['w_greatsword_cut1_hit_from_s', 'w_greatsword_cut1_hit_to_s'],
    ['w_greatsword_cut2_hit_from_s', 'w_greatsword_cut2_hit_to_s'],
    ['w_greatsword_cut3_hit_from_s', 'w_greatsword_cut3_hit_to_s'],
  ] as const;

  for (const r of [checkRows('greatsword')[0]!, checkRows('greatsword').at(-1)!]) {
    it(`greatsword, ${r.label}: every cut is told by its own arc, round the knight, from the attack's start (the first) or the end of the cut before (the rest) to the tick before it hits`, () => {
      const fx = weaponFixture('greatsword', r.rank, r.form);
      field(fx);
      const at = { ...fx.state.rider.pos };
      const seen = watch(fx, span(fx));
      const circle = r.form === 'evolved';
      const scale = scaleOf(rowSetting('w_greatsword_cooldown_s', r), circle ? proseNumber('w_greatsword_cut3_end_s') : settingNumber('w_greatsword_anim_s'));
      const cuts = settingNumber('w_greatsword_cuts') + (circle ? 1 : 0);
      const fires = seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick);
      const all = tellsOf(seen);
      let told = 0;
      let before = 0;
      for (let i = 0; i < cuts; i++) {
        const opens = fx.ctx.ticks(proseNumber(CUT_WINDOWS[i]![0]) * scale);
        const starts = shifted(seen, fires, before);
        const tells = all.filter((l) => starts.includes(l[0]!.s.from) && l[0]!.s.until - l[0]!.s.from + 1 === opens - before);
        held(fx, seen, tells, starts, opens - before, 'sector');
        for (const { s } of tells.flat()) {
          if (s.shape.kind !== 'sector') continue;
          expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'greatsword', slot: slotOf(fx), form: r.form });
          expect([s.shape.x, s.shape.y]).toEqual([at.x, at.y]);
          // The cut that hits is the arc its tell showed.
          for (const cut of after(seen, s, 'sector')) expect(cut.shape).toEqual(s.shape);
        }
        told += tells.length;
        before = fx.ctx.ticks(proseNumber(CUT_WINDOWS[i]![1]) * scale);
      }
      // Every tell of the ride is a cut's, and every cut that began was told.
      expect(all.length).toBe(told);
      expect(told).toBeGreaterThan(fires.length);
      expect(fx.hits.length).toBeGreaterThan(0);
    });
  }

  for (const r of [checkRows('frost_horn')[0]!, checkRows('frost_horn').at(-1)!]) {
    it(`frost_horn, ${r.label}: a gust's wind-up shows the cone it will be, from the knight on the facing, for the wind-up's ticks`, () => {
      const fx = weaponFixture('frost_horn', r.rank, r.form);
      field(fx);
      const at = { ...fx.state.rider.pos };
      const seen = watch(fx, span(fx));
      const tells = tellsOf(seen);
      const scale = scaleOf(rowSetting('w_horn_cooldown_s', r), settingNumber('w_horn_anim_s'));
      expect(tells.length).toBe(fx.slot.own['attackNo']);
      held(fx, seen, tells, seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick), fx.ctx.ticks(settingNumber('w_horn_windup_s') * scale), 'sector');
      expect(fx.hits.length).toBeGreaterThan(0);
      for (const { s } of tells.flat()) {
        if (s.shape.kind !== 'sector') continue;
        expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'frost_horn', slot: slotOf(fx), form: r.form });
        expect([s.shape.x, s.shape.y]).toEqual([at.x, at.y]);
        expect(s.shape.rOuter).toBeCloseTo(rowSetting('w_horn_length_L', r));
        // The gust that hits is the cone its tell showed.
        for (const gust of after(seen, s, 'sector')) expect(gust.shape).toEqual(s.shape);
      }
    });
  }

  /** The ring a circle's tell gave way to, on the ring's last tick of the ride: the reach it grew to. */
  const grown = (seen: Seen, tell: WeaponShape): WeaponShape | undefined =>
    lives(seen).find((l) => l[0]!.s.phase === 'live' && l[0]!.s.shape.kind === 'ring' && l[0]!.s.from === tell.until + 1 && l.at(-1)!.tick === l[0]!.s.until)?.at(-1)!.s;

  for (const r of [checkRows('pyre_nova')[0]!, checkRows('pyre_nova').at(-1)!]) {
    it(`pyre_nova, ${r.label}: a ring's wind-up shows the whole circle the ring will cross, round the knight, for the wind-up's ticks; the second ring's too`, () => {
      const fx = weaponFixture('pyre_nova', r.rank, r.form);
      field(fx);
      const at = { ...fx.state.rider.pos };
      const seen = watch(fx, span(fx));
      const tells = tellsOf(seen);
      const scale = scaleOf(rowSetting('w_pyre_cooldown_s', r), settingNumber('w_pyre_anim_s'));
      const windup = fx.ctx.ticks(settingNumber('w_pyre_windup_s') * scale);
      // A ring's clock starts on its attack's `fire` (the first) or on its own `second` (every ring after it).
      const firsts = seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick);
      const seconds = seen.fired.filter((b) => b.beat === 'second').map((b) => b.tick);
      expect(firsts.length).toBeGreaterThan(0);
      expect(seconds.length > 0).toBe(r.form === 'evolved');
      expect(tells.length).toBe(firsts.length + seconds.length);
      held(fx, seen, tells.filter((l) => firsts.includes(l[0]!.s.from)), firsts, windup, 'circle', undefined, { kind: 'ring' });
      // The first ring goes on hitting while the second is told, and on the same bodies: no hit of the one
      // can be told from the other's by its body, so no body is the second's own here (hits_before.test.ts
      // holds every hit of the weapon, tick by tick).
      if (seconds.length > 0) held(fx, seen, tells.filter((l) => seconds.includes(l[0]!.s.from)), seconds, windup, 'circle', () => false, { kind: 'ring' });
      expect(fx.hits.length).toBeGreaterThan(0);
      let ended = 0;
      for (const { s } of tells.flat()) {
        if (s.shape.kind !== 'circle') continue;
        expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'pyre_nova', slot: slotOf(fx), form: r.form });
        expect([s.shape.x, s.shape.y]).toEqual([at.x, at.y]);
        // The ring that hits ends at the reach its tell showed.
        const ring = grown(seen, s)?.shape;
        if (ring?.kind !== 'ring') continue;
        expect(s.shape.r).toBeCloseTo(ring.rOuter);
        ended += 1;
      }
      expect(ended).toBeGreaterThan(0);
    });
  }

  for (const r of [checkRows('saints_ray')[0]!, checkRows('saints_ray').at(-1)!]) {
    it(`saints_ray, ${r.label}: a cast's wind-up shows each beam where it will appear, from the knight, the first on the facing, for the wind-up's ticks`, () => {
      const fx = weaponFixture('saints_ray', r.rank, r.form);
      field(fx);
      const at = { ...fx.state.rider.pos };
      const facing = facingAngle(fx.state);
      const seen = watch(fx, span(fx));
      const tells = tellsOf(seen);
      const beams = rowSetting('w_ray_beams', r);
      const scale = scaleOf(rowSetting('w_ray_cooldown_s', r), rowSetting('w_ray_sweep_s', r));
      const fires = seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick);
      expect(tells.length).toBe((fx.slot.own['attackNo'] as number) * beams);
      held(fx, seen, tells, fires.flatMap((tick) => Array.from({ length: beams }, () => tick)), fx.ctx.ticks(settingNumber('w_ray_windup_s') * scale), 'box', undefined, { count: beams });
      expect(fx.hits.length).toBeGreaterThan(0);
      for (const tick of fires) {
        // The beams of one cast, in the order they are said: each a part of the full turn after the one before.
        const cast = tells.filter((l) => l[0]!.s.from === tick);
        cast.forEach((life, b) => {
          for (const { s } of life) {
            if (s.shape.kind !== 'box') continue;
            expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'saints_ray', slot: slotOf(fx), form: r.form });
            // Its root is the knight: the box's middle less its half-length.
            expect(s.shape.x - s.shape.hx).toBeCloseTo(at.x);
            expect(s.shape.y - s.shape.hy).toBeCloseTo(at.y);
            const half = Math.hypot(s.shape.hx, s.shape.hy);
            expect(s.shape.hx).toBeCloseTo(cos(facing + (b * TURN) / beams) * half);
            expect(s.shape.hy).toBeCloseTo(sin(facing + (b * TURN) / beams) * half);
            // The beam that hits is as long and as wide as its tell.
            for (const beam of after(seen, s, 'box')) {
              if (beam.shape.kind !== 'box') continue;
              expect(Math.hypot(beam.shape.hx, beam.shape.hy)).toBeCloseTo(half);
              expect(beam.shape.w).toBe(s.shape.w);
            }
          }
        });
      }
    });
  }

  it('cathedral_of_dawn: the star is told before each flash after the first, the six beams it will be, for the Ray\'s wind-up\'s ticks before the flash', () => {
    const r = fusionRow('cathedral_of_dawn');
    const fx = weaponFixture('cathedral_of_dawn', r.rank, r.form);
    field(fx);
    const at = { ...fx.state.rider.pos };
    const seen = watch(fx, span(fx));
    const tells = tellsOf(seen);
    const beams = settingNumber('f_cathedral_beams');
    // The flash has no wind-up of the plan: its tell lies for the Ray's own before the flash's cooldown ends,
    // and never longer than the ticks between two flashes.
    const period = fx.ctx.ticks(settingNumber('f_cathedral_beam_cooldown_s'));
    const lead = Math.min(fx.ctx.ticks(settingNumber('w_ray_windup_s')), period - 1);
    const fires = seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick);
    expect(fires.length).toBeGreaterThan(1);
    // The flash after each flash of the ride falls a period later; its tell begins `lead` ticks before it.
    const starts = shifted(seen, fires, period - lead);
    // The smoke goes on ticking while the star is told: the star's own are the bodies out of the smoke.
    const smoke = settingNumber('f_cathedral_smoke_radius_L');
    const out = new Set(fx.state.enemies.filter((e) => Math.hypot(e.pos.x - at.x, e.pos.y - at.y) > smoke).map((e) => e.id));
    expect(fx.hits.some((h) => out.has(h.enemyId))).toBe(true);
    held(fx, seen, tells, starts.flatMap((tick) => Array.from({ length: beams }, () => tick)), lead, 'box', (id) => out.has(id), { count: beams });
    const key = (s: WeaponShape) => JSON.stringify(s.shape);
    let flashed = 0;
    for (const life of tells) {
      const s = life.at(-1)!.s;
      expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'cathedral_of_dawn', slot: slotOf(fx), form: r.form });
      // The flash is the beams its tell showed: the same boxes, on the tick after the tell's last.
      const flash = after(seen, s, 'box');
      if (flash.length === 0) continue;
      expect(flash.map(key)).toContain(key(s));
      flashed += 1;
    }
    expect(flashed).toBeGreaterThan(0);
  });

  it('frostfire_maelstrom: the ice ring is told before each attack after the first, the whole circle the rings will cross, for the Pyre\'s wind-up\'s ticks before the attack', () => {
    const r = fusionRow('frostfire_maelstrom');
    const fx = weaponFixture('frostfire_maelstrom', r.rank, r.form);
    field(fx);
    const at = { ...fx.state.rider.pos };
    const seen = watch(fx, span(fx));
    const tells = tellsOf(seen);
    // The ice ring has no wind-up of the plan: its tell lies for the Pyre's own before the cooldown ends.
    const cooldown = settingNumber('f_frostfire_cooldown_s');
    const scale = scaleOf(cooldown, settingNumber('f_frostfire_fire_delay_s') + settingNumber('w_pyre_hit_s'));
    const period = fx.ctx.ticks(Math.max(settingNumber('cooldown_min_s'), cooldown));
    const lead = Math.min(fx.ctx.ticks(settingNumber('w_pyre_windup_s') * scale), period - 1);
    const fires = seen.fired.filter((b) => b.beat === 'fire').map((b) => b.tick);
    expect(fires.length).toBeGreaterThan(1);
    held(fx, seen, tells, shifted(seen, fires, period - lead), lead, 'circle', undefined, { kind: 'ring' });
    expect(fx.hits.length).toBeGreaterThan(0);
    let ended = 0;
    for (const { s } of tells.flat()) {
      if (s.shape.kind !== 'circle') continue;
      expect({ weapon: s.weapon, slot: s.slot, form: s.form }).toEqual({ weapon: 'frostfire_maelstrom', slot: slotOf(fx), form: r.form });
      expect([s.shape.x, s.shape.y]).toEqual([at.x, at.y]);
      // The ice ring ends at the reach its tell showed.
      const ring = grown(seen, s)?.shape;
      if (ring?.kind !== 'ring') continue;
      expect(s.shape.r).toBeCloseTo(ring.rOuter);
      ended += 1;
    }
    expect(ended).toBeGreaterThan(0);
  });

  // "where the place can still move in the wind-up the show goes with it" (the lead, 5:41 PM MT): each of the
  // six is laid from the knight, so each goes with him: its root is where he is on every tick it is said.
  const TOLD: { id: string; row: CheckRow }[] = [
    ...['greatsword', 'frost_horn', 'pyre_nova', 'saints_ray'].flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
    ...['cathedral_of_dawn', 'frostfire_maelstrom'].map((id) => ({ id, row: fusionRow(id) })),
  ];
  it.each(TOLD.map((c) => [`${c.id}, ${c.row.label}`, c] as const))('%s: the tell goes with the knight: on every tick it is said its root is where he is on that tick', (_name, c) => {
    const fx = weaponFixture(c.id, c.row.rank, c.row.form);
    field(fx);
    const place = new Map<number, { x: number; y: number }>();
    const seen = watch(fx, span(fx), (f) => {
      rideStraight(f);
      place.set(f.state.clock.tick, { ...f.state.rider.pos });
    });
    const told = tellsOf(seen).flat();
    expect(told.length).toBeGreaterThan(0);
    expect(new Set(told.map((at) => JSON.stringify(place.get(at.tick)))).size).toBeGreaterThan(1);
    for (const { tick, s } of told) {
      const at = place.get(tick)!;
      const root = s.shape.kind === 'box' ? { x: s.shape.x - s.shape.hx, y: s.shape.y - s.shape.hy } : s.shape.kind === 'sector' || s.shape.kind === 'circle' ? { x: s.shape.x, y: s.shape.y } : undefined;
      expect(root, `${s.shape.kind} at tick ${tick}`).toBeDefined();
      expect(root!.x).toBeCloseTo(at.x);
      expect(root!.y).toBeCloseTo(at.y);
    }
  });
});
