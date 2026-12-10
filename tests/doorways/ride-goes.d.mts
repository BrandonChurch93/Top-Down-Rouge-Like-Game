/** A Pause the page laid by itself, as the waiting read it. */
export interface SelfPause { tick: number; steps: number | null; last: string | null; inputs: number; screen: string; gapMs: number | null; focus: boolean; hidden: boolean }
/** What the waiting gives. */
export interface Went { goes: boolean; why: 'paused' | 'late' | 'no run' | null; pauses: SelfPause[]; pictures: number; rises: number; from: number; tick: number; screen: string }
/** The game as the page gives it (window.game of src/contracts/game.ts): the four words the waiting reads. */
export interface GameRead {
  state: () => { clock: { tick: number }; run: { pause: object | null } } | null;
  replay: () => { steps: number; inputs: Array<{ type?: string; input?: { type: string } }> } | null;
  screen: () => { id: string };
  pressControl: (id: string) => boolean;
}
export function rideGoes(with_: { game: GameRead; picture: () => Promise<number>; late: () => boolean; sight: () => { focus: boolean; hidden: boolean }; resume: string; need: number; past: number; tries: number }): Promise<Went>;
export function rideGoesScript(with_: { resume: string; need: number; past: number; tries: number; patienceMs: number }): string;
export function selfPauseWords(pauses: SelfPause[], stallS: number): string;
export function stallSeconds(): number;
