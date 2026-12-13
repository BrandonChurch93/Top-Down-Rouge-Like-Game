// THE PLAY PROOF'S RIDER CAN BE TOLD TO ANSWER A CHEST'S CHOICE WITH THE LAST CHANGE ON SHOW (row O3074, the
// keeper's of Dec 11, 2026, 4:21 AM MT; the failing test of the row is floor reader 4's,
// tests/capture/playproof-choice-rider.test.ts: the proof's one rider answers the first change 600 times of 600).
//
// THE PLAN. game-plan/rulings/LR487.md l.213 (f): "The first choice is open when the hand arrives. A tap on a
// closed choice opens it; a tap on the open one takes it [...]; with a controller or keys, moving the focus
// opens and confirm takes." A choice that is not the first is so taken another way than the first, and a ride
// of the proof meets that way only if its rider answers another change than the first. The plan names no
// choice a rider takes: the option's word is a PICK (tools/playproof.mjs, CHEST_CHOICES).
//
// WHAT IS HELD HERE, with no page, no browser and no rule of the game: the option's word (--chest-choice) and
// what it refuses; what the proof starts its rider with; and the rider's own text (liveRiderEntry), loaded as
// it stands over two stand-in modules written by this test in place of bots/policy and src/sim/index (the
// text's `up` is the way to them): a `decide` that answers what the test's state carries. So the lines of the
// text that turn an answer into a place among the choices on show are run as they are, and nothing of bots/.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { CHEST_CHOICES, SEAM, WORDS, chestChoiceOf, countChestChoice, liveRiderEntry, riderDir, riderStartOf, stallWords } from '../../tools/playproof.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for a test that reads a carried file):
 * each test loads the tool and the rider's text from the disk.
 */
const READS_MS = 60 * 1000;
vi.setConfig({ testTimeout: READS_MS, hookTimeout: READS_MS });

const ROOT = join(import.meta.dirname, '..', '..');
/** A folder of this test's own beside the proof's runs (removed after). */
const DIR = join(ROOT, `${riderDir()}-chest-choice-test`);
const [FIRST_WORD, LAST_WORD] = CHEST_CHOICES as [string, string];

interface Answer { type: string; prompt?: string; choice?: string | null; position?: number }
interface Rider { start(o: Record<string, unknown>): void; ride(max: number): { taken: number; inputs: Answer[] } }
interface Page { showcase: object; __proofRider?: Rider }
/** The state the stand-in `decide` answers from: the choices on show and what the rider would send. */
let state: { answers: Answer[]; run: { overlay: { kind: string; choices: string[] } | null } } | null = null;
const page: Page = {
  showcase: {
    gameState: () => state,
    screen: () => ({ id: 'chest', moment: 'choice' }),
    clock: () => ({ minute: 0, handNo: null, overlay: 'chest', paused: false, ended: false }),
    advanceUntil: () => {},
  },
};
afterAll(() => { rmSync(DIR, { recursive: true, force: true }); vi.unstubAllGlobals(); });

/** The proof's rider, loaded from the proof's own text over the two stand-in modules. */
async function rider(): Promise<Rider> {
  if (page.__proofRider === undefined) {
    mkdirSync(join(DIR, 'stand-in', 'bots'), { recursive: true });
    mkdirSync(join(DIR, 'stand-in', 'src', 'sim'), { recursive: true });
    writeFileSync(join(DIR, 'stand-in', 'bots', 'policy.ts'), 'export const RIDES_WITH = {};\nexport const makeMind = (o: object) => o;\nexport const decide = (s: { answers: object[] }) => s.answers;\n');
    writeFileSync(join(DIR, 'stand-in', 'src', 'sim', 'index.ts'), 'export const buildData = () => ({});\n');
    const entry = join(DIR, 'entry.ts');
    writeFileSync(entry, liveRiderEntry('./stand-in') as string);
    vi.stubGlobal('window', page);
    await import(/* @vite-ignore */ entry);
  }
  return page.__proofRider!;
}

/** What the rider sends on a chest that shows `choices`, his own answer being `own` (the rider of bots/ answers the first). */
async function sent(told: string | undefined, choices: string[], own: string | null): Promise<Answer[]> {
  const r = await rider();
  state = { answers: [{ type: 'prompt', prompt: 'chestChoice', choice: own }], run: { overlay: { kind: 'chest', choices } } };
  r.start(told === undefined ? {} : { chestChoice: told });
  return r.ride(choices.length).inputs;
}

