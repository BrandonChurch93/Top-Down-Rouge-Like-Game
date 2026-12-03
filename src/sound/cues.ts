// Which sound events of the plan's sound list (src/data/sound-cues.json, by id) an event of the rules or a
// move of the app counts toward. Phase 1 plays no sound: Game.soundCounts() counts. The table and the
// counter import nothing of the app, so bots/ counts cues with the same table.
// PICK (work/PHASE-1-MAP.md 6.1; game-plan's sound list names a cue by when it plays, not by an event of
// the contract): the pairing below is the app's reading of each cue's `plays_when`. Easy to undo: one table.
import type { SimEvent } from '../sim/contract/index';

/** A move of the app that the rules do not report as an event. */
export type AppSound = 'pause' | 'resume' | 'runBegins' | 'panelOpens' | 'destructiveConfirm' | 'focusMove' | 'resultsLine';

const APP: Record<AppSound, string> = {
  pause: 'U001',
  resume: 'U002',
  runBegins: 'U007',
  focusMove: 'U008',
  panelOpens: 'U016',
  destructiveConfirm: 'U020',
  resultsLine: 'R031',
};

const TOOL = { reroll: 'R009', hold: 'R010', banish: 'R011' } as const;

/** The cue an event counts toward, or null where the sound list has none the app can name for it. */
export function cueOf(event: SimEvent): string | null {
  switch (event.type) {
    case 'handOpened': return 'R007';
    case 'handPicked': return 'R008';
    case 'toolUsed': return TOOL[event.tool];
    case 'handSkipped': return 'R012';
    case 'chestDropped': return 'P012';
    case 'chestOpened': return 'R013';
    case 'chestRedrawn': return 'R009';
    case 'chestCollected': return 'R022';
    case 'evolved': return 'R023';
    case 'fused': return 'R026';
    case 'revived': return 'R027';
    case 'revivePrompt': return 'U006';
    case 'bossWarning': return 'S017';
    case 'bossKilled': return 'S019';
    case 'fieldCleared': return 'S023';
    case 'riderHit': return 'M011';
    case 'runEnded': return event.route === 'death' ? 'S025' : null;
    default: return null;
  }
}

export const appCue = (sound: AppSound): string => APP[sound];

/** Every cue id this table can count: a test holds each against the sound list. */
export function everyCue(): string[] {
  return [...Object.values(APP), ...Object.values(TOOL), 'R007', 'R008', 'R012', 'P012', 'R013', 'R022', 'R023', 'R026', 'R027', 'U006', 'S017', 'S019', 'S023', 'M011', 'S025'];
}

export class SoundCounts {
  private readonly counts: Record<string, number> = {};
  event(event: SimEvent): void { const id = cueOf(event); if (id !== null) this.add(id); }
  app(sound: AppSound): void { this.add(APP[sound]); }
  private add(id: string): void { this.counts[id] = (this.counts[id] ?? 0) + 1; }
  all(): Record<string, number> { return { ...this.counts }; }
}
