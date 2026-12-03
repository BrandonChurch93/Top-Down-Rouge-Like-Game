// The scene's model: from the state of the rules, the events and alpha, the list of things to draw.
// No PixiJS, no browser, no clock of the machine. The list is in the order of drawing:
//   the ground, props, the arena ring and hazards under bodies, gems, coins, pickups, chests,
//   bodies by their y, the rider, shots, the scene's own marks, damage numbers on top.
//
// The scene's own memory is small and moves only in tick(): marks whose life began at an event (a damage
// number, a flash, a ring), and the tick a hazard was first seen. Their age is arithmetic on the rules'
// tick count, so the same run gives the same lists whatever draw() calls came between.
import { hashUnit } from '../../core/rng';
import { ZOOM_NONE, enemyById, ticksOf } from '../../sim/contract/index';
import type { BossFight, Enemy, Hazard, SimEvent, State } from '../../sim/contract/index';
import {
  FLAG, FORMS_WITH_HEALTH, MOUNT_HALF_LENGTH_L, arenaBandFadesS, arenaWallRisesS, blankItem, bodyLook, coinLook, cutFadeS, damageNumbersWord, gemLook, hazardLook, hitFlashMostPerS, hitFlashS,
  pickupLook, pickupSize, propLook, riderRadius, ringZoomGoal, shakeNumbers, slamShakeL, warningLook,
} from './kinds';
import type { DrawItem, ItemKind, RingLook } from './kinds';
import { CUT, EFFECT_CAP, LIFE_S, RATIO, SHAKE, healthBarTop } from './standin-style';

type EffectKind = 'trace' | 'spark' | 'burst' | 'ring' | 'number';

/**
 * A hazard that is the warning of an event and no hurt: one that deals nothing (Hazard.raw 0, revision 1 of
 * the contract; BALANCE.md l.325 to l.327). PICK (src/sim/contract/types.ts, Hazard.raw: the contract has no
 * word for "a warning mark"): a raw of exactly 0 is read as that word. The ring's gap is read from the two
 * keys the lead named (own.gapDir, own.gapL of src/sim/director/index.ts): a need of the contract.
 */
function isWarning(h: Hazard): boolean {
  return h.raw === 0;
}

/**
 * A mark of the scene's own: it began at an event and lives a count of ticks. PICK
 * (src/contracts/level-scene.ts, tick and draw: the contract gives the scene no clock of its own): a mark
 * ages on the rules' tick count, so it stands still while the rules do (a card, a pause); its age at a
 * draw is the ticks since its event and the draw's alpha.
 */
interface Effect {
  kind: EffectKind;
  id: number;
  look: string;
  /** The tick of the rules it began on, and how many ticks it lives. */
  born: number;
  life: number;
  x: number;
  y: number;
  x2: number;
  y2: number;
  size: number;
  value: number;
  flags: number;
  /** True when it rides with the rider (a ring round him) and not at a place on the ground. */
  follow: boolean;
  /** A number's body: the enemy's id (-1 for a mark of no body), and how far over it the number starts, in L. */
  owner: number;
  lift: number;
}

/** The centre of the picture, in L. */
export interface Camera {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The shake of the last list: what the picture is moved by, in L, and rolled by, in radians, about its centre. */
export interface Shake {
  x: number;
  y: number;
  roll: number;
  /** The most it moves at this picture, in L: 0 when nothing shakes. */
  amplitudeL: number;
}

/** A number from -1 to 1 that is a pure function of a tick and a stream: the shake's noise. */
const noise = (tick: number, stream: number): number => hashUnit(tick, stream) * 2 - 1;

/** The rules' view at a tick, as the model keeps it. */
interface ViewAt { tick: number; x: number; y: number; w: number; h: number; zoom: number }

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp01 = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);

export class SceneModel {
  /** The camera of the last list. */
  readonly camera: Camera = { x: 0, y: 0, w: 0, h: 0 };
  /** The shake of the last list: apart from the camera, which stays the rules' view. */
  readonly shake: Shake = { x: 0, y: 0, roll: 0, amplitudeL: 0 };

  private effects: Effect[] = [];
  private nextEffectId = 1;
  /** An enemy's id to the tick its last hit flash began. */
  private readonly flashAt = new Map<number, number>();
  /** The ticks from one flash of a body to its next, at the least (kinds.ts, hitFlashMostPerS). */
  private readonly flashEvery = ticksOf(1 / hitFlashMostPerS());
  private riderFlashUntil = 0;
  /** A hazard's id to the tick the scene first saw it: where its tell began. */
  private readonly hazardSeen = new Map<number, number>();
  /** The hazards seen live: one that turns live is new to it. */
  private readonly hazardLive = new Set<number>();

