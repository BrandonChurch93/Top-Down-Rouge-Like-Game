// The rides of a judged set ridden by several processes at once: `node tools/judged.mjs --set <units> --jobs n`.
//
// A set rides one level after another in one process (tools/judged.mjs, ride): a ride, the ride played again
// from its file, its trace. Each is the work of one core, and what a ride comes to hangs on nothing but what
// it is asked: the level, the rider, the seed, the window, the build's name (MEASURED Dec 9, 2026: the same
// ride made by two processes and on two machines is the same file byte for byte). So the rides can be made by
// processes beside the command, and the command's own order of asking, keeping and passing over stays as it
// is: it asks the pool where it rode itself, and waits for the ride it would have ridden then.
//
//   ridePool    the rides asked, each ridden once by a hand of the pool, at most `jobs` at once; a ride asked
//               AHEAD (one the command will ask next if the one before lacks its view) waits behind every ride
//               that is asked for itself, and becomes one of those when the command does ask it
//   childHand   a hand: a process of the command itself (`--ride-hand`) that opens the rules once and rides
//               what it is sent, one ride at a time
//
// No number of the game is here: how many processes ride at once is the caller's word.
import { fork } from 'node:child_process';
import { at } from '../lib.mjs';

/**
 * The count `--jobs` names: a whole number from 1 up; with no word, 1 (the command rides in its own process).
 * @param {unknown} word the value of `--jobs`, or undefined where the word was not given
 */
export function jobsOf(word) {
  if (word === undefined) return 1;
  const n = Number(word);
  if (typeof word !== 'string' || !/^[0-9]+$/.test(word) || !Number.isSafeInteger(n) || n < 1) {
    throw new Error(`--jobs is a whole number from 1 up (how many processes ride at once), and "${String(word)}" was given.`);
  }
  return n;
}

/**
 * What a ride is known by in the pool: all it is asked. Two asks of the same key are one ride.
 * @param {{ level: string, rider: string, seed: number, window: string }} ask
 */
export function rideKey(ask) {
  return [ask.level, ask.rider, ask.seed, ask.window].join('\n');
}

/**
 * A hand: it rides one ride at a time and says whether it still can.
 * @typedef {{ ride: (ask: any) => Promise<any>, alive: () => boolean, close: () => void }} RideHand
 */

/**
 * A pool of hands that ride. `open()` gives a hand: `{ ride(ask): Promise<made>, alive(): boolean, close() }`.
 * A hand is opened when a ride waits and fewer than `jobs` are open, and kept for the rides after it.
 * @param {{ jobs: number, open: () => RideHand }} how
 */
