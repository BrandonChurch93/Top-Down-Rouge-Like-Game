// The deeds the eight screens of G2 ask of the account, each with its fields, and the screens their presses
// open (src/ui/road.ts: a reducer writes no account; the app hands the deed to the save). The ids are of the
// code, never shown. Not a binder: src/ui/bound.ts finds only the files of src/ui/binders/ itself.

export const DEED = {
  /** `thing` (its id), `price` (the gold it costs), `into` (where the account keeps it: INTO), and for a rank `rank` (the rank it is then at). */
  buy: 'buy',
  /** `gold`: the exact gold given back; every rank and every single purchase is given up (GAME-PLAN-exact-rules.md l.199, I8; l.232, J26). */
  refund: 'refund',
  /** `kind` (the account's key of the look's kind: the catalogue heading's last words), `look` (its id). */
  equipLook: 'equip_look',
  /** `mount` (its id). */
  equipMount: 'equip_mount',
  /** `starter` (its id): the starter carried from the next ride on. */
  equipStarter: 'equip_starter',
  /** A ride begun: `level` (as the rules name it: the land's code, a full stop, the level), `starter` and `mount` (their ids): what RunStart needs of the screen (src/sim/contract/types.ts, RunStart.level and .loadout). */
  ride: 'ride',
} as const;

/** Where a thing bought is kept in the account (src/app/save/account.ts: unlocks.weapons, unlocks.cosmetics, ranks, purchases). */
export const INTO = { weapon: 'unlocks.weapons', look: 'unlocks.cosmetics', rank: 'ranks', single: 'purchases' } as const;

/** The screens a press of the eight opens, by their folders. */
export const OPENS = { buy: 'buy_confirm', refund: 'refund_confirm', land: 'land_view', store: 'store', main: 'main_menu', map: 'world_map', upgrades: 'upgrades', stable: 'stable', resume: 'resume_panel', loadout: 'loadout', outfitter: 'outfitter', victory: 'victory' } as const;
