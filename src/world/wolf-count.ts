import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import type { Enemy, State } from '../sim/contract/index';
import { makerOf } from '../sim/contract/maker';
import { warlordOwn } from '../sim/boss/warlord';
import { BROKEN_HUNT_COUNT, BROKEN_HUNT_COUNT_KEY, huntOwn } from '../sim/boss/warlord-la2';

type Count = 1 | 2;

// W1 plants the newly called wolves at the rim through recovery. Older
// survivors must not replay their entry when the next pack is called.
export function thaneEntry(fight: NonNullable<State['boss']>, wolf: Enemy, now: number): number | undefined {
  if (fight.stage !== 'fight' || !fight.own[BROKEN_HUNT_COUNT_KEY]) return;
  const call = warlordOwn(fight);
  if (call.attack !== 'call' || call.phase !== 'recovery' || call.from !== wolf.spawnTick ||
      now >= call.until || !huntOwn(fight).faced.some(g => g.id === wolf.id)) return;
  return (now - call.from) / (call.until - call.from);
}

// The empty lane between wolves is not enough: only the first recovery
// accepts a counter, and the hit blanks the count before the pose changes.
export function huntHand(fight: NonNullable<State['boss']>): WorldItem['huntHand'] {
  if (fight.stage !== 'fight' || fight.open || !fight.own[BROKEN_HUNT_COUNT_KEY]) return;
  const hunt = huntOwn(fight), role = warlordOwn(fight);
  if (hunt.blank || hunt.loop !== role.loop || role.phase !== 'beat' ||
      role.inter?.name !== BROKEN_HUNT_COUNT) return;
  return hunt.counted.length === 1 && role.inter.part === 'recovery' ? 'interrupt' : 'held';
}

// The lane disappears before the glove can be hit. The count keeps its owner.
export function orderedWolf(fight: NonNullable<State['boss']>): number {
  return huntOwn(fight).counted.at(-1) ?? -1;
}

// Both tell cuts share the free glove at (195,310). Move its painted claws
// as a unit and taper the pull to zero before the staff, muzzle and knees.
const palm = 195/423, wrist = 310/510;
export function commandGlove(angle: number | undefined, w: number, h: number, rot: number,
  bend?: PictureBend, counterRadius?: number): PictureBend {
  const reach = h * .078;
  let du = angle === undefined ? 0 : Math.cos(angle - rot) * reach / w;
  let dv = angle === undefined ? 0 : Math.sin(angle - rot) * reach / h;
  // The stride is over. Bring the offered palm inside the Thane's hurt
  // circle, even if the wolf died and there is no longer an aim to follow.
  if (counterRadius !== undefined) {
    const u = palm - .5 + du, v = wrist - 1 + dv;
    const distance = Math.hypot(w * u, h * v);
    const inset = Math.max(0, counterRadius - h * .04);
    if (distance > inset) {
      du += u * (inset / distance - 1);
      dv += v * (inset / distance - 1);
    }
  }
  const points = [];
  for (const y of [0, 220, 293, 310, 329, 409, 510]) {
    for (const x of [0, 94, 174, 195, 218, 307, 423]) {
      const hand = x >= 174 && x <= 218 && y >= 293 && y <= 329;
      points.push({ u: x/423, v: y/510, du: hand ? du : 0, dv: hand ? dv : 0 });
    }
  }
  return { ...(bend ?? { from: 0, to: 0, dx: 0, dy: 0 }), pins: { columns: 7, points } };
}

