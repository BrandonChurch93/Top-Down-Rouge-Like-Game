// The one doorway of the app to what a player's device would keep. Phase 1 saves nothing: the settings and
// the save's few facts are held in memory and are gone with the page (work/PHASE-1-MAP.md, 6; ruling O2).
import { planTable } from '../data/index';
import { choiceAt, choiceValue, flagWords, onStep, settingRow, settingRows } from '../ui/settings-rows';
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
  /**
   * The player's Card input delay, in seconds (the setting card_input_delay_s: one of the choices of the plan's
   * row, game-plan/GAME-PLAN-settings.md l.58); the data's value until a row of the Settings sets it. The rules
   * are told it at the start of a ride and at a change inside one (src/app/core.ts; fault 46, the keeper's row
   * O3146).
   */
  cardInputDelayS(): number;
  /**
   * The value of a setting of the plan's master table (game-plan/GAME-PLAN-settings.md l.26; src/ui/settings-rows.ts),
   * the data's default until a row of the Settings sets it; and every value by its setting. A value set is one
   * of the row's choices, or a number of its range laid on its steps; anything else is refused.
   */
  setting(name: string): string | number;
  setSetting(name: string, value: string | number): void;
  settings(): Record<string, string | number>;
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

/** The settings the app itself reads, by the plan's names. */
const NAME = { text: 'text_size_pct', motion: 'reduce_motion', quick: 'quick_chests', arrows: 'offscreen_arrows', quality: 'graphics_quality', cardDelay: 'card_input_delay_s' } as const;

export function createStore(): Store {
  const values = new Map<string, string | number>(settingRows().map((row) => [row.setting, row.default]));
  let save = false;
  let runs = 0;
  const value = (name: string): string | number => {
    const held = values.get(name);
    if (held === undefined) throw new Error(`The plan's table of settings has no row "${name}".`);
    return held;
  };
  const flag = (on: boolean): string => flagWords()[on ? 0 : 1];
  function set(name: string, to: string | number): void {
    const row = settingRow(name);
    if (row === null) throw new Error(`The plan's table of settings has no row "${name}".`);
    if (row.kind === 'range') {
      if (!Number.isFinite(Number(to))) throw new Error(`The setting ${name} is a number from ${row.least} to ${row.most}, not "${to}".`);
      values.set(name, onStep(row, Number(to)));
    } else if (row.kind === 'choice') {
      const at = choiceAt(row, to);
      if (at < 0) throw new Error(`The setting ${name} is one of ${row.choices.join(', ')}, not "${to}".`);
      values.set(name, choiceValue(row.choices[at]!));
    } else throw new Error(`The setting ${name} is not set by a row of the Settings.`);
  }
  return {
    textSizePct: () => Number(value(NAME.text)),
    setTextSizePct(pct) {
      const allowed = textScales().map((s) => s * PCT);
      if (!allowed.includes(pct)) throw new Error(`Text size is one of ${allowed.join(', ')} %, not ${pct}.`);
      set(NAME.text, pct);
    },
    hasSave: () => save,
    setHasSave(has) { save = has; },
    reduceMotionWord: () => motionWord(String(value(NAME.motion))),
    setReduceMotionWord(word) { set(NAME.motion, motionWord(word)); },
    quickChests: () => value(NAME.quick) === ON,
    setQuickChests(on) { set(NAME.quick, flag(on)); },
    guideArrows: () => value(NAME.arrows) === ON,
    setGuideArrows(on) { set(NAME.arrows, flag(on)); },
    graphicsQuality: () => String(value(NAME.quality)),
    setGraphicsQuality(word) {
      const allowed = choicesOf(NAME.quality);
      if (!allowed.includes(word)) throw new Error(`Graphics quality is one of ${allowed.join(', ')}, not "${word}".`);
      set(NAME.quality, word);
    },
    cardInputDelayS: () => Number(value(NAME.cardDelay)),
    setting: (name) => value(name),
    setSetting(name, to) { if (name === NAME.text) this.setTextSizePct(Number(to)); else set(name, to); },
    settings: () => Object.fromEntries(values),
    runsStarted: () => runs,
    countRun() { runs += 1; },
  };
}
