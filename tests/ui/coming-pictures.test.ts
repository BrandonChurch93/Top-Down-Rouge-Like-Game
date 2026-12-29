// The single pictures the interface shows or is about to show, as the rules' state names them
// (src/ui/coming-pictures.ts; the lead's order of Dec 7, 2026, 4:28 AM MT: item pictures go to the card at the
// hand that shows them, and "a picture is let go when the hand closes, unless the knight holds the thing it
// shows"). The items are the data's own, read by name; none is typed here. The limit of every test is the least
// of a test that reads a carried file (tests/ui/fit/limit-files.ts).
import './fit/limit-files';
import { describe, expect, it, vi } from 'vitest';
import { readRegister } from '../../src/ui/kit-register';
import { fusions, relics, weapons } from '../../src/data/index';
import type { ChestOverlay, HandCard, HandOverlay, Slot, State } from '../../src/sim/contract/index';
import { changeOf } from '../../src/ui/binders/evolve_fuse_choice';
import { partnerItems } from '../../src/ui/card-lines';
import { comingPictures } from '../../src/ui/coming-pictures';
import { itemAddress, shownItem, supplyOf, SUPPLY_KINDS } from '../../src/ui/item-art';

const WEAPONS = Object.keys(weapons);
const RELICS = Object.keys(relics.items);
const EVOLVED = 'evolved' satisfies Slot['form'];
const slot = (item: string, form: Slot['form'] = 'base'): Slot => ({ item, rank: 1, form, since: 0, own: {} });
const card = (kind: HandCard['kind'], item: string | null): HandCard => ({ kind, item, rank: item === null ? 0 : 1, isNew: true, held: false, guaranteed: false });
const hand = (cards: HandCard[]): HandOverlay => ({ kind: 'hand', handNo: 1, level: 1, cost: 0, cards, inputFrom: 0, banishAsk: null, op: 0 });
const chest = (items: (string | null)[], choices: string[] = []): ChestOverlay => ({ kind: 'chest', chestId: 1, stage: 'summary', count: items.length, choices, places: items.map((item) => ({ kind: 'rank', item, rank: 1, gold: 0 })), redraws: 0, inputFrom: 0 });
const state = (overlay: State['run']['overlay'], held: { weapons?: Slot[]; relics?: Slot[] } = {}): Pick<State, 'run' | 'build'> =>
  ({ run: { overlay }, build: { weapons: held.weapons ?? [], relics: held.relics ?? [] } }) as unknown as Pick<State, 'run' | 'build'>;
/** A weapon with a relic that evolves it, and a relic that evolves a weapon: the first of each the data holds. */
const PAIRED = WEAPONS.find((id) => partnerItems('weapon', id).length > 0)!;
const PAIRING = RELICS.find((id) => partnerItems('relic', id).length > 0)!;