  /**
   * The shake (game-plan/BALANCE-feel.md l.177). Its strength is the trauma, a share of the ceiling, at the
   * last tick and at the one before. PICK (the line says "exponential decay `camera_shake_decay_s = 0.22 s`"
   * and not what the length measures): each tick the trauma loses one part in the decay's ticks, so over the
   * decay's length it falls to about 0.36 of itself; under the tolerance of standin-style.ts it has ended.
   * By plain arithmetic and no exponent of the machine, so every machine gives the same picture.
   */
  private readonly shakeBy = shakeNumbers();
  private readonly shakeKeeps = 1 - 1 / ticksOf(this.shakeBy.decayS);
  private traumaNow = 0;
  private traumaBefore = 0;

  /** The last locked ring of a boss seen, and the tick its boss died (-1 while it lives): the band's fade. */
  private ringSeen: { id: number; x: number; y: number; r: number } | null = null;
  private ringDiedAt = -1;
  /** The rules' view at the last tick shown to the model and at the one before it: a picture lies between the two. */
  private viewNow: ViewAt | null = null;
  private viewBefore: ViewAt | null = null;
  /** Reduce motion (BALANCE-feel.md l.178): the zoom's ease is a cut. The zoom the cut shows, and the ease in flight. */
  private reduceMotion = false;
  private zoomShown = ZOOM_NONE;
  private easing: 'none' | 'out' | 'back' = 'none';
  /** In the ease out: whether the whole ring fits the window at the zoom the ease goes to. */
  private goalFits = false;
  /** Through the ease back: the rules' rectangle of the tick before it began, which the picture holds. */
  private held: ViewAt | null = null;
  /**
   * The last cut: the tick the zoom shown stepped under Reduce motion (-1 for none), and the rectangle shown
   * at the end of the tick before it. `shown` is the rectangle at the end of the last tick, and that tick.
   */
  private cutAt = -1;
  private readonly cutFrom: Camera = { x: 0, y: 0, w: 0, h: 0 };
  private readonly shown: Camera = { x: 0, y: 0, w: 0, h: 0 };
  private shownTick = -1;
  private readonly cutFades = ticksOf(cutFadeS());
  private readonly wallRises = ticksOf(arenaWallRisesS());
  private readonly bandFades = ticksOf(arenaBandFadesS());

  private readonly pool: DrawItem[] = [];
  private used = 0;
  private readonly out: DrawItem[] = [];
  private readonly bodies: Enemy[] = [];

  private readonly life = {
    flash: ticksOf(hitFlashS()),
    riderFlash: ticksOf(LIFE_S.riderFlash),
    trace: ticksOf(LIFE_S.trace),
    spark: ticksOf(LIFE_S.spark),
    burst: ticksOf(LIFE_S.burst),
    ring: ticksOf(LIFE_S.ring),
    number: ticksOf(LIFE_S.number),
  };
  private readonly numbers = damageNumbersWord();
  private readonly loose = pickupSize();
  private readonly riderR = riderRadius();

  /** Forget everything of a run. */
  reset(): void {
    this.effects = [];
    this.nextEffectId = 1;
    this.flashAt.clear();
    this.riderFlashUntil = 0;
    this.viewNow = null;
    this.viewBefore = null;
    this.zoomShown = ZOOM_NONE;
    this.easing = 'none';
    this.goalFits = false;
    this.held = null;
    this.cutAt = -1;
    this.shownTick = -1;
    this.hazardSeen.clear();
    this.hazardLive.clear();
    this.traumaNow = 0;
    this.traumaBefore = 0;
    this.ringSeen = null;
    this.ringDiedAt = -1;
  }

  // -------------------------------------------------------------------------------------------------
  // The memory: moved here and nowhere else

  /**
   * Reduce motion on or off: the scene's own side of the player's option (src/contracts/level-scene.ts,
   * setReduceMotion; work/CAMERA.md rule 8 leaves the cut to the drawing). The app sets it from the one value
   * of Settings; off until it is called. Under it the zoom's ease is a cut, drawn as a cross-fade, and nothing shakes.
   */
  setReduceMotion(on: boolean): void {
    this.reduceMotion = on;
  }

