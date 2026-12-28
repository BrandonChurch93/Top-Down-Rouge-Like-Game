import type { PictureBend, WorldItem } from '../../contracts/world';

// Rows measured up from the bottom-centre anchor, as fractions of the
// retained cut. Keep the support planted and carry everything above the
// hinge together. The last pair is the fold in facing space, in heights.
type Fold = readonly [support: number, hinge: number, across: number, down: number];
const folds: Readonly<Record<string, Fold>> = {
  // The sword falls out to the right; the tower shield drops the other
  // way, over the bent knee. Keep the Lancer's long shaft straight.
  enemy_la8_marble_acolyte:        [.10, .65, -.16, .37],
  enemy_la8_marble_praetor:        [.09, .60, -.19, .34],
  enemy_la8_dawn_lancer:           [.08, .53,  .10, .28],
  // The wheel rolls onto a blade. The Censer rolls its cage to the
  // right as the feet give; the hollow Idol frame pitches forward.
  enemy_la8_brazen_eye_wheel:      [.04, .79,  .13, .46],
  enemy_la8_votive_censer:         [.07, .48,  .21, .28],
  enemy_la8_shattered_idol:        [.10, .59,  .12, .34],
  // Lower the tuning ring, portal and astrolabe towards their painted
  // resting sides. The Standard's plinth is the last part to turn.
  enemy_la8_choir_cantor:          [.09, .66, -.11, .40],
  enemy_la8_gate_prelate:          [.08, .73, -.15, .43],
  enemy_la8_standard_of_dawn:      [.12, .84, -.31, .45],
  // Fold the fans over the shaft, not the floor shadow. The Caller
  // falls toward the dropped staff; the Judicator sinks behind the rim.
  enemy_la8_winged_sentinel:       [.30, .82, -.13, .30],
  enemy_la8_chime_caller:          [.13, .66,  .19, .32],
  enemy_la8_judicator_of_the_gate: [.08, .65, -.22, .39],
};

function ease(t: number): number {
  const v = Math.max(0, Math.min(1, t));
  return v * v * (3 - 2 * v);
}

export function fallLA8(item: WorldItem, key: string, w: number, h: number, rot: number, progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.splitterAge !== undefined || !(progress >= 0 && progress <= 1)) return;
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if (!elite && item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') return;
  if (!item.look.startsWith('enemy_la8_')) return;
  const fold = folds[item.look];
  if (!fold || !/^field-la8(?:-tough|-veteran)?\//.test(key)) return;
  const cut = key.slice(key.indexOf('/') + 1);
  if (cut !== item.look && cut !== item.look + '_stride' && cut !== item.look + '_tell' && cut !== item.look + '_strike') return;

  // A diving Sentinel's shoulders are lower than in the spread fan.
  // Keep its spear point planted even when the locked cut is retained.
  const [support, hinge, across, down] = fold;
  const diving = item.look === 'enemy_la8_winged_sentinel' && cut.endsWith('_strike');
  const top = diving ? .70 : hinge;
  const foot = diving ? .23 : support;
  // Turn the striking side first. Let the knees (or wing roots) yield
  // later, with an extra beat of resistance under the elite armour.
  const twist = ease(progress / .72);
  const buckle = elite ? ease((progress - .32) / .68) : ease((progress - .16) / .84);
  const dx = Math.sign(w) * h * across * twist;
  const dy = h * down * buckle;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -foot * h, to: -top * h, dx: dx * c - dy * s, dy: dx * s + dy * c };
}
