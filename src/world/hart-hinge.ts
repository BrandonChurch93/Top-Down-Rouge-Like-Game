import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import { cos, hypot, sin } from '../core/math';
import { settingNumber } from '../data/settings';
import type { RunnerOwn } from '../sim/boss/runner';
import type { CutoffOwn } from '../sim/boss/runner-la2';
import type { BossFight, Enemy, Vec } from '../sim/contract/index';
import { frameInfo } from './sheets/pack';

export type HartHinge = 'latched' | 'ready' | 'open';

export function hartHinge(fight: BossFight | null, body: Enemy, now: number, rider: Vec): HartHinge | undefined {
  if (!fight?.ring || fight.enemyId !== body.id || body.gone) return undefined;
  const link = fight.own['runner.la2'] as unknown as Readonly<CutoffOwn> | undefined;
  const runner = fight.own['runner'] as unknown as Readonly<RunnerOwn> | undefined;
  if (!link || !runner || runner.leaving || now < link.from || now >= link.until) return undefined;
  if (link.hinge) return 'open';
  // Match the Runner's side test, not the sprite facing or the arrow at
  // the row's end. Only the hit seam can actually release the clasp.
  const { x, y } = body.pos;
  const dx = rider.x - x, dy = rider.y - y;
  const ux = cos(runner.head), uy = sin(runner.head);
  const across = ux * dy - uy * dx;
  const inside = ux * (fight.ring.y - y) - uy * (fight.ring.x - x);
  return across * inside > 0 && Math.abs(across) > Math.abs(ux * dx + uy * dy)
    && hypot(dx, dy) <= settingNumber('hart.cutoff.range_L') ? 'ready' : 'latched';
}

const INK = 0x1d140e, GOLD = 0xd89a39, LIT = 0xffedab;

export function paintHartHinge(item: WorldItem & { readonly hartHinge?: HartHinge | undefined },
  sink: WorldSink, key: string, x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const state = item.hartHinge;
  if (!state || item.look !== 'enemy_la2_reliquary_hart' || item.deadAt !== undefined || item.state === 'dying') return;
  // Chest on the 320 x 238 cuts. The latch can release before the Hart
  // actually kneels, so follow the displayed pose, not the earned flag.
  const tell = key.endsWith('_tell'), strike = key.endsWith('_strike'), kneel = key.endsWith('_open');
  const u = w * ((kneel ? 225 : tell ? 239 : 234) / 320 - .5);
  const v = h * ((kneel ? 90 : tell ? 60 : strike ? 67 : 44) / 238 - 1);
  const share = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from))) : 0;
  const cx = x + u * Math.cos(rot) - v * Math.sin(rot) + share * (bend?.dx ?? 0);
  const cy = y + u * Math.sin(rot) + v * Math.cos(rot) + share * (bend?.dy ?? 0);
  const face = Math.sign(w), size = Math.abs(w);
  const turn = rot + face * (kneel ? .82 : tell ? .38 : strike ? -.14 : 0);
  const pin = size * .036;
  if (state === 'open') {
    const lid = turn + face * .98;
    const lx = cx - face * Math.cos(lid) * size * .067;
    const ly = cy - face * Math.sin(lid) * size * .067;
    sink.add('box', cx, cy, size * .136, pin, turn, INK, 1);
    sink.add('box', lx, ly, size * .15, pin * 1.35, lid, INK, 1);
    sink.add('box', lx, ly, size * .13, pin * .8, lid, GOLD, 1);
    sink.add('box', lx, ly, size * .095, pin * .23, lid, LIT, 1);
  }
  const r = state === 'ready' ? pin * 1.4 : pin;
  sink.add('disc', cx, cy, r, r, 0, INK, 1);
  sink.add('disc', cx, cy, r * .73, r * .73, 0, state === 'ready' ? LIT : GOLD, 1);
  sink.add('box', cx, cy, r * .42, r * .86, turn, state === 'ready' ? GOLD : INK, 1);
}

// The five linked discs remain solid after the rider hits the hinge.
// Never draw a connecting vine past an end, or a kept, already-gone disc.
export function paintBramble(item: WorldItem, sink: WorldSink): void {
  if (item.what !== 'bramble' || item.form === 'foot' || item.brokenAt !== undefined) return;
  const { x, y, size: r } = item;
  // A disc raised under the horse lets it leave once. Keep the broken
  // contour until that disc blocks re-entry, without fading its neighbours.
  if (item.state === 'passing') {
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      sink.add('sector', x, y, r, r, angle, INK, .6, .39, .79);
      sink.add('sector', x, y, r * .94, r * .94, angle, 0xc3ac65, .6, .35, .9);
    }
    const sprig = 'arena-la2/rim_0';
    if (frameInfo(sprig)) sink.picture(sprig, x, y, r * .885, r * 1.18, 0, 0xffffff, .35, .5, .5);
    return;
  }
  sink.add('disc', x, y, r, r, 0, INK, 1);
  if (frameInfo('arena-la2/rim_0')) {
    // Fan the Weald hedge out from a shared root ball. The farthest
    // painted corner stays inside the collider, even at the escape end.
    sink.add('disc', x, y, r * .93, r * .93, 0, 0x444536, 1);
    for (let i = 0; i < 4; i++) {
      const angle = item.id * 2.4 + i * Math.PI / 2;
      const frame = 'arena-la2/rim_' + ((item.id + 3*i) & 7);
      sink.picture(frame, x + cos(angle)*r*.29, y + sin(angle)*r*.29,
        r*.885, r*1.18, angle + Math.PI/2, 0xffffff, 1, .5, .5);
    }
    return;
  }
  sink.add('disc', x, y, r * .92, r * .92, 0, 0x424524, 1);
  for (let i = 0; i < 9; i++) {
    const a = item.id * 2.4 + i * Math.PI * 2 / 9;
    const px = x + Math.cos(a) * r * .64, py = y + Math.sin(a) * r * .64;
    sink.add('tri', px, py, r * .61, r * .31, a + .45, INK, 1);
    sink.add('tri', px, py, r * .41, r * .16, a + .45, 0xd3b176, 1);
  }
  for (let i = 0; i < 4; i++) {
    const a = item.id * 1.3 + i * 2.4;
    const bx = x - Math.cos(a) * r * .25, by = y - Math.sin(a) * r * .25;
    const radius = r * (.72 - i * .055);
    sink.add('sector', bx, by, radius, radius, a, INK, 1, 1.73, .56);
    sink.add('sector', bx, by, radius * .91, radius * .91, a, i % 2 ? 0x916338 : 0x808042, 1, 1.63, .72);
    sink.add('sector', bx, by, radius * .87, radius * .87, a - .57, 0xc3ac65, 1, .43, .88);
  }
}
