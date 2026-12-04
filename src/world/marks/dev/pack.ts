// The marks' dev page of a pack under ice (BUILD-56 point 2; the lead's mail of Dec 4, 2026, 11:07 AM MT):
// two packs of twelve Gargoyle Hounds beside the rider, a ring through the one and a lane through the other,
// drawn through the scene on the one render path of the build with the world's own painters (the door of
// src/world/index.ts, as the app calls it), on the floor of any land. The stills of dev/pack-still.mjs ask
// it for the same moment with and without the marks, with and without the bodies, free and held: what the
// sheet says of a mark it reads from those stills, never from this state.
// Asked `lay: 'dense'`, it lays one pack in their place: the densest the rules leave, as many Boar Raiders as
// the window's cap, over the land's smallest mark (the manager's BUILD-57, 7 (a); dev/pack-places.ts).
//
// The bodies are la1's (the only land with a pack), so the page enters la1 whatever floor is asked: the
// floor is the state's own land's (the scene's stand-in by code for the lands that have no pack yet).
// It reads no clock.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { levels, settingNumber } from '../../../data/index';
import { addEnemy, addHazard, makeFixture, parseLevelId, viewOf } from '../../../sim/contract/index';
import type { DamageClass, Enemy, Shape, State } from '../../../sim/contract/index';
import { createLevelScene } from '../../../scenes/level/index';
import { landCodeOf } from '../../../scenes/level/lands';
import { install } from '../../index';
import { PACK, denseCone, densePlaces, packLane, packPlaces, packRing } from './pack-places';
import type { CapName } from './pack-places';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let shown: State | null = null;

// The world's door, as the app calls it: the shared pack and la1's (the pack's bodies are la1's).
const door = install('/assets/');
const shared = await door.ready;
const land = await door.enter('LA1');

/**
 * The pack's body: the Gargoyle Hound, a plain one (work/PHASE-1-MAP.md, 1.3: a Pack Flanker of the Light
 * class), laid as the scene's own dev state lays a body. Its sizes and its health are the data's, by name.
 * (The scene's dev folder is reached by no file outside it: tests/scenes/level/standins.test.ts.)
 */
