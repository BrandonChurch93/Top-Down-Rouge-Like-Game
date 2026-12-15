// A WEAPON WITH NO TELL FIRES ON THE TICK ITS FIRST SHAPE IS BORN (kit/addenda/051-at-a-let-go-his-picture-
// goes-back-whole-and-a-tell-is-the-firing.md l.30, rule 6: "A weapon with no tell fires on the tick its first
// shape is born"; l.31, rule 7: "with no tell a first shape born on one [a tick of the roll] takes the roll's
// way ... nothing is turned after its firing"; l.39: "Rule 6 is held by no test known to the lead"; the
// keeper's PICK 1593 (1) of Dec 12, 2026, 6:52 and 6:59 PM MT: "HOLD ALL SEVEN, the list read by the test
// from the source, not typed, so an eighth is caught too").
//
// WHAT A PLAYER SEES: he lets the stick go; for the steps of his roll his way is the roll's, then it goes
// back to the way he rode (addendum 046). A weapon that winds up in silence (no shape of that attack until
// its shot leaves) began its attack before the roll and its shot is born inside it: the shot goes the way he
// has on the tick it is born, the roll's, and is not turned when his way goes back.
//
// WHICH WEAPONS, READ AND NOT TYPED:
//   BY THE SOURCE: every file of src/sim/weapons that holds the gate of a silent wind-up, in the one form it
//   is written in (GATE below: the attack's start, a flag of the slot's own that is false, the wind-up's
//   setting scaled); the weapon is the `id:` of that file's WeaponDef. On d72e1eb38144cf095717995841d91525d8c79a6b
//   that reading gives seven files: longbow.ts l.63, the_wild_hunt.ts l.185, cinder_hatchets.ts l.94,
//   rune_stones.ts l.362, rime_glaive.ts l.81, iron_snares.ts l.164, thunder_bell.ts l.93. An eighth file in
//   that form is held by this test without a word of it moved.
//   BY THE RIDE: every weapon of the check's rows (first rank, evolved) and every fusion with a file that,
//   ridden on the bed, lists no shape from its attack's start until a later tick. That reading finds a
//   weapon that winds up in silence in ANOTHER form of words, or through another file's gate. On that
//   sha it finds two more: blight_curse.ts (l.189: the curse's first tick is the attack's start and
//   `w_curse_windup_s` scaled; an eighth weapon, in other words than GATE) and stormward_snares.ts (through
//   iron_snares.ts, dropOnCooldown). The test prints both lists.
// NOT HELD HERE, said so: a weapon that winds up in silence in another form of words WHILE a shape of it
// stands from its first tick (the ride cannot tell its wind-up from its standing shape); the roll itself
// (the rider's: tests/sim/rider/let-go.test.ts) and the real loop (tests/sim/integration/roll-strike-ride.test.ts,
// l.413 to l.517, for cinder_hatchets.ts alone): here the way of each tick is laid by the test's hand
// (helper.ts, `ridden`), on a bed no rider rides.
//
// THE CLAUSES, each weapon beside its twins, the same bed, the same ticks:
//   the KEPT twin has the ride's way on every tick; the TURNED twin has the roll's way from the tick after
//   the attack's start on, for good; the ROLLED knight has the roll's way from the tick after the attack's
//   start to the tick the first shape is born, and the ride's way again after it.
//   (1) the readings are whole: the source names a weapon with a silent wind-up, each is a weapon of the
//       registry, and each shape is born after its attack's start;
//   (2) rule 6: every shape born on that tick is the turned twin's, whole;
//   (3) rule 6, not of nothing: where the turned twin's shape is another than the kept twin's, the rolled
//       knight's is another than the kept twin's too; and such weapons are among them;
//   (4) rule 7, nothing is turned after its firing: on every later tick until the next attack that shape is
//       the turned twin's, whole, though his way has gone back;
//   (5) rule 6 by its other end: an attack that starts on a tick of the roll and whose shape is born after
//       it flies the kept twin's way.
// A bed here is not about the view: it stands on the view of 1 by name (helper.ts, BED_VIEW, by
// weaponFixture). Every loop has a bound. Every number is read from the data or from the state.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { fusions, settingNumber, settings, weapons as weaponRows } from '../../../src/data/index';
import type { Fixture, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { DEG, LEFT, facingAngle } from '../../../src/sim/weapons/frame';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { ROOT, checkRows, forward, fusionRow, ridden, run, still, weaponFixture } from './helper';
import type { CheckRow } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). The rides are made
// once, by the first test that asks for them. No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

