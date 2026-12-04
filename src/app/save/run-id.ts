// The id of a ride, and the count it carries. Apart from run-save.ts so that the account's rules
// (account.ts) can read an id without a circle of files. The id holds no clock (BUILD-32 2 (e)): it is
// the receipt's key and no measure of which Victory was earned first (account.ts, `pendingMoved`).

// PICK (exact-rules l.119, H1: "A saved run stores its unique ID and seed"; the rules' state holds the seed
// and no id, src/sim/contract/types.ts l.761): the save gives the id at the Ride's start, from the count of
// rides this profile has begun and the run's seed. It is unique in a profile, and it is the receipt's key.
export function runIdOf(ride: number, seed: number): string {
  return `r${ride}-s${seed}`;
}

const RUN_ID = /^r(0|[1-9][0-9]*)-s/;

/**
 * The count of rides the profile had begun when this id was given (runIdOf). Null when the text is no id
 * of the save's. The save reads it for one thing: that the next ride's count is past every count the
 * account holds (account.ts, `ridesBegun`), so no new ride is given the id of a ride already paid.
 */
export function rideOf(runId: string): number | null {
  const found = RUN_ID.exec(runId);
  if (found === null) return null;
  const ride = Number(found[1]);
  return Number.isSafeInteger(ride) ? ride : null;
}
