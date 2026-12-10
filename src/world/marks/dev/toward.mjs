// THE LAND'S ONE DUST AT ANOTHER LIFT TOWARD WHITE, for a sheet alone (the lead's order of Dec 5, 2026, 9:22 AM
// MT: "THE LANDS ONE DUST AT THREE LIFTS toward white and lit (the fifth of today, two fifths, three fifths)
// ... I pick the lift by eye"). The still makers (trail-still.mjs, gust-still.mjs, `--toward <share>`) hand
// this to the Vite that serves the dev page: the one figure of numbers.ts, `DUST_TONE.pale`, is served as
// the share asked, and nothing else of the source is touched; the file on the disk is not written. The game's
// own figure moves only by the lead's pick, in numbers.ts.
// `toward(share)` answers the plugins to hand to createServer and `hit()`, whether the figure was met in the
// source served (a maker that asked a lift and did not meet the figure ends with a fault).
export function toward(share) {
  if (share === undefined || share === true) return { plugins: [], hit: () => true, share: null };
  const v = Number(share);
  if (!(v >= 0 && v <= 1)) throw new Error(`--toward ${share}: a share from 0 to 1 is asked`);
  const figure = /(export const DUST_TONE = \{ pale: )[0-9.]+(,)/;
  let met = false;
  return {
    share: v,
    hit: () => met,
    plugins: [{
      name: 'marks-dust-toward',
      enforce: 'pre',
      transform(code, id) {
        if (!id.replace(/\?.*$/, '').endsWith('/src/world/marks/numbers.ts')) return null;
        if (!figure.test(code)) throw new Error('--toward: numbers.ts holds no DUST_TONE.pale as this tool reads it');
        met = true;
        return { code: code.replace(figure, `$1${v}$2`), map: null };
      },
    }],
  };
}
