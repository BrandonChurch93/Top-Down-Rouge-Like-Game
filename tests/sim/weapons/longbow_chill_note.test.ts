// THE GUARD OF src/sim/weapons/longbow.ts l.120, `if (a.chill > 0) addChill(f, e, a.chill);`, HELD BY A TEST OF
// ITS OWN (the weapons' builder's PICK X3, work/reports/weapons_builder.md: "NO TEST"; his cut 80, the guard
// out, stayed green on every file of this folder). Tests alone: no line of the rules is changed.
//
// THE CLAUSE: src/sim/contract/events.ts, statusLaid ("a status was laid on a body that did not hold it") and
// src/sim/weapons/frame.ts l.976 to l.984 (`weapon` is what laid it; the event is sent once for a body and a
// status, "under the first that laid it on that tick"). The Evolved row of the Longbow lays no Chill: its
// stacks are nothing by the data (`w_longbow_chill_stacks_evolved`), its hits Freeze outright
// (game-plan/BALANCE-weapons.md l.283 to l.327). So where a body starts to show Chill on a tick an Evolved
// arrow hit it too, the Chill is told under the weapon that laid it and never under `longbow`.
//
// WHAT THE GUARD KEEPS (read, frame.ts): without it `addChill` (frame.ts l.1221) is called with no stacks. It
// lays none, but on a body that holds no Chill it NOTES `chill` under `longbow` for that body and tick
// (frame.ts l.986 to l.992, `laid`), before any stack is counted. The note is told (frame.ts l.1633) only if
// the body shows Chill at the tick's end and did not before; and the first note of a tick stands. So the wrong
// name is told only where, on ONE tick: an Evolved arrow hits a body that its Freeze does not take and that
// holds no Chill, and a weapon in a LATER slot lays Chill on that same body.
//
// THE BED (helper.ts, weaponFixture: the view of 1 by name, BED_VIEW; no test here reads the view): the knight
// stands and carries the Longbow's Evolved row alone; one still body a knight's body ahead of him on his way
// forward. The first arrow freezes it; after the thaw it stands inside `status_freeze_immunity_s`, where an
// arrow hits it and no Freeze takes (frame.ts, freeze). THE TEST'S HAND does one thing: it has the knight TAKE
// the second weapon on the tick that brings that weapon's first hit on the body to the very tick of such an
// arrow's hit (the slot is laid in the build after the bow's, so the bow fires first: src/sim/weapons/index.ts,
// fire, "every carried weapon in slot order"; then `weapons.rebuild`, as the build is made anew wherever a
// slot is laid). The two times are measured, not typed: the arrows' ticks on a ride of the bow alone, the
// second weapon's first hit on a ride of it alone from the tick it is carried. A test of its own asks that the
// bed laid what the clause needs, on every row: a pass can not come of a bed that missed the tick.
// The second weapons: the Frost Horn and the Rime Glaive (frost_horn.ts, rime_glaive.ts), every row of each
// plan's check whose first hit, alone, leaves the body showing Chill and no Freeze (asked of the game, not of
// a setting's name; the rows that do not are counted and asked nothing).
//
// NOT HELD HERE: the note of a row of the bow that has stacks (the base rows: the guard lets them by
// either way); the order of the notes where the second weapon stands in the EARLIER slot (the wrong line would
// show nothing there: the first note is the second weapon's); a hard body, an elite and the substituted slow;
// the mutations' Chill (the bed carries none); a hit of the Quiver's arrows; anything painted or heard.
// Every loop is a count. No number of the game is typed: every time and length is read from the data or
// measured on the bed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, ShownStatus, SimEvent } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). The tests run the
// weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The bow, and the weapons that lay Chill beside it: the data's ids, the names of their files. */
const BOW = 'longbow';
const SECONDS = ['frost_horn', 'rime_glaive'] as const;
/** The bow's Evolved row: the last of the plan's check (helper.ts, checkRows). */
const EVOLVED = checkRows(BOW).at(-1)!;
/** The statuses a body shows that the bed reads, and the status the event names: the contract's words. */
const FROZEN: ShownStatus = 'frozen';
const CHILL: ShownStatus = 'chill';
/** Counts of the test's own. No number of the game. */
const NONE = 0;
const ONCE = 1;

