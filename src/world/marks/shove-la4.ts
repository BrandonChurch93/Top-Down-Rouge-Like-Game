import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la4-giant-sandstone-golem/shove-strike-1';
const ink = 0x100e10, mortar = 0x62382f, rose = 0xc88060, ochre = 0xedae7b;
const iron = 0x514b4b, steel = 0xb89f87;

export function shoveLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  // Square the forearm into the stamp. The cone painter owns all travel.
  const brace = (1 - Math.max(0, Math.min(1, t))) ** 3;
  const turn = angle - .19*brace;
  const c = span*Math.cos(turn), s = span*Math.sin(turn);
  const part = (shape: 'disc'|'box', u: number, v: number, w: number, h: number,
    colour: number, tilt = 0) =>
    sink.add(shape, x + u*c - v*s, y + u*s + v*c, w*span, h*span, turn + tilt, colour, 1);

  // The indigo cuff stays behind the dome, not across the hitting face.
  part('box', -.29, .035, .28, .26, ink, -.07);
  part('box', -.29, .035, .22, .17, 0x373853, -.07);
  const art = frameInfo(strike);
  if (sink.part && art && art.w === 196 && art.h === 155) {
    // Shield and gripping fingertips only, (139,3)..(196,104). Keep the
    // leading rim at the same reach as the dome below, even while bracing.
    const scale = .92*span/101;
    const hw = 28.5*scale, hh = 50.5*scale;
    const centre = .364 - hw/span;
    const px = x + centre*c, py = y + centre*s;
    if (!cutting(sink, px, py, Math.hypot(hw, hh))) {
      sink.part(strike, px, py, art.w*scale, art.h*scale, turn, 0xffffff, 1,
        167.5/art.w, 53.5/art.h, false, px-hw, py-hh, px+hw, py+hh);
      return;
    }
  }

  // Pictures bypass cuts. Keep the trimmable shield at cover or without art.
  part('disc', .055, 0, .309, .467, ink);
  part('disc', .055, 0, .264, .426, mortar);
  part('disc', .092, -.014, .213, .39, rose);
  part('disc', .124, -.112, .141, .245, ochre);
  part('box', .02, -.025, .029, .74, mortar, -.13);
  part('box', .187, -.025, .025, .59, mortar, -.19);

  // Three iron bindings rake upward across the rose stone in shove-strike-1.
  for (const row of [-1, 0, 1]) {
    const v = row*.253, width = row ? .432 : .568;
    const tilt = -.24 + row*.075;
    part('box', .055, v, width, .103, ink, tilt);
    part('box', .055, v, width-.036, .061, iron, tilt);
    for (const side of [-1, 1]) {
      const d = side*(width/2-.065);
      part('disc', .055+d*Math.cos(tilt), v+d*Math.sin(tilt), .022, .022, steel);
    }
  }
  // Block knuckles wrapped over the trailing lip.
  for (const i of [-1, 0, 1]) {
    const u = -.22 + .03*brace + (i === 0 ? .014 : 0);
    part('box', u, i*.094, .183, .105, ink, .07);
    part('box', u, i*.094, .128, .062, rose, .07);
  }
}
