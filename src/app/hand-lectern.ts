// Detached ordinary H2 only. The caller still keys before prepareHand;
// no contact, alternate owner, receipt, or seen flag is made here.
import { settingNumbers } from '../data/index';
import styles from '../data/ui/styles.json';
import { bindHud, bossStands, each, rankPlaces } from '../ui/bind';
import { firstHandLesson, handRoom, handRoomPct } from '../ui/binders/first-hand-lesson';
import { handCards, handHeading } from '../ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../ui/binders/teach_captions';
import { bound } from '../ui/bound';
import { pctOf } from '../ui/chest-extras';
import type { Composed, Item } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { HAND_DEPTHS, RANK_WORDS } from '../ui/hand-moment';
import { topFileOf } from '../ui/hud-top';
import { itemOf } from '../ui/item-art';
import inputs from '../ui/lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile as File } from '../ui/layouts';
import { lineMeasure, needOf, saidBy, wordWidth } from '../ui/own-words';
import { capsOf, deepTail, inkRow, SLOT_PART, stemRows, tailRow, wordInk } from '../ui/strip-words';
import { sizeAt } from '../ui/text-size';
import { blockRect, designBox, referenceSize, type Rect } from '../ui/window-rule';
import { words } from '../ui/words';
import type { tablet } from './hand-terrace';

type Draw = Parameters<typeof tablet>[1];
type Make = (f: File) => Composed;
type Text = Extract<Item, { kind: 'text' }>;
const { rule, heading, picks } = inputs;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const lit = (e: E) => !e.hidden && (e.opacity ?? 1) > 0;
const x = (e: E) => e.box![0]!, y = (e: E) => e.box![1]!;
const w = (e: E) => e.box![2]!, h = (e: E) => e.box![3]!;
const end = (e: E) => x(e) + w(e), foot = (e: E) => y(e) + h(e);
const rect = (e: E): Rect => ({ x: x(e), y: y(e), width: w(e), height: h(e) });
const right = (r: Rect) => r.x + r.width, bottom = (r: Rect) => r.y + r.height;
const inside = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x && r.y >= b.y
  && right(r) <= right(b) && bottom(r) <= bottom(b);
const near = (a: Rect, b: Rect, g = 0) => a.x < right(b) + g && b.x < right(a) + g
  && a.y < bottom(b) + g && b.y < bottom(a) + g;
const plain = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const ink = (i: Item): i is Text => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0;
const label = (p: Composed, s: string) => p.items.filter(ink).filter(t => plain(t.text) === plain(s));
const slot = /^(weapon|relic) slot \d+$/;
const rank = 'run.card.rank_new', badge = 'run.card.badge_new';

function top(t: Text) {
  const caps = capsOf(t.sizePx, t.weight);
  if (!caps || t.lines !== 1 || t.turn || t.fade || t.ends || (t.fit ?? 1) !== 1) return NaN;
  return inkRow(t.rect, caps, 0, 1) - caps - (t.lift ?? 0);
}

const readAll = 'run.card.hint_read_all';

// The same one-line type and shade as lay-hand, at the tablet's own size.
// No lesson role, depth or studs are copied onto this noninteractive line.
function reading(source: File) {
  const scale = source.text_scale, [pad, air] = picks.shade_pad_pt;
  const line: E = { name: 'hint', style: 'small_bold', size: inputs.tablet_hint.letters_pt,
    scales: true, lines: 1, line_height: 1, text_key: readAll };
  const em = sizeAt(line, source), span = wordWidth(line, source);
  const face = wordInk(words(readAll), em, styles.styles.small_bold.weight);
  if (!face || !span || !Number.isFinite(span) || em < inputs.floors.text_pt * scale) return null;
  const width = Math.ceil(span + 2 * Math.max(0, -face.left, -face.right)) + 2 * pad! * scale;
  const height = em + 2 * air! * scale;
  line.box = [0, air! * scale, width, em];
  const hint: E = { name: 'hint shade', fill: picks.shade_fill, radius: height / 2,
    box: [0, 0, width, height], children: [line] };
  return { line, hint };
}