const body = settingNumber('rider_body_radius_L');
/** The ticks a ride of one weapon alone is watched for: a Freeze and the immunity after it, the data's. A bound, not a figure of the rule. */
const watchOf = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('status_freeze_s') + settingNumber('status_freeze_immunity_s'));

type Laid = Extract<SimEvent, { type: 'statusLaid' }>;

/** One tick of a ride, as the body saw it. */
interface Seen {
  tick: number;
  /** The weapons whose hits landed on the body on this tick, in the order they were sent. */
  by: string[];
  /** What the body showed before the tick's fire and after it. */
  before: ShownStatus[];
  after: ShownStatus[];
  /** The statuses told laid on the body on this tick. */
  laid: Laid[];
}

/** A bed that carries `weapon` at a row, with one still body a knight's body ahead on his way forward. */
function bed(weapon: string, r: CheckRow): { fx: WeaponFixture; foe: Enemy } {
  const fx = weaponFixture(weapon, r.rank, r.form);
  const way = forward(fx);
  return { fx, foe: still(fx, way.x * body, way.y * body) };
}

/** The knight takes a weapon more: a slot after those he carries, and the build made anew (helper.ts, weaponFixture, the same three lines). */
function take(fx: WeaponFixture, weapon: string, r: CheckRow): void {
  fx.state.build.weapons.push({ item: weapon, rank: r.rank, form: r.form, since: fx.state.clock.tick, own: {} });
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  fx.state.build.mutation = {};
}

/** Step 7 alone for `ticks` ticks, with what the body saw on each kept. `each` runs before a tick's fire. */
function ride(fx: WeaponFixture, foe: Enemy, ticks: number, each?: (tick: number) => void): Seen[] {
  const seen: Seen[] = [];
  for (let i = 0; i < ticks; i++) {
    const tick = fx.state.clock.tick;
    each?.(tick);
    const before = [...(foe.shown ?? [])];
    const from = fx.hits.length;
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const laid = fx.ctx.takeEvents().filter((e): e is Laid => e.type === 'statusLaid' && e.id === foe.id);
    const by = fx.hits.slice(from).filter((h) => h.enemyId === foe.id).map((h) => String(h.weapon));
    seen.push({ tick, by, before, after: [...(foe.shown ?? [])], laid });
    fx.state.clock.tick += ONCE;
  }
  return seen;
}

/** The bow alone: every tick of the watch. */
function bowAlone(): Seen[] {
  const { fx, foe } = bed(BOW, EVOLVED);
  return ride(fx, foe, watchOf(fx));
}

/** A tick an arrow hit the body on and no Freeze took: it showed no Freeze and no Chill before, and no Freeze after. */
const untaken = (s: Seen) => s.by.includes(BOW) && !s.before.includes(FROZEN) && !s.before.includes(CHILL) && !s.after.includes(FROZEN);

/** A second weapon alone at a row: the ticks from the tick it is carried to its first hit on the body, and whether that hit left the body in Chill and no Freeze. */
function firstHit(weapon: string, r: CheckRow): { after: number; chills: boolean } | undefined {
  const { fx, foe } = bed(weapon, r);
  const hit = ride(fx, foe, watchOf(fx)).find((s) => s.by.includes(weapon));
  return hit && { after: hit.tick, chills: hit.after.includes(CHILL) && !hit.after.includes(FROZEN) };
}

/** The stage of one row of a second weapon: the bow from the start, the second taken so that its first hit falls on an arrow's tick that no Freeze took. */
interface Stage { label: string; weapon: string; at: number; taken: number; seen: Seen[] }

function stages(weapon: string): { stages: Stage[]; passed: string[] } {
  const arrows = bowAlone().filter(untaken).map((s) => s.tick);
  const made: Stage[] = [];
  const passed: string[] = [];
  for (const r of checkRows(weapon)) {
    const label = `${weapon}, ${r.label}`;
    const first = firstHit(weapon, r);
    if (!first || !first.chills) {
      passed.push(label);
      continue;
    }
    // The first arrow's tick the second weapon can be brought to: one its first hit reaches when taken on a tick of the ride.
    const at = arrows.find((tick) => tick >= first.after);
    if (at === undefined) throw new Error(`${label}: no arrow's tick that no Freeze took stands ${first.after} ticks or more into the watch (the arrows': ${arrows.join(', ')})`);
    const taken = at - first.after;
    const { fx, foe } = bed(BOW, EVOLVED);
    const seen = ride(fx, foe, at + ONCE, (tick) => {
      if (tick === taken) take(fx, weapon, r);
    });
    made.push({ label, weapon, at, taken, seen });
  }
  return { stages: made, passed };
}

