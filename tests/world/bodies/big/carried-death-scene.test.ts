// A WARCHIEF KILLED WITH THE STANDARD IN HIS HANDS, ON THE SCENE'S OWN ITEMS (the row O1729 of work/OWED.md;
// src/world/bodies/big/standard.ts, standardInHand; ./carried.ts, layCarried).
// WHY THIS FILE: tests/world/bodies/big/carried.test.ts holds the cure on dead items a test made by hand, as the
// scene's code reads (src/scenes/level/model.ts, layDead). The fault it cures was found by reading, and the two
// tests of before it were green on a hand-made item no scene lays. Here NO ITEM IS MADE BY HAND: the demo
// scene's boss is made a Warchief in the tell of his Rallying Roar, his standard a part of the rules' own making
// that says 'held' at his place (src/sim/boss/warlord.ts: "held up through the Roar and the Muster Line"), and
// both are killed through the scene's own model as the fight's frame kills them (the part's record with no
// credit, the boss's with it, the kill told of the boss alone: tests/scenes/level/part-stand.test.ts, the
// scene's own). What the model lists, tick by tick, is painted by the game's own two lines (./index.ts, LINES)
// in the order the model lists it, on one sink a picture.
// HELD: alive in the tell there is one standard a picture, his; from the tick he dies to the end of his fall
// there is one standard in every picture, the part's, and never two; through the hitstop it stands upright and
// the same on every tick; his dead item says no state, the part's 'held'; and the dead part is listed before
// him, as it left before him, so its standard is laid behind his body (the sheet of dev/carried-death.mjs
// lays the two in that order).
// Every tick is read from the state and from the bodies' own clips. No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { ZOOM_NONE, addEnemy, noteDeparture } from '../../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../../src/sim/contract/index';
import { demoScene } from '../../../../src/scenes/level/dev/demo-state';
import { bodyLook } from '../../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../../src/scenes/level/kinds';
import { SceneModel } from '../../../../src/scenes/level/model';
import { register, unregister } from '../../../../src/world/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { attackOf } from '../../../../src/world/bodies/big/big';
import { FIST } from '../../../../src/world/bodies/big/carried';
import { LINES } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { STANDARD_PART, standardBody, standardKeyAt } from '../../../../src/world/bodies/big/standard';
import { WARCHIEF_PART, warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../../scenes/level/run';

/** The limit of a test of this file, in milliseconds: it builds the demo scene and reads no pack (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const SCENE_MS = 60_000;
const P = WARCHIEF_PART, S = STANDARD_PART;
const body = warchiefBody(), standard = standardBody(S);
const keys = partKeys(P), partForm = partKeys(S).form;
const roar = attackOf(body.clips, 'roar')!;
/** The part's radius as a share of its boss's: the test's own, a part that stands inside his body circle. */
const PART_OF_RADIUS = 0.5;
/** The words of the rules' act and of the part's stand that this file hands the state (src/sim/contract/types.ts, EnemyAct.state; PART_STANDS). */
const TELL = 'tell', HELD = 'held';

/** A book that answers every frame but a stored shape of a hit with one box: the painters ask it whether a key is held and how large it is, and no size is tested here. */
const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 } : name.includes('/flash-') ? null : { wL: 2, hL: 4, ax: 0.5, ay: 1 });

type Call = { frame: string; numbers: number[] };
const lineOf = (form: string) => LINES.find((l) => l.look === keys.look && l.form === form)!;

interface Bed { state: State; boss: Enemy; part: Enemy; model: SceneModel }
/** The demo scene's boss made a Warchief in the tell of his Roar, alone with his standard held at his place. */
function bed(window: string): Bed {
  const state = demoScene(aspectOf(window), undefined, ZOOM_NONE).state;
  const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
  boss.body = keys.look;
  expect(bodyLook(boss.body).id, 'the scene knows the Warchief by his look').toBe(keys.look);
  boss.pos = { x: state.view.x, y: state.view.y - state.view.h / 4 };
  boss.prev = { ...boss.pos };
  const since = state.clock.tick;
  boss.act = { state: TELL, since, until: since + roar.tell.ticks, card: roar.names[2]!, dir: { x: 0, y: 0 } };
  state.boss!.pose = TELL;
  const r = boss.radius * PART_OF_RADIUS;
  const part = addEnemy(state, {
    body: boss.body, role: boss.role, hpClass: '', form: partForm as Enemy['form'], owner: 'boss',
    pos: { ...boss.pos }, prev: { ...boss.pos }, vel: { x: 0, y: 0 }, radius: r, hurtRadius: r, hp: boss.maxHp, maxHp: boss.maxHp,
    spawnTick: since, onScreenTick: since, targetable: false, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: { part: 'a test' },
    stand: { how: HELD, since },
  });
  state.enemies = [boss, part];
  state.field.solids = [];
  state.departed = [];
  return { state, boss, part, model: new SceneModel() };
}

/** The game's own painters answer for the two (a dead body is listed only where a painter answers for it: model.ts, the dead). */
const registered: [look: string, form: string][] = [];
function paintBoth(): { him: (item: WorldItem, sink: WorldSink) => void; part: (item: WorldItem, sink: WorldSink) => void } {
  const him = lineOf(keys.form).painter(book), part = lineOf(partForm).painter(book);
  register('enemy', keys.look, keys.form, him);
  register('enemy', keys.look, partForm, part);
  registered.push([keys.look, keys.form], [keys.look, partForm]);
  return { him, part };
}
afterEach(() => { for (const [look, form] of registered.splice(0)) unregister('enemy', look, form); });