function clearReading(page: Composed, word: Text, shade: Rect, size: number, middle: number) {
  const { rect: r, sizePx, weight, text } = word;
  const face = wordInk(text, sizePx, weight), stems = stemRows(sizePx, weight), tail = deepTail(sizePx, weight);
  const measure = lineMeasure('small_bold', weight, word.tracking);
  if (!face || !stems || !tail || !measure || !text.trim() || text !== words(readAll)
      || word.alpha !== 1 || word.icon || word.clip || word.align !== 'center' || word.valign !== 'middle'
      || !(word.caps || word.ink) || sizePx !== size || weight !== styles.styles.small_bold.weight
      || !same(word.told ?? [text], [text]) || r.x + r.width / 2 !== middle
      || shade.x + shade.width / 2 !== middle) return false;
  const base = inkRow(r, face.caps, 0, 1) - (word.lift ?? 0);
  const advance = measure(text, sizePx) - (word.tracking ?? 0) * sizePx;
  if (!(advance > 0 && advance + 2 * Math.max(0, -face.left, -face.right) <= r.width
      && base - stems >= Math.ceil(shade.y) && tailRow(base, tail) < Math.floor(bottom(shade)))) return false;
  // Only the full-field dim may extend under the shade. Check earlier
  // paint too: appending the line last must not hide gear or another HUD.
  const under = page.items.slice(0, page.items.indexOf(word)).filter(i => i.alpha > 0 && near(i.rect, shade)
    && (i.kind === 'text' ? i.icon || i.color.alpha > 0 && i.text.trim()
      : i.piece || i.art || i.glow || i.wash || i.fill?.alpha || i.stroke?.alpha));
  const back = under.pop();
  return back?.kind === 'rect' && back.alpha === 1 && !!back.fill?.alpha && !back.clip && same(back.rect, shade)
    && !page.items.slice(page.items.indexOf(word) + 1).some(i => i.alpha > 0 && near(i.rect, shade))
    && under.every(i => i.kind === 'rect' && !i.piece && !i.art && i.rect.width > shade.width
      && i.rect.height > shade.height && inside(shade, i.rect));
}

// The same side as hand-detail's besideRow, but protect the whole face,
// including the lower rim. Keep half a button clear of the entire rail.
// Only the detached read moves; rewrap its own type if the bay is narrower.
function dock(file: File, stock: Composed, id: string, safe: Rect, k: number) {
  const panels = file.elements.filter(e => lit(e) && e.part === 'tooltip');
  const panel = panels[0], kids = panel?.children, key = 'run.card.help_' + id;
  if (panels.length !== 1 || !panel?.box || panel.pin || panel.control || panel.role !== 'read'
      || panel.name !== 'detail tool ' + id || !kids?.[0]?.box || kids[0].text_key !== key
      || (kids.length !== 1 && (kids.length !== 2 || kids[1]!.text_key !== 'menu.remap.' + id))) return false;
  const live = stock.controls.filter(c => !c.unseen);
  const row = live.filter(c => c.id.startsWith('run.card.tool_'));
  const faces = live.filter(c => c.id.startsWith('card:'));
  const on = row.find(c => c.id === 'run.card.tool_' + id);
  if (!on?.enabled || on.name !== 'tool ' + id || row.length !== inputs.tools.order.length
      || faces.length !== 3) return false;
  const hull = (c: typeof row[number]) => [c.hit, c.drawn, ...c.over.map(i => i.rect)];
  const rail = row.flatMap(hull), clear = rule.rows_clear_pt * k, half = on.drawn.width / 2;
  const left = inputs.tools.order.indexOf(id) < row.length / 2;
  const a = left ? Math.max(safe.x + clear, Math.min(...faces.map(c => c.drawn.x)))
    : Math.max(...rail.map(right)) + half;
  const b = left ? Math.min(...rail.map(r => r.x)) - half
    : Math.min(right(safe) - clear, Math.max(...faces.map(c => right(c.drawn))));
  const pad = x(kids[0]), width = Math.min(w(panel), (b - a) / k);
  if (!(pad > 0 && width > 2 * pad)) return false;
  let height = pad;
  for (const child of kids) {
    if (!child.box || !lit(child) || child.control || child.pin || child.clip || !child.text_key
        || saidBy(child) !== words(child.text_key)) return false;
    child.box = [pad, height, width - 2 * pad, 0];
    const need = needOf(child, file);
    if (!need || need.lines > (child === kids[0] ? 3 : 1) || !(need.height > 0)) return false;
    child.lines = need.lines;
    child.box[3] = need.height;
    height += need.height + pad / 2;
  }
  height += pad / 2;
  const first = Math.max(...faces.flatMap(hull).map(bottom)) + clear;
  const last = bottom(safe) - clear - height * k;
  if (last < first) return false;
  const top = Math.max(first, Math.min(last, on.drawn.y + (on.drawn.height - height * k) / 2));
  panel.box = [left ? b / k - width : a / k, top / k, width, height];
  return true;
}

