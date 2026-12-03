// The phone's doorway: the one place the game asks the device for what a browser does not give
// (game-plan/STORES.md section 4: "One doorway for the phone: Back, pause and resume, haptics, keep awake,
// orientation, open a link, the extra try, purchases"; for purchases the doorway is `PurchaseService`,
// src/app/doorways/purchases.ts). In the browser each call does nothing or answers no; the store build
// fills them in behind this interface without touching the game (STORES.md section 12 names the plugins).
// Every answer is waited for.

/** The phone's short buzzes, by what the game means with them. Which buzz each is, is the store build's. */
export const HAPTIC_KINDS = ['light', 'medium', 'heavy'] as const;
export type HapticKind = (typeof HAPTIC_KINDS)[number];

/** The ways a screen can be held: as the phone stands, upright, or sideways. */
export const ORIENTATIONS = ['any', 'upright', 'sideways'] as const;
export type Orientation = (typeof ORIENTATIONS)[number];

/** How a showing of the extra try's ad ended (STORES.md section 11, "After the ad"). */
export type ExtraTryAnswer =
  /** The doorway holds no ad: the build carries none (the showcase, version 1.0). */
  | { rewarded: false; why: 'not_on_offer' }
  /** No ad came, or it failed. */
  | { rewarded: false; why: 'none_ready' }
  /** The player closed it early: nothing given, nothing spent. */
  | { rewarded: false; why: 'closed_early' }
  /** The ad network's own reward signal came. */
  | { rewarded: true };

export interface PhoneDoorway {
  /** Back: the phone's own Back was pressed (Android). Returns the call that ends the listening. */
  onBack(listener: () => void): () => void;
  /** Back on the Title hands to the system (STORES.md l.722). Answers whether the system took it. */
  backToSystem(): Promise<boolean>;
  /** Pause: the phone put the app behind another. */
  onPause(listener: () => void): () => void;
  /** Resume: the app is in front again. */
  onResume(listener: () => void): () => void;
  /** Haptics: one buzz. Answers whether the phone gave it. */
  haptic(kind: HapticKind): Promise<boolean>;
  /** Keep awake: hold the screen on, or let it sleep again. Answers whether it is held. */
  keepAwake(on: boolean): Promise<boolean>;
  /** Orientation: hold the screen one way. Answers whether it is held so. */
  holdOrientation(to: Orientation): Promise<boolean>;
  /** Open a link outside the game. Answers whether it was opened. */
  openLink(address: string): Promise<boolean>;
  /** The extra try: whether the ad is on offer on this phone now (STORES.md l.623). */
  extraTryOnOffer(): Promise<boolean>;
  /** The extra try: show the ad and wait for its end. */
  showExtraTry(): Promise<ExtraTryAnswer>;
}

const never = (): (() => void) => () => undefined;

/**
 * The browser's doorway: each call does nothing or answers no. A listener is taken and never called: a
 * browser has no Back of the phone's, and the hidden page is the page's own matter (STORES.md section 4,
 * the line "When the page is hidden the game pauses and saves", which is the save's).
 */
export function browserPhone(): PhoneDoorway {
  return {
    onBack: never,
    backToSystem: async () => false,
    onPause: never,
    onResume: never,
    haptic: async () => false,
    keepAwake: async () => false,
    holdOrientation: async () => false,
    openLink: async () => false,
    extraTryOnOffer: async () => false,
    showExtraTry: async () => ({ rewarded: false, why: 'not_on_offer' }),
  };
}

/**
 * The doorway's calls, each under the word STORES.md section 4 names it by. The list is the proof's first
 * half ("a list of the doorway's calls"); tests/doorways/phone.test.ts is the second.
 */
export const PHONE_CALLS = {
  'Back': ['onBack', 'backToSystem'],
  'pause and resume': ['onPause', 'onResume'],
  'haptics': ['haptic'],
  'keep awake': ['keepAwake'],
  'orientation': ['holdOrientation'],
  'open a link': ['openLink'],
  'the extra try': ['extraTryOnOffer', 'showExtraTry'],
} as const satisfies Record<string, readonly (keyof PhoneDoorway)[]>;