/**
 * THE GATE OF A SILENT WIND-UP, as the files write it: the attack has started, the flag of the slot's own is
 * still false, and the wind-up's time, scaled, has run. Its two words are the flag and the setting.
 */
const GATE = /startAt >= 0 && f\.own\['(\w+)'\] === false && f\.now >= startAt \+ f\.ctx\.ticks\(num\('(\w+)'\) \* scale\)/;
/** The id a file's WeaponDef says. */
const DEF_ID = /^\s*id: '(\w+)'/m;

interface Silent { file: string; line: number; id: string; flag: string; windup: string }
/** The files of src/sim/weapons that hold the gate, read from the source. */
function silentBySource(): Silent[] {
  const folder = join(ROOT, 'src', 'sim', 'weapons');
  const out: Silent[] = [];
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.ts')).sort()) {
    const text = readFileSync(join(folder, file), 'utf8');
    const gate = GATE.exec(text);
    const id = DEF_ID.exec(text);
    if (gate === null) continue;
    out.push({ file, line: text.slice(0, gate.index).split('\n').length, id: id === null ? '' : id[1]!, flag: gate[1]!, windup: gate[2]! });
  }
  return out;
}

/** A span every weapon starts an attack in, and a snare's whole armed life (shape_show.test.ts, `span`). */
const span = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');

interface Carried { id: string; row: CheckRow }
/** The rows a weapon is ridden at: its first rank and its evolved row; a fusion's one row. */
const rowsOf = (id: string): Carried[] => (fusions[id] !== undefined ? [fusionRow(id)] : [checkRows(id)[0]!, checkRows(id).at(-1)!]).map((row) => ({ id, row }));
/** Every weapon of the check's rows and every fusion that has a file (shape_show.test.ts, CARRIED). */
const CARRIED: Carried[] = [...Object.keys(weaponRows), ...Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined)].flatMap(rowsOf);

/** What the ride of one tick left: the slot's shapes as listed after that tick's fire, the count of its attacks, a flag of its own. */
interface Seen { shapes: WeaponShape[]; attacks: number; flag: boolean }
/**
 * A ride of `ticks` ticks, the knight's way laid by hand before each tick's fire (helper.ts, `ridden`). The
 * bed: the still bodies of shape_show.test.ts's `field`, laid by the ride's way, and one more on the knight
 * himself, so that a shot that aims leaves on his way (longbow.ts l.42, rime_glaive.ts l.52,
 * the_wild_hunt.ts l.76: a foe on the knight himself).
 */
function ride(c: Carried, wayAt: (tick: number, kept: Vec) => Vec, ticks: number | undefined, flag: string | undefined): Seen[] {
  const fx = weaponFixture(c.id, c.row.rank, c.row.form);
  const kept = forward(fx);
  const jaw = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[0]! * DEG;
  const ring = planWord('w_snares_ring_L_evolved');
  still(fx, 0, 0);
  still(fx, body * kept.x, 0);
  still(fx, (reach / 2) * kept.x, 0);
  still(fx, 0, body + body);
  still(fx, -planWord('w_snares_line_first_L') * kept.x, 0);
  still(fx, cos(jaw) * ring, sin(jaw) * ring);
  const at = fx.state.build.weapons.indexOf(fx.slot);
  const seen: Seen[] = [];
  const most = ticks ?? span(fx);
  for (let t = 0; t < most; t++) {
    const way = wayAt(t, kept);
    ridden(fx, way.x, way.y);
    run(fx, 1);
    const attacks = fx.slot.own['attackNo'];
    seen.push({
      shapes: structuredClone(fx.state.shapes.filter((s) => s.slot === at)),
      attacks: typeof attacks === 'number' ? attacks : 0,
      flag: flag !== undefined && fx.slot.own[flag] === true,
    });
  }
  return seen;
}

