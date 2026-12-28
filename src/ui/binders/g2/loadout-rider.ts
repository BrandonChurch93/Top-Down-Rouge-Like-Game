import { COMMITTED } from '../../kit-register';
import { named } from '../../bind';
import type { LayoutElement } from '../../layouts';
import { nameOf } from '../../words';
import type { Kept } from './account';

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
