import type { WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { frameInfo } from './sheets/pack';
import { hypot } from '../core/math';
import { settingNumber, settingWord } from '../data/index';
import { bombardierOwn } from '../sim/boss/bombardier';
import { FALSE_MOORINGS_KEY, mooringsOwn, type Pocket } from '../sim/boss/bombardier-la3';
import type { State } from '../sim/contract/index';
import { NEUTRAL } from './marks/numbers';

type Ground = Pick<WorldSink, 'add' | 'now' | 'pointL'> & Pick<PictureSink, 'part'>;
const smoke = 'fx-censer/curls-inked';
const radius = settingNumber('ferryman.pocket_radius_L');
const outset = settingNumber('mark_paint_outset_L');
const hz = settingNumber('sim_step_hz');
const turn = Math.PI * 2;

/** Harmless until the role lays a real warning. Leave the whole disk unfilled. */
function bubbles(sink: Ground, p: Pocket, time: number, width: number, touched: boolean): void {
  for (let i = 0; i < 12; i++) {
    const angle = turn * i / 12;
    sink.add('sector', p.x, p.y, radius, radius, angle, NEUTRAL.outer, 0.91, 0.166, 1 - width / radius);
    const r = radius - width * 0.3;
    sink.add('sector', p.x, p.y, r, r, angle, NEUTRAL.inner, 0.94, 0.148, 1 - width * 0.4 / r);
  }
  gasBubbles(sink, p, time, width, touched);
}

function gasBubbles(sink: Ground, p: Pocket, time: number, width: number, touched: boolean, gulp?: number): void {
  for (let i = 0; i < 3; i++) {
    const a = turn * i / 3 + 0.5;
    const bob = Math.sin(time * 4 + a);
    const swell = touched ? 1.7 : 1;
    // Draw in from both sides of a rider standing over the lid. Keep
    // the boil below the landing fill and leave its closing line intact.
    const spread = gulp === undefined ? swell : 3.9 - 2.5 * gulp;
    const x = p.x + Math.cos(a) * 0.23 * spread;
    const y = p.y + Math.sin(a) * 0.16 * spread - bob * 0.046 * swell;
    const r = (i === 1 ? 0.16 : 0.105) * (1 + bob * 0.15) * swell;
    sink.add('disc', x, y, r + width * 0.24, r + width * 0.24, 0, NEUTRAL.outer, 0.93);
    sink.add('disc', x, y, r, r, 0, gulp !== undefined ? 0xc2ef62 : touched ? 0xb3de4c : 0x719c81, 0.92);
    sink.add('disc', x - 0.28 * r, y - 0.35 * r, r * 0.32, r * 0.32, 0, NEUTRAL.inner, 1);
  }
}

// Only the lid with a released warning vents. The second lid has its own
// clock, even while the first one's puff is still crossing the trench.
export function marshVent(state: Pick<State, 'boss' | 'options' | 'clock'>, id: number, sink: Ground): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[FALSE_MOORINGS_KEY]) return;
  const p = mooringsOwn(fight).pockets.find(pocket => pocket.id === id);
  const now = sink.now ?? state.clock.tick;
  if (!p || p.state !== 'vented' || now < p.liveAt || now >= p.endAt) return;
  const still = state.options?.reduceMotion ?? (settingWord('reduce_motion') === 'on');
  const t = still ? .45 : (now - p.liveAt) / (p.endAt - p.liveAt);
  const alpha = 1 - t ** 3;
  const art = sink.part && frameInfo(smoke);
  // Lift the jar gas in a short curling column inside the danger rim.
  for (const side of [-1, 1, 0]) {
    const x = p.x + side * radius * (.23 + .13 * t);
    const y = p.y - radius * (side ? .17 * t : .12 + .43 * t);
    const r = radius * (side ? .21 : .27) * (1 - .28 * t);
    if (sink.part && art && art.w === 334 && art.h === 333) {
      // Only the top curl of the common smoke wheel, never a second ring.
      const px = 2 * r / 90;
      sink.part(smoke, x, y, art.w * px, art.h * px, side * .48 - .16,
        side ? 0x90c05f : 0xc2ef62, alpha, .5, 34.5 / art.h, false,
        x - r, y - 34.5 * px, x + r, y + 34.5 * px);
      continue;
    }
    sink.add('disc', x, y, r, r, 0, 0x161312, alpha);
    sink.add('disc', x, y, r*.88, r*.88, 0, 0x405543, alpha);
    sink.add('disc', x, y - .12*r, r*.75, r*.72, 0, 0xb3de4c, alpha);
    sink.add('disc', x - .24*r, y - .48*r, r*.31, r*.15, -.5, 0xf4ffce, alpha);
  }
}

