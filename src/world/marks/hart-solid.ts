import type { WorldItem, WorldSink } from '../../contracts/world';
import { kitCardNumber, settingNumber } from '../../data/index';
import type { RunnerOwn } from '../../sim/boss/runner';
import type { CutoffOwn } from '../../sim/boss/runner-la2';
import { ticksOf } from '../../sim/contract/ticks';
import type { BossFight } from '../../sim/contract/types';

const LINK = 'Bramble Cutoff';

// A legal link replaces R1 hazards with pending solids. Read only this
// tell's discs; paintBramble owns the whole footprint from the raise tick.
export function hartSeeds(fight: BossFight | null, now: number) {
  if (fight?.stage !== 'fight') return [];
  const link = fight.own['runner.la2'] as unknown as CutoffOwn | undefined;
  if (!link || now >= link.from) return [];
  const own = fight.own['runner'] as unknown as RunnerOwn | undefined;
  if (!own || own.phase !== 'tell' || own.attack !== 'caltrop' || own.until !== link.from || now < own.from) return [];
  // Match the dry snap: first-loop extra time holds the final key.
  const duration = Math.min(own.until - own.from, ticksOf(kitCardNumber('R1', 'Tell', 'time_s')));
  const t = Math.min(1, (now - own.from) / duration);
  return own.solids.filter(s => s.from === link.from && s.solid === undefined).map((s, i) => ({
    id: -1 - i, x: s.x, y: s.y, size: s.r, look: 'solid', shape: 'circle', form: 'tell',
    card: LINK, t, liveAt: s.from, endAt: s.until,
  }));
}

// Broken tan rim is laid separately. Never fill the disc or imply damage.
export function hartHusk(it: WorldItem, sink: WorldSink): void {
  if (it.card !== LINK || it.look !== 'solid' || it.form !== 'tell' || it.shape !== 'circle') return;
  const open = it.t >= settingNumber('tell_last_key_share');
  const r = it.size;
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * .4 + it.id * 1.3;
    const d = r * (open ? .39 : .18);
    const x = it.x + d * Math.cos(a), y = it.y + d * Math.sin(a);
    const turn = a + (open ? .45 : 1.15);
    sink.add('tri', x, y, r * .54, r * .33, turn, 0x1d140e, 1);
    sink.add('tri', x, y, r * .34, r * .17, turn, i % 2 ? 0x808042 : 0xd3b176, 1);
  }
}
