import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { stepHz } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

export function chariotExit(item: WorldItem): boolean {
  return item.look === 'enemy_la8_treasury_chariot' && item.state === 'gate' && (item.flags & FLAG.leaving) !== 0;
}

export function travelBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, _rot: number): PictureBend | undefined {
  const { look, state, speed, stateSince } = item;
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.card ||
      item.deadAt !== undefined || item.pale !== undefined || item.heldSince !== undefined ||
      item.pose === 'out' || item.pose === 'under' || item.censerOut || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.untargetable | FLAG.open | FLAG.reduceMotion) ||
      (item.flags & FLAG.leaving && !chariotExit(item)) ||
      (key !== 'field-la8/'+look && key !== 'field-la8-dread/'+look) ||
      sink.now === undefined || stateSince === undefined || sink.now < stateSince) return;

  // Some travel phases have no timed end. Count on the body's clock,
  // not the attack countdown or wall time.
  const age = sink.now - (item.since ?? stateSince) - (item.heldTicks ?? 0);
  const seconds = age / stepHz();
  if (item.pose === 'air') {
    if (look !== 'enemy_la8_seraph_of_the_long_watch' ||
        (state !== 'flight' && state !== 'rest' && state !== 'toMiddle')) return;
    // Both standing cuts: the upper fans join the shoulders near row 88
    // of 320. Leave the head in the hands and the lower wings below it.
    // The downstroke is quicker than the return, even hovering at a stop.
    const a = seconds * 2*Math.PI * 1.75;
    const beat = a + .32*Math.sin(a);
    return { from: -h*(1-88/320), to: -h*(1-12/320),
      dx: Math.sign(w)*h*.032*Math.sin(beat), dy: -h*.092*Math.cos(beat) };
  }
  if (!(speed && speed > 0)) return;
  const weight = Math.min(1, speed / 1.8);
  function shift(base: number, grip: number, reach: number, drop: number): PictureBend {
    return { from: -base*h, to: -grip*h, dx: Math.sign(w)*h*weight*reach, dy: h*weight*drop };
  }
  switch (look) {
    case 'enemy_la8_gold_seam_titan': {
      if (state !== 'rest') return;
      // Load the column on the leading boot, then drive back up through both hands.
      const a = seconds * 2*Math.PI * 1.6;
      const plant = (1 + Math.cos(a)) / 2;
      return shift(.13, .5, .052*Math.sin(a) + .022*plant, .071*plant*plant - .019);
    }
    case 'enemy_la8_arbiter_of_rays': {
      if (state !== 'rest' && state !== 'beat') return;
      // Sceptre-led sidestep; keep the halo level as the hem changes weight.
      const a = seconds * 2*Math.PI * 1.95;
      return shift(.16, .79, .061*Math.sin(a), .018*Math.cos(2*a));
    }
    case 'enemy_la8_smoke_chain_bearer': {
      if (state !== 'rest') return;
      // The bowl swings through the bottom of the arc after the boot lands.
      const a = seconds * 2*Math.PI * 1.35;
      const swing = Math.sin(a - Math.PI/4);
      return shift(.09, .35, .075*swing, .029*Math.cos(2*a) - .035*swing*swing);
    }
    case 'enemy_la8_hierarch_of_the_host': {
      if (state !== 'toPlace' && state !== 'rest') return;
      // Carry the standard upright, lifting on alternate marching steps.
      const a = seconds * 2*Math.PI * 1.25;
      return shift(.15, .4, .034*Math.cos(a), .021 - .064*Math.sin(a)**2);
    }
    case 'enemy_la8_treasury_chariot': {
      // The escape drops the rail route, not the horse's running gait.
      if (state !== 'run' && state !== 'gate') return;
      // The driver pulls against the reins; the wheels never ride the bend.
      const a = seconds * 2*Math.PI * 2.8;
      return shift(.4, .75, -.05*Math.cos(a), .034*Math.sin(a) + .012*Math.sin(2*a));
    }
  }
}
