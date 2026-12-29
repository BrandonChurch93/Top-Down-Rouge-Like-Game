import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const monarch = 'enemy_la6_the_ashen_monarch';
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));
const bellows = 'A3. Bellows Close, The Ashen Monarch';
const outerOff = ticksOf(lordNumber(bellows, 'outerOff_s'));
const innerOn = ticksOf(lordNumber(bellows, 'innerOn_s'));
const draught = 'A7. Last Draught, The Ashen Monarch';
const firstOff = ticksOf(lordNumber(draught, 'firstOff_s'));
const secondOn = ticksOf(lordNumber(draught, 'secondOn_s'));
const sparks = ticksOf(lordNumber('A1. Furnace Lance, The Ashen Monarch', 'sparks_s'));
const iron = 0x140f10;
const rebound = ticksOf(lordNumber('A6. Hung Chain, The Ashen Monarch', 'diskOff_s'));

export function monarchAttack(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  if (it.look !== monarch || it.deadAt !== undefined || it.flags & (FLAG.open | FLAG.stunned | FLAG.leaving)) return;
  if (it.state === 'break' && it.picture === 2 && !it.card && it.flags & FLAG.untargetable &&
      key === 'field-la6/' + monarch + '_phase2' && it.stateSince !== undefined &&
      it.until !== undefined && sink.now !== undefined && sink.now >= it.stateSince && sink.now < it.until) {
    // Gate I: draw the slack between the raised fist and the lance grip
    // tight across the breastplate. No links on the retired floor lane.
    const age = sink.now - it.stateSince;
    const pull = it.flags & FLAG.reduceMotion ? 1 : Math.min(1, age / (2*gateKey));
    const c = Math.cos(rot), s = Math.sin(rot);
    const point = (t: number) => {
      const u = (196 - 67*t - 160)*w/320;
      const v = (12 + 58*t + 4*t*(1-t)*39*(1-pull) - 166)*h/166;
      const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
      return { x: x + u*c - v*s + k*(bend?.dx ?? 0), y: y + u*s + v*c + k*(bend?.dy ?? 0) };
    };
    let a = point(0);
    for (let i = 1; i <= 9; i++) {
      const b = point(i/9), dx = b.x-a.x, dy = b.y-a.y;
      const angle = Math.atan2(dy, dx), length = Math.hypot(dx, dy);
      const px = (a.x+b.x)/2, py = (a.y+b.y)/2, width = h*(i%2 ? .052 : .035);
      sink.add('box', px, py, length*1.2, width, angle, 0x20181a, 1);
      sink.add('box', px, py, length*.91, width*.55, angle, i%2 ? 0xffc36e : 0xcb753a, 1);
      a = b;
    }
    return;
  }
  const tell = it.state === 'tell';
  if (!tell && it.state !== 'strike') return;
  const lance = it.card === 'A1';
  const chain = it.card === 'A6' && (tell && it.hungDisk ? 'hang' : it.hungChain);
  const close = it.card === 'A3' && it.picture === 2;
  if (!lance && !chain && !close && it.card !== 'A7') return;
  const suffix = lance ? '_' : close || (chain && it.picture === 2) ? '_phase2_' : '_phase3_';
  if (!key.endsWith('/' + monarch + suffix + it.state)) return;
  const start = it.stateSince, end = it.until, now = sink.now ?? start;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const t = now - start, phase = t / (end - start);
  const quiet = !!(it.flags & FLAG.reduceMotion) || sink.flashing === 'off' || sink.flashing === 'reduced';
  const fire = quiet ? 0xf39843 : 0xffdb83;
  // The action canvases share a 508 x 264 footprint. Work inside the
  // painted metal, with the same stretch, lean and signed width as the cut.
  const sx = w/508, sy = h/264, scale = Math.min(Math.abs(sx), sy);
  const c = Math.cos(rot), s = Math.sin(rot);
  function seam(px: number, py: number, length: number, depth: number, angle: number, colour: number) {
    const u = (px - 254)*sx, v = (py - 264)*sy;
    const a = Math.atan2(sy*Math.sin(angle), sx*Math.cos(angle));
    // Each socket follows its own foot-relative row. The final bend is
    // already in world axes, including the mirrored shoulder recoil.
    const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v - bend.from)/(bend.to - bend.from))) : 0;
    sink.add('disc', x + c*u - s*v + k*(bend?.dx ?? 0), y + s*u + c*v + k*(bend?.dy ?? 0),
      length*scale, depth*scale, rot + a, colour, 1);
  }

  if (close) {
    // Draw the heat up the hanging links to the clenched fist. The stamp
    // and the wrist snap belong to separate fronts, never to the pullback.
    if (tell) {
      const links = quiet ? 5 : 1 + Math.floor(5*phase);
      for (let i = 0; i < links; i++) {
        seam(345 - i*2, 54 - i*7, 5, i % 2 ? 1.6 : 3, 1.3, 0xf39843);
      }
    } else if (t < outerOff) {
      const spread = quiet ? 1 : 1 - t/outerOff;
      for (let i = 0; i < 3; i++) {
        seam(201 + i*2, 253 - i*12, 11 + 6*spread, 3, -.04, 0xc13a11);
        seam(201 + i*2, 253 - i*12, 8 + 6*spread, 1.8, -.04, fire);
      }
    } else if (t >= innerOn) {
      const aperture = quiet ? 1 : (end - now)/Math.max(1, end - start - innerOn);
      for (let i = -1; i <= 1; i++) {
        seam(357 + i*10, 151 - i, 12, 5, 1.48, iron);
        seam(357 + i*10, 151 - i, 6 + 5*aperture, 3, 1.48, fire);
      }
    }
    return;
  }

  if (chain) {
    const disk = it.hungDisk;
    if (disk && chain !== 'lance') {
      // Socket on the painted chain, in the signed 320 x 166 atlas cut.
      const third = it.picture === 3;
      const u = ((tell ? (third ? 228 : 218) : (third ? 246 : 222)) - 160)*w/320;
      const v = ((tell ? (third ? 106 : 36) : (third ? 101 : 76)) - 166)*h/166;
      const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
      const ax = x + c*u - s*v + k*(bend?.dx ?? 0), ay = y + s*u + c*v + k*(bend?.dy ?? 0);
      // Follow tell-a6's descending cage, then strike-cinders' rebound.
      // Reduced motion seats the cage on the disk for both passes.
      const lift = it.flags & FLAG.reduceMotion ? 0
        : tell ? .3*(1-phase) : .1*Math.max(0, (t/rebound-.7)/.3);
      const dx = disk.x - ax, dy = disk.y - (.27 + lift)*.82*disk.r - ay;
      const links = Math.ceil(Math.hypot(dx, dy)/.21);
      const slack = tell && !quiet ? .32*(1-phase) : 0;
      const rider = sink.riderBox?.();
      for (let i = 1; i <= links; i++) {
        const p = (i-.5)/links;
        const px = ax + p*dx, py = ay + p*dy + 4*slack*p*(1-p);
        if (rider && px+.15 >= rider.x0 && px-.15 <= rider.x1 && py+.15 >= rider.y0 && py-.15 <= rider.y1) continue;
        const angle = Math.atan2(dy + 4*slack*(1-2*p), dx);
        const width = i%2 ? .077 : .05;
        sink.add('disc', px, py, .14, width, angle, iron, 1);
        sink.add('disc', px, py, .094, width*.46, angle, 0xad8056, 1);
      }
    }
    if (tell) return;
    // Phase III carries the blade flat across the hip, with the cage below its point.
    if (it.picture === 3) {
      if (chain === 'censer') seam(405, 179, 9, 6, 0, fire);
      else seam(438, 152, 21, 3, 0, fire);
    } else if (chain === 'censer') seam(357, 150, 9, 6, 0, fire);
    else seam(410, 64, 21, 3, -.43, fire);
    return;
  }

  if (lance) {
    // At a shortened rim stop the last sparks_s still belong to the censer.
    if (!tell && end - now <= sparks) {
      const aperture = quiet ? 1 : (end - now)/sparks;
      for (let i = -1; i <= 1; i++) {
        const px = 388 + i*9, py = 201 - i*3;
        seam(px, py, 12, 5, 1.2, iron);
        seam(px, py, 6 + 4*aperture, 3, 1.2, fire);
      }
      return;
    }
    // Successive spiral flutes catch fire from the gauntlet to the point.
    const charge = quiet || !tell ? 1 : Math.min(1, phase*1.25);
    const tip = tell ? 489 : 498, base = tell ? 202 : 313;
    const height = tell ? 124 : 146;
    const reach = (tip - base - 16)*charge + 16;
    const mid = base + reach/2;
    const row = height + (mid - base)*(tell ? 0.012 : 0.032);
    seam(mid, row, reach/2, 4, tell ? 0.012 : 0.032, 0xc13a11);
    seam(mid, row, reach/2, 2.4, tell ? 0.012 : 0.032, fire);
    for (let i = 0; i < 7; i++) {
      const px = base + (tip - base - 42)*i/7;
      if (px >= base + reach) break;
      const py = height + (px - base)*(tell ? 0.012 : 0.032);
      seam(px, py, 9, 3.5, 0.94, iron);
      seam(px + 2, py, 8, 2, 0.94, fire);
    }
    return;
  }

  // The cuirass is a split bellows. Its three pairs of overlapping plates
  // lift from the waist up twice, then exhaust under one shoulder at a time.
  // His left is canvas right before mirroring. Both banks shut in the pause.
  const breath = quiet ? 1 : Math.sin(Math.PI * ((phase*2) % 1));
  for (const side of [-1, 1]) {
    const active = side === 1 ? t < firstOff : t >= secondOn;
    const stroke = side === 1 ? t/firstOff : (t - secondOn)/Math.max(1, end - start - secondOn);
    for (let i = 0; i < 3; i++) {
      const lift = tell ? Math.max(0, Math.min(1, 1.5*breath - i*0.25))
        : active ? (quiet ? 1 : 1 - stroke*0.65) : 0;
      const px = 269 + side*(9 + i*1.8) - i*2;
      const py = 103 - i*10 + side*2;
      const tilt = -side*0.46;
      seam(px, py, 11 + i*2, 6.4, tilt, iron);
      if (lift > 0) {
        seam(px, py, 9 + i*2, 4.5*lift, tilt, 0xf06519);
        seam(px, py, 7 + i*2, 2.7*lift, tilt, fire);
      }
      seam(px, py - 4*lift, 10 + i*2, 1.7, tilt, 0x986347);
    }
  }
}