describe('the Longbow\'s Evolved row lays no Chill, and no Chill is told under its name (longbow.ts l.120)', () => {
  it('the premises of the bed: the Evolved row has no Chill stacks by the data, its first hit freezes the body, it never shows Chill, and after the thaw an arrow hits it that no Freeze takes', () => {
    expect(EVOLVED.form, 'the last row of the bow\'s check').toBe('evolved');
    expect(rowSetting('w_longbow_chill_stacks', EVOLVED), 'w_longbow_chill_stacks_evolved').toBe(NONE);
    const seen = bowAlone();
    const first = seen.find((s) => s.by.includes(BOW));
    expect(first, 'an arrow\'s hit on the body').toBeDefined();
    expect(first!.after, 'what the body shows after the first arrow').toContain(FROZEN);
    expect(seen.filter((s) => s.after.includes(CHILL)).map((s) => s.tick), 'the ticks the body shows Chill on, the bow alone').toEqual([]);
    expect(seen.flatMap((s) => s.laid).filter((l) => l.status === CHILL), 'a Chill told laid, the bow alone').toEqual([]);
    const later = seen.filter(untaken).map((s) => s.tick);
    expect(later.length, 'arrows that hit the body after its thaw and froze it not').toBeGreaterThan(NONE);
    expect(Math.min(...later), 'the first of them, against the first arrow\'s tick').toBeGreaterThan(first!.tick);
  });

  describe.each(SECONDS)('beside %s', (weapon) => {
    it('the bed laid what the clause needs: on a tick, an arrow and the second weapon both hit the body, which showed no Freeze and no Chill before, and shows Chill and no Freeze after', () => {
      const { stages: made, passed } = stages(weapon);
      expect(made.length, `rows of ${weapon} that lay Chill and no Freeze (asked nothing: ${passed.join('; ') || 'none'})`).toBeGreaterThan(NONE);
      for (const stage of made) {
        const last = stage.seen.at(-1)!;
        const where = `${stage.label}, taken on tick ${stage.taken}, the tick ${stage.at}`;
        expect(last.tick, where).toBe(stage.at);
        expect(last.by.indexOf(BOW), `${where}: the bow's hit, and before the second weapon's (${last.by.join(', ')})`).toBeGreaterThanOrEqual(NONE);
        expect(last.by.indexOf(weapon), `${where}: the second weapon's hit after the bow's (${last.by.join(', ')})`).toBeGreaterThan(last.by.indexOf(BOW));
        expect(last.before, `${where}: shown before`).not.toContain(FROZEN);
        expect(last.before, `${where}: shown before`).not.toContain(CHILL);
        expect(last.after, `${where}: shown after`).toContain(CHILL);
        expect(last.after, `${where}: shown after`).not.toContain(FROZEN);
        // The second weapon hit the body on no tick before this one: the Chill it shows is this tick's.
        expect(stage.seen.slice(NONE, -ONCE).filter((s) => s.by.includes(weapon)).map((s) => s.tick), `${where}: earlier hits of the second weapon`).toEqual([]);
      }
    });

    it('the Chill the body starts to show on that tick is told once, under the weapon that laid it, and on no tick of the ride is a Chill told under the bow', () => {
      const { stages: made } = stages(weapon);
      expect(made.length, `rows of ${weapon} that lay Chill and no Freeze`).toBeGreaterThan(NONE);
      for (const stage of made) {
        const last = stage.seen.at(-1)!;
        const where = `${stage.label}, taken on tick ${stage.taken}, the tick ${stage.at}`;
        expect(last.laid.filter((l) => l.status === CHILL).map((l) => l.weapon), `${where}: who is told to have laid the Chill`).toEqual([weapon]);
        expect(stage.seen.flatMap((s) => s.laid.filter((l) => l.status === CHILL && l.weapon === BOW).map(() => s.tick)), `${where}: the ticks a Chill is told under the bow`).toEqual([]);
      }
    });
  });
});
