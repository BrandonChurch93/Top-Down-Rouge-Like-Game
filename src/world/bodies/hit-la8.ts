import type { PictureBend, WorldItem } from '../../contracts/world';
import { usesToughField } from '../sheets/levels';
import { FLAG } from '../sheets/words';

// Match the pace strip so the hit adds to the current step, including
// on the wheel's spoke, the cage feet and the Standard's broad plinth.
type Pull = readonly [plant: number, shoulder: number, back: number, dip: number];
const pulls: Readonly<Record<string, Pull>> = {
  enemy_la8_marble_acolyte:        [.15, .57, .068, .025],
  enemy_la8_brazen_eye_wheel:      [.06, .34, .046, .013],
  enemy_la8_marble_praetor:        [.17, .56, .064, .055],
  enemy_la8_choir_cantor:          [.12, .47, .046, .019],
  enemy_la8_votive_censer:         [.08, .32, .048, .032],
  enemy_la8_dawn_lancer:           [.16, .49, .078, .034],
  enemy_la8_shattered_idol:        [.18, .39, .045, .027],
  enemy_la8_gate_prelate:          [.12, .64, .056, .026],
  enemy_la8_standard_of_dawn:      [.24, .78, .074, .015],
  enemy_la8_judicator_of_the_gate: [.19, .55, .076, .058],
  enemy_la8_chime_caller:          [.09, .46, .061, .025],
};

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u*u*(3-2*u);
}

export function hitLA8(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { look, form } = item;
  const elite = form === 'elite' || form === 'namedElite' || form === 'veteran';
  const recruit = item.fieldRecruit === true && (form === 'helper' || form === 'event') &&
    item.pose !== 'air' && look !== 'enemy_la8_winged_sentinel';
  if (item.kind !== 'enemy' || (!elite && form !== 'regular' && !recruit) || !look.startsWith('enemy_la8_') ||
      item.card || item.state !== undefined || item.deadAt !== undefined || item.heldSince !== undefined ||
      item.splitterAge !== undefined || item.raiseRise !== undefined || item.huntEntry !== undefined ||
      item.glamour || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable) ||
      !(progress >= 0 && progress <= 1)) return;
  const tough = key.startsWith('field-la8-tough/');
  const base = (tough ? 'field-la8-tough/' : key.startsWith('field-la8-veteran/') ? 'field-la8-veteran/' : 'field-la8/') + look;
  const stride = key === base + '_stride';
  if (!stride && key !== base) return;

  function bend(plant: number, shoulder: number, across: number, down: number): PictureBend {
    const x = Math.sign(w)*h*across, y = h*down;
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -plant*h, to: -shoulder*h, dx: x*c-y*s, dy: x*s+y*c };
  }

  if (look === 'enemy_la8_winged_sentinel') {
    // In both fans the left crest is higher. Shear it toward the helm,
    // then reopen over the running beat. The spear stays below the roots.
    const tuck = 1-ease((progress-.18)/.82);
    return bend(1-(stride ? 27 : 30)/129, 1-(stride ? 13 : 5)/129,
      (stride ? .046 : .062)*tuck, (stride ? .012 : .022)*tuck);
  }
  const pull = pulls[look];
  if (!pull) return;
  const [plant, shoulder, back, dip] = pull;
  const heavy = look === 'enemy_la8_marble_praetor' ||
    ((look === 'enemy_la8_dawn_lancer' || look === 'enemy_la8_standard_of_dawn') &&
      (tough || usesToughField(item)));
  if (elite || heavy) {
    // Plate dips first, then the shield catches up. Elite shoulders
    // recoil immediately and sink into the full stagger before bracing.
    const lag = ease(progress/.4), brace = 1-ease((progress-.44)/.56);
    return bend(plant, shoulder, -back*(elite ? .68+.32*lag : .24+.76*lag)*brace,
      dip*(elite ? .35+.65*lag : 1-.38*lag)*brace);
  }
  const release = ease(progress);
  return bend(plant, shoulder, -back*(1-release), dip*4*release*(1-release));
}
