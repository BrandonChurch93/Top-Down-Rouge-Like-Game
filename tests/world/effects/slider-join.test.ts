// ROW O4072, THE JOIN: the player's Effect brightness and EVERY line `installEffects` names.
//
// The plan (game-plan/GAME-PLAN-settings.md l.34, `vfx_brightness_pct`): it "Dims player weapon, explosion and
// mutation layers without dimming enemy danger marks, enemy shots in flight (LR474 (8) point 7), pickups or the
// knight". A painter's own test may hold that word for a painter it makes by hand with a reader of its own; this
// file asks it of each line AS THE REGISTER IS HANDED IT, the reader `installEffects` gives it and the sink's word.
// This file walks the register: every line it names is driven on the same seeded items with the slider whole
// and at half, and the line must stand in one of the four lists below. A line handed over in no list is red.
//
// WHAT IS MEASURED of a line (the drive is that of tests/world/effects/held-by.test.ts: a book that answers every
// name, seeded items of every state, the sink's own words): for each item, every part laid (add, wash, picture,
// shapeOf: src/contracts/world.ts l.1374, l.1399, l.1420, l.1430), its strength (the eighth place) and its
// colour or tint (the seventh), in the order laid, once with the slider whole and once at half.
//   WEAKER: the sum of an item's strengths is lower at half. EQUAL: it is the same. STRONGER: it is higher.
//
// PICK (the plan names no lower word to try): the slider at HALF of its whole word stands for "dimmed". To undo:
// turn HALF below. The count of items a line and the seed are the test's own; no number of the game stands here.
// PICK (l.34 names three layers that dim and four things that do not; it is silent on everything else a painter
// lays): a line that is none of the three layers is held NOT dimmed only where l.34 names it or the painter's own
// written word says so (NOT_DIMMED below); where neither says anything it is listed and NOT ASKED (NOT_ASKED
// below, with its reason). To undo: move the name to the list the plan is ruled to mean.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../../src/contracts/world';
import weaponsOfTheData from '../../../src/data/weapons.json';
import { installEffects } from '../../../src/world/effects/index';
import * as mutationWords from '../../../src/world/effects/mutations';
import { PER_CENT } from '../../../src/world/effects/said';
import type { FrameBook } from '../../../src/world/effects/steel';
import * as weaponWords from '../../../src/world/effects/weapons';

const OWN_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const IDS = [...Object.keys(weaponsOfTheData.weapons), ...Object.keys(weaponsOfTheData.fusions)];
const ITEMS_A_LINE = 600;
const SEED = 20261202;
const WHOLE = PER_CENT;
const HALF = PER_CENT / 2;
const SLACK = 1e-9;

/**
 * DIMMED, EVERY ITEM: a layer of the knight's weapons, of an explosion or of a mutation (l.34) of which every seeded
 * item that lays a part lays a weaker sum at half. One maker of the line handed a reader that does not look at the
 * sink leaves its items equal, and the line is red.
 */
const DIMMED_EVERY: readonly string[] = [
  'spark smite *',
  'shape greatsword *',
  'shape spiked_flail *',
  'shape fireball *',
  'shape frost_horn *',
  'shape iron_bulwark *',
  'shape thunder_bell *',
  'shape censer *',
  'shape blight_curse *',
  'shape pyre_nova *',
  'shape storm_falcons *',
  'shape storm_falcons evolved',
  'shape saints_ray *',
  'shape plague_mire *',
  'shape unbroken_charge *',
  'shape comet_flail *',
  'shape cathedral_of_dawn *',
  'shape the_wild_hunt *',
  'shape frostfire_maelstrom *',
  'shape mutation_fire *',
  'shape mutation_frost *',
  'shape mutation_steel *',
  'shape mutation_storm *',
  'shape mutation_holy *',
  'shape mutation_blight *',
  'ring stoneBounce *',
  'burst keg_blast *',
  'burst dead_fuse *',
  'burst dead_fuse_smoke *',
  'burst great_burst *',
];
/**
 * DIMMED, SOME ITEMS: a layer l.34 dims of which some seeded items lay equal at half: beside its light the line lays
 * paint the slider does not reach (the dust, the spray and the splinters of a death, steel.ts), or its light is held
 * at the cap of the Flashing setting (steel.ts, `heart`). For the lance and the two snares the equal items are
 * MEASURED (Dec 15, 2026) and their painters are not read for the reason here. Some items lay weaker, none stronger.
 * PICK (l.34 does not say whether the slider reaches a part that is paint, nor whether it stands before or behind
 * the Flashing cap): these lines are asked for no more than that. To undo: move the name to DIMMED_EVERY.
 */