const THREE = ['a', 'b', 'c'];
const at = (choice: string | null, choices: string[]): Answer => ({ type: 'prompt', prompt: 'chestChoice', choice, position: choice === null ? -choices.slice(0, 1).length : choices.indexOf(choice) });

describe('the play proof\'s word --chest-choice', () => {
  it('is a word the proof knows, with a value, and names two answers: the first and the last', () => {
    expect((WORDS as Record<string, string>)['chest-choice']).toBe('value');
    expect(CHEST_CHOICES).toEqual(['first', 'last']);
  });

  it('is nothing where it is not given, and one of its words with --live', () => {
    expect(chestChoiceOf({ live: true })).toBeUndefined();
    expect(CHEST_CHOICES.map((word: string) => chestChoiceOf({ live: true, 'chest-choice': word }))).toEqual(CHEST_CHOICES);
  });

  it('refuses the gate, a proof with no --live, and a word it does not name', () => {
    expect(() => chestChoiceOf({ live: true, gate: 'p1', 'chest-choice': LAST_WORD })).toThrow(/does not go with --gate/);
    expect(() => chestChoiceOf({ 'chest-choice': LAST_WORD })).toThrow(/goes with --live/);
    expect(() => chestChoiceOf({ live: true, 'chest-choice': 'second' })).toThrow(/takes one of first, last, not "second"/);
  });

  it('is judged in a place of its own in the command: before the line that refuses a word the command does not know', () => {
    // WHY (the lead's tb214, Dec 11, 2026): the capture builder's 052dd80e adds its own lines right after that
    // line of main() (row O2013, the data on disk refused); this word's line stood in the same place, and two
    // seats' lines in one place are a knot at every join. Read from the command's own text.
    const lines = readFileSync(join(import.meta.dirname, '..', '..', 'tools', 'playproof.mjs'), 'utf8').split('\n');
    const start = lines.findIndex((line) => line.startsWith('export async function main('));
    const known = lines.findIndex((line, i) => i > start && line.trimStart().startsWith('knownWords('));
    const judged = lines.findIndex((line, i) => i > start && line.includes('chestChoiceOf(a)'));
    expect(start).toBeGreaterThanOrEqual(0);
    expect(known).toBeGreaterThan(start);
    expect(judged).toBeGreaterThan(start);
    expect(judged).toBeLessThan(known);
  });
  it('is carried to the rider\'s start beside his facts and seed; the first where no word is given', () => {
    const facts = { score: 'S', recipes: 'R', lord: 'L' };
    expect(riderStartOf({ facts }, THREE.length)).toEqual({ ...facts, seed: THREE.length, chestChoice: FIRST_WORD });
    expect(riderStartOf({ facts, chestChoice: LAST_WORD }, THREE.length)).toEqual({ ...facts, seed: THREE.length, chestChoice: LAST_WORD });
  });
});

describe('the proof\'s rider on a chest\'s choice, by his own text', () => {
  it('sends his own answer and its place where he is told nothing, or told the first', async () => {
    expect(await sent(undefined, THREE, THREE[0]!)).toEqual([at(THREE[0]!, THREE)]);
    expect(await sent(FIRST_WORD, THREE, THREE[0]!)).toEqual([at(THREE[0]!, THREE)]);
  }, READS_MS);

  it('told the last, sends the last change on show and its place: another card than the first is pressed', async () => {
    const [answer] = await sent(LAST_WORD, THREE, THREE[0]!);
    expect(answer).toEqual(at(THREE.at(-1)!, THREE));
    expect(answer!.position).toBe(THREE.length - THREE.slice(0, 1).length);
    const pair = THREE.slice(0, 2);
    expect(await sent(LAST_WORD, pair, pair[0]!)).toEqual([at(pair.at(-1)!, pair)]);
  }, READS_MS);

  it('told the last on a chest of one change, sends that one; and an answer of no change stays no change', async () => {
    const one = THREE.slice(0, 1);
    expect(await sent(LAST_WORD, one, one[0]!)).toEqual([at(one[0]!, one)]);
    expect(await sent(LAST_WORD, THREE, null)).toEqual([at(null, THREE)]);
  }, READS_MS);

  it('told the last and then started anew with no word, answers the first again', async () => {
    await sent(LAST_WORD, THREE, THREE[0]!);
    expect(await sent(undefined, THREE, THREE[0]!)).toEqual([at(THREE[0]!, THREE)]);
  }, READS_MS);

  it('leaves an answer that is no chest\'s choice as the rider gave it', async () => {
    const r = await rider();
    const collect: Answer = { type: 'prompt', prompt: 'chestCollect' };
    state = { answers: [collect], run: { overlay: { kind: 'chest', choices: THREE } } };
    r.start({ chestChoice: LAST_WORD });
    expect(r.ride(THREE.length).inputs).toEqual([collect]);
  }, READS_MS);
});

