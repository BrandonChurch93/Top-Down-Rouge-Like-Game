// `Game.playback?(on)` (R83, the capture's ask; the lead's ruling of Dec 4, 2026, 3:35 AM MT): the game's
// contract (src/contracts/game.ts) names the call the app has (src/app/game.ts, AppGame.playback: "A replay
// is playing (the autopilot): the devices give the rules nothing until it is turned off"), so that the
// capture asks it by the contract and not by a cast. The word alone is held here; the app fills it and the
// capture asks it.
import { describe, expect, it } from 'vitest';
import type { Game } from '../../../src/contracts/game';
import { readLimit } from '../integration/limits';

readLimit();

/** The call as the capture is handed it. */
type Playback = NonNullable<Game['playback']>;

describe('Game.playback: a replay is playing, the devices give the rules nothing', () => {
  it('takes on and off, and gives nothing back (held by tsc)', () => {
    const asked: boolean[] = [];
    const call: Playback = (on) => { asked.push(on); };
    const game: Pick<Game, 'playback'> = { playback: call };
    const none: void = game.playback?.(true);
    game.playback?.(false);
    expect(asked).toEqual([true, false]);
    expect(none).toBeUndefined();
  });

  it('is optional: a game that has no such call is a Game, and asking it is no fault', () => {
    const bare: Pick<Game, 'playback'> = {};
    expect(bare.playback).toBeUndefined();
    expect(bare.playback?.(true)).toBeUndefined();
  });
});
