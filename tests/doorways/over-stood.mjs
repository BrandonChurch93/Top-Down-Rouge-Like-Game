// The judging of the stand-in check's lines of a screen that stands OVER AN ENDED RIDE (tests/doorways/
// stand-in-check.mjs; row O732, the lead's ruling of Dec 10, 2026, 3:24 PM MT): the Defeat screen, the screen
// its other way out opens, and the screen a won ride ends on. Such a screen lays pictures the ledger marks
// over (src/app/doorways/picture-memory.mjs, OVER), which the page's count tells by the sizes no picture of
// another group has. A frame laid as the screen that holds fewer of them than the screen holds when it stands
// is a stand-in a person can see. tests/doorways/over-stood.test.ts holds this function on made rows.

/**
 * `frames`: the painted frames in their order, from the press (or the ride's end) that opens the screen on;
 * each `{ t, laid, over, controls, ride }`: the time in ms, the composition on the canvas ("screen/moment"), the
 * textures held of the over's own sizes, the controls that can be pressed, whether a ride is in hand.
 * `on`: the screen. `before`: the textures of the over's own sizes held before it was opened. `seen`: the
 * frames of it that must have been looked at.
 * The screen's frames are those laid as it up to the last such frame; what it holds when it stands is what
 * its last frame holds (`full`). Gives the count of its frames; `full`; the frames that hold fewer (`short`),
 * their length in ms and the fewest; the frames before its first (`waited`: the wait for it, its length, and
 * how many of them had a control to press: printed, not judged); its frames with a ride in hand; and the faults.
 * A frame without a count is a throw: a frame that was not counted is not a frame that held none.
 */
export function overStood({ frames, on, before, seen }) {
  for (const f of frames) if (!Number.isFinite(f.over)) throw new Error(`A frame holds no count of the pictures marked over (\`over\`): ${JSON.stringify(f)}`);
  const laidAs = (f) => String(f.laid).startsWith(`${on}/`);
  const first = frames.findIndex(laidAs);
  if (first < 0) return { frames: 0, full: 0, short: 0, shortMs: 0, fewest: 0, waited: frames.length, waitedMs: 0, waitedWithControl: 0, inHand: 0, faults: [`${on} was never laid (${frames.length} frames read; the last laid ${frames.at(-1)?.laid ?? 'none'})`] };
  const own = frames.slice(first, frames.findLastIndex(laidAs) + 1).filter(laidAs);
  const full = own.at(-1).over;
  const short = own.filter((f) => f.over < full);
  const waited = frames.slice(0, first);
  const faults = [];
  if (own.length < seen) faults.push(`${on} was looked at for ${own.length} frames of the ${seen} asked`);
  if (full <= before) faults.push(`${on} holds no more textures of the sizes of the pictures marked over (${full}) than the ${before} held before it: the count tells nothing of it, and nothing is proved`);
  if (short.length > 0) faults.push(`${short.length} of ${own.length} frames laid as ${on} hold fewer than its ${full} textures of the sizes of the pictures marked over, for ${short.at(-1).t - short[0].t} ms, the fewest ${Math.min(...short.map((f) => f.over))}: a stand-in a person can see`);
  return {
    frames: own.length,
    full,
    short: short.length,
    shortMs: short.length ? short.at(-1).t - short[0].t : 0,
    fewest: Math.min(...own.map((f) => f.over)),
    waited: waited.length,
    waitedMs: waited.length ? waited.at(-1).t - waited[0].t : 0,
    waitedWithControl: waited.filter((f) => f.controls > 0).length,
    inHand: own.filter((f) => f.ride === true).length,
    faults,
  };
}