describe('a ride\'s count of its chest\'s choices (each route of the record: chestChoices)', () => {
  /** The controls of a chest's choice with so many cards on show, and its Not now. */
  const shown = (cards: number): { id: string }[] => [...Array.from({ length: cards }, (_, at) => ({ id: SEAM.controls.card(at) as string })), { id: SEAM.controls.notNow as string }];
  const none = (): { pressed: number; more: number; notFirst: number } => ({ pressed: [].length, more: [].length, notFirst: [].length });
  const choice = (position: number): { type: string; prompt: string; position: number } => ({ type: 'prompt', prompt: 'chestChoice', position });
  const FIRST = [].length;

  it('counts a choice of one card as pressed, and neither as one of more cards nor as not the first', () => {
    const one = shown([FIRST].length);
    expect(countChestChoice(none(), choice(FIRST), one)).toEqual({ ...none(), pressed: one.length - [SEAM.controls.notNow].length });
  });
  it('counts a choice of more cards answered by the first as one of more, and by the last as not the first too', () => {
    const two = shown([FIRST, FIRST].length);
    const cards = two.filter((c) => SEAM.controls.isCard(c.id)).length;
    const count = none();
    countChestChoice(count, choice(FIRST), two);
    expect(count).toEqual({ pressed: 1, more: 1, notFirst: none().notFirst });
    countChestChoice(count, choice(cards - 1), two);
    expect(count).toEqual({ pressed: 2, more: 2, notFirst: 1 });
  });
  it('counts no answer that is no chest\'s choice, and a Not now as pressed and not as another card', () => {
    const two = shown([FIRST, FIRST].length);
    const count = none();
    countChestChoice(count, { type: 'pick', position: 1 }, two);
    countChestChoice(count, { type: 'prompt', prompt: 'chestCollect' }, two);
    expect(count).toEqual(none());
    countChestChoice(count, choice(-1), two);
    expect(count).toEqual({ pressed: 1, more: 1, notFirst: none().notFirst });
  });
});

// MEASURED on main 567ee9a4, Dec 11, 2026, 6:37 AM MT (--live --level LA1.1 --seeds 5 --chest-choice last, phone
// upright, keys): a chest of three changes on the moment choice_many_scrolling, the page's list of controls
// giving the third card as not enabled. The proof presses no control the page says takes no press, so it
// pressed nothing, step after step, and then said "The page does not take the rider's ... (pressed 601 times".
describe('what the proof says when a rider\'s answer stands unanswered step after step (stallWords)', () => {
  const answer = [{ type: 'prompt', prompt: 'chestChoice', choice: 'a-change', position: 2 }];
  const screen = { id: SEAM.screens.chest as string, moment: 'a-moment' };
  const again = SEAM.controls.card(answer[0]!.position).length;
  const step = again + again;
  const list = [{ id: SEAM.controls.card(0) as string, enabled: true }, { id: SEAM.controls.card(answer[0]!.position) as string, enabled: false }, { id: SEAM.controls.notNow as string, enabled: true }];

  it('of an answer it pressed: the page does not take it, so many times pressed', () => {
    const said = stallWords({ inputs: answer, screen, again, step, waited: null }) as string;
    expect(said).toContain('does not take');
    expect(said).toContain(`pressed ${again} times`);
    expect(said).toContain(JSON.stringify(answer));
    expect(said).toContain(`step ${step}`);
  });
  it('of an answer whose control the page gives as not enabled: that nothing was pressed, the control, the moment and the page\'s list', () => {
    const said = stallWords({ inputs: answer, screen, again, step, waited: { id: list[1]!.id, controls: list } }) as string;
    expect(said).not.toContain('does not take');
    expect(said).not.toMatch(/pressed \d+ times/);
    expect(said).toContain('nothing was pressed');
    expect(said).toContain(`${list[1]!.id} not enabled`);
    expect(said).toContain(`${screen.id}/${screen.moment}`);
    expect(said).toContain(list[0]!.id);
    expect(said).toContain(JSON.stringify(answer));
    expect(said).toContain(`step ${step}`);
  });
  it('of an answer whose control is not in the page\'s list at all: that it is not there', () => {
    const said = stallWords({ inputs: answer, screen, again, step, waited: { id: SEAM.controls.collect as string, controls: list } }) as string;
    expect(said).toContain('nothing was pressed');
    expect(said).toContain(`${SEAM.controls.collect} not there`);
  });
});