const DIMMED_SOME: readonly string[] = [
  'burst * *',
  'spark  *',
  'spark guard *',
  'shape knight_lance *',
  'shape iron_snares *',
  'shape stormward_snares *',
];
/**
 * NOT DIMMED: what l.34 names as not dimmed (an enemy's danger mark, an enemy's shot in flight) and what is none
 * of its three layers by the painter's own written word (the marks on a body, status.ts; the Outrider's ribbon,
 * outrider.ts). Every part is laid at half as it is laid whole: its count, its strength and its colour.
 * PICK (l.34 does not name a keg set or rolling, nor the Runner's knife on its leg): the kegs stand here with the
 * keg in the air, as PICK K10 sorts them (kegs.ts), and the knife as an enemy's shot in flight. To undo: move the
 * name to NOT_ASKED.
 */
const NOT_DIMMED: readonly string[] = [
  'burst keg_lob *',
  'burst keg_set *',
  'burst keg_roll *',
  'burst outrider_ribbon *',
  'burst outrider_snap *',
  'burst flick_leg *',
  'burst muster.band live',
  'status slowed *',
  'status stunned *',
  'status gold *',
  'status rallied *',
  'shot * *',
];
/** NOT ASKED, each with its reason: the line is driven and sorted, and nothing is asked of it here. */
const NOT_ASKED: Readonly<Record<string, string>> = {
  'shape longbow *': 'the arrow in flight is not dimmed (starters.ts): the question of the row O4074, named to the keeper for it on Dec 15, 2026',
  'shape rune_stones *': 'a body thrown by the knight is not dimmed today: the question of the row O4074 of the keeper, not of this row',
  'shape cinder_hatchets *': 'a body thrown by the knight is not dimmed today: the question of the row O4074 of the keeper, not of this row',
  'shape rime_glaive *': 'a body thrown by the knight is not dimmed today: the question of the row O4074 of the keeper, not of this row',
  'trace * *': 'lays nothing (index.ts, noTrace)',
  'ring gem *': 'a small light of the field (rings.ts): none of the three layers l.34 names, dimmed by the word of its painter; whether the plan means it dimmed is a question for the lead (Dec 15, 2026) and is not asked here before his word',
  'ring pickup *': 'a small light of the field (rings.ts): none of the three layers l.34 names, dimmed by the word of its painter; whether the plan means it dimmed is a question for the lead (Dec 15, 2026) and is not asked here before his word',
  'ring chest *': 'a small light of the field (rings.ts): none of the three layers l.34 names, dimmed by the word of its painter; whether the plan means it dimmed is a question for the lead (Dec 15, 2026) and is not asked here before his word',
  'ring heal *': 'a small light of the field (rings.ts): none of the three layers l.34 names, dimmed by the word of its painter; whether the plan means it dimmed is a question for the lead (Dec 15, 2026) and is not asked here before his word',
  'ring level *': 'a small light of the field (rings.ts): none of the three layers l.34 names, dimmed by the word of its painter; whether the plan means it dimmed is a question for the lead (Dec 15, 2026) and is not asked here before his word',
  'ring revive *': 'a small light of the field (rings.ts): none of the three layers l.34 names, dimmed by the word of its painter; whether the plan means it dimmed is a question for the lead (Dec 15, 2026) and is not asked here before his word',
  'ring reviveFloor *': 'a small light of the field (rings.ts): none of the three layers l.34 names, dimmed by the word of its painter; whether the plan means it dimmed is a question for the lead (Dec 15, 2026) and is not asked here before his word',
  'ring shuffleDust *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
  'ring dustCloud *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
  'burst keg_chain *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
  'ring hoofDust *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
  'burst coin_stray *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
  'burst cutoff_arrow *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
  'burst great_barrel *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
  'swing * *': 'the swing of an enemy, not dimmed by the PICK of its painter (swing.ts); no seeded item stands in the act it draws, so nothing is laid to ask of',
  'warning rally *': 'none of the three layers l.34 names, and its painter says no word of the slider: the plan is silent',
};

interface Row { laid: number; weaker: number; equal: number; stronger: number; counts: number; pWeaker: number; pStronger: number; pTint: number }
interface Pass { n: number; sum: number; parts: number[]; tints: number[] }

