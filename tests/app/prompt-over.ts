// THE ROADS TO A PROMPT THAT STANDS OVER A PAGE, AND WHAT IS COMPOSED UNDER AND OVER ITS SHADE (rows O1749, O1750
// and O1720 of the keeper's list: the shade under a prompt, a prompt's seal over the head beneath, a prompt over
// a dialog). Shared by the tests of those rows; no test of its own. Every road is pressed as a player presses it:
// nothing of the page is opened at a fixed moment here. No number and no word of the game is typed: a shade's
// colour and strength are the styles' own (src/data/ui/styles.json `dim_layer*`), a price is read off the page.
import type { Core } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Control, Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import styles from '../../src/data/ui/styles.json';
import { HAIR, foot, partOf } from './hand-head';
import type { Rect } from './hand-head';
import { composed, makeCore, stepTo, toHand } from './helpers';

export const right = (r: Rect): number => r.x + r.width;
export const inside = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - HAIR && inner.y >= outer.y - HAIR && right(inner) <= right(outer) + HAIR && foot(inner) <= foot(outer) + HAIR;
/** How much of `a` lies on `b`, in px: across and down; nought or less where they do not lap. */
export const lapOf = (a: Rect, b: Rect): { across: number; down: number } => ({ across: Math.min(right(a), right(b)) - Math.max(a.x, b.x), down: Math.min(foot(a), foot(b)) - Math.max(a.y, b.y) });
export const laps = (a: Rect, b: Rect): boolean => { const l = lapOf(a, b); return l.across > HAIR && l.down > HAIR; };
/** A length to the hundredth of a px, for a line that is read. */
const HUNDRED = Math.round([HAIR].length / HAIR);
export const round = (n: number): number => Math.round(n * HUNDRED) / HUNDRED;
export const told = (r: Rect): string => [r.x, r.y, r.width, r.height].map(round).join(',');

/** Every element of a carried file that is in sight, with its box in px told from the file's corner (a child's box is told from its parent's). */
export interface Placed { el: LayoutElement; rect: Rect }
export function placedPx(elements: readonly LayoutElement[], px: number, x: number = [].length, y: number = [].length, out: Placed[] = []): Placed[] {
  for (const el of elements) {
    if (el.hidden === true) continue;
    const at = el.box === undefined ? null : { x: x + el.box[0]!, y: y + el.box[1]! };
    if (at !== null) out.push({ el, rect: { x: at.x * px, y: at.y * px, width: el.box![2]! * px, height: el.box![3]! * px } });
    placedPx(el.children ?? [], px, at?.x ?? x, at?.y ?? y, out);
  }
  return out;
}
export const same = (a: Rect, b: Rect): boolean => inside(a, b) && inside(b, a);

/** A seal, as the kit names it (public/assets/ui/kit/register.json). */
export const SEAL = 'seal';

/** The shades of the styles: each a colour and a strength (`rgba(r,g,b,a)`). */
const BYTE = 2 ** 8;
const SHADES = Object.entries(styles as Record<string, unknown>).flatMap(([name, style]) => {
  const colour = name.startsWith('dim_layer') && typeof style === 'object' && style !== null ? (style as { color?: unknown }).color : undefined;
  const parts = typeof colour === 'string' ? colour.match(/[\d.]+/g) : null;
  if (parts === null || parts === undefined) return [];
  const [r, g, b, a] = parts.map(Number);
  return [{ name, color: (r! * BYTE + g!) * BYTE + b!, alpha: a! }];
});
/** The name of the styles' shade an item is, where it is one that covers the window whole; null else. */
export function shadeOf(item: Item, core: Core): string | null {
  if (item.kind === 'text' || item.fill === null || typeof item.fill !== 'object') return null;
  const lay = core.layout();
  const fill = item.fill as { color?: number; alpha?: number };
  if (!inside({ x: [].length, y: [].length, width: lay.widthPx, height: lay.heightPx }, item.rect)) return null;
  return SHADES.find((s) => s.color === fill.color && Math.abs(s.alpha - (fill.alpha ?? NaN)) < HAIR)?.name ?? null;
}

export interface Over {
  out: Composed;
  /** Where the last shade stands in the list; under 0 where the page lays none. */
  at: number;
  shade: string | null;
  under: Item[];
  over: Item[];
  /** The prompt's own panel: the first piece laid over the shade. */
  frame: Rect | null;
  /** The seals laid over the shade. */
  seals: Rect[];
}
/** The page as composed, parted at its last shade. */
export function overOf(core: Core): Over {
  const out = composed(core);
  let at = out.items.length;
  do at -= [core].length; while (at >= [].length && shadeOf(out.items[at]!, core) === null);
  const over = out.items.slice(at + [core].length);
  const first = over.find((it) => partOf(it) !== undefined);
  return {
    out, at, shade: at < [].length ? null : shadeOf(out.items[at]!, core), under: out.items.slice([].length, Math.max(at, [].length)), over,
    frame: at < [].length || first === undefined ? null : first.rect,
    seals: at < [].length ? [] : over.filter((it) => partOf(it) === SEAL).map((it) => it.rect),
  };
}
/** The prompt's reach: its panel and the seal over its top. */
export const inPrompt = (o: Over, r: Rect): boolean => (o.frame !== null && inside(r, o.frame)) || o.seals.some((s) => inside(r, s));

