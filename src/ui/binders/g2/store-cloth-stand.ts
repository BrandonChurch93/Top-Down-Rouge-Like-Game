// Phase 2 material studies only. Catalogue CO8-1..6 and Stable, not painted
// assets or equipment data. All measures are in the mounted stand's grid.
type Stitch = (x: number, y: number, w: number, h: number, fill: string, oval?: boolean, rim?: number) => void;
type Coat = readonly [body: string, light: string, dark: string, girth: number];
const coats: Readonly<Record<string, Coat>> = {
  mount_destrier: ['#844329', '#ae6440', '#301d23', 0],
  mount_giant_boar: ['#593524', '#895238', '#322022', 6],
  mount_war_wolf: ['#625751', '#9a8c7c', '#39343a', 2],
  mount_aurochs: ['#48332d', '#765141', '#201920', 8],
  mount_sabre_cat: ['#b57232', '#e8ad55', '#48312d', 0],
  mount_war_bear: ['#d9cdb5', '#fff4dc', '#8b817b', 8],
  mount_wingless_drake: ['#a43227', '#ef6235', '#541d29', 3],
  mount_ninth: ['#e7dcca', '#fff9eb', '#978379', -2],
  mount_gryphon: ['#abb9c9', '#e0e6f0', '#506079', 2],
};
type Weave = readonly [ground: string, shadow: string, thread: string];
const weaves: Readonly<Record<string, Weave>> = {
  horse_cloth_crimson_sunbursts: ['#b51e36', '#70142c', '#ffd467'],
  horse_cloth_midnight_chevrons: ['#182957', '#0b1533', '#d3e0ec'],
  horse_cloth_pine_leaves: ['#14533e', '#082f28', '#efc65b'],
  horse_cloth_amber_steps: ['#dc962e', '#95551a', '#302b2b'],
  horse_cloth_ivory_loops: ['#ffeaca', '#cda677', '#095458'],
  horse_cloth_copper_lozenges: ['#514966', '#342b49', '#e29260'],
};

export function fitting(mount: string, id: string) {
  if (!Object.hasOwn(coats, mount) || !Object.hasOwn(weaves, id)) return undefined;
  return { coat: coats[mount], weave: weaves[id] };
}

// The broadside carries five repeats. At the two ends only the central three
// show, rather than crushing the embroidery to the width of a single thread.
export function drape(mark: Stitch, id: string, weave: Weave, length: number): void {
  const [ground, shade, thread] = weave;
  const width = length - 3;
  const count = width >= 48 ? 5 : 3;
  const pitch = (width - 4) / count;
  mark(0, 63, width, 28, shade, true, 1.4);
  mark(0, 66, width, 19, shade, false);
  mark(0, 65, width - 2, 18, ground, false);
  if (id === 'horse_cloth_midnight_chevrons') mark(0, 67, width - 2, 2, thread, false);
  for (let i = 0; i < count; i++) {
    const x = pitch * (i - (count - 1) / 2);
    const dx = Math.min(3.2, pitch * 0.29);
    mark(x - dx, 61, 2.4, 10, shade);
    switch (id) {
      case 'horse_cloth_crimson_sunbursts':
        mark(x, 74, pitch, 6, thread);
        mark(x, 73, pitch - 1, 5, ground);
        mark(x, 69, dx * 2.6, 1.6, thread, false);
        mark(x, 69, 1.6, 9, thread, false);
        for (const side of [-1, 1]) for (const dy of [-2.4, 2.4]) mark(x + side * dx * 0.8, 69 + dy, 1.8, 1.8, thread);
        mark(x, 69, 5, 5, thread);
        break;
      case 'horse_cloth_midnight_chevrons':
      case 'horse_cloth_copper_lozenges': {
        const closed = id === 'horse_cloth_copper_lozenges';
        const y = closed ? 69 : 70;
        mark(x - dx, y, 2.6, 3, thread);
        mark(x, y + 2.5, 3, 2.6, thread);
        mark(x + dx, y, 2.6, 3, thread);
        if (closed) mark(x, y - 2.5, 3, 2.6, thread);
        for (const side of [-1, 1]) {
          mark(x + side * dx / 2, y + 1.25, 2.5, 2.5, thread);
          if (closed) mark(x + side * dx / 2, y - 1.25, 2.5, 2.5, thread);
        }
        break;
      }
      case 'horse_cloth_pine_leaves':
        mark(x, 70, 1.6, 8, thread, false);
        for (const side of [-1, 1]) {
          mark(x + side * dx / 2, 70, dx, 3, thread);
          mark(x + side * dx, 68, 2, 4, thread);
        }
        break;
      case 'horse_cloth_amber_steps':
        mark(x - pitch / 4, 67, pitch / 2 + 1, 2, thread, false);
        mark(x, 70, 2, 8, thread, false);
        mark(x + pitch / 4, 73, pitch / 2 + 1, 2, thread, false);
        if (i) mark(x - pitch / 2, 70, 2, 8, thread, false);
        break;
      case 'horse_cloth_ivory_loops':
        for (const side of [-1, 1]) {
          const cx = x + side * pitch / 4;
          mark(cx, 69, pitch * 0.54, 9, thread);
          mark(cx, 69, pitch * 0.29, 5, ground);
        }
        break;
    }
  }
}

// Supplied in the stand's head layer, so horns and beaks pass behind the
// rider on the way round, just as the muzzle and ears do.
export function features(mark: Stitch, mount: string, across: (forward: number, side?: number) => number, coat: Coat): void {
  const [body, light, dark] = coat;
  const bone = '#fff0cf';
  for (const s of [-1, 1]) {
    switch (mount) {
      case 'mount_giant_boar':
        mark(across(42, s * 6), 49, 7, 8, bone, true, 1);
        mark(across(46, s * 8), 45, 4, 10, bone);
        break;
      case 'mount_aurochs':
        mark(across(35, s * 9), 31, 13, 6, bone, true, 1);
        mark(across(38, s * 15), 26, 5, 14, bone, true, 1);
        mark(across(41, s * 17), 19, 3, 9, bone);
        break;
      case 'mount_ninth':
        mark(across(30, s * 8), 23, 4, 20, light, false, 1);
        mark(across(28, s * 14), 17, 12, 3, light, false, 1);
        for (const d of [13, 19]) mark(across(28 - d / 3, s * d), 12, 3, 12, light, false, 1);
        break;
      case 'mount_sabre_cat':
        mark(across(40, s * 5), 53, 4, 15, bone, true, 1);
        for (const y of [41, 47, 53]) mark(across(y / 2, s * 6), y, 4, 4, dark);
        break;
      case 'mount_war_bear':
        mark(across(30, s * 8), 31, 10, 10, dark);
        mark(across(30, s * 8), 31, 7, 7, light);
        mark(across(22, s * 6), 51, 14, 19, body);
        break;
      case 'mount_war_wolf':
        mark(across(25, s * 9), 50, 14, 21, light);
        mark(across(29, s * 10), 56, 8, 15, dark);
        break;
    }
  }
  if (mount === 'mount_wingless_drake') {
    for (let i = 0; i < 4; i++) mark(across(17 + 4 * i), 39 - 5 * i, 6, 11, '#ffad47', true, 1);
  }
  if (mount === 'mount_gryphon') {
    mark(across(44), 45, 15, 9, '#e7aa37', true, 1);
    mark(across(49), 49, 5, 9, '#e7aa37');
  }
}