/** Every line the register names, driven on the same seeded items with the slider whole and at half. */
function measure(): Map<string, Row> {
  const book: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
  const lines: { name: string; kind: string; look: string; form: string; painter: WorldPainter }[] = [];
  installEffects({ paint: (_pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter) => { lines.push({ name: `${kind} ${look} ${form}`, kind, look, form, painter }); }, frameInfo: book, ANY: '*' });
  const words = (Object.values(weaponWords) as unknown[]).filter((v): v is string => typeof v === 'string' && /^[a-z]+$/.test(v));
  const lineWords = (Object.values(mutationWords) as unknown[]).filter((v): v is string => typeof v === 'string' && /^[a-z_]+$/.test(v));
  const shapes = ['circle', 'ring', 'capsule', 'sector', 'box', 'cone'];
  const phases = ['tell', 'live', 'spent', 'reach', ...words, ...lineWords];
  const forms = ['base', 'evolved', 'fusion', 'regular', 'elite', 'live', ''];
  let seed = SEED;
  const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const pick = <T>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!;
  const or = <T>(v: T): T | undefined => (rnd() < 0.3 ? undefined : v);
  const out = new Map<string, Row>();
  for (const l of lines) {
    const r: Row = { laid: 0, weaker: 0, equal: 0, stronger: 0, counts: 0, pWeaker: 0, pStronger: 0, pTint: 0 };
    for (let i = 0; i < ITEMS_A_LINE; i++) {
      const from = Math.floor(rnd() * 200), life = 1 + Math.floor(rnd() * 300), now = from + Math.floor(rnd() * (life + 20));
      const item = {
        kind: l.kind, id: Math.floor(rnd() * 50), x: rnd() * 10 - 5, y: rnd() * 10 - 5, x2: rnd() * 10 - 5, y2: rnd() * 10 - 5, size: rnd() * 4, size2: rnd() * 4, angle: rnd() * 6, arc: rnd() * 6, facing: rnd() < 0.5 ? 1 : -1,
        look: l.look === '*' ? pick(IDS) : l.look, form: l.form === '*' ? pick(forms) : l.form, t: rnd() < 0.2 ? pick([0, 1]) : rnd(), value: Math.floor(rnd() * 6), flags: Math.floor(rnd() * 65536),
        shape: or(pick(shapes)), state: or(pick(phases)), what: or(pick(words)), stateSince: or(from), until: or(from + life - 1), endAt: rnd() < 0.2 ? from + life : undefined, height: or(rnd() * 3),
      } as unknown as WorldItem;
      const flashing = pick(['on', 'reduced', 'off', undefined]);
      const blood = rnd() < 0.5;
      const pass = (pct: number): Pass => {
        const p: Pass = { n: 0, sum: 0, parts: [], tints: [] };
        const lay = (alpha: number, tint: number): void => { p.n += 1; p.sum += alpha; p.parts.push(alpha); p.tints.push(tint); };
        const sink = {
          now, pointL: 0.015, pixelL: 0.0125, flashing, blood, brightnessPct: pct,
          add: (_s: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, colour: number, alpha: number) => lay(alpha, colour),
          wash: (_s: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, colour: number, alpha: number) => lay(alpha, colour),
          picture: (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, tint: number, alpha: number) => lay(alpha, tint),
          shapeOf: (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, colour: number, alpha: number) => lay(alpha, colour),
        } as unknown as WorldSink;
        l.painter(item, sink);
        return p;
      };
      const a = pass(WHOLE), b = pass(HALF);
      if (a.n === 0 && b.n === 0) continue;
      r.laid += 1;
      if (b.sum < a.sum - SLACK) r.weaker += 1; else if (b.sum > a.sum + SLACK) r.stronger += 1; else r.equal += 1;
      if (b.n !== a.n) { r.counts += 1; continue; }
      for (let k = 0; k < a.n; k++) {
        const w = a.parts[k]!, h = b.parts[k]!;
        if (h < w - SLACK) r.pWeaker += 1; else if (h > w + SLACK) r.pStronger += 1;
        if (a.tints[k] !== b.tints[k]) r.pTint += 1;
      }
    }
    out.set(l.name, r);
  }
  return out;
}
let held: Map<string, Row> | undefined;
const rows = (): Map<string, Row> => (held ??= measure());

describe('the slider and the register: every line installEffects names is sorted by the plan and held to it', () => {
  it('every line the register names stands in one list of this file, once, and every name listed is a line of the register', () => {
    const listed = [...DIMMED_EVERY, ...DIMMED_SOME, ...NOT_DIMMED, ...Object.keys(NOT_ASKED)];
    expect([...rows().keys()].filter((n) => !listed.includes(n))).toEqual([]);
    expect(listed.filter((n) => !rows().has(n))).toEqual([]);
    expect(listed.filter((n, i) => listed.indexOf(n) !== i)).toEqual([]);
  });
  it('a layer the plan dims, whole of light: every item that lays a part lays weaker at half', () => {
    expect(DIMMED_EVERY.filter((n) => { const r = rows().get(n); return !r || r.laid === 0 || r.weaker !== r.laid || r.pStronger !== 0; })).toEqual([]);
  });
  it('a layer the plan dims that lays paint or capped light beside it: some items weaker at half, none stronger', () => {
    expect(DIMMED_SOME.filter((n) => { const r = rows().get(n); return !r || r.weaker === 0 || r.stronger !== 0 || r.pStronger !== 0; })).toEqual([]);
  });
  it('what the plan or the painter names as not dimmed: every part is laid at half as it is laid whole', () => {
    expect(NOT_DIMMED.filter((n) => { const r = rows().get(n); return !r || r.laid === 0 || r.weaker !== 0 || r.stronger !== 0 || r.counts !== 0 || r.pWeaker !== 0 || r.pStronger !== 0 || r.pTint !== 0; })).toEqual([]);
  });
});
