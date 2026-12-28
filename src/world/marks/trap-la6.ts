import type { WorldSink } from '../../contracts/world';

// Ember Vault: one piece of jagged slag per striped patch. The two splayed
// feet catch first; the tall barb rocks back over the hot fracture.
export function trapLA6(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0 && t >= 0 && t <= 1)) return;
  const age = still ? .5 : t;
  const drop = Math.min(1, age / .04);
  const settle = Math.min(1, Math.max(0, (age - .04) / .06));
  const kick = 4 * settle * (1 - settle);
  const turn = -.32 * (1 - drop) + .14 * kick;
  const cy = y + r * (.085 - .22 * (1 - drop * drop) - .055 * kick);
  const ink = 0x160f10;

  function spike(angle: number, length: number, width: number, face: number): void {
    const a = angle + turn;
    const dx = Math.cos(a) * length * r, dy = Math.sin(a) * length * r;
    sink.add('tri', x + dx * .5, cy + dy * .5, length * r, width * r, a, ink, 1);
    sink.add('tri', x + dx * .43, cy + dy * .43, length * r * .72, width * r * .6, a, face, 1);
  }

  spike(-.62, .39, .23, 0xa54927);
  spike(2.77, .45, .25, 0x765d53);
  spike(.54, .42, .24, 0xd45221);
  spike(-1.72, .44, .27, 0xff822d);
  sink.add('box', x, cy, .23*r, .19*r, turn + .45, ink, 1);
  sink.add('box', x, cy, .14*r, .075*r, turn - .72, 0xffaa48, 1);
}
