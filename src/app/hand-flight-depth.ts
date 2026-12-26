// The card's marks stay on top of its picture (037:6,12). The flying
// copy is a root, not a fading child or a part of the control's overhang.
import type { HandOverlay } from '../sim/contract/types';
import type { Composed } from '../ui/compose';
import type { HandMomentNow } from '../ui/hand-moment';
import { itemAddress, itemOf } from '../ui/item-art';
import type { LayoutFile } from '../ui/layouts';
import type { Rect } from '../ui/window-rule';
import { words } from '../ui/words';

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && a.x + a.width > b.x
  && a.y < b.y + b.height && a.y + a.height > b.y;

// Only firstArcadePick appends the chosen row's independent cue last on
// these keyboard departures. A carried caption or another tail isn't it.
export function layerPickFlight(page: Composed, file: LayoutFile, m: HandMomentNow, hand: HandOverlay): Composed {
  if (m.by !== 'pick' || m.chosen === null || m.parts.flight === null || m.parts.slotLit
      || (hand.handNo !== 1 && hand.handNo !== 2) || hand.op !== 1 || !m.before
      || m.before.length !== hand.cards.length || m.before.some((c, i) => c !== hand.cards[i])) return page;
  const card = m.before[m.chosen], root = file.elements.at(-1);
  if (!card?.isNew || !card.item || (card.kind !== 'weapon' && card.kind !== 'relic')
      || !root?.picture || root.pin || root.depth || root.at_depth || itemOf(root.picture) !== card.item) return page;
  const name = 'card ' + card.item;
  const rows = file.elements.filter(e => e.role === 'row' && e.name === name);
  const owners = page.controls.filter(c => c.name === name && !c.unseen);
  if (rows.length !== 1 || owners.length !== 1 || !rows[0].children?.some(e =>
    e.picture === root.picture && root.name === e.name + ' in flight')) return page;

  const { depths } = page;
  let items = page.items;
  const last = items.length - 1, cue = items[last];
  const address = itemAddress(card.item);
  if (!cue || cue.kind === 'text' || cue.art?.address !== address || cue.art.fit !== 'contain'
      || cue.art.darken || cue.alpha !== 1 || cue.clip || cue.fade || cue.turn || cue.ends
      || page.controls.some(c => c.over.includes(cue))) return page;
  const row = owners[0].drawn;
  const pictures = items.filter(k => k.kind !== 'text' && k.art?.address === address && k.alpha > 0);
  const source = pictures[0];
  if (pictures.length !== 2 || source === cue || !inside(source.rect, row)) return page;

  // Guild lays the returning large hand's rim BEFORE the well. Moving the
  // flyer below that rim would hide it under its own source. Instead bring
  // just the crossed New plate and its word together past the source. No
  // depth (even an empty guest seat) or overlapping ink may be crossed.
  if (file.text_scale === 1.5 && hand.handNo === 2) {
    const end = items.indexOf(source);
    const fresh = words('run.card.badge_new');
    const tags = rows[0].children?.filter(e => !e.hidden && e.text_key === 'run.card.badge_new');
    if (tags?.length !== 1 || !fresh) return page;
    const pairs = items.flatMap((plate, i) => {
      const label = items[i + 1];
      if (i + 1 >= end || plate.kind === 'text' || !plate.alpha || !plate.piece
          || plate.piece.part !== tags[0].part || (plate.piece.part !== 'pill.dark.plain' && plate.piece.part !== 'ribbon.card')
          || label.kind !== 'text' || !label.alpha || label.text.replace(/\u2060/g, '').trim() !== fresh
          || !inside(label.rect, plate.rect) || !meets(plate.rect, row) || plate.rect.y >= source.rect.y
          || plate.rect.x < row.x || plate.rect.x + plate.rect.width > row.x + row.width) return [];
      return [i];
    });
    if (pairs.length !== 1) return page;
    const start = pairs[0], rim = items[start].rect;
    if (!meets(rim, cue.rect) || items.slice(start + 2, end + 1).some(k => k.alpha && meets(rim, k.rect))
        || depths?.some(d => d.at <= end && (d.to > start || d.at >= start))) return page;
    items = items.slice();
    const pair = items.splice(start, 2);
    items.splice(end - 1, 0, ...pair);
  }

  // Insert as late as possible. In particular, leave any well and the
  // stationary picture underneath. Never cross another face or its art.
  let cut = last;
  for (let i = items.indexOf(source) + 1; i < last; i++) {
    const k = items[i], r = k.rect;
    if (k.kind === 'text' || !k.alpha || !meets(r, cue.rect)) continue;
    const part = k.piece?.part;
    const key = part === 'key.square' && inside(r, source.rect);
    const badge = (part === 'pill.dark.plain' || part === 'ribbon.card')
      && r.x >= row.x && r.x + r.width <= row.x + row.width && r.y < source.rect.y && meets(r, row);
    if (key || badge) cut = Math.min(cut, i);
    else if (cut < last && (k.art || k.piece || k.fill?.alpha)) return page;
  }
  if (cut === last) return page;

  // A guest and its deferred and owned slices must travel together.
  // Don't split one at either end or extract a cue from an owned range.
  if (depths?.some(d => (d.at < cut && cut < d.to) || (d.at <= last && last < d.to))) return page;
  const moved = items.slice();
  moved.pop();
  moved.splice(cut, 0, cue);
  const shifted = depths?.map(d => d.at < cut || d.at > last ? d
    : { ...d, at: d.at + 1, from: d.from + 1, to: d.to + 1 });
  return { ...page, items: moved, ...(shifted ? { depths: shifted } : {}) };
}
