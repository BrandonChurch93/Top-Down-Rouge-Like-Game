// THE BUY PROMPT OVER THE LOADOUT WITH A WALLET SHORT OF THE PRICE, as the binder lays it (the keeper's row O2968;
// the lead's working pick of Dec 10, 2026, 10:39 PM MT: "on the Loadout the Buy prompt for a starter the wallet
// does not cover opens with BUY dead and the Stores line of the gold that is short, the focus on CANCEL").
// game-plan/GAME-PLAN-exact-rules.md l.199 (I8): "Use the same weapon purchase confirmation and wallet check
// whether the entry is in Store or Loadout". Floor reader 3's tests/app/loadout-buy-short.test.ts holds the road;
// here, with no road, every carried file of the prompt over the Loadout, in every family and at every Text size,
// bound by the page's binder and composed:
//   1. SHORT: BUY is shown, takes no press and wears a plate painted dead; the Store's line tells the gold that
//      is short (the price less the wallet); the prompt's own line of the purchase is not told.
//   2. THE LINE STANDS IN THE ROOM OF THE LINE IT TAKES THE PLACE OF: no smaller, on no more lines, in the same
//      box as the prompt's own line stands with a wallet that pays.
//   3. A WALLET THAT PAYS, to the coin: BUY takes a press, the prompt's own line is told, no line of gold short.
//   4. ONE CHECK: `shortOf` says short exactly where `press` takes no BUY.
// No number of the game is typed: the price is the catalogue's by the prompt's own view; text keys are typed.
import { describe, expect, it, vi } from 'vitest';
import { count } from '../../../src/ui/bind';
import { CONFIRM, bind, newSaveView, overOn, press, priceOf, screens, shortOf, show, split, viewOf as buyOf } from '../../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../../src/ui/binders/buy_confirm';
import { STARTERS, press as pressLoadout, show as showLoadout, tileControl, viewOf as loadoutOf } from '../../../src/ui/binders/loadout';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { PAINTED_DEAD } from '../../../src/ui/compose';
import { words } from '../../../src/ui/words';
import { boundOf, carried, composedOf, G2_READS_FILES_MS, laps, look } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const OVER = 'loadout';
/** The prompt's own line of the purchase, and the Store's line of the gold that is short. */
const FINAL = 'menu.upgrades.buy_final';
const SHORT = 'menu.store.short';
const NONE = [].length;
const ONE = [null].length;
const SHOWN = 12;
/** Every carried file of the prompt over the Loadout. */
const FILES = carried(SCREEN).filter((of) => overOn(of.file.elements) === OVER);
/** The view of a file with a wallet: the new save's, the wallet set. */
const viewOf = (gold: number): BuyView => ({ ...newSaveView(OVER), gold } as BuyView);
const PRICE = priceOf(viewOf(NONE));
interface Read { enabled: boolean | null; dead: boolean; texts: string[]; line: { sizePx: number; lines: number; rect: unknown } | null }
/** A file bound with a wallet and composed: BUY, the plates under it, the words told, and the line of `key`. */
function read(of: Carried, gold: number, key: string, vars?: Record<string, string>): Read {
  const page = composedOf(of.file, boundOf(bind, SCREEN, of, viewOf(gold)));
  const buy = page.controls.find((c) => c.id === CONFIRM);
  const plates = buy === undefined ? [] : page.items.flatMap((item) => (item.kind === 'rect' && item.piece !== undefined && laps(item.rect, buy.drawn) ? [item.piece.part] : []));
  const texts = page.items.flatMap((item) => (item.kind === 'text' ? [item] : []));
  const line = texts.find((t) => t.text === words(key, vars)) ?? null;
  return { enabled: buy?.enabled ?? null, dead: plates.some((part) => PAINTED_DEAD.includes(part)), texts: texts.map((t) => t.text), line: line === null ? null : { sizePx: line.sizePx, lines: line.lines, rect: line.rect } };
}

