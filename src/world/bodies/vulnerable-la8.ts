import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { stepHz } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

// The snag is an open beat, not the ordinary recovery after a cast.
// Catch the light inside the hood as the shoulders pitch, then lose it on the knees.
export function snagFace(item: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, alpha: number, bend?: PictureBend): void {
  if (item.state !== 'beat' || !bend || item.stateSince === undefined || item.until === undefined ||
      sink.now === undefined || sink.flashing === 'off' || item.flags & (FLAG.reduceMotion | FLAG.stunned)) return;
  const t = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (!(t > 0 && t < .32)) return;
  const light = alpha * ease(t / .12) * ease((.32 - t) / .14) * (sink.flashing === 'reduced' ? .4 : 1);
  // Both 198 x 320 open cuts share the same face, midway through the row bend.
  const u = (115 / 198 - .5) * w, v = (159 / 320 - 1) * h;
  const share = Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from)));
  const cx = x + u * Math.cos(rot) - v * Math.sin(rot) + bend.dx * share;
  const cy = y + u * Math.sin(rot) + v * Math.cos(rot) + bend.dy * share;
  sink.add('disc', cx, cy, .053*h, .048*h, rot, 0xff9c22, .38*light);
  sink.add('disc', cx, cy, .028*h, .025*h, rot, 0xffdf80, .78*light);
}

// The ordinary stuck capital and the earned stagger share the same cut.
// Trace the gold repairs from shin to shoulder and back into the drum.
// Both forms keep these joints in the same places on the 253 x 320 sheet.
export function staggerSeams(item: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, alpha: number, bend?: PictureBend): void {
  if (item.deadAt !== undefined || item.stateSince === undefined || item.until === undefined ||
      sink.now === undefined || sink.now < item.stateSince || sink.now >= item.until ||
      item.flags & (FLAG.leaving | FLAG.untargetable)) return;
  const t = (sink.now-item.stateSince)/(item.until-item.stateSince);
  const quiet = item.flags & FLAG.reduceMotion || sink.flashing === 'off' || sink.flashing === 'reduced';
  const light = quiet ? .72 : .72 + .24*Math.cos(6*Math.PI*t);
  function point(col: number, row: number) {
    const u = (col/253-.5)*w, v = (row/320-1)*h;
    const k = bend && bend.from !== bend.to ? Math.min(1, Math.max(0, (v-bend.from)/(bend.to-bend.from))) : 0;
    return { x: x + u*Math.cos(rot)-v*Math.sin(rot)+k*(bend?.dx ?? 0),
      y: y + u*Math.sin(rot)+v*Math.cos(rot)+k*(bend?.dy ?? 0) };
  }
  function seam(delay: number, ...path: number[]) {
    const lit = alpha*light*(quiet ? 1 : ease((t-delay)/.085)*ease((1-t)/.11));
    let a = point(path[0]!, path[1]!);
    for (let i = 2; i < path.length; i += 2) {
      const b = point(path[i]!, path[i+1]!);
      const dx = b.x-a.x, dy = b.y-a.y;
      sink.add('box', (a.x+b.x)/2, (a.y+b.y)/2, Math.hypot(dx,dy)+.006*h,
        .017*h, Math.atan2(dy,dx), 0xffda72, lit);
      a = b;
    }
  }
  seam(0, 42,286, 52,275, 49,269, 64,260, 69,247);
  seam(.05, 72,153, 91,143, 101,148, 116,145);
  seam(.12, 134,165, 143,178, 154,177, 164,191);
  seam(.22, 187,228, 200,239, 195,249, 211,261, 212,270);
}

export function vulnerableLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, _rot: number): PictureBend | undefined {
  const { look, state, stateSince, until, flags } = item;
  if (item.kind !== 'enemy' || item.form !== 'boss' || !(flags & FLAG.open) ||
      flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      item.deadAt !== undefined || item.heldSince !== undefined || item.pale !== undefined ||
      item.censerOut || item.cutLoose || item.glamour || item.pose === 'air' ||
      item.pose === 'out' || item.pose === 'under' ||
      (key !== 'field-la8/'+look+'_open' && key !== 'field-la8-dread/'+look+'_open') ||
      sink.now === undefined || stateSince === undefined || sink.now < stateSince) return;

  function bend(base: number, grip: number, lean: number, drop: number): PictureBend {
    return { from: -base*h, to: -grip*h, dx: Math.sign(w)*h*lean, dy: h*drop };
  }
  if (look === 'enemy_la8_treasury_chariot') {
    // Rails renews open one tick at a time. The run/rest deadline isn't
    // the spoke out. Hold the driver's counterweight until the flag drops.
    if (state !== 'run' && state !== 'rest' && state !== 'gored') return;
    const roll = (sink.now-(item.since ?? stateSince)-(item.heldTicks ?? 0))*Math.PI*4/stepHz();
    return bend(.42, .83, -.093+.018*Math.cos(roll), -.039+.018*Math.sin(roll));
  }
  if (until === undefined || sink.now >= until) return;
  const t = (sink.now-stateSince)/(until-stateSince);
  const catchUp = ease(t/.15), guard = ease((t-.8)/.2);
  const rock = Math.sin(6*Math.PI*t)*(1-guard);
  switch (look) {
    case 'enemy_la8_gold_seam_titan':
      if (state !== 'drumStagger') return;
      // Reel up from the shins, rock on the heels, then plant the column.
      return bend(.14, .56, -.12+.063*catchUp+.028*rock+.057*guard,
        -.083+.059*catchUp+.017*rock+.046*guard);
    case 'enemy_la8_arbiter_of_rays':
      if (state !== 'beat') return;
      // Carry the whole jammed halo (centre row 116/320) with its notches.
      return bend(.24, .49, (.05+.014*Math.sin(20*Math.PI*t))*(1-guard),
        .045*catchUp+.009*rock-.117*guard);
    case 'enemy_la8_smoke_chain_bearer':
      if (state !== 'beat') return;
      // The snag pitches the hood past the hands. Rise off the knees
      // without dragging the grounded bowl along with the shoulders.
      return bend(.28, .59, .112*catchUp-.053*ease((t-.15)/.2)+.013*rock-.102*guard,
        .089*catchUp+.014*rock-.159*guard);
    case 'enemy_la8_hierarch_of_the_host':
      if (state !== 'beat') return;
      // Tip the astrolabe over its staff grip, then set the pole upright.
      return bend(.36, .78, (.116-.079*catchUp)*(1-guard)+.038*rock,
        -.047+.066*catchUp-.014*rock+.022*guard);
  }
}
