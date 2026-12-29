import type { WorldSink } from '../contracts/world';
import { settingNumber, settingWord } from '../data/index';
import { skylordOwn, type SkylordOwn } from '../sim/boss/skylord';
import { HOT_SLAB_KEY, hotSlabOwn, SLAB_SHARD } from '../sim/boss/skylord-la6';
import type { State, Vec } from '../sim/contract/index';
import { frameInfo } from './sheets/pack';

type Smoke = Pick<WorldSink, 'add' | 'now'> & Partial<Pick<WorldSink, 'picture'>>;
const puff = 'fx-steel/puff-1', ember = 'fx-cinder/cinder';
const reach = settingNumber('ember_wyrm.slab_vent_range_L');
const need = settingNumber('ember_wyrm.slab_break_hits');
const hz = settingNumber('sim_step_hz');
const charcoal = 0x302229, slag = 0xb3562a, fire = 0xff943c, hot = 0xffdf94;

function canVent(role: SkylordOwn, wyrm: Vec, block: Vec): boolean {
  return role.air !== 'ground' && role.phase !== 'strike' &&
    Math.hypot(wyrm.x - block.x, wyrm.y - block.y) <= reach;
}

// Harmless, uneven curls, never a solid lane. Rise above the basalt first,
// then bend toward the collar. Only a successful shatter gets a full column.
function smoke(sink: Smoke, base: Vec, collar: Vec, time: number, heat: number, burst: boolean, alpha: number) {
  const steps = burst ? 18 : 11;
  const drift = burst ? 1 : .19 + .16 * heat;
  const painted = sink.picture && frameInfo(puff);
  const sparks = burst && sink.picture && frameInfo(ember);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Even a Wyrm south of the slab must not pull the plume down into
    // the floor. Rise first, then hook the vent back to its collar.
    const bend = drift * t * t * t;
    const curl = Math.sin(9 * t - time * 4);
    const x = base.x + (collar.x - base.x) * bend + (.045 + .075 * t) * curl;
    const dy = collar.y - base.y;
    const y = base.y + (burst ? dy : Math.min(0, dy)) * bend - (burst ? 3.4 : 1.8) * t * (1 - bend);
    const r = (burst ? .22 + .18 * t : .075 + .043 * heat) * (1 + .15 * curl);
    const a = alpha * (1 - .61 * t);
    if (painted && sink.picture) {
      sink.picture(puff, x, y, r * 2.68, r * 3.3, 0, slag, a * .82, .5, .5);
      sink.picture(puff, x - .18 * r, y, r * 1.16, r * 2, 0, fire, a, .5, .5);
    } else {
      sink.add('disc', x, y, r * 1.34, r * 1.65, 0, charcoal, a * .82);
      sink.add('disc', x, y, r, r * 1.32, 0, slag, a);
      sink.add('disc', x - .18 * r, y, r * .58, r, 0, fire, a);
    }
    if (burst && i % 2 === 0) {
      if (sparks && sink.picture) sink.picture(ember, x + r * curl, y, .15, .04, curl - Math.PI / 2, 0xffffff, a, .5, .5);
      else sink.add('box', x + r * curl, y, .04, .15, curl, hot, a);
    }
  }
}

/** Ashen Citadel, Shatter the Hot Slab. Under the combat marks, not another
 * hazard. The raised solid already paints the basalt and its molten seam. */
export function wyrmCounter(state: State, sink: Smoke): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[HOT_SLAB_KEY]) return;
  const role = skylordOwn(fight);
  const wyrm = state.enemies.find(e => e.id === fight.enemyId && !e.gone);
  if (!wyrm || !role) return;
  const now = sink.now ?? state.clock.tick;
  const still = state.options?.reduceMotion ?? settingWord('reduce_motion') === 'on';
  const time = still ? 0 : now / hz;
  const collar = { x: wyrm.pos.x, y: wyrm.pos.y - wyrm.radius * (role.air === 'ground' ? 1.3 : 2.4) };
  const distance = (b: Vec) => Math.hypot(wyrm.pos.x - b.x, wyrm.pos.y - b.y);
  for (const block of role.blocks) {
    if (block.part === undefined || now >= block.until) continue;
    const slab = hotSlabOwn(fight).slabs.find(s => s.block === block.id);
    if (!slab) continue;
    // A first-loop extension can keep these four real lines up longer.
    if (state.hazards.some(h => h.ownerId === wyrm.id && h.attack === SLAB_SHARD && h.phase !== 'spent' &&
      h.shape.kind === 'capsule' && Math.abs(Math.hypot(h.shape.x0 - block.x, h.shape.y0 - block.y) - block.r) < 1e-6)) continue;
    const ready = canVent(role, wyrm.pos, block);
    const heat = slab.hits / need;
    smoke(sink, block, collar, time, heat, false, ready ? 1 : .48);
  }

  // The role retains gone blocks. Join the shatter to the actual start tick
  // of the open stand, not a normal perch, a timeout or a distant break.
  const beat = role.inter;
  if (!fight.open || role.phase !== 'beat' || beat?.part !== 'stand' || now >= role.until) return;
  const age = (now - beat.began) / hz;
  if (age < 0 || age >= .55) return;
  const broken = role.gone?.find(b => b.at === beat.began && b.ended === 'shattered' && distance(b) <= reach);
  if (broken) smoke(sink, broken, collar, time, 1, true, still ? .78 : Math.min(1, (.55 - age) / .28));
}

// Weapon hits count from touchdown, even before the shards fire. Keep the
// coals on the rock itself, clear of all four lanes and the next swoop tell.
export function slabCoals(state: State, solid: number, sink: Smoke): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[HOT_SLAB_KEY]) return;
  const role = skylordOwn(fight);
  const block = role.blocks.find(b => b.solid === solid);
  if (!block || block.part === undefined || (sink.now ?? state.clock.tick) >= block.until) return;
  const slab = hotSlabOwn(fight).slabs.find(s => s.block === block.id);
  const wyrm = state.enemies.find(e => e.id === fight.enemyId && !e.gone);
  if (!slab || !wyrm) return;
  const ready = canVent(role, wyrm.pos, block);
  const left = need - slab.hits;
  const y = block.y - block.r * .72;
  const painted = sink.picture && frameInfo(ember);
  for (let i = 0; i < left; i++) {
    const x = block.x + (i - (left - 1) / 2) * block.r * .48;
    sink.add('disc', x, y, .092, .12, .25, charcoal, 1);
    if (painted && sink.picture) {
      // Keep the charcoal socket legible over the slab's own molten seam.
      sink.picture(ember, x, y, .21, .13, .25 - Math.PI / 2, !ready ? slag : left === 1 ? 0xffffff : fire, 1, .5, .5);
    } else sink.add('disc', x, y, .057, .084, .25, !ready ? slag : left === 1 ? hot : fire, 1);
  }
}
