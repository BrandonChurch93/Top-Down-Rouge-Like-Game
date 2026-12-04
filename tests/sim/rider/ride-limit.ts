// The time limit of a test that rides the real loop (the lead's word of Dec 4, 2026, 12:30 AM MT: "a limit
// that falls under a loaded whole run is the test's fault, not the code's: give each of your ride tests a
// limit of at least 240 s"; the trial runs the whole list on two cores). It is the test machine's time, in
// milliseconds: no rule of the game reads it and no ride is longer or shorter by it.
const LIMIT_S = 240;
const MS_PER_S = 1000;
export const RIDE_LIMIT_MS = LIMIT_S * MS_PER_S;