function placeHound(state: State, x: number, y: number): Enemy {
  const hp = settingNumber('hp_light');
  return addEnemy(state, {
    body: 'enemy_la1_gargoyle_hound', role: 'Pack Flanker', hpClass: 'Light', form: 'regular', owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_light_body_radius_L'), hurtRadius: settingNumber('enemy_light_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/**
 * The densest pack's body: the Boar Raider, a plain one (work/PHASE-1-MAP.md, 1.3: a Swarmer of the Fodder
 * class), laid the same way.
 */
function placeBoar(state: State, x: number, y: number): Enemy {
  const hp = settingNumber('hp_fodder');
  return addEnemy(state, {
    body: 'enemy_la1_boar_raider', role: 'Swarmer', hpClass: 'Fodder', form: 'regular', owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_fodder_body_radius_L'), hurtRadius: settingNumber('enemy_fodder_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

export interface Asked {
  /** The land whose floor is shown, by its code. */
  land: string;
  /** The bodies: none, free, or held under the Freeze's ice. */
  pack: 'none' | 'free' | 'held';
  /** The marks: none, in their tell (half run) or in their strike. */
  marks: 'none' | 'tell' | 'live';
  /**
   * What is laid: the two packs of twelve with a ring and a lane (the default), or the densest pack the
   * cap allows over the land's smallest mark (BUILD-57, 7 (a); pack-places.ts), with the cap's name.
   */
  lay?: 'pair' | 'dense';
  cap?: CapName;
}

function load(asked: Asked): { land: string; enemies: number; hazards: number; pxPerL: number; packs: { x: number; y: number }[] } {
  if (!levels.some((l) => l.code === asked.land)) throw new Error(`There is no land "${asked.land}": the lands are ${levels.map((l) => l.code).join(', ')}`);
  const { state } = makeFixture({ start: { view: viewOf(width / height) } });
  const start = state.meta.start;
  start.level = start.level.replace(landCodeOf(parseLevelId(start.level).land), asked.land) as typeof start.level;
  // The moment of the still: one second of the rules in; the marks' tells began at tick 0 and are half run.
  const tick = settingNumber('sim_step_hz');
  const v = state.view;
  const far = Math.max(v.w, v.h) * PACK.aside;
  const at = v.w >= v.h ? [{ x: -far, y: 0 }, { x: far, y: 0 }] : [{ x: 0, y: -far }, { x: 0, y: far }];
  const lay = (shape: Shape, cls: DamageClass, attack: string): void => {
    if (asked.marks === 'none') return;
    const live = asked.marks === 'live';
    addHazard(state, { ownerId: -1, owner: 'enemies', attack, class: cls, phase: live ? 'live' : 'tell', shape, liveAt: live ? 0 : tick * 2, endAt: tick * 4, once: false, own: {} });
  };
  // A frozen body, as the weapons' Freeze leaves one: stunned to the same tick, and shown as frozen.
  const hold = (e: Enemy): void => {
    if (asked.pack === 'held') { e.stunUntil = tick * 2; e.shown = ['frozen']; }
  };
  const dense = asked.lay === 'dense';
  if (dense) {
    // The smallest mark of the land under the densest pack the cap allows: one pack, where the ring's stands.
    const c = at[0]!;
    // The Raking Pair's cut is a Graze (ENEMIES-behaviours.md l.95: "Graze once").
    lay({ kind: 'sector', ...denseCone(c.x, c.y) }, 'Graze', 'dense cone');
    if (asked.pack !== 'none') {
      if (!asked.cap) throw new Error('The densest pack is asked with the name of its cap (cap_phone, cap_ipad or cap_computer)');
      for (const p of densePlaces(c.x, c.y, settingNumber(asked.cap))) hold(placeBoar(state, p.x, p.y));
    }
  } else {
    lay({ kind: 'ring', ...packRing(at[0]!.x, at[0]!.y) }, 'Heavy', 'pack ring');
    lay({ kind: 'capsule', ...packLane(at[1]!.x, at[1]!.y) }, 'Hit', 'pack lane');
    if (asked.pack !== 'none') {
      for (const c of at) {
        for (const p of packPlaces(c.x, c.y)) hold(placeHound(state, p.x, p.y));
      }
    }
  }
  scene.reset();
  state.clock.tick = 0;
  scene.tick(state, []);
  state.clock.tick = tick;
  state.clock.wave = tick;
  state.run.gateTick = tick;
  scene.tick(state, []);
  shown = state;
  const px = Math.max(width / v.w, height / v.h);
  return {
    land: asked.land, enemies: state.enemies.length, hazards: state.hazards.length, pxPerL: px,
    packs: (dense ? at.slice(0, 1) : at).map((c) => ({ x: width / 2 + (c.x - v.x) * px, y: height / 2 + (c.y - v.y) * px })),
  };
}

const packDev = {
  width, height, shared, land,
  faults: (): readonly string[] => door.faults(),
  lands: (): string[] => levels.map((l) => l.code!),
  load,
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(): string {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    scene.draw(shown, 0.5);
    stage.renderer.render(top);
    finish(stage);
    return canvas.toDataURL('image/png');
  },
};

declare global {
  interface Window { packDev: typeof packDev }
}
window.packDev = packDev;

// Opened by hand: ?land=LA5&pack=held&marks=tell (and &lay=dense&cap=cap_computer for the densest pack)
const q = new URLSearchParams(window.location.search);
if (q.has('land')) {
  load({
    land: q.get('land')!, pack: (q.get('pack') ?? 'free') as Asked['pack'], marks: (q.get('marks') ?? 'tell') as Asked['marks'],
    lay: (q.get('lay') ?? 'pair') as NonNullable<Asked['lay']>, ...(q.has('cap') ? { cap: q.get('cap') as CapName } : {}),
  });
  packDev.png();
}
