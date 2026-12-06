// The state the marks' dev page of a pack shows (dev/pack.ts), built with no picture and no window: the
// bodies, the marks and the moment, from the rules' own fixture. The page draws it; the rides' measure
// (dev/rides-cover.mjs --dense) reads the same state under Node and holds its geometry against the page's
// drawn stills. It reads no clock and types no number of the game.
import { levels, settingNumber } from '../../../data/index';
import { addEnemy, addHazard, makeFixture, parseLevelId, shapeBox, shapeHoled, viewOf } from '../../../sim/contract/index';
import type { AnyShape, DamageClass, Enemy, EnemyForm, HazardShape, State } from '../../../sim/contract/index';
import { landCodeOf } from '../../../scenes/level/lands';
import { PACK, barPlaces, denseCone, densePlaces, holedPlaces, holedStrip, packLane, packPlaces, packRing, thinPlaces } from './pack-places';
import type { CapName } from './pack-places';
import { slabBoard, slabCard } from './slabs';
import { layPatches, patchCard, patchRow } from './patch-lay';
import { barrelCard, layBarrel } from './barrel-lay';
import { layTrail } from './trail-lay';
import { blockCard, layBlock } from './block-lay';
import { callCard, layCall } from './entry-lay';
import type { EntryHow } from './entry-hand';
import { layRoar } from './gust-lay';
import { fanEnds, laneCardOf, layLane } from './lane-lay';
import type { LaneWhich } from './lane-lay';
import { layAid } from './aid-lay';
import { throughView } from '../../../sim/enemies/crow';

/**
 * The pack's body: the Gargoyle Hound, a plain one (work/PHASE-1-MAP.md, 1.3: a Pack Flanker of the Light
 * class), laid as the scene's own dev state lays a body. Its sizes and its health are the data's, by name.
 * (The scene's dev folder is reached by no file outside it: tests/scenes/level/standins.test.ts.)
 */
