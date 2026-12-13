// The mode switch (kit/05-ARCHITECTURE.md, Modes). Set by ?mode=; the four of the config, no other.
// The address carries `mode` and, outside `live`, the names of a view and a window. A part of the
// address that is unknown is ignored. A mode that does not exist is a fault, said loudly.

export type Mode = 'live' | 'autopilot' | 'capture' | 'probe';

export interface Address {
  mode: Mode;
  /** A name in `windows` of the config. Never read in `live`. */
  window: string | null;
  /** A diagnostic view. Never read in `live`. */
  diagnostic: string | null;
}

export function parseAddress(search: string, modes: readonly string[]): Address {
  const params = new URLSearchParams(search);
  const asked = params.get('mode');
  // No mode given: `live`, what a visitor uses.
  const mode = asked === null || asked === '' ? 'live' : asked;
  if (!modes.includes(mode)) {
    throw new Error(`There is no mode "${mode}". The modes are: ${modes.join(', ')}.`);
  }
  const live = mode === 'live';
  return {
    mode: mode as Mode,
    window: live ? null : params.get('window'),
    diagnostic: live ? null : params.get('diagnostic'),
  };
}

/**
 * What the address asks beside the mode (Phase 1). PICK (the lead's task for the app, part 5): the query word
 * `scene=game` asks `capture` and `probe` for the game in the driven drive; without it they show Phase 0's test
 * scene as before. `live` is always the game, from the Title. `autopilot` plays a replay file in the page when
 * the address names one by a relative path (`replay=...`); without it, it is Phase 0's.
 */
export interface GameAsk {
  /** The page makes the Game (src/app/game.ts) and not Phase 0's test scene. */
  game: boolean;
  drive: 'clock' | 'driven';
  /** A replay file to play, by a path relative to the page. */
  replay: string | null;
  /**
   * The page keeps the save of the game in its own storage. `live` always does. PICK (the save's check in the
   * built page needs the driven drive with the page's storage; no line of the plan names a word for it):
   * `capture` and `probe` do where the address says `save=page` beside `scene=game`, and not without it, so a
   * still or a recording reads no storage. `autopilot` never does: a replay is no ride of the profile.
   * The word is left out where the page keeps none (tests/capture/rates-page.test.ts holds the ask of a replay whole).
   */
  save?: true;
  /**
   * The page rides on stand-ins on purpose (R119 (d), the lead's ruling of Dec 4, 2026, 2:58 PM MT: "A page
   * that rides on stand-ins on purpose (a test, a proof, a builder's own page) says so by one named dev switch
   * that is off in the shipped build"): a press that starts a level does not wait for its land, and a pack
   * that did not load is drawn as its stand-ins, as before the ruling. The switch is `standins=ride` in the
   * address, in every mode; the word is left out where the address does not name it.
   * PICK (the ruling names no word and no place): the address, as every other word of a builder's page is;
   * the shipped page's own address names none, and no control of the game sets it.
   */
  standIns?: true;
  /**
   * The item pictures of a ride go to the card at the hand that shows them and not at the ride's telling
   * (src/ui/paint.ts `ITEMS_AT_THE_HAND`; the lead's order of Dec 7, 2026, 4:28 AM MT, clause 1: "behind ONE
   * named switch, OFF by default until measured"). The switch is `items=hand` in the address, in every mode,
   * as `standins=ride` is; the word is left out where the address does not name it, and the shipped page's own
   * address names none. Laid by G3 with the apps builder's leave of Dec 7, 2026, 5:54 AM MT.
   */
  itemsAtHand?: true;
  /**
   * A driven page is told of its card as a played page is (row O3102 of work/OWED.md: "the played picture
   * memory check gets a switch of its own that tells the drive as the played game does"): each sheet that
   * went to the card is told to the world's door (src/app/game.ts, the line of `world.card`), which lets its
   * unpacked picture go, so a check that rides the driven drive measures what a player's page holds. Without
   * the word the driven drive is never told (the lead's ruling of Dec 6, 2026, 9:51 PM MT: its bitmaps stay,
   * and a recording is the same whether or not its card was lost); the played game is told with or without it.
   * The switch is `card=told` in the address, in every mode, as `standins=ride` is; the word is left out where
   * the address does not name it, and the shipped page's own address names none (tests/app/card-told.test.ts).
   * PICK (the row names no word and no place): the address, as the two switches above. Laid by the sheets
   * builder with the apps builder's yes of Dec 11, 2026, 2:50 PM MT.
   */
  cardTold?: true;
}

export const GAME_QUERY = { word: 'scene', value: 'game', replay: 'replay', save: 'save', page: 'page', standIns: 'standins', ride: 'ride', items: 'items', hand: 'hand', card: 'card', told: 'told' } as const;

export function parseGameAsk(search: string, mode: Mode): GameAsk {
  const params = new URLSearchParams(search);
  const asked = params.get(GAME_QUERY.word) === GAME_QUERY.value;
  const replay = mode === 'autopilot' ? params.get(GAME_QUERY.replay) : null;
  if (replay !== null && /^[a-z][a-z0-9+.-]*:|^\/\//i.test(replay)) throw new Error('A replay file is named by a path relative to the page, never by an outside address.');
  const standIns = { ...(params.get(GAME_QUERY.standIns) === GAME_QUERY.ride ? { standIns: true as const } : {}), ...(params.get(GAME_QUERY.items) === GAME_QUERY.hand ? { itemsAtHand: true as const } : {}), ...(params.get(GAME_QUERY.card) === GAME_QUERY.told ? { cardTold: true as const } : {}) };
  if (mode === 'live') return { game: true, drive: 'clock', replay: null, save: true, ...standIns };
  if (mode === 'autopilot') return { game: replay !== null, drive: 'clock', replay, ...standIns };
  const kept = asked && params.get(GAME_QUERY.save) === GAME_QUERY.page;
  return { game: asked, drive: 'driven', replay: null, ...(kept ? { save: true as const } : {}), ...standIns };
}
