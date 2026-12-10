// THE BANNER OF THE BOSS WARNING STANDS INSIDE THE SLOT OF THE BAR THAT REPLACES IT (the keeper's row O893; the
// lead's ruling sa38 (2) of Dec 10, 2026: "the banner composed inside the slot of the bar ... A failing test
// first, at text sizes 100, 125 and 150").
// THE PLAN: game-plan/SCREENS-run.md l.959 (the computer: "danger-red banner centered below the parked clock ...
// occupying the same slot the boss bar will replace at `3.0 s`"), l.960 (the iPad: "same centered banner below the
// parked clock"), l.962 (the sideways phone: "compact centered banner below the parked clock"); l.955 ("Never
// covers the knight, any danger mark, the top-left health/slots, or the Pause button"). On the upright phone the
// banner stands under the slots across the design box and "not in the boss-bar zone" (l.961): it is no part of
// this file.
// WHY: the rules are told ONE number of the top strip per window per kind of bar (src/ui/hud-top.ts `hudTopShare`:
// the foot of the block of the kind's bar), and the field under that foot is the field's own: a danger mark may
// stand there. A banner that ends lower than the foot of the bar that replaces it lies over that field for the
// warning's three seconds. The kind's number counting the banner was refused (it moves the start of every stored
// ride): the banner goes into the slot.
// WHAT IS JUDGED, on the composer's own items, for every fight's name of every land in every carried file of the
// warning of the three families, at the three Text sizes: the plate under the name as drawn, the name's lines and
// the kind word's lines end at or above the foot of the block of the bar of that fight's kind (`barKindOf`), in
// the same window; and the banner keeps its form: the name and the kind word stand inside the plate, the kind word
// under the name, and no word is drawn under the shape's least text size (src/data/ui/rules.json `text_min`).
// No word and no number of the game is typed: the names are the data's, the foot is read from the carried bars.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import { buildData } from '../../src/sim/contract/index';
import { byKey } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_warning';
import { freshRunUi } from '../../src/ui/flow';
import { BAR_KINDS, barKindOf, bossBarFile, stripBottomPx, type BarKind } from '../../src/ui/hud-top';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize, type Family, type Rect, type WindowLayout } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { runState, warn } from './binders/boss_helpers';
import { layoutsOf } from './fit/walk';
import { WHOLE_PX, blockOf, bottom, composed, everyName, holds, linesOf, ready, type Word } from './warning-walk';

/** The time the walk may take, in ms: every name is composed in every carried file of the warning. A test's patience, not a number of the game. */
const WALK_MS = 480_000;
const SCREEN = 'boss_warning';
/** The text key of the banner's name (the binder's own, src/ui/binders/boss_warning.ts). */
const NAME_KEY = 'run.boss.name_banner';
/** The families whose banner the plan lays in the bar's slot (game-plan/SCREENS-run.md l.959, l.960, l.962); the upright phone's stands under the slots (l.961). */
const IN_SLOT: readonly Family[] = ['computer', 'ipad', 'sideways_phone'];
const PER_CENT = 100; // a unit

/** The window a family's carried files are composed in (tests/ui/warning-walk.ts `composed`). */
function windowOfFamily(family: Family): WindowLayout {
  const ref = referenceSize(family);
  return layoutWindow({ name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) });
}

interface Row {
  file: string; family: Family; pct: number; name: string; kind: BarKind;
  /** The foot of the block of the bar that replaces the banner, and the banner's own foot as drawn, px. */
  slot: number; foot: number;
  plate: Rect; nameBox: Rect; kindBox: Rect; nameSize: number; kindSize: number; floor: number;
}

