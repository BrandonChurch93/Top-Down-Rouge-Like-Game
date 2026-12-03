// The one doorway of the app to what a player's device would keep. Phase 1 saves nothing: the settings and
// the save's few facts are held in memory and are gone with the page (work/PHASE-1-MAP.md, 6; ruling O2).
import { planTable, settingNumber, settingWord } from '../data/index';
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
  /**
   * The player's graphics quality (the setting graphics_quality: one of the words of the plan's row,
   * game-plan/GAME-PLAN-settings.md l.42); the data's word until the app is told. The scene's painters read it.
   */
  graphicsQuality(): string;
  setGraphicsQuality(word: string): void;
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

/** The choices of a setting as the plan's master table of settings writes them, in its order (GAME-PLAN-settings.md l.26, the column "Range or choices"). */
export function choicesOf(setting: string): string[] {
  for (const table of planTable('GAME-PLAN-settings').tables) {
    const name = table.header.indexOf('Setting name');
    const choices = table.header.indexOf('Range or choices');
    if (name < 0 || choices < 0) continue;
    const row = table.rows.find((r) => r[name] === `\`${setting}\``);
    if (row !== undefined) return [...(row[choices] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
  }
  throw new Error(`The plan's table of settings has no row "${setting}".`);
}

export function createStore(): Store {
  let textSize = settingNumber('text_size_pct');
  let save = false;
  let runs = 0;
  let motion = motionWord(settingWord('reduce_motion'));
  let quick = settingWord('quick_chests') === ON;
  let arrows = settingWord('offscreen_arrows') === ON;
  let quality = settingWord('graphics_quality');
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
    graphicsQuality: () => quality,
    setGraphicsQuality(word) {
      const allowed = choicesOf('graphics_quality');
      if (!allowed.includes(word)) throw new Error(`Graphics quality is one of ${allowed.join(', ')}, not "${word}".`);
      quality = word;
    },
    runsStarted: () => runs,
    countRun() { runs += 1; },
  };
}