export function paintHuntHand(sink: WorldSink, x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const pin = bend?.pins?.points.find(p => p.u === palm && p.v === wrist);
  const u = w * (palm - .5 + (pin?.du ?? 0)), v = h * (wrist - 1 + (pin?.dv ?? 0));
  const weight = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (h*(wrist-1)-bend.from)/(bend.to-bend.from))) : 0;
  const cx = x + u*Math.cos(rot) - v*Math.sin(rot) + weight*(bend?.dx ?? 0);
  const cy = y + u*Math.sin(rot) + v*Math.cos(rot) + weight*(bend?.dy ?? 0);
  const unit = Math.max(h/68, sink.pointL ?? 0, sink.pixelL ?? 0);
  for (let i = 0; i < 4; i++) {
    const a = rot + i * Math.PI/2;
    const px = cx + 6*unit*Math.cos(a), py = cy + 6*unit*Math.sin(a);
    sink.add('box', px, py, 4.8*unit, 2.8*unit, a, 0x171115, 1);
    sink.add('box', px, py, 3.6*unit, 1.6*unit, a, 0xfff1ce, 1);
  }
}

// A guard can die, have no room for its lane, or lose its turn when the
// Thane is interrupted. Only a laid lane confirms the next counted wolf.
export function wolfCut(state: State, wolf: Enemy) {
  const fight = state.boss;
  if (!fight || fight.stage !== 'fight' || !fight.own[BROKEN_HUNT_COUNT_KEY] ||
      wolf.gone || wolf.hp <= 0) return;
  const hunt = huntOwn(fight);
  if (hunt.blank) return;
  const index = hunt.counted.indexOf(wolf.id);
  if (index !== 0 && index !== 1) return;
  const lane = state.hazards.find(h => h.owner === 'boss' && h.attack === BROKEN_HUNT_COUNT &&
      h.phase !== 'spent' && makerOf(h) === wolf.id);
  if (!lane) return;
  const count: Count = index === 0 ? 1 : 2;
  return { count, lane, from: warlordOwn(fight).from };
}

export function wolfCount(state: State, wolf: Enemy): Count | undefined {
  return wolfCut(state, wolf)?.count;
}

// A hit can spend the bite before the paws land. Keep the physical
// follow-through and skid on the count's clock, never the spent mark.
export function wolfFollowThrough(fight: NonNullable<State['boss']>, wolf: Enemy) {
  if (wolf.gone || wolf.hp <= 0 || !huntHand(fight) || orderedWolf(fight) !== wolf.id) return;
  const role = warlordOwn(fight), cut = huntOwn(fight).cut;
  const phase = role.inter?.part;
  if (!cut || (phase !== 'strike' && phase !== 'recovery')) return;
  return { state: phase === 'strike' ? 'strike' : 'recover', from: role.from, until: role.until,
    dx: cut.x1 - cut.x0, dy: cut.y1 - cut.y0 } as const;
}

// Four toes and one broad pad. Stagger a pair behind the shoulder,
// clear of the feet and of the Cut-in lane projecting from them.
export function paintWolfCount(item: WorldItem & { readonly wolfCount?: Count | undefined },
  sink: WorldSink, width: number, height: number): void {
  const count = item.wolfCount;
  if (!count || item.look !== 'enemy_la2_dire_wolf' || item.deadAt !== undefined) return;
  const unit = Math.max(.034, (sink.pointL ?? 0) * 1.5, (sink.pixelL ?? 0) * 1.5);
  for (let i = 0; i < count; i++) {
    const x = item.x - item.facing * (width / 2 + (i ? 13 : 4.5) * unit);
    const y = item.y - height * .85 - i * 3 * unit;
    for (const outline of [true, false]) {
      const ink = outline ? 0x171115 : 0xfff1ce;
      const edge = outline ? .66 : 0;
      function pad(u: number, v: number, rx: number, ry: number, angle: number): void {
        sink.add('disc', x + unit*u, y + unit*v, unit*(rx + edge), unit*(ry + edge), angle, ink, 1);
      }
      pad(0, 1.15, 2.15, 1.6, 0);
      for (const side of [-1, 1]) {
        pad(side * .96, -2.12, .76, 1.1, side * .16);
        pad(side * 2.59, -.94, .72, 1, side * .52);
      }
    }
  }
}
