// The one doorway of the app to what a player's device would keep. Phase 1 saves nothing: the settings and
// the save's few facts are held in memory and are gone with the page (work/PHASE-1-MAP.md, 6; ruling O2).
import { settingNumber } from '../data/index';
import { textScales } from '../ui/window-rule';

export interface Store {
  /** The setting text_size_pct. */
  textSizePct(): number;
  setTextSizePct(pct: number): void;
  /** Whether a save exists: false is the first launch (Title's Ride goes straight into the level, ruling O2). */
  hasSave(): boolean;
  setHasSave(has: boolean): void;
  /** Runs started since the page loaded: the seed of the next run is drawn from it. */
  runsStarted(): number;
  countRun(): void;
}

const PCT = 100;

export function createStore(): Store {
  let textSize = settingNumber('text_size_pct');
  let save = false;
  let runs = 0;
  return {
    textSizePct: () => textSize,
    setTextSizePct(pct) {
      const allowed = textScales().map((s) => s * PCT);
      if (!allowed.includes(pct)) throw new Error(`Text size is one of ${allowed.join(', ')} %, not ${pct}.`);
      textSize = pct;
    },
    hasSave: () => save,
    setHasSave(has) { save = has; },
    runsStarted: () => runs,
    countRun() { runs += 1; },
  };
}
