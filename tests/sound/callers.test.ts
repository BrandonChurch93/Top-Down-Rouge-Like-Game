// The lines of the pairing that only the app or the scene can send, and that no call of the app sends: a made
// list that only falls (the map's row O361, the cues that wait on the app and the scene; SIGNS A's F1 of Dec 5,
// 2026, 5:39 AM MT: "thirteen cues of the shows have a row of the pairing and no sender").
//
// tests/sound/owed.json holds the lines of the rules that no ride asks for. A line of an `app.` trigger or of a
// `scene.` trigger is asked for by no ride at all: the rules do not send it. The app's core sends it, by a call
// of the sitting's count (src/sound/session.ts): `app(move, key)` for a move of the app, `scene(signals)` for
// what the level's scene hands out (`takeSignals()`). So this file reads the calls, and the app's own account.
//
// THE READ. Every .ts and .tsx file under src/ outside src/sound is read as text (no file of another owner is
// moved). A call of the app is `.app('<move>')` or `.app('<move>', <key>)`: the move is the trigger's name after
// `app.`; a key written as a string is that key; a key written any other way is told only when the app runs, and
// is taken as any key of that move. A call of the scene is `.scene(` with `takeSignals()` in its brackets: the
// scene's keys are told only when it runs, so one such call is taken as every line of the scene.
//
// THE APP'S ACCOUNT (the map's row O2760: the core sends most lines of the app by no `.app(` at all, but through
// the app's map of its presses, deeds and screens, src/app/sound-signals.ts, handed `sounds.signal`; read as the
// text `.app(` alone, the list named 81 lines of the app as sent by no call though the core sent them). A line
// of the app is called too where the app's own account names it as sent: `linesSentHere()` (the map's) and
// `SENT_BY_THE_CORE` (the core's own words), each by the line's name, the trigger, a space, the key. The proof
// that the core does send what its account names is a test of the app's (src/sound/lines.ts, its head):
// tests/app/sound-lines.test.ts rides the real core down its roads and names what stays unsent; tests/app/
// sound-signals.test.ts holds that every line is sent by the map, sent by the core, or named as not sent yet.
// THE RIDE HERE is a short one, the tie of the account to the core on this side: the real core, handed a count
// that keeps what it is sent, made and stepped once; what it sends is named by the account and is not listed.
//
// PICK (the plan names no way to hold a call of the app to the pairing; game-plan/SOUND.md section 5.3 names the
// triggers only): a read of the source and of the app's account, with one short ride, not the app's roads ridden
// again (88 s alone on main 567ee9a4, Dec 11, 2026). It is the reading easiest to undo: a ride of the app's
// roads that counts what the sitting was asked would take the read's place and the list would stand.
// WHAT IT DOES NOT HOLD: a move handed to `.app(` in a name and not in a string is not seen, so its lines would
// stay listed though they are sent; a call that is written and never reached counts as a sender; and a line the
// account names as sent that no road of the core reaches counts as sent (tests/app/sound-lines.test.ts names
// those, each with why: on main 567ee9a4 `app.resultsLine won` and `app.screen ending`).
//
// The list is made with
//   SOUND_CALLS_WRITE=1 npx vitest run tests/sound/callers.test.ts
// which only lowers it: a line that would be added is told and nothing is written. (A new line of the pairing
// that waits on the app is added by removing the file and writing it anew: the diff shows it.)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { SENT_BY_THE_CORE, linesSentHere } from '../../src/app/sound-signals';
import { ANY, CUE_IDS, SoundSession, TRIGGER_NAMES, linesFrom, pairing, sourceOf, unsent } from '../../src/sound/index';
import type { Pair, Signal, TriggerSource } from '../../src/sound/index';
import { referenceSize, referenceWindow } from '../../src/ui/window-rule';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { BED_SEEDS } from './ride';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const LIST_FILE = join(import.meta.dirname, 'owed-calls.json');
const NOTE = 'The lines of the pairing (cue, trigger, key) of a trigger of the app or of the scene that no call under src/ outside src/sound sent when this list was made: `app` by a call .app(move, key) of the sitting\'s count or by the app\'s own account of what it sends (src/app/sound-signals.ts: linesSentHere, SENT_BY_THE_CORE), `scene` by a call .scene(...takeSignals()). Read from the source and from that account by tests/sound/callers.test.ts; the app\'s roads are ridden by tests/app/sound-lines.test.ts, not here. Made by SOUND_CALLS_WRITE=1 npx vitest run tests/sound/callers.test.ts, never by hand; the lists may only fall.';

