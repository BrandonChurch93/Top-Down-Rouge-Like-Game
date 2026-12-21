// An isolated reader, not a route. The live hand AND its Banish prompts stay
// on the carried reader. A miss here is not permission to mix those two sets.
import type { LayoutFile } from './layouts';
import type { Family } from './window-rule';

type Table = Readonly<Record<string, () => Promise<LayoutFile>>>;
const moments = new Set([
  'hand_fallback_only',
  'hand_held_card',
  'hand_pick_banish',
  'hand_pick_hold',
  'hand_short_one_item_heal_gold',
  'hand_short_two_items_heal',
  'hand_standard',
  'hand_tools_used_up',
]);

function pathOf(id: string, moment: string, family: Family, pct: number): string | null {
  if (id !== 'level_up' || family !== 'sideways_phone' || !moments.has(moment)) return null;
  if (pct !== 100 && pct !== 125 && pct !== 150) return null;
  return `./laid/level_up/${moment}_sideways_phone${pct === 100 ? '' : '_t' + pct}.json`;
}

// Check the identity and the inputs the lesson binder will index, once at
// admission, never by loading the carried twin or scanning on a held lookup.
type Box = number[];
interface Lane {
  y: number;
  h: number;
  children: Record<string, Box>[];
  variants: { shade: Box; lines: { text_key: string; box: Box }[] }[];
}
const box = (b: Box) => Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2]! > 0 && b[3]! > 0;

function matches(file: LayoutFile & { lessonLane?: Lane }, moment: string, pct: number): boolean {
  if (file?.screen_id !== 'level_up' || file.screen !== `Level-up cards, ${moment}` ||
      file.shape !== 'sideways_phone' || file.text_scale !== pct / 100 || !Array.isArray(file.elements)) return false;
  const cards = file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (cards.length !== (moment === 'hand_fallback_only' ? 2 : 3)) return false;
  const hint = file.elements.find(e => e.name === 'hint')?.text_key;
  if (moment.startsWith('hand_pick_')) {
    return hint === 'run.card.' + moment.slice('hand_'.length) && !Object.hasOwn(file, 'lessonLane');
  }
  const lane = file.lessonLane;
  if (hint !== 'run.card.hint_read_all' || !lane || !Number.isFinite(lane.y) ||
      !Number.isFinite(lane.h) || lane.h <= 0 || !Array.isArray(lane.children) ||
      lane.children.length !== cards.length || !Array.isArray(lane.variants) || !lane.variants.length) return false;
  return lane.children.every((delta, i) => delta && !Array.isArray(delta) && typeof delta === 'object' &&
    Object.entries(delta).every(([k, b]) => /^(0|[1-9]\d*)$/.test(k) && cards[i]!.children?.[Number(k)] && box(b))) &&
    lane.variants.every(v => box(v.shade) && Array.isArray(v.lines) && v.lines.length > 0 &&
      v.lines.every(line => typeof line.text_key === 'string' && line.text_key.length > 0 && box(line.box)));
}

/**
 * Unsupported keys return null without asking for the table. Missing, rejected
 * or mismatched entries reject and remain retryable. Held files are shared:
 * bind into a fresh copy of their elements, never the cached sample.
 */
export function createLaidReader(ask: () => Promise<Table>) {
  let table: Promise<Table> | undefined;
  const pending = new Map<string, Promise<LayoutFile>>();
  const held = new Map<string, LayoutFile>();

  function files(): Promise<Table> {
    if (!table) {
      table = Promise.resolve().then(ask).catch(error => {
        table = undefined;
        throw error;
      });
    }
    return table;
  }

  function load(id: string, moment: string, family: Family, pct: number): Promise<LayoutFile | null> {
    const path = pathOf(id, moment, family, pct);
    if (!path) return Promise.resolve(null);
    const hit = held.get(path);
    if (hit) return Promise.resolve(hit);
    const waiting = pending.get(path);
    if (waiting) return waiting;
    const request = files().then(async map => {
      const read = map[path];
      if (!read) throw new Error(`No generated hand at ${path}`);
      const file = await read();
      if (!matches(file, moment, pct)) throw new Error(`Wrong generated hand at ${path}`);
      held.set(path, file);
      return file;
    }).finally(() => { pending.delete(path); });
    pending.set(path, request);
    return request;
  }

  function loaded(id: string, moment: string, family: Family, pct: number): LayoutFile | null {
    const path = pathOf(id, moment, family, pct);
    return path ? held.get(path) ?? null : null;
  }
  return { load, loaded };
}

// The carried hand only asks what is held. Keep the generated table behind the
// writer alone so that a reader-only build has no reason to ship those forms.
type Reader = ReturnType<typeof createLaidReader>;
let shared: Reader | undefined;

export const loadLaid: Reader['load'] = (id, moment, family, pct) => {
  shared ??= createLaidReader(() => import('./laid-map').then(module => module.default));
  return shared.load(id, moment, family, pct);
};

export const loadedLaid: Reader['loaded'] = (id, moment, family, pct) => {
  if (shared) return shared.loaded(id, moment, family, pct);
  // Validate the key even on the first lookup, just as the reader does.
  pathOf(id, moment, family, pct);
  return null;
};
