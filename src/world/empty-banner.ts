import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import type { BossFight, Enemy } from '../sim/contract/index';
import type { BannerAuraOwn } from '../sim/boss/warlord-la6';
import type { WarlordOwn } from '../sim/boss/warlord';
import { ticksOf } from '../sim/contract/ticks';
import { settingNumber } from '../data/settings';
import { FLAG } from './sheets/words';

export type EmptyBanner =
  | { aura: BannerAuraOwn['aura']; progress: number; smoke: boolean; ring?: BossFight['ring'] }
  | { guarded: boolean; haste: boolean };

export function emptyBanner(fight: BossFight | null, body: Enemy, now: number): EmptyBanner | undefined {
  const link = fight?.own['warlord.la6'] as unknown as Readonly<BannerAuraOwn> | undefined;
  if (!link || !fight || body.gone || body.hp <= 0) return undefined;
  const role = fight.own['warlord'] as unknown as Readonly<WarlordOwn> | undefined;
  if (!role) return undefined;
  if (body.id !== fight.enemyId) {
    if (!role.guards.some(g => g.id === body.id)) return undefined;
    // Protection is measured from the planted standard, not the Marshal.
    const guarded = (body.takenMult ?? 1) < 1;
    const haste = role.hasted.some(g => g.id === body.id && g.until > now);
    return guarded || haste ? { guarded, haste } : undefined;
  }
  const spent = link.out === role.loop;
  const smoke = spent && role.phase === 'beat' && role.inter?.part === 'stand' && fight.open;
  if (link.aura === 'off' && !smoke) return undefined;
  const progress = spent || link.aura !== 'ash' ? 0
    : Math.min(1, link.empty / ticksOf(settingNumber('marshal.isolate_s')));
  return { aura: link.aura, progress, smoke, ring: fight.ring };
}

export function paintEmptyBanner(item: WorldItem & { readonly emptyBanner?: EmptyBanner | undefined },
  sink: WorldSink, key: string, x: number, y: number, w: number, h: number, rot: number, ax: number, ay: number,
  bend?: PictureBend): void {
  const mark = item.emptyBanner;
  if (!mark || item.deadAt !== undefined || item.state === 'dying') return;
  if ('haste' in mark) {
    const shape = sink.shapeOf;
    if (!shape) return;
    const d = Math.max(.025, (sink.pixelL ?? 0) * 1.5);
    const rim = (offset: number, ink: number) => {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        shape.call(sink, key, x + offset * Math.cos(a), y + offset * Math.sin(a), w, h, rot,
          ink, .86, ax, ay);
      }
    };
    // Strike the Standard and Empty the Banner remove protection, not haste.
    // Show both until the guard loses the amber protection layer.
    if (mark.guarded && mark.haste && (item.look.startsWith('enemy_la1_') || item.look.startsWith('enemy_la6_'))) {
      rim(2.4 * d, 0xe8a941);
    }
    rim(d, mark.haste ? 0xffefb2 : 0xe8a941);
    return;
  }
  const quiet = (item.flags & FLAG.reduceMotion) !== 0 || sink.flashing === 'off';
  const now = quiet ? 0 : (sink.now ?? 0);
  if (mark.aura !== 'off') {
    const r = settingNumber('marshal.aura_radius_L'), ash = mark.aura === 'ash';
    const colour = ash ? 0xbab8b5 : 0xffb64a;
    // At the gate most of the circle lies beyond the spikes. Run the
    // whole isolation count along the arc the guards can actually cross.
    let start = -Math.PI / 2, span = 2 * Math.PI;
    const wall = mark.ring;
    if (wall?.locked) {
      const dx = wall.x - item.x, dy = wall.y - item.y, d = Math.hypot(dx, dy);
      if (d > 0 && d + r > wall.r) {
        const half = Math.acos(Math.max(-1, Math.min(1, (d*d + r*r - wall.r*wall.r) / (2*d*r))));
        start = Math.atan2(dy, dx) - half;
        span = 2 * half;
      }
    }
    const count = Math.round(span / (Math.PI / 8));
    const step = span / Math.max(1, count);
    for (let i = 0; i < count; i++) {
      const lit = i < mark.progress * count;
      const alpha = ash && !quiet ? .78 + .12 * Math.sin(now * .32 + i * 2.4) : .9;
      sink.add('sector', item.x, item.y, r, r, start + (i + .5) * step,
        lit ? 0xeceae7 : colour, alpha, step * .34, lit ? .968 : .982);
    }
    // FX9-5: keep the ally pennant with the bearer. At the gate the
    // southern edge of the aura runs through the arena spikes.
    const side = Math.sign(w);
    const staff = x + w * .34, top = y - h * .77;
    const way = side < 0 ? Math.PI : 0;
    sink.add('box', staff, top + .12, .055, .38, 0, 0x241c1b, 1);
    sink.add('tri', staff + side * .17, top + .08, .38, .28, way, 0x241c1b, 1);
    sink.add('tri', staff + side * .15, top + .08, .26, .17, way, colour, 1);
  }
  if (mark.smoke) {
    // Both 214 x 320 kneeling cuts have the crossbar at (147, 74),
    // above the bend's top row. The cloth is painted; its smoke isn't.
    const open = key.endsWith('_open');
    const u = w * (open ? 147/214 - ax : .22), v = h * (open ? 74/320 - ay : -.89);
    const sx = x + u * Math.cos(rot) - v * Math.sin(rot) + (bend?.dx ?? 0);
    const sy = y + u * Math.sin(rot) + v * Math.cos(rot) + (bend?.dy ?? 0);
    // Empty the Banner: a curl every 0.20 s, starting on the snuff beat.
    const age = quiet ? 0 : Math.max(0, now - (item.stateSince ?? now));
    const phase = (age / ticksOf(.2)) % 1;
    for (let i = 0; i < 4; i++) {
      const t = (i + phase) / 4, size = h * (.14 + .16*t);
      sink.picture('fx-steel/puff-3', sx + w*.07*Math.sin(7*t), sy - h*.36*t,
        size, size*.93, Math.sign(w)*t, 0x332e31, .95*(1-t), .5, .5);
    }
  }
}
