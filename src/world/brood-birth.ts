import type { WorldItem, WorldSink } from '../contracts/world';
import { behaviourAttackNumber } from '../data/index';
import { enemyById, ticksOf, type State } from '../sim/contract/index';
import { noteBody } from './bodies/ice';
import { frozenOf } from './bodies/regular';
import { warning } from './marks/paint';
import { FLAG } from './sheets/words';

const POD = 'enemy_la2_bramble_pod';
const riseTicks = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'rise_s'));

/** The pod and its Briarlings share a catalogue id and a regular form.
 * Identify them by the birth record, not size: a tougher child's radius
 * also fits an intact pod. No guessed births where the cap refused one. */
export function broodBirth(it: WorldItem, sink: WorldSink, state: State): boolean {
  if (it.kind === 'warning' && it.look === 'neutral' && it.form === 'tell' && it.shape === 'circle') {
    const h = state.hazards.find(mark => mark.id === it.id);
    if (h?.own['hand'] !== 'splitter.birth' || h.own['body'] !== POD || it.edges || it.line) return false;
    // The hand lays an effect:none circle with no printed mark. Give it
    // the existing spawn arcs, including their normal cuts at walls.
    warning({ ...it, mark: 'spot' }, sink);
    if (it.t >= 2 / 3) sink.add('disc', it.x, it.y, it.size * 0.46, it.size * 0.23, 0, 0x1e130d, 0.72);
    return true;
  }
  if (it.kind !== 'enemy' || it.look !== POD || it.form !== 'regular' || it.deadAt !== undefined) return false;
  const brood = enemyById(state, it.id)?.ai['splitter'];
  if (!brood || typeof brood !== 'object' || Array.isArray(brood) ||
      brood['child'] !== true || typeof brood['bornAt'] !== 'number') return false;
  const age = Math.max(0, (sink.now ?? state.clock.tick) - brood['bornAt']);
  const quiet = !!(it.flags & FLAG.reduceMotion);
  const key = Math.min(2, Math.floor(3 * age / riseTicks));
  const reach = key === 0 ? 0.44 : key === 1 ? 0.76 : 1;
  const step = !quiet && age >= riseTicks && (it.speed ?? 0) > 0
    ? Math.sin((age - riseTicks) * Math.PI * 2 / riseTicks) : 0;
  const r = it.size, face = it.facing;
  const y = it.y - r * (reach + 0.1 * Math.abs(step));
  const ink = 0x21130e, bark = 0x66311b;
  const iced = frozenOf(it);
  const hit = (it.flags & (FLAG.flash | FLAG.hitTint)) !== 0 && sink.flashing !== 'off';
  const shell = iced ? 0x628090 : hit ? 0xd7995a : 0x97491e;
  const ridge = iced ? 0xc8e9ef : hit ? 0xffe6ab : 0xe49c50;
  const oval = (dx: number, dy: number, w: number, h: number, turn: number, rgb: number) =>
    sink.add('disc', it.x + face * dx * r, y + dy * r * reach, w * r, h * r * reach, face * turn, rgb, 1);

  // EN13-1: the chestnut kernels inside the orange split, not another
  // four-legged thorn shell. Root toes catch the ground under the seed.
  sink.add('disc', it.x, it.y, r, 0.42 * r, 0, 0x101112, 0.48);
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
  noteBody(sink, it.id, it.x, y, 2 * r, 2 * r * reach, 1);
  return true;
}
