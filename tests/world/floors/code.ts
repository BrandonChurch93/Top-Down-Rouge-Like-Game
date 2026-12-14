// A LINE OF CODE WITHOUT ITS COMMENT (row O3991 of work/OWED.md). Three tests of the floors read a script line by
// line for a clock of the machine or an unseeded random number, a line's comment apart (source-site.test.ts,
// courtyard.test.ts, walls.test.ts); each typed the cut for itself. They share it here. A helper of tests, no test
// itself; its control is the last case of source-site.test.ts.
/** A line without what follows two slashes on it: the cut as the three files typed it. */
export const withoutLineComment = (line: string): string => line.replace(/\/\/.*$/, '');
