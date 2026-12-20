// Screen 15, computer 125. Both readers authenticate the entire fresh
// carried binding. Neither reader can take the other's output as its input.
import { firstHandLesson } from '../ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD, lessonsOf } from '../ui/binders/teach_captions';
import { KEY_CAPS } from '../ui/cap-lines';
import type { Composed } from '../ui/compose';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { words } from '../ui/words';
import { handPortico } from './hand-portico';
import { handSignet, type SignetInput } from './hand-signet';
import type { HandFrame } from './hand-submit';
import { promptsFamily } from './inputs/gamepad';

type Reading = Parameters<typeof handSignet>[0];

// Portico reserved the tool controls, including the entire count and XP
// overhangs. Transfer that proof only for a legend inside those same boxes.
// In particular, a long remap expanding the target needs its own trial.
function withinRow(original: LayoutFile, signed: LayoutFile): boolean {
  if (original.elements.length !== signed.elements.length) return false;
  return original.elements.every((old, at) => {
    const now = signed.elements[at];
    if (old === now) return true;
    if (!now || old.kind !== 'tool' || now.name !== old.name || !old.box || !now.box
        || !old.box.every((v, i) => v === now.box![i]) || !old.children || !now.children) return false;
    const prefix = old.name + ' cap ';
    const model = old.children.find(k => k.name.startsWith(prefix));
    const other = old.children.filter(k => k !== model);
    const kept = now.children.filter(k => !k.name.startsWith(prefix));
    if (!model?.box || other.length !== kept.length || !other.every((k, i) => kept[i] === k)) return false;
    const caps = now.children.filter(k => k.name.startsWith(prefix));
    if (!caps.length) return true;
    const b = caps[0]?.box;
    return caps.length === 1 && !!b && b[0]! >= 0 && b[0]! + b[2]! <= now.box[2]!
      && b[1] === model.box[1] && b[3] === model.box[3];
  });
}

function bareLanding(page: Composed) {
  for (const key of [FIRST_CARD, CARD_TOOLS]) {
    const depths = page.depths?.filter(d => d.name.startsWith('carried hand lesson/') && d.name.endsWith('/' + key));
    const span = depths?.[0];
    if (!span || depths?.length !== 1) return false;
    const lines = page.items.slice(span.from, span.to).filter(i => i.kind === 'text');
    const line = lines[0];
    if (!line || line.kind !== 'text' || lines.length !== 1 || !(line.alpha * line.color.alpha > 0)
        || line.text.replace(/\s+/g, ' ').trim() !== words(key)) return false;
    const a = line.rect;
    if (page.items.slice(span.to).some(({ alpha, rect: b }) => alpha > 0 && a.x < b.x + b.width
        && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height)) return false;
  }
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  return !page.items.some(i => {
    if (i.kind === 'text' || !i.piece || !(i.alpha > 0) || !KEY_CAPS.some(p => i.piece!.part.startsWith(p))) return false;
    const { x, y, width, height } = i.rect;
    return tools.some(({ drawn: r }) => x < r.x + r.width && y < r.y + r.height && x + width > r.x && y + height > r.y);
  });
}

/** Only for the normal held, unplated page, before keyOf/prepareHand.
 * Pass the actual previous frame on contact. A miss keeps the existing
 * binding, never a partial adoption of either proposed change. */
export function handHerald(reading: Reading, input: SignetInput | null, frame: HandFrame | null): LayoutFile {
  const { state, ui, carried, layout, room, contact } = reading;
  if (!input || !reading.held || !state || layout.family !== 'computer' || room.file.text_scale !== 1.25
      || !input.template || !input.bindings.prompts) return carried;
  const family = input.bindings.prompts;
  const list = 'controller_caps' + (family === promptsFamily('auto') ? '' : '_' + family);
  if (input.template !== loadedLayout('remap_keys', list, layout.family, reading.core.store.textSizePct())) return carried;
  const due = firstHandLesson(state, ui)?.keys;
  if (!due?.includes(FIRST_CARD) || !due.includes(CARD_TOOLS)) return carried;
  // A bare finger landing may continue, but cannot turn into a different
  // legend or gain a lesson as forms arrive. Portico also checks the tap,
  // original targets and actually visible charge line on that picture.
  if (contact && (input.lastDevice !== 'pointer' || !input.fingerLast || !contact.previous
      || !frame?.current(room.file, contact.previous) || !bareLanding(contact.previous))) return carried;
  const signed = handSignet(reading, input);
  if (signed === carried || !withinRow(carried, signed)) return carried;
  const taught = handPortico(reading);
  const end = carried.elements.length;
  const plate = taught.elements[end];
  if (!plate || taught.elements.length !== end + 1 || !carried.elements.every((e, i) => taught.elements[i] === e)
      || plate.part !== 'plate.lesson' || !lessonsOf([plate]).includes(CARD_TOOLS)) return carried;
  return { ...signed, elements: [...signed.elements, plate] };
}
