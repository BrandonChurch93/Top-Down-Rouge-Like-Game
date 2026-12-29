import { CanvasSource, ImageSource, Texture } from 'pixi.js';
import { textureImage } from '../../core/texture-image';
import { mountedFrame, mountedSource, outfitSource } from './outfit-source';
import { splitLance } from './lance-cut';
import { dropStarter, loadDrop } from './fall-weapon';
import { frame } from '../index';
import { FEATHERS, GRYPHON, lightFeathers } from './gryphon-light';
import { stormFeathers } from './gryphon-storm';
import { embroider, ridingFabric } from './riding-cloth';
import { loadPlate, mountedKnight, seatPlate } from './plates';
import { marshalCape } from './marshal-cape';
import { prism } from './prism';
import { galaxy } from './galaxy';
import { swordSheaths } from './sword-sheaths';
import { wingedCape } from './winged-cape';
import { frostCape } from './frost-cape';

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
  armour_crowned_marshal: [0xcb903d, 0xffd767],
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

function finishMetal(image: ImageData, palette: Finish, mounted: boolean, edging?: Finish): void {
  const { data, width, height } = image;
  for (let i = 0; i < data.length; i += 4) {
    // Carry cuts have different widths. The narrow, taller bow curves
    // back underneath the glove, so keep its limbs out of the dye pass.
    if (!data[i + 3]) continue;
    if (mounted) {
      const x = (i / 4) % width, y = Math.floor(i / 4 / width) - (height-126)/2;
      if (x >= 72 || (height > 126 && (y < 0 || (y > 66 && x >= 55)))) continue;
    }
    const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!;
    const gold = r > 60 && r > g * 1.07 && g > b * 1.45 && g > r * 0.55;
    // The steel and brass are separate from the crimson plume, cloak and lance shaft.
    // The mounted painting is 173 × 126 before mirroring. Keep the helm
    // and near pauldron in the armour finish; the dye owns the lower plate.
    // Fall poses move those pieces, so keep just their brass in armour trim.
    let finish = palette;
    if (edging && mounted) {
      const x = (i / 4) % width, y = Math.floor(i / 4 / width);
      if (y < (height-126)/2 + (x < 48 ? 50 : 45)) finish = edging;
    }
    const steel = Math.max(r, g, b) - Math.min(r, g, b) < 42 && g > 28;
    if (mounted && finish === dyes.dye_galaxy && (gold || steel)) galaxy(image, i, gold);
    else if (gold) shade(data, i, !mounted && edging ? edging[1] : finish[1], (r + g) / 2);
    else if (steel) {
      // CO13-5 reflects charcoal, not white steel. Compress only the
      // highlight above the material midtone; the amber seams stay bright.
      const ember = finish === dyes.dye_obsidian_ember;
      shade(data, i, finish[0], ember && g > 165 ? 165 + (g - 165) / 5 : g);
    }
  }
}

// Local to one level view. A frame is dressed once, never once per draw or
// lighting pass. Neither the atlas nor the stored simulation is modified.
export class RiderOutfit {
  private readonly items = new Map<string, { image: HTMLImageElement; texture?: Texture }>();
  private readonly restored = new WeakMap<HTMLCanvasElement, Texture>();
  private starter: string | undefined;
  private drop: ReturnType<typeof loadDrop>;
  private helmet: ReturnType<typeof loadPlate>;
  private plate: Finish | undefined;
  private dye: Finish | undefined;
  private fabric: string | undefined;
  private readonly copies = new Map<string, { original: Texture; dressed: Texture; fitted: boolean; dropped: boolean }>();

  wear(look?: Look, starter?: string): void {
    const id = look?.Armour ?? '';
    const plate = armour[id];
    const dye = dyes[look?.Dyes ?? ''];
    const fabric = ridingFabric(look?.['Horse Cloth']);
    if (this.plate !== plate || this.dye !== dye || this.fabric !== fabric || this.starter !== starter) this.clearClothes();
    if (this.starter !== starter) this.drop = loadDrop(starter);
    this.starter = starter;
    if (this.plate !== plate || (plate && !this.helmet?.image.naturalWidth)) this.helmet = plate ? loadPlate(id) : undefined;
    this.plate = plate;
    this.dye = dye;
    this.fabric = fabric;
  }

  warmItem(id: 'thunder_bell' | 'evolved_doom_bell' | 'iron_bulwark' | 'evolved_aegis_of_the_last_keep'
    | 'frost_horn' | 'evolved_horn_of_the_long_winter'): void {
    const name = 'rider/' + id;
    if (this.items.has(name) || typeof Image === 'undefined') return;
    const image = textureImage('assets/items/' + id + '.webp');
    this.items.set(name, { image });
  }