  /** After each tick of the rules, with the events of that tick. */
  tick(state: State, events: readonly SimEvent[]): void {
    const now = state.clock.tick;
    // The rules' view of this tick and of the one before: a picture between two ticks lies between the two.
    const v = state.view;
    const before = this.viewNow;
    this.viewBefore = before && before.tick === now - 1 ? before : null;
    this.viewNow = { tick: now, x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom };
    // The zoom's ease, read from the rules' zoom of two ticks: it stands (no ease, or the ease's end), it falls
    // with the boss dead or gone (the ease back), or it goes to a ring's zoom (the ease out, or a window that
    // changed in a fight: work/CAMERA.md rule 7). Reduce motion's cut shows the rules' zoom when it stands;
    // holds the picture through the ease back and steps to the rules' view at its end; and, by the lead's
    // pick of 9:10 PM MT on Dec 2, cuts out to the end of the ease at its first tick, the first of the ring's
    // warning, so that the ring is whole in the window from the tick it is first drawn (kinds.ts,
    // ringZoomGoal). Each of the two steps is drawn as a cross-fade (cutFade).
    const zoomBefore = before ? before.zoom : v.zoom;
    const zoomShownBefore = this.zoomShown;
    const wasBack = this.easing === 'back';
    const ringNow = state.boss && state.boss.stage !== 'dead' ? state.boss.ring : null;
    this.goalFits = false;
    if (v.zoom === zoomBefore) {
      this.easing = 'none';
      this.zoomShown = v.zoom;
    } else if (v.zoom < zoomBefore && !ringNow) {
      // The ease back: the picture holds the rules' rectangle of the tick before it began.
      if (!wasBack) this.held = this.viewBefore;
      this.easing = 'back';
      this.zoomShown = this.held ? this.held.zoom : v.zoom;
    } else {
      this.easing = 'out';
      if (ringNow) {
        const goal = ringZoomGoal(ringNow.r, v.base, ZOOM_NONE);
        this.zoomShown = goal.zoom;
        this.goalFits = goal.fits;
      }
    }
    if (this.easing !== 'back') this.held = null;
    // A cut: under Reduce motion the zoom shown steps from the tick before to this one.
    if (this.reduceMotion && this.shownTick === now - 1 && Math.abs(this.zoomShown - zoomShownBefore) > CUT.sameZoom) {
      this.cutAt = now;
      this.cutFrom.x = this.shown.x;
      this.cutFrom.y = this.shown.y;
      this.cutFrom.w = this.shown.w;
      this.cutFrom.h = this.shown.h;
    }
    this.cameraAt(state, 1, this.shown);
    this.shownTick = now;
    // The shake: what is left of it after this tick, before the tick's own jolts.
    this.traumaBefore = this.traumaNow;
    this.traumaNow *= this.shakeKeeps;
    if (this.traumaNow < SHAKE.endShare) this.traumaNow = 0;
    // The ring of the fight under way, where it locked: remembered for the band's fade after the boss's death.
    const fight = state.boss;
    if (fight && fight.ring && fight.ring.locked && fight.stage === 'fight') {
      this.ringSeen = { id: fight.fight, x: fight.ring.x, y: fight.ring.y, r: fight.ring.r };
      this.ringDiedAt = -1;
    }
    for (const e of events) this.onEvent(state, e);
    if (this.ringSeen && this.ringDiedAt >= 0 && now - this.ringDiedAt >= this.bandFades) {
      this.ringSeen = null;
      this.ringDiedAt = -1;
    }

    // Marks whose life is spent, flashes that ended.
    let kept = 0;
    for (const fx of this.effects) if (now - fx.born < fx.life) this.effects[kept++] = fx;
    this.effects.length = kept;
    for (const [id, at] of this.flashAt) if (now - at >= this.flashEvery) this.flashAt.delete(id);

    // Where each hazard's tell began: the tick it was first seen. One that left is forgotten.
    const hazards = state.hazards;
    for (const [id] of this.hazardSeen) if (!hazardPresent(hazards, id)) this.hazardSeen.delete(id);
    for (const h of hazards) if (!this.hazardSeen.has(h.id)) this.hazardSeen.set(h.id, now);
    // A boss's slam or crush: his hazard that turns live at this tick. A warning hurts nothing and shakes nothing.
    for (const id of this.hazardLive) if (!hazardPresent(hazards, id)) this.hazardLive.delete(id);
    for (const h of hazards) {
      if (h.phase !== 'live' || this.hazardLive.has(h.id)) continue;
      this.hazardLive.add(h.id);
      if (h.owner === 'boss' && !isWarning(h)) this.jolt(slamShakeL(this.shakeBy, h.class));
    }
  }

  /**
   * A jolt of so many L. PICK (game-plan/BALANCE-feel.md l.177: "trauma clamped at `1.0` so stacked weapon
   * procs never blur danger marks" gives the ceiling and not how two jolts meet): the larger of the shake in
   * flight and the new jolt stands, and they are not summed, so a crowd hit on every tick shakes as one light
   * hit does and never climbs to the ceiling.
   */
  private jolt(amountL: number): void {
    const trauma = Math.min(this.shakeBy.traumaMax, amountL / this.shakeBy.maxL);
    if (trauma > this.traumaNow) this.traumaNow = trauma;
  }