/** The roll's way: the ride's way turned a quarter to his left. */
const rolled = (kept: Vec): Vec => ({ x: -kept.y, y: kept.x });
/** The first tick the count of the attacks rises on, from `from` on; the ride's length when it does not. */
function startOf(seen: Seen[], from: number): number {
  for (let t = from; t < seen.length; t++) if (seen[t]!.attacks > (t === 0 ? 0 : seen[t - 1]!.attacks)) return t;
  return seen.length;
}
/** The shapes first listed on the tick `at`. */
function bornOn(seen: Seen[], at: number): WeaponShape[] {
  const before = new Set(at === 0 ? [] : seen[at - 1]!.shapes.map((s) => s.id));
  return (seen[at]?.shapes ?? []).filter((s) => !before.has(s.id));
}

interface Held {
  label: string; by: string;
  /** The attack's start, the tick its first shape is born on, and the tick the next attack starts on (or the ride's end). */
  start: number; born: number; next: number;
  kept: Seen[]; turned: Seen[]; lift: Seen[]; late: Seen[];
}

/** Every ride of this file, made once. */
let made: { silent: Silent[]; held: Held[]; found: string[] } | undefined;
function rides(): { silent: Silent[]; held: Held[]; found: string[] } {
  if (made !== undefined) return made;
  const silent = silentBySource();
  const held: Held[] = [];
  const found: string[] = [];
  for (const c of CARRIED) {
    const source = silent.find((s) => s.id === c.id);
    const kept = ride(c, (_, way) => way, undefined, source?.flag);
    const start = startOf(kept, 0);
    // BY THE SOURCE: the tick the gate's flag turns true. BY THE RIDE: the first tick a shape is listed.
    const born = source !== undefined ? kept.findIndex((s, t) => t >= start && s.flag) : kept.findIndex((s) => s.shapes.length > 0);
    const byRide = source === undefined && born > start && start < kept.length;
    if (byRide) found.push(c.id);
    if (source === undefined && !byRide) continue;
    const next = startOf(kept, start + 1);
    held.push({
      label: `${c.id} ${c.row.label}`, by: source !== undefined ? `${source.file} l.${source.line}` : 'the ride', start, born, next, kept,
      // The turned twin: the roll's way from the tick after the attack's start on, for good.
      turned: ride(c, (t, way) => (t > start ? rolled(way) : way), next, source?.flag),
      // The rolled knight: the roll's way from the tick after the attack's start to the tick the shape is born, then the ride's again.
      lift: ride(c, (t, way) => (t > start && t <= born ? rolled(way) : way), next, source?.flag),
      // The other end: the attack starts on a tick of the roll, and his way has gone back before the shape is born.
      late: ride(c, (t, way) => (t <= start ? rolled(way) : way), next, source?.flag),
    });
  }
  made = { silent, held, found: [...new Set(found)] };
  return made;
}

/** A shape as it is compared: whole. */
const whole = (shapes: WeaponShape[]) => shapes.map((s) => JSON.stringify(s));