describe('the banner of the boss warning stands inside the slot of the bar that replaces it', () => {
  const rows: Row[] = [];

  beforeAll(async () => {
    await ready();
    const data = buildData();
    const every = everyName();
    const state = runState();
    for (const held of layoutsOf(SCREEN)) {
      const family = held.file.shape as Family;
      if (!IN_SLOT.includes(family)) continue;
      const lay = windowOfFamily(family);
      const pct = Math.round(held.file.text_scale * PER_CENT);
      const floor = (rules.shapes as unknown as Record<Family, { text_min: number }>)[family].text_min;
      for (const one of every.names) {
        state.meta.start.level = one.level;
        warn(state, one.fight);
        const kind = barKindOf(data.level(one.level).fights[one.fight]!);
        const file = structuredClone(held.file) as LayoutFile;
        bind(file.elements, { screen: SCREEN, state, ui: freshRunUi(), file });
        const nameEl = byKey(file.elements, NAME_KEY)[0]!;
        const kindEl = byKey(file.elements, one.kind)[0]!;
        const items = composed(file);
        const at = items.findIndex((item) => item.kind === 'text' && item.text === one.name);
        const name = items[at] as Word;
        const word = items.find((item): item is Word => item.kind === 'text' && item.text === words(one.kind))!;
        let plate: Rect | null = null;
        for (let i = at - 1; i >= 0 && plate === null; i -= 1) {
          const item = items[i]!;
          if (item.kind !== 'text' && item.piece !== undefined && holds(item.rect, name.rect)) plate = item.rect;
        }
        if (plate === null || name.unit === undefined) throw new Error(`${held.name}: no plate under ${one.name}`);
        const nameBox = blockOf(name, nameEl, linesOf(name, nameEl, file));
        const kindBox = blockOf(word, kindEl, linesOf(word, kindEl, file));
        rows.push({
          file: held.name, family, pct, name: one.name, kind,
          slot: stripBottomPx(bossBarFile(lay, pct, kind), lay, ['row', 'boss']),
          foot: Math.max(bottom(plate), bottom(nameBox.rect), bottom(kindBox.rect)),
          plate, nameBox: nameBox.rect, kindBox: kindBox.rect,
          nameSize: name.sizePx * nameBox.fit / name.unit, kindSize: word.sizePx * kindBox.fit / name.unit, floor,
        });
      }
    }
  }, WALK_MS);

  it('every name of every land is walked in every carried file of the three families at the three Text sizes, and every kind of bar is met', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(new Set(rows.map((r) => r.family)).size).toBe(IN_SLOT.length);
    expect(new Set(rows.map((r) => r.pct)).size).toBeGreaterThan(1);
    expect([...new Set(rows.map((r) => r.kind))].sort()).toEqual([...BAR_KINDS].sort());
  });

  it('THE BANNER ENDS AT OR ABOVE THE FOOT OF THE BAR THAT REPLACES IT: the plate, the name and the kind word', () => {
    const over = rows.filter((r) => r.foot > r.slot + WHOLE_PX);
    const worst = new Map<string, Row>();
    for (const r of over) { const key = `${r.family} ${r.pct} ${r.kind}`; if ((worst.get(key)?.foot ?? -Infinity) - (worst.get(key)?.slot ?? 0) < r.foot - r.slot) worst.set(key, r); }
    console.log(`THE WARNING'S BANNER AND THE BAR'S SLOT, MEASURED: ${rows.length} names in files, ${over.length} end under the foot of their bar\n${[...worst.entries()].map(([key, r]) => `${key}: ${r.name} in ${r.file}: the banner's foot ${r.foot.toFixed(1)} px, the bar's ${r.slot.toFixed(1)} px, ${(r.foot - r.slot).toFixed(1)} px over`).join('\n')}`);
    expect(over.map((r) => `${r.file}: ${r.name} (${r.kind}): ${(r.foot - r.slot).toFixed(1)} px under the bar's foot`)).toEqual([]);
  });

  it('THE BANNER KEEPS ITS FORM: the name and the kind word stand inside the plate, the kind word under the name, and no word is drawn under the shape\'s least text size', () => {
    const out: string[] = [];
    for (const r of rows) {
      const inside = (box: Rect): boolean => box.x >= r.plate.x - WHOLE_PX && box.x + box.width <= r.plate.x + r.plate.width + WHOLE_PX && box.y >= r.plate.y - WHOLE_PX && bottom(box) <= bottom(r.plate) + WHOLE_PX;
      if (!inside(r.nameBox)) out.push(`${r.file}: ${r.name}: the name leaves the plate`);
      if (!inside(r.kindBox)) out.push(`${r.file}: ${r.name}: the kind word leaves the plate`);
      if (r.kindBox.y < bottom(r.nameBox) - WHOLE_PX) out.push(`${r.file}: ${r.name}: the kind word stands on the name by ${(bottom(r.nameBox) - r.kindBox.y).toFixed(1)} px`);
      if (r.nameSize < r.floor) out.push(`${r.file}: ${r.name}: the name is drawn at ${r.nameSize.toFixed(1)}, under ${r.floor}`);
      if (r.kindSize < r.floor) out.push(`${r.file}: ${r.name}: the kind word is drawn at ${r.kindSize.toFixed(1)}, under ${r.floor}`);
    }
    expect(out).toEqual([]);
  });
});
