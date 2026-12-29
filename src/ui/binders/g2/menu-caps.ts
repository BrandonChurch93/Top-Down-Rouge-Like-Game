import type { LayoutElement } from '../../layouts';

export interface MenuCaps {
  enter: string | null;
  back: string | null;
  turns?: (string | undefined)[];
}

/** Keep the Stable's own turn labels; Title has no Back action. */
export function menuLegend(elements: LayoutElement[], caps: MenuCaps, scale: number, title = false): void {
  const row = elements.find(el => el.name === 'key legend');
  const h = row?.box?.[3] ?? Math.ceil(26 * scale) + 10;
  const children: LayoutElement[] = [];
  let x = 0;
  function pair(text: string | null | undefined, key: string, width: number) {
    if (!text) return;
    if (x) x += 20;
    const w = h * Math.max(1.6, .6 + text.length * .6);
    children.push({ name: 'cap ' + text, box: [x, 0, w, h], part: 'key.wide', style: 'small_bold', size: 26, text, scales: true });
    x += w + 6;
    children.push({ name: 'legend ' + key, box: [x, 0, width, h], style: 'small', size: 26, text_key: key, align: 'left', scales: true });
    x += width;
  }
  pair(caps.enter, 'menu.common.confirm', 126 * scale);
  if (!title) pair(caps.back, 'menu.common.back', 73 * scale);
  const turns = row?.children?.filter(el => el.text_key?.startsWith('menu.remap.turn_plinth_'));
  turns?.forEach((el, i) => pair(caps.turns?.[i], el.text_key!, el.box![2]!));
  if (!children.length) return;
  if (row?.box) {
    row.children = children;
    row.box[2] = x;
  } else {
    elements.push({ name: 'key legend', role: 'read', box: [1920 - 48 - x, 1080 - 48 - h, x, h], children });
  }
}
