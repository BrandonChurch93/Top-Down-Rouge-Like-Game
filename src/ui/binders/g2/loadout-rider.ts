import { COMMITTED } from '../../kit-register';
import { named } from '../../bind';
import type { LayoutElement } from '../../layouts';
import { nameOf } from '../../words';
import type { Kept } from './account';
import { fitting } from './store-cloth-stand';

// Glove position and distance to the stirrup in each original mount painting.
// The standalone cuts share a 240 × 380 canvas with the glove at (150, 210)
// and the stirrup 140 pixels below it. Mirror both around the plinth centre.
const seats: Record<string, [number, number, number]> = {
  mount_aurochs: [294, 122, 144],
  mount_destrier: [284, 118, 134],
  mount_giant_boar: [274, 128, 154],
  mount_gryphon: [284, 122, 142],
  mount_ninth: [290, 124, 138],
  mount_sabre_cat: [278, 124, 144],
  mount_war_bear: [250, 134, 150],
  mount_war_wolf: [268, 122, 146],
  mount_wingless_drake: [308, 118, 124],
};

// The mutation plates include more space around the Destrier than its kit cut.
// Glove x/y and glove-to-stirrup distance are in each plate's own pixels.
export const stageSeats: Record<string, [number, number, number]> = {
  mutation_fire_ember_hooves: [432, 246, 126],
  mutation_fire_blazing_hooves: [442, 242, 130],
  mutation_fire_scorched_earth: [444, 240, 130],
  mutation_storm_static_charge: [446, 204, 156],
  mutation_storm_stormcrest: [442, 200, 160],
  mutation_storm_living_lightning: [440, 196, 158],
  mutation_steel_forged_plate: [432, 220, 134],
  mutation_steel_war_barding: [432, 220, 136],
  mutation_steel_ironclad: [434, 220, 136],
  mutation_blight_blight_veins: [432, 244, 128],
  mutation_blight_plague_hide: [428, 244, 128],
  mutation_blight_blightborn: [434, 222, 138],
  mutation_frost_frost_breath: [432, 244, 126],
  mutation_frost_rime_horns: [440, 222, 138],
  mutation_frost_winter_crown: [430, 218, 144],
  mutation_holy_halo: [432, 242, 130],
  mutation_holy_wings_of_light: [428, 240, 130],
  mutation_holy_radiant_glory: [432, 230, 136],
};

// The stall reuses a complete mount painting. Restrict the fabric to the
// saddle below the glove, leaving the plume, cape and lance in their own ink.
export function stallCloth(source: CanvasImageSource, width: number, height: number, mount: string, cloth: string): HTMLCanvasElement | null {
  const seat = seats[mount] ?? stageSeats[mount];
  const weave = fitting(stageSeats[mount] ? 'mount_destrier' : mount, cloth)?.weave;
  if (!seat || !weave || typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0);
  const [x, y, leg] = seat;
  const left = x - leg, top = y + Math.round(leg * 0.24);
  const image = ctx.getImageData(left, top, 2 * leg, leg);
  const { data } = image;
  const [ground, , thread] = weave.map(hex => parseInt(hex.slice(1), 16));
  const red = (i: number) => data[i] > 44 && data[i] > 2.1 * data[i + 1] && data[i] > 1.55 * data[i + 2] && data[i + 2] > data[i + 1] * 0.63;
  const fabric = new Uint8Array(image.width * image.height);
  for (let n = 0; n < fabric.length; n++) {
    const dx = n % image.width - leg, dy = Math.floor(n / image.width);
    // The cloak trails diagonally behind the rider; the breast strap
    // descends toward the front hem. Exclude the coat beyond both ends.
    if (dx < -0.92 * leg || dx > 0.66 * leg || dy < Math.max(-dx * 0.30 - leg * 0.17, dx * 0.8)) continue;
    if (red(n * 4)) fabric[n] = 1;
  }
  for (let n = 0; n < fabric.length; n++) {
    const i = n * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    // Only change gold touching cloth, not buckles or the mount's coat.
    if (!fabric[n] && !(r > 60 && r > g * 1.07 && g > b * 1.45 && g > r * 0.55 &&
      (fabric[n - 2] || fabric[n + 2] || fabric[n - 2 * image.width] || fabric[n + 2 * image.width]))) continue;
    const ink = fabric[n] ? ground : thread;
    const light = fabric[n] ? r / 155 : (r + g) / 390;
    data[i] = (ink >> 16) * light;
    data[i + 1] = ((ink >> 8) & 255) * light;
    data[i + 2] = (ink & 255) * light;
  }
  ctx.putImageData(image, left, top);
  return canvas;
}

export function dressPreview(elements: LayoutElement[], preview: LayoutElement, mount: string, look: Kept['look'],
  stage?: { seat: [number, number, number]; size: [number, number] }): void {
  const armour = look.Armour !== 'armour_default' ? look.Armour : undefined;
  const dye = look.Dyes !== 'dye_default' ? look.Dyes : undefined;
  const body = dye ?? armour;
  const seat = stage?.seat ?? seats[mount];
  const size = stage?.size ?? COMMITTED.parts['picture.' + mount]?.size;
  const index = elements.indexOf(preview);
  if (!body || !seat || !size || !preview.box || index < 0) return;
  const head = armour ?? body;
  const portrait = named(elements, 'rider picture');
  if (portrait) {
    portrait.picture = 'art/cache/' + head + '-head.webp';
    delete portrait.crop;
  }
  const label = named(elements, 'worn look');
  if (label) {
    label.name_id = head;
    if (label.size && label.box) label.size = Math.min(label.size, Math.floor(label.box[2]! / (nameOf(head).length * 0.65)));
  }
  const [x, y, w, h] = preview.box;
  const [gx, gy, leg] = seat;
  const [mw, mh] = size;
  const ratio = leg / 140;
  // Reserve space for tall crests above the stock plume within the original well.
  const crown = armour ? Math.max(0, 210 * ratio - gy) : 0;
  const scale = Math.min(w! / mw, h! / (mh + crown));
  const left = x! + (w! - mw * scale) / 2;
  const top = y! + (h! - (mh + crown) * scale) / 2 + crown * scale;
  preview.box = [left, top, mw * scale, mh * scale];
  // Only kit parts flip. Standalone mutation paintings stay in their original facing.
  const mirror = !stage && preview.flip === 'h';
  const px = mirror ? mw - gx - 90 * ratio : gx - 150 * ratio;
  const cuts = dye && armour ? [body, armour + '-helm'] : [body];
  elements.splice(index + 1, 0, ...cuts.map(id => ({
    name: 'worn rider ' + id,
    picture: 'art/cache/' + id + (mirror ? '-left' : '') + '.webp',
    fit: 'contain',
    box: [left + px * scale, top + (gy - 210 * ratio) * scale, 240 * ratio * scale, 380 * ratio * scale],
  })));
}
