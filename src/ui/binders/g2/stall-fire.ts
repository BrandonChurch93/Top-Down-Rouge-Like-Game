type Stamp = (name: string, x: number, y: number, w: number, h: number,
  angle?: number, ax?: number, ay?: number) => void;

// Hot seam at the toe, size and uphill rake of the flame, in the original
// right-facing kit cuts. Far feet first; a hidden foot gets no extra light.
type Foot = readonly [x: number, y: number, scale: number, rake: number];
const feet: Record<string, readonly Foot[]> = {
  mount_aurochs: [[145, 341, .71, .94], [312, 363, .8, .67], [35, 352, .84, .53], [453, 390, 1, .57]],
  mount_destrier: [[246, 383, .82, .78], [337, 331, .72, 1.04], [166, 389, .94, .54], [261, 320, .85, .85]],
  mount_giant_boar: [[263, 350, .67, .64], [87, 352, .87, .59], [414, 397, .93, .6]],
  mount_gryphon: [[189, 322, .68, .83], [74, 360, .93, .79], [470, 347, .78, .46], [420, 375, 1.08, .61]],
  mount_ninth: [[217, 342, .63, .92], [321, 331, .63, .95], [104, 330, .7, .6], [408, 372, .72, .72]],
  mount_sabre_cat: [[65, 367, .68, .79], [366, 313, .72, .98], [37, 383, .92, .57], [318, 348, .87, 1.08]],
  mount_war_bear: [[38, 356, .84, .86], [125, 421, 1.1, .67], [396, 392, 1.18, .53]],
  mount_war_wolf: [[180, 309, .7, .98], [49, 335, .86, .44], [465, 344, .99, .4]],
  mount_wingless_drake: [[296, 332, .83, .7], [425, 296, .74, .92], [74, 343, .99, .44], [405, 360, 1, .93]],
};

/** MU5-4 through MU5-6: embers, a white-hot lip, then a second rising fork.
 * Only the hoof fire belongs to the stall, not the moving mount's ground trail. */
export function stallFire(mount: string, rank: number, stamp: Stamp): void {
  if ((rank !== 1 && rank !== 2 && rank !== 3) || !Object.hasOwn(feet, mount)) return;
  for (const [x, y, scale, rake] of feet[mount]!) {
    const length = (rank === 1 ? 37 : rank === 2 ? 52 : 68) * scale;
    stamp('fx-trail/soft-ab', x, y, length, (23 + 7 * rank) * scale, rake, .74, .531835);
    if (rank === 1) continue;
    stamp('fx-trail/front', x, y, (rank === 2 ? 31 : 39) * scale, (rank === 2 ? 26 : 37) * scale,
      rake - 1.15, .5, .8875);
    if (rank === 3) stamp('fx-trail/soft-ab', x + 6 * scale, y - 4 * scale, 48 * scale, 24 * scale,
      rake + .58, .78, .531835);
  }
}
