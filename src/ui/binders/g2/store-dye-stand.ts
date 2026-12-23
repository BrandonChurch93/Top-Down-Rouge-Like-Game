// Phase 2, Store only. These are small material studies, NOT pictures or a way
// to request one. Retire this pass when the plinth has its own dressed views.
import styles from '../../../data/ui/styles.json';
import type { LayoutElement } from '../../layouts';
import { drape, features, fitting } from './store-cloth-stand';

// GAME-PLAN-catalogue.md, Armour (KN1-1, CO1, CO9, CO2, CO10) and Dyes
// (CO3, CO11, CO4, CO12, CO13). Local colour approximations of the Look
// descriptions, not sampled assets or new inventory. An empty look wears
// Knight's Plate; an unrecognised ID must not quietly acquire that look.
const ink = '#000000', crimson = '#b51e36', fold = '#69132b', gold = '#edbc52';
const bright = styles.treatments.cream.edge, ivory = styles.icon_colors.light;
const iron = '#829ab4', silver = '#d3e0ec', bronze = '#b4773e';
type Finish = readonly [plate: string, edge: string, shade: string];
const original: Readonly<Record<string, Finish>> = {
  armour_default: [iron, gold, '#405775'],
  armour_borderland_keep: ['#74899c', gold, '#435161'],
  armour_blackwood_weald: ['#47513a', bronze, '#242f25'],
  armour_blighted_mire: ['#858881', '#b3b597', '#48514a'],
  armour_scorched_wastes: ['#d5a458', '#ffdc95', '#946633'],
  armour_frostpeak_pass: ['#b3d6ec', bright, '#6889a7'],
  armour_ashen_citadel: ['#464450', '#8c8291', '#24212d'],
  armour_fae_court: ['#458677', '#88d8aa', '#245450'],
  armour_winged_lancer: ['#92a6bc', silver, '#4c617c'],
  armour_tourney_champion: [ivory, gold, '#998566'],
  armour_lion_knight: [bronze, '#f2bf76', '#754023'],
  armour_raven_knight: ['#253453', '#627697', '#111a30'],
  armour_old_legion: ['#91918b', '#c6c5bb', '#4e504e'],
  armour_winged_helm: [iron, silver, '#43526b'],
  armour_crown_of_swords: ['#697587', silver, '#343b4d'],
  armour_crowned_marshal: [iron, '#ffd767', '#394867'],
  armour_dragonslayer: ['#4c4351', ivory, '#272631'],
  armour_sunward_paladin: [silver, gold, '#778299'],
  armour_gravewarden: ['#302e38', '#726a68', '#17151d'],
};
const dyes: Readonly<Record<string, Finish>> = {
  dye_steel: ['#bccdda', '#f5fbff', '#657991'],
  dye_fire: ['#d1581e', '#ffefb0', '#813017'],
  dye_frost: ['#edfeff', styles.treatments.cyan.color, '#439fbf'],
  dye_storm: ['#293c93', '#d9f6ff', '#182058'],
  dye_holy: ['#fff0cc', '#ebc271', '#c39553'],
  dye_blight: ['#b8cf36', '#653468', '#727f1e'],
  dye_azure_and_gold: ['#126bd5', gold, '#103f92'],
  dye_forest_green_and_silver: ['#136048', silver, '#093a32'],
  dye_sand_and_turquoise: ['#d8b88c', '#087f83', '#987043'],
  dye_royal_purple_and_silver: ['#603bb6', '#ebe8ff', '#38246b'],
  dye_tarnished: ['#636764', '#7f9b71', '#423f3a'],
  dye_gilded: ['#efb828', '#a56426', '#b47617'],
  dye_blackened: ['#242e40', '#b9c4cb', '#111826'],
  dye_pale_bone: ['#ead5a1', '#584134', '#a28b61'],
  dye_yellow_and_black: ['#f4df31', '#19181c', '#bd921b'],
  dye_black_and_white: ['#f4f3ec', '#16171b', '#96989f'],
  dye_verdigris_copper: ['#ae653c', '#f6aa67', '#663b2d'],
  dye_damascus_steel: ['#434956', '#dfebfa', '#272e3a'],
  dye_hammered_bronze: ['#995e2f', '#ff9e45', '#57381f'],
  dye_weathered_stone: ['#d0c9b7', '#5f6972', '#8d8679'],
  // CO13-1/3/5: crimson cloak. The matching-cloak comparison references
  // are not additional stock or an instruction to change the equipped cloak.
  dye_galaxy: ['#24225e', '#29d9d6', '#141437'],
  dye_many_coloured: ['#244ad1', '#17141e', '#172976'],
  dye_obsidian_ember: ['#39343b', '#ff901d', '#1c191e'],
};