describe('the Buy prompt over the Loadout with a wallet short of the price (row O2968)', () => {
  it('there are files of the prompt over the Loadout, and the thing of a new save\'s view has a price', () => {
    expect(FILES.length).toBeGreaterThan(NONE);
    expect(PRICE).not.toBeNull();
    expect(PRICE!).toBeGreaterThan(ONE);
  });

  it('SHORT: with a wallet of nothing and with a wallet one coin short, BUY is shown, takes no press and wears a plate painted dead; the Store\'s line tells the gold short; the prompt\'s own line of the purchase is not told', () => {
    const faults: string[] = [];
    for (const of of FILES) for (const gold of [NONE, PRICE! - ONE]) {
      const got = read(of, gold, SHORT, { amount: count(PRICE! - gold) });
      if (got.enabled !== false) faults.push(`${of.name}, a wallet of ${gold}: BUY ${got.enabled === null ? 'is not shown' : 'takes a press'}`);
      if (!got.dead) faults.push(`${of.name}, a wallet of ${gold}: BUY wears no plate painted dead`);
      if (got.line === null) faults.push(`${of.name}, a wallet of ${gold}: the line of the gold short is not told`);
      if (got.texts.includes(words(FINAL))) faults.push(`${of.name}, a wallet of ${gold}: the prompt's line of the purchase is told too`);
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
  });

  it('THE LINE STANDS IN THE ROOM OF THE LINE IT TAKES THE PLACE OF: as large, on no more lines, in the same box as the prompt\'s own line with a wallet that pays', () => {
    const faults: string[] = [];
    for (const of of FILES) {
      const [short, pays] = [read(of, NONE, SHORT, { amount: count(PRICE!) }).line, read(of, PRICE!, FINAL).line];
      if (short === null || pays === null) { faults.push(`${of.name}: a line is not told`); continue; }
      if (short.sizePx !== pays.sizePx || short.lines > pays.lines || JSON.stringify(short.rect) !== JSON.stringify(pays.rect)) faults.push(`${of.name}: ${JSON.stringify(short)} for ${JSON.stringify(pays)}`);
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
  });

  it('A WALLET THAT PAYS, to the coin and over: BUY takes a press, the prompt\'s own line is told, no line of gold short', () => {
    const faults: string[] = [];
    const [head, tail] = words(SHORT, { amount: '\u0000' }).split('\u0000') as [string, string];
    for (const of of FILES) for (const gold of [PRICE!, PRICE! + ONE]) {
      const got = read(of, gold, FINAL);
      if (got.enabled !== true) faults.push(`${of.name}, a wallet of ${gold}: BUY takes no press`);
      if (got.dead) faults.push(`${of.name}, a wallet of ${gold}: BUY wears a plate painted dead`);
      if (got.line === null) faults.push(`${of.name}, a wallet of ${gold}: the prompt's line of the purchase is not told`);
      if (got.texts.some((t) => t.startsWith(head) && t.endsWith(tail))) faults.push(`${of.name}, a wallet of ${gold}: a line of gold short is told`);
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
  });

  it('ONE CHECK: `shortOf` says short exactly where `press` takes no BUY, and tells the price less the wallet', () => {
    for (const gold of [NONE, PRICE! - ONE, PRICE!, PRICE! + ONE]) {
      const view = viewOf(gold);
      expect(shortOf(view) !== null, `a wallet of ${gold}`).toBe(press(view, CONFIRM) === null);
      expect(shortOf(view), `a wallet of ${gold}`).toBe(gold < PRICE! ? PRICE! - gold : null);
    }
    expect(shortOf({ ...viewOf(NONE), gold: null } as BuyView), 'no wallet told').toBeNull();
  });
});

// THE LOADOUT UNDER THE PROMPT IS THE LOADOUT AS IT STOOD (the keeper's row O2969; floor reader 3's
// tests/app/loadout-under-buy.test.ts holds the road): the Loadout's press hands its own view, the prompt lays
// what is under its dim by the Loadout's own `show`, and the view is made again of the account.
describe('the Loadout under the Buy prompt is the Loadout as it stood (row O2969)', () => {
  /** An account with every starter but the last bought, and the Loadout's view of it. */
  const account = { ...emptyKept(), unlocks: { ...emptyKept().unlocks, weapons: STARTERS.slice(NONE, -ONE) } };
  const loadout = loadoutOf(account);
  const forSale = STARTERS.find((id) => !loadout.starters.includes(id))!;

  it('the press of a starter not owned opens the prompt with the Loadout\'s own view, its focus let go', () => {
    expect(forSale).toBeDefined();
    expect(loadout.starters.length).toBeGreaterThan(ONE);
    const step = pressLoadout({ ...loadout, focus: loadout.mounts[NONE]! }, tileControl('starter', forSale));
    expect(step?.kind).toBe('open');
    const handed = (step as { with?: BuyView }).with as Extract<BuyView, { over: 'loadout' }>;
    expect(handed.thing).toBe(forSale);
    expect(handed.loadout).toEqual({ ...loadout, focus: null });
  });

  it('under the dim of every carried file the prompt lays what the Loadout\'s own `show` lays there', () => {
    const view = { over: OVER, gold: loadout.gold, mount: loadout.mount, starter: loadout.starter, thing: forSale, loadout } as BuyView;
    for (const of of FILES) {
      const [got, want] = [structuredClone(of.file.elements), structuredClone(of.file.elements)];
      show(got, view);
      showLoadout(split(want).under, loadout);
      expect(look(split(got).under), of.name).toEqual(look(split(want).under));
    }
  });

  it('the view made again of the account holds the Loadout made again of it: the thing bought stands owned under the prompt', () => {
    const was = { over: OVER, gold: loadout.gold, mount: loadout.mount, starter: loadout.starter, thing: forSale, loadout } as BuyView;
    const bought = { ...account, unlocks: { ...account.unlocks, weapons: [...account.unlocks.weapons, forSale] } };
    const now = buyOf(bought, was) as Extract<BuyView, { over: 'loadout' }>;
    expect(now.loadout).toEqual(loadoutOf(bought, loadout));
    expect(now.loadout!.starters).toContain(forSale);
    expect([now.mount, now.starter]).toEqual([now.loadout!.mount, now.loadout!.starter]);
    // A view with no Loadout handed (a file shown by no road) keeps none.
    expect((buyOf(bought, newSaveView(OVER)) as Extract<BuyView, { over: 'loadout' }>).loadout).toBeUndefined();
  });
});
