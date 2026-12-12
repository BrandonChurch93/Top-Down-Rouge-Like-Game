// LAND 5, the six boss cards clause by clause on a ride of the real loop: ride 2 of the land's rides
// (./boss-cards.ts, `ridesOfLand`: the fewest levels that show every card in both its forms; one level a
// file, so that the rides run side by side). What is held, on what plan lines, and what is not held here:
// the head of ./boss-cards.ts. The ride names its own time limit there (RIDE_LIMIT_MS).
//
// FLAGGED, row O3326 of the mappers' list (the lead's ruling ld203 of Dec 12, 2026, 4:04 AM MT): on this
// landing the test rider stands on a food the field leaves lying to a knight who misses no health (row O1949)
// and chases no sled, so the ride takes no fifth of the stronger sled's health and shows no Runner Fishtail.
// The cure is the riders' builder's (bots/policy.ts) and comes in with the landing after this one; no clause
// is bent to a rider who stands.
// Each flag below is an expected failure, with its row in tests/tools/skips.list.ts; it turns red by itself
// the day the rider is mended, and the mark and its row go out in that sha. A flag names its clause by the
// clause's own words (./boss-cards.ts, `Flagged`).
//
// The number below is this file's own: the ride's place in the list, counted from nought.
import { it } from 'vitest';
import { bossCardsRide } from './boss-cards';

bossCardsRide(1, [
  {
    clause: /the row of Runner Fishtail .*: the stronger form adds it to the loop/,
    run: (title, hold) => it.fails(`EXPECTED FAIL O3326 (the test rider stands on a food the field leaves lying to a knight who misses no health (O1949) and chases no sled: the ride shows no Runner Fishtail; the cure is the riders' builder's, in bots/policy.ts): ${title}`, hold),
  },
  {
    clause: /each fifth of its health spills/,
    run: (title, hold) => it.fails(`EXPECTED FAIL O3326 (the test rider stands on a food the field leaves lying to a knight who misses no health (O1949) and chases no sled: the ride takes no fifth of its health; the cure is the riders' builder's, in bots/policy.ts): ${title}`, hold),
  },
]);