export function placeHound(state: State, x: number, y: number, form: EnemyForm = 'regular'): Enemy {
  const hp = settingNumber('hp_light');
  return addEnemy(state, {
    body: 'enemy_la1_gargoyle_hound', role: 'Pack Flanker', hpClass: 'Light', form, owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_light_body_radius_L'), hurtRadius: settingNumber('enemy_light_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/**
 * The Siege-Breaker Ogre in the tell of its Breaker Charge (the lay `lane`, the lane `breaker`): the body of
 * the catalogue's name with a boss's radii, laid as the fight lays its body (src/sim/boss/index.ts: the form
 * `boss`, the owner `boss`), and its act as the fight's frame writes it on every tick (the same file,
 * `body.act`): the tell from the tick it began to the tick it goes live, the card's code, the locked aim.
 * No fight stands in the state: the page runs no rules. Its health is not the data's (no rule reads it here).
 */
export function placeOgre(state: State, x: number, y: number): Enemy {
  const hp = settingNumber('hp_light');
  return addEnemy(state, {
    body: 'enemy_la1_siege_breaker_ogre', role: 'Breaker', hpClass: 'Boss', form: 'boss', owner: 'boss',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_boss_body_radius_L'), hurtRadius: settingNumber('enemy_boss_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/**
 * An elite Skirmisher of land 1 in the tell of its Fan Shot (the lay `lane`, the lane `fan`): the Brigand
 * Crossbowman (game-plan/ENEMIES-behaviours.md l.688), with an elite's radii by name. Its health is not the
 * data's (no rule reads it here).
 */
export function placeCrossbowman(state: State, x: number, y: number): Enemy {
  const hp = settingNumber('hp_light');
  return addEnemy(state, {
    body: 'enemy_la1_brigand_crossbowman', role: 'Skirmisher', hpClass: 'Elite', form: 'elite', owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_elite_body_radius_L'), hurtRadius: settingNumber('enemy_elite_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: false, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/**
 * The densest pack's body: the Boar Raider, a plain one (work/PHASE-1-MAP.md, 1.3: a Swarmer of the Fodder
 * class), laid the same way.
 */
export function placeBoar(state: State, x: number, y: number): Enemy {
  const hp = settingNumber('hp_fodder');
  return addEnemy(state, {
    body: 'enemy_la1_boar_raider', role: 'Swarmer', hpClass: 'Fodder', form: 'regular', owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_fodder_body_radius_L'), hurtRadius: settingNumber('enemy_fodder_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/**
 * The lay `barrel`, the page's own and no number of the game: how far the ring's middle lies right of the
 * rider and above him, in its radius; the bearings of the bodies on its rim, in turns from 3 o'clock
 * clockwise on the screen; and how far from its middle their feet stand, in its radius (on its painted rim).
 */
const BARREL = { right: 0.4, up: 0.55, bodies: [-1 / 8, 1 / 12, 1 / 4, 11 / 20], out: 1.12 } as const;

/**
 * The lay `block`, the page's own and no number of the game: how far the ring's middle lies from the window's
 * middle, in its radius, to the left in a wide window and up in an upright one (the rider rides out the
 * other way, and the view stays where it is); and the bearings of the pack's bodies on its rim, in turns
 * from 3 o'clock clockwise on the screen, with how far from its middle their feet stand, in its radius.
 */
const BLOCK = { aside: 0.9, bodies: [3 / 8, 5 / 8], out: 1, inside: [1 / 8], in: 0.45 } as const;

export interface Asked {
  /** The land whose floor is shown, by its code. */
  land: string;
  /** The bodies: none, free, or held under the Freeze's ice. */
  pack: 'none' | 'free' | 'held';
  /** The marks: none, in their tell (half run) or in their strike. */
  marks: 'none' | 'tell' | 'live';
  /**
   * What is laid: the two packs of twelve with a ring and a lane (the default), or the densest pack the
   * cap allows over the land's smallest mark (BUILD-57, 7 (a); pack-places.ts), with the cap's name, or
   * the ring and the lane with a thin pack on each, its bodies on the mark's line (the cure's sheet), or
   * the ring alone with an elite body under its line, whose health mark the line runs through, and plain
   * bodies along the line behind that mark (the still of the line under a health mark: pack-places.ts),
   * or the ring alone with a strip cut out of it (the rules' own shape with a hole), the thin pack on its
   * outer line and a body on each long side of the strip (addendum 029 rule 7's sheet: pack-places.ts),
   * or the Dawn Archon's slabs of the Marble Sentence and no body: two boards of four, the gate-aligned
   * and the diagonal, as the rules lay them (dev/slabs.ts; the mapper's row O1313). Asked `live`, they
   * stand at the strike's first tick: the first pair live, the second still told (ENEMIES-lords.md l.700),
   * or the densest pack at the cap with a mark of EVERY body, the land's smallest, each at its maker's
   * place and its maker's own: more lines than any state of play holds, a bound from above for the cost
   * owed by kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 10, and no picture of the game.
   */
  lay?: 'pair' | 'dense' | 'thin' | 'bar' | 'holed' | 'slabs' | 'every' | 'patch' | 'barrel' | 'trail' | 'block' | 'entry' | 'gust' | 'lane' | 'aid';
  cap?: CapName;
  /**
   * Of the lay `patch` alone (dev/patch-lay.ts: the four caltrop patches of a Fall Back in a row through the
   * window's middle, the rider beside them): the share of their live time that is gone at the still (0 where
   * left out), and whether they carry the painter's word of lingering ground (they do where left out; false:
   * the picture as the game draws them today). Bodies asked: three of the pack's stand on the patches.
   */
  spent?: number;
  word?: boolean;
  /**
   * Of the lay `lane` alone: the look of the chevrons the page hands each lane in its tell (dev/chevron-hand.ts,
   * chevronWordOf: `two`, `two.open`, `two.filled`, `train`, `train.open`, `train.filled`, `train.threes`,
   * `train.lead`). Left
   * out: the lane's two in the look the lever names. Not read with `word` false.
   */
  chevrons?: string;
  /** Of the lay `lane` alone, read by the page (dev/chevron-hand.ts): true, each lane handed the word carries the row's Reduce Motion bit too. */
  reduce?: boolean;
  /**
   * Of the lay `patch` alone: where the row's middle lies on the ground, in L from the window's middle (left
   * out: where the first pack would stand, as before), so that a sheet can show the patches on a pale and
   * on a dark piece of a land's floor; and two words the page reads, not the state (dev/patch-cast.ts):
   * `cast`, the live patches are handed the discs of their cast by hand (the scene hands none yet); `offer`,
   * the stripes are a sheet's offer and not the fixture's.
   */
  place?: { x: number; y: number };
  /**
   * Of the lay `aid` alone (dev/aid-lay.ts, dev/aid-hand.ts: the facing aid by hand, nothing of the game): the
   * rider at `place` with the window's middle on him; `way` in degrees of the state (0 right, 90 down the
   * screen), `gallop`, the Greatsword's cut (`sweep`: 0 none, 1 the left side's, 2 the right side's, 3 both),
   * the aid's `look` by its name (`none`: bare of it) and the share of health of the bar under the mount
   * (`bar`; left out: no bar); where it sits (`orbit`: `feet`, where left out, or `clear`), its `tone` (`steel`,
   * where left out, or `shadow`), and `knight` false for the ground alone, his picture not drawn. `marks` not `none`: a danger mark near him; `pack` not `none`: about sixty bodies.
   */
  aid?: {
    way: number; gallop?: boolean; sweep?: 0 | 1 | 2 | 3; look: string; bar?: number; orbit?: string; tone?: string; knight?: boolean;
    /**
     * The bar sheet's (dev/bar-still.mjs; the lead's row of Dec 5, 2026, 4:23 PM MT): the bar's look (`enemy`,
     * where left out; `mount`; `layout`: dev/aid-hand.ts, BarLook), a plain wolf lying under the horse where the
     * bar lies (`wolf`), an elite with its own health mark beside him (`elite`), and the look's far end by hand
     * in L from his feet (`far`).
     */
    barLook?: string; wolf?: boolean; elite?: boolean; far?: number;
    /**
     * The built mark's sheet (dev/blade-still.mjs): `built`, nothing by hand, the way told as the rules tell it
     * (dev/aid-lay.ts); `on`, the danger mark under him; `zoom`, the field's view as a share of today's (the
     * closer view of kit/addenda/031: under 1 shows less of the field, larger).
     */
    built?: boolean; on?: boolean; zoom?: number;
    /** With `built`: false takes the blade's row out of the register, for the still without the mark (dev/blade-seen.ts). */
    blade?: boolean;
    /** The soft edge's trial BY HAND (dev/blade-soft.ts): the blade's sides in this many tones; 1 or left out, the game's painter. */
    soft?: number;
  };
  cast?: boolean;
  offer?: boolean;
  /**
   * Of the lay `barrel` alone (dev/barrel-lay.ts: the Great Barrel's ring about `place`, left out: a place
   * of the lay's own that keeps the whole ring in a wide and in an upright window with the rider inside it):
   * the time left to the burst at the still, in fuse marks (left out: all the card counts; more: a first
   * loop's longer tell). `first`: the first frame of a first loop's tell instead (game-plan/ENEMIES-bosses.md
   * l.146: "The first loop of a boss's first fight in a run plays every tell 0.2 s longer"), by the data's
   * names. `word` as above. Bodies asked: four of the pack's stand on the fuse marks' line.
   */
  left?: number;
  first?: boolean;
  /**
   * Of the lay `trail` alone (dev/trail-lay.ts: the Fox's flight in its locked ring, a stand-in for its body,
   * and its dust trail as the fight keeps it; no other body and no mark of danger): how many strides of its
   * Run the Runner has ridden along the trail (0 where left out), and whether the rider is planted on the
   * trail (the view is then his). `word` false: no trail is handed to the painter: the picture as the game
   * draws the fight today (the page reads it, not the state: dev/trail-hand.ts).
   */
  ridden?: number;
  on?: boolean;
  /** Of the lay `trail` alone: the Runner's stand-in is gone: the floor and the ring alone. */
  nobody?: boolean;
  /**
   * Of the lay `block` alone (dev/block-lay.ts: the Block Drop's ring about the place the rider stood on when
   * it locked; the rider rides out of it at his own speed): the share of the tell that is run at the still
   * (0 where left out); `first` as above; `stays`: the rider stands where the ring locked on him; `aloft`:
   * the Skylord's stand-in hovers over the ring's middle. `word` as above. Bodies asked: three of the pack's,
   * two on the rim and one inside. Marks `none`: the rider (and the stand-in) with no ring.
   */
  share?: number;
  stays?: boolean;
  aloft?: boolean;
  /**
   * Of the lay `entry` alone (dev/entry-lay.ts: a boss's call in its locked ring, a stand-in for its body and
   * the call's entry marks in its role's bag; `marks` 'tell' at the `share` of its tell run, or 'live': its
   * strike's first tick; `pack` other than 'none': a body of the pack on each mark, the helpers as they
   * step in): which call, and where the rider stands, in the ring's radius from its middle (left out: the
   * lay's own place). The window looks at the ring's middle, or (`near`) at the rider.
   * `word` false: the role's bag keeps no mark at all (the sheet's proof of what the game draws of them today).
   * `how`, read by the page and not the state (dev/entry-hand.ts): how the marks are handed to the painter;
   * left out: none is handed, the picture as the game draws the call today.
   */
  call?: 'arms' | 'rookery';
  riderAt?: { x: number; y: number };
  near?: boolean;
  how?: EntryHow;
  /**
   * Of the lay `gust` alone (dev/gust-lay.ts: the Warlord's Rallying Roar in its locked ring, a stand-in for
   * its body on the banner's foot; `marks` 'tell' at the `share` of its tell run, or 'live' with the gust's
   * front at the `share` of its way; `pack` other than 'none': bodies of the pack in the gust's way, the
   * guards; `nobody`: no stand-in; `near`: the window on the rider). `gust`, read by the page and not the
   * state (dev/gust-hand.ts): the gust is handed to the painter; left out: the picture as the game draws
   * the Roar today. `past`: so many ticks after the strike's last, the front carried on (the settle by hand,
   * PICK 58: dev/gust-lay.ts).
   */
  gust?: boolean;
  past?: number;
  carry?: number;
  /**
   * Of the lay `lane` alone (dev/lane-lay.ts: one of land 1's two lanes that the plan gives way A, an elite
   * Pack Flanker's Cut-in or the Crow Sweep's crossing, with nothing else of danger; `marks` 'tell' at the
   * `share` of its tell run, or 'live': its strike's first tick; `pack` other than 'none': a Cut-in's maker
   * at its first end and a body of the pack on its middle line, or bodies of the pack in the crossing).
   * `word`, read by the page and not the state (dev/chevron-hand.ts): false, the lane is handed to the
   * painter as the game hands it today (way B's band); else with the word of the chevrons.
   */
  lane?: LaneWhich;
  /**
   * Of the lay `lane` alone, read by the page and not the state (dev/breaker-hand.ts): true, the page lays two
   * chevrons at the front of way B's band over each lane in its tell, by hand (the sheet of the Breaker's
   * lane: asked with `word` false, so that the lane itself is the game's as built).
   */
  band?: boolean;
}

/**
 * The lay `lane`, the page's own and no number of the game: the way of the lane's length in a wide and in an
 * upright window, in turns from 3 o'clock clockwise on the screen; where a Cut-in's middle lies, in the
 * window's shorter side from its middle; how far along it a body of the pack stands on its middle line; how
 * far beside its far end the rider stands, in its painted half width; and, of a crossing, where bodies
 * stand in it, each a share of the window's longer side along it from the window's middle and a share of
 * its half width aside.
 */
const LANE = {
  wayWide: 0.04, wayTall: 0.21, middle: { x: -0.08, y: -0.06 }, on: 0.62, riderAside: 3.6, fanAside: 2.4,
  crossing: [[-0.3, 0.3], [-0.05, -0.5], [0.12, 0.1], [0.33, -0.2]],
} as const;

/**
 * The lay `entry`, the page's own and no number of the game: where the rider stands, in the ring's radius from
 * its middle (off the line to any mark, and clear of every mark by more than the card's length).
 */
const ENTRY = { rider: { x: 0.3, y: 0.42 } } as const;

/**
 * The lay `gust`, the page's own and no number of the game: where the Warlord stands with its banner and
 * where the rider stands, in the ring's radius from its middle (the banner off the middle, so that the gust
 * meets the wall on one side first); the guards, each a bearing in turns about the banner and how far from
 * it, a share of the gust's reach.
 */
const ROAR = {
  stand: { x: -0.22, y: -0.12 }, rider: { x: 0.5, y: 0.42 },
  guards: [[0.02, 0.3], [0.2, 0.5], [0.36, 0.22], [0.55, 0.42], [0.72, 0.34], [0.88, 0.62]],
} as const;

/** What `packState` builds: the state, the tick of the still, and the middle of each pack on the ground. */
export interface PackState { state: State; tick: number; at: { x: number; y: number }[] }

/** The state of a still: `aspect` is the window's width over its height. */
export function packState(asked: Asked, aspect: number): PackState {
  if (!levels.some((l) => l.code === asked.land)) throw new Error(`There is no land "${asked.land}": the lands are ${levels.map((l) => l.code).join(', ')}`);
  const { state } = makeFixture({ start: { view: viewOf(aspect) } });
  const start = state.meta.start;
  start.level = start.level.replace(landCodeOf(parseLevelId(start.level).land), asked.land) as typeof start.level;
  // The moment of the still: one second of the rules in; the marks' tells began at tick 0 and are half run.
  const tick = settingNumber('sim_step_hz');
  const v = state.view;
  const far = Math.max(v.w, v.h) * PACK.aside;
  const at = v.w >= v.h ? [{ x: -far, y: 0 }, { x: far, y: 0 }] : [{ x: 0, y: -far }, { x: 0, y: far }];
  const lay = (shape: HazardShape, cls: DamageClass, attack: string): void => {
    if (asked.marks === 'none') return;
    const live = asked.marks === 'live';
    // The rules' Hazard holds no shape with a hole yet (src/sim/contract/types.ts, Hazard.shape: AnyShape); the
    // scene's model reads one all the same (model.ts, wholeOf and holeOf of `h.shape`), so the page lays it so.
    addHazard(state, { ownerId: -1, owner: 'enemies', attack, class: cls, phase: live ? 'live' : 'tell', shape: shape as AnyShape, liveAt: live ? 0 : tick * 2, endAt: tick * 4, once: false, own: {} });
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
      // THE MARK'S MAKER, for the cure's line (the lead's ruling of Dec 4, 2026, 4:34 PM MT: "NEVER ACROSS THE
      // MARK'S OWN MAKER"). PICK (the sheet's own; the ruling names no maker for a dev pack, and the card's
      // line, ENEMIES-behaviours.md l.95, says the cut is "a stationary ... Cone" and not where its maker
      // stands): the body whose middle lies nearest the cone's point. The rules' word for a maker is
      // Hazard.ownerId; no picture as built reads it for a cone (src/scenes/level/model.ts reads the owner
      // for a lane alone).
      const cone = state.hazards[state.hazards.length - 1];
      if (cone && cone.shape.kind === 'sector') {
        const point = cone.shape;
        let near: Enemy | null = null;
        for (const e of state.enemies) {
          if (near === null || Math.hypot(e.pos.x - point.x, e.pos.y - point.y) < Math.hypot(near.pos.x - point.x, near.pos.y - point.y)) near = e;
        }
        if (near) cone.ownerId = near.id;
      }
    }
  } else if (asked.lay === 'aid') {
    if (!asked.aid) throw new Error('The lay aid is asked with its word (aid: { way, look })');
    const laid = layAid(state, {
      place: asked.place ?? { x: 0, y: 0 }, way: (asked.aid.way * Math.PI) / 180, gallop: asked.aid.gallop === true,
      mark: asked.marks !== 'none', pack: asked.pack !== 'none', sweep: asked.aid.sweep ?? 0, tick,
      wolf: asked.aid.wolf === true, elite: asked.aid.elite === true, built: asked.aid.built === true, on: asked.aid.on === true,
    }, 0.5);
    // The closer view: the rectangle shown is the window's sides times the zoom, as the rules write it (state.ts, viewAtStart).
    if (asked.aid.zoom !== undefined) {
      state.view.zoom = asked.aid.zoom;
      state.view.w = state.view.base.w * asked.aid.zoom;
      state.view.h = state.view.base.h * asked.aid.zoom;
    }
    // His shown feet, his place in the rules, the mark's middle (his feet where there is none), then every body.
    return { state, tick, at: [laid.feet, laid.rider, laid.mark ?? laid.feet, ...laid.bodies] };
  } else if (asked.lay === 'every') {
    // The cap of bodies where the densest pack stands, and of each body one mark: the land's smallest (the
    // Raking Pair's cone, a Graze as above), laid about its maker's own place as the dense cone is laid
    // about the pack's middle, and its maker's by the rules' word (Hazard.ownerId). With no body asked the
    // same marks are laid and nobody made them.
    const c = at[0]!;
    if (!asked.cap) throw new Error('The heaviest load of lines is asked with the name of its cap (cap_phone, cap_ipad or cap_computer)');
    for (const p of densePlaces(c.x, c.y, settingNumber(asked.cap))) {
      const maker = asked.pack === 'none' ? null : placeBoar(state, p.x, p.y);
      if (maker) hold(maker);
      lay({ kind: 'sector', ...denseCone(p.x, p.y) }, 'Graze', 'every cone');
      const cone = state.hazards[state.hazards.length - 1];
      if (maker && cone && asked.marks !== 'none') cone.ownerId = maker.id;
    }
  } else if (asked.lay === 'bar') {
    const c = at[0]!;
    lay({ kind: 'ring', ...packRing(c.x, c.y) }, 'Heavy', 'pack ring');
    if (asked.pack !== 'none') {
      const places = barPlaces(c.x, c.y);
      for (const p of places.behind) hold(placeHound(state, p.x, p.y));
      hold(placeHound(state, places.elite.x, places.elite.y, 'elite'));
    }
  } else if (asked.lay === 'slabs') {
    // A lord's hazards as his frame lays them (src/sim/boss/lords/frame.ts, lay: owner 'boss', the card's
    // name and class, once, `own.card`; archon.ts: `own.part`), but for the lord himself: none stands here
    // (ownerId -1), and no strength is written (the page hurts nobody). All four are told to one tick
    // (archon.ts, tell: every slab is laid to `strikeAt`); at the strike's first tick the first pair is live.
    if (asked.marks !== 'none') {
      const card = slabCard();
      const live = asked.marks === 'live';
      const liveAt = live ? tick : tick * 2;
      at.forEach((c, k) => {
        for (const slab of slabBoard(card, c, k > 0)) {
          addHazard(state, {
            ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: live && slab.part === 'first' ? 'live' : 'tell',
            shape: slab.shape, liveAt, endAt: liveAt + Math.round(card.strikeS * tick), once: true, own: { card: card.code, part: slab.part },
          });
        }
      });
    }
  } else if (asked.lay === 'patch') {
    // The row lies across the window where the first pack would stand, level with the screen: its first
    // patch farthest from the rider, the row toward him (card M3: "toward the rider").
    const card = patchCard();
    const c = at[0]!;
    const half = ((card.count - 1) * card.spacingL) / 2;
    const mid = asked.place ?? (v.w >= v.h ? c : { x: 0, y: c.y });
    const row = patchRow(card, { x: mid.x - half, y: mid.y }, 0);
    if (asked.marks !== 'none') layPatches(state, card, row, tick, asked.marks === 'live', asked.spent ?? 0, asked.word !== false);
    if (asked.pack !== 'none') {
      // A body on a patch's middle, one where two patches overlap and one on a patch's rim.
      hold(placeHound(state, row[1]!.x, row[1]!.y));
      hold(placeHound(state, (row[2]!.x + row[3]!.x) / 2, row[2]!.y));
      hold(placeHound(state, row[0]!.x, row[0]!.y - card.radiusL));
    }
    return { state, tick, at: row };
  } else if (asked.lay === 'barrel') {
    const card = barrelCard();
    // The ring's middle: up and to the right of the rider by shares of its radius, so that the rider stands
    // inside it (card Bo4, "What the rider does: leave the ring") and its whole rim is in both windows.
    const spot = asked.place ?? { x: card.radiusL * BARREL.right, y: -card.radiusL * BARREL.up };
    const left = asked.first ? (card.tellS + settingNumber('boss_first_loop_extra_tell_s')) / card.markS : asked.left ?? card.marks;
    if (asked.marks !== 'none') layBarrel(state, card, spot, tick, asked.marks === 'live', left, asked.word !== false);
    if (asked.pack !== 'none') {
      // A body on the rim at each of four bearings: with the time of one mark and a half left, on the mark
      // that stands, in a gap, on the burning end and on a burnt mark.
      for (const turn of BARREL.bodies) hold(placeHound(state, spot.x + Math.cos(turn * Math.PI * 2) * card.radiusL * BARREL.out, spot.y + Math.sin(turn * Math.PI * 2) * card.radiusL * BARREL.out));
    }
    return { state, tick, at: [spot] };
  } else if (asked.lay === 'block') {
    const card = blockCard();
    const wide = v.w >= v.h;
    const spot = asked.place ?? (wide ? { x: -card.radiusL * BLOCK.aside, y: 0 } : { x: 0, y: -card.radiusL * BLOCK.aside });
    const laid = layBlock(state, card, {
      spot, tick, live: asked.marks === 'live', share: asked.share ?? 0, first: asked.first === true, word: asked.word !== false,
      stays: asked.stays === true, way: wide ? { x: 1, y: 0 } : { x: 0, y: 1 }, aloft: asked.aloft === true,
    }, asked.marks !== 'none');
    if (asked.pack !== 'none') {
      const turn = Math.PI * 2;
      for (const b of BLOCK.bodies) hold(placeHound(state, spot.x + Math.cos(b * turn) * card.radiusL * BLOCK.out, spot.y + Math.sin(b * turn) * card.radiusL * BLOCK.out));
      for (const b of BLOCK.inside) hold(placeHound(state, spot.x + Math.cos(b * turn) * card.radiusL * BLOCK.in, spot.y + Math.sin(b * turn) * card.radiusL * BLOCK.in));
    }
    // The ring's middle, then the rider's place: the sheet reads the picture there.
    return { state, tick, at: [spot, laid.rider] };
  } else if (asked.lay === 'entry') {
    const card = callCard(asked.call ?? 'arms');
    const r = settingNumber('boss_arena_radius_L');
    const off = asked.riderAt ?? ENTRY.rider;
    const rider = { x: off.x * r, y: off.y * r };
    const laid = layCall(state, card, { middle: { x: 0, y: 0 }, rider, tick, live: asked.marks === 'live', share: asked.share ?? 0, body: asked.nobody !== true, kept: asked.word !== false });
    if (asked.pack !== 'none') {
      // A helper on each mark, as it steps in (bodies of the pack, laid by hand: the land's own guards and Fliers are the roles').
      laid.marks.forEach((m, k) => hold(k % 2 === 0 ? placeHound(state, m.x, m.y) : placeBoar(state, m.x, m.y)));
    }
    const look = asked.near ? rider : { x: 0, y: 0 };
    state.view.x = look.x;
    state.view.y = look.y;
    // The ring's middle, the rider's place, then every mark: the sheet reads the picture there.
    return { state, tick, at: [{ x: 0, y: 0 }, rider, ...laid.marks] };
  } else if (asked.lay === 'gust') {
    const r = settingNumber('boss_arena_radius_L');
    const rider = { x: ROAR.rider.x * r, y: ROAR.rider.y * r };
    const stand = { x: ROAR.stand.x * r, y: ROAR.stand.y * r };
    const laid = layRoar(state, { middle: { x: 0, y: 0 }, stand, rider, tick, live: asked.marks === 'live', share: asked.share ?? 0, body: asked.nobody !== true, past: asked.past, carry: asked.carry });
    const guards: { x: number; y: number }[] = [];
    if (asked.pack !== 'none') {
      // The guards (bodies of the pack, laid by hand: the land's own guards are the roles'), inside the ring.
      ROAR.guards.forEach(([turn, share], k) => {
        const a = turn * Math.PI * 2;
        const g = { x: stand.x + Math.cos(a) * share * laid.reach, y: stand.y + Math.sin(a) * share * laid.reach };
        if (Math.hypot(g.x, g.y) >= r) return;
        guards.push(g);
        hold(k % 2 === 0 ? placeHound(state, g.x, g.y) : placeBoar(state, g.x, g.y));
      });
    }
    const look = asked.near ? rider : { x: 0, y: 0 };
    state.view.x = look.x;
    state.view.y = look.y;
    // The ring's middle, the rider's place, the banner's foot, a point of the ring wall, then every guard: the
    // sheet reads the picture there.
    return { state, tick, at: [{ x: 0, y: 0 }, rider, stand, { x: r, y: 0 }, ...guards] };
  } else if (asked.lay === 'lane') {
    const which = asked.lane ?? 'charge';
    const card = laneCardOf(which);
    const wide = v.w >= v.h;
    const way = (wide ? LANE.wayWide : LANE.wayTall) * Math.PI * 2;
    const u = { x: Math.cos(way), y: Math.sin(way) };
    const short = Math.min(v.w, v.h);
    const live = asked.marks === 'live';
    // A Cut-in runs its card's length from its maker's feet. A crossing runs as the crows' hand locks it
    // (src/sim/enemies/crow.ts, laneOf; ENEMIES-behaviours.md l.117: "straight from entry edge to the
    // opposite camera boundary sampled at lock"): from where its middle line enters the view to where it
    // leaves it, found below, once the window is set. (Until Dec 5, 2026, 9 PM MT the page laid it from
    // beyond one edge to beyond the other: the strip's stills showed the first chevrons out of the window
    // for the tell's first ticks, and with Reduce Motion for its first half, which the game's lane is not.)
    let long = which === 'stampede' ? 0 : card.reachL;
    // The rider stays where the fixture put him, and the lane is laid by him: a Cut-in's far end beside him
    // (it locks toward him and he rides sideways out), a crossing's middle beside him.
    const painted = card.wideL / 2 + settingNumber('mark_paint_outset_L');
    const rider = { x: state.rider.pos.x, y: state.rider.pos.y };
    const near = { x: rider.x + u.y * painted * LANE.riderAside, y: rider.y - u.x * painted * LANE.riderAside };
    // A Breaker's lane lies with its middle on the place asked (a pale or a dark piece of the floor), and the
    // rider is put beside its far end, as far aside as beside a Cut-in's.
    // A fan's centre line lies so too, and the rider beside the fan's far end: `fanAside` times as far from the
    // centre line's as the outer line's end lies (he was aimed at and rode sideways out).
    const placed = (which === 'breaker' || which === 'fan') && asked.place !== undefined ? asked.place : null;
    const mid = placed ?? (which === 'stampede' ? near : { x: near.x - u.x * long / 2, y: near.y - u.y * long / 2 });
    if (placed) {
      const far = { x: placed.x + u.x * long / 2, y: placed.y + u.y * long / 2 };
      const ends = which === 'fan' ? fanEnds({ x: placed.x - u.x * long / 2, y: placed.y - u.y * long / 2 }, way) : [];
      const aside = which === 'fan' ? Math.max(...ends.map((e) => Math.abs((e.x - far.x) * -u.y + (e.y - far.y) * u.x))) * LANE.fanAside : painted * LANE.riderAside;
      rider.x = far.x - u.y * aside;
      rider.y = far.y + u.x * aside;
      state.rider.pos = { ...rider };
      state.rider.prev = { ...rider };
    }
    // The window: the lane's middle at the lay's own place in it.
    state.view.x = mid.x - LANE.middle.x * short;
    state.view.y = mid.y - LANE.middle.y * short;
    let from = { x: mid.x - u.x * long / 2, y: mid.y - u.y * long / 2 };
    if (which === 'stampede') {
      const cut = throughView(state.view, mid, u);
      if (cut === null) throw new Error('The lay lane: the crossing\'s middle line misses the window');
      from = { x: mid.x + u.x * cut.enter, y: mid.y + u.y * cut.enter };
      long = cut.leave - cut.enter;
    }
    // A Cut-in's maker stands on its first end; the Ogre stands its hurt radius behind his lane's (the lane
    // begins at his front: src/sim/boss/index.ts, front).
    const ogreAt = { x: from.x - u.x * card.wideL / 2, y: from.y - u.y * card.wideL / 2 };
    const maker = asked.pack === 'none' || which === 'stampede' ? null : which === 'charge' ? placeHound(state, from.x, from.y, 'elite') : which === 'fan' ? placeCrossbowman(state, from.x, from.y) : placeOgre(state, ogreAt.x, ogreAt.y);
    if (maker) hold(maker);
    const laid = asked.marks !== 'none' ? layLane(state, { which, from, way, long, tick, live, share: asked.share ?? 0, maker: maker ? maker.id : -1 }) : null;
    // The Ogre's act, as the fight's frame writes it: the tell, or the strike's first tick, along the locked aim.
    if (maker && which === 'fan' && laid) {
      // The Skirmisher holds its aim through the tell: its facing is the locked centre bearing.
      const h = laid.hazard;
      maker.act = { state: 'tell', since: h.tellAt ?? h.liveAt, until: h.liveAt, card: '', dir: { x: u.x, y: u.y } };
    }
    if (maker && which === 'breaker' && laid) {
      const h = laid.hazard;
      maker.act = { state: live ? 'strike' : 'tell', since: live ? h.liveAt : h.tellAt ?? h.liveAt, until: live ? h.endAt : h.liveAt, card: h.card ?? '', dir: { x: u.x, y: u.y } };
    }
    const bodies: { x: number; y: number }[] = [];
    if (asked.pack !== 'none') {
      if (which === 'charge') bodies.push({ x: from.x + u.x * long * LANE.on, y: from.y + u.y * long * LANE.on });
      else if (which === 'stampede') for (const [along, aside] of LANE.crossing) bodies.push({ x: mid.x + u.x * along * Math.max(v.w, v.h) - u.y * aside * card.wideL / 2, y: mid.y + u.y * along * Math.max(v.w, v.h) + u.x * aside * card.wideL / 2 });
      bodies.forEach((b, k) => hold(which === 'charge' || k % 2 === 0 ? placeHound(state, b.x, b.y) : placeBoar(state, b.x, b.y)));
    }
    // The lane's middle, its first end, the rider's place, then every body on it: the sheet reads the picture there.
    // (Of a fan: after the rider the far end of each of its lines, the centre's first.)
    return { state, tick, at: [mid, from, rider, ...(which === 'fan' ? fanEnds(from, way) : []), ...bodies] };
  } else if (asked.lay === 'trail') {
    const laid = layTrail(state, v.w >= v.h, asked.ridden ?? 0, asked.on === true, asked.nobody !== true);
    // The Runner's place, then every place of its trail, nearest first: the sheet reads the picture there.
    return { state, tick, at: [{ x: laid.runner.pos.x, y: laid.runner.pos.y }, ...laid.trail.map((p) => ({ x: p.x, y: p.y }))] };
  } else if (asked.lay === 'holed') {
    const c = at[0]!;
    const strip = holedStrip(c.x, c.y);
    // No body made it (ownerId -1, as every mark of this page but the dense cone): the line is laid whole.
    lay(shapeHoled({ kind: 'ring', ...packRing(c.x, c.y) }, shapeBox(strip.x0, strip.y0, strip.x1, strip.y1, strip.half)), 'Heavy', 'pack holed ring');
    if (asked.pack !== 'none') {
      for (const p of thinPlaces('ring', c.x, c.y)) hold(placeHound(state, p.x, p.y));
      for (const p of holedPlaces(c.x, c.y)) hold(placeHound(state, p.x, p.y));
    }
  } else {
    lay({ kind: 'ring', ...packRing(at[0]!.x, at[0]!.y) }, 'Heavy', 'pack ring');
    lay({ kind: 'capsule', ...packLane(at[1]!.x, at[1]!.y) }, 'Hit', 'pack lane');
    if (asked.pack !== 'none') {
      if (asked.lay === 'thin') {
        for (const p of thinPlaces('ring', at[0]!.x, at[0]!.y)) hold(placeHound(state, p.x, p.y));
        for (const p of thinPlaces('lane', at[1]!.x, at[1]!.y)) hold(placeHound(state, p.x, p.y));
      } else {
        for (const c of at) {
          for (const p of packPlaces(c.x, c.y)) hold(placeHound(state, p.x, p.y));
        }
      }
    }
  }
  return { state, tick, at: dense || asked.lay === 'bar' || asked.lay === 'holed' || asked.lay === 'every' ? at.slice(0, 1) : at };
}