describe('addendum 051, rule 6: a weapon with no tell fires on the tick its first shape is born', () => {
  it('(1) the readings are whole: the source names weapons with a silent wind-up, each a weapon of the registry, ridden, and each first shape is born after its attack\'s start', () => {
    const { silent, held, found } = rides();
    expect(silent.length, 'the files that hold the gate of a silent wind-up').toBeGreaterThan(0);
    for (const s of silent) {
      expect(WEAPONS[s.id], `${s.file} l.${s.line}: its WeaponDef's id is a weapon of the registry`).toBeDefined();
      expect(typeof (settings as Record<string, { value: unknown } | undefined>)[s.windup]?.value, `${s.file} l.${s.line}: the wind-up ${s.windup} is a setting, a number`).toBe('number');
      expect(held.filter((h) => h.by.startsWith(`${s.file} `)).length, `${s.file} l.${s.line}: its rows were ridden`).toBe(rowsOf(s.id).length);
    }
    for (const h of held) {
      expect(h.start, `${h.label}: the attack starts in the ride`).toBeLessThan(h.kept.length);
      expect(h.born, `${h.label}: the first shape is born after the attack's start`).toBeGreaterThan(h.start);
      expect(h.born, `${h.label}: the first shape is born before the next attack`).toBeLessThan(h.next);
      expect(bornOn(h.kept, h.born).length, `${h.label}: a shape is born on tick ${h.born}`).toBeGreaterThan(0);
    }
    console.log(`  rule 6: ${held.length} rows held; by the source ${silent.map((s) => `${s.file} l.${s.line} (${s.id}, ${s.flag}, ${s.windup})`).join(', ')}; by the ride alone ${found.join(', ')}`);
  });

  it('(2) rule 6: every shape born on that tick, inside the roll, is the turned twin\'s, whole', () => {
    for (const h of rides().held) {
      expect(bornOn(h.lift, h.born).length, h.label).toBeGreaterThan(0);
      expect(whole(bornOn(h.lift, h.born)), `${h.label} (${h.by}), born on tick ${h.born}`).toEqual(whole(bornOn(h.turned, h.born)));
    }
  });

  it('(3) rule 6, not of nothing: where the turned twin\'s shape is another than the kept twin\'s, the rolled knight\'s is another than the kept twin\'s too; such weapons are among them', () => {
    const turns: string[] = [];
    for (const h of rides().held) {
      const kept = whole(bornOn(h.kept, h.born));
      const turned = whole(bornOn(h.turned, h.born));
      if (turned.length === kept.length && turned.every((s, i) => s === kept[i])) continue;
      turns.push(h.label);
      expect(whole(bornOn(h.lift, h.born)), `${h.label} (${h.by})`).not.toEqual(kept);
    }
    expect(turns.length, 'the rows whose first shape reads his way').toBeGreaterThan(0);
    console.log(`  rule 6: the first shape reads his way on ${turns.length} of ${rides().held.length} rows: ${turns.join(', ')}`);
  });

  it('(4) rule 7, nothing is turned after its firing: on every later tick until the next attack that shape is the turned twin\'s, whole, though his way has gone back', () => {
    let later = 0;
    for (const h of rides().held) {
      const ids = new Set(bornOn(h.lift, h.born).map((s) => s.id));
      for (let t = h.born + 1; t < h.next; t++) {
        const mine = h.lift[t]!.shapes.filter((s) => ids.has(s.id));
        const his = h.turned[t]!.shapes.filter((s) => ids.has(s.id));
        expect(whole(mine), `${h.label} (${h.by}), tick ${t}`).toEqual(whole(his));
        later += mine.length;
      }
    }
    expect(later, 'a shape that outlived the tick it was born on was among them').toBeGreaterThan(0);
  });

  it('(5) rule 6 by its other end: an attack that starts on a tick of the roll and whose shape is born after it flies the kept twin\'s way', () => {
    for (const h of rides().held) {
      expect(bornOn(h.late, h.born).length, h.label).toBeGreaterThan(0);
      expect(whole(bornOn(h.late, h.born)), `${h.label} (${h.by}), born on tick ${h.born}`).toEqual(whole(bornOn(h.kept, h.born)));
    }
  });
});
