// The status marks of a body (kit/REQUESTS.md R62; the lead's ruling of Dec 3, 2026, 9:30 AM MT): the kind
// `status`, "one item a flag right after its body, looks slowed, stunned, gold, each falling back to your
// stand-in until painted". The model lists one item for each fact a living body carries, right after the
// body's own; the table lays each by its painter of src/world/ where one is named for its look, and by the
// scene's stand-in where none is. Every expected value is read from the state, from the data or from the
// item itself; none is typed.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldKind, WorldPainter } from '../../../src/contracts/world';
import { SHOWN_STATUSES } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, FLAG, RING_LOOKS, RING_REVIVE, STATUS_FROZEN, STATUS_LOOKS, STATUS_MARKS, STATUS_UNDER, blankItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { FIRST_LAND } from '../../../src/scenes/level/lands';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR } from '../../../src/scenes/level/standin-style';
import { BROKEN_RING_SHAPES, DRAW_TABLE, casesOf, layItem, standInCases, standInIdsLeft, standInsWhy } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The stand-in the status marks are laid with, read from the row itself. */
const STAND_IN = DRAW_TABLE.status.standIns[0]!;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;

const lines: [WorldKind, string, string][] = [];
function paint(kind: WorldKind, look: string, form: string, painter: WorldPainter): void {
  register(kind, look, form, painter);
  lines.push([kind, look, form]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** The looks a body of the state carries now, in the order of the list of marks, read from the rules' own fields. */
function carried(state: State, e: Enemy): string[] {
  // The ice of a Freeze stands in the stun mark's place (kinds.ts, STATUS_FROZEN): the rules' own word of what he shows.
  const frozen = e.shown !== undefined && e.shown.includes(STATUS_FROZEN);
  const facts: Record<string, boolean> = { slowed: e.slowMult < 1, stunned: e.stunUntil > state.clock.tick && !frozen, gold: e.carriesGold, [STATUS_FROZEN]: frozen };
  return STATUS_LOOKS.filter((look) => facts[look]);
}

function shown(window: string): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(window));
  const model = new SceneModel();
  model.tick(dev.state, [...dev.events, ...dev.late]);
  return { state: dev.state, model };
}

/**
 * The status items about each body's item, with no item of another kind between: `under`, his own that lie
 * right BEFORE him (a mark on the ground under him: the lead's order of Dec 5, 2026, 9:03 AM MT, (1)), and
 * `marks`, those and the ones that follow him, in the list's order.
 */
function after(list: readonly DrawItem[]): { body: DrawItem; under: DrawItem[]; marks: DrawItem[] }[] {
  const out: { body: DrawItem; under: DrawItem[]; marks: DrawItem[] }[] = [];
  for (let i = 0; i < list.length; i++) {
    const body = list[i]!;
    if (body.kind !== 'enemy') continue;
    const under: DrawItem[] = [];
    for (let j = i - 1; j >= 0 && list[j]!.kind === 'status' && list[j]!.id === body.id; j--) under.unshift(list[j]!);
    const marks: DrawItem[] = [...under];
    for (let j = i + 1; j < list.length && list[j]!.kind === 'status' && list[j]!.id === body.id; j++) marks.push(list[j]!);
    out.push({ body, under, marks });
  }
  return out;
}

function mark(look: string, over: Partial<DrawItem> = {}): DrawItem {
  return { ...blankItem(), kind: 'status', look, size: 1, ...over };
}