/** The picture of the model's list at the state's tick: the two bodies' items in the order listed, each painted by its own line on one sink; what each laid of the standard's keys (no edge, no shadow). */
function picture(b: Bed, painters: ReturnType<typeof paintBoth>): { items: DrawItem[]; byPart: Call[]; byHim: Call[]; hisKey: string | undefined } {
  const calls: Call[] = [];
  const sink = { now: b.state.clock.tick, picture: (frame: string, ...numbers: number[]) => { calls.push({ frame, numbers }); } } as unknown as WorldSink;
  const items = copy(b.model.list(b.state, 0)).filter((it) => it.kind === 'enemy' && (it.id === b.boss.id || it.id === b.part.id));
  const ofStandard = (from: number): Call[] => calls.slice(from).filter((c) => c.frame.startsWith(`${S}/`) && !c.frame.includes('/edge-'));
  let byPart: Call[] = [], byHim: Call[] = [], hisKey: string | undefined;
  for (const it of items) {
    const from = calls.length;
    if (it.id === b.part.id) { painters.part(it as WorldItem, sink); byPart = ofStandard(from); }
    else {
      painters.him(it as WorldItem, sink);
      byHim = ofStandard(from);
      hisKey = calls.slice(from).find((c) => c.frame.startsWith(`${P}/`) && !c.frame.includes('/edge-'))?.frame.slice(P.length + 1);
    }
  }
  return { items, byPart, byHim, hisKey };
}

describe('a Warchief killed in his Roar with the standard in his hands: the scene\'s own items, painted by the game\'s own lines', () => {
  it.each(PHASE_1_WINDOWS.flatMap((w) => [[w, true], [w, false]] as const))('%s window, the killing hit told on that tick: %s; one standard in every picture, alive and dead, and never two', (window, hit) => {
    const b = bed(window), painters = paintBoth();
    // alive in the tell: the scene lists the held part right before him, the part lays nothing and he lays it
    b.state.clock.tick++;
    b.model.tick(b.state, []);
    const alive = picture(b, painters);
    expect(alive.items.map((it) => it.id), 'alive: the part before him').toEqual([b.part.id, b.boss.id]);
    expect(alive.items[1]!.state, 'his living item says the tell').toBe(TELL);
    expect(alive.items[0]!.stand?.how, 'the living part says it is held').toBe(HELD);
    expect(alive.hisKey! in FIST, `alive: ${alive.hisKey}`).toBe(true);
    expect(alive.byPart).toHaveLength(0);
    expect(alive.byHim).toHaveLength(1);

    // the kill, as the fight's frame writes it: the part's record with no credit, the boss's with it, the kill told of the boss alone
    b.state.clock.tick++;
    const died = b.state.clock.tick;
    noteDeparture(b.state, b.part, false, null);
    noteDeparture(b.state, b.boss, true, null);
    b.state.enemies = [];
    const weapon = b.state.meta.start.loadout.starter;
    const events: SimEvent[] = [{ type: 'enemyKilled', tick: died, id: b.boss.id, body: b.boss.body, form: b.boss.form, weapon, credit: true, pos: { ...b.boss.pos } }];
    if (hit) events.unshift({ type: 'enemyHit', tick: died, id: b.boss.id, weapon, amount: b.boss.hp, crit: false, pos: { ...b.boss.pos } });
    b.model.tick(b.state, events);

    const stop = standard.death.hitstop, fall = standard.death.fall;
    expect(stop).toBeGreaterThan(0);
    let stood: Call[] | undefined, withOne = 0;
    for (let t = 0; t < stop + fall; t++) {
      if (t > 0) { b.state.clock.tick++; b.model.tick(b.state, []); }
      if (t === 1) b.state.departed = [];
      const got = picture(b, painters), where = `tick ${t} of his death`;
      // the dead are listed in the order they left: the part before him (src/sim/boss/index.ts: clearMade, then his own record), so the standard lies BEHIND his body
      expect(got.items.map((it) => it.id), `${where}: both dead bodies are listed, the part before him`).toEqual([b.part.id, b.boss.id]);
      const his = got.items.find((it) => it.id === b.boss.id)!, its = got.items.find((it) => it.id === b.part.id)!;
      expect([his.deadAt, its.deadAt], where).toEqual([died, died]);
      // what the scene lays on the two: no state on him, the part's last word
      expect(his.state, `${where}: his dead item says no state`).toBeUndefined();
      expect(its.stand?.how, `${where}: the dead part says the word it bore last`).toBe(HELD);
      expect(got.byHim, `${where}: the dead hold nothing`).toHaveLength(0);
      if (got.hisKey !== undefined) expect(got.hisKey in FIST, `${where}: ${got.hisKey}`).toBe(false);
      expect(got.byPart.length, `${where}: never two`).toBeLessThanOrEqual(1);
      if (t < stop) {
        // the freeze: the one standard, upright, in the key of the tick he died, the same on every tick
        expect(got.byPart.map((c) => c.frame), where).toEqual([`${S}/${standardKeyAt(standard, died)!}`]);
        expect(got.byPart[0]!.numbers[4], `${where}: upright`).toBe(0);
        stood ??= got.byPart;
        expect(got.byPart, where).toEqual(stood);
      } else if (standard.strengthAt(t - stop) > 0) {
        expect(got.byPart, `${where}: it falls with him, and is there`).toHaveLength(1);
      }
      withOne += got.byPart.length;
    }
    // red control of the count: it was drawn through the freeze and on into the fall
    expect(withOne).toBeGreaterThan(stop);
  }, SCENE_MS);
});
