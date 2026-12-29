import type { LayoutElement, LayoutFile } from '../ui/layouts';
import { controlId } from '../ui/compose';
import type { Bindings } from '../ui/binders/remap_keys';
import { START, sealControl } from '../ui/binders/land_view';
import { RIDE_OUT } from '../ui/binders/loadout';
import { BUY as FORGE_BUY } from '../ui/binders/upgrades';
import { CANCEL } from '../ui/binders/buy_confirm';
import { fixedPlaces, ownButtons, padCap } from './inputs/gamepad';
import { ROW, TURN_WAYS } from './inputs/keyboard';

/** The computer's ride and results controls. Use the same fixed faces and remappable turns as PadReader. */
export function rideCaps(file: LayoutFile, screen: string, keys: Bindings, focus: string | null, level?: number): LayoutFile {
  const land = screen === 'land_view';
  const family = keys.prompts;
  const { confirm, back } = fixedPlaces(family);
  const enter = padCap(confirm, family), leave = padCap(back, family);
  const finale = screen === 'campaign_ending' || screen === 'credits';
  const loot = screen === 'chest' || screen === 'evolve_fuse_choice' || screen === 'evolution' || screen === 'fusion';
  const forge = screen === 'upgrades' || screen === 'buy_confirm';
  const result = screen === 'victory' || screen === 'defeat' || finale || loot || forge;
  // The Results rivets and action lettering stay the same size at every text scale.
  const side = result ? 36 : 36 * file.text_scale;
  const face = (text: string, x: number, y: number): LayoutElement => ({
    name: 'cap ' + text, box: [x, y, side, side], part: 'key.square', style: 'small_bold', text, size: 26, scales: !result,
  });
  if (result) {
    if (forge) {
      // Confirm on the selected rank invokes the detail pane's Buy, not another row selection.
      const prompt = screen === 'buy_confirm';
      const selected = !prompt && file.elements.some(el => el.role === 'row' && el.state === 'selected' && el.control === focus);
      const action = selected ? FORGE_BUY : focus;
      const elements = file.elements.map(el => {
        if (!el.box || el.hidden || el.off || el.state === 'disabled') return el;
        const id = controlId(el, 0);
        const back = prompt ? id === CANCEL : id === 'back';
        const active = id === action && (el.role === 'primary' || el.role === 'secondary' || back);
        if (!back && !active) return el;
        const children = [...(el.children ?? [])];
        if (active && enter) children.push(face(enter, -3, -3));
        if (back && leave) children.push(face(leave, el.box[2]! - side + 3, el.box[3]! - side + 3));
        return { ...el, children };
      });
      return { ...file, elements };
    }
    if (loot) {
      // Confirm follows the selection, not the gold plate. Redraw also has a direct shortcut.
      const redraw = (keys.controller?.[ROW.reroll] ?? ownButtons(family)[ROW.reroll])?.[0];
      const mark = (el: LayoutElement): LayoutElement => {
        if (!el.box || el.hidden || el.off || el.state === 'disabled') return el;
        // Overflow recipes live inside the scrolling row; Not Now stays outside it.
        if (screen === 'evolve_fuse_choice' && el.clip && el.children) {
          return { ...el, children: el.children.map(mark) };
        }
        const id = el.control ?? el.text_key;
        const text = id === focus ? enter : id === 'run.chest.redraw' ? redraw : null;
        if (!text) return el;
        const card = id?.startsWith('card:');
        const cap = face(text, card ? el.box[2]! - side - 10 : 15 - side / 2, card ? 10 : 15 - side / 2);
        if (text.length > 1) {
          cap.part = 'key.wide';
          cap.box![2] = side * 1.7;
        }
        return { ...el, children: [...(el.children ?? []), cap] };
      };
      return { ...file, elements: file.elements.map(mark) };
    }
    // First Credits splits the two key hints into separately numbered rows.
    const onBack = screen === 'credits' && focus === 'back';
    if (finale) file = { ...file, elements: file.elements.map(el => {
      if (onBack && enter && el.name === 'credits panel') {
        const arrow = el.children?.find(c => c.name === 'Back')?.box;
        if (arrow && el.children) return { ...el, children: [...el.children,
          face(enter, arrow[0]! + arrow[2]! - side / 2, arrow[1]! - side / 2)] };
      }
      if (!el.name.startsWith('key legend') || !el.children) return el;
      return { ...el, children: el.children.map(c => {
        if (onBack && c.name === 'legend WORLD MAP') return { ...c, text_key: 'menu.common.back' };
        if (c.name === 'cap Enter' && enter) return { ...c, text: enter };
        if (c.name === 'cap Esc' && leave) return { ...c, text: leave };
        return c;
      }) };
    }) };
    // Follow the actual action, not the gold plate: Continue reuses Next Level's plate after a Lord.
    const button = file.elements.find(el => el.text_key === focus && !el.hidden
      && (el.role === 'primary' || el.role === 'secondary'));
    if (!button?.box || !enter) return file;
    const cap = face(enter, button.box[0]! + 15 - side / 2, button.box[1]! + 15 - side / 2);
    return { ...file, elements: [...file.elements, { ...cap, opacity: button.opacity }] };
  }
  const primary = land ? START : RIDE_OUT;
  const starts = focus === primary || (land && level !== undefined && focus === sealControl(level));
  if (!land && enter && (focus?.startsWith('tile_starter_') || focus?.startsWith('tile_mount_'))) {
    const mark = (el: LayoutElement): LayoutElement => {
      if (el.hidden || el.off) return el;
      if (el.role === 'row' && controlId(el, 0) === focus) {
        return { ...el, children: [...(el.children ?? []), face(enter, 5, 5)] };
      }
      return el.children ? { ...el, children: el.children.map(mark) } : el;
    };
    file = { ...file, elements: file.elements.map(mark) };
  }
  const elements = file.elements.map((el): LayoutElement => {
    if (el.name === 'key legend' && el.children) {
      return { ...el, children: el.children.map(c => {
        if (c.name === 'cap Esc' && leave) return { ...c, text: leave };
        if (c.name === 'cap Enter' && enter) return { ...c, text: enter };
        return c;
      }) };
    }
    if (!el.box || !el.name.startsWith('turn cap ')) return el;
    const way = TURN_WAYS.find(w => el.name === (w.step < 0 ? 'turn cap [' : 'turn cap ]'));
    if (!way) return el;
    const text = (keys.controller?.[way.action] ?? ownButtons(family)[way.action])?.[0];
    if (!text) return { ...el, hidden: true };
    const [x, y, w, h] = el.box;
    const width = h! * Math.min(2.6, 0.6 + text.length * 0.6);
    return { ...el, text, part: 'key.wide', box: [x! + (w! - width) / 2, y!, width, h!] };
  });
  const arrow = elements.find(el => el.name === 'Back')?.box;
  if (land && arrow && leave) elements.push(face(leave, arrow[0]! + arrow[2]! - side / 2, arrow[1]! + arrow[3]! - side * 0.8));
  const button = elements.find(el => el.text_key === primary && !el.hidden)?.box;
  if (starts && button && enter) elements.push(face(enter, button[0]! + button[3]! / 3, button[1]! + (button[3]! - side) / 2));
  return { ...file, elements };
}
