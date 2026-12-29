import type { LayoutElement, LayoutFile } from './layouts';
import { WON_MOUNT } from './menu-pictures';

// Mount Won has no scrolling list. Keep the name and Continue anchored and
// take the banner's room from the painting, never from the button targets.
export function mountWonWarning(laid: LayoutFile, form: { banner: LayoutElement; gap: number } | null): LayoutFile {
  if (!form) return laid;
  const { banner, gap } = form;
  const [, y, , height] = banner.box!;
  const step = height + gap;
  const sideways = laid.shape === 'sideways_phone';
  const upright = laid.shape === 'upright_phone';
  const prize = (el: LayoutElement) => el.name.startsWith(WON_MOUNT) || el.name.startsWith('mount art ')
    || el.name.startsWith('worn rider ');
  const boxes = laid.elements.filter(prize).flatMap(el => el.box ? [el.box] : []);
  if (!boxes.length) return laid;
  const top = Math.min(...boxes.map(b => b[1]));
  const bottom = Math.max(...boxes.map(b => b[1] + b[3]));
  const centre = (Math.min(...boxes.map(b => b[0])) + Math.max(...boxes.map(b => b[0] + b[2]))) / 2;
  // On a sideways phone the title is beside the mount. Upright, there is
  // already spare sky above it inside the panel. Only the other two layouts
  // stack a freestanding title immediately above the prize.
  const inset = sideways ? Math.max(0, y + step - top) : upright ? 0 : step;
  const scale = 1 - inset / (bottom - top);
  const elements = laid.elements.map(el => {
    if (!el.box) return el;
    const [x, at, w, h] = el.box;
    if (el.name.startsWith('title banner ')) return { ...el, box: [x, at + step, w, h] };
    if (upright && (el.name === 'reveal panel' || el.name.startsWith('scene: land painting ')
      || el.name.startsWith('PLACEHOLDER reveal painting'))) {
      return { ...el, box: [x, at + step, w, h - step] };
    }
    // A custom outfit adds separate rider layers; scale them about the
    // same hoof line as the mount so the rider stays in the saddle.
    if (inset && prize(el)) return { ...el, box: [
      centre + (x - centre) * scale, bottom + (at - bottom) * scale, w * scale, h * scale,
    ] };
    return el;
  });
  return { ...laid, elements: [...elements, banner] };
}