export function ridePool({ jobs, open }) {
  if (!Number.isSafeInteger(jobs) || jobs < 1) throw new Error(`A pool rides with a whole number of hands from 1 up, and ${jobs} was given.`);
  /** @type {{ hand: RideHand, busy: boolean }[]} */
  const hands = [];
  /** @type {Map<string, { ask: any, ahead: boolean, state: string, promise: Promise<any>, resolve: (made: any) => void, reject: (e: unknown) => void }>} */
  const known = new Map();
  /** The rides that wait for a hand, in the order they were asked. */
  const waits = [];
  let closed = false;
  let ridden = 0;

  const drive = () => {
    while (!closed && waits.length > 0) {
      let seat = hands.find((h) => !h.busy);
      if (seat === undefined) {
        if (hands.length >= jobs) return;
        seat = { hand: open(), busy: false };
        hands.push(seat);
      }
      // A ride asked for itself goes before every ride asked ahead; among equals, the one asked first.
      const first = Math.max(0, waits.findIndex((e) => !e.ahead));
      const [entry] = waits.splice(first, 1);
      entry.state = 'rides';
      seat.busy = true;
      ridden += 1;
      const taken = seat;
      const ended = () => {
        entry.state = 'ended';
        taken.busy = false;
        if (!taken.hand.alive()) {
          const i = hands.indexOf(taken);
          if (i >= 0) hands.splice(i, 1);
        }
        drive();
      };
      Promise.resolve().then(() => taken.hand.ride(entry.ask)).then(
        (made) => { entry.resolve(made); ended(); },
        (e) => { entry.reject(e); ended(); },
      );
    }
  };

  return {
    /**
     * A ride: ridden once however often it is asked. `ahead: true` asks it before the command needs it: it waits
     * behind the rides asked for themselves, and a later ask without `ahead` makes it one of those.
     * The promise fails with the ride's own fault, where it is awaited; a ride nobody awaits fails unheard.
     * @param {{ level: string, rider: string, seed: number, window: string }} ask
     * @param {{ ahead?: boolean }} [how]
     * @returns {Promise<any>}
     */
    ask(ask, how = {}) {
      if (closed) throw new Error('The pool is closed: no ride is asked of it any longer.');
      const key = rideKey(ask);
      const was = known.get(key);
      if (was !== undefined) {
        if (how.ahead !== true) was.ahead = false;
        return was.promise;
      }
      const entry = { ask, ahead: how.ahead === true, state: 'waits', promise: null, resolve: null, reject: null };
      entry.promise = new Promise((resolve, reject) => { entry.resolve = resolve; entry.reject = reject; });
      // A ride asked ahead and never awaited must not end the command by its fault alone.
      entry.promise.catch(() => {});
      known.set(key, entry);
      waits.push(entry);
      drive();
      return entry.promise;
    },
    /** How many rides were given to a hand so far, and how many hands are open. */
    counts() {
      return { ridden, hands: hands.length, waits: waits.length };
    },
    /** The end: every hand is closed; a ride that still waits is never ridden. */
    close() {
      closed = true;
      waits.length = 0;
      for (const seat of hands) seat.hand.close();
      hands.length = 0;
    },
  };
}

/**
 * A hand of the pool: a process of `tool` started with `words`, which rides what it is sent (a message
 * `{ ask }`) and answers `{ made }` or `{ error }`; the answers are passed as the structured clone of what the
 * process made, so a number, a missing field and a list stay what they were.
 * @param {string} tool the command's file, from the repo's root
 * @param {string[]} words the words that make it a hand
 */
export function childHand(tool, words) {
  const child = fork(at(tool), words, { cwd: at('.'), serialization: 'advanced', stdio: ['ignore', 'ignore', 'pipe', 'ipc'] });
  let open = null;
  let gone = null;
  let errors = '';
  child.stderr.on('data', (chunk) => { errors = (errors + String(chunk)).slice(-2000); });
  const end = (why) => {
    if (gone === null) gone = why;
    const waiting = open;
    open = null;
    if (waiting !== null) {
      const last = errors.trim().split('\n').at(-1) ?? '';
      waiting.reject(new Error(`A process that rode for the set ended before its ride did (${why})${last ? `: ${last}` : ''}`));
    }
  };
  child.on('error', (e) => end(String(e.message ?? e)));
  child.on('exit', (code, signal) => end(signal ? `signal ${signal}` : `exit code ${code}`));
  child.on('message', (answer) => {
    const waiting = open;
    open = null;
    if (waiting === null) return;
    if (answer && typeof answer.error === 'string') waiting.reject(new Error(answer.error));
    else waiting.resolve(answer.made);
  });
  return {
    ride(ask) {
      return new Promise((resolve, reject) => {
        if (gone !== null) { reject(new Error(`A process that rode for the set has ended (${gone}) and takes no ride.`)); return; }
        if (open !== null) { reject(new Error('A hand rides one ride at a time, and a second was sent before the first ended.')); return; }
        open = { resolve, reject };
        child.send({ ask });
      });
    },
    alive: () => gone === null,
    close() {
      if (gone === null) gone = 'closed';
      child.kill();
    },
  };
}
