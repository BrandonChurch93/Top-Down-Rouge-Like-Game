// Working pictures, not a judgment of the look. Follow an ordinary deal into the
// prompt, where the hand must still show its own icons under the second layer.
import { statSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { bind, MUTATION_TAG, ribbonTags } from '../../src/ui/binders/level_up';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import { widths } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';
import { composed, makeCore, toHand } from '../app/helpers';
import { everyFile, familyOf, fileOf, inWindow, showing, WINDOWS } from './binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from './fit/patience';

beforeAll(() => widths(), READS_FILES_MS);

// A register name alone is not paint. Require an actual positive-size draw
// resolving to a nonempty shipped picture, not the composer's stand-in.
function pictures(page: Composed) {
  return page.items.flatMap(item => {
    if (item.alpha <= 0) return [];
    const piece = item.kind === 'text' ? item.icon && item.icon.alpha > 0 && item.icon.piece : item.piece;
    if (!piece) return [];
    const drawn = lay(COMMITTED, piece, item.rect);
    if (drawn.kind === 'stand_in') return [];
    return [{ name: piece.part, drawn }];
  });
}

function onPage(page: Composed, name: string) {
  const found = pictures(page).filter(p => p.name === name);
  expect(found.length, name).toBeGreaterThan(0);
  for (const { drawn } of found) {
    expect(statSync(new URL('../../public/' + drawn.address, import.meta.url)).size).toBeGreaterThan(0);
  }
  return found;
}

for (const window of WINDOWS) {
  it(window + ': first hand and Banish use the shipped frames and the Mutation mark matches its backing', () => {
    const core = makeCore(window);
    toHand(core);
    const family = core.layout().family;
    const light = family === 'computer' || family === 'ipad';
    const expected = light ? 'icon.horseshoe.ink' : 'icon.horseshoe';
    const source = fileOf('level_up', 'hand_standard', family);
    const marks = (file: typeof source) => [...showing(file.elements)].filter(e => e.text_key === MUTATION_TAG);
    const ahead = marks(ribbonTags(source));
    expect(ahead.length).toBeGreaterThan(0);
    expect(marks(source).every(e => e.icon === 'icon.horseshoe')).toBe(true);
    const hand = core.state()!.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('no dealt cards');
    const pick = hand.cards.findIndex(c => c.isNew && c.item !== null);
    expect(pick).toBeGreaterThanOrEqual(0);
    for (const screen of ['level_up', 'banish_confirm']) {
      if (screen === 'banish_confirm') {
        core.act('run.card.tool_banish');
        core.act('card:' + pick);
        core.step();
        expect(hand.banishAsk).toBe(pick);
      }
      expect(core.screen().id).toBe(screen);
      const page = composed(core);
      onPage(page, 'card.frame.default');
      if (screen === 'banish_confirm') {
        onPage(page, 'panel.frame');
        onPage(page, 'divider.star');
      }
      if (light) onPage(page, 'ribbon.card');
      const icons = page.items.flatMap(item => item.kind === 'text' && item.alpha > 0 &&
        item.text === words(MUTATION_TAG) && item.icon && item.icon.alpha > 0 ? [item.icon.piece.part] : []);
      expect(icons.length, screen).toBeGreaterThan(0);
      expect.soft(new Set(icons), screen).toEqual(new Set([expected]));
      for (const name of icons) {
        const [{ drawn }] = onPage(page, name);
        expect(drawn.kind).toBe('whole');
        if (drawn.kind === 'whole') expect.soft(drawn.ink).toBe(light ? COMMITTED.parts['icon.horseshoe.ink'].ink_colour : undefined);
      }
    }
    expect(new Set(ahead.map(e => e.icon)), 'prepared ahead').toEqual(new Set([expected]));
  }, RIDES_LOOP_MS);
}

it('the two treatments share one horseshoe cut; the panel, counter and bevel use the redraws', () => {
  const kit = COMMITTED.parts;
  const plain = kit['icon.horseshoe'];
  expect(kit['icon.horseshoe.ink']).toMatchObject({ file: plain.file, size: plain.size, ink: true });
  expect(kit['icon.horseshoe.ink'].ink_colour).toMatch(/^#[0-9a-f]{6}$/i);
  expect(kit['panel.frame']).toMatchObject({ kind: 'frame', file: 'kit/panel.frame.png',
    from: expect.stringContaining('UI17-1') });
  expect(kit['card.frame.default']).toMatchObject({ from: expect.stringContaining('/redraw/card.frame.default.frame.png') });
  expect(kit['pill.dark']).toMatchObject({ from: expect.stringContaining('/redraw/pill.dark.pill.png') });
  for (const window of WINDOWS) {
    // The sideways rail has no strip panel; its confirmation frame is checked above.
    if (familyOf(window) === 'sideways_phone') continue;
    const page = inWindow(bind, 'level_up', 'hand_standard', window)!;
    for (const { drawn } of onPage(page, 'panel.frame')) expect(drawn.kind).toBe('slices');
  }
}, READS_FILES_MS);

it('mount foot uses the ink horseshoe, not the untrimmed stage picture, in the carried hand and prompt', () => {
  for (const screen of ['level_up', 'banish_confirm']) {
    const seen = new Set<string>();
    for (const { file, family } of everyFile(screen)) {
      for (const e of showing(file.elements)) {
        expect(e.picture ?? '').not.toContain('mutation_steel_war_barding');
        if (e.text_key !== 'run.card.mutation_line') continue;
        expect(e.icon).toBe('icon.horseshoe.ink');
        seen.add(family);
      }
    }
    expect(seen.size).toBe(WINDOWS.length);
  }
}, READS_FILES_MS);

it('the spent controls take their light kit icons, and a queued hand keeps the painted counter', () => {
  const core = makeCore();
  toHand(core);
  const state = structuredClone(core.state()!);
  const tools = ['reroll', 'hold', 'banish'] as const;
  for (const tool of tools) state.charges[tool] = 0;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('no dealt cards');
  state.xp.handQueue.push({ level: hand.level + 1, cost: hand.cost });
  for (const window of WINDOWS) {
    const page = inWindow(bind, 'level_up', 'hand_standard', window, state)!;
    const counter = page.items.find(item => item.kind === 'text' && item.alpha > 0 &&
      item.text === words('run.card.queue', { from: 1, to: 1 + state.xp.handQueue.length }))!.rect;
    const x = counter.x + counter.width / 2, y = counter.y + counter.height / 2;
    expect(onPage(page, 'pill.dark').some(({ drawn: d }) => d.kind === 'slices' &&
      d.x <= x && x <= d.x + d.width * d.scale && d.y <= y && y <= d.y + d.height * d.scale), window).toBe(true);
    // 057 §4 excludes the old sideways rail from roundTools. Its all-dim
    // carried form uses the original light cuts, not the new round-tool cuts.
    const rail = familyOf(window) === 'sideways_phone';
    const dimmed = rail ? inWindow(bind, 'level_up', 'hand_fallback_only', window)! : page;
    for (const tool of tools) {
      const icon = (rail ? 'icon.' : 'icon.tool.') + tool + '.light';
      onPage(dimmed, icon);
      expect(COMMITTED.parts[icon].ink).toBe(true);
    }
  }
}, RIDES_LOOP_MS);
