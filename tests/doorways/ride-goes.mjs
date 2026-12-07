// RED FIRST: the waiting as tests/doorways/lost-context-check.mjs held it until Dec 7, 2026 (the first tick
// alone, no word of a Pause the page laid by itself). The clauses of tests/doorways/ride-goes.test.ts are red on it.
export async function rideGoes({ game, picture, late }) {
  let pictures = 0;
  while ((game.state() === null || !(game.state().clock.tick > 0)) && !late()) { await picture(); pictures += 1; }
  const s = game.state();
  return { goes: s !== null && s.clock.tick > 0, why: null, pauses: [], pictures, rises: 0, from: s ? s.clock.tick : null, tick: s ? s.clock.tick : null, screen: game.screen().id };
}
export const rideGoesScript = () => 'Promise.resolve({ goes: false, pauses: [] })';
export const selfPauseWords = () => '';
export const stallSeconds = () => 0;
