// A LINE OF CODE WITHOUT ITS COMMENT (rows O3991 and O4015 of work/OWED.md). Three tests of the floors read a
// script line by line for a clock of the machine or an unseeded random number, a line's comment apart
// (source-site.test.ts, courtyard.test.ts, walls.test.ts); each typed the cut for itself. They share it here, and
// judged-ride-by-view.test.ts reads by it too. A helper of tests, no test itself; its controls are the last two
// cases of source-site.test.ts.
// THE CUT, since the rows' cures: the line is walked sign by sign. Two slashes begin a comment only where they
// stand outside a string ('...', "...", `...`; a backslash inside one takes the next sign with it) and follow
// neither a colon nor the slashes of an address after a colon. So the code after an address on a line is read,
// whether the address has two slashes or three, and two slashes typed inside a string hide nothing. Every place
// this cut may fall is a place the cut of row O3991 could fall, so it never cuts earlier than that one did.
// WHAT IT DOES NOT HOLD: a line that begins inside a string of many lines or inside a block of comment is read
// as code from its start (a block of comment is NOT cut here: its end could be typed inside a string, and a cut
// there would hide code); a pattern between slashes that holds one quote makes the rest of its line read whole,
// its comment too. Both err to the loud side: a comment read as code can fail a case, it cannot hide code.
/** A line without its comment: what follows two slashes that stand outside a string and are no part of an address. */
export function withoutLineComment(line: string): string {
  let quote = '';
  for (let i = 0; i < line.length; i++) {
    const sign = line.charAt(i);
    if (quote !== '') {
      if (sign === '\\') i++;
      else if (sign === quote) quote = '';
    } else if (sign === '"' || sign === '\'' || sign === '`') {
      quote = sign;
    } else if (sign === ':') {
      while (line.charAt(i + 1) === '/') i++;
    } else if (sign === '/' && line.charAt(i + 1) === '/') {
      return line.slice(0, i);
    }
  }
  return line;
}
