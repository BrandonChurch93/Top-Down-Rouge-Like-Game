// The id of a ride, and what it says of the ride's age. Apart from run-save.ts so that the account's
// rules (account.ts) can read an id without a circle of files.

// PICK (exact-rules l.119, H1: "A saved run stores its unique ID and seed"; the rules' state holds the seed
// and no id, src/sim/contract/types.ts l.761): the save gives the id at the Ride's start, from the count of
// rides this profile has begun and the run's seed. It is unique in a profile, and it is the receipt's key.
export function runIdOf(ride: number, seed: number): string {
  return `r${ride}-s${seed}`;
}

const RUN_ID = /^r(0|[1-9][0-9]*)-s/;

/**
 * The count of rides the profile had begun when this id was given (runIdOf): of two rides of one profile
 * the older has the lower count. Null when the text is no id of the save's.
 */
export function rideOf(runId: string): number | null {
  const found = RUN_ID.exec(runId);
  if (found === null) return null;
  const ride = Number(found[1]);
  return Number.isSafeInteger(ride) ? ride : null;
}