  private onEvent(state: State, e: SimEvent): void {
    const r = state.rider.pos;
    switch (e.type) {
      case 'enemyHit': {
        // The flash lasts its own length from the hit that began it; a later hit never holds it, and begins
        // the body's next flash only when the rest of kinds.ts (hitFlashMostPerS) has passed.
        if (!this.flashAt.has(e.id) || e.tick - this.flashAt.get(e.id)! >= this.flashEvery) this.flashAt.set(e.id, e.tick);
        const slot = state.build.weapons.findIndex((w) => w.item === e.weapon);
        this.add('trace', String(slot < 0 ? 0 : slot), e.tick, this.life.trace, r.x, r.y, e.pos.x, e.pos.y, 0, 0, 0, false);
        this.add('spark', '', e.tick, this.life.spark, e.pos.x, e.pos.y, 0, 0, this.loose, 0, 0, false);
        // PICK (game-plan/BALANCE-feel.md l.177, "Light weapon hits apply `0.03 to 0.05 L`", says not which hit
        // takes which end; the event names no weight of a weapon): a plain hit the low end, a crit the high end.
        this.jolt(e.crit ? this.shakeBy.lightMaxL : this.shakeBy.lightMinL);
        const big = this.bigHit(state, e.id, slot, e.crit);
        if (this.numbered(big)) this.number(state, e.id, e.tick, e.pos.x, e.pos.y, Math.max(1, Math.round(e.amount)), e.crit, big);
        break;
      }
      case 'bossKilled':
        if (this.ringSeen && this.ringSeen.id === e.fight) this.ringDiedAt = e.tick;
        break;
      case 'enemyKilled': {
        const body = enemyById(state, e.id);
        this.add('burst', e.form, e.tick, this.life.burst, e.pos.x, e.pos.y, 0, 0, body ? body.radius : this.loose, 0, 0, false);
        break;
      }
      case 'riderHit':
        this.riderFlashUntil = e.tick + this.life.riderFlash;
        this.jolt(this.shakeBy.riderHitL);
        this.ring('riderHit', e.tick, r.x, r.y, this.riderR, true);
        break;
      case 'riderHealed':
        this.ring('heal', e.tick, r.x, r.y, this.riderR, true);
        break;
      case 'revived':
        this.ring('revive', e.tick, r.x, r.y, this.riderR, true);
        break;
      case 'levelEarned':
        this.ring('level', e.tick, r.x, r.y, this.riderR, true);
        break;
      case 'pickupCollected':
        this.ring(e.kind === 'gem' ? 'gem' : 'pickup', e.tick, e.pos.x, e.pos.y, this.loose, false);
        break;
      case 'chestDropped':
        this.ring('chest', e.tick, e.pos.x, e.pos.y, this.loose * RATIO.chest, false);
        break;
      default:
        break;
    }
  }

  /**
   * Whether a hit is a big hit (GAME-PLAN-settings.md l.38, `big_hits`: "crits, Smite hits, evolved hits and
   * boss hits"): a crit, a hit of a weapon past its base form, a hit on a boss's or a giant's body. PICK (the
   * same line names "Smite hits" too; the event enemyHit does not say a hit was a Smite, and gets its flag
   * with the contract's next revision): until then a Smite hit is big only when it is one of the other three.
   */
  private bigHit(state: State, enemyId: number, slot: number, crit: boolean): boolean {
    if (crit) return true;
    if (slot >= 0 && state.build.weapons[slot]!.form !== 'base') return true;
    const body = enemyById(state, enemyId);
    return body !== undefined && (body.form === 'boss' || body.form === 'giant');
  }

  /** Whether a hit gets a number (GAME-PLAN-settings.md l.38): `off` none; `all` every hit; `big_hits` the big ones. */
  private numbered(big: boolean): boolean {
    if (this.numbers === 'all') return true;
    if (this.numbers === 'off') return false;
    if (this.numbers !== 'big_hits') throw new Error(`The scene has no rule for damage_numbers "${this.numbers}"`);
    return big;
  }