describe('the status marks of a body, items of their own (R62)', () => {
  it('retains the Plunderer’s bonus coin and other statuses without painting a second gold marker', () => {
    const { state, model } = shown(PHASE_1_WINDOWS[0]);
    const e = state.enemies.find(o => o.form === 'regular')!;
    e.carriesGold = true;
    e.slowMult = .5;
    for (const name of ['enemy_la1_camp_looter', 'enemy_la2_relic_stag', 'enemy_la3_sunken_peddler',
      'enemy_la7_gilded_hob', 'enemy_la2_dire_wolf']) {
      e.body = name;
      const { body, marks } = after(copy(model.list(state, 0))).find(g => g.body.id === e.id)!;
      expect(body.flags & FLAG.carriesGold).toBe(FLAG.carriesGold);
      expect(marks.some(m => m.look === 'slowed')).toBe(true);
      expect(marks.some(m => m.look === 'gold')).toBe(name === 'enemy_la2_dire_wolf');
    }
  });

  it('names one look for each fact, each a bit of the body\'s flags, and asks the table for exactly those', () => {
    // The three that stand for a bit, then the ice of a Freeze, which is a word of the rules' list of what a body shows (R78).
    expect(STATUS_LOOKS).toEqual([...STATUS_MARKS.map((m) => m.look), STATUS_FROZEN]);
    expect(SHOWN_STATUSES).toContain(STATUS_FROZEN);
    expect(STATUS_MARKS.map((m) => m.flag)).toEqual([FLAG.slowed, FLAG.stunned, FLAG.carriesGold]);
    expect(new Set(STATUS_LOOKS).size).toBe(STATUS_LOOKS.length);
    for (const land of [undefined, FIRST_LAND]) expect(casesOf('status', land)).toEqual(STATUS_LOOKS.map((look) => [look, '']));
  });

  it('lists one item for each fact a living body carries, right after the body, with the body\'s id, place, radius, facing and flags, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = shown(name);
      const seen = new Map<string, number>(STATUS_LOOKS.map((look) => [look, 0]));
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const groups = after(list);
        // No status item anywhere but right before or right after its body: all of the list's are in the groups.
        expect(groups.reduce((n, g) => n + g.marks.length, 0)).toBe(list.filter((it) => it.kind === 'status').length);
        for (const { body, under, marks } of groups) {
          const e = state.enemies.find((o) => o.id === body.id);
          expect(e, `body ${body.id}`).toBeDefined();
          expect(marks.map((m) => m.look), `body ${body.id} in ${name}`).toEqual(carried(state, e!));
          // THE SLOWED MARK LIES UNDER ITS BODY (the lead's order of Dec 5, 2026, 9:03 AM MT, (1): "the slowed
          // item listed UNDER its body, as a mark on the ground"): right before him, and no other mark there.
          expect(under.map((m) => m.look), `under the body ${body.id} in ${name}`).toEqual(carried(state, e!).filter((look) => STATUS_UNDER.includes(look)));
          for (const m of marks) {
            // Each mark says the body's form (the lead's ruling of Dec 5, 2026, 7:43 AM MT: "the status item says the
            // bodys form word"), but for the ice, whose painter is listed for no form alone (status-form.test.ts).
            expect(m).toMatchObject({ id: body.id, x: body.x, y: body.y, size: e!.radius, facing: body.facing, flags: body.flags, form: m.look === STATUS_FROZEN ? '' : e!.form, t: 0 });
            const of = STATUS_MARKS.find((s) => s.look === m.look);
            if (of) expect(m.flags & of.flag).not.toBe(0);
            // The ice: a stunned body by the rules (a Freeze writes stunUntil), and no stun mark beside it.
            else expect([m.look, m.flags & FLAG.stunned, marks.some((o) => o.look === 'stunned')]).toEqual([STATUS_FROZEN, FLAG.stunned, false]);
            seen.set(m.look, seen.get(m.look)! + 1);
          }
        }
      }
      // The demo state holds each fact: none of them is proven on nothing.
      for (const look of STATUS_LOOKS) expect(seen.get(look), `${look} in ${name}`).toBeGreaterThan(0);
      // And the one that lies under is the slowed ring alone.
      expect([...STATUS_UNDER]).toEqual(['slowed']);
    }
  });

  it('gives a body with none of the facts no status item, and every fact at once all in the list\'s order: the three of the flags (RED CONTROL), and with the rules\' word frozen the ice in the stun mark\'s place, last', () => {
    const { state, model } = shown(PHASE_1_WINDOWS[0]);
    const plain = state.enemies.find((e) => carried(state, e).length === 0)!;
    const full = state.enemies.find((e) => carried(state, e).length > 0)!;
    expect(plain).toBeDefined();
    const slow = state.enemies.find((e) => e.slowMult < 1)!.slowMult;
    full.slowMult = slow;
    full.stunUntil = state.clock.tick + 1;
    full.carriesGold = true;
    const groups = after(copy(model.list(state, 0)));
    expect(groups.find((g) => g.body.id === plain.id)!.marks).toEqual([]);
    delete full.shown;
    const marksOf = (): string[] => after(copy(model.list(state, 0))).find((g) => g.body.id === full.id)!.marks.map((m) => m.look);
    expect(groups.find((g) => g.body.id === full.id)!.marks.map((m) => m.look)).toEqual(STATUS_MARKS.map((m) => m.look));
    // Another word of the rules' list is no ice: the three stand as they were.
    full.shown = SHOWN_STATUSES.filter((s) => s !== STATUS_FROZEN);
    expect(marksOf()).toEqual(STATUS_MARKS.map((m) => m.look));
    // Frozen: the ice stands in the stun mark's place, after the others; the body's own item keeps the stun's bit.
    full.shown = [...SHOWN_STATUSES];
    expect(marksOf()).toEqual(STATUS_LOOKS.filter((look) => look !== 'stunned'));
    expect(copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === full.id)!.flags & FLAG.stunned).toBe(FLAG.stunned);
    delete full.shown;
    // A stun that is over by this tick is none.
    full.stunUntil = state.clock.tick;
    expect(after(copy(model.list(state, 0))).find((g) => g.body.id === full.id)!.marks.map((m) => m.look)).toEqual(STATUS_MARKS.map((m) => m.look).filter((look) => look !== 'stunned'));
  });

  it('lists none for an elite going off at a boss\'s warning, whatever he carried', () => {
    const { state, model } = shown(PHASE_1_WINDOWS[0]);
    const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
    e.carriesGold = true;
    e.stunUntil = state.clock.tick + state.clock.tick;
    expect(after(copy(model.list(state, 0))).find((g) => g.body.id === e.id)!.marks.length).toBeGreaterThan(0);
    state.enemies = state.enemies.filter((o) => o.id !== e.id);
    const gone: SimEvent = { type: 'eliteWithdrawn', tick: state.clock.tick, id: e.id, body: e.body, hp: e.hp };
    model.tick(state, [gone]);
    const list = copy(model.list(state, 0));
    const going = after(list).find((g) => g.body.id === e.id)!;
    expect(going.body.flags & FLAG.leaving).not.toBe(0);
    expect(going.marks).toEqual([]);
    expect(list.some((it) => it.kind === 'status' && it.id === e.id)).toBe(false);
  });

  it('lays each look by the scene\'s stand-in until a painter is named for it: one part a mark, about the body\'s place, faint on a body nothing can aim at', () => {
    // A place and a radius to lay a mark at: no number of the game.
    const at = { x: 3, y: -2, size: 2 };
    const one = (look: string, flags = 0): ReturnType<typeof recorder>['parts'][number] => {
      const rec = recorder();
      expect(layItem(mark(look, { ...at, flags }), rec.sink), look).toBe(false);
      expect(rec.parts.length, look).toBe(1);
      expect(rec.pictures).toEqual([]);
      return rec.parts[0]!;
    };
    const slowed = one('slowed');
    const stunned = one('stunned');
    const gold = one('gold');
    const ice = one(STATUS_FROZEN);
    // The ice: one pale block on the body's place, wider than the body, through which the body is seen.
    expect(ice).toMatchObject({ x: at.x, y: at.y, colour: COLOUR.ice, shape: 'box' });
    expect(ice.sx).toBeGreaterThan(at.size * 2);
    expect(ice.sy).toBeGreaterThan(at.size * 2);
    expect(ice.alpha).toBeLessThan(1);
    // The slowed ring lies about the body, wider than it; the stun mark over its top; the gold dot within it.
    expect(slowed).toMatchObject({ x: at.x, y: at.y, colour: COLOUR.slow });
    expect(slowed.sx).toBeGreaterThan(at.size);
    // A harmless cue (LEAD-RULINGS.md l.377, LR290 (2); the manager's BUILD-31, 8 (d)): the slow's ring is
    // separated segments, no closed line. RED CONTROL: the closed thin line it was laid with is none of them.
    expect(BROKEN_RING_SHAPES).toContain(slowed.shape);
    expect(BROKEN_RING_SHAPES).not.toContain('edgeThin');
    expect(BROKEN_RING_SHAPES).not.toContain('edge');
    // The scene's other harmless cues that are ring-shaped, the stand-ins of the row `ring` (a pickup taken,
    // a heal, a level, a chest, a rise): the same rule, one part each (the lead's yes of Dec 3, 2026, 12:58 PM MT).
    for (const look of RING_LOOKS) {
      const rec = recorder();
      expect(layItem({ ...blankItem(), kind: 'ring', look, size: at.size, t: 0.5 }, rec.sink), look).toBe(false);
      // A revive's dashes are floor paint: its floor item lays them, the item over the knight lays nothing (revive-floor.test.ts).
      expect(rec.parts.map((part) => BROKEN_RING_SHAPES.includes(part.shape as (typeof BROKEN_RING_SHAPES)[number])), look).toEqual(look === RING_REVIVE ? [] : [true]);
    }
    expect(stunned).toMatchObject({ x: at.x, colour: COLOUR.stun });
    expect(stunned.y).toBeLessThan(at.y - at.size);
    expect(gold).toMatchObject({ x: at.x, colour: COLOUR.goldCarrier });
    expect(Math.abs(gold.y - at.y) + gold.sy).toBeLessThan(at.size);
    for (const look of STATUS_LOOKS) {
      if (look !== STATUS_FROZEN) expect(one(look).alpha).toBe(1);
      expect(one(look, FLAG.untargetable).alpha).toBeLessThan(one(look).alpha);
    }
    // A look the scene does not know is a loud error, not a blank.
    expect(() => layItem(mark('burning'), recorder().sink)).toThrow(/burning/);
  });

  it('gives a look to its painter and keeps the stand-in for the others: the painter reads the body\'s id, place, radius and flags', () => {
    for (const taken of STATUS_LOOKS) {
      const got: WorldItem[] = [];
      paint('status', taken, ANY, (it) => { got.push({ ...it }); });
      const it = mark(taken, { id: STATUS_LOOKS.indexOf(taken) + 1, x: 1, y: 2, size: 3, facing: -1, flags: FLAG.slowed | FLAG.stunned | FLAG.carriesGold });
      const rec = recorder();
      const told: boolean[] = [];
      expect(layItem(it, rec.sink, (on) => told.push(on))).toBe(true);
      expect(told).toEqual([true, false]);
      expect(rec.parts).toEqual([]);
      expect(got).toHaveLength(1);
      expect(got[0]).toMatchObject({ kind: 'status', look: taken, form: '', id: it.id, x: it.x, y: it.y, size: it.size, facing: it.facing, flags: it.flags });
      for (const other of STATUS_LOOKS) {
        if (other === taken) continue;
        const o = recorder();
        expect(layItem(mark(other), o.sink), other).toBe(false);
        expect(o.parts.length, other).toBe(1);
      }
      for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    }
  });

  it('lays a painted body\'s marks by the stand-in, and a stand-in body\'s marks by their painter: neither waits for the other', () => {
    const { state, model } = shown(PHASE_1_WINDOWS[0]);
    const list = copy(model.list(state, 0));
    const group = after(list).find((g) => g.marks.length > 0)!;
    const laid = (): { body: boolean; marks: boolean[] } => ({
      body: layItem(group.body, recorder().sink),
      marks: group.marks.map((m) => layItem(m, recorder().sink)),
    });
    expect(laid()).toEqual({ body: false, marks: group.marks.map(() => false) });
    paint('enemy', group.body.look, ANY, () => {});
    expect(laid()).toEqual({ body: true, marks: group.marks.map(() => false) });
    for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    for (const m of group.marks) paint('status', m.look, m.form, () => {});
    expect(laid()).toEqual({ body: false, marks: group.marks.map(() => true) });
  });

  it('keeps the stand-in on the list until the land\'s bodies and all three looks are painted, and names what is open', () => {
    for (const land of [undefined, FIRST_LAND]) {
      const cases = standInCases(land).get(STAND_IN)!;
      expect(cases.filter(([kind]) => kind === 'status')).toEqual(STATUS_LOOKS.map((look) => ['status', look, '']));
      expect(cases.filter(([kind]) => kind === 'enemy')).toEqual(casesOf('enemy', land).map(([look, form]) => ['enemy', look, form]));
      expect(cases.every(([kind]) => kind === 'status' || kind === 'enemy')).toBe(true);
      // The bodies alone: the three looks keep it.
      paint('enemy', ANY, ANY, () => {});
      expect(standInIdsLeft(land)).toContain(STAND_IN);
      expect(standInsWhy(land).get(STAND_IN)).toEqual(STATUS_LOOKS.map((look) => `status ${look}/`));
      // Look by look: it leaves with the last, and comes back with any one of them.
      for (const look of STATUS_LOOKS) {
        expect(standInIdsLeft(land), look).toContain(STAND_IN);
        paint('status', look, '', () => {});
      }
      expect(standInIdsLeft(land)).not.toContain(STAND_IN);
      for (const look of STATUS_LOOKS) {
        unregister('status', look, '');
        expect(standInsWhy(land).get(STAND_IN), look).toEqual([`status ${look}/`]);
        register('status', look, '', () => {});
      }
      // The three looks alone: the bodies keep it.
      unregister('enemy', ANY, ANY);
      expect(standInIdsLeft(land)).toContain(STAND_IN);
      expect(standInsWhy(land).get(STAND_IN)!.every((why) => why.startsWith('enemy '))).toBe(true);
      for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    }
  });
});
