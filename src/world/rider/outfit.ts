import { CanvasSource, Texture } from 'pixi.js';
import { outfitSource } from './outfit-source';
import { frame } from '../index';
import { FEATHERS, GRYPHON, lightFeathers } from './gryphon-light';
import { drakeCloth } from './drake-cloth';
import { loadPlate, mountedKnight, seatPlate } from './plates';

// Catalogue materials (KN1, CO1–4, CO8–13). The stock plate and crimson cloth
// are already painted. Unknown or unworn choices leave their pixels alone.
type Finish = readonly [body: number, trim: number];
const armour: Record<string, Finish> = {
  armour_borderland_keep: [0x74899c, 0xedbc52],
  armour_blackwood_weald: [0x47513a, 0xb4773e],
  armour_blighted_mire: [0x858881, 0xb3b597],
  armour_scorched_wastes: [0xd5a458, 0xffdc95],
  armour_frostpeak_pass: [0xb3d6ec, 0xfff5de],
  armour_ashen_citadel: [0x464450, 0x8c8291],
  armour_fae_court: [0x458677, 0x88d8aa],
  armour_winged_lancer: [0x92a6bc, 0xd3e0ec],
  armour_tourney_champion: [0xffefd3, 0xedbc52],
  armour_lion_knight: [0xb4773e, 0xf2bf76],
  armour_raven_knight: [0x253453, 0x627697],
  armour_old_legion: [0x91918b, 0xc6c5bb],
  armour_winged_helm: [0x829ab4, 0xd3e0ec],
  armour_crown_of_swords: [0x697587, 0xd3e0ec],
  armour_crowned_marshal: [0x829ab4, 0xffd767],
  armour_dragonslayer: [0x4c4351, 0xffefd3],
  armour_sunward_paladin: [0xd3e0ec, 0xedbc52],
  armour_gravewarden: [0x302e38, 0x726a68],
};
const dyes: Record<string, Finish> = {
  dye_steel: [0xbccdda, 0xf5fbff],
  dye_fire: [0xd1581e, 0xffefb0],
  dye_frost: [0xedfeff, 0x43bfdc],
  dye_storm: [0x293c93, 0xd9f6ff],
  dye_holy: [0xfff0cc, 0xebc271],
  dye_blight: [0xb8cf36, 0x653468],
  dye_azure_and_gold: [0x126bd5, 0xedbc52],
  dye_forest_green_and_silver: [0x136048, 0xd3e0ec],
  dye_sand_and_turquoise: [0xd8b88c, 0x087f83],
  dye_royal_purple_and_silver: [0x603bb6, 0xebe8ff],
  dye_tarnished: [0x636764, 0x7f9b71],
  dye_gilded: [0xefb828, 0xa56426],
  dye_blackened: [0x242e40, 0xb9c4cb],
  dye_pale_bone: [0xead5a1, 0x584134],
  dye_yellow_and_black: [0xf4df31, 0x19181c],
  dye_black_and_white: [0xf4f3ec, 0x16171b],
  dye_verdigris_copper: [0xae653c, 0x62bca0],
  dye_damascus_steel: [0x434956, 0xdfebfa],
  dye_hammered_bronze: [0x995e2f, 0xff9e45],
  dye_weathered_stone: [0xd0c9b7, 0x5f6972],
  dye_galaxy: [0x24225e, 0x29d9d6],
  dye_many_coloured: [0x244ad1, 0x17141e],
  dye_obsidian_ember: [0x39343b, 0xff901d],
};
const cloth: Record<string, Finish> = {
  horse_cloth_midnight_chevrons: [0x182957, 0xd3e0ec],
  horse_cloth_pine_leaves: [0x14533e, 0xefc65b],
  horse_cloth_amber_steps: [0xdc962e, 0x302b2b],
  horse_cloth_ivory_loops: [0xffeaca, 0x095458],
  horse_cloth_copper_lozenges: [0x514966, 0xe29260],
};

type Look = Readonly<Record<string, string>>;

// Remap the material midtone, keeping ink, bright reflections and source alpha.
function shade(pixels: Uint8ClampedArray, i: number, rgb: number, value: number): void {
  const light = Math.max(0, (value - 165) / 90);
  const dark = Math.min(1, value / 165);
  for (let c = 0; c < 3; c++) {
    const mid = (rgb >> (16 - 8 * c)) & 255;
    pixels[i + c] = mid * dark + (255 - mid) * light;
  }
}

function crimson(r: number, g: number, b: number): boolean {
  return r > 44 && r > 2.1 * g && r > 1.55 * b && b > g * 0.63;
}

