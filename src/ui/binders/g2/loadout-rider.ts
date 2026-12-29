import { COMMITTED } from '../../kit-register';
import { named } from '../../bind';
import type { LayoutElement } from '../../layouts';
import { nameOf } from '../../words';
import type { Kept } from './account';
import { fitting } from './store-cloth-stand';
import { clothPattern } from '../../../world/rider/cloth-pattern';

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
  const rider = mount === 'hart-rider';
  const weave = fitting(rider ? 'mount_ninth' : stageSeats[mount] ? 'mount_destrier' : mount, cloth)?.weave;
  if ((!seat && !rider) || !weave || cloth === 'horse_cloth_crimson_sunbursts' || typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0);
  // The rider overlay retains a sliver of the original saddlecloth behind
  // the boot. Match that fabric on both facings without touching the cape.
  if (rider) {
    const patch = ctx.getImageData(0, 292, width, 50);
    const pixels = patch.data;
    const ground = parseInt(weave[0].slice(1), 16);
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i]!, g = pixels[i + 1]!, b = pixels[i + 2]!;
      if (r < 44 || r <= 2.1 * g || r <= 1.55 * b || b <= .63 * g) continue;
      for (let channel = 0; channel < 3; channel++) {
        pixels[i + channel] = ((ground >> ((2 - channel) * 8)) & 255) * r / 155;
      }
    }
    ctx.putImageData(patch, 0, 292);
    return canvas;
  }
  const [x, y, leg] = seat!;
  // Register the visible panels to the glove, in hundredths of a stirrup drop.
  // Centre of stock sun, width of embroidery, rise per unit across the hem,
  // radius of the old gold. The Gryphon exposes only its breast cloth.
  type Panel = [number, number, number, number, number];
  const panels: Record<string, Panel[]> = {
    mount_destrier: [[-78, 57, 46, -.19, 12], [32, 90, 36, .56, 6]],
    mount_war_wolf: [[-60, 58, 40, -.09, 10]],
    mount_ninth: [[-67, 66, 35, -.14, 10]],
    mount_aurochs: [[-73, 60, 43, -.16, 12], [1, 79, 34, .05, 6]],
    mount_giant_boar: [[-70, 64, 42, -.16, 11]],
    mount_war_bear: [[-59, 70, 40, .06, 0]],
    mount_sabre_cat: [[-73, 65, 34, -.32, 9]],
    mount_wingless_drake: [[-60, 65, 27, -.10, 7]],
    mount_gryphon: [[12, 83, 30, -.23, 0]],
  };
  const fits = panels[stageSeats[mount] ? 'mount_destrier' : mount];
  if (!fits) return null;
  const left = x - Math.round(leg * 1.08), top = y + Math.round(leg * 0.2);
  const image = ctx.getImageData(left, top, Math.round(leg * 2.08), leg);
  const { data } = image;
  const [ground, , thread] = weave.map(hex => parseInt(hex.slice(1), 16));
  const red = (i: number) => data[i] > 44 && data[i] > 2.1 * data[i + 1] && data[i] > 1.55 * data[i + 2] && data[i + 2] > data[i + 1] * 0.63;
  const sourceRed = new Uint8Array(image.width * image.height);
  for (let n = 0; n < sourceRed.length; n++) {
    const dx = n % image.width + left - x, dy = Math.floor(n / image.width);
    const drop = (top + dy - y) / leg;
    // On the Hart the crimson cloak hangs almost to the croup. Follow the
    // rising saddle seam rather than treating its trailing tip as fabric.
    if (mount === 'mount_ninth' && top + dy < Math.max(157, 231 - .26 * (dx + x))) continue;
    // MO5-3: the trailing cape tip sits directly above the Bear's square
    // blanket. Keep the ivory rump and the sloping cloak seam outside it.
    if (mount === 'mount_war_bear' && (dx + x < 120 || top + dy < Math.max(177, 249 - .42 * (dx + x)))) continue;
    // The cloak trails diagonally behind the rider; the breast strap
    // descends toward the front hem. Exclude the coat beyond both ends.
    if (dx < -1.01 * leg || dx > 0.66 * leg || dy < Math.max(-dx * 0.30 - leg * 0.17, dx * 0.8)) continue;
    if (drop > (dx < -.24 * leg ? .92 : 1.08)) continue;
    if (red(n * 4)) sourceRed[n] = data[n * 4];
  }
  // Reconstruct only the embroidery inside a panel. Sample the surrounding
  // folds rather than treating the bright gold rays as highlights in the silk.
  for (let n = 0; n < sourceRed.length; n++) {
    const i = n * 4;
    const dx = (n % image.width + left - x) * 100 / leg;
    const dy = (Math.floor(n / image.width) + top - y) * 100 / leg;
    let shade = sourceRed[n], stitch = 0;
    for (const [cx, cy, span, slope, radius] of fits) {
      const u = (dx - cx) / span + .5;
      const v = .57 + (dy - cy - slope * (dx - cx)) / span;
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      if (radius && Math.hypot(dx - cx, dy - cy) < radius && data[i] > 90 && data[i] > data[i + 2]) {
        let sum = 0, count = 0;
        const step = Math.round(leg * radius / 100);
        for (const offset of [-step, step, -step * image.width, step * image.width]) {
          const sample = sourceRed[n + offset];
          if (sample) { sum += sample; count++; }
        }
        if (count) shade = sum / count;
      }
      stitch = clothPattern(cloth, u, v);
    }
    if (!shade) continue;
    const light = shade / 155;
    for (let channel = 0; channel < 3; channel++) {
      const shift = (2 - channel) * 8;
      data[i + channel] = ((ground >> shift) & 255) * light * (1 - stitch)
        + ((thread >> shift) & 255) * (.45 + .55 * light) * stitch;
    }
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
  const marshal = armour === 'armour_crowned_marshal';
  // CO9-2's low sallet, like the Gravewarden hood, has no trailing plume.
  const plumeless = armour === 'armour_gravewarden' || armour === 'armour_winged_lancer';
  const earned = mount !== 'mount_destrier' && !stage;
  // Borderland Keep's own crest sits above the Gryphon painting's stock plume.
  const doublePlume = mount === 'mount_gryphon' && armour === 'armour_borderland_keep';
  if (earned && (marshal || plumeless || doublePlume)) preview.hidePlume = true;
  else delete preview.hidePlume;
  if (earned && marshal) preview.marshalCape = true;
  else delete preview.marshalCape;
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
  const mirror = preview.flip === 'h';
  const px = mirror ? mw - gx - 90 * ratio : gx - 150 * ratio;
  const cuts = dye && armour ? [body, armour + '-helm'] : [body];
  const cloth = preview.wears ?? look['Horse Cloth'];
  const saddlePatch = mount === 'mount_ninth' || mount === 'mount_war_bear';
  elements.splice(index + 1, 0, ...cuts.map(id => ({
    name: 'worn rider ' + id,
    ...(saddlePatch && id === body && cloth && cloth !== 'horse_cloth_crimson_sunbursts' ? { wears: cloth } : {}),
    picture: 'art/cache/' + id + (mirror ? '-left' : '') + '.webp',
    fit: 'contain',
    box: [left + px * scale, top + (gy - 210 * ratio) * scale, 240 * ratio * scale, 380 * ratio * scale],
  })));
}
