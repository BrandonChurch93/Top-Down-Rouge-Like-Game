// THE BOX OF A BODY AS IT IS LAID, asked from the rules' state alone (the screens' app builder's ask of Dec 9,
// 2026, 11:49 PM MT, on the lead's word to him on R48 (c): the box of a big body under the rows of slots and
// the boss's block is "the box read from what is laid, no typed number"; his words of the door: "for one
// enemy of the rules' state at this step, the box on the ground in L (left, right, top, low; y down) of the
// pictures the scene lays of him now: his own item by his painter at the key of his act, the contact shadow
// left out, and the ice of a Freeze on him where the rules show it; null where his pictures are not held").
// One door with no memory of a model: it lists nothing, keeps nothing between two askings but its own
// scratch, and asks one painter once (two where he is frozen).
//
// WHAT IT READS, as model.ts lists a living body (the loop of `bodies` there): the look and the form, a
// part's stand, the way he faces, his speed, his act (its state, its ticks, its card, its aim), the fight's
// pose, a boss's pose word, the further picture, the bits of the hold, the slow, the open stand. The item is
// laid at his place of this tick (Enemy.pos). The painter is handed the moment of the picture's first share:
// the state's tick, and a whole tick on while the gate is closed (model.ts, shareOf: a world that stands is
// drawn at the share STANDS_AT), and the caller's device pixel in L (0: no screen, nothing rounded to it).
//
// PICKS (rule 24; each is the door's and none moves the picture):
//  - NO MEMORY, so three things are the state's alone and may differ from the picture of a model that has
//    ridden the run: the side he faces is bodies.ts facingAtFirst (the model holds a turn for some ticks);
//    no hit is known (the lean of a flinch is not in the box); the first tick of a hold is this tick, and the
//    first tick of his pose and of the ice is not said. To undo: the door takes a model's BodyMoments.
//  - NO SHARE BETWEEN TWO TICKS: a picture laid between two steps lays him at most one step's stride back
//    from this place (Enemy.prev), and its key is at most one tick on. To undo: a share handed to the door.
//  - THE WHOLE FRAME turned about its anchor, its clear rim with it, as measure.ts boxOf takes it and as the
//    weapons' helper's test measures it: a frame's trim is the register's, which stands only where a pack is
//    entered. A picture laid at no strength is not counted; one laid less its foot (`cutFoot`) is counted
//    less its foot.
//  - THE CONTACT SHADOW is known by its frame, the one shared shadow of every body
//    (src/world/bodies/regular.ts, SHADOW_FRAME); a shape laid by code (`add`) is no picture and is not
//    counted, as in measure.ts. To undo: a word of the contract for a picture that lies on the ground.
//  - HIS STATUS MARKS other than the ice, his health mark, an elite's rim and ring, a hit's line are not his
//    body and are not in the box.
import type { PictureBend, WorldPainter, WorldShape, WorldSink } from '../../contracts/world';
import { bendBounds } from './bend';
import { lockLance } from '../../world/bodies/big/axis-lancer';
import { gateClosed } from '../../sim/contract/index';
import type { Enemy, State } from '../../sim/contract/index';
import { SHADOW_FRAME } from '../../world/bodies/regular';
import { lookFor } from '../../world/index';
import { BOSS_FORM, PART_FORM, POSE_UNDER, facingAtFirst, poseWord } from './bodies';
import { crankSpinOf } from './crank-wind';
import { FIRST_PICTURE, FLAG, FURTHER_PICTURE, LORD_ROLE, STATUS_FROZEN, asWorldItem, blankItem, bodyLook } from './kinds';
import type { DrawItem } from './kinds';

/** A box on the ground in L, y down the screen: `top` is the least y, `low` the greatest. */
export interface BodyBox { left: number; right: number; top: number; low: number }

/** A sink that keeps no part: the box of the pictures laid into it, the shared shadow left out. */
class Laid implements WorldSink {
  now = 0;
  pixelL = 0;
  any = false;
  left = 0;
  right = 0;
  top = 0;
  low = 0;

  add(_shape: WorldShape): void {
    // A shape is no picture: a coded shadow or a line lies flat and is not the body.
  }

  picture(frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, ax?: number, ay?: number, _add?: boolean, cutFoot?: number, bend?: PictureBend): void {
    if (frame === SHADOW_FRAME || sx === 0 || sy === 0 || !(alpha > 0)) return;
    const cut = cutFoot !== undefined && cutFoot > 0 ? cutFoot : 0;
    if (cut >= 1) return;
    if (bend && (bend.dx !== 0 || bend.dy !== 0)) {
      const b = bendBounds(bend, x, y, sx, sy, rot, ax, ay, cut);
      this.corner(b.x0, b.y0);
      this.corner(b.x1, b.y1);
      return;
    }
    const shareX = ax ?? 0.5;
    const shareY = ay ?? 0.5;
    // The frame about its anchor, before it is turned: a negative size mirrors it about the anchor, and the
    // foot that is cut is taken from the frame's own lower edge, before the mirror.
    const x0 = -shareX * sx;
    const x1 = (1 - shareX) * sx;
    const y0 = -shareY * sy;
    const y1 = (1 - cut - shareY) * sy;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    this.corner(x + x0 * c - y0 * s, y + x0 * s + y0 * c);
    this.corner(x + x1 * c - y0 * s, y + x1 * s + y0 * c);
    this.corner(x + x0 * c - y1 * s, y + x0 * s + y1 * c);
    this.corner(x + x1 * c - y1 * s, y + x1 * s + y1 * c);
  }

