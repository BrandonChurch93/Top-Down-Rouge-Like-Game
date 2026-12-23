// STAND-IN, Phase 2 Store only. Small studies of the catalogue descriptions,
// not art addresses, equipment or a source of things for sale. Remove with
// the Store's other studies when dressed plinth pictures take their place.
import type { LayoutElement } from '../../layouts';

const ink = '#000000', gold = '#ffc84a', bone = '#ffeac2', steel = '#d3e5f4';
type Mark = (x: number, y: number, width: number, height: number, fill: string, round?: boolean) => void;
type Banner = { field: string; division: string; thread: string; charge: string[] };

// KN1-1, CO5, CO6. A counted stitch chart for each charge: X the main
// thread, + a catch of light, o a dark cut. Dots show the field through.
const banners: Readonly<Record<string, Banner>> = {
  banner_default: {
    field: '#c42337', division: '#83122b', thread: gold,
    charge: [
      '.......X.......', '...X...X...X...', '....X.XXX.X....', '.X..XXXXXXX..X.',
      '..XXXX+++XXXX..', '...XX+++++XX...', 'XXXX+++++++XXXX', '...XX+++++XX...',
      '..XXXX+++XXXX..', '.X..XXXXXXX..X.', '....X.XXX.X....', '...X...X...X...', '.......X.......',
    ],
  },
  banner_charging_boar: {
    field: '#e7a636', division: '#9f2633', thread: ink,
    charge: [
      '.....X.X.X.....', '...XXXXXXXX.X..', 'X.XXXXXXXXXXX..', 'XXXXXXXXXXXXXX.',
      '..XXXXXXXXX+XXX', '..XXXXXXXXXXX+X', '..XXXXXXXXX++..', '...XX..XXXX....',
      '..XX....XX.X...', '.X.......X..XX.',
    ],
  },
  banner_white_tower: {
    field: '#506585', division: '#252733', thread: '#fff2d7',
    charge: [
      'XX..XX..XX', 'XX..XX..XX', 'XXXXXXXXXX', '.XXXXXXXX.', '..XXXXXX..',
      '..XXooXX..', '..XXooXX..', '..XXXXXX..', '..XXXXXX..', '.XXXXXXXX.',
      '.XXXooXXX.', '.XXooooXX.', 'XXXooooXXX', 'XXXooooXXX',
    ],
  },
  banner_silver_crescent: {
    field: '#1a376f', division: '#101323', thread: '#c4dafa',
    charge: [
      'X.............X', 'X.............X', 'XX...........XX', 'XXX.........XXX',
      'XXXX.......XXXX', '.XXXX.....XXXX.', '.XXXX+++++XXXX.', '..XXXXXXXXXXX..',
      '...XXXXXXXXX...', '.....XXXXX.....',
    ],
  },
  banner_black_raven: {
    field: '#efdbad', division: '#bf752b', thread: ink,
    charge: [
      'X.............X', 'XXX..........XX', 'XXXX..XX...XXXX', '.XXXX.X+X.XXXX.',
      'XXXXXXX.XXXXXXX', '.XXXXXXXXXXXXX.', '..X.XXXXXXX.X..', '...X..XXX..X...',
      '......XXX......', '.....XXXXX.....', '....XX.X.XX....',
    ],
  },
  banner_golden_stag: {
    field: '#13603d', division: '#101620', thread: '#ffbf35',
    charge: [
      '..X.........X..', 'X.X.........X.X', 'X.X..X...X..X.X', 'XXX..X...X..XXX',
      '.XXXXX...XXXXX.', '..XX.......XX..', 'X..XX.....XX..X', '.XXXX.....XXXX.',
      '....XX...XX....', '.....XXXXX.....', '......XXX......', '.......X.......',
    ],
  },
  banner_silver_wolf: {
    field: '#8a2131', division: '#161726', thread: '#d2dfeb',
    charge: [
      '.........XXXX', '.....X..XXXX.', '.....XXXXoX..', '.....XXXXXXX.',
      '....XXXXXX...', '...XXXXXX....', '....XXXXX..XX', '...XXXXXXXXX.',
      '...XXXXXX....', 'X..XXXXX.....', 'XXXXXXXXX....', '.XXXXX..XX...',
      '...XX....XX..', '...XXX...XXX.',
    ],
  },
  banner_upright_bear: {
    field: '#dd9331', division: '#b44a29', thread: ink,
    charge: [
      '...XX.XX....', '...XXXXXX...', '...XXXX+XXX.', '...XXXXXXX..',
      '..XXXXXX..XX', '.XXXXXXXXXX.', '.XXXXXXX....', '.XXXXXXXXXXX',
      '.XXXXXXXX...', 'XXXXXXXXX...', '.XXXX.XXX...', '..XXX..XX...',
      '..XXXX.XXXX.',
    ],
  },
  banner_gold_key: {
    field: '#096467', division: '#0b2029', thread: '#ffcc54',
    charge: [
      '........XXXX.', '.......XXXXXX', '.......XX..XX', '.......XX..XX',
      '.......XXXXXX', '......XXXXXX.', '.....XXX.....', '....XXX......',
      '...XXX.X.....', '..XXX.XXX....', '.XXXX..X.....', 'XX.XXX.......', '....X........',
    ],
  },
  banner_smiths_anvil: {
    field: '#af472e', division: '#292835', thread: '#c3d2dd',
    charge: [
      '...++++++++++++', 'XXXXXXXXXXXXXXX', '.XXXXXXXXXXXXX.', '...XXXXXXXXX...',
      '.....XXXXX.....', '......XXX......', '.....XXXXX.....', '....XXXXXXX....',
      '...XXXXXXXXX...', '..XXXXXXXXXXX..',
    ],
  },
  banner_broad_oak: {
    field: '#f6deb3', division: '#97562f', thread: '#164c36',
    charge: [
      '.....XXXXX.....', '...XXXXXXXXX...', '.XXXXXXoXXXXX..', '.XXXXXXXXXXXXX.',
      'XXXXXXXXXXXXXXX', 'XXXXoXXXXXXXXXX', '.XXXXXXoXXXXXX.', '...XX.XXX.XX...',
      '....XXXXXXX....', '......XXX......', '......XXX......', '.....XXXXX.....',
      '...XXX.X.XXX...',
    ],
  },
  banner_white_horseshoe: {
    field: '#182952', division: '#566e88', thread: bone,
    charge: [
      'XXXX.....XXXX', 'XXXX.....XXXX', 'XXX.......XXX', 'XoX.......XoX',
      'XXX.......XXX', 'XXX.......XXX', 'XoX.......XoX', 'XXXX.....XXXX',
      '.XXXX...XXXX.', '.XXoXXXXXoXX.', '..XXXXXXXXX..', '....XXXXX....',
    ],
  },
  banner_coiled_serpent: {
    field: '#616721', division: '#171a16', thread: '#ffd055',
    charge: [
      '....XXXXXX...', '...XXXXXoXX..', '..XXX..XXXX..', '..XXX........',
      '...XXXX......', '....XXXXX....', '......XXXXX..', '..XXXX..XXX..',
      '.XXXXXXXXXX..', 'XXX.....XXX.X', 'XXXX...XXXXXX', '.XXXXXXXXX...',
      '...XXXXX.....',
    ],
  },
};