const SRC = join(ROOT, 'src');
const OWN = join(SRC, 'sound');
const APP_PREFIX = 'app.';
/** The sources that are not the rules': a line of theirs is sent by a call, not by a ride. */
const CALLERS = (['app', 'scene'] satisfies TriggerSource[]);
type Caller = (typeof CALLERS)[number];

interface Source { file: string; text: string }

/** Every .ts and .tsx file under a folder, the sound's own folder left out, by its path from the root. */
function sourcesUnder(dir: string): Source[] {
  const out: Source[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (path === OWN) continue;
    if (entry.isDirectory()) out.push(...sourcesUnder(path));
    else if (/\.tsx?$/.test(entry.name)) out.push({ file: relative(ROOT, path), text: readFileSync(path, 'utf8') });
  }
  return out;
}

interface AppCall { file: string; move: string; /** The key as written, or null where it is told only when the app runs. */ key: string | null }
interface Calls { app: AppCall[]; scene: string[]; /** The lines the app's account names as sent, each by its name: the trigger, a space, the key. */ said: string[] }

const APP_CALL = /\.app\(\s*(['"`])([A-Za-z]+)\1\s*(?:,\s*([^)]*?))?\s*\)/g;
const KEY_AS_WRITTEN = /^(['"`])([^'"`]*)\1$/;
const SCENE_CALL = /\.scene\([^)]*takeSignals\(\)/g;

/** A line's name, as the app's account writes it (src/app/sound-signals.ts, lineName): the trigger, a space, the key. */
const nameOf = (pair: { trigger: string; key: string }): string => `${pair.trigger} ${pair.key}`;

/** The calls the sources hold: of the app (a move that is a trigger of the app), of the scene; and what an account of the app names as sent. */
function callsIn(sources: readonly Source[], said: readonly string[] = []): Calls {
  const calls: Calls = { app: [], scene: [], said: [...said] };
  for (const { file, text } of sources) {
    for (const found of text.matchAll(APP_CALL)) {
      const move = found[2]!;
      if (!(TRIGGER_NAMES as readonly string[]).includes(APP_PREFIX + move)) continue;
      const key = found[3] === undefined ? '' : (KEY_AS_WRITTEN.exec(found[3].trim())?.[2] ?? null);
      calls.app.push({ file, move, key });
    }
    if (SCENE_CALL.test(text)) calls.scene.push(file);
    SCENE_CALL.lastIndex = 0;
  }
  return calls;
}

const lineOf = (cue: string, pair: Pair) => `${cue} ${pair.trigger} ${pair.key}`;
/** A key no line of the pairing has: a word of the red controls. */
const NO_KEY = 'noSuchKey';

/** Is a line of the pairing sent by one of the calls. */
function called(pair: Pair, calls: Calls): boolean {
  if (sourceOf(pair.trigger) === 'scene') return calls.scene.length > 0;
  if (calls.said.includes(nameOf(pair))) return true;
  return calls.app.some((call) => APP_PREFIX + call.move === pair.trigger && (call.key === null || pair.key === ANY || call.key === pair.key));
}

/** The lines of a caller in the pairing's order, each with its pair. */
const linesOf = (caller: Caller): { line: string; pair: Pair }[] =>
  CUE_IDS.flatMap((cue) => pairing[cue]!.filter((pair) => sourceOf(pair.trigger) === caller).map((pair) => ({ line: lineOf(cue, pair), pair })));

/** The lines of each caller that no call sends. */
const uncalled = (calls: Calls): Record<Caller, string[]> =>
  Object.fromEntries(CALLERS.map((caller) => [caller, linesOf(caller).filter(({ pair }) => !called(pair, calls)).map(({ line }) => line)])) as Record<Caller, string[]>;

const sources = sourcesUnder(SRC);
/** The app's own account of what it sends: the map's lines and the core's own words. */
const ACCOUNT = [...new Set([...linesSentHere(), ...SENT_BY_THE_CORE])];
const calls = callsIn(sources, ACCOUNT);
const owedNow = uncalled(calls);

type Lists = Record<Caller, string[]>;
const readLists = (): Lists => {
  const read = existsSync(LIST_FILE) ? (JSON.parse(readFileSync(LIST_FILE, 'utf8')) as Partial<Lists>) : {};
  return Object.fromEntries(CALLERS.map((caller) => [caller, read[caller] ?? []])) as Lists;
};

describe('the calls of the app and of the scene, read from the source', () => {
  it('reads the source outside the sound\'s folder and finds the app\'s calls, each a move of the app', () => {
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.some(({ file }) => file.startsWith(relative(ROOT, OWN)))).toBe(false);
    expect(calls.app.length, 'no call of the app is found: the read has lost its sender').toBeGreaterThan(0);
    for (const call of calls.app) expect(sourceOf(TRIGGER_NAMES.find((name) => name === APP_PREFIX + call.move)!), call.file).toBe('app');
    const said = new Set(calls.app.map((call) => `${call.move}${call.key === '' ? '' : call.key === null ? ' (a key told at run time)' : ` ${call.key}`}`));
    console.log(`sound calls: ${sources.length} files of src read; ${calls.app.length} calls of the app in ${new Set(calls.app.map((call) => call.file)).size} files (${[...said].join(', ')}); ${calls.said.length} lines named as sent by the app's account; ${calls.scene.length} calls of the scene`);
  });

  it('red control: a call written makes its lines called, and no other; a key told at run time takes every key of its move', () => {
    const none = uncalled(callsIn([]));
    for (const caller of CALLERS) expect(none[caller], caller).toEqual(linesOf(caller).map(({ line }) => line));
    const app = linesOf('app');
    expect(app.length).toBeGreaterThan(0);
    /** A move of the app with lines of more than one key: a call with one key takes one line, a call with a name all. */
    const keyed = app.find(({ pair }) => pair.key !== '' && pair.key !== ANY && app.some((other) => other.pair.trigger === pair.trigger && other.pair.key !== pair.key && other.pair.key !== ANY));
    expect(keyed, 'no move of the app has lines of two keys').toBeDefined();
    const move = keyed!.pair.trigger.slice(APP_PREFIX.length);
    const sameMove = app.filter(({ pair }) => pair.trigger === keyed!.pair.trigger).map(({ line }) => line);
    const one = uncalled(callsIn([{ file: 'a made file', text: `sounds.app('${move}', '${keyed!.pair.key}');` }]));
    const gone = none.app.filter((line) => !one.app.includes(line));
    expect(gone.length).toBeGreaterThan(0);
    for (const line of gone) expect(sameMove).toContain(line);
    expect(gone).toContain(keyed!.line);
    expect(gone.length).toBeLessThan(sameMove.length);
    expect(one.scene).toEqual(none.scene);
    const any = uncalled(callsIn([{ file: 'a made file', text: `sounds.app('${move}', key);` }]));
    expect(none.app.filter((line) => !any.app.includes(line))).toEqual(sameMove);
    // A word that is no move of the app is no call of it; the scene's call takes the scene's lines and no other.
    expect(uncalled(callsIn([{ file: 'a made file', text: 'other.app(\'noSuchMove\');' }]))).toEqual(none);
    const scene = uncalled(callsIn([{ file: 'a made file', text: 'sounds.scene(view.takeSignals());' }]));
    expect(scene.scene).toEqual([]);
    expect(scene.app).toEqual(none.app);
  });

  it('the app\'s account names lines of the app in the pairing, and no other word', () => {
    const names = linesFrom('app').map(nameOf);
    expect(ACCOUNT.length).toBeGreaterThan(0);
    for (const name of ACCOUNT) expect(names, 'a line the account names as sent is no line of the app in the pairing or the ends').toContain(name);
  });

  it('red control: a line the account names as sent is called by its name, under every cue of that name, and no other', () => {
    const none = uncalled(callsIn([]));
    const app = linesOf('app');
    /** A name of two lines: two cues fire on one trigger and key. */
    const shared = app.find(({ line, pair }) => app.some((other) => other.line !== line && nameOf(other.pair) === nameOf(pair)));
    expect(shared, 'no two cues of the app share a trigger and a key').toBeDefined();
    const sameName = app.filter(({ pair }) => nameOf(pair) === nameOf(shared!.pair)).map(({ line }) => line);
    const one = uncalled(callsIn([], [nameOf(shared!.pair)]));
    expect(none.app.filter((line) => !one.app.includes(line))).toEqual(sameName);
    expect(sameName.length).toBeLessThan(app.length);
    expect(one.scene).toEqual(none.scene);
    // A name that is no line of the pairing calls nothing.
    expect(uncalled(callsIn([], [`${shared!.pair.trigger} ${NO_KEY}`]))).toEqual(none);
  });
});

/** A count of the sound that keeps what it was sent: the one the real core is handed (`CoreOptions.sounds`). */
class Heard extends SoundSession {
  readonly sent: Signal[] = [];
  override signal(signal: Signal): ReturnType<SoundSession['signal']> {
    this.sent.push(signal);
    return super.signal(signal);
  }
}

/** The lines of the app that a signal sent fits (src/sound/lines.ts, `unsent`: the others), each as the list writes it and by its name. */
function fitted(sent: readonly Signal[]): { line: string; name: string }[] {
  const left = new Set(unsent('app', sent).map(nameOf));
  return linesOf('app').filter(({ pair }) => !left.has(nameOf(pair))).map(({ line, pair }) => ({ line, name: nameOf(pair) }));
}

describe('the real core, heard (the map\'s row O2760): what it sends does not wait on a call', () => {
  // The core is made as tests/sound/session.test.ts makes it, and stepped once: the Title stands, and the core
  // tells the sound of it. Nothing is played: the count is the sitting's, no engine is made.
  const ref = referenceSize('computer');
  const heard = new Heard();
  const core = createCore({ window: referenceWindow('wide', { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt }), seed: BED_SEEDS[0]!, sounds: heard });
  core.step();

  it('the core made and stepped once sends a line of the app, and every signal it sends is a line of the app', () => {
    expect(heard.sent.length).toBeGreaterThan(0);
    for (const signal of heard.sent) expect(sourceOf(signal.trigger), `${signal.trigger} ${signal.key}`).toBe('app');
    expect(fitted(heard.sent).length).toBeGreaterThan(0);
    expect(unsent('app', heard.sent).length).toBeLessThan(linesFrom('app').length);
  });

  it('every line the core sent is named as sent by the app\'s account', () => {
    for (const { name } of fitted(heard.sent)) expect(ACCOUNT, name).toContain(name);
  });

  // Under the switch the list is written anew further down: it is read against the ride in the run after.
  if (!process.env.SOUND_CALLS_WRITE) {
    it('no line the core sent is listed as waiting on a call', () => {
      const listed = readLists();
      const faults = fitted(heard.sent).map(({ line }) => line).filter((line) => listed.app.includes(line));
      expect(faults, `lines tests/sound/owed-calls.json lists as sent by no call, sent by the real core here:\n${faults.join('\n')}\n`).toEqual([]);
    });
  }
});

describe('the lines that wait on a call of the app or of the scene, as an owed list that only falls', () => {
  if (process.env.SOUND_CALLS_WRITE) {
    it('writes tests/sound/owed-calls.json anew, and only lower', () => {
      if (existsSync(LIST_FILE)) {
        const old = readLists();
        const added = CALLERS.flatMap((caller) => owedNow[caller].filter((line) => !old[caller].includes(line)).map((line) => `${caller}: ${line}`));
        expect(added, `the list may only fall; these lines are sent by no call and were not listed (a call was dropped, or the pairing has a new line of the app or the scene: see the head of this file):\n${added.join('\n')}\n`).toEqual([]);
      }
      writeFileSync(LIST_FILE, `${JSON.stringify({ note: NOTE, ...owedNow }, null, 2)}\n`);
      expect(existsSync(LIST_FILE)).toBe(true);
    });
    return;
  }

  it('no line outside the list is without a call: no call of the app was dropped', () => {
    const listed = readLists();
    const faults = CALLERS.flatMap((caller) => owedNow[caller].filter((line) => !listed[caller].includes(line)).map((line) => `${caller}: ${line}`));
    expect(faults, `lines of the pairing that only the app or the scene can send, that no call sends and that tests/sound/owed-calls.json does not hold:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('no listed line is called, and each is a line of its caller: the list is lowered in the rev that brings the call', () => {
    const listed = readLists();
    const faults: string[] = [];
    for (const caller of CALLERS) {
      const all = linesOf(caller).map(({ line }) => line);
      for (const line of listed[caller]) {
        if (owedNow[caller].includes(line)) continue;
        faults.push(all.includes(line) ? `${caller}: ${line} is sent by a call now. Remove it from tests/sound/owed-calls.json.` : `${caller}: ${line} is no line of the pairing now. Remove it from tests/sound/owed-calls.json.`);
      }
      expect(listed[caller].length, caller).toBe(new Set(listed[caller]).size);
    }
    expect(faults, `the list is behind (SOUND_CALLS_WRITE=1 npx vitest run tests/sound/callers.test.ts lowers it):\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('says what is owed', () => {
    const listed = readLists();
    const said = CALLERS.map((caller) => {
      const triggers = new Map<string, number>();
      for (const line of listed[caller]) triggers.set(line.split(' ')[1]!, (triggers.get(line.split(' ')[1]!) ?? 0) + 1);
      return `${caller}: ${listed[caller].length} of ${linesOf(caller).length} lines wait on a call (${[...triggers].map(([trigger, n]) => `${trigger} ${n}`).join(', ') || 'none'})`;
    });
    console.log(`sound calls owed: ${said.join('; ')}`);
    for (const caller of CALLERS) expect(linesOf(caller).length, caller).toBeGreaterThan(0);
  });
});
