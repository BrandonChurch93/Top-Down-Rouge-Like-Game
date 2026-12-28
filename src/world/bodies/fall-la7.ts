import type { PictureBend, WorldItem } from '../../contracts/world';

// Rows above the foot and final offset in signed widths / heights. Keep
// the support rows still; the _fall painting supplies the last compression.
type Fold = readonly [support: number, shoulder: number, across: number, down: number];
const folds: Record<string, Fold> = {
  redcap_cutthroat: [.16, .72, .096, .36],
  gloam_hound: [.08, .66, -.052, .43],
  gloam_hound_tell: [.06, .44, .048, .17],
  gloam_hound_strike: [.04, .32, .025, .074],
  blackthorn_knight: [.15, .69, .126, .33],
  will_o_wisp: [.09, .71, -.158, .47],
  will_o_wisp_stride: [.09, .71, -.215, .47],
  cap_blight_toadstool: [.22, .74, .096, .38],
  cap_blight_toadstool_strike: [.21, .61, .065, .26],
  glamour_changeling: [.14, .67, .065, .36],
  ring_weaver: [.07, .76, .038, .51],
  gloom_piper: [.13, .68, -.18, .37],
  gilded_hob: [.10, .73, -.096, .45],
  // The broad eyespot closes inward. The high, narrower wing already
  // crosses the gorget, so take it back toward the resting left flank.
  gorget_moth: [.23, .69, .091, .27],
  gorget_moth_stride: [.29, .83, -.132, .36],
  gorget_moth_tell: [.16, .63, -.082, .21],
  gorget_moth_strike: [.17, .66, -.045, .24],
  huntsman_of_the_glade: [.12, .72, .052, .42],
  huntsman_of_the_glade_tell: [.12, .72, -.086, .39],
  // The vault already lies only .55 high. Pull the spear shoulder
  // back over the knees rather than standing the antlers up again.
  huntsman_of_the_glade_strike: [.06, .42, -.225, .14],
  armillary_countess: [.09, .68, -.086, .42],
};

const ease = (p: number): number => {
  const t = Math.max(0, Math.min(1, p));
  return t * t * (3 - 2 * t);
};

export function fallLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if (!(progress >= 0 && progress <= 1) || item.pale !== undefined ||
      (!elite && item.form !== 'regular' && item.form !== 'helper' && item.form !== 'event')) return;
  const match = /^field-la7(?:-tough|-veteran)?\/enemy_la7_(.+?)(_stride|_tell|_strike)?$/.exec(key);
  if (!match) return;
  const body = match[1]!;
  if (!Object.hasOwn(folds, body)) return;
  const [support, shoulder, across, down] = folds[body + (match[2] ?? '')] ?? folds[body]!;
  // The plate locks before it tips, the crest breaks sideways first,
  // and the Moth stalls its wings while the scene drops its anchor.
  const plate = body === 'blackthorn_knight', wing = body === 'gorget_moth';
  const delay = wing ? .25 : plate ? .19 : elite ? .15 : .08;
  const fold = ease((progress - delay) / (1 - delay));
  const tip = ease((progress - (wing || plate ? delay : 0)) / (elite ? .64 : .78));
  const x = w * across * tip, y = h * down * fold;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -support * h, to: -shoulder * h, dx: x * c - y * s, dy: x * s + y * c };
}