// A 24 by 32 local grid. Keep the shallow fork identical on every field.
function flag(mark: Mark, id: string, { field, division, thread, charge }: Banner) {
  mark(1, 2, 22, 25, ink);
  for (let i = 0; i < 4; i++) {
    const width = 10 - i * 2;
    mark(1, 27 + i, width, 1, ink);
    mark(23 - width, 27 + i, width, 1, ink);
  }
  mark(2, 3, 20, 23, field);
  for (let i = 0; i < 4; i++) {
    const width = 9 - i * 2;
    mark(2, 26 + i, width, 1, field);
    mark(22 - width, 26 + i, width, 1, field);
  }
  switch (id) {
    case 'banner_charging_boar':
      for (let i = 0; i < 10; i++) mark(2 + i * 2, 24 - 2 * i, 2, 2 + 2 * i, division);
      break;
    case 'banner_black_raven':
    case 'banner_coiled_serpent':
      for (let i = 0; i < 20; i++) {
        const rise = id === 'banner_black_raven' ? Math.abs(i - 9.5) : Math.abs(i % 10 - 4.5);
        mark(2 + i, 12 + rise, 1, 4, division);
      }
      break;
    case 'banner_silver_wolf':
      for (let i = 0; i < 10; i++) {
        const wave = [0, 1, 0, -1][i % 4];
        mark(2 + i * 2, 21 + wave, 2, 5 - wave, division);
      }
      break;
    case 'banner_golden_stag': mark(2, 3, 20, 4, division); break;
    case 'banner_smiths_anvil':
      mark(2, 3, 10, 11, division);
      mark(12, 14, 10, 12, division);
      break;
    case 'banner_white_horseshoe':
      for (const x of [4, 10.5, 17]) mark(x, 3, 3, 23, division);
      break;
    case 'banner_broad_oak': mark(2, 20, 20, 6, division); break;
    case 'banner_default':
      for (const x of [2, 20]) mark(x, 3, 2, 23, division);
      break;
    default: mark(12, 3, 10, 23, division);
  }
  mark(0, 1, 24, 2, ink);
  mark(0.6, 1.4, 22.8, 0.9, '#b98243');
  for (const x of [3, 19]) mark(x, 0.5, 2, 4, field);

  // Outline the charge as a whole, not each stitch. Merge horizontal
  // runs so the shelf doesn't carry a separate element for every thread.
  const runs: [number, number, number, string][] = [];
  charge.forEach((row, i) => {
    for (const run of row.matchAll(/X+|o+|\++/g)) {
      const colour = run[0][0] === '+' ? '#fff2cf' : run[0][0] === 'o' ? ink : thread;
      runs.push([(24 - row.length) / 2 + run.index!, 14 - charge.length / 2 + i, run[0].length, colour]);
    }
  });
  for (const [x, y, w] of runs) mark(x - 0.6, y - 0.6, w + 1.2, 2.2, ink);
  for (const [x, y, w, colour] of runs) mark(x, y, w, 1.04, colour);
}