// A local drawing grid, not game lengths. Fit the silhouette, including its
// contour, into the actual final picture. A row badge can overlap the well:
// use the larger clear rectangle beside or below it, never move the badge.
function place(box: number[], tag?: number[], stockCap?: number) {
  const [x, y, w, actual] = box;
  const h = stockCap !== undefined && stockCap > 0 ? Math.min(actual, stockCap) : actual;
  const fit = (width: number, height: number) => Math.min(width / 116, height / 100);
  let width = w, height = h;
  if (tag && tag[0] < x + w && tag[1] < y + h && tag[0] + tag[2] > x && tag[1] + tag[3] > y) {
    const left = tag[0] - x, below = y + h - tag[1] - tag[3];
    if (fit(left, h) >= fit(w, below)) width = left;
    else height = below;
  }
  const unit = fit(width, height);
  return { unit, centre: width / 2, top: h - height / 2 - 50 * unit };
}

/** No controls, labels, art addresses, equipment writes or animation clock.
 * The caller supplies the complete angle from the existing plinth input. */
export function standDye(
  well: LayoutElement, dye: string, armour = 'armour_default', degrees: number,
  tag?: number[], stockCap?: number, cloth?: { id: string; mount: string },
): void {
  if (!well.box || !Object.hasOwn(original, armour) || (dye !== 'dye_default' && !Object.hasOwn(dyes, dye))) return;
  const fitted = cloth && fitting(cloth.mount, cloth.id);
  if (cloth && !fitted) return;
  const { unit, centre, top } = place(well.box, tag, stockCap);
  if (!(unit > 0)) return;
  const [plate, edge, shade] = dye === 'dye_default' ? original[armour] : dyes[dye];
  const children: LayoutElement[] = [];
  // assets-src/rider/plinth/owed.json: right profile -> head-on -> left
  // profile -> back. Positive lateral distance is the knight's lance side.
  const yaw = degrees * Math.PI / 180;
  const right = Math.cos(yaw), front = Math.sin(yaw);
  const profile = Math.abs(right);
  const across = (forward: number, side = 0) => forward * right - side * front;
  const depth = (forward: number, side = 0) => forward * front + side * right;
  const layers: { z: number; draw: () => void }[] = [];
  const layer = (z: number, draw: () => void) => { layers.push({ z, draw }); };
  // All centres are in the same view; light comes from upper left even on
  // the other profile. Outline the outside, not every highlight or seam.
  function mark(x: number, y: number, w: number, h: number, fill: string, oval = true, rim = 0): void {
    children.push({
      name: 'plinth detail ' + children.length,
      box: [centre + (x - w / 2) * unit, top + (y - h / 2) * unit, w * unit, h * unit],
      shape: oval ? 'ellipse' : 'rect', fill,
      ...(rim ? { stroke: ink, stroke_w: rim * unit } : {}),
    });
  }
  const mass = (x: number, y: number, w: number, h: number, fill: string) => mark(x, y, w, h, fill, true, 1.6);
  const bar = (x: number, y: number, w: number, h: number, fill: string) => mark(x, y, w, h, fill, false);

  // An inset on the breast and on the helm. Keep the armour's silhouette
  // and the light fixed: these are changes to the material alone.
  function enamel(x: number, y: number): void {
    switch (dye) {
      case 'dye_black_and_white':
      case 'dye_many_coloured': {
        const quarters = dye === 'dye_black_and_white';
        bar(x - 3, y - 2, 6, 4, quarters ? edge : '#e13a48');
        bar(x + 3, y + 2, 6, 4, quarters ? edge : '#12b680');
        bar(x - 3, y + 2, 6, 4, quarters ? plate : '#ffd23d');
        bar(x + 3, y - 2, 6, 4, plate);
        bar(x - 3, y + 4, 6, 1, edge);
        bar(x + 3, y + 4, 6, 1, quarters ? plate : edge);
        break;
      }
      case 'dye_galaxy':
        mark(x, y, 12, 2, edge);
        mark(x - 3, y - 2, 2, 2, bright);
        mark(x + 4, y + 2, 1.5, 1.5, bright);
        break;
      case 'dye_damascus_steel':
        for (const dy of [-2, 2]) {
          mark(x - 2, y + dy, 8, 1.6, edge);
          mark(x + 3, y + dy - 1, 6, 1.4, edge);
        }
        break;
      case 'dye_tarnished':
      case 'dye_verdigris_copper':
      case 'dye_hammered_bronze': {
        const oxide = dye === 'dye_verdigris_copper';
        const spot = oxide ? '#47aa8f' : dye === 'dye_tarnished' ? '#9a492b' : shade;
        mark(x - 3, y, oxide ? 7 : 4, 5, spot);
        mark(x + 3, y - 2, 4, 3, spot);
        mark(x + 3, y, 3, 1, edge);
        break;
      }
      case 'dye_gilded':
        for (const side of [-1, 1]) {
          mark(x + side * 3, y, 6, 6, edge);
          mark(x + side * 3, y - 1, 3, 3, plate);
        }
        break;
      case 'dye_storm':
      case 'dye_pale_bone':
      case 'dye_weathered_stone':
      case 'dye_obsidian_ember':
        bar(x - 1, y - 2, 1.4, 4, edge);
        bar(x, y, 4, 1.4, edge);
        bar(x + 1, y + 2, 1.4, 4, edge);
        if (dye === 'dye_storm') bar(x + 2, y - 2, 1.4, 4, edge);
        break;
      case 'dye_holy':
        bar(x, y, 9, 1.5, '#d98915');
        bar(x, y, 1.5, 8, '#d98915');
        mark(x, y, 5, 5, '#f6b526');
        break;
      case 'dye_blight':
        for (const dx of [-4, 0, 4]) mark(x + dx, y + 1, 2.5, 6, edge);
        break;
      case 'dye_yellow_and_black':
        bar(x, y + 3, 13, 3, edge);
        break;
    }
  }

  const leather = '#301d23';
  const [bay, chestnut, mane, girth] = fitted?.coat ?? ['#844329', '#ae6440', leather, 0] as const;
  const length = 32 + 31 * profile + girth;
  mark(0, 94, length + 9, 7, '#00000066');
  for (const end of [-1, 1]) for (const side of [-1, 1]) {
    const forward = end * 20 + side * 3;
    const x = across(forward, side * 8);
    const near = depth(forward, side * 8);
    const foot = 91 + near / 8;
    layer(near, () => {
      mass(x, 71, 10, 19, near > 0 ? bay : mane);
      mark(x + right, (76 + foot) / 2, 6, foot - 75, mane, false, 1.3);
      mass(x + right * 2, foot, 9, 6, ink);
    });
  }
  layer(depth(-33) - 1, () => {
    mass(across(-34), 65, 15, 29, mane);
    mass(across(-40), 76, 12, 22, mane);
  });
  layer(0, () => {
    mass(0, 62, length, 30 + girth, bay);
    mark(-2, 58, length - 7, 20 + girth, chestnut);
    if (cloth && fitted) {
      drape(mark, cloth.id, fitted.weave, length);
      if (cloth.mount === 'mount_gryphon') {
        for (let i = 0; i < 4; i++) mark(across(-16 + 4 * i), 55 - i * 2, 22, 7, i % 2 ? chestnut : bay, true, 1);
      }
    } else {
      mass(0, 56, 24 + 16 * profile, 24, fold);
      mark(0, 54, 21 + 15 * profile, 20, gold);
      mark(0, 53, 20 + 14 * profile, 18, crimson);
    }
  });
  layer(depth(30) + 1, () => {
    const neck = across(26), head = across(34);
    mass(neck, 48, 22, 32, mane);
    mark(neck + 2 * right, 48, 17, 28, bay);
    for (const side of [-1, 1]) mass(across(32 + side * 3, side * 5), 29, 5, 12, bay);
    mass(head, 39, 19, 21, chestnut);
    mass(across(41), 46, 16, 12, bay);
    mark(across(44), 47, 10, 7, mane);
    bar(across(39), 44, 12, 2, gold);
    if (cloth && fitted) features(mark, cloth.mount, across, fitted.coat);
    if (front > -0.8) {
      const eye = head + right * 3;
      mark(eye, 37, 4, 4, ink);
      mark(eye - 0.5, 36.5, 1.6, 1.6, bright);
    }
  });

  // Cloak hangs at rest, behind the chest from the front, over it at the back.
  layer(depth(-13) - 1, () => {
    const wide = armour === 'armour_scorched_wastes' ? 8 : 0;
    const x = across(-13);
    mass(x, 46, 30 + wide, 39, fold);
    mark(x - 2, 44, 24 + wide, 35, crimson);
    mark(x + 6, 49, 5, 25, fold);
    if (armour === 'armour_fae_court' || armour === 'armour_winged_helm') mark(x - 8, 60, 10, 24, crimson);
    if (armour === 'armour_frostpeak_pass') mark(x, 62, 20, 6, ivory);
    if (armour === 'armour_default' || armour === 'armour_crowned_marshal') {
      bar(x, 46, 14, 2, gold);
      bar(x, 46, 2, 14, gold);
      mark(x, 46, 9, 9, gold);
    }
  });
  layer(1, () => {
    mass(0, 42, 26, 28, edge);
    mark(0, 42, 22, 24, shade);
    mark(-1, 40, 20, 20, plate);
    enamel(0, 41);
    bar(0, 50, 19, 3, edge);
    if (armour === 'armour_old_legion' || armour === 'armour_scorched_wastes') bar(0, 46, 19, 2, shade);
  });
  for (const side of [-1, 1]) {
    const shoulder = across(-3, side * 12);
    layer(depth(-3, side * 12) + 2, () => {
      const leg = across(4, side * 13);
      mass(leg, 56, 12, 18, shade);
      mark(leg - 1, 54, 10, 11, plate);
      mass(leg + 2 * right, 65, 12, 7, leather);
      mass(shoulder, 36, 15, 13, edge);
      mark(shoulder, 35, 13, 10, plate);
      if (armour === 'armour_borderland_keep') bar(shoulder, 34, 15, 8, plate);
      if (armour === 'armour_frostpeak_pass') mark(shoulder, 33, 17, 10, bright);
      if (armour === 'armour_tourney_champion' && side < 0) mass(shoulder, 32, 12, 21, edge);
      if (armour === 'armour_winged_lancer' || armour === 'armour_raven_knight') {
        const span = armour === 'armour_winged_lancer' ? 21 : 12;
        for (const dy of [0, 4]) mark(shoulder, 31 + dy, span - dy, 4, edge, true, 1);
      }
      if (armour === 'armour_fae_court' || armour === 'armour_blackwood_weald' || armour === 'armour_ashen_citadel') {
        for (const dx of [-4, 0, 4]) mark(shoulder + dx, 32 + Math.abs(dx), 6, 10, edge, true, 1);
      }
      if (armour === 'armour_dragonslayer') {
        mark(shoulder, 33, 16, 7, ivory);
        for (const dx of [-5, 0, 5]) mark(shoulder + dx, 38, 3, 8, ivory);
      }
    });
  }
  layer(2, () => {
    const helm = across(1);
    switch (armour) {
      case 'armour_default':
      case 'armour_crowned_marshal':
      case 'armour_winged_helm':
        mass(across(-6), 9, 19, 10, crimson);
        mark(across(-7) - 1, 7, 12, 3, '#ef4d45');
        if (armour === 'armour_crowned_marshal') mass(across(5), 8, 10, 9, crimson);
        break;
      case 'armour_old_legion': mark(0, 9, 25, 8, crimson, false, 1.5); break;
      case 'armour_lion_knight':
      case 'armour_sunward_paladin':
        for (const dx of [-14, -10, -5, 0, 5, 10, 14]) {
          const lion = armour === 'armour_lion_knight';
          mass(dx, 13 + dx * dx / 20, lion ? 10 : 5, lion ? 13 : 18, edge);
        }
        break;
      case 'armour_gravewarden':
        mark(across(-19), 26, 3, 36, leather, false, 1);
        bar(across(-19), 9, 12, 3, leather);
        mark(across(-19) - 5, 16, 7, 10, gold, false, 1.5);
        mass(helm, 20, 28, 30, ink);
        break;
      case 'armour_blackwood_weald':
        for (const side of [-1, 1]) {
          mass(side * 10, 11, 4, 16, edge);
          bar(side * 13, 10, 7, 3, edge);
        }
        break;
      case 'armour_ashen_citadel': mass(0, 12, 7, 18, edge); break;
      case 'armour_blighted_mire': mass(across(-5), 10, 6, 15, shade); break;
      case 'armour_fae_court': mass(0, 14, 16, 20, edge); break;
    }
    mass(helm, 22, 24, 23, shade);
    mark(helm - 1, 20, 21, 18, plate);
    enamel(helm, 18);
    mark(helm - 5, 14, 8, 2, bright);
    if (front > -0.8) {
      const visor = across(6);
      mark(visor, 24, 19 - 4 * profile, 5, ink);
      bar(visor, 28, 12, 2, edge);
      if (armour === 'armour_raven_knight') mass(across(12), 26, 12, 6, shade);
      if (armour === 'armour_lion_knight') mass(across(9), 28, 10, 7, edge);
    }
    switch (armour) {
      case 'armour_scorched_wastes': mass(helm, 14, 26, 8, edge); break;
      case 'armour_blighted_mire': mass(helm, 19, 33, 5, edge); break;
      case 'armour_borderland_keep':
      case 'armour_crown_of_swords':
      case 'armour_crowned_marshal':
        for (const dx of [-8, 0, 8]) mark(helm + dx, 12, 5, armour === 'armour_crown_of_swords' ? 16 : 8, edge, false, 1);
        bar(helm, 15, 22, 3, edge);
        break;
      case 'armour_frostpeak_pass':
      case 'armour_winged_helm':
        for (const dx of [-12, 12]) mass(helm + dx, 14, armour === 'armour_winged_helm' ? 8 : 4, 19, edge);
        break;
    }
  });
  // One upright lance, in the same gauntlet throughout. On the left profile
  // this group passes behind the rider and horse, never into the rein hand.
  const grip = across(15, 15);
  layer(depth(15, 15), () => {
    mark(grip, 35, 3, 54, '#ac753a', false, 1.2);
    mass(grip, 9, 5, 13, silver);
    bar(grip, 14, 5, 3, gold);
    mass(across(8, 14), 41, 17, 9, shade);
    mass(grip, 42, 9, 10, plate);
    bar(grip, 45, 8, 2, edge);
  });
  layers.sort((a, b) => a.z - b.z).forEach(part => part.draw());
  well.clip = true;
  well.children = children;
}
