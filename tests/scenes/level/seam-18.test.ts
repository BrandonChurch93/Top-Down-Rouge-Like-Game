// The rows of kit/REQUESTS.md the scene took up in SCENE 18, as a painter of src/world/ meets them:
// R28 (the marks lie soonest on top), R29 (a mark carries the ticks its strike goes live and ends), R30 (the
// player's two words for the marks reach the sink), R46 (a named elite's item says it is a veteran, from the
// level the plan's cards name) and R47 (the window's width in device pixels on the sink). Every expected
// number is read from the state, from the data or from the window's own size; none is typed.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { enemyCards, levels, settingNumber, settingWord } from '../../../src/data/index';
import { CAP_ROW_NAMES, addHazard, parseLevelId, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, SimEvent, State } from '../../../src/sim/contract/index';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FLASHING_WORDS, ITEM_KINDS, LORD_ROLE, MARK_DRAW_ORDER, MARK_OVERLAP_PAINT, STATUS_FROZEN, veteranFromLevel, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** A tell of the field, a circle about a spot, live after `inTicks` ticks. */
function tell(state: State, inTicks: number, x: number, shot = false): Hazard {
  const tick = state.clock.tick;
  const r = settingNumber('rider_body_radius_L');
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: inTicks > 0 ? 'tell' : 'live',
    shape: { kind: 'circle', x, y: state.rider.pos.y, r }, liveAt: tick + inTicks, endAt: tick + inTicks + ticksOf(settingNumber('arrival_grace_s')),
    once: shot, own: shot ? { vx: r, vy: 0 } : {},
  });
}

/** The level of the veteran trim, read a second way: off the heading of the elites' shared rule. */
function levelOfTheSharedRule(): number {
  const found: number[] = [];
  for (const card of enemyCards) for (const label of Object.keys(card.fields)) {
    const m = /^Level (\d+) veteran trim/.exec(label);
    if (m) found.push(Number(m[1]));
  }
  expect(found.length).toBe(1);
  return found[0]!;
}

