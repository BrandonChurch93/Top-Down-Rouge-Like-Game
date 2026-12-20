// 037:5,8,15; 038:3–5; 057:2–8. A vertical reservation for the generated
// first lesson, NOT a playable LayoutFile. No hand route or input handler.
import type { WindowSpec } from '../../../core/window';
import rules from '../../../data/ui/rules.json';
import styles from '../../../data/ui/styles.json';
import type { State } from '../../../sim/contract/types';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { layoutWindow, referenceInsets, referenceSize, textScales, touchMin } from '../../window-rule';
import { FIRST_CARD } from '../teach_captions';
import { bindGeneratedHud } from './hand-hud';
import { bindGeneratedLesson } from './hand-lesson';
import type { HandToolInput } from './hand-quote';
import { spaceHandTools } from './hand-spacing';

const family = 'sideways_phone';
const ref = referenceSize(family), insets = referenceInsets(family);
const plan = inputs.families[family], rule = inputs.rule;
const min = touchMin(family), gap = rules.shapes[family].gap_min;
const foot = (b: number[]) => b[1] + b[3];
const right = (b: number[]) => b[0] + b[2];
const valid = (b?: number[]): b is number[] =>
  b?.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;

type Reservation =
  | { status: 'reserved'; hosts: LayoutElement[]; faces: 'pending'; margin: number; clear: number }
  | { status: 'unresolved'; reason: 'window' | 'rest' | 'layout' | 'lesson' | 'tools' | 'ink' }
  | { status: 'unresolved'; reason: 'height'; missing: number };

// Measure once in the file's own units. Check the integer row and the
// composer's half-point tolerance as well as the nominal face.
function ink(el: LayoutElement, file: LayoutFile, weight: number) {
  const caps = capsOf(sizeAt(el, file), weight);
  if (!caps || !valid(el.box)) return null;
  const centre = el.box[1] + el.box[3] / 2;
  const rows = (Math.round(caps * ref.pxPerPt) + 1) / ref.pxPerPt;
  if (Math.abs(rows - caps) / 2 + 1 / 2 > rule.within_pt) return null;
  return centre - caps / 2;
}

/**
 * Plan at the initial lay only, from this window's original generated file
 * and the opening, unpressed keyboard facts. Never rerun to move controls
 * on a device change, focus, press, rotation or held read. The caller must
 * separately establish stable ownership before any interaction. No movement
 * schedule, focus caption, first-lesson credit or face fit is implied. The
 * returned hosts still need real faces, their fit proof and bindGeneratedTitle.
 */