  /**
   * A hit's number. One body wears one figure at a time. PICK (game-plan/BALANCE-feel.md l.153 to l.161 gives
   * the floors of the screen and says nothing of several numbers on one body; game-plan/GAME-PLAN-settings.md
   * l.38 says which hits get a number and not where they stand): a hit on a body whose figure still shows is
   * added to that figure, which starts its rise over again at the new hit's place; a big hit among them
   * keeps the figure a big hit's (gold and the larger size: research/round7/compose/look/hud/RULES.md rule 44). So the figure over a body is the damage of the blows since it last stood bare. Over a
   * body with a health bar the figure starts clear of the bar's top.
   */
  private number(state: State, enemyId: number, tick: number, x: number, y: number, amount: number, crit: boolean, big: boolean): void {
    const body = enemyById(state, enemyId);
    const lift = body && FORMS_WITH_HEALTH.includes(body.form) ? healthBarTop(body.form === 'namedElite', body.radius) : 0;
    for (const fx of this.effects) {
      if (fx.kind !== 'number' || fx.owner !== enemyId || tick - fx.born >= fx.life) continue;
      fx.value += amount;
      fx.born = tick;
      fx.x = x;
      fx.y = y;
      fx.lift = lift;
      if (crit) fx.flags |= FLAG.crit;
      if (big) fx.flags |= FLAG.big;
      return;
    }
    const fx = this.add('number', '', tick, this.life.number, x, y, 0, 0, this.loose, amount, (crit ? FLAG.crit : 0) | (big ? FLAG.big : 0), false);
    fx.owner = enemyId;
    fx.lift = lift;
  }

  private ring(look: RingLook, tick: number, x: number, y: number, size: number, follow: boolean): void {
    this.add('ring', look, tick, this.life.ring, x, y, 0, 0, size, 0, 0, follow);
  }

  private add(
    kind: EffectKind, look: string, born: number, life: number, x: number, y: number, x2: number, y2: number,
    size: number, value: number, flags: number, follow: boolean,
  ): Effect {
    // At the cap the oldest gives way: the list is in the order the marks were made.
    if (this.effects.length >= EFFECT_CAP) this.effects.shift();
    const fx: Effect = { kind, id: this.nextEffectId++, look, born, life, x, y, x2, y2, size, value, flags, follow, owner: -1, lift: 0 };
    this.effects.push(fx);
    return fx;
  }

  // -------------------------------------------------------------------------------------------------
  // The list: changes nothing a later picture depends on

  private item(kind: ItemKind, id: number, x: number, y: number, size: number): DrawItem {
    let it = this.pool[this.used];
    if (!it) {
      it = blankItem();
      this.pool.push(it);
    }
    this.used++;
    it.kind = kind; it.id = id; it.x = x; it.y = y; it.size = size;
    it.x2 = 0; it.y2 = 0; it.size2 = 0; it.angle = 0; it.arc = 0; it.facing = 1; it.look = ''; it.form = ''; it.t = 0; it.value = 0; it.flags = 0;
    this.out.push(it);
    return it;
  }

  /**
   * The camera at a picture: the rules' view (State.view), with no offset of the scene's own. Between two
   * ticks it lies between the view of the tick before and the view of this one, as every body lies between
   * its `prev` and its `pos`. Where the model was not shown both ticks (a first picture, a state shown by
   * hand) it is the state's view as it stands.
   */
  private cameraAt(state: State, a: number, cam: Camera): void {
    const now = state.clock.tick;
    const view = state.view;
    const to = this.viewNow;
    const from = this.viewBefore;
    const between = to !== null && from !== null && to.tick === now && to.x === view.x && to.y === view.y && to.w === view.w && to.h === view.h;
    cam.x = between ? lerp(from.x, view.x, a) : view.x;
    cam.y = between ? lerp(from.y, view.y, a) : view.y;
    cam.w = between ? lerp(from.w, view.w, a) : view.w;
    cam.h = between ? lerp(from.h, view.h, a) : view.h;
    if (!this.reduceMotion || to === null || to.tick !== now) return;
    // Reduce motion: the zoom never eases in the picture.
    if (this.easing === 'back' && this.held) {
      // Through the ease back the picture holds the rectangle of the tick before it began, and steps to the
      // rules' view at the tick the ease back ends (the manager's point 7 of Dec 2, 2026, 9:39 PM MT: the
      // step back is "at the tick the ease back would end").
      cam.x = this.held.x;
      cam.y = this.held.y;
      cam.w = this.held.w;
      cam.h = this.held.h;
      return;
    }
    // The window at 1.00x times the zoom the cut shows.
    cam.w = view.base.w * this.zoomShown;
    cam.h = view.base.h * this.zoomShown;
    if (this.easing === 'out' && this.goalFits && state.boss && state.boss.ring) {
      // The cut out shows the end of the ease at once (work/CAMERA.md rule 4): the ring's centre, which is
      // the knight until the lock, at the middle of the HUD-clear rectangle, so the picture's centre is
      // that moved up by half the top strip at the zoom shown. Where the ring does not fit, the rules' centre.
      const ring = state.boss.ring;
      const rider = state.rider;
      cam.x = ring.locked ? ring.x : lerp(rider.prev.x, rider.pos.x, a);
      cam.y = (ring.locked ? ring.y : lerp(rider.prev.y, rider.pos.y, a)) - (view.base.hudTop * this.zoomShown) / 2;
    }
  }