describe('SCENE 18: what a painter of the marks and of the bodies is handed', () => {
  it('R29: a hazard, a warning and a shot carry the ticks the strike goes live and ends; no other kind does', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    state.hazards = [];
    const span = ticksOf(settingNumber('arrival_grace_s'));
    const made = [tell(state, span, state.rider.pos.x), tell(state, 0, state.rider.pos.x), tell(state, span, state.rider.pos.x, true)];
    model.tick(state, dev.events);
    const list = model.list(state, 0);
    const marks = list.filter((it) => it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'shot');
    for (const h of made) {
      const it = marks.find((m) => m.id === h.id)!;
      expect(it, `hazard ${h.id}`).toBeDefined();
      expect([it.liveAt, it.endAt]).toEqual([h.liveAt, h.endAt]);
      expect(h.endAt).toBeGreaterThan(h.liveAt);
    }
    // Every mark of the list carries the two; nothing else carries either.
    for (const it of marks) expect(typeof it.liveAt === 'number' && typeof it.endAt === 'number', `${it.kind} ${it.id}`).toBe(true);
    const others = list.filter((it) => !marks.includes(it));
    expect(others.length).toBeGreaterThan(0);
    for (const it of others) expect([it.kind, it.liveAt, it.endAt]).toEqual([it.kind, undefined, undefined]);
  });

  it('R28: the marks lie soonest on top, a live one over a tell, and two of one tick keep the state\'s order', () => {
    // The word is the data's (DV18); the rule the scene has for it is the order asserted below.
    expect(MARK_DRAW_ORDER).toBe(settingWord('mark_draw_order'));
    expect(MARK_OVERLAP_PAINT).toBe(settingWord('mark_overlap_paint'));
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    state.hazards = [];
    const span = ticksOf(settingNumber('arrival_grace_s'));
    const x = state.rider.pos.x;
    // In the state's order: soon, late, live now, soon again, between.
    const soon = tell(state, span, x);
    const late = tell(state, span * 3, x);
    const live = tell(state, 0, x);
    const soonToo = tell(state, span, x);
    const between = tell(state, span * 2, x);
    model.tick(state, dev.events);
    const ids = new Set([soon, late, live, soonToo, between].map((h) => h.id));
    const drawn = model.list(state, 0).filter((it) => (it.kind === 'hazard' || it.kind === 'warning') && it.line !== true && ids.has(it.id));
    // The last laid is on top: the list runs from the latest strike to the soonest.
    expect(drawn.map((it) => it.id)).toEqual([late.id, between.id, soon.id, soonToo.id, live.id]);
    const liveAts = drawn.map((it) => it.liveAt!);
    expect(liveAts).toEqual([...liveAts].sort((p, q) => q - p));
    // The state's own order was another: the scene sorted, it did not find them so.
    expect(state.hazards.map((h) => h.id)).toEqual([soon.id, late.id, live.id, soonToo.id, between.id]);
    // And they lie under every body: no body of the list comes before the last mark.
    const list = model.list(state, 0);
    const lastMark = Math.max(...drawn.map((it) => list.indexOf(it)));
    const firstBody = list.findIndex((it) => it.kind === 'enemy' || isKnight(it));
    expect(firstBody).toBeGreaterThan(lastMark);
  });

  it('R30, R47 and R77: the sink carries the player\'s two words for the marks once the app gives them, the window\'s width and height in device pixels, and the run\'s cap row', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name));
      const got: { highlight: boolean | undefined; palette: string | undefined; flashing: string | undefined; widthPx: number | undefined; heightPx: number | undefined; capRow: string | undefined; pixelL: number | undefined }[] = [];
      paint('rider', (_it, s) => { got.push({ highlight: s.highlightAttacks, palette: s.markPalette, flashing: s.flashing, widthPx: s.widthPx, heightPx: s.heightPx, capRow: s.capRow, pixelL: s.pixelL }); });
      const scene = new viewModule.LevelView();
      scene.resize(px.width, px.height);
      scene.tick(dev.state, dev.events);
      scene.draw(dev.state, 1);
      const word = settingWord('danger_mark_palette');
      const flashing = settingWord('flashing');
      scene.setHighlightAttacks(true);
      scene.setMarkPalette(word);
      scene.setFlashing(flashing);
      scene.draw(dev.state, 1);
      scene.setHighlightAttacks(false);
      scene.setMarkPalette(`${word}.other`);
      // Another word of the setting's three (kinds.ts, FLASHING); a word that is none of them throws.
      const other = FLASHING_WORDS.find((w) => w !== flashing)!;
      scene.setFlashing(other);
      scene.draw(dev.state, 1);
      scene.setHighlightAttacks(null);
      scene.setMarkPalette(null);
      scene.setFlashing(null);
      scene.draw(dev.state, 1);
      expect(got.map((g) => [g.highlight, g.palette, g.flashing])).toEqual([[undefined, undefined, undefined], [true, word, flashing], [false, `${word}.other`, FLASHING_WORDS.find((w) => w !== flashing)!], [undefined, undefined, undefined]]);
      expect(() => scene.setMarkPalette('')).toThrow(/danger_mark_palette/);
      expect(() => scene.setFlashing('')).toThrow(/flashing/);
      expect(() => scene.setFlashing(`${flashing}.other`)).toThrow(/flashing/);
      // The width is the canvas's own, on every picture, and a pixel of it is the sink's pixel.
      for (const g of got) {
        expect(g.widthPx).toBe(px.width);
        expect(g.widthPx! * g.pixelL!).toBeLessThanOrEqual(dev.state.view.w * (1 + Number.EPSILON));
        // R77: the height beside it, and the run's cap row in the rules' own word.
        expect(g.heightPx).toBe(px.height);
        expect(g.capRow).toBe(dev.state.meta.capRow.name);
        expect(CAP_ROW_NAMES).toContain(g.capRow);
      }
      // A canvas of another width: the next picture says so.
      scene.resize(px.width + px.height, px.height);
      scene.draw(dev.state, 1);
      expect(got[got.length - 1]!.widthPx).toBe(px.width + px.height);
      // A canvas of another height, and a run of another cap row: the next picture says each (the RED
      // CONTROL of the two lines above: neither is a fixed word or the width again).
      const otherRow = CAP_ROW_NAMES.find((n) => n !== dev.state.meta.capRow.name)!;
      dev.state.meta.capRow = { ...dev.state.meta.capRow, name: otherRow };
      scene.resize(px.width, px.width + px.height);
      scene.draw(dev.state, 1);
      expect([got[got.length - 1]!.widthPx, got[got.length - 1]!.heightPx, got[got.length - 1]!.capRow]).toEqual([px.width, px.width + px.height, otherRow]);
      scene.destroy();
    }
  });

  it('R46: a named elite\'s item says it is a veteran from the level the plan\'s cards name, living, going off and dead; no other body\'s does', () => {
    const from = veteranFromLevel();
    expect(from).toBe(levelOfTheSharedRule());
    expect(from).toBeGreaterThan(1);
    expect(ITEM_KINDS).toContain('enemy');
    // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
    paint('enemy', () => {});
    const run = (level: number): { living: Map<number, number>; named: Enemy; going: number; dead: number; health: number[] } => {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const state = dev.state;
      const land = parseLevelId(state.meta.start.level).land;
      state.meta.start.level = `LA${land}.${level}`;
      const model = new SceneModel();
      model.tick(state, dev.events);
      const named = state.enemies.find((e) => e.form === 'namedElite')!;
      expect(named).toBeDefined();
      const living = new Map<number, number>();
      const list = model.list(state, 0);
      for (const it of list) if (it.kind === 'enemy') living.set(it.id, it.flags & FLAG.veteran);
      const health = list.filter((it) => it.kind === 'health').map((it) => it.flags & FLAG.veteran);
      // He goes off at a boss's warning: the item of his going says it still.
      state.clock.tick++;
      const off: SimEvent = { type: 'eliteWithdrawn', tick: state.clock.tick, id: named.id, body: named.body, hp: named.hp };
      state.enemies = state.enemies.filter((e) => e.id !== named.id);
      model.tick(state, [off]);
      const gone = model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === named.id)!;
      expect(gone.flags & FLAG.leaving).toBe(FLAG.leaving);
      // Another run of the same level, in which he dies: the dead body says it too.
      const dev2 = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const s2 = dev2.state;
      s2.meta.start.level = `LA${land}.${level}`;
      const m2 = new SceneModel();
      m2.tick(s2, dev2.events);
      const n2 = s2.enemies.find((e) => e.form === 'namedElite')!;
      s2.clock.tick++;
      const killed: SimEvent = { type: 'enemyKilled', tick: s2.clock.tick, id: n2.id, body: n2.body, form: n2.form, weapon: s2.meta.start.loadout.starter, credit: true, pos: { ...n2.pos } };
      s2.enemies = s2.enemies.filter((e) => e.id !== n2.id);
      m2.tick(s2, [killed]);
      const dead = m2.list(s2, 0).find((it) => it.kind === 'enemy' && it.id === n2.id && it.deadAt !== undefined)!;
      expect(dead).toBeDefined();
      return { living, named, going: gone.flags & FLAG.veteran, dead: dead.flags & FLAG.veteran, health };
    };
    // The level before: nobody is a veteran.
    const before = run(from - 1);
    expect([...before.living.values()].every((bit) => bit === 0)).toBe(true);
    expect([before.going, before.dead]).toEqual([0, 0]);
    // From the level on, and on the land's last level: the named elite, and he alone.
    const last = Math.max(...levels.find((l) => l.number === parseLevelId(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.level).land)!.levels.map((l) => l.level));
    expect(last).toBeGreaterThan(from);
    for (const level of [from, last]) {
      const at = run(level);
      expect(at.living.get(at.named.id)).toBe(FLAG.veteran);
      expect([...at.living].filter(([id]) => id !== at.named.id).every(([, bit]) => bit === 0)).toBe(true);
      expect(at.living.size).toBeGreaterThan(1);
      expect([at.going, at.dead]).toEqual([FLAG.veteran, FLAG.veteran]);
      // The health mark's item carries no bit of the body's but the untargetable one.
      expect(at.health.every((bit) => bit === 0)).toBe(true);
    }
  });

  it('the ground carries a lord\'s locked ring, on the spot the ring is drawn on, and no other fight\'s nor an unlocked one', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      const fight = state.boss!;
      expect(fight && fight.ring).toBeTruthy();
      const r = settingNumber('boss_arena_radius_L');
      const knight = state.rider.pos;
      const model = new SceneModel();
      const pair = (alpha: number): { ground: DrawItem; arena: DrawItem | undefined } => {
        const list = copy(model.list(state, alpha));
        const ground = list.filter((it) => it.kind === 'ground');
        expect(ground.length).toBe(1);
        // The ring's word is the model's own, used again: a copy of it is kept here.
        const g = ground[0]!;
        return { ground: { ...g, lordRing: g.lordRing ? { ...g.lordRing } : undefined }, arena: list.find((it) => it.kind === 'arena') };
      };
      fight.stage = 'fight';
      fight.ring = { x: knight.x, y: knight.y, r, locked: true };
      // A locked ring of a fight whose role is not told, and of another role: nothing on the ground.
      delete fight.role;
      model.tick(state, dev.events);
      expect(pair(0).ground.lordRing).toBeUndefined();
      fight.role = `${LORD_ROLE}s`;
      expect(pair(0).ground.lordRing).toBeUndefined();
      // A lord's: the ring, on the shown spot, between two ticks as the arena's item is.
      fight.role = LORD_ROLE;
      const spots = [3, 2, 1].map((n) => ({ x: knight.x + r / (n + 1), y: knight.y - r / (n + 2) }));
      for (const spot of spots) {
        state.clock.tick++;
        fight.ringShown = { ...spot };
        model.tick(state, []);
        for (const alpha of [0, 0.25, 0.5, 1]) {
          const { ground, arena } = pair(alpha);
          expect(ground.lordRing).toEqual({ x: arena!.x, y: arena!.y, r });
          expect(arena!.flags & FLAG.set).toBe(FLAG.set);
        }
        expect(pair(1).ground.lordRing).toEqual({ ...spot, r });
      }
      // Half way between the last two shown spots, not on the rules' ring.
      const [before, last] = [spots[spots.length - 2]!, spots[spots.length - 1]!];
      expect(pair(0.5).ground.lordRing!.x).toBeCloseTo((before.x + last.x) / 2, 12);
      expect(pair(0.5).ground.lordRing!.x).not.toBeCloseTo(fight.ring.x, 6);
      // No other item carries it.
      for (const it of model.list(state, 0)) if (it.kind !== 'ground') expect(it.lordRing, it.kind).toBeUndefined();
      // The lord's ring not locked yet (his warning), and the fight dead: none.
      fight.ring.locked = false;
      expect(pair(0).ground.lordRing).toBeUndefined();
      fight.ring.locked = true;
      expect(pair(0).ground.lordRing).toBeDefined();
      fight.stage = 'dead';
      expect(pair(0).ground.lordRing).toBeUndefined();
      // No fight at all.
      state.boss = null;
      expect(pair(0).ground.lordRing).toBeUndefined();
    }
  });

  it('R7, R19: a living body\'s item says what it does now: its own act, and the fight\'s pose for a body of the fight', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const fight = state.boss!;
    const model = new SceneModel();
    model.tick(state, dev.events);
    const itemOf = (id: number): DrawItem => copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined)!;
    const said = (it: DrawItem) => [it.state, it.stateSince, it.until, it.card];
    const boss = state.enemies.find((e) => e.id === fight.enemyId)!;
    const other = state.enemies.find((e) => e.id !== fight.enemyId && e.form !== 'boss')!;
    expect(boss && other).toBeTruthy();
    // Nothing written by the rules: nothing said, on any item of the list.
    for (const e of state.enemies) { delete e.act; }
    delete fight.pose;
    delete fight.enemyIds;
    // (A weapon's shape says its own phase and ticks by the same names: weapon-shapes.test.ts.)
    // (And the ice of a held body says when its hold began and ends: R104, ice-of-a-body.test.ts.)
    for (const it of model.list(state, 0)) if (it.kind !== 'shape' && !(it.kind === 'status' && it.look === STATUS_FROZEN)) expect([it.kind, it.state, it.stateSince, it.until, it.card]).toEqual([it.kind, undefined, undefined, undefined, undefined]);
    // A body's own act: its four words, as the rules write them.
    const tick = state.clock.tick;
    const span = ticksOf(settingNumber('arrival_grace_s'));
    other.act = { state: 'tell', since: tick - span, until: tick + span, card: 'a test card', dir: { x: 1, y: 0 } };
    expect(said(itemOf(other.id))).toEqual([other.act.state, other.act.since, other.act.until, other.act.card]);
    expect(said(itemOf(boss.id))).toEqual([undefined, undefined, undefined, undefined]);
    // The fight's pose is the state of the fight's body, beside the ticks and the card of its own act.
    fight.pose = 'opening';
    expect(said(itemOf(boss.id))).toEqual([fight.pose, undefined, undefined, undefined]);
    boss.act = { state: 'recover', since: tick, until: tick + span * 2, card: 'a test strike', dir: { x: 0, y: 1 } };
    expect(said(itemOf(boss.id))).toEqual([fight.pose, boss.act.since, boss.act.until, boss.act.card]);
    // It is not the state of a body outside the fight; it is of one that shares the fight's bar.
    expect(itemOf(other.id).state).toBe(other.act.state);
    fight.enemyIds = [boss.id, other.id].sort((p, q) => p - q);
    expect(itemOf(other.id).state).toBe(fight.pose);
    // An empty pose is none: the body's own act stands.
    fight.pose = '';
    expect(itemOf(boss.id).state).toBe(boss.act.state);
    expect(itemOf(other.id).state).toBe(other.act.state);
    // The health mark and the rider carry none of it.
    for (const it of model.list(state, 0)) if (it.kind !== 'enemy' && it.kind !== 'shape') expect([it.kind, it.state, it.card]).toEqual([it.kind, undefined, undefined]);
    for (const it of model.list(state, 0)) expect([it.kind, it.card]).toEqual([it.kind, it.kind === 'enemy' ? it.card : undefined]);
  });
});