// UI17-1 and CO7. No floor: the card's reading area stays open.
const frames: Readonly<Record<string, readonly [string, string]>> = {
  card_frame_default: ['#382d33', '#e6ac49'],
  card_frame_riveted_iron: ['#485565', '#abbccc'],
  card_frame_carved_oak: ['#854428', '#e5a251'],
  card_frame_gold_filigree: ['#151625', gold],
  card_frame_castle_stone: ['#88827a', '#bbc0b9'],
  card_frame_stitched_leather: ['#9d4e2c', '#ffcb72'],
  card_frame_antler_bone: ['#e6cca3', '#765342'],
};

function frame(mark: Mark, id: string, [base, trim]: readonly [string, string]) {
  const band = (inset: number, width: number, colour: string) => {
    for (const x of [1 + inset, 23 - inset - width]) mark(x, 3 + inset, width, 28 - 2 * inset, colour);
    for (const y of [3 + inset, 31 - inset - width]) mark(1 + inset, y, 22 - 2 * inset, width, colour);
  };
  band(0, 4, ink);
  band(0.7, 2.6, base);
  if (id === 'card_frame_default') {
    band(1.2, 0.7, trim);
    for (const y of [4, 28]) mark(9, y, 6, 2, trim);
    return;
  }
  if (id === 'card_frame_castle_stone') {
    for (const x of [1, 7, 13, 19]) {
      mark(x, 0.5, 4, 4, ink);
      mark(x + 0.6, 1.2, 2.8, 3.5, trim);
      mark(x, 28, 0.6, 2.6, ink);
    }
  }
  for (const right of [false, true]) {
    const side: Mark = (x, y, w, h, fill, round) => mark(right ? 24 - x - w : x, y, w, h, fill, round);
    switch (id) {
      case 'card_frame_riveted_iron':
        for (const y of [10, 16, 22]) {
          side(1, y, 4, 0.8, ink);
          side(2.4, y + 2.8, 1.2, 1.2, trim, true);
        }
        break;
      case 'card_frame_carved_oak':
        for (const y of [10, 18]) {
          side(1.8, y, 2.4, 6, '#562d1c', true);
          side(1.6, y, 1.6, 3, trim, true);
          side(3, y + 1, 1.8, 2.6, trim, true);
          side(2.5, y + 4, 1.8, 2.5, '#ffc277', true);
          side(2, y + 4, 2.7, 0.9, ink);
        }
        break;
      case 'card_frame_gold_filigree':
        for (const y of [9, 15, 21]) {
          side(1.4, y, 4.8, 4.8, trim, true);
          side(2.1, y + 0.8, 3.5, 3.3, base, true);
          side(2.2, y + 2, 1.8, 1.6, trim, true);
          side(1.8, y + 3, 0.7, 4, trim);
        }
        break;
      case 'card_frame_castle_stone':
        for (const y of [6, 10, 14, 18, 22, 26]) {
          side(1, y, 4, 0.7, ink);
          side(1.7, y + 0.7, 2.5, 0.6, trim);
          if (y % 8 === 2) side(1.5, y, 2, 2.3, '#557635', true);
        }
        continue;
      case 'card_frame_stitched_leather':
        for (let i = 0; i < 10; i++) side(2.6, 8 + 1.8 * i, 0.8, 1.1, trim);
        for (const y of [4.6, 28.6]) for (const x of [6, 8, 10]) side(x, y, 1.2, 0.8, trim);
        break;
      case 'card_frame_antler_bone':
        for (const y of [10, 16, 22]) side(1.6, y, 2.8, 1.2, trim);
        for (const x of [1, 5, 9]) {
          side(x, x === 5 ? 1.5 : 0, 1.7, 4, ink);
          side(x + 1, 3, 2, 2, trim);
        }
        continue;
    }
    for (const y of [3, 26]) {
      const jewel = id === 'card_frame_gold_filigree', leather = id === 'card_frame_stitched_leather';
      side(0.5, y, 5.8, 5, ink, jewel || leather);
      side(1.1, y + 0.6, 4.6, 3.8, leather || jewel ? trim : '#788695', jewel || leather);
      side(2, y + 1, 2.6, 2.6, jewel ? '#e9751d' : ink, true);
      side(2.5, y + 1.2, 1.4, 1.4, jewel ? bone : steel, true);
    }
  }
}

