// A LINE OF CODE WITHOUT ITS COMMENT (row O3991 of work/OWED.md). Three tests of the floors read a script line by
// line for a clock of the machine or an unseeded random number, a line's comment apart (source-site.test.ts,
// courtyard.test.ts, walls.test.ts); each typed the cut for itself. They share it here. A helper of tests, no test
// itself; its control is the last case of source-site.test.ts.
// THE CUT, since the row's cure: two slashes that follow a colon are part of an address and no comment, so the
// code after an address on a line is read (the cut of judged-ride-by-view.test.ts, which reads it here too). A
// block of comment is NOT cut here: its end could be typed inside a string, and a cut there would hide code.
/** A line without its comment: what follows two slashes that are not part of an address. */
export const withoutLineComment = (line: string): string => line.replace(/(^|[^:])\/\/.*$/, '$1');
