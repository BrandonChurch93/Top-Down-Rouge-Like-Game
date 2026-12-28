import type { WorldItem, WorldSink } from '../contracts/world';
import { behaviourAttackNumber } from '../data/index';
import { enemyById, ticksOf, type State } from '../sim/contract/index';
import { noteBody } from './bodies/ice';
import { fieldPainter } from './bodies/field-motion';
import { regularClipTable } from './bodies/plan';
import { glamourCopy } from './bodies/glamour-copy';
import { frozenOf } from './bodies/regular';
import { warning } from './marks/paint';
import { FLAG } from './sheets/words';

const offspring = new Map([
  ['enemy_la2_bramble_pod', 'seed'],
  ['enemy_la3_leech_broodmother', 'enemy_la3_marsh_leech'],
  ['enemy_la4_sand_wraith', 'shade'],
  ['enemy_la5_frost_revenant', 'rime'],
  ['enemy_la6_ember_husk', 'enemy_la6_ash_thrall'],
  ['enemy_la7_glamour_changeling', 'mirror'],
  ['enemy_la8_shattered_idol', 'idol'],
]);
const riseTicks = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'rise_s'));
const fallTicks = ticksOf(regularClipTable().deathS);

/** The pod and its Briarlings share a catalogue id and a regular form.
 * Identify them by the birth record, not size: a tougher child's radius
 * also fits an intact pod. No guessed births where the cap refused one. */
export function broodBirth(it: WorldItem & { readonly splitterAge?: number | undefined }, sink: WorldSink, state: State): boolean {
  if (it.kind === 'warning' && it.look === 'neutral' && it.form === 'tell' && it.shape === 'circle') {
    const h = state.hazards.find(mark => mark.id === it.id);
    if (h?.own['hand'] !== 'splitter.birth' || it.edges || it.line) return false;
    // The hand lays an effect:none circle with no printed mark. Give it
    // the existing spawn arcs, including their normal cuts at walls.
    warning({ ...it, mark: 'spot' }, sink);
    if (it.t >= 2 / 3) sink.add('disc', it.x, it.y, it.size * 0.46, it.size * 0.23, 0, 0x1e130d, 0.72);
    return true;
  }
  if (it.kind !== 'enemy' || it.form !== 'regular') return false;
  const child = offspring.get(it.look);
  if (!child) return false;
  const now = sink.now ?? state.clock.tick;
  // The dead and the cleared have no live AI. Zero means killed at birth,
  // not an adult. The scene holds the rise age fixed during death and ash.
  let age = it.splitterAge;
  if (age === undefined) {
    const brood = enemyById(state, it.id)?.ai['splitter'];
    if (!brood || typeof brood !== 'object' || Array.isArray(brood) ||
        brood['child'] !== true || typeof brood['bornAt'] !== 'number') return false;
    age = Math.max(0, (it.deadAt ?? now) - brood['bornAt']);
  }
  const quiet = !!(it.flags & FLAG.reduceMotion);
  const key = Math.min(2, Math.floor(3 * age / riseTicks));
  const rise = key === 0 ? 0.44 : key === 1 ? 0.76 : 1;
  const fall = it.deadAt === undefined ? 0 : Math.max(0, now - it.deadAt) / fallTicks;
  if (fall >= 1) return true;
  // Reuse both tiers and the real stride, hit and freeze keys where a
  // child has its own field cut. Shrink about the foot, not the centre.
  if (child.startsWith('enemy_')) {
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
    const facet = (dx: number, dy: number, w: number, h: number, turn: number, rgb: number) =>
      sink.add('diamond', it.x + face * dx * r, y + dy * r * reach, w * r, h * r * reach, face * turn, rgb, alpha);
    if (child === 'shade') {
      // EN17-2: a pinch of spinning sand still wears the indigo hood.
      for (let i = 0; i < 4; i++) {
        const dx = -0.15 + 0.19 * Math.sin(i + step);
        oval(dx, 0.88 - i * 0.23, 0.35 + i * 0.18, 0.22, -0.18, dark);
        oval(dx, 0.84 - i * 0.23, 0.28 + i * 0.18, 0.12, -0.18, i % 2 ? 0xc69757 : 0xf4d895);
      }
      oval(0, -0.38, 0.85, 0.93, -0.22, dark);
      oval(-0.04, -0.43, 0.72, 0.77, -0.22, iced ? 0x607990 : 0x463970);
      oval(0.17, -0.21, 0.58, 0.54, -0.22, dark);
      for (const side of [-1, 1]) oval(0.19 + side * 0.27, -0.25, 0.09, 0.14, 0, glint);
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
    const h = frost ? 2.95 : wing ? 2.26 : 1.79;
    facet(0, -0.18, 1.68, h, 0.13, dark);
    facet(0, -0.18, 1.39, h - 0.32, 0.13, core);
    facet(0.13, -0.29, 0.98, h - 0.67, 0.13, edge);
    facet(-0.07, -0.15, 0.48, h - 0.81, 0.13, core);
    for (const s of [-1, 1]) {
      oval(0.08 + s * 0.24, -0.19, 0.23, 0.14, -s * 0.28, dark);
      oval(0.1 + s * 0.24, -0.19, 0.11, 0.06, -s * 0.28, glint);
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
  oval(0, -0.04, 0.93, 0.89, 0, bark);
  oval(-0.06, -0.15, 0.84, 0.76, 0, shell);
  oval(-0.2, -0.58, 0.49, 0.19, -0.26, ridge);
  oval(-0.29, -0.63, 0.22, 0.08, -0.26, 0xffdf98);
  oval(0.13, 0.14, 0.47, 0.49, -0.2, ink);
  for (const side of [-1, 1]) {
    oval(0.13 + side * 0.43, 0.26, 0.27, 0.48, side * 0.48, bark);
    oval(0.13 + side * 0.44, 0.19, 0.22, 0.39, side * 0.48, ridge);
    oval(0.13 + side * 0.35, 0.04, 0.17, 0.26, side * 0.65, ink);
    oval(0.16 + side * 0.35, 0.04, 0.08, 0.11, side * 0.65, 0xffcf69);
  }
  oval(0.13, 0.41, 0.22, 0.14, 0, ridge);
  return true;
}