  frame(name: string, original: Texture | null): Texture | null {
    // A retained rider is bare paint. Dress the standalone canvas like a
    // normal frame without reading or returning the lost atlas.
    const fabric = name.startsWith('mount-destrier/horse-') || name.startsWith('ride-mount_') ? this.fabric : undefined;
    const saved = !original && mountedSource(name);
    if (saved) {
      original = this.restored.get(saved.canvas) ?? null;
      if (!original) {
        original = new Texture({ source: new CanvasSource({ resource: saved.canvas }), label: name });
        this.restored.set(saved.canvas, original);
      }
      if (!fabric && (!name.startsWith('rider/') || !(this.plate || this.dye))) return original;
    }
    const item = this.items.get(name);
    if (item) {
      if (!item.image.complete || !item.image.naturalWidth) return null;
      return item.texture ??= new Texture({ source: new ImageSource({ resource: item.image }), label: name });
    }
    // Virtual cuts share the base sheet and its lifetime. Cache them like
    // armour so neither turning nor thrusting reads back pixels per frame.
    const shaft = name.endsWith('/lance-shaft') || name === 'rider/edge-lance-shaft';
    const glove = name === 'rider/knight-gauntlet';
    const split = shaft || glove || name.endsWith('knight-grip');
    const sourceKey = split ? name.replace(/(?:lance-shaft|knight-grip|knight-gauntlet)$/, 'knight') : name;
    // The cuts below read outfitSource(original) even when the atlas is unavailable.
    if (split) original = frame(sourceKey) ?? mountedFrame(sourceKey);
    const storm = name.startsWith('gryphon-storm/') ? name.split('/') : undefined;
    const feather = storm?.[2] ?? (name.startsWith(FEATHERS + '/') ? name.slice(FEATHERS.length + 1) : undefined);
    if (feather) original = frame(GRYPHON + '/' + feather);
    const drop = this.drop && /^rider\/(?:edge-|rim-)?fall-[12]$/.test(name) ? this.drop : undefined;
    if (!original || (!drop && !split && !feather && !this.plate && !this.dye && !this.fabric)) return original;
    const fallback = feather ? null : original;
    const mounted = mountedKnight(name);
    const accent = /^rider\/(?:edge|rim)-knight(?:$|-)/.test(name);
    const falling = name === 'rider/fall-1' || name === 'rider/fall-2';
    const fallEdge = (this.helmet?.hood || this.helmet?.marshal || this.helmet?.paladin) && name.startsWith('rider/edge-fall-');
    const frost = name.startsWith('rider/cape-') && this.plate === armour.armour_frostpeak_pass;
    const helmet = (mounted || accent || falling || fallEdge || frost) && this.helmet?.image.complete && this.helmet.image.naturalWidth ? this.helmet : undefined;
    if (accent && !helmet && !split) return original;
    const metal = mounted || falling;
    const palette = accent ? this.plate : metal ? this.dye ?? this.plate : undefined;
    const cape = name.startsWith('rider/cape-') && (
      this.plate === armour.armour_crowned_marshal ? marshalCape :
      this.plate === armour.armour_winged_helm ? wingedCape : undefined);
    if (!drop && !palette && !fabric && !feather && !split && !fallEdge && !cape && !frost) return original;
    const cached = this.copies.get(name);
    const dropped = !!drop?.image.naturalWidth && drop.image.complete;
    if (cached?.original === original && cached.fitted === !!helmet && cached.dropped === dropped) return cached.dressed;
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
    if (!accent && (feather || fabric || palette)) {
      const image = ctx.getImageData(0, 0, width, height);
      if (storm && feather) {
        const prefix = 'mount-destrier/storm-' + storm[1] + '-';
        const mane = frame(prefix + 'mane-2'), tail = frame(prefix + 'tail-2');
        if (!mane || !tail) return null;
        stormFeathers(ctx, image, feather, outfitSource(mane), outfitSource(tail));
      } else if (feather) lightFeathers(image, feather);
      else if (fabric) embroider(image, name, fabric);
      else if (palette) {
        finishMetal(image, palette, mounted, this.dye && this.plate);
        if (mounted && palette === dyes.dye_many_coloured) prism(image);
      }
      ctx.putImageData(image, 0, 0);
    }
    if (cape) cape(ctx, name);
    if (frost && helmet) frostCape(ctx, name, helmet.image);
    else if (helmet) seatPlate(ctx, sourceKey, helmet);
    if (mounted && helmet && this.plate === armour.armour_crown_of_swords) swordSheaths(ctx, helmet.image);
    if (drop) dropStarter(ctx, name, drop);
    if (glove) {
      // KN1-1: keep just the fingers and cuff around the open shaft cut.
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.moveTo(53, 58); ctx.lineTo(61, 56); ctx.lineTo(65, 57);
      ctx.lineTo(65, 64); ctx.lineTo(60, 67); ctx.lineTo(53, 66);
      ctx.fill();
    } else if (split) splitLance(ctx, sourceKey, shaft);
    const dressed = new Texture({
      source: new CanvasSource({ resource: canvas, resolution: 1, scaleMode: 'linear' }),
      label: name, defaultAnchor: original.defaultAnchor,
    });
    cached?.dressed.source.unload();
    this.copies.set(name, { original, dressed, fitted: !!helmet, dropped });
    return dressed;
  }

  clear(): void {
    for (const item of this.items.values()) item.texture?.source.unload();
    this.items.clear();
    this.clearClothes();
  }

  private clearClothes(): void {
    // Pooled sprites and cut windows can still reference a previous source.
    for (const copy of this.copies.values()) copy.dressed.source.unload();
    this.copies.clear();
  }
}
