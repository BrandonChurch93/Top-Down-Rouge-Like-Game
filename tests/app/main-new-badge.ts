// MAIN'S NEW BADGE AND THE STORE BEHIND IT, for the tests of row O2418 (tests/app/main-new-badge-place
// .test.ts, and the red test of what the badge is owed to tell, which stands in the commit 690020eb): a
// returning profile's Main through the page's own core, on an account kept in memory, and what Main and the
// Store then draw of the badge's word.
// The road to Main is the one tests/app/view-victory.test.ts takes: the Title shown as a returning profile's,
// and its MAIN MENU pressed. No number of the game is typed here.
import type { Core } from '../../src/app/core';
import type { Item } from '../../src/ui/compose';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { EARNED, STORE } from '../../src/ui/binders/main_menu';
import type { Pending } from '../../src/ui/binders/main_menu';
import { ITEMS } from '../../src/ui/binders/store';
import { words } from '../../src/ui/words';
import { composed, makeCore } from './helpers';

/** Each test of the row composes carried files through the core: its own limit, in ms. */
export const READS_CARRIED_MS = 60_000;
export const [MAIN, STORE_SCREEN] = ['main_menu', 'store'] as const;
export { STORE };
/** The badge's word (the data's `menu.main.new`; the Store's tags say the same key). */
export const NEW = (): string => words('menu.main.new');
/** A found weapon of the Store's own list: the thing the rules make NEW at its reveal (src/app/core.ts `revealLoan`). */
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;
/** A presentation owed (exact-rules F6), as tests/app/view-victory.test.ts makes one. */
const OWED: Pending = { run_id: EARNED[[].length]!, mount: '', land: '', ending: false };
/** The accounts: a found weapon revealed and not yet seen; a presentation owed; both; neither. */
export const ACCOUNTS: Readonly<Record<'fresh' | 'owed' | 'both' | 'neither', Kept>> = {
  fresh: { ...emptyKept(), revealed: [FOUND.id], fresh: [FOUND.id] },
  owed: { ...emptyKept(), pending: [OWED] },
  both: { ...emptyKept(), pending: [OWED], revealed: [FOUND.id], fresh: [FOUND.id] },
  neither: emptyKept(),
};
/** Main of a returning profile on an account, in a window at a Text size. */
export function mainOf(window: string, account: Kept, textPct: number): Core {
  const core = makeCore(window, undefined, undefined, account);
  core.setTextSize(textPct);
  core.openScreen('title', 'returning_main');
  if (core.act('menu.title.main_menu') !== 'screen' || core.screen().id !== MAIN) throw new Error(`${window}: Main was not reached; the screen is ${JSON.stringify(core.screen())}`);
  return core;
}
/** The badge's word as the screen showing draws it: each place it stands. */
export const badges = (core: Core): Item[] => composed(core).items.filter((item) => item.kind === 'text' && item.text === NEW());