/** False Moorings (LA3): draw on the arena floor, before hazards and bodies.
 * The random turn and which lids still work belong to the fight, not the view. */
export function marshCounter(state: Pick<State, 'boss' | 'options' | 'clock' | 'hazards'>, sink: Ground): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.ring || !fight.own[FALSE_MOORINGS_KEY]) return;
  const { pockets, link } = mooringsOwn(fight);
  const blasts = bombardierOwn(fight).blasts;
  const now = sink.now ?? state.clock.tick;
  const still = state.options?.reduceMotion ?? (settingWord('reduce_motion') === 'on');
  const width = Math.min(0.15, Math.max(0.09, (sink.pointL ?? 0) * 4));
  for (const p of pockets) {
    if (p.state === 'fresh') {
      // The painted safety margin can cross a lid without touching it.
      // Match False Moorings' burst test, not the outset or the rolling lane.
      const touched = blasts.some(b => hypot(p.x - b.x, p.y - b.y) <= b.r + radius);
      bubbles(sink, p, still ? 0 : now / hz, width, touched);
    } else if (p.state === 'told' && now < p.liveAt) {
      const warning = state.hazards.find(h => h.id === p.id && h.phase === 'tell');
      const start = warning?.tellAt ?? warning?.mark?.from;
      if (start !== undefined && now >= start) {
        const gulp = still ? .4 : (now - start) / (p.liveAt - start);
        gasBubbles(sink, p, still ? 0 : now / hz, width, true, gulp);
      }
    }
    // A hit spends the one-shot ring immediately. Finish only its harmless
    // gas curl here; a still-live ring paints its own vent above the fill.
    if (p.state === 'vented' && p.id >= 0 && now >= p.liveAt && now < p.endAt &&
        !state.hazards.some(h => h.id === p.id && h.phase === 'live' && !h.seen)) {
      marshVent(state, p.id, sink);
    }
  }
  const a = pockets[link[0]!];
  const b = pockets[link[1]!];
  if (!a || !b) return;
  // The role consumes own.puff in the very tick it sends the second warning.
  // Read the recipient's recorded cause so two direct hits never show a chain.
  const source = a.state === 'vented' ? a : b.state === 'vented' ? b : null;
  const partner = source === a ? b : a;
  // Once the puff arrives the source lid is gone. A silver spur from
  // the second warning into bare ground would point to a spent pocket.
  if (source && (partner.by !== 'trench' || partner.state === 'vented' || now >= source.endAt)) return;
  if (!source && a.state !== 'fresh' && b.state !== 'fresh') return;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) - 2 * radius;
  if (!(length > 0)) return;
  const angle = Math.atan2(dy, dx);
  const x = (a.x + b.x) / 2;
  const y = (a.y + b.y) / 2;
  sink.add('box', x, y, length, width * 1.65, angle, NEUTRAL.outer, 0.96);
  sink.add('box', x, y, length, width * 0.69, angle, NEUTRAL.inner, 1);
  if (!source) return;
  const t = (now - source.liveAt) / Math.max(1, source.endAt - source.liveAt);
  if (t < 0 || t >= 1) return;
  // The painted rings cover both ends of the trench. Keep the gas and
  // its smaller trailing bubbles between those rims, even on release.
  const room = length / 2 - outset - 1.6 * width;
  if (room <= 0) return;
  const dir = source === a ? angle : angle + Math.PI;
  const head = still ? 0 : (2 * t - 1) * room;
  for (let i = 0; i < 3; i++) {
    const along = head - i * width * 1.85;
    if (along < -room) break;
    const px = x + Math.cos(dir) * along, py = y + Math.sin(dir) * along;
    const r = width * (1.6 - .46 * i);
    sink.add('disc', px, py, r, r, 0, NEUTRAL.outer, .95);
    sink.add('disc', px, py, r * .76, r * .76, 0, 0xb3de4c, 1);
  }
}