describe('the single pictures a ride\'s interface shows or is about to show (comingPictures)', () => {
  it('the data holds what the clauses below stand on', () => {
    expect(PAIRED).toBeDefined();
    expect(PAIRING).toBeDefined();
    expect(Object.keys(fusions).length).toBeGreaterThan(0);
  });

  it('recovers Comet Flail during reveal and keeps its picture through summary and the HUD', async () => {
    if (typeof navigator === 'undefined') vi.stubGlobal('navigator', { userAgent: '' });
    try {
      const { kitOf } = await import('../../src/ui/paint');
      const { Texture, TextureSource } = await import('pixi.js');
      const id = 'comet_flail';
      const file = itemAddress(id);
      const art = new Texture({ source: new TextureSource({ width: 8, height: 8 }) });
      let online = false, attempts = 0;
      const kit = kitOf(readRegister({ version: 1, fonts: {}, parts: {} }).register, {
        load: async () => { attempts++; if (!online) throw new Error('offline'); return art; },
        unload: async () => {},
      });
      await kit.hold!('run', [file]);
      const before = kit.stamp();
      const reveal = comingPictures(state({ ...chest([null], [id]), stage: 'reveal' }));
      const clock = vi.spyOn(performance, 'now').mockReturnValue(100);
      kit.shows!(reveal);
      await kit.asked!();
      const offline = attempts;
      kit.shows!(reveal);
      expect(attempts).toBe(offline);
      online = true;
      clock.mockReturnValue(5100);
      kit.shows!(reveal);
      await kit.asked!();
      expect(kit.texture(file)).toBe(art);
      expect(kit.stamp()).toBeGreaterThan(before);
      expect(kit.faults()).not.toContain(file);
      const summary = chest([id]);
      summary.places[0]!.kind = 'fuse';
      for (const view of [state(summary), state(null, { weapons: [slot(id, 'fusion')] })]) {
        const pictures = comingPictures(view);
        expect(pictures).toContain(file);
        kit.shows!(pictures);
        expect(kit.texture(file)).toBe(art);
      }
      expect(attempts).toBe(offline + 1);
    } finally { vi.restoreAllMocks(); vi.unstubAllGlobals(); }
  });

  it('no hand and no chest open, nothing held: none', () => {
    expect(comingPictures(state(null))).toEqual([]);
  });

  it('what the knight holds: every slot of the build, weapons then relics, by the form it is shown by', () => {
    const held = { weapons: [slot(WEAPONS[0]!), slot(PAIRED, EVOLVED)], relics: [slot(RELICS[0]!)] };
    expect(comingPictures(state(null, held))).toEqual([...new Set([WEAPONS[0]!, shownItem({ item: PAIRED, form: EVOLVED }), RELICS[0]!].map(itemAddress))]);
  });

  it('every weapon evolved is told by its evolved form\'s picture, as the HUD\'s slot shows it', () => {
    for (const id of WEAPONS) expect(comingPictures(state(null, { weapons: [slot(id, EVOLVED)] })), id).toEqual([itemAddress(shownItem({ item: id, form: EVOLVED }))]);
  });

  it('an open hand: each card\'s item and then its partners, card by card in the visible order', () => {
    const cards = [card('weapon', PAIRED), card('relic', PAIRING)];
    const told = [PAIRED, ...partnerItems('weapon', PAIRED), PAIRING, ...partnerItems('relic', PAIRING)];
    expect(comingPictures(state(hand(cards)))).toEqual([...new Set(told.map(itemAddress))]);
  });

  it('every weapon and every relic of the data dealt as a card is told with all its partners', () => {
    for (const [kind, ids] of [['weapon', WEAPONS], ['relic', RELICS]] as const) {
      for (const id of ids) {
        const told = comingPictures(state(hand([card(kind, id)])));
        for (const each of [id, ...partnerItems(kind, id)]) expect(told, `${id}: ${each}`).toContain(itemAddress(each));
      }
    }
  });

  it('a card that is no item\'s is told by its own picture', () => {
    for (const kind of SUPPLY_KINDS) expect(comingPictures(state(hand([card(kind, null)])))).toEqual([itemAddress(supplyOf(kind))]);
  });

  it('the hand\'s pictures come before the knight\'s: they are what is to be sent', () => {
    const told = comingPictures(state(hand([card('relic', PAIRING)]), { weapons: [slot(WEAPONS[0]!)] }));
    expect(told.indexOf(itemAddress(PAIRING))).toBeLessThan(told.indexOf(itemAddress(WEAPONS[0]!)));
  });

  it('a picture named twice is told once: a card of a thing the knight holds', () => {
    const told = comingPictures(state(hand([card('weapon', WEAPONS[0]!), card('weapon', WEAPONS[0]!)]), { weapons: [slot(WEAPONS[0]!)] }));
    expect(told.filter((address) => address === itemAddress(WEAPONS[0]!)).length).toBe(1);
  });

  it('an open chest: each place\'s item, the form it would become, and what each is made from', () => {
    const evolved = shownItem({ item: PAIRED, form: EVOLVED });
    const told = comingPictures(state(chest([PAIRED, null])));
    for (const each of [PAIRED, evolved, ...(changeOf(evolved)?.from ?? [])]) expect(told, each).toContain(itemAddress(each));
  });

  it('a chest\'s choice of a fusion is told with its parents, every fusion of the data', () => {
    for (const id of Object.keys(fusions)) {
      const told = comingPictures(state(chest([], [id])));
      for (const each of [id, ...fusions[id]!.parents]) expect(told, `${id}: ${each}`).toContain(itemAddress(each));
    }
  });

  it('a place of a chest that names no item (gold) tells none', () => {
    expect(comingPictures(state(chest([null])))).toEqual([]);
  });
});
