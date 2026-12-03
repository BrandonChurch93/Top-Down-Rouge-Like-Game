// What the account owns, as the game holds it (game-plan/PACKS.md sections 6, 8 and 9). It is read from the
// store at launch and at every return to the game, with no press (states 9 and 11); it is heard through the
// listener from launch on (state 8); its last reading is kept on the phone and used while no store answers
// (state 12). It is never in the save.
//
// The order of a grant (state 5): the pack joins the owned set and the kept record first, and only then is
// the store told (`finish`). A game closed between the store's "paid" and the grant finds the pack in the
// store's record at its next launch and grants it then (`packs_paid_is_never_shown_as_not_bought`).
import type { PackNotice } from '../app/doorways/pack-pages';
import type { OwnedSet, PackId, PurchaseService, RestoreAnswer } from '../app/doorways/purchases';
import { inOrder } from './list';
import type { Pack, PackList } from './list';
import type { Keep } from './keep';

export const NOTICE_ADDED = 'menu.packs.added';
export const NOTICE_REMOVED = 'menu.packs.removed';

export interface Owned {
  /** At launch: the kept record, the listener, then the store's record. */
  launch(): Promise<void>;
  /** At every return to the game: the store's record. Answers whether the store answered. */
  read(): Promise<boolean>;
  /** A press on one of the two restore controls: the store's restore, and what it read. */
  restore(): Promise<RestoreAnswer>;
  /** A purchase this phone made ended bought: grant it, tell of it, then tell the store. */
  bought(pack: { id: PackId; finish: (() => Promise<void>) | null }): Promise<void>;
  /** A purchase this phone made waits for an approval: its later grant is told of. */
  waits(pack: PackId): void;

  owns(pack: PackId): boolean;
  /** Whether the store's record shows a purchase of the pack waiting. */
  pending(pack: PackId): boolean;
  /** The owned packs, in the list's order. */
  packs(): Pack[];
  /** The things of the owned packs as the menus hold them: at once. */
  things(): readonly string[];
  /** A run starts: the things it keeps to its end. */
  runStarts(): readonly string[];
  runEnds(): void;
  inRun(): boolean;
  /** The things a run in flight holds: what it began with. Null while no run stands. */
  runThings(): readonly string[] | null;
  /** The notices owed, each given once. None is given while a run stands: they wait for the first menu screen after it. */
  takeNotices(): readonly PackNotice[];
  /** Called after every change of the owned set or the waiting purchases. */
  onChange(listener: () => void): void;
}

export function createOwned(service: PurchaseService, list: PackList, keep: Keep): Owned {
  const byId = new Map(list.packs.map((p) => [p.id, p]));
  let owned = new Set<PackId>();
  /** The purchases of this phone that wait (kept), and what the store's record shows waiting (read). */
  let waiting = new Set<PackId>();
  let pendingNow = new Set<PackId>();
  const notices: PackNotice[] = [];
  let run: readonly string[] | null = null;
  let changed: () => void = () => undefined;

  const save = (): void => keep.write({ owned: [...owned], waiting: [...waiting] });
  const tell = (key: string, id: PackId): void => {
    const pack = byId.get(id);
    if (pack) notices.push({ key, vars: { pack: pack.name } });
  };
  const thingsOf = (): string[] => inOrder(list).filter((p) => owned.has(p.id)).flatMap((p) => [...p.gives]);

  /** One reading of the store's record: grant what is new, take out what left, then tell the store of each grant. */
  async function apply(now: OwnedSet): Promise<void> {
    const read = new Set(now.owned.map((o) => o.id).filter((id) => byId.has(id)));
    for (const id of read) {
      if (owned.has(id)) continue;
      owned.add(id);
      // The notice of state 5 is for a purchase this phone made or saw waiting. A pack the account already
      // owned (states 9 and 11) reads Owned and is told of nowhere (PACKS.md section 3: nothing opens unasked).
      if (waiting.has(id)) tell(NOTICE_ADDED, id);
      waiting.delete(id);
    }
    for (const id of [...owned]) {
      if (read.has(id)) continue;
      owned.delete(id);
      tell(NOTICE_REMOVED, id);
    }
    pendingNow = new Set(now.pending.filter((id) => byId.has(id) && !owned.has(id)));
    save();
    changed();
    for (const entry of now.owned) if (entry.finish !== null && owned.has(entry.id)) await entry.finish();
  }

  return {
    async launch() {
      const kept = keep.read();
      if (kept !== null) {
        owned = new Set(kept.owned.filter((id) => byId.has(id)));
        waiting = new Set(kept.waiting.filter((id) => byId.has(id)));
      }
      service.listen((now) => { void apply(now); });
      await this.read();
    },
    async read() {
      const answer = await service.owned();
      if (!answer.ok) return false;
      await apply(answer);
      return true;
    },
    async restore() {
      const answer = await service.restore();
      if (answer.ok) await apply(answer);
      return answer;
    },
    async bought(pack) {
      if (!byId.has(pack.id)) return;
      if (!owned.has(pack.id)) {
        owned.add(pack.id);
        waiting.delete(pack.id);
        pendingNow.delete(pack.id);
        tell(NOTICE_ADDED, pack.id);
        save();
        changed();
      }
      if (pack.finish !== null) await pack.finish();
    },
    waits(pack) {
      if (!byId.has(pack) || owned.has(pack)) return;
      waiting.add(pack);
      pendingNow.add(pack);
      save();
      changed();
    },
    owns: (pack) => owned.has(pack),
    pending: (pack) => pendingNow.has(pack),
    packs: () => inOrder(list).filter((p) => owned.has(p.id)),
    things: thingsOf,
    runStarts() { run = thingsOf(); return run; },
    runEnds() { run = null; },
    inRun: () => run !== null,
    runThings: () => run,
    takeNotices() {
      if (run !== null) return [];
      return notices.splice(0, notices.length);
    },
    onChange(listener) { changed = listener; },
  };
}
