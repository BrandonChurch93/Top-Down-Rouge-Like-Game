// What a build with the setting `packs` on puts behind the purchases' doorway: an adapter with a store
// behind it, and the pack pages (game-plan/PACKS.md section 2). This file is the seam's other half and is
// in every build: it holds the shape of what the app may ask of the pages, and the answer of a build with
// `packs` off, which is nothing.
//
// HOW THE SETTING IS READ. The setting is read where a build is made and nowhere else (PACKS.md section 2:
// "It is read when a build is made. It is never read from the network, from the save or from anything a
// player, a date or a server can change"). A build with `packs` on is made by src/packs/build/build.mjs,
// which gives the bundler src/packs/proof-entry.ts in the place of this one file. No code of the game asks whether
// `packs` is on: it asks `packsBuild`, which is null here.
import type { LayoutFile } from '../../ui/layouts';
import type { Family } from '../../ui/window-rule';
import type { PhoneDoorway } from './phone';
import type { PurchaseService } from './purchases';

/** A screen of the pack pages: its id and moment among the carried layouts of the packs. */
export interface PackScreen { id: string; moment: string }

/** A notice of the pack pages for a screen of the menus: a text key and its blanks. */
export interface PackNotice { key: string; vars: Record<string, string> }

/** Where the app stands when it asks: what dims the controls that act (PACKS.md sections 3 and 7). */
export interface PackWhere {
  /** The read-only second tab (row LR410). */
  secondTab: boolean;
  /** Settings was opened from Pause. */
  fromPause: boolean;
}

/** Main's fourth door (PACKS.md section 3). */
export interface PackDoor { textKey: string; icon: string; enabled: boolean }

/** The Settings row `RESTORE PURCHASES` (PACKS.md section 7). `answer` is the text key of the tooltip over the row, null while none shows. */
export interface PackRestoreRow { textKey: string; dim: boolean; answer: string | null }

export interface PackPages {
  /** At launch: the last owned set kept on the phone, then the store's record; the listening starts. No press asks for it. */
  launch(): Promise<void>;
  /** At every return to the game, during a run too: read what the account owns. No press asks for it. */
  returned(): Promise<void>;

  /** The door on Main. */
  door(where: PackWhere): PackDoor;
  /** A press on the door: the list opens. */
  open(): void;
  /** The screen of the pack pages that stands; null while none does. */
  screen(): PackScreen | null;
  /** That screen's layout with the packs' own content on it, for a family and a Text size; null while no page stands. */
  layout(family: Family, textPct: number): Promise<LayoutFile | null>;
  /** The controls of the page that stands in the order the focus walks them; the first is the first focus. */
  focusOrder(family: Family, textPct: number): Promise<readonly string[]>;
  /** A press on a control of the page that stands, by its id. Answers whether anything was taken. */
  act(control: string): boolean;
  /**
   * Where the focus stands with keys or a controller, by the control's id (one of `focusOrder`); null when the
   * player goes on by touch or a pointer. The page shows the legend and the focus by it, and on the two phones
   * the preview of a thing in focus (PACKS.md section 5).
   */
  focus(control: string | null): void;
  /** Back on the page that stands: a pack's page to the list, the list to Main (the pages close). */
  back(): void;

  /** The Settings row. */
  restoreRow(where: PackWhere): PackRestoreRow;
  /** A press on the Settings row. A dimmed row takes none. */
  pressRestoreRow(where: PackWhere): Promise<void>;
  /** Settings was left: the row's answer goes with its tooltip. */
  leftSettings(): void;
  /**
   * Settings' Save group as it was composed with the row in it, for a family and a Text size, with the row's
   * state laid on it: it takes a press, it is dimmed (a restore runs, from Pause, the second tab), or its
   * answer stands over it. The row's control is its `textKey`; a press on it is `pressRestoreRow`. The
   * Settings binder lays the rest of the screen on the file. `reason`: opened from Pause, the moment in which
   * the list is brought to the reason line, on the shape for which one was composed; elsewhere it changes nothing.
   */
  settingsLayout(where: PackWhere, family: Family, textPct: number, reason?: boolean): Promise<LayoutFile>;

  /** A run starts: the things of the owned packs, as the run keeps them to its end (PACKS.md l.169). */
  runStarts(): readonly string[];
  /** The run ended, or was left. */
  runEnds(): void;
  /** The things of the owned packs as the menus show them: at once (PACKS.md l.169). */
  ownedThings(): readonly string[];
  /** The notices owed to a screen of the menus, each given once. None is given while a run stands (PACKS.md l.170). */
  takeNotices(): readonly PackNotice[];
}

export interface PacksBuildEnv { phone: PhoneDoorway }

/** What a build with `packs` on gives: the adapter behind `PurchaseService`, and the pages on it. */
export interface PacksBuild {
  purchases(env: PacksBuildEnv): PurchaseService;
  pages(purchases: PurchaseService, env: PacksBuildEnv): PackPages;
}

/** This build was made with `packs` off: there is nothing behind the seam. */
export const packsBuild: PacksBuild | null = null;
