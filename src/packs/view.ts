// What the pack pages show, as the model holds it before any layout: the list's cards and a pack's page,
// each in the state of game-plan/PACKS.md section 6 that stands. The binder (src/packs/bind.ts) lays a view
// over the composed layouts; the tests read the views and the bound layouts both.
import type { PackNotice } from '../app/doorways/pack-pages';
import type { Pack } from './list';

/** What a card holds in its one place (PACKS.md section 4): the store's price string, `Owned` with the tick, a waiting mark while the price is not read, or nothing where the store was not reached. */
export type CardPlace = { kind: 'price'; price: string } | { kind: 'owned' } | { kind: 'waiting' } | { kind: 'none' };
export interface CardView { pack: Pack; place: CardPlace }

export const RESTORE_ANSWERS = ['menu.packs.restored', 'menu.packs.restore_none', 'menu.packs.restore_failed'] as const;
export type RestoreAnswerKey = (typeof RESTORE_ANSWERS)[number];

export interface ListView {
  page: 'list';
  cards: readonly CardView[];
  /** State 2: the store cannot be reached, or returned no product. */
  unreachable: boolean;
  /** The restore's answer in the foot's row; null while none stands. */
  restoreAnswer: RestoreAnswerKey | null;
  /** A restore runs: the button takes no second press. */
  restoring: boolean;
}

/** What stands in the action place of a pack's page (PACKS.md sections 5 and 6). */
export type Action =
  /** The gold button with the price string alone: states 6, 7 and 10, and the plain case. */
  | { kind: 'price'; price: string }
  /** State 1: a waiting mark in the price's place; it cannot be pressed. */
  | { kind: 'waiting' }
  /** State 2: `Cannot reach the store.` and `TRY AGAIN`. */
  | { kind: 'try_again' }
  /** State 3: the price is shown and the button is dimmed, under `Purchases are turned off on this device.` */
  | { kind: 'payments_off'; price: string }
  /** State 4: the button waits while the store's sheet lies over the game. */
  | { kind: 'pressed' }
  /** States 5, 9, 11 and 12: `Owned` with the tick. */
  | { kind: 'owned' }
  /** State 8: `Pending`; it cannot be pressed. */
  | { kind: 'pending' };

export interface PageView {
  page: 'pack';
  pack: Pack;
  action: Action;
  /** The one notice that stands on the page; null while none does. */
  notice: PackNotice | null;
  /** The thing in focus, by its place among what the pack gives. */
  selected: number;
}
export type View = ListView | PageView;

/** The pages' controls, by id. */
export const CONTROL = {
  back: 'packs.back',
  restore: 'packs.restore',
  tryAgain: 'packs.try_again',
  buy: 'packs.buy',
  frame: 'packs.frame',
  card: (pack: string): string => `packs.card.${pack}`,
  thing: (thing: string): string => `packs.thing.${thing}`,
} as const;
