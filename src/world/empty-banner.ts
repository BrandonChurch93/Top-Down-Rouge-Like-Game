import type { WorldItem, WorldSink } from '../contracts/world';
import type { BossFight, Enemy } from '../sim/contract/index';
import type { BannerAuraOwn } from '../sim/boss/warlord-la6';
import type { WarlordOwn } from '../sim/boss/warlord';
import { ticksOf } from '../sim/contract/ticks';
import { settingNumber } from '../data/settings';
import { FLAG } from './sheets/words';

export type EmptyBanner =
  | { aura: BannerAuraOwn['aura']; progress: number; smoke: boolean }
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
  return { aura: link.aura, progress, smoke };
}

export function paintEmptyBanner(item: WorldItem & { readonly emptyBanner?: EmptyBanner | undefined },
  sink: WorldSink, key: string, x: number, y: number, w: number, h: number, rot: number, ax: number, ay: number): void {
  const mark = item.emptyBanner;
  if (!mark || item.deadAt !== undefined || item.state === 'dying') return;
  if ('haste' in mark) {
    // One contour even when both effects apply: haste pales the guard gold.
    if (!sink.shapeOf) return;
    const d = Math.max(.025, (sink.pixelL ?? 0) * 1.5);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      sink.shapeOf(key, x + d * Math.cos(a), y + d * Math.sin(a), w, h, rot,
        mark.haste ? 0xffefb2 : 0xe8a941, .86, ax, ay);
    }
    return;
  }
  const quiet = (item.flags & FLAG.reduceMotion) !== 0 || sink.flashing === 'off';
  const now = quiet ? 0 : (sink.now ?? 0);
  if (mark.aura !== 'off') {
    const r = settingNumber('marshal.aura_radius_L'), ash = mark.aura === 'ash';
    const colour = ash ? 0xbab8b5 : 0xffb64a;
    // The ash brightens segment by segment. Never fill the gaps or floor.
    const step = Math.PI / 8;
    for (let i = 0; i < 16; i++) {
      const lit = i < mark.progress * 16;
      const alpha = ash && !quiet ? .78 + .12 * Math.sin(now * .32 + i * 2.4) : .9;
      sink.add('sector', item.x, item.y, r, r, (i + .5) * step - Math.PI / 2,
        lit ? 0xeceae7 : colour, alpha, step * .34, lit ? .968 : .982);
    }
    const foot = item.y + r;
    sink.add('box', item.x, foot - .12, .042, .32, 0, 0x382f25, 1);
    sink.add('tri', item.x + .13, foot - .19, .24, .16, 0, colour, 1);
  }
  // Both dedicated opening cuts already paint the doused cloth and smoke.
  if (mark.smoke && !key.endsWith('_open')) {
    // Follow the banner side of the mirrored field cut through its kneel.
    const u = w * .22, v = -h * .89;
    const sx = x + u * Math.cos(rot) - v * Math.sin(rot);
    const sy = y + u * Math.sin(rot) + v * Math.cos(rot);
    for (let i = 0; i < 5; i++) {
      const t = (now / ticksOf(1) + i / 5) % 1, radius = h * (.039 + .04 * t);
      sink.add('disc', sx + h * .038 * Math.sin(8 * t), sy - h * .29 * t,
        radius, radius * .85, 0, i % 2 ? 0x393735 : 0x211f21, .9 * (1 - t));
    }
  }
}
