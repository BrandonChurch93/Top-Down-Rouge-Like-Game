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
