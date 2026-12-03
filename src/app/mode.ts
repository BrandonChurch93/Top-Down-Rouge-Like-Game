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
}

export const GAME_QUERY = { word: 'scene', value: 'game', replay: 'replay' } as const;

export function parseGameAsk(search: string, mode: Mode): GameAsk {
  const params = new URLSearchParams(search);
  const asked = params.get(GAME_QUERY.word) === GAME_QUERY.value;
  const replay = mode === 'autopilot' ? params.get(GAME_QUERY.replay) : null;
  if (replay !== null && /^[a-z][a-z0-9+.-]*:|^\/\//i.test(replay)) throw new Error('A replay file is named by a path relative to the page, never by an outside address.');
  if (mode === 'live') return { game: true, drive: 'clock', replay: null };
  if (mode === 'autopilot') return { game: replay !== null, drive: 'clock', replay };
  return { game: asked, drive: 'driven', replay: null };
}
