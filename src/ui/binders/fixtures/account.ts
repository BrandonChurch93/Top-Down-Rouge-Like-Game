// The account a screen of the menus shows until the save exists (src/app/save/ is being built): a fixture of
// the composed lists, read from ./accounts.json where each stands with the line that gives it. A binder
// takes a plain view; the app puts the real save into that view when it has one. This file is not a binder
// (src/ui/bound.ts finds only the files of src/ui/binders/ itself).
import { stepHz } from '../../../sim/contract/ticks';
import accounts from './accounts.json';

/** An item carried in a run, at its rank. */
export interface Carried { id: string; rank: number }
/** A run that was saved: where it stood, its wave clock in ticks, what it carried, in the order of its slots, and the gold an Abandon keeps of it (the save's reckoning: exact rules G6). */
export interface SavedRun {
  land: string; level: number; clock: number; atBoss: boolean; weapons: Carried[]; relics: Carried[]; kept: number; mount?: string;
  /** The original starter, even after a fusion replaces its slot. */
  starter?: string;
  /** True rider kills on the saved ride, before settlement credits the account. */
  bestiary?: { runId: string; slain: Readonly<Record<string, number>>; kills: number };
  /** Collected from chests before Save and Leave, not yet in a receipt. */
  evolved?: readonly string[];
  fused?: readonly string[];
  stages?: Readonly<Record<string, number>>;
  /** Presentation only: the same account look worn on resuming combat. */
  look?: Readonly<Record<string, string>>;
}
/** What the menus read of an account. `run` is null where no run is saved. */
export interface Account {
  wallet: number; open: { land: string; level: number }; run: SavedRun | null;
  /** How far each achievement has got, by its id; an achievement with no tally is not named. */
  achievements: Record<string, number>;
  /** The achievements whose reward was granted. */
  granted: string[];
  /** The found weapons revealed, the evolved forms and fusions made, and the found weapons bought. */
  revealed: string[]; made: string[]; bought: string[];
  /** The bodies met, and how many of each were slain (a body with no tally is not named). */
  met: string[]; slain: Record<string, number>;
}

interface RunRow { land: string; level: number; clock_s: number; at_boss: boolean; weapons: (string | number)[][]; relics: (string | number)[][]; kept: number }
interface AccountRow { wallet: number; open: { land: string; level: number }; run?: RunRow; achievements: Record<string, number>; granted: string[]; revealed: string[]; made: string[]; bought: string[]; met: string[]; slain: Record<string, number> }

const carried = (rows: (string | number)[][]): Carried[] => rows.map(([id, rank]) => ({ id: String(id), rank: Number(rank) }));
function account(row: AccountRow): Account {
  const run = row.run;
  return {
    wallet: row.wallet,
    open: { ...row.open },
    achievements: { ...row.achievements },
    granted: [...row.granted],
    revealed: [...row.revealed], made: [...row.made], bought: [...row.bought],
    met: [...row.met], slain: { ...row.slain },
    run: run === undefined ? null : { land: run.land, level: run.level, clock: run.clock_s * stepHz(), atBoss: run.at_boss, weapons: carried(run.weapons), relics: carried(run.relics), kept: run.kept },
  };
}

/** Save A, the early Keep (research/round7/compose/list/SCREENS-menus.md l.69; game-plan/SCREENS-menus.md l.497): a run paused on Keep Level 4. */
export const saveA = (): Account => account(accounts.save_a);
/** Save B, the later Keep (research/round7/compose/list/SCREENS-menus.md l.202): no run is saved. */
export const saveB = (): Account => account(accounts.save_b);

/** What a save code holds, as the Import preview reads it (game-plan/SCREENS-menus.md l.547). */
export interface CodeFacts { version: number; furthest: { land: string; cleared: number }; gold: number; mounts: string[]; weapons: string[] }
/** The code of Save B, the later Keep (research/round7/compose/list/SCREENS-menus.md l.101). */
export function saveBCode(): CodeFacts {
  const { source: _source, ...facts } = accounts.save_b_code;
  return structuredClone(facts);
}

/** The lessons a new account has seen (game-plan/SCREENS-run.md, Screen 15: each once): none. */
export const newAccountLessons = (): string[] => [...accounts.new_account.lessons_seen];
