// Presentation only. The carried map and its binder own the land order, fog state, travel and presses.
// pipeline/art/world-map.py packs the working WebPs and their geometry together, outside the kit register.
import type { LayoutElement, LayoutFile } from './layouts';
import index from './binders/world-map-art.json';

const AT = 'assets/ui/world-map/';
const ROUTES: Readonly<Record<string, { file: string; box: number[] }>> = index.roads;
const FLAGS: Readonly<Record<string, { pole: number; cloth: number; size: number[] }>> = index.flags;
const LOCKED = 'fog layer (white on black) over ';
const LIFTING = 'fog layer (white on black) lifting over ';
type Painting = LayoutElement & { anchor?: [number, number] };

/** Replace the road in its own holder, after the grounds and before any fog. The row boundary
 * distinguishes two paths on the iPad even at the same text size. A save banner can shift the origin. */
function terrain(children: LayoutElement[], file: LayoutFile): LayoutElement[] {
  const first = children[0]?.box;
  if (!first) return children;
  const path = ROUTES[[file.shape, file.text_scale, first[3]].join(':')];
  const grounds: { x: number; y: number; art: Painting }[] = [];
  const out: Painting[] = [];
  let placed = false;
  for (const el of children) {
    if (path && el.name.startsWith('road piece ')) {
      if (!placed) {
        const [x, y, w, h] = path.box;
        out.push({ name: 'realm road', box: [first[0]! + x!, first[1]! + y!, w!, h!], picture: AT + path.file, bleed: true });
        placed = true;
      }
      continue;
    }
    const code = /^realm ground (LA\d+)\b/.exec(el.name)?.[1];
    if (code && FLAGS[code] && el.box) {
      // Keep the original extent for focus, fog and travel. Only the paint reaches into the
      // preceding cell. Cover, anchored at the upper left, scales the translucent lip with the art.
      const [x, y, w, h] = el.box as [number, number, number, number];
      const { size, lip } = index.ground;
      const reach = lip * Math.max(w / (size[0]! - lip), h / (size[1]! - lip));
      const box = [x - reach, y - reach, w + reach, h + reach];
      grounds.push({ x, y, art: code === 'LA1' ? { ...el, picture: 'assets/pictures/land1.webp' } :
        { ...el, box, anchor: [0, 0], picture: AT + 'ground.land' + code.slice(2) + '.webp' } });
    } else if (el.name.startsWith(LOCKED)) {
      const tile = Object.keys(FLAGS).indexOf(el.name.slice(LOCKED.length));
      const spot = (tile * .618) % 1; // stagger the crops so adjacent clouds do not repeat
      out.push({ ...el, fill: undefined, picture: AT + 'fog.webp', anchor: [spot, 1 - spot] });
    } else if (el.name.startsWith(LIFTING)) {
      const angle = el.fill?.match(/linear-gradient\((\d+)deg/)?.[1];
      out.push(angle === undefined ? el : { ...el, fill: undefined, picture: AT + 'lift.' + angle + '.webp' });
    } else out.push(el); // Keep the narrow blending strips between open and locked grounds.
  }
  // Physical left to right, even on the return leg. Do not reorder the controls or the road.
  grounds.sort((a, b) => a.y - b.y || a.x - b.x);
  return grounds.map(g => g.art).concat(out);
}

function standards(children: LayoutElement[]): LayoutElement[] {
  const out = children.slice();
  for (const [code, piece] of Object.entries(FLAGS)) {
    const pole = children.find(el => el.name.startsWith('flag pole ' + code + ' '));
    const flag = children.find(el => el.name === 'flag ' + code);
    if (!pole?.box || !flag?.box) continue;
    // KIT 142 proof_flags.py piece_box. Keep the pole's site for bringing a land into view and the
    // flag's seal for presses. Only the child ink extends beyond the pole, exactly once per standard.
    const scale = flag.box[2]! / piece.cloth;
    const box = [-piece.pole * scale, 0, ...piece.size.map(n => n * scale)];
    out[children.indexOf(pole)] = { name: 'standard ' + code, box: pole.box,
      children: [{ name: 'painted standard ' + code, box, picture: AT + 'flag.land' + code.slice(2) + '.webp' }] };
    out[children.indexOf(flag)] = { ...flag, children: undefined };
  }
  return out;
}

/** Only a bound map has land controls. A raw layout remains a record of the planning composition. */
export function paintedMap(file: LayoutFile): LayoutFile {
  const lands = file.elements.find(el => el.name.startsWith('realm lands'));
  if (!lands?.children?.some(el => el.control?.startsWith('menu.map.land.'))) return file;
  const elements = file.elements.map(el => {
    if (!el.children) return el;
    if (el === lands) return { ...el, children: standards(el.children) };
    if (el.children[0]?.name.startsWith('realm ground ')) return { ...el, children: terrain(el.children, file) };
    return el;
  });
  return { ...file, elements };
}
