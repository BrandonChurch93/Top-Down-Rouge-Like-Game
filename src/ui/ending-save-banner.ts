import type { LayoutElement, LayoutFile } from './layouts';

// H7: the ending has no list to shorten. First Credits has a fixed foot
// and a mounted rider laid outside the scrolling well by the binder.
export function endingSaveBanner(file: LayoutFile, banner: LayoutElement, gap: number): LayoutFile | null {
  const ending = file.screen_id === 'campaign_ending';
  if (!ending && !(file.screen_id === 'credits' && file.elements.some(e => e.text_key === 'menu.credits.to_map'))) return null;
  const elements = structuredClone(file.elements);
  const top = banner.box![1]! + banner.box![3]! + gap;
  if (ending) {
    const letters = elements.filter(e => e.name.startsWith('lettering ') && e.box);
    const shift = Math.max(0, top - Math.min(...letters.map(e => e.box![1]!)));
    for (const e of letters) e.box![1]! += shift;
  } else {
    const panel = elements.find(e => e.name === 'credits panel');
    const well = elements.find(e => e.name === 'credit names');
    if (!panel?.box || !panel.children || !well?.box) return null;
    // Trade the ornamental crest and its padding for headroom. Back and
    // the heading keep their size, and the foot line stays with WORLD MAP.
    const trim = top - panel.box[1]!;
    panel.box[1] = top;
    panel.box[3]! -= trim;
    panel.children = panel.children.filter(e => e.name !== 'credits panel head crest');
    const head = panel.children.filter(e => e.name !== 'credits panel foot line');
    const padding = Math.min(...head.map(e => e.box![1]!)) - gap;
    for (const e of panel.children) e.box![1]! -= e.name === 'credits panel foot line' ? trim : padding;
    const shift = trim - padding;
    const rule = elements.find(e => e.name === 'well rule, top');
    if (rule?.box) rule.box[1]! += shift;
    const [x, y, w, h] = well.box as [number, number, number, number];
    const height = h - shift;
    if (height <= 0) return null;
    well.box = [x, y + shift, w, height];
    well.content_h = height;
    // The title is local to the well; the Gryphon and worn layers are
    // siblings of it. Fit them as a single picture around the same centre.
    const scale = Math.min(1, height / h);
    const fit = (e: LayoutElement, cx: number, cy: number) => {
      if (!e.box) return;
      const [left, upper, width, tall] = e.box as [number, number, number, number];
      e.box = [cx + (left - cx) * scale, cy + (upper - cy) * scale, width * scale, tall * scale];
      if (e.size !== undefined) e.size *= scale;
    };
    for (const e of well.children ?? []) fit(e, w / 2, 0);
    for (const e of elements) {
      if (e.name === 'preview rider, mount and weapon' || e.name.startsWith('worn rider ')) fit(e, x + w / 2, y + h);
    }
  }
  return { ...file, elements: [...elements, banner] };
}