export function reserveHandRingway(file: LayoutFile | null, state: State, ui: RunUiFacts,
  input: HandToolInput | null, win: WindowSpec, textScale: number): Reservation {
  const bad = { status: 'unresolved', reason: 'layout' } as const;
  if (!file || file.screen_id !== 'level_up' || file.shape !== family || !Array.isArray(file.elements)
      || textScale !== textScales()[0] || file.text_scale !== textScale) return bad;
  const layout = layoutWindow(win), k = layout.pxPerUnit;
  // Only extra height: top pins stay put, centres gain E/2 and bottom
  // pins E. Do not use this proof on a scaled or differently inset block.
  if (!win.touch || !Number.isSafeInteger(win.height) || layout.family !== family || layout.scale !== 1
      || k !== ref.pxPerPt || win.width !== ref.width * k || win.height < ref.height * k
      || win.insets.top !== insets.top || win.insets.bottom !== insets.bottom
      || win.insets.left !== insets.left || win.insets.right !== insets.right) {
    return { status: 'unresolved', reason: 'window' };
  }
  if (ui.handMode !== 'pick' || ui.handDetail || ui.handFocus || ui.handMoment || ui.handLessonBefore
      || ui.lesson?.device !== 'keys' || !ui.lessonsSeen || input?.lastDevice !== 'keys'
      || state.run.overlay?.kind !== 'hand' || state.run.pause || state.run.frozen || state.run.end || ui.controllerLost) {
    return { status: 'unresolved', reason: 'rest' };
  }
  const fresh = structuredClone(file.elements);
  if (!fresh.every(e => valid(e.box)) || fresh.some(e => e.depth !== undefined)
      || fresh.filter(e => e.dim === 'play').length !== 1) return bad;
  const lines = bindGeneratedLesson(fresh, file, state, ui);
  const line = lines[0];
  if (lines.length !== 1 || line?.text_key !== FIRST_CARD || line.style !== 'small_bold'
      || line.pin !== 'centre' || !valid(line.box)) return { status: 'unresolved', reason: 'lesson' };
  bindGeneratedHud(fresh, file, state, ui);
  const row = spaceHandTools(fresh, file, state, ui, input, layout);
  if (row.status !== 'bound' || row.drop !== inputs.tools.cap_drop_pt || row.height < row.minHitHeight) {
    return { status: 'unresolved', reason: 'tools' };
  }
  const hosts = row.elements;
  const one = (name: string) => {
    const found = hosts.filter(e => e.name === name && !e.hidden);
    return found.length === 1 ? found[0] : undefined;
  };
  const word = one('head word'), plate = one('head plate'), pill = one('head pill'), shade = one('hint shade');
  const health = one('health bar'), gold = one('gold plate');
  if (!word || !plate || !pill || !shade || !health || !gold || word.style !== 'title'
      || word.text_key !== 'run.card.title' || shade.pin !== 'centre'
      || [word, plate, pill].some(e => e.pin !== 'top')
      || !one('experience bar') || !one('Pause') || !one('kills plate')
      || !hosts.every(e => valid(e.box))) return bad;
  const heads = [plate, word, pill];
  const build = hosts.filter(e => /^(weapon|relic) slot /.test(e.name));
  if (!build.length || build.some(e => e.pin !== 'top_left')
      || word.size !== plan.letters_pt || word.scales !== false
      || line.size !== plan.hint_pt[1] - plan.hint_pt[0] || line.box[3] !== line.size
      || shade.box![0] < layout.safe.x / k || right(shade.box!) > (layout.safe.x + layout.safe.width) / k
      || line.box[0] < shade.box![0] || right(line.box) > right(shade.box!)
      || plate.box![0] - right(health.box!) < rule.rows_clear_pt
      || gold.box![0] - right(plate.box!) < rule.rows_clear_pt
      || Math.max(...build.map(e => right(e.box!))) + rule.rows_clear_pt > shade.box![0]
      || line.box[1] < shade.box![1] || foot(line.box) > foot(shade.box!)) return bad;
  const tools = hosts.filter(e => e.kind === 'tool');
  if (tools.length !== inputs.tools.order.length || tools.some(e => {
    const cap = e.children?.find(c => c.part?.startsWith('key.'));
    return !cap?.text || !valid(cap.box) || foot(cap.box) !== row.height || e.pin !== 'bottom'
      || e.box![1] !== row.top || e.box![3] !== row.height || e.box![2] < min.width
      || e.children!.some(c => !valid(c.box) || c.box[1] < 0 || foot(c.box) > row.height);
  })) return { status: 'unresolved', reason: 'tools' };
  const cards = hosts.filter(e => e.role === 'row');
  const card = cards[0];
  if (!card || cards.length !== state.run.overlay.cards.length || cards.some(e => {
    const b = e.box!, well = e.children?.find(c => c.name.endsWith(' well'));
    // A reduced well is licensed only at the rows' guard. Never spend the
    // surplus to pull a compressed stack away from that guard.
    return e.pin !== 'centre' || e.hidden || b[1] !== card.box![1] || foot(b) !== foot(card.box!)
      || b[2] < min.width || b[3] < min.height || !well || !valid(well.box) || well.box[2] !== plan.icon_pt
      || well.box[3] !== plan.icon_pt || e.children!.some(c => !valid(c.box)
        || c.box[1] < -inputs.picks.tag_rise_pt || foot(c.box) > b[3]);
  })) return bad;
  const title = ink(word, file, styles.styles.title.weight);
  const lesson = ink(line, file, styles.styles.small_bold.weight);
  if (title === null || lesson === null) return { status: 'unresolved', reason: 'ink' };

  // M measures the hard cap, not the stroke. Reserve the whole possible
  // single focus beyond it within the window rule's real safe box.
  const height = win.height / k, extra = height - ref.height;
  const floor = height - (layout.safe.y + layout.safe.height) / k;
  const margin = Math.max(plan.margin_pt, win.insets.bottom + rule.inset_plus_pt, floor + row.focus);
  const head = margin - title, tool = ref.height - margin - row.top - row.height;
  const pillFoot = foot(pill.box!) + head;
  const upper = lesson - pillFoot, lower = row.top + tool - foot(card.box!);
  // For a single rigid middle group, U + d = L - d. Both then gain E/2.
  const middle = (lower - upper) / 2;
  const clear = upper + middle + extra / 2;
  const tag = card.box![1] - inputs.picks.tag_rise_pt;
  if (tag - foot(shade.box!) < inputs.lesson.clear_pt) return bad;
  const missing = 2 * Math.max(
    rule.rows_clear_pt + Math.max(...build.map(e => foot(e.box!))) - (tag + middle + extra / 2),
    inputs.lesson.pill_clear_pt + pillFoot - (shade.box![1] + middle + extra / 2),
    row.focus + gap - clear,
  );
  if (missing > 0) return { status: 'unresolved', reason: 'height', missing };
  // Only top-level origins change. Retain the original pins, layer order,
  // charge/quote, child offsets, hit dimensions, lesson references and HUD.
  for (const e of heads) e.box![1] += head;
  for (const e of [shade, line, ...cards]) e.box![1] += middle;
  for (const e of tools) e.box![1] += tool;
  return { status: 'reserved', hosts, faces: 'pending', margin, clear };
}
