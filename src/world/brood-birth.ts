import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { behaviourAttackNumber } from '../data/index';
import { enemyById, ticksOf, type State } from '../sim/contract/index';
import { noteBody } from './bodies/ice';
import { fieldPainter } from './bodies/field-motion';
import { regularClipTable } from './bodies/plan';
import { glamourCopy } from './bodies/glamour-copy';
import { frozenOf } from './bodies/regular';
import { splitWood } from './bodies/split-wood';
import { splitForge } from './bodies/split-forge';
import { splitLate } from './bodies/split-late';
import { lateBrood } from './late-brood';
import { warning } from './marks/paint';
import { frameInfo } from './sheets/pack';
import { usesToughField } from './sheets/levels';
import { FLAG } from './sheets/words';
import { isLateBirth, splitRiseTicks as riseTicks, splitFadeTicks } from './split-source';

const offspring = new Map([
  ['enemy_la2_bramble_pod', 'seed'],
  ['enemy_la3_leech_broodmother', 'enemy_la3_marsh_leech'],
  ['enemy_la4_sand_wraith', 'shade'],
  ['enemy_la5_frost_revenant', 'rime'],
  ['enemy_la6_ember_husk', 'enemy_la6_ash_thrall'],
  ['enemy_la7_glamour_changeling', 'mirror'],
  ['enemy_la8_shattered_idol', 'idol'],
]);
const fallTicks = ticksOf(regularClipTable().deathS);
const childGrace = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'childGrace_s'));
const residue = (age: number) => 1 - Math.min(1, Math.max(0, (age - riseTicks) / splitFadeTicks));

// S4 opens from behind the shoulders, leaving the face and planted feet
// of the local S3 cut intact. The two folds never leave the child.
function unfurl(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, child: string, open: number): void {
  const r = it.size;
  const pod = 'field-la2/enemy_la2_bramble_pod_strike';
  const frame = child === 'seed' && sink.part && frameInfo(pod);
  const lip = frame && frame.w === 185 && frame.h === 192 ? frame : null;
  const fold = (side: number, shape: 'diamond' | 'disc', dx: number, dy: number,
    length: number, width: number, tilt: number, skin: number, seam: number) => {
    const turn = side * (tilt + .68 * open);
    const x = it.x + side * r * dx + Math.sin(turn) * length * r * .72;
    const y = it.y - r * dy - Math.cos(turn) * length * r * .72;
    if (lip && sink.part) {
      // EN13-1's left husk carries its own thorns. Mirror the broken edge
      // inward, excluding both the kernels in the split and the root feet.
      const scale = length * r / 40;
      sink.part(pod, x, y, -side * lip.w * scale, lip.h * scale, turn, 0xffffff, 1,
        60 / lip.w, 78 / lip.h, false, x - 25 * scale, y - 40 * scale, x + 25 * scale, y + 40 * scale);
      return;
    }
    const scale = shape === 'diamond' ? 2 : 1;
    const cut = (w: number, h: number, tint: number) =>
      sink.add(shape, x, y, w * r * scale, h * r * scale, turn, tint, 1);
    cut(width, length, 0x100e12);
    cut(width * .75, length * .88, skin);
    cut(width * .24, length * .72, seam);
  };
  for (const s of [-1, 1]) {
    switch (child) {
      case 'seed': // Paired chestnut husk lips and their hooked thorns.
        fold(s, 'disc', .57, 1, .73, .34, .43, 0x97491e, 0xe49c50);
        if (!lip) fold(s, 'diamond', .84, 1.18, .48, .19, .08, 0x66311b, 0xffdf98);
        break;
      case 'enemy_la3_marsh_leech':
        fold(s, 'disc', .48, .78, .83, .39, .68, 0x504625, 0xe8b52c);
        break;
      case 'shade':
        fold(s, 'disc', .47, 1.24, .78, .27, .62, 0x463970, 0xf4d895);
        break;
      case 'rime':
        fold(s, 'diamond', .61, 1.42, 1.03, .31, .23, 0x296488, 0x82e6ff);
        break;
      case 'enemy_la6_ash_thrall':
        fold(s, 'diamond', .48, .63, .82, .38, 1.25, 0x62524a, 0xd6c4ab);
        break;
      case 'mirror':
        fold(s, 'diamond', .64, 1.06, .79, .42, .36, 0x433352, 0xdad1de);
        break;
      case 'idol':
        for (let i = 0; i < 3; i++)
          fold(s, 'disc', .8, 1.52 - i * .23, .99 - i * .11, .22, .23 + i * .32, 0x8d4721, 0xfac164);
        break;
    }
  }
}