  /** The tick of the last cut, -1 for none. */
  get cutTick(): number {
    return this.cutAt;
  }

  /**
   * How much of the picture before a cut still shows, from 1 at the cut to 0 when the cross-fade has run
   * (GAME-PLAN-settings.md l.96, the Reduce Motion column: "Instant camera cut or 0.20 s cross-fade"; the
   * lead's pick of Dec 2, 2026, 9:45 PM MT: the cross-fade, at both steps). By the tick and the picture's
   * `alpha`, never a clock. 0 where no cut is in flight.
   */
  cutFade(state: State, alpha: number): number {
    if (this.cutAt < 0 || this.cutFades <= 0) return 0;
    const t = (state.clock.tick + clamp01(alpha) - this.cutAt) / this.cutFades;
    return t < 0 || t >= 1 ? 0 : 1 - t;
  }

  /**
   * The things to draw, in order. `alpha`, from 0 to 1, places every body between its `prev` and its `pos`.
   * The list and its items are the model's own and are used again by the next call: copy what you keep.
   * `beforeCut`: the picture before the last cut, for the cross-fade: everything at the end of the tick
   * before this one (`alpha` 0), in the rectangle that tick showed. It is a pure reading of the state and of
   * the model's memory, so the fade is the same whatever pictures were drawn before it.
   */
  list(state: State, alpha: number, beforeCut = false): readonly DrawItem[] {
    const a = beforeCut ? 0 : clamp01(alpha);
    const now = state.clock.tick;
    this.used = 0;
    this.out.length = 0;

    const rider = state.rider;
    const rx = lerp(rider.prev.x, rider.pos.x, a);
    const ry = lerp(rider.prev.y, rider.pos.y, a);
    const cam = this.camera;
    if (beforeCut) {
      cam.x = this.cutFrom.x;
      cam.y = this.cutFrom.y;
      cam.w = this.cutFrom.w;
      cam.h = this.cutFrom.h;
    } else this.cameraAt(state, a, cam);
    // The shake: the scene's own, laid over the rules' view and never into it. Reduce motion takes its own
    // share of the slider, the plan's 0 (game-plan/BALANCE-feel.md l.178, "sets `screen_shake_pct = 0`"; the
    // data's reduce_motion_screen_shake_pct). PICK (l.177 gives the roll its ceiling
    // and the jolts no roll of their own): the roll takes the same share of its ceiling as the move does. The
    // way it points is a noise of the tick, between two ticks as every body is.
    const shake = this.shake;
    const trauma = lerp(this.traumaBefore, this.traumaNow, a) * (this.reduceMotion ? this.shakeBy.reduceShare : this.shakeBy.share);
    shake.amplitudeL = trauma * this.shakeBy.maxL;
    shake.x = shake.amplitudeL * lerp(noise(now - 1, SHAKE.streamX), noise(now, SHAKE.streamX), a);
    shake.y = shake.amplitudeL * lerp(noise(now - 1, SHAKE.streamY), noise(now, SHAKE.streamY), a);
    shake.roll = trauma * this.shakeBy.maxRad * lerp(noise(now - 1, SHAKE.streamRoll), noise(now, SHAKE.streamRoll), a);
    const halfW = cam.w / 2;
    const halfH = cam.h / 2;
    // What a shake can bring into the picture past the view's edge: its move, and its roll about the centre
    // (an angle this small sweeps no more than itself times the way to a corner, which is under halfW + halfH).
    const reach = shake.amplitudeL + trauma * this.shakeBy.maxRad * (halfW + halfH);
    const seen = (x: number, y: number, size: number): boolean =>
      Math.abs(x - cam.x) <= halfW + reach + size * RATIO.cull && Math.abs(y - cam.y) <= halfH + reach + size * RATIO.cull;

    const ground = this.item('ground', 0, cam.x, cam.y, 0);
    ground.x2 = cam.w + 2 * reach;
    ground.y2 = cam.h + 2 * reach;

    for (const p of state.field.props) {
      if (!seen(p.pos.x, p.pos.y, p.radius)) continue;
      this.item('prop', p.id, p.pos.x, p.pos.y, p.radius).look = propLook(p.kind);
    }

    // A boss's ring. In the warning: faint, with the knight. Locked: the wall rises from the tick the warning
    // ended (PICK, game-plan/ENEMIES-bosses.md l.83, "rises in 0.5 s at the end of the warning": the rise
    // begins at the lock, when the ring has its place, and not before it). The boss dead: the band alone,
    // fading, at the place the scene last saw the ring locked.
    const fight = state.boss;
    if (this.ringSeen && this.ringDiedAt >= 0) {
      const it = this.item('arena', this.ringSeen.id, this.ringSeen.x, this.ringSeen.y, this.ringSeen.r);
      it.form = 'dead';
      it.t = this.bandFades > 0 ? clamp01((now + a - this.ringDiedAt) / this.bandFades) : 1;
    } else if (fight && fight.ring && fight.stage !== 'dead') {
      const it = this.item('arena', fight.fight, fight.ring.x, fight.ring.y, fight.ring.r);
      it.form = fight.stage;
      if (fight.ring.locked) {
        it.flags |= FLAG.set;
        it.t = this.wallRises > 0 ? clamp01((now + a - fight.warningUntil) / this.wallRises) : 1;
      }
    }

    // Hazards under the bodies: every tell, and every strike that is no shot.
    for (const h of state.hazards) if (h.phase !== 'spent' && !isShot(h)) this.hazard(h, now, a, false);
    if (fight) this.wallMarks(state, fight, now, a);

    for (const g of state.field.gems) {
      if (!seen(g.pos.x, g.pos.y, this.loose)) continue;
      this.item('gem', g.id, g.pos.x, g.pos.y, this.loose).look = gemLook(g.tier);
    }
    for (const c of state.field.coins) {
      if (!seen(c.pos.x, c.pos.y, this.loose)) continue;
      this.item('coin', c.id, c.pos.x, c.pos.y, this.loose).look = coinLook(c.gold);
    }
    for (const p of state.field.pickups) {
      if (!seen(p.pos.x, p.pos.y, this.loose)) continue;
      this.item('pickup', p.id, p.pos.x, p.pos.y, this.loose).look = pickupLook(p.kind);
    }
    for (const c of state.field.chests) {
      if (c.opened || !seen(c.pos.x, c.pos.y, this.loose)) continue;
      const it = this.item('chest', c.id, c.pos.x, c.pos.y, this.loose);
      it.form = c.source;
      if (c.touched) it.flags |= FLAG.set;
    }

    // Bodies by their y, the farther first; two at one y in id order.
    const bodies = this.bodies;
    bodies.length = 0;
    for (const e of state.enemies) if (!e.gone) bodies.push(e);
    bodies.sort((p, q) => lerp(p.prev.y, p.pos.y, a) - lerp(q.prev.y, q.pos.y, a) || p.id - q.id);
    for (const e of bodies) {
      const x = lerp(e.prev.x, e.pos.x, a);
      const y = lerp(e.prev.y, e.pos.y, a);
      if (!seen(x, y, e.radius)) continue;
      const it = this.item('enemy', e.id, x, y, e.radius);
      it.look = bodyLook(e.body).id;
      it.form = e.form;
      // PICK (src/sim/contract/types.ts l.335 on: an enemy holds a speed and no facing, where the rider holds
      // one at l.230): a body faces the way it moves; one that stands faces the rider.
      const toward = e.vel.x !== 0 ? e.vel.x : rx - x;
      it.facing = toward < 0 ? -1 : 1;
      if (FORMS_WITH_HEALTH.includes(e.form)) it.value = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 0;
      const flashed = this.flashAt.get(e.id);
      if (flashed !== undefined && now - flashed < this.life.flash) it.flags |= FLAG.flash;
      if (e.stunUntil > now) it.flags |= FLAG.stunned;
      if (e.slowMult < 1) it.flags |= FLAG.slowed;
      if (!e.targetable) it.flags |= FLAG.untargetable;
      if (e.carriesGold) it.flags |= FLAG.carriesGold;
      if (fight && fight.open && fight.enemyId === e.id) it.flags |= FLAG.open;
    }

    const r = this.item('rider', 0, rx, ry, this.riderR);
    r.size2 = MOUNT_HALF_LENGTH_L;
    r.facing = rider.facing;
    r.value = rider.maxHp > 0 ? clamp01(rider.hp / rider.maxHp) : 0;
    if (this.riderFlashUntil > now) r.flags |= FLAG.flash;
    if (rider.hp <= 0) r.flags |= FLAG.down;

    // Shots over the rider.
    for (const h of state.hazards) if (h.phase !== 'spent' && isShot(h)) this.hazard(h, now, a, true);

    // The scene's own marks, in the order they began; the numbers last, on top of all.
    for (const fx of this.effects) if (fx.kind !== 'number') this.effect(fx, now, a, rx, ry);
    for (const fx of this.effects) if (fx.kind === 'number') this.effect(fx, now, a, rx, ry);

    return this.out;
  }

