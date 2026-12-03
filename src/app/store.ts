// The one doorway of the app to what a player's device would keep. Phase 1 saves nothing: the settings and
// the save's few facts are held in memory and are gone with the page (work/PHASE-1-MAP.md, 6; ruling O2).
import { settingNumber, settingWord } from '../data/index';
import { textScales } from '../ui/window-rule';

export interface Store {
  /** The setting text_size_pct. */
  textSizePct(): number;
  setTextSizePct(pct: number): void;
  /** Whether a save exists: false is the first launch (Title's Ride goes straight into the level, ruling O2). */
  hasSave(): boolean;
  setHasSave(has: boolean): void;
  /**
   * The player's word for Reduce motion (the setting reduce_motion: `auto`, `on` or `off`; game-plan/BALANCE-feel.md
   * l.467) and whether Quick Chests is on (quick_chests). Phase 1 has no Settings screen that sets them: the
   * words are the data's until the app is told.
   */
  reduceMotionWord(): MotionWord;
  setReduceMotionWord(word: MotionWord): void;
  quickChests(): boolean;
  setQuickChests(on: boolean): void;
  /**
   * Whether the guide arrows to chests and elites show (the setting offscreen_arrows, game-plan/GAME-PLAN-settings.md
   * l.39); the data's word until the app is told. Danger warnings always show (LR83).
   */
  guideArrows(): boolean;
  setGuideArrows(on: boolean): void;
  /** Runs started since the page loaded: the seed of the next run is drawn from it. */
  runsStarted(): number;
  countRun(): void;
}

const PCT = 100;
/** The words a switch of the plan is written with. */
export const MOTION_WORDS = ['auto', 'on', 'off'] as const;
export type MotionWord = (typeof MOTION_WORDS)[number];
const ON: MotionWord = 'on';
function motionWord(word: string): MotionWord {
  const found = MOTION_WORDS.find((w) => w === word);
  if (found === undefined) throw new Error(`Reduce motion is one of ${MOTION_WORDS.join(', ')}, not "${word}".`);
  return found;
}

export function createStore(): Store {
  let textSize = settingNumber('text_size_pct');
  let save = false;
  let runs = 0;
  let motion = motionWord(settingWord('reduce_motion'));
  let quick = settingWord('quick_chests') === ON;
  let arrows = settingWord('offscreen_arrows') === ON;
  return {
    textSizePct: () => textSize,
    setTextSizePct(pct) {
      const allowed = textScales().map((s) => s * PCT);
      if (!allowed.includes(pct)) throw new Error(`Text size is one of ${allowed.join(', ')} %, not ${pct}.`);
      textSize = pct;
    },
    hasSave: () => save,
    setHasSave(has) { save = has; },
    reduceMotionWord: () => motion,
    setReduceMotionWord(word) { motion = motionWord(word); },
    quickChests: () => quick,
    setQuickChests(on) { quick = on; },
    guideArrows: () => arrows,
    setGuideArrows(on) { arrows = on; },
    runsStarted: () => runs,
    countRun() { runs += 1; },
  };
}