function finish(image: ImageData, metal: boolean, palette: Finish, mounted: boolean, edging?: Finish,
  fitted?: (x: number, y: number) => boolean): void {
  const { data, width, height } = image;
  // Only gold touching the fitted red cloth is embroidery. Keep horns,
  // buckles and warm coats out of the cloth pass, even on the orange drake.
  const stitching = metal ? null : new Uint8Array(width * height);
  if (stitching) {
    for (let n = 0; n < stitching.length; n++) {
      const i = n * 4;
      if (!crimson(data[i]!, data[i + 1]!, data[i + 2]!)) continue;
      const x = n % width;
      if (fitted && !fitted(x, Math.floor(n / width))) continue;
      for (let row = n - 2 * width; row <= n + 2 * width; row += width) {
        if (row >= 0 && row < stitching.length) stitching.fill(1, row - Math.min(2, x), row + Math.min(3, width - x));
      }
    }
  }
  for (let i = 0; i < data.length; i += 4) {
    // Carry cuts have different widths. The narrow, taller bow curves
    // back underneath the glove, so keep its limbs out of the dye pass.
    if (!data[i + 3]) continue;
    if (mounted) {
      const x = (i / 4) % width, y = Math.floor(i / 4 / width) - (height-126)/2;
      if (x >= 72 || (height > 126 && (y < 0 || (y > 66 && x >= 55)))) continue;
    }
    if (fitted && !fitted((i / 4) % width, Math.floor(i / 4 / width))) continue;
    const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!;
    const gold = r > 60 && r > g * 1.07 && g > b * 1.45 && g > r * 0.55;
    if (metal) {
      // The steel and brass are separate from the crimson plume, cloak and lance shaft.
      // The mounted painting is 173 × 126 before mirroring. Keep the helm
      // and near pauldron in the armour finish; the dye owns the lower plate.
      // Fall poses move those pieces, so keep just their brass in armour trim.
      let finish = palette;
      if (edging && mounted) {
        const x = (i / 4) % width, y = Math.floor(i / 4 / width);
        if (y < (height-126)/2 + (x < 48 ? 50 : 45)) finish = edging;
      }
      if (gold) shade(data, i, !mounted && edging ? edging[1] : finish[1], (r + g) / 2);
      else if (Math.max(r, g, b) - Math.min(r, g, b) < 42 && g > 28) shade(data, i, finish[0], g);
    } else if (crimson(r, g, b)) shade(data, i, palette[0], r * 0.73);
    else if (gold && stitching![i / 4]) shade(data, i, palette[1], (r + g) / 2);
  }
}

// Local to one level view. A frame is dressed once, never once per draw or
// lighting pass. Neither the atlas nor the stored simulation is modified.
export class RiderOutfit {
  private helmet: ReturnType<typeof loadPlate>;
  private plate: Finish | undefined;
  private dye: Finish | undefined;
  private fabric: Finish | undefined;
  private readonly copies = new Map<string, { original: Texture; dressed: Texture; fitted: boolean }>();

  wear(look?: Look): void {
    const id = look?.Armour ?? '';
    const plate = armour[id];
    const dye = dyes[look?.Dyes ?? ''];
    const fabric = cloth[look?.['Horse Cloth'] ?? ''];
    if (this.plate !== plate || this.dye !== dye || this.fabric !== fabric) this.clear();
    if (this.plate !== plate) this.helmet = plate ? loadPlate(id) : undefined;
    this.plate = plate;
    this.dye = dye;
    this.fabric = fabric;
  }

  frame(name: string, original: Texture | null): Texture | null {
    const feather = name.startsWith(FEATHERS + '/') ? name.slice(FEATHERS.length + 1) : undefined;
    if (feather) original = frame(GRYPHON + '/' + feather);
    if (!original || (!feather && !this.plate && !this.dye && !this.fabric)) return original;
    const fallback = feather ? null : original;
    const mounted = mountedKnight(name);
    const accent = /^rider\/(?:edge|rim)-knight(?:$|-)/.test(name);
    const helmet = (mounted || accent) && this.helmet?.image.complete && this.helmet.image.naturalWidth ? this.helmet : undefined;
    if (accent && !helmet) return original;
    const metal = mounted || name.startsWith('rider/fall-');
    const palette = accent ? this.plate : metal ? this.dye ?? this.plate : name.startsWith('mount-destrier/horse-') || name.startsWith('ride-mount_') ? this.fabric : undefined;
    if (!palette && !feather) return original;
    const cached = this.copies.get(name);
    if (cached?.original === original && cached.fitted === !!helmet) return cached.dressed;
    const { x, y, width, height } = original.frame;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return fallback;
    const paint = outfitSource(original);
    if (paint) ctx.drawImage(paint, 0, 0);
    else {
      const source = original.source.resource;
      if (!source || source.width < x + width || source.height < y + height) return fallback;
      ctx.drawImage(source, x, y, width, height, 0, 0, width, height);
    }
    if (!accent) {
      const image = ctx.getImageData(0, 0, width, height);
      if (feather) lightFeathers(image, feather);
      else if (palette) finish(image, metal, palette, mounted, this.dye && this.plate, drakeCloth(name));
      ctx.putImageData(image, 0, 0);
    }
    if (helmet) seatPlate(ctx, name, helmet);
    const dressed = new Texture({
      source: new CanvasSource({ resource: canvas, resolution: 1, scaleMode: 'linear' }),
      label: name, defaultAnchor: original.defaultAnchor,
    });
    cached?.dressed.source.unload();
    this.copies.set(name, { original, dressed, fitted: !!helmet });
    return dressed;
  }

  clear(): void {
    // Pooled sprites and cut windows can still reference a previous source.
    for (const copy of this.copies.values()) copy.dressed.source.unload();
    this.copies.clear();
  }
}
