// What the rules cover in one cycle of the Ogre's painted run, read by name (no number of the game is typed):
//   node src/world/bodies/big/dev/run-ground.mjs
// Prints one line of JSON: the Charge's length and pace (the boss kit of land 1), the ticks a second, the run's
// clip (ogreBody), the ticks one cycle of its steps takes and the ground the body covers in it. Read by
// assets-src/body-la1-siege-breaker-ogre/run-steps.py, which measures the painted steps of the keys.
import { openTs } from '../../../../../tools/load-ts.mjs';

const ts = await openTs();
try {
  const ogre = await ts.load('src/world/bodies/big/ogre.ts');
  const big = await ts.load('src/world/bodies/big/plan.ts');
  const bodies = await ts.load('src/world/bodies/plan.ts');
  const body = ogre.ogreBody();
  const clips = body.clips;
  const charge = clips.attacks[0];
  const card = big.kitOfLand(big.landOf(body.id)).breaker.charge;
  const keys = charge.strikeKeys ?? [];
  const steps = Math.max(...keys);
  const cycleTicks = charge.strike.starts[steps] - charge.strike.starts[0];
  console.log(JSON.stringify({
    lengthL: card.lengthL, paceLs: card.paceLs, ticksASecond: bodies.stepHz(), runTicks: charge.strike.ticks,
    stepKeys: steps, cycleTicks, poseTicks: cycleTicks / steps, groundACycleL: (card.paceLs * cycleTicks) / bodies.stepHz(),
    groundAPoseL: (card.paceLs * cycleTicks) / steps / bodies.stepHz(),
  }));
} finally {
  await ts.close();
}