  /**
   * The entry marks of a boss's call on the ring wall (ENEMIES-bosses.md l.628, card G1: "six points of the
   * ring wall"), shown from the call's tell to the end of its strike, as warnings: helpers enter there, the
   * marks themselves hurt nobody. PICK (src/sim/contract/types.ts, BossFight.own: the contract gives the scene
   * no word for the marks): they are read from the boss module's own bag, by the three keys of
   * src/sim/boss/index.ts l.56 to l.64 (`marks`, `attack` 'warcry', `hazard`), on the lead's word that the
   * marks are to be seen; a bag of another form shows no mark and stops nothing. A need of the contract.
   */
  private wallMarks(state: State, fight: BossFight, now: number, alpha: number): void {
    const marks = fight.own['marks'];
    if (fight.own['attack'] !== 'warcry' || !Array.isArray(marks)) return;
    const id = fight.own['hazard'];
    let call: Hazard | null = null;
    for (const h of state.hazards) if (h.owner === 'boss' && h.id === id && h.phase !== 'spent') call = h;
    if (!call) return;
    let t = 1;
    if (call.phase === 'tell') {
      const from = this.hazardSeen.get(call.id) ?? now;
      const span = call.liveAt - from;
      t = span > 0 ? clamp01((now + alpha - from) / span) : 1;
    }
    for (let k = 0; k < marks.length; k++) {
      const m = marks[k];
      if (m === null || typeof m !== 'object' || Array.isArray(m)) continue;
      const x = m['x'];
      const y = m['y'];
      if (typeof x !== 'number' || typeof y !== 'number') continue;
      const it = this.item('warning', k, x, y, this.riderR);
      it.look = warningLook('circle');
      it.form = call.phase;
      it.t = t;
    }
  }

