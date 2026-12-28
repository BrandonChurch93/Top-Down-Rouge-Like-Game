import { composedPicture } from '../../item-art';
import type { LayoutElement } from '../../layouts';

/** Shade only the animal, not the padlock, selection rim or control. */
export function mountLock(tile: LayoutElement, locked: boolean): void {
  const portrait = tile.children?.find(child => child.name.endsWith(' picture'));
  if (!portrait) return;
  if (!locked) {
    delete portrait.darken;
    return;
  }
  // Stable's wearBodies has replaced the whole painting with a kit part.
  // Only pictures receive the painter's darken tint. Keep Loadout's head crop as-is.
  if (portrait.part?.startsWith('picture.mount_')) {
    portrait.picture = composedPicture(portrait.part.slice('picture.'.length));
    portrait.fit = 'contain';
    delete portrait.part;
  }
  portrait.darken = 0.9;
}