/** The pod and its Briarlings share a catalogue id and a regular form.
 * Identify them by the birth record, not size: a tougher child's radius
 * also fits an intact pod. No guessed births where the cap refused one. */
export function broodBirth(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, state: State): boolean {
  if (it.kind === 'warning' && it.look === 'neutral' && it.form === 'tell' && it.shape === 'circle') {
    const h = state.hazards.find(mark => mark.id === it.id);
    if (h?.own['hand'] !== 'splitter.birth' || it.edges || it.line) return false;
    // The hand lays an effect:none circle with no printed mark. Give it
    // the existing spawn arcs, including their normal cuts at walls.
    warning({ ...it, mark: 'spot' }, sink);
    if (isLateBirth(h)) lateBrood(sink, it.x, it.y, it.size, it.t, 1, !!(it.flags & FLAG.reduceMotion));
    else if (it.t >= 2 / 3 && h.own['body'] === 'enemy_la6_ember_husk' && sink.shapeOf) {
      const tier = h.own['tough'] ? 'field-la6-tough/' : 'field-la6/';
      sink.shapeOf(tier + 'enemy_la6_ash_thrall', it.x, it.y, 1.14*it.size, .83*it.size,
        0, 0x1e130d, .86, .5, .5);
    } else if (it.t >= 2 / 3 && h.own['body'] === 'enemy_la3_leech_broodmother' && sink.shapeOf) {
      const tier = h.own['tough'] ? 'field-la3-tough/' : 'field-la3/';
      sink.shapeOf(tier + 'enemy_la3_marsh_leech', it.x, it.y, 1.34*it.size, .74*it.size,
        0, 0x1e130d, .86, .5, .5);
    } else if (it.t >= 2 / 3) sink.add('disc', it.x, it.y, it.size * 0.46, it.size * 0.23, 0, 0x1e130d, 0.72);
    return true;
  }
  if (it.kind !== 'enemy') return false;
  const child = offspring.get(it.look);
  if (!child) return false;
  const now = sink.now ?? state.clock.tick;
  const quiet = !!(it.flags & FLAG.reduceMotion);
  const parent = it.splitSource;
  if (parent) {
    // This is the original dead body. Keep its authored fall under the burst,
    // then only the husk remains. Never lay a second body at a birth point.
    const { x, y, tellAt, liveAt, height, tough } = parent;
    const t = Math.max(0, Math.min(1, (now - tellAt) / Math.max(1, liveAt - tellAt)));
    const fade = residue(now - liveAt);
    if (fade <= 0) return true;
    if (now < liveAt) fieldPainter(it.look)?.(it, sink);
    const split = it.look[8]! <= '3' ? splitWood : it.look[8]! <= '6' ? splitForge : splitLate;
    const twitch = !quiet && parent.form === 'elite' && t > .75 ? .065 * Math.sin(4 * Math.PI * (t - .75)) : 0;
    split(it.look, sink, x, y, height * (1 + twitch) * (quiet ? 1 : .58 + .42 * fade), quiet ? 1 : t, fade, tough);
    return true;
  }
  if (it.form !== 'regular') return false;
  // The dead and the cleared have no live AI. Zero means killed at birth,
  // not an adult. The scene holds the rise age fixed during death and ash.
  let age = it.splitterAge;
  if (age === undefined) {
    const brood = enemyById(state, it.id)?.ai['splitter'];
    if (!brood || typeof brood !== 'object' || Array.isArray(brood) ||
        brood['child'] !== true || typeof brood['bornAt'] !== 'number') return false;
    age = Math.max(0, (it.deadAt ?? now) - brood['bornAt']);
  }
  const late = it.lateBrood === true;
  const foot = it.lateFoot;
  if (foot && !it.clearedAt && now >= foot.at)
    lateBrood(sink, foot.x, foot.y, it.size, 1, residue(now - foot.at), quiet);
  const key = Math.floor((late ? 4 : 3) * age / riseTicks);
  const rise = key === 0 ? 0.44 : key === 1 ? 0.76 : 1;
  const fall = it.deadAt === undefined ? 0 : Math.max(0, now - it.deadAt) / fallTicks;
  if (fall >= 1) return true;
  if (late && key === 3 && it.deadAt === undefined && it.clearedAt === undefined)
    unfurl(it, sink, child, quiet ? 1 : 4 * age / riseTicks - 3);
  // Reuse both tiers and the real stride, hit and freeze keys where a
  // child has its own field cut. Shrink about the foot, not the centre.
  if (child.startsWith('enemy_')) {
    // The Thrall walks for .30 s after it stands but cannot graze yet.
    // Carry the neutral spawn arcs on its feet, not the abandoned circle.
    if (child === 'enemy_la6_ash_thrall' && it.deadAt === undefined && it.clearedAt === undefined &&
        age <= childGrace && enemyById(state, it.id)?.contact === false) {
      warning({ ...it, kind: 'warning', look: 'neutral', form: 'tell', shape: 'circle',
        mark: 'spot', t: quiet ? 1 : 1 - age / childGrace }, sink);
    }
    const paint = fieldPainter(child);
    if (paint) paint({ ...it, look: child, size: it.size * rise }, sink);
    return true;
  }
  // Match the regular field fall about the planted foot. On a field
  // clear the scene already crumples and fades every part via ashBy.
  const reach = rise * (1 - (quiet ? .12 : .57) * fall);
  const alpha = Math.min(1, (1 - fall) / .6);
  const step = it.deadAt === undefined && !quiet && age >= riseTicks && (it.speed ?? 0) > 0
    ? Math.sin((age - riseTicks) * Math.PI * 2 / riseTicks) : 0;
  const r = it.size, face = it.facing;
  const y = it.y - r * (reach + 0.1 * Math.abs(step));
  const ink = 0x21130e, bark = 0x66311b;
  const iced = frozenOf(it);
  const hit = (it.flags & (FLAG.flash | FLAG.hitTint)) !== 0 && sink.flashing !== 'off';
  const shell = iced ? 0x628090 : hit ? 0xd7995a : 0x97491e;
  const ridge = iced ? 0xc8e9ef : hit ? 0xffe6ab : 0xe49c50;
  const oval = (dx: number, dy: number, w: number, h: number, turn: number, rgb: number) =>
    sink.add('disc', it.x + face * dx * r, y + dy * r * reach, w * r, h * r * reach, face * turn, rgb, alpha);

  // The scene has already suppressed the copy's circle. Keep the hollow
  // carrier contour at its own point; never put a second child there.
  if (it.glamour) glamourCopy(it.glamour, sink, it.look, it.x, it.y, face * 2 * r, 2 * r * reach, 0, 0);
  sink.add('disc', it.x, it.y, r, 0.42 * r, 0, 0x101112, 0.48 * alpha);
  noteBody(sink, it.id, it.x, y, 2 * r, 2 * r * reach, alpha);
  if (child !== 'seed') {
    const dark = 0x141420;
    const glint = iced ? 0xbdefef : hit ? 0xffdec0 : 0xfff5d7;
    const idolLive = child === 'idol' && it.deadAt === undefined && it.clearedAt === undefined && enemyById(state, it.id)?.contact;
    if (child === 'idol' && sink.part) {
      // Keep only the parent's broken, gold-seamed helm. Mirror the outer
      // feather fan behind it, short of the Sentinel's shoulder and sword.
      const tier = usesToughField(it) ? 'field-la8-tough/' : 'field-la8/';
      const helm = tier + it.look, wing = tier + 'enemy_la8_winged_sentinel';
      const head = frameInfo(helm), fan = frameInfo(wing);
      if (head?.w === 86 && head.h === 192 && fan?.w === 192 && fan.h === 129) {
        const tint = iced ? 0x9cdfff : hit ? 0xffdcab : 0xffffff;
        const u = r / 64, v = u * reach;
        for (const side of [-1, 1]) {
          const x = it.x + side * .32 * r;
          sink.part(wing, x, y, -side * fan.w * u, fan.h * v, 0, tint, alpha,
            75 / fan.w, 34 / fan.h, false, Math.min(x, x + side*75*u), y - 34*v,
            Math.max(x, x + side*75*u), y + 21*v);
          if (key > 0) oval(side*(.35 + .12*step), .79, .34, .17, -.32*side, dark);
        }
        const dx = r / 23, dy = dx * reach;
        // Taper the jaw above the collar so neither shoulder comes along.
        for (const [top, bottom, half] of [[-23, 11, 18], [11, 15, 12], [15, 19, 7]] as const)
          sink.part(helm, it.x, y, face * head.w * dx, head.h * dy, 0, tint, alpha,
            40 / head.w, 23 / head.h, false, it.x - half*dx, y + top*dy, it.x + half*dx, y + bottom*dy);
        if (idolLive) {
          oval(.31, .18, .22, .17, 0, dark);
          oval(.31, .18, .15, .11, 0, glint);
          oval(.31, .18, .045, .21, 0, glint);
        }
        return true;
      }
    }
    const facet = (dx: number, dy: number, w: number, h: number, turn: number, rgb: number) =>
      sink.add('diamond', it.x + face * dx * r, y + dy * r * reach, w * r, h * r * reach, face * turn, rgb, alpha);
    if (child === 'shade') {
      const live = it.deadAt === undefined && it.clearedAt === undefined && enemyById(state, it.id)?.contact;
      // EN17-2: the first 124 columns keep the hood and funnel but
      // leave the khopesh behind. Both strides share the same face.
      const frame = (usesToughField(it) ? 'field-la4-tough/' : 'field-la4/') + it.look + (step > 0 ? '_stride' : '');
      const cut = sink.part && frameInfo(frame);
      if (sink.part && cut && cut.w === 192 && cut.h === 174) {
        const sx = 2.24 * r / 124, sy = 2.46 * r * reach / cut.h;
        const foot = y + r * reach, left = it.x - face * 76 * sx, right = it.x + face * 48 * sx;
        sink.part(frame, it.x, foot, face * cut.w * sx, cut.h * sy, 0,
          iced ? 0x93dfff : hit ? 0xffb477 : 0xffffff, alpha, 76 / cut.w, 1, false,
          Math.min(left, right), foot - cut.h * sy, Math.max(left, right), foot);
        // Cover the adult's painted eyes throughout grace and the fall.
        const eye = it.x + face * 27 * sx, brow = foot - 154 * sy;
        sink.add('disc', eye, brow, 9 * sx, 8 * sy, 0, 0x090912, alpha);
        if (live) for (const side of [-1, 1])
          sink.add('disc', eye + side * 5 * sx, brow, 3.6 * sx, 5.6 * sy, 0, glint, alpha);
        return true;
      }
      // EN17-2: a pinch of spinning sand still wears the indigo hood.
      for (let i = 0; i < 4; i++) {
        const dx = -0.15 + 0.19 * Math.sin(i + step);
        oval(dx, 0.88 - i * 0.23, 0.35 + i * 0.18, 0.22, -0.18, dark);
        oval(dx, 0.84 - i * 0.23, 0.28 + i * 0.18, 0.12, -0.18, i % 2 ? 0xc69757 : 0xf4d895);
      }
      oval(0, -0.38, 0.85, 0.93, -0.22, dark);
      oval(-0.04, -0.43, 0.72, 0.77, -0.22, iced ? 0x607990 : 0x463970);
      oval(0.17, -0.21, 0.58, 0.54, -0.22, dark);
      // Dust Shades already walk during grace. Open the eyes on the
      // actual Graze handoff, not when the funnel stands up.
      if (live) {
        for (const side of [-1, 1]) oval(0.19 + side * 0.27, -0.25, 0.14, 0.18, 0, glint);
      }
      return true;
    }
    // The three broken materials keep different profiles: jagged rime,
    // a low crouch in mirror splinters, or an upright winged bronze chip.
    const frost = child === 'rime', wing = child === 'idol';
    const core = iced || frost ? 0x296488 : wing ? 0x8d4721 : 0x433352;
    const edge = iced || frost ? 0x82e6ff : wing ? 0xfac164 : 0xdad1de;
    for (const s of [-1, 1]) {
      const stride = s * step;
      oval(s * 0.47 + 0.16 * stride, 0.72, 0.39, 0.21, -s * 0.43, dark);
      if (wing) {
        for (let j = 0; j < 3; j++) {
          const x = s * (0.95 - j * 0.12), dy = -0.37 + 0.27 * j;
          oval(x, dy, 0.65, 0.23, -s * 0.74, dark);
          oval(x, dy, 0.54, 0.13, -s * 0.74, j ? 0xc88133 : edge);
        }
      } else {
        const tilt = s * (frost ? 0.36 : -0.72);
        const dy = frost ? -0.08 : 0.36 + stride * 0.08;
        facet(s * 0.64, dy, 0.86, 1.95, tilt, dark);
        facet(s * 0.64, dy, 0.55, 1.63, tilt, edge);
        facet(s * 0.57, dy + 0.12, 0.32, 1.43, tilt, core);
      }
    }
    const shut = !frost && (it.deadAt !== undefined || it.clearedAt !== undefined || !enemyById(state, it.id)?.contact);
    if (child === 'mirror' && sink.part) {
      // Crouch the Changeling's masked shoulders between the two broken facets.
      // Stop before the raised mirror and the adult's long marching legs.
      const name = (usesToughField(it) ? 'field-la7-tough/' : 'field-la7/') + it.look;
      const cut = frameInfo(name);
      if (cut?.w === 186 && cut.h === 192) {
        const u = r / 62, v = reach * r / 54;
        const tint = iced ? 0x9cdfff : hit ? 0xffdcab : 0xffffff;
        sink.part(name, it.x, y, face * cut.w * u, cut.h * v, 0, tint, alpha,
          95 / cut.w, 65 / cut.h, false, it.x - 58*u, y - 65*v, it.x + 58*u, y + 42*v);
        // The mask is in profile. Light only the exposed eye and its
        // reflection in the forward splinter when contact actually hurts.
        for (const [x, dy] of [[(124-95)/62, (22-65)/54], [.82, .52]] as const) {
          oval(x, dy, .19, shut ? .046 : .13, -.24, dark);
          if (!shut) oval(x, dy, .112, .076, -.24, glint);
        }
        return true;
      }
    }
    const h = frost ? 2.95 : wing ? 2.26 : 1.79;
    facet(0, -0.18, 1.68, h, 0.13, dark);
    facet(0, -0.18, 1.39, h - 0.32, 0.13, core);
    facet(0.13, -0.29, 0.98, h - 0.67, 0.13, edge);
    facet(-0.07, -0.15, 0.48, h - 0.81, 0.13, core);
    for (const s of [-1, 1]) {
      oval(0.08 + s * 0.24, -0.19, 0.23, shut ? 0.055 : 0.14, -s * 0.28, dark);
      if (!shut) oval(0.1 + s * 0.24, -0.19, 0.11, 0.06, -s * 0.28, glint);
    }
    return true;
  }

  // EN13-1: the chestnut kernels inside the orange split, not another
  // four-legged thorn shell. Root toes catch the ground under the seed.
  if (key > 0) for (const side of [-1, 1]) {
    const stride = side * step;
    const foot = 0.79 - 0.22 * Math.max(0, stride);
    oval(side * 0.69 + stride * 0.14, foot, 0.43, 0.23, -side * 0.65, ink);
    oval(side * 0.69 + stride * 0.14, foot - 0.05, 0.32, 0.11, -side * 0.65, shell);
  }
  oval(0, 0, 1.03, 1.03, 0, ink);
  // The left seed in the fallen husk has a complete face. Trim its
  // corners in bands so the neighbouring kernels never travel with it.
  const frame = (usesToughField(it) ? 'field-la2-tough/' : 'field-la2/') + it.look + '_fall';
  const cut = sink.part && frameInfo(frame);
  const safe = age < childGrace;
  if (cut && sink.part && cut.w === 185 && cut.h === 192) {
    const unit = r / 12, dy = reach * unit;
    const tint = iced ? 0x9cdfff : hit ? 0xffdcab : 0xffffff;
    for (const [top, bottom, width] of [[-11,-7,7], [-7,7,10], [7,11,7]] as const)
      sink.part(frame, it.x, y, face*cut.w*unit, cut.h*dy, .12*step, tint, alpha,
        87/cut.w, 116/cut.h, false, it.x-width*unit, y+top*dy, it.x+width*unit, y+bottom*dy);
    for (const side of [-1, 1]) {
      oval(side*.34, .03, .19, safe ? .055 : .18, side*.28, ink);
      if (!safe) oval(side*.34, .03, .1, .12, side*.28, 0xffcf69);
    }
    return true;
  }
  oval(0, -0.04, 0.93, 0.89, 0, bark);
  oval(-0.06, -0.15, 0.84, 0.76, 0, shell);
  oval(-0.2, -0.58, 0.49, 0.19, -0.26, ridge);
  oval(-0.29, -0.63, 0.22, 0.08, -0.26, 0xffdf98);
  oval(0.13, 0.14, 0.47, 0.49, -0.2, ink);
  for (const side of [-1, 1]) {
    oval(0.13 + side * 0.43, 0.26, 0.27, 0.48, side * 0.48, bark);
    oval(0.13 + side * 0.44, 0.19, 0.22, 0.39, side * 0.48, ridge);
    oval(0.13 + side * 0.35, 0.04, 0.17, safe ? .055 : 0.26, side * 0.65, ink);
    if (!safe) oval(0.16 + side * 0.35, 0.04, 0.08, 0.11, side * 0.65, 0xffcf69);
  }
  oval(0.13, 0.41, 0.22, 0.14, 0, ridge);
  return true;
}