/** Draw only into a final well. Owned NEW is nested in the status line,
 * outside the well; a storage notice may reduce the height from above. */
export function standHeraldry(well: LayoutElement, id: string, degrees: number, cap?: number): void {
  if (!well.box) return;
  const [, , width, height] = well.box;
  const room = cap !== undefined && cap > 0 ? Math.min(height, cap) : height;
  const unit = Math.min(width / 27, room / 34);
  if (!(unit > 0)) return;
  // A two-sided standard or an open frame. As the face turns away, keep
  // some breadth for the weave, shift the lip towards the near edge and
  // show the reverse stitching on the way back. Nothing moves the well.
  const angle = degrees * Math.PI / 180;
  const face = Math.cos(angle), side = Math.sin(angle);
  const across = unit * (0.28 + 0.72 * Math.abs(face));
  const middle = width / 2 + side * unit;
  const children: LayoutElement[] = [];
  const mark: Mark = (x, y, w, h, fill, round) => {
    const left = face < 0 ? 12 - x - w : x - 12;
    children.push({
      name: 'heraldry study ' + children.length,
      box: [middle + left * across, room / 2 + (y - 16) * unit, w * across, h * unit],
      shape: round ? 'ellipse' : 'rect', fill,
    });
  };
  if (Object.hasOwn(banners, id)) flag(mark, id, banners[id]);
  else if (Object.hasOwn(frames, id)) frame(mark, id, frames[id]);
  else return;
  if (Math.abs(side) > 0.01) {
    const lip = (face < 0 ? -side : side) > 0 ? 1 : 21;
    mark(lip, 4, 2 * Math.abs(side), 21, ink);
  }
  well.clip = true;
  well.children = children;
}