  private hazard(h: Hazard, now: number, alpha: number, shot: boolean): void {
    const s = h.shape;
    let it: DrawItem;
    if (s.kind === 'circle') {
      it = this.item('hazard', h.id, s.x, s.y, s.r);
    } else if (s.kind === 'capsule') {
      if (shot) {
        // A shot: the capsule runs from where it was to where it is, so its head lies between the two.
        it = this.item('shot', h.id, lerp(s.x0, s.x1, alpha), lerp(s.y0, s.y1, alpha), s.r);
        it.x2 = s.x0;
        it.y2 = s.y0;
      } else {
        it = this.item('hazard', h.id, s.x0, s.y0, s.r);
        it.x2 = s.x1;
        it.y2 = s.y1;
      }
    } else if (s.kind === 'sector') {
      it = this.item('hazard', h.id, s.x, s.y, s.rOuter);
      it.size2 = s.rInner;
      it.angle = s.dir;
      it.arc = s.halfAngle;
    } else if (s.kind === 'ring') {
      it = this.item('hazard', h.id, s.x, s.y, s.rOuter);
      it.size2 = s.rInner;
    } else {
      throw new Error(`The scene has no row for the hazard shape "${(s as { kind: string }).kind}" (hazard ${h.id}, ${h.attack})`);
    }
    it.form = h.phase;
    if (!shot && isWarning(h)) {
      // The warning of an event (the director's ground mark): it deals nothing and is drawn as a notice.
      it.kind = 'warning';
      it.look = warningLook(s.kind);
      if (s.kind === 'ring') {
        // The ring's open gap: its bearing, and half its arc at the ring's middle (the gap's width over the radius).
        const gapDir = h.own['gapDir'];
        const gapL = h.own['gapL'];
        const mid = (s.rInner + s.rOuter) / 2;
        if (typeof gapDir === 'number' && typeof gapL === 'number' && mid > 0) {
          it.angle = gapDir;
          it.arc = Math.min(Math.PI, gapL / 2 / mid);
        }
      }
    } else {
      it.look = hazardLook(s.kind, h.class);
    }
    if (h.phase === 'tell') {
      const from = this.hazardSeen.get(h.id) ?? now;
      const span = h.liveAt - from;
      it.t = span > 0 ? clamp01((now + alpha - from) / span) : 1;
    } else {
      it.t = 1;
    }
  }

  private effect(fx: Effect, now: number, alpha: number, rx: number, ry: number): void {
    const t = clamp01((now - fx.born + alpha) / fx.life);
    const it = this.item(fx.kind, fx.id, fx.follow ? rx : fx.x, fx.follow ? ry : fx.y, fx.size);
    it.x2 = fx.x2;
    it.y2 = fx.y2;
    it.look = fx.look;
    it.t = t;
    it.value = fx.value;
    it.flags = fx.flags;
    it.size2 = fx.lift;
  }
}

/** A shot: a live capsule that is spent by its first landed hit. It flies over the bodies. */
function isShot(h: Hazard): boolean {
  return h.phase === 'live' && h.once && h.shape.kind === 'capsule';
}

function hazardPresent(hazards: readonly Hazard[], id: number): boolean {
  for (const h of hazards) if (h.id === id) return true;
  return false;
}