export function lectern(original: File, d: Draw, make: Make, caption?: File, pressing = false): File {
  const fallback = caption ?? original;
  try { return place(original, d, make, caption, pressing) ?? fallback; } catch { return fallback; }
}

function place(original: File, d: Draw, make: Make, caption: File | undefined, pressing: boolean) {
  const { core, room, state, facts, view, flashing } = d, source = room.file;
  const hand = state?.run.overlay, m = facts.handMoment;
  const detail = facts.handDetail;
  const tool = detail && 'tool' in detail ? inputs.tools.order.find(id => detail.tool === 'tool ' + id) : undefined;
  if (pressing && (!caption || core.store.textSizePct() !== 125)) return null;
  if (detail && (!pressing || !tool)) return null;
  if (!state || hand?.kind !== 'hand' || hand.handNo !== FIRST + 1 || hand.op !== FIRST
      || hand.level !== state.xp.level || state.xp.handsShown !== hand.handNo || state.xp.handQueue.length
      || hand.cards.length !== 3 || hand.cards.some(c => c.held) || hand.banishAsk !== null
      || state.run.gateTick < hand.inputFrom || state.run.end || state.run.frozen || state.run.pause
      || facts.handMode !== 'pick' || facts.handOpen != null || facts.controllerLost
      || (facts.handFocus && !('card' in facts.handFocus)) || !facts.lesson || !facts.lessonsSeen
      || m?.name !== 'rest' || m.before !== null || m.parts.swap !== null || m.parts.tools !== 1
      || m.stage.centre !== 0 || m.stage.words?.light !== 1 || m.stage.words.fall !== 1
      || m.parts.cards.length !== hand.cards.length || m.parts.cards.some(c =>
        c.light !== 1 || c.fall !== 0 || c.rise !== 1 || c.pulse !== null)
      || state !== core.state() || facts !== core.ui() || view !== core.view() || flashing !== core.flashing()
      || core.fixed() || core.halted() || core.holding() || core.asking() || core.review || core.banner()
      || core.fading() || core.refused() !== null || core.formRefused() !== null || !core.window().touch
      || d.caption || d.field || bossStands(state)) return null;
  const due = firstHandLesson(state, facts), input = d.command();
  if (caption) {
    if (due !== null || facts.handFocus || facts.lesson.device !== 'touch' || input.mixed
        || (!pressing && (input.rest || input.taps.other(Number.NaN)))
        || (tool && input.rest?.id !== 'run.card.tool_' + tool)
        || !input.fingerLast || input.lastDevice !== 'pointer' || !facts.lessonsSeen.includes(FIRST_CARD)
        || !facts.lessonsSeen.includes(CARD_TOOLS) || caption === original || 'lessonLane' in caption
        || [...each(caption.elements)].some(e => e.text_key === readAll || e.name === 'hint shade'
          || e.part === 'plate.lesson' || e.text_key === FIRST_CARD || e.text_key === CARD_TOOLS)) return null;
  } else if (due?.moment !== HAND_MOMENTS.second || !same(due.keys, [CARD_TOOLS])
      || input.rest || input.taps.other(Number.NaN) || input.touch?.on) return null;
  const lay = core.layout(), pct = core.store.textSizePct(), screen = core.screen();
  const family = 'ipad', safe = designBox(family), ref = referenceSize(family), k = lay.pxPerUnit;
  if (caption && k !== ref.pxPerPt) return null;
  if (lay.family !== family || (pct !== 100 && pct !== 125) || lay.scale !== 1
      || k !== core.window().deviceScale || lay.widthPx !== k * ref.width || lay.heightPx !== k * ref.height
      || !same(lay.safe, blockRect(lay, safe)) || screen.id !== HAND_STANDARD.id
      || screen.moment !== HAND_STANDARD.moment || source.shape !== family || pctOf(source.text_scale) !== pct
      || source !== loadedLayout(screen.id, screen.moment, family, pct) || source !== room.sibling(screen.moment)
      || 'lessonLane' in source || 'lessonLane' in original || original === source || original.elements === source.elements
      || original.elements.some(e => e.depth?.startsWith('carried hand lesson/'))) return null;
  const get = (moment: string, size = pct as number) => {
    const f = loadedLayout(screens[0], moment, family, size);
    return f && f.shape === family && f.screen_id === screens[0] && f.screen.endsWith(', ' + moment)
      && pctOf(f.text_scale) === size && !('lessonLane' in f) ? f : null;
  };
  const first = get(HAND_MOMENTS.first), second = get(HAND_MOMENTS.second);
  const base = get(HAND_MOMENTS.first, handRoomPct()), owed = base && handRoom(base);
  if (!first || !second || !owed || owed <= 0 || first.text_scale !== source.text_scale
      || second.text_scale !== source.text_scale || [...each([...second.elements, ...original.elements])]
        .some(e => e.part === 'plate.lesson' || e.text_key === CARD_TOOLS || e.text_key === FIRST_CARD)) return null;
  const pair = platesOf(first.elements);
  if (pair.length !== 2 || pair.some(({ plate, lines }, i) => !first.elements.includes(plate) || !lit(plate)
      || !plate.box || plate.pin || plate.clip || plate.depth || plate.control || lines.length !== 1
      || !plate.children?.includes(lines[0]!) || lines[0]!.text_key !== [FIRST_CARD, CARD_TOOLS][i])) return null;
  const readingLine = caption && reading(source);
  if (caption && !readingLine) return null;
  const hint = readingLine?.hint ?? structuredClone(pair[1]!.plate);
  const line = readingLine?.line ?? platesOf([hint])[0]!.lines[0];
  if (!line?.box || !lit(line) || line.style !== 'small_bold' || line.text !== undefined || line.depth
      || line.clip || line.pin || line.control || line.children || needOf(line, source)?.lines !== 1
      || !(wordWidth(line, source)! > 0 && wordWidth(line, source)! <= w(line))
      || !hint.children || hint.children.length !== (caption ? 1 : 3) || hint.children.some(e => !lit(e) || !e.box || e.pin
        || e !== line && e.part !== 'plate.lesson.stud' || x(e) < 0 || y(e) < 0 || end(e) > w(hint) || foot(e) > h(hint))) return null;
  const fresh = bound(screen.id, source, state, facts, true, room.sibling, view, flashing);
  if (!same(fresh, original)) return null;
  const stockFile = caption ?? original;
  const laid = structuredClone(stockFile), roots = laid.elements, cards = handCards(roots);
  const tools = roots.filter(e => e.kind === 'tool' && lit(e));
  const title = handHeading(roots)[0], xp = roots.find(e => e.part === 'bar.xp.track');
  const level = roots.find(e => e.text_key === 'run.hud.level' && lit(e));
  const back = roots.find(e => e.name === 'title banner plate');
  const crest = roots.find(e => e.name === 'title banner crest');
  const panel = roots.find(e => e.name === 'build strip panel');
  if (!title?.box || !roots.includes(title) || !xp?.box || !lit(xp) || xp.pin !== 'span_top'
      || !level || !back || !crest || roots.some(e => e.name === 'title banner counter' && lit(e))
      || cards.length !== hand.cards.length || cards.some(c => !roots.includes(c) || !c.box || c.pin)
      || !same(tools.map(e => e.name), inputs.tools.order.map(id => 'tool ' + id))
      || tools.some(t => !t.box || t.pin || t.children?.filter(c => lit(c) && c.part?.startsWith('badge.count')).length !== 1
        || !t.children.some(c => lit(c) && c.part?.startsWith('button.round.')))) return null;

  // Only a proven identical, visible New on the same card can replace a
  // second New. Keep Found, Held, changes, the pips and all other words.
  const removed: E[] = [];
  // The ordinary caption has already validated and dressed its own faces.
  for (const [i, card] of (caption ? [] : cards).entries()) {
    const kids = (card.children ?? []).filter(lit);
    const tags = kids.filter(c => c.text_key === badge);
    if (!tags.length) continue;
    const ranks = kids.filter(c => RANK_WORDS.test(c.name) && c.text_key === rank);
    if (!ranks.length) continue;
    const tag = tags[0]!, copy = ranks[0]!;
    if (!hand.cards[i]!.isNew || hand.cards[i]!.item === state.meta.start.loan || tags.length !== 1
        || ranks.length !== 1 || !tag.part || !tag.box || tag.text !== undefined || !copy.box
        || copy.part || copy.control || copy.icon || copy.children || copy.text !== undefined
        || !words(rank) || words(rank) !== words(badge)) return null;
    copy.hidden = true;
    removed.push(tag);
  }

  // 037:6. Replace the obsolete panel only with the ride's own HUD,
  // never a second set of slots and never a sample set of equipment.
  let rows = roots.filter(e => slot.test(e.name));
  if (pct === handRoomPct()) {
    const hud = topFileOf(lay, pct);
    if (!hud || hud.shape !== family || hud.text_scale !== source.text_scale || rows.length
        || panel?.part !== 'panel.frame' || !lit(panel)) return null;
    const wave = structuredClone(hud.elements);
    bindHud(wave, state);
    if (wave.some(e => lit(e) && /^weapon slot \d+ ready /.test(e.name))) return null;
    rows = wave.filter(e => slot.test(e.name));
  } else if (panel) return null;
  const counts = settingNumbers('slot_counts');
  const names = ['weapon', 'relic'].flatMap((type, i) =>
    Array.from({ length: counts[i]! }, (_, j) => type + ' slot ' + (j + 1)));
  if (!same(rows.map(e => e.name), names)) return null;
  for (const [i, row] of rows.entries()) {
    const held = i < counts[0]! ? state.build.weapons[i] : state.build.relics[i - counts[0]!];
    const art = row.children?.filter(e => lit(e) && e.picture);
    if (!lit(row) || !row.box || row.pin !== 'top_left' || row.part !== SLOT_PART
        || !inside(rect(row), safe) || (held ? art?.length !== 1 || itemOf(art[0]!.picture!) !== held.item
          || rankPlaces(row).filter(p => p.state?.includes('filled')).length !== held.rank : !!row.children?.length)) return null;
  }

  // 038:3 in reverse. Neither the cards nor the tool targets may move.
  // Use the bottom hard edge and the actual count-to-card clearance.
  const margin = ref.height - Math.max(...tools.map(foot));
  const gap = Math.min(...tools.map(y)) - Math.max(...cards.map(foot));
  const clear = rule.rows_clear_pt, mid = safe.x + safe.width / 2;
  const crown = Math.min(...cards.map(c => y(c) + Math.min(0,
    ...(c.children ?? []).filter(lit).map(e => e.box?.[1] ?? 0))));
  const cap = capsOf(sizeAt(title, source), styles.styles.title.weight);
  const letters = capsOf(sizeAt(line, source), styles.styles.small_bold.weight);
  if (!cap || !letters || gap < clear || margin < lay.insetsPx.bottom / k + rule.inset_plus_pt
      || Math.max(...rows.map(foot)) + clear > crown) return null;
  const previous = y(title), titleY = margin - (h(title) - cap) / 2;
  const wide = Math.min(heading.plate_max_pt, w(title) + 2 * picks.plate_pad_pt[0]!);
  title.box = [mid - w(title) / 2, titleY, w(title), h(title)];
  for (const el of roots) if (el.depth === HAND_DEPTHS.rest || el.depth === HAND_DEPTHS.strike)
    el.box = [x(title), titleY + y(el) - previous, w(el), h(el)];
  const shade: E = { name: 'head plate', fill: picks.plate_fill, radius: picks.plate_radius_pt,
    box: [mid - wide / 2, titleY, wide, h(title)] };
  // The native 125% XP track crosses the required heading. Retain its
  // bound fill/well and height, in the heading's own central bay.
  if (near(rect(shade), rect(xp), heading.clear_pt)) {
    delete xp.pin;
    xp.box = [x(shade), foot(shade) + heading.clear_pt, wide, h(xp)];
  }
  const hintY = crown - owed - h(hint);
  const left = Math.max(safe.x, ...rows.filter(r => foot(r) + clear > hintY).map(r => end(r) + clear));
  if (right(safe) - left < w(hint)) return null;
  hint.box = [caption ? mid - w(hint) / 2 : (left + right(safe) - w(hint)) / 2, hintY, w(hint), h(hint)];
  const hintInk = hintY + y(line) + (h(line) - letters) / 2;
  const pill: E = { name: 'head pill', role: 'read', part: 'pill.dark', style: 'number',
    size: picks.pill_letters_pt, scales: true, text_key: level.text_key, vars: level.vars };
  const span = wordWidth(pill, source);
  if (!span) return null;
  const width = Math.ceil(span) + 2 * picks.pill_pad_pt * source.text_scale;
  const height = sizeAt(pill, source) + 2 * picks.shade_pad_pt[1]!;
  pill.box = [mid - width / 2, hintInk - gap - height, width, height];
  if (y(pill) < Math.max(foot(shade), foot(xp)) + heading.clear_pt || foot(pill) + clear > hintY) return null;
  const moved = [shade, xp, pill, hint];
  if (moved.some((e, i) => !inside(rect(e), safe) || moved.slice(i + 1).some(v => near(rect(e), rect(v), clear))
      || rows.some(r => near(rect(e), rect(r), clear)))) return null;
  laid.elements = roots.flatMap(e => e === panel ? rows : e === back ? [shade] :
    e === crest || e === level || e.name === 'level plate' ? [] :
    e.depth === HAND_DEPTHS.overWords ? [e, pill] : [e]);
  laid.elements.push(hint);
  if (!laid.elements.includes(pill)) return null;

  // Measure the actual composed words, not file coordinates alone. This
  // picture is not submitted. The caller prepares its own pristine copy.
  const stock = make(stockFile);
  if (tool && !dock(laid, stock, tool, lay.safe, k)) return null;
  const page = make(laid);
  const box = (e: E) => blockRect(lay, rect(e));
  const sentence = words(caption ? readAll : CARD_TOOLS);
  const [head] = label(page, saidBy(title)!), [word] = label(page, sentence);
  if (!head || !word || label(page, sentence).length !== 1 || label(stock, sentence).length
      || caption && !clearReading(page, word, box(hint), sizeAt(line, source) * k, lay.widthPx / 2)
      || !same(stock.controls, page.controls) || !inside(word.rect, box(hint)) || !inside(head.rect, lay.safe)
      || word.clip && !inside(word.rect, word.clip) || head.clip && !inside(head.rect, head.clip)
      || !(Math.abs(top(head) / k - margin) <= rule.within_pt)
      || !(Math.abs(top(word) / k - foot(pill) - gap) <= rule.within_pt)
      || page.items.slice(page.items.indexOf(word) + 1).some(i => i.alpha > 0 && near(i.rect, word.rect))
      || page.controls.some(c => [c.hit, c.drawn, ...c.over.map(i => i.rect)].some(r => near(r, box(hint), clear * k)))) return null;
  const expected = stock.items.filter(ink).map(t => plain(t.text));
  for (const tag of removed) {
    const card = cards.find(c => c.children?.includes(tag))!;
    const b = blockRect(lay, { ...rect(tag), x: x(card) + x(tag), y: y(card) + y(tag) });
    const at = expected.indexOf(plain(words(rank)));
    if (at < 0 || label(page, words(badge)).filter(t => same(t.rect, b) && !t.clip).length !== 1) return null;
    expected.splice(at, 1);
  }
  expected.push(plain(sentence));
  if (!same(expected.sort(), page.items.filter(ink).map(t => plain(t.text)).sort())) return null;
  const pieces = page.items.filter(i => i.kind !== 'text' && i.piece?.part === SLOT_PART);
  if (caption) {
    const parts = (prefix: string) => page.items.filter(i => i.kind === 'rect' && i.alpha > 0
      && i.piece?.part.startsWith(prefix)).map(i => i.rect);
    const rims = parts('button.round.'), marks = parts('badge.count');
    const faces = page.controls.filter(c => !c.unseen && c.id.startsWith('card:'));
    const lower = Math.min(...marks.map(r => r.y)) - Math.max(...faces.map(c => bottom(c.drawn)));
    if (faces.length !== cards.length || rims.length !== tools.length || marks.length !== tools.length
        || !parts('pill.dark').some(r => same(r, box(pill)))
        || !(Math.abs(top(word) - bottom(box(pill)) - lower) <= rule.within_pt * k)
        || !(Math.abs(top(head) + Math.max(...rims.map(bottom)) - lay.heightPx) <= rule.within_pt * k)) return null;
  }
  if (pieces.length !== rows.length || pieces.some((v, i) => v.alpha !== 1 || !same(v.rect, box(rows[i]!)))) return null;
  if (!page.items.some(i => i.kind !== 'text' && i.piece?.part === xp.part && i.alpha > 0 && same(i.rect, box(xp)))) return null;
  if (pressing) {
    // Reserve and prove the exact idle spacing. Omit only the final,
    // noninteractive hint subtree before the caller keys the live page.
    if (inputs.tools.order.some(id => label(page, words('run.card.help_' + id)).length !== (tool === id ? 1 : 0))
        || laid.elements.pop() !== hint) return null;
    if (tool) {
      const panel = laid.elements.find(e => lit(e) && e.part === 'tooltip')!;
      const plate = box(panel);
      if (!inside(plate, lay.safe) || page.controls.some(c => !c.unseen
          && [c.hit, c.drawn, ...c.over.map(i => i.rect)].some(r => near(r, plate, clear * k)))) return null;
      for (const child of panel.children!) {
        const [t] = label(page, saidBy(child));
        if (!t || t.fade || t.ends || (t.fit ?? 1) !== 1 || !inside(t.rect, plate)
            || t.sizePx !== sizeAt(child, source) * k || (t.clip && !inside(t.rect, t.clip))
            || plain((t.told ?? [t.text]).join(' ')) !== plain(t.text)) return null;
      }
    }
  }
  return laid;
}