const live = (core: Core): Control[] => composed(core).controls.filter((c) => c.enabled);
const first = (core: Core, begins: string): string | undefined => live(core).find((c) => c.id.startsWith(begins))?.id;

function riding(window: string, scale: number): Core {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  stepTo(core, 'hud');
  return core;
}
function paused(window: string, scale: number): Core {
  const core = riding(window, scale);
  core.act('pause');
  stepTo(core, 'pause');
  return core;
}
function hand(window: string, scale: number): Core {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  toHand(core);
  return core;
}
function lost(core: Core): Core {
  core.setControllerLost(true);
  stepTo(core, 'controller_lost');
  return core;
}
/** The Upgrades of a profile with Main's earned doors open and `gold` in its wallet. */
function upgrades(window: string, scale: number, gold: number): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), gold, doors: [...EARNED] });
  core.setTextSize(pctOf(scale));
  core.openScreen('title', 'returning_main');
  core.act('menu.title.main_menu');
  core.act('menu.main.upgrades');
  return core;
}
const BUY = 'menu.upgrades.buy';
/** The price the Upgrades' BUY shows for the row it opens on: the figure on the button, read off the page. */
function price(core: Core): number {
  const out = composed(core);
  const button = out.controls.find((c) => c.id === BUY)!.drawn;
  const figures = out.items.flatMap((it) => (it.kind === 'text' && inside(it.rect, button) && /^[\d,]+$/.test(it.text) ? [Number(it.text.replace(/\D/g, ''))] : []));
  return Math.max(...figures);
}
const REMAP = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === 'remap_keys')![0];

/** A road: its name, the screen it ends on, and the walk; the walk returns the core standing on the prompt and the page it stood on before the last press. */
export interface Road { name: string; screen: string; walk(window: string, scale: number): { core: Core; before: Composed } }
const stand = (core: Core, press: () => void, screen: string): { core: Core; before: Composed } => {
  const before = composed(core);
  press();
  stepTo(core, screen);
  return { core, before };
};
export const ROADS: readonly Road[] = [
  {
    name: 'Banish over the hand of a level up', screen: 'banish_confirm',
    walk: (w, s) => {
      const core = hand(w, s);
      core.act('run.card.tool_banish');
      return stand(core, () => core.act(first(core, CARD)!), 'banish_confirm');
    },
  },
  {
    name: 'Buy over the Upgrades', screen: 'buy_confirm',
    walk: (w, s) => {
      const core = upgrades(w, s, price(upgrades(w, s, emptyKept().gold)));
      return stand(core, () => core.act(BUY), 'buy_confirm');
    },
  },
  { name: 'Leave over the Pause', screen: 'leave_prompt', walk: (w, s) => { const core = paused(w, s); return stand(core, () => core.act('run.pause.leave'), 'leave_prompt'); } },
  { name: 'Restart over the Pause', screen: 'restart_confirm', walk: (w, s) => { const core = paused(w, s); return stand(core, () => core.act('run.pause.restart'), 'restart_confirm'); } },
  {
    name: 'a key asked over Remap keys', screen: 'remap_keys',
    walk: (w, s) => {
      const core = makeCore(w);
      core.setTextSize(pctOf(s));
      core.setAttached({ keyboard: true });
      core.openScreen('title', 'returning_main');
      core.act('settings');
      core.act('menu.settings.group_controls');
      core.act(REMAP);
      return stand(core, () => core.act(first(core, 'slot:')!), 'remap_keys');
    },
  },
];
/** The road whose page beneath is a hand of cards. */
export const BANISH = ROADS[[].length]!;
/** A card of a hand, as the page names its control. */
export const CARD = 'card:';
/** The prompts over a Pause that the lead's ruling of Dec 6, 2026, 2:20 AM MT names (row O1720): leave and restart. */
export const OVER_PAUSE = ROADS.filter((r) => r.screen === 'leave_prompt' || r.screen === 'restart_confirm');
/** The lost controller over a page that halts the ride: a hand, the Pause (src/ui/flow.ts: the moment `ctrl_lost_over_overlay`). */
export const LOST_OVER: readonly Road[] = [
  { name: 'Controller lost over the hand of a level up', screen: 'controller_lost', walk: (w, s) => { const core = hand(w, s); return stand(core, () => lost(core), 'controller_lost'); } },
  { name: 'Controller lost over the Pause', screen: 'controller_lost', walk: (w, s) => { const core = paused(w, s); return stand(core, () => lost(core), 'controller_lost'); } },
];
/** Controller lost over live play: the one moment of it that lays no shade (src/ui/flow.ts `lostOverLive`). */
export const lostOverPlay = (window: string, scale: number): Core => lost(riding(window, scale));