  private corner(x: number, y: number): void {
    if (!this.any) {
      this.left = x; this.right = x; this.top = y; this.low = y;
      this.any = true;
      return;
    }
    if (x < this.left) this.left = x;
    if (x > this.right) this.right = x;
    if (y < this.top) this.top = y;
    if (y > this.low) this.low = y;
  }
}

const laid = new Laid();
/** The door's own two items, written anew at every asking: the body's and the ice's. */
const own: DrawItem = blankItem();
const iceItem: DrawItem = blankItem();

/** An item of the door's as a blank one, of the kind and the body said. */
function anew(it: DrawItem, kind: DrawItem['kind'], e: Enemy): DrawItem {
  Object.assign(it, blankItem());
  it.kind = kind;
  it.id = e.id;
  it.x = e.pos.x;
  it.y = e.pos.y;
  it.size = e.radius;
  return it;
}

/** The three-tier banner becomes a separate enemy when planted. It still belongs to the same Warchief. */
export function dreadStandard(e: Enemy, fight: State['boss']): boolean {
  return e.form === PART_FORM && e.owner === 'boss' && fight?.stronger === true && fight.role === BOSS_FORM &&
    (e.parent === undefined || e.parent === fight.enemyId) && bodyLook(e.body).id === 'enemy_la1_skull_banner_warchief';
}

/** The body's item as the scene lists it of a state it holds no memory of (model.ts, the loop of `bodies`). */
function bodyItem(state: State, e: Enemy): DrawItem {
  const now = state.clock.tick;
  const fight = state.boss ?? null;
  const it = anew(own, 'enemy', e);
  it.look = bodyLook(e.body).id;
  it.form = e.form;
  if (e.form === PART_FORM) it.stand = e.stand;
  it.facing = facingAtFirst(e, state.rider.pos.x, e.pos.x);
  it.speed = Math.hypot(e.vel.x, e.vel.y);
  it.since = e.onScreenTick >= 0 ? e.onScreenTick : undefined;
  if (e.stunUntil > now) {
    it.flags |= FLAG.stunned;
    it.heldSince = now;
    it.heldUntil = e.stunUntil;
  }
  if (e.slowMult < 1) it.flags |= FLAG.slowed;
  if (!e.targetable) it.flags |= FLAG.untargetable;
  if (e.carriesGold) it.flags |= FLAG.carriesGold;
  if (fight && fight.open && fight.enemyId === e.id) it.flags |= FLAG.open;
  if (fight && fight.openIds !== undefined && fight.openIds.includes(e.id)) it.flags |= FLAG.open;
  if (e.tougher === true || dreadStandard(e, fight)) it.picture = FURTHER_PICTURE;
  else if (fight && fight.enemyId === e.id && fight.role === LORD_ROLE && fight.phase !== undefined && fight.phase > FIRST_PICTURE) it.picture = fight.phase;
  // A boss that is no lord, in its stronger form (kit/REQUESTS.md R164; model.ts, pictureOf).
  else if (fight && fight.enemyId === e.id && fight.role !== LORD_ROLE && fight.stronger === true) it.picture = FURTHER_PICTURE;
  if (e.form === BOSS_FORM) it.pose = poseWord(e.pose);
  if (fight && fight.enemyId === e.id) it.spin = crankSpinOf(fight);
  const act = e.act;
  if (act) {
    it.state = act.state;
    it.stateSince = act.since;
    it.until = act.until;
    it.card = act.card;
    if (act.dir.x !== 0 || act.dir.y !== 0) it.angle = Math.atan2(act.dir.y, act.dir.x);
  }
  if (fight && fight.pose !== undefined && fight.pose !== '' && (fight.enemyId === e.id || (fight.enemyIds !== undefined && fight.enemyIds.includes(e.id)))) it.state = fight.pose;
  if (it.look === 'enemy_la8_giant_dawn_lancer' && fight?.enemyId === e.id) lockLance(it, fight);
  return it;
}

function ask(painter: WorldPainter, it: DrawItem): void {
  painter(asWorldItem(it), laid);
}

/**
 * The box of the pictures the scene lays of the living body `e` of `state` at the state's own tick: his own
 * item by his painter, the contact shadow left out, and the ice where the rules show him frozen and he is
 * not under ground. Null where no painter answers his look and form, or it lays no picture of him (a pack
 * not entered, a stand-in): the caller keeps its own box then. `into` is written and given back. The state
 * is read and not changed. `pixelL`: one device pixel of the caller's window in L, for a painter that lays
 * to whole pixels (src/contracts/world.ts, WorldSink.pixelL); 0 or absent for no screen.
 */
export function laidBodyBoxOf(state: State, e: Enemy, into: BodyBox, pixelL = 0): BodyBox | null {
  const it = bodyItem(state, e);
  const painter = lookFor('enemy', it.look, it.form);
  if (!painter) return null;
  laid.any = false;
  // The picture's first share: 0 with the gate open, the whole tick while it is closed (model.ts, shareOf).
  laid.now = state.clock.tick + (gateClosed(state) ? 1 : 0);
  laid.pixelL = pixelL;
  ask(painter, it);
  if (!laid.any) return null;
  if (e.shown !== undefined && e.shown.includes(STATUS_FROZEN) && e.pose !== POSE_UNDER) {
    const st = anew(iceItem, 'status', e);
    st.look = STATUS_FROZEN;
    st.facing = it.facing;
    st.flags = it.flags;
    st.until = e.stunUntil;
    const icePainter = lookFor('status', st.look, st.form);
    if (icePainter) ask(icePainter, st);
  }
  into.left = laid.left;
  into.right = laid.right;
  into.top = laid.top;
  into.low = laid.low;
  return into;
}
