// The views of the judged list (kit/07-QUALITY-BAR.md l.95 to l.110): a unit is judged on fixed stills and
// one fixed clip, set by name under the unit in config/showcase.json (`units.<id>.views`). This command
// takes a unit's id and writes a file for each of its views from the committed replay: a PNG a still, an
// MP4 the clip (four stills and a clip as the config holds a unit today: five files).
//
//   node tools/views.mjs <unit>                       the unit's views, to out/work/views/<unit>/
//   node tools/views.mjs <unit> --only still2,clip    these views only
//   node tools/views.mjs <unit> --views <file.json>   the views from a file of the same form as `views` in the
//                                                     config (a trial of views before they are set there)
//   node tools/views.mjs --moments <replay>           no browser: the moments of a replay a view can be set at,
//                                                     each with its second, the second of the fullest field,
//                                                     and every barrier that stands in it: the step it first
//                                                     stands after, what it is, the world tick of its raise
//   --out <dir>        another folder for the files
//   --fps N            the clip's pictures a second (default: one a step of the rules)
//   --keep-frames      keep the clip's pictures beside it (clip-frames/)
//   --gpu              draw on the graphics card, not in software
//
// A view of a run: the replay is loaded in the game's page at the view's window, stepped to the view's
// second, and the picture is the game's own (window.showcase.loadReplay, toTick, gamePng); every checkpoint
// passed on the way is compared with the file's. A view may name a screen and a moment in the place of a
// seed, a level and a second; it is opened as the walk opens it. The record is <out>/views.json.
//
// The command fails (exit 1) when a view is not set, when its replay is refused, not found or not committed,
// when the page does not meet the replay's checkpoints, or when a file could not be written.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, relative } from 'node:path';
import { args, at, mt, readJson, writeJson } from './lib.mjs';
import { ensureBuilt, launch, record, serveDist } from './browser.mjs';
import { SCROLLS, afterEndSaid, call, keepStill, loadRide, openGamePage, pageStorage, pngSize, sha256, stillBytes, turnBack, turnToEnd, turnedWords, wheelHand, windowsAsked } from './lib/game-page.mjs';
import { isRefusal, knownWords, openRules, readReplay } from './lib/replay-run.mjs';
import { refuseDataOnDisk } from './lib/judged-data.mjs';
import { raiseBook, raiseWords } from './lib/judged-ride.mjs';
import { SEAM, fingerDevice, fingerPress, stickRules, tapeOf } from './playproof.mjs';
import {
  CLIP, CONFIG, RIDE_ROUTE, clipPictures, configWindows, isCommitted, replayFitsWindow, replayMoments, replayOfView, roadLacks, secondOfStep, stepOfSecond,
  unitViews, viewFile, viewLacks, viewsOf,
} from './lib/views-read.mjs';

export const OUT = 'out/work/views';
const NEEDS = ['loadReplay', 'toTick', 'checkReplay', 'openScreen', 'screen', 'layout', 'run', 'gamePng', 'advance'];
const FRAMES = 'clip-frames';
/**
 * The clip's file: H.264 in an MP4, which plays in every browser the review page meets.
 * PICK (kit/07-QUALITY-BAR.md l.97 fixes a clip and names no file format): this one. The quality word below
 * is the encoder's own scale (lower is nearer the pictures); a picture with an odd side gets one line of
 * black, since this format holds even sides only. The pictures themselves are kept with --keep-frames.
 * ONE THREAD (`threads`, given to the clip and not to its source): a clip of the same pictures is the same
 * file whenever and wherever it is made. Left to itself the encoder works on as many pictures at once as the
 * machine has cores, and under a cap it shares the rate between them by how far each has come at that moment:
 * the machine's timing. MEASURED Dec 12, 2026 on the 1,200 pictures of the clip of screens-menus, the encoder
 * alone with these words: three runs gave three files (they part from picture 683 of the first two); held to
 * one thread, two runs gave one file (24,194,192 bytes), each in 216 s where the free run took 216 s (the
 * pictures come through the door no faster). PICK (an) (the lead's word, pr157 (4): "the stored rides and the film
 * stand on a ride being the same twice"; it names no way): one thread, for every clip, capped or not, so that
 * a clip is also the same on a machine of another count of cores. To undo: take the word from encoderWords;
 * every kept clip made since is then another file again.
 */
export const ENCODER = { program: 'ffmpeg', codec: 'libx264', threads: '1', pixels: 'yuv420p', quality: '18', even: 'pad=ceil(iw/2)*2:ceil(ih/2)*2', picture: 'png', door: 'image2pipe' };

/**
 * A clip is made to be kept, and no file as large as repo.maxFileMb of the config is kept (tools/keep.mjs,
 * tooLarge). The quality word alone names no size: the clip of the look sample on the upright phone, 20 s of
 * a crowded field, came to 60,012,201 bytes where 52,428,800 is refused (the capture report of Dec 10, 2026).
 * So the encoder is also given the most bits a second it may spend (clipCap): where the pictures are cheap the
 * quality word rules as before, where they are dear the rate does, and the clip stays under the limit.
 * PICK (no line of the kit names how a clip is held under the limit): the rate, since it leaves the clip's
 * length, its pictures a second and its window as the config holds them. To undo: give writeClip no `under`.
 * `share` is the part of the limit the rate aims at (the rest is the file's own table and the encoder's slack);
 * `bufferSeconds` is the time over which the encoder may even its rate out. Both are bounds of this tool and
 * no number of the game.
 */
export const CLIP_CAP = { share: 0.9, bufferSeconds: 1, rate: '-maxrate', buffer: '-bufsize' };

/** The bytes at which a file is as large as `maxFileMb` (MiB, as tools/keep.mjs reads it). */
export function fileLimit(maxFileMb) {
  if (!(maxFileMb > 0)) throw new Error(`repo.maxFileMb is a size above 0, got ${maxFileMb}.`);
  return maxFileMb * 2 ** 20;
}

/**
 * The cap of a clip that must stay under `bytes` and whose ride takes `seconds`: { bytes, bitsASecond,
 * bufferBits }. The encoder spends at most its rate times the clip's time, and its buffer once more, so the
 * rate is reckoned over the ride's seconds and the buffer's together. A hand held by the recorder (HAND_HELD)
 * adds pictures that are the same picture again and cost next to nothing; a clip that comes out as large as
 * the limit all the same is refused by writeClip, by name.
 * @param {number} bytes @param {number} seconds
 */
export function clipCap(bytes, seconds) {
  if (!(bytes > 0)) throw new Error(`A clip's limit is a size above 0, got ${bytes}.`);
  if (!(seconds > 0)) throw new Error(`A clip's length is above 0, got ${seconds}.`);
  const bitsASecond = Math.floor((CLIP_CAP.share * bytes * 8) / (seconds + CLIP_CAP.bufferSeconds));
  if (bitsASecond < 1) throw new Error(`A clip of ${seconds} s cannot be held under ${bytes} bytes.`);
  return { bytes, bitsASecond, bufferBits: Math.max(1, Math.floor(bitsASecond * CLIP_CAP.bufferSeconds)) };
}

/** The cap of a clip of `seconds` of a ride under the config's own limit of a kept file. */
export function keptClipCap(seconds) {
  return clipCap(fileLimit(readJson(CONFIG).repo.maxFileMb), seconds);
}

/** What a clip says of its cap; nothing where it had none. */
export function capWords(r) {
  return Number.isInteger(r?.capBitsASecond) ? `, held to ${r.capBitsASecond} bits a second at most so that it stays under the ${r.capBytes} bytes of repo.maxFileMb` : '';
}

const list = (value) => (typeof value === 'string' ? value.split(',').map((s) => s.trim()).filter(Boolean) : null);
const fileHash = (path) => sha256(readFileSync(at(path)));
/** The name of a clip's picture in its folder, by its place in the clip from 0. */
const frameName = (k) => `frame-${String(k).padStart(5, '0')}.png`;
const FRAME_NAMES = 'frame-%05d.png';

/** Whether the machine has the encoder; the words of its version when it has. */
export function encoderFound() {
  const r = spawnSync(ENCODER.program, ['-version'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split('\n')[0] : null;
}

/**
 * The encoder's words for a clip. `from` is where its pictures come from: `{ folder }`, the files of a folder
 * under the names above, or `{ door: true }`, one picture after another through the encoder's own door (its
 * standard input). After the source the words are the same, so the clip is the same (held by
 * tests/capture/clip-encode.test.ts). `cap` (none: the quality word alone): the most bits a second (clipCap).
 * @param {{ folder?: string, door?: boolean }} from @param {number} fps @param {string} file
 * @param {{ bitsASecond: number, bufferBits: number } | null} [cap]
 */
export function encoderWords(from, fps, file, cap = null) {
  const source = typeof from?.folder === 'string' ? ['-start_number', '0', '-i', at(from.folder, FRAME_NAMES)]
    : from?.door === true ? ['-f', ENCODER.door, '-c:v', ENCODER.picture, '-i', '-'] : null;
  if (source === null) throw new Error('The encoder\'s pictures come from a folder or the door.');
  return ['-y', '-loglevel', 'error', '-framerate', String(fps), ...source,
    '-vf', ENCODER.even, '-c:v', ENCODER.codec, '-threads', ENCODER.threads, '-pix_fmt', ENCODER.pixels, '-crf', ENCODER.quality,
    ...(cap === null ? [] : [CLIP_CAP.rate, String(cap.bitsASecond), CLIP_CAP.buffer, String(cap.bufferBits)]), '-movflags', '+faststart', at(file)];
}

/**
 * The time a clip holds a Level Up hand. The rider of a judged ride picks at once: in the clip of land-1 his
 * hand stood 21 pictures of 1,200 (0.35 s; the capture report of Dec 6, 2026, 1:56 PM MT), and no eye reads a
 * hand in that. The time is the ruling's, a property of the recorder and no number of the game: nothing of the
 * ride moves by it, the replay is played as it is.
 * PICK (the ruling names the hand and the time, not what becomes of the clip's length): the stretch of the ride
 * a clip shows stays the config's (`second`, `lengthSeconds`), and the held pictures are ADDED, so a clip with
 * a hand held plays longer than its stretch by them; so no rule of the judged list that reckons with the
 * clip's stretch moves (tools/lib/judged-find.mjs). To undo: give writeClip the ride's count again.
 * PICK (the ruling says "a hand"): the Level Up hand alone, as the page names it (ClockNow.handNo,
 * src/capture/game-interface.ts); a chest's screens are not held.
 */
export const HAND_HELD = {
  seconds: 2.5,
  said: 'the lead\'s ruling of Dec 6, 2026, 2:14 PM MT ("the recorder holds a hand a named time, 2.5 s, said in the caption of the clip; a clip shows the read of a player, not of the bot")',
};

/** The pictures a held hand stands in a clip of `fps` pictures a second. */
export function heldCount(fps) {
  if (!(fps > 0)) throw new Error(`A clip's picture rate is above 0, got ${fps}.`);
  return Math.max(1, Math.round(HAND_HELD.seconds * fps));
}

/**
 * The pictures of a clip with its hands held. `look(j)` draws the j-th picture of the ride's stretch and
 * gives { png, hand, step }: the picture's bytes, the name of the hand that stands open on it (null for
 * none) and the ride's step. `picture(k)` gives the clip's k-th picture, and null after its last: the ride's
 * pictures in their order, each drawn once, and where a hand stood fewer than `hold` pictures before it
 * closed (or before another opened, or before the stretch ended) its last picture again until it has stood
 * `hold`. `held` lists each hand held: { hand, step, stood, added }.
 * @param {{ count: number, hold: number, look: (j: number) => Promise<{ png: Buffer, hand: string | null, step: number }> }} ask
 */
export function heldSource(ask) {
  const { count, hold, look } = ask;
  if (!Number.isInteger(count) || count < 1) throw new Error(`the count of a clip's pictures is a whole number above 0, got ${count}`);
  if (!Number.isInteger(hold) || hold < 1) throw new Error(`the pictures a clip may hold a hand are a whole number above 0, got ${hold}`);
  const held = [];
  /** The pictures to give before the next is drawn. */
  const waiting = [];
  /** The hand that stands on the last picture given, with its pictures so far. */
  let stands = null;
  let next = 0;
  let given = 0;
  const close = () => {
    if (stands === null) return;
    const added = hold - stands.stood;
    if (added > 0) {
      held.push({ hand: stands.hand, step: stands.step, stood: stands.stood, added });
      for (let i = 0; i < added; i++) waiting.push(stands.png);
    }
    stands = null;
  };
  return {
    held,
    /** How many pictures of the ride were drawn so far. */
    drawn: () => next,
    /** @param {number} k the clip's picture asked, in its order from 0 */
    async picture(k) {
      if (k !== given) throw new Error(`a clip's pictures are asked in their order: picture ${k} is asked where ${given} is next`);
      given += 1;
      if (waiting.length === 0 && next < count) {
        const seen = await look(next);
        if (!seen || !(seen.png instanceof Uint8Array)) throw new Error(`the ride gave no picture ${next}`);
        next += 1;
        if (stands !== null && seen.hand !== stands.hand) close();
        if (seen.hand !== null && seen.hand !== undefined) stands = { hand: seen.hand, step: seen.step, stood: (stands?.stood ?? 0) + 1, png: seen.png };
        waiting.push(seen.png);
        // The stretch's last picture: a hand still open on it is held as one that closed.
        if (next === count) close();
      }
      return waiting.length === 0 ? null : waiting.shift();
    },
  };
}

/**
 * The pictures of a clip of a route (tools/lib/views-read.mjs, CLIP_ROUTES): each menu of the route drawn once
 * and held `hold` pictures, its lead control pressed after them, and from the picture on which a run stands
 * the level, a step a picture, until the clip holds `count`. `look()` draws the page as it stands and gives
 * { png, screen: { id, moment }, step }: `step` is the run's step, null while no run stands. `press(screen)`
 * presses the lead of a menu and gives the control's id; `advance()` steps the run once. `picture(k)` gives
 * the clip's k-th picture and null after its last. `walked` lists the menus: { screen, moment, pictures,
 * pressed }; `level()` gives { pictures, firstStep, lastStep } of the level's part (null before it).
 * Refused: a route that reaches no level in `most` presses, a press after which the same screen and moment
 * stand, and a route whose menus leave no picture for the level.
 * `ride` (none: nothing is steered): the tape of a ride the level is ridden by, and the device that gives it:
 * { steers: [{ tick, x, y }], picks: [{ tick, position }], runs(screen), steer(x, y), pick(position) }. A
 * steering is given when the run stands at its tick, before that step is taken, as the play proof gives a
 * tape (tools/playproof.mjs, playRoute); the last heading stands. `look()` then also gives `hand`: the name of
 * the Level Up hand open on the picture (null for none). A hand stands to the rider's tick, is then held on
 * its last picture, with no step, until it has stood `handHold` pictures (HAND_HELD; default: `hold`), and is
 * picked as the rider picked it (the first card where his ride had no such hand); the heading is given again
 * when the ride shows. A screen of the level that is neither the ride (`runs`) nor a hand is refused by name.
 * `ridden()` gives { steers, picks, hands: [{ hand, step, stood, added, pickedAt, position }] }.
 * @param {{ count: number, hold: number, handHold?: number, most: number, look: () => Promise<{ png: Buffer, screen: { id: string, moment: string }, step: number | null, hand?: string | null }>, press: (screen: { id: string, moment: string }) => Promise<string>, advance: () => Promise<void>, ride?: { steers: { tick: number, x: number, y: number }[], picks: { tick: number, position: number }[], runs: (screen: { id: string, moment: string }) => boolean, steer: (x: number, y: number) => Promise<void>, pick: (position: number) => Promise<void> } | null }} ask
 */
export function routeSource(ask) {
  const { count, hold, most, look, press, advance, ride = null } = ask;
  const handHold = ask.handHold ?? hold;
  if (!Number.isInteger(count) || count < 1) throw new Error(`the count of a clip's pictures is a whole number above 0, got ${count}`);
  if (!Number.isInteger(hold) || hold < 1) throw new Error(`the pictures a clip may hold a menu are a whole number above 0, got ${hold}`);
  if (!Number.isInteger(handHold) || handHold < 1) throw new Error(`the pictures a clip may hold a hand are a whole number above 0, got ${handHold}`);
  if (!Number.isInteger(most) || most < 1) throw new Error(`the most presses of a route are a whole number above 0, got ${most}`);
  const walked = [];
  const waiting = [];
  let level = null;
  let given = 0;
  let made = 0;
  const said = (screen) => `${screen.id}/${screen.moment}`;
  // The ride of the level (`ride`): the tape's steerings in their order, the heading that stands, whether the
  // device holds it, the picks used, and the hand that stands open.
  let nextSteer = 0;
  let aim = { x: 0, y: 0 };
  let held = true;
  let picked = 0;
  let hand = null;
  const hands = [];
  /** The page as it was last seen in the level. */
  let last = null;
  /** What the rider's device does before the level's next step; true where the same picture is given again. */
  const rideOn = async () => {
    const step = level.lastStep;
    if (hand !== null) {
      // The finger leaves the stick for the hand: the heading is given again when the ride shows.
      held = false;
      const pick = ride.picks[picked] ?? null;
      // The hand stands to the rider's tick, as the play proof lets it (tools/playproof.mjs, playRoute).
      if (pick !== null && pick.tick > step) return false;
      if (hand.stood + hand.added < handHold) { hand.added += 1; return true; }
      hand.pickedAt = step;
      hand.position = pick?.position ?? 0;
      await ride.pick(hand.position);
      return false;
    }
    if (!ride.runs(last.screen)) throw new Error(`the level shows the screen ${said(last.screen)} at step ${step}, which a clip of a route has no action for`);
    while (nextSteer < ride.steers.length && ride.steers[nextSteer].tick <= step) {
      const e = ride.steers[nextSteer++];
      aim = { x: e.x, y: e.y };
      held = false;
    }
    if (!held) { await ride.steer(aim.x, aim.y); held = true; }
    return false;
  };
  /** A picture of the level, seen: the hand that opened, stands on or closed with it. */
  const see = (seen) => {
    last = seen;
    if (ride === null) return;
    const name = seen.hand ?? null;
    if (hand !== null && name !== hand.hand) { if (hand.pickedAt !== null) picked += 1; hand = null; }
    if (name !== null && hand === null) { hand = { hand: name, step: seen.step, stood: 0, added: 0, pickedAt: null, position: null }; hands.push(hand); }
    if (hand !== null) hand.stood += 1;
  };
  return {
    walked,
    level: () => (level === null ? null : { ...level }),
    /** What the ride gave the level so far: the tape's steerings whose tick came, the picks pressed, each hand; null where nothing is steered. */
    ridden: () => (ride === null ? null : { steers: nextSteer, picks: hands.filter((h) => h.pickedAt !== null).length, hands: hands.map((h) => ({ ...h })) }),
    /** @param {number} k the clip's picture asked, in its order from 0 */
    async picture(k) {
      if (k !== given) throw new Error(`a clip's pictures are asked in their order: picture ${k} is asked where ${given} is next`);
      given += 1;
      if (waiting.length === 0 && made < count) {
        if (level !== null) {
          if (ride !== null && (await rideOn())) {
            // A hand held: the picture it stands on, again, and no step.
            level.pictures += 1;
            waiting.push(last.png);
            made += 1;
          } else {
            await advance();
            const seen = await look();
            if (seen.step === null) throw new Error(`the run of the route ended on ${said(seen.screen)} before the clip was full`);
            level.pictures += 1;
            level.lastStep = seen.step;
            see(seen);
            waiting.push(seen.png);
            made += 1;
          }
        } else {
          let seen = await look();
          const before = walked.at(-1);
          if (seen.step === null && before && before.screen === seen.screen.id && before.moment === seen.screen.moment) throw new Error(`the screen ${said(seen.screen)} still stands after its lead ${before.pressed} was pressed`);
          if (seen.step === null) {
            if (walked.length === most) throw new Error(`the route reaches no level in ${most} presses: it stands on ${said(seen.screen)} after ${walked.map((w) => w.screen).join(', ')}`);
            if (count - made <= hold) throw new Error(`the route leaves no picture of the clip's ${count} for the level: ${said(seen.screen)} is its menu ${walked.length + 1}, each held ${hold} pictures`);
            for (let i = 0; i < hold; i++) waiting.push(seen.png);
            made += hold;
            walked.push({ screen: seen.screen.id, moment: seen.screen.moment, pictures: hold, pressed: await press(seen.screen) });
          } else {
            level = { pictures: 1, firstStep: seen.step, lastStep: seen.step };
            see(seen);
            waiting.push(seen.png);
            made += 1;
          }
          seen = null;
        }
      }
      return waiting.length === 0 ? null : waiting.shift();
    },
  };
}

/** What a ridden clip of a route says of what the page took of its ride's tape (routeClip, `rideTaken`, `rideEqual`). */
export function rideTakenWords(r) {
  if (!r.rideTaken) return '';
  const t = r.rideTaken;
  return `; the page's own replay holds ${t.steersTaken} of the tape's ${t.steers} steerings and ${t.picksTaken} of its ${t.picks} picks before the last step at their ticks, number for number; ${r.rideEqual === true ? 'the state of its last step is the ride\'s own, played headless to that step' : `the state of its last step is NOT the ride\'s own played headless to that step${r.startApart?.length ? `: the run the route began differs from the ride's start in ${r.startApart.join(', ')}` : ''}`}${r.rideCommitted === true ? '' : ' (the ride NOT committed)'}`;
}

/**
 * What a clip of a route says of itself: each menu with its time and the control pressed after it, then the level.
 * @param {{ route: string, fps: number, walked: { screen: string, moment: string, pictures: number, pressed: string }[], level: { pictures: number, firstStep: number, lastStep: number } | null, levelId: string | null, seed: number, ride?: string, ridden?: { steers: number, picks: number, hands: { hand: string, step: number, stood: number, added: number, pickedAt: number | null, position: number | null }[] } | null }} r
 */
export function routeWords(r) {
  const seconds = (pictures) => `${Number((pictures / r.fps).toFixed(3))} s`;
  const menus = r.walked.map((w) => `${w.screen}/${w.moment} ${seconds(w.pictures)} then ${w.pressed} pressed`).join(', ');
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const hands = (r.ridden?.hands ?? []).map((h) => `the hand ${h.hand} of step ${h.step} stood ${seconds(h.stood + h.added)}${h.pickedAt === null ? ' and stands at the clip\'s end' : ` and card ${h.position + 1} was pressed at step ${h.pickedAt}`}`);
  const rode = r.ridden ? `ridden by the tape of ${r.ride}: ${plural(r.ridden.steers, 'steering')} and ${plural(r.ridden.picks, 'pick')} given${hands.length ? `; ${hands.join('; ')}` : ''}` : 'nothing steered';
  const level = r.level === null ? 'no level' : `the level ${r.levelId ?? 'it enters'} ${seconds(r.level.pictures)} (seed ${r.seed}, steps ${r.level.firstStep} to ${r.level.lastStep}, ${rode})`;
  return `the route ${r.route}: ${menus}; ${level}`;
}

/**
 * A clip's length in a line: its stretch of the ride and its pictures, and where hands are held how long it plays.
 * @param {{ lengthSeconds: number, pictures: number, ridePictures?: number, playsSeconds?: number, fps: number }} r
 */
export function clipLength(r) {
  const ride = r.ridePictures ?? r.pictures;
  if (ride === r.pictures) return `${r.lengthSeconds} s as ${r.pictures} pictures at ${r.fps} a second`;
  return `${r.lengthSeconds} s of the ride as ${ride} pictures at ${r.fps} a second, ${r.pictures} pictures with the held ones: it plays ${r.playsSeconds} s`;
}

/** What a clip says of its held hands; nothing where none was held. */
export function heldWords(held, fps) {
  if (!Array.isArray(held) || held.length === 0) return '';
  const each = held.map((h) => `the hand at step ${h.step} stood ${h.stood} ${h.stood === 1 ? 'picture' : 'pictures'} in the ride and is held ${h.added} ${h.added === 1 ? 'picture' : 'pictures'} more`);
  return `; ${held.length} Level Up ${held.length === 1 ? 'hand' : 'hands'} held ${HAND_HELD.seconds} s by the recorder (${heldCount(fps)} pictures), the ride itself played as it is: ${each.join(', ')}; by ${HAND_HELD.said}`;
}

/**
 * A clip written as its pictures come. `picture(k)` gives the k-th picture's PNG bytes; each is handed to the
 * encoder before the next is asked for, and none is kept on the disk unless `framesDir` names a folder (then
 * each lies there as it was given). Gives { width, height, pictures }. When a picture cannot be drawn or the
 * encoder refuses, the half clip is taken away and the fault is thrown on. `under` (none: no limit) is the
 * clip's cap (clipCap): the encoder is held to its rate, and a clip that is as large as its bytes all the same
 * is taken away and refused, for it could be kept nowhere.
 *
 * Why not a folder first, as before: a picture of the upright phone is a PNG of several megabytes and a clip
 * holds one a step, so the folder of one clip outgrew the disk of the machine that records (the capture
 * report of Dec 6, 2026, 12:11 PM MT).
 */
export async function writeClip(ask) {
  const { fps, file, picture } = ask;
  // With no count the clip is written until `picture` gives null: a clip whose hands are held (heldSource)
  // knows its length only as the ride is played.
  const count = ask.count === undefined ? null : ask.count;
  const framesDir = typeof ask.framesDir === 'string' ? ask.framesDir : null;
  const under = ask.under ?? null;
  if (count !== null && !(count > 0)) throw new Error('a clip that holds no picture is not written');
  mkdirSync(dirname(at(file)), { recursive: true });
  rmSync(at(file), { force: true });
  if (framesDir !== null) {
    rmSync(at(framesDir), { recursive: true, force: true });
    mkdirSync(at(framesDir), { recursive: true });
  }
  const child = spawn(ENCODER.program, encoderWords({ door: true }, fps, file, under), { stdio: ['pipe', 'ignore', 'pipe'] });
  let said = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (words) => { said = (said + words).slice(-ENCODER_SAID_MOST); });
  // The encoder's end, whichever way it comes: its exit code, or the fault of starting it.
  const ended = new Promise((done) => {
    child.once('error', (e) => done({ code: null, fault: e.message }));
    child.once('close', (code) => done({ code, fault: null }));
  });
  // A door the encoder has shut is its refusal: the write's own fault says less than the encoder's last words.
  let shut = false;
  child.stdin.on('error', () => { shut = true; });
  const refusal = () => `the encoder failed: ${said.trim().split('\n').slice(-2).join(' ') || 'it shut its door'}`;
  const hand = (bytes) => new Promise((done, fail) => {
    if (shut || child.stdin.destroyed) { fail(new Error(refusal())); return; }
    child.stdin.write(bytes, (e) => (e ? fail(new Error(refusal())) : done()));
  });
  let size = null;
  try {
    let given = 0;
    for (let k = 0; count === null || k < count; k++) {
      const bytes = await picture(k);
      if (bytes === null) {
        if (count !== null) throw new Error(`picture ${k} of ${count} is not given`);
        break;
      }
      size ??= pngSize(bytes);
      if (framesDir !== null) writeFileSync(at(framesDir, frameName(k)), bytes);
      await hand(bytes);
      given += 1;
    }
    if (given === 0) throw new Error('a clip that holds no picture is not written');
    child.stdin.end();
    const end = await ended;
    if (end.code !== 0) throw new Error(end.fault === null ? refusal() : `the encoder failed: ${end.fault}`);
    const bytes = statSync(at(file)).size;
    if (under !== null && bytes >= under.bytes) throw new Error(`the clip is ${bytes} bytes, as large as its limit of ${under.bytes} bytes or larger, though the encoder was held to ${under.bitsASecond} bits a second: it could not be kept, and is not written`);
    return { ...size, pictures: given };
  } catch (e) {
    child.stdin.destroy();
    child.kill();
    await ended;
    rmSync(at(file), { force: true });
    throw e;
  }
}
/** How much of the encoder's last words is kept for a refusal, in characters: a bound of this tool. */
const ENCODER_SAID_MOST = 4000;

/** The moments of a replay, printed: its checkpoints and, from one play headless, the second of the fullest field. */
async function moments(name) {
  const { path, replay } = readReplay(name);
  const rules = await openRules();
  try {
    const hz = rules.data.stepHz;
    const found = replayMoments(replay, hz);
    console.log(`views: ${relative(at("."), path)}: seed ${replay.seed} of ${replay.start.level}, cap row ${replay.capRow}, view ${replay.start.view ? `${replay.start.view.w} by ${replay.start.view.h}` : 'not given'}, ${found.steps} steps (${found.lengthSeconds.toFixed(2)} s on the steps' clock), end ${found.end ? found.end.route : 'not recorded'}`);
    for (const m of found.moments) console.log(`views:   second ${m.second.toFixed(2).padStart(8)}  step ${String(m.step).padStart(6)}  ${m.why}`);
    console.log(`views:   and ${found.plainCheckpoints} checkpoints of plain play`);
    // The fullest field: the step at which the most bodies stand, by one play of the file.
    const inputs = new Map();
    for (const input of replay.inputs) { if (!inputs.has(input.tick)) inputs.set(input.tick, []); inputs.get(input.tick).push(input); }
    rules.sim.refuseReplay(replay, rules.data);
    const run = rules.sim.createSim(replay.start, replay.seed, replay.capRow, rules.sim.buildModules(), { data: rules.data, buildCommit: replay.buildCommit ?? '' });
    let most = { bodies: -1, step: 0 };
    // The barriers of the ride (tools/lib/judged-ride.mjs, raiseBook): each from the step it first stands after.
    const book = raiseBook();
    book.note(run.state, 0);
    for (let step = 0; step < replay.steps; step++) {
      run.step(inputs.get(step) ?? []);
      const bodies = run.state.enemies.length;
      if (bodies > most.bodies) most = { bodies, step: step + 1 };
      book.note(run.state, step + 1);
    }
    console.log(`views:   the fullest field: ${most.bodies} bodies at second ${secondOfStep(most.step, hz).toFixed(2)} (step ${most.step})`);
    for (const raise of book.raises) console.log(`views:   ${raiseWords(raise, hz)}`);
    if (book.raises.length === 0) console.log('views:   no barrier stands in this ride');
    return 0;
  } finally {
    await rules.close();
  }
}

/**
 * The rules played headless to a step of a replay, under the build name the page's run carries: gives the
 * hash of the state there. A replay recorded by another program than the page (the riders' command) names
 * another build in its start, and the name is part of every hash of its checkpoints: the page can not meet
 * those, so the page's state is held against this play instead, at the very step of the picture.
 * @param {{ sim: any, data: any }} rules as openRules() gives them
 */
export function headlessHashes(rules) {
  const plays = new Map();
  return (path, replay, buildCommit, step) => {
    const key = `${path}\n${buildCommit}`;
    let play = plays.get(key);
    if (!play || play.played > step) {
      const inputs = new Map();
      for (const input of replay.inputs) {
        const { tick, ...body } = input;
        if (inputs.has(tick)) inputs.get(tick).push(body);
        else inputs.set(tick, [body]);
      }
      play = { run: rules.sim.createSim(replay.start, replay.seed, replay.capRow, rules.sim.buildModules(), { data: rules.data, buildCommit }), played: 0, inputs };
      plays.set(key, play);
    }
    while (play.played < step) {
      play.run.step(play.inputs.get(play.played) ?? []);
      play.played += 1;
    }
    return play.run.hash();
  };
}

/**
 * The proof that the page stands where the replay does at a step. The replay's own checkpoints where the
 * page meets them; else, when the page's run carries another build name than the file, the rules played
 * headless to the same step under the page's name, hash against hash. Throws when neither holds.
 */
async function stateProof(page, path, replay, step, headless) {
  const check = await call(page, 'checkReplay');
  if (check.equal) return { stateEqual: 'checkpoints', checkpointsMet: check.matched };
  const state = await call(page, 'gameState');
  const pageName = state?.meta?.buildCommit;
  const now = await call(page, 'run');
  if (headless && typeof pageName === 'string' && pageName !== replay.buildCommit && now.step === step) {
    const hash = headless(path, replay, pageName, step);
    if (hash === now.hash) return { stateEqual: 'headless', checkpointsMet: check.matched, stateHash: hash };
    throw new Error(`the page's state at step ${step} (${now.hash}) is not the state of the rules played headless to that step (${hash})`);
  }
  throw new Error(`the page does not meet the replay's checkpoints on the way to step ${step}: ${check.matched} of ${check.made} equal`);
}

/** The seconds since a moment of process.hrtime.bigint(). */
const secondsSince = (from) => Number(process.hrtime.bigint() - from) / 1e9;

/**
 * The word of Flashing the scene was last told, read from the page after the picture was drawn (the app tells it
 * at a drawing): null where the page has no call for it or the app does not report it. A picture asked under
 * one word and drawn under another is a fault by name, not a picture.
 */
async function toldFlashing(page, asked) {
  const told = await page.evaluate(() => (typeof window.showcase.flashing === 'function' ? window.showcase.flashing().told : null));
  if (asked !== undefined && told !== null && told !== asked) throw new Error(`the scene was told the Flashing "${told}", not "${asked}" (the app composes the word: Reduce Motion, where it is active, turns the first choice into the second)`);
  return told;
}

/** The calls of the page a clip of a route stands on, beside the views' own (NEEDS). */
const ROUTE_NEEDS = ['controls', 'seedNextRun', 'advanceUntil', 'gameReplay', 'clock'];

/**
 * The clip of a route (tools/lib/views-read.mjs, CLIP_ROUTES), written: the page is opened at the route's
 * first screen as the play proof opens it (tools/playproof.mjs, SEAM.routes), the next run is given the
 * view's seed, and the page is pressed on by a finger at each screen's lead control (SEAM.lead) until a run
 * stands; then the level is stepped, a picture a step, nothing steered.
 * PICK (the table's words are "from Main"): the route's first screen, the Title, is pressed on before the
 * clip's first picture, so the clip begins at Main. To undo: draw before that press.
 * PICK (no plan names how long a menu stands in a clip): each menu stands the time a Level Up hand is held
 * (HAND_HELD: "a clip shows the read of a player, not of the bot"). A menu is laid still (its picture after a
 * call of the loop is the picture before it: said in `stillMenus`, refused where it is not so, since a menu
 * that moves would need a picture a step).
 * PICK (the windows' devices: the plan gives the wide screen no touch): the route is pressed by a finger, so
 * the window is one that takes one; another is refused by name.
 * The state of the level's last step is held against the rules played headless from the run's own replay
 * (window.showcase.gameReplay), as a view of a replay is.
 */
async function routeClip(opened, window, view, { hz, fps, file, framesDir, picture, headless, ride = null }) {
  const { page } = opened;
  if (fps !== hz) throw new Error(`a clip of a route holds a picture a step of the rules (${hz} a second), not ${fps}`);
  if (typeof view.ride === 'string' && ride === null) throw new Error(`the view names the ride ${view.ride} and the clip was given none to ride by`);
  const { first, before, pressLead, said, cdp } = await routeOpen(opened, window, view, picture);
  // The ride of the level: the finger of the play proof, given the tape of the view's ride.
  const tape = ride === null ? null : tapeOf(ride.replay);
  if (tape !== null && tape.seed !== view.seed) throw new Error(`the ride ${ride.path} is of the seed ${tape.seed}, and the route's run is given the view's seed ${view.seed}`);
  const device = ride === null ? null : fingerDevice({ page, cdp }, ride.grid, ride.stick);
  let stillMenus = 0;
  const count = Math.round(view.lengthSeconds * fps);
  const source = routeSource({
    count, hold: heldCount(fps), most: ROUTE_PRESSES_MOST,
    look: async () => {
      const run = await call(page, 'run');
      const screen = await call(page, 'screen');
      const png = (await stillBytes(page, picture)).png;
      if (run === null) {
        // A menu is held as one picture: it must be one that stands still.
        await call(page, 'advanceUntil', 1);
        const again = (await stillBytes(page, picture)).png;
        if (!png.equals(again)) throw new Error(`the menu ${said(screen)} is not the same picture a call of the loop later: a menu that moves is not held as one picture`);
        stillMenus += 1;
        return { png, screen, step: null, hand: null };
      }
      // The Level Up hand alone, as the page names it (HAND_HELD).
      const clock = screen.id === SEAM.screens.hand ? await call(page, 'clock') : null;
      return { png, screen, step: run.step, hand: Number.isInteger(clock?.handNo) ? `hand ${clock.handNo}` : null };
    },
    press: pressLead,
    advance: async () => { await call(page, 'advance', 1); },
    ride: tape === null ? null : {
      steers: tape.timed.filter((e) => e.type === 'steer'),
      picks: tape.picks,
      runs: (screen) => SEAM.screens.run.includes(screen.id),
      steer: (x, y) => device.steer(x, y),
      pick: async (position) => {
        const controls = await call(page, 'controls');
        const cards = controls.filter((c) => SEAM.controls.isCard(c.id));
        const control = cards.find((c) => c.id === SEAM.controls.card(Math.min(position, Math.max(0, cards.length - 1))) && c.enabled) ?? null;
        if (control === null) throw new Error(`the hand shows no card ${position + 1} that takes a press (it shows ${cards.map((c) => c.id).join(', ') || 'none'})`);
        await device.press(control);
      },
    },
  });
  const cap = keptClipCap(count / fps);
  const written = await writeClip({ fps, file, framesDir, picture: source.picture, under: cap });
  if (device !== null) await device.rest();
  const level = source.level();
  if (level === null || written.pictures !== count) throw new Error(`the clip holds ${written.pictures} of its ${count} pictures and ${level === null ? 'no level' : 'a level'}`);
  const now = await call(page, 'run');
  const replay = await call(page, 'gameReplay');
  if (now === null || replay === null) throw new Error('no run stands at the clip\'s end');
  if (replay.seed !== view.seed) throw new Error(`the run the route began has the seed ${replay.seed}, not the view's ${view.seed}`);
  if (typeof view.level === 'string' && view.level !== replay.start.level) throw new Error(`the route enters the level ${replay.start.level}, not the view's ${view.level}`);
  if (tape !== null && tape.level !== replay.start.level) throw new Error(`the ride ${ride.path} is of the level ${tape.level}, and the route enters ${replay.start.level}`);
  if (now.step !== level.lastStep) throw new Error(`the run stands at step ${now.step} after the clip's last picture of step ${level.lastStep}`);
  if (!headless) throw new Error('a clip of a route is held against the rules played headless, and none are given');
  const state = await call(page, 'gameState');
  const build = state?.meta?.buildCommit ?? replay.buildCommit ?? '';
  const hash = headless(`route ${view.route} seed ${view.seed} ${window.name}`, replay, build, now.step);
  if (hash !== now.hash) throw new Error(`the page's state at step ${now.step} (${now.hash}) is not the state of the rules played headless from the run's own replay (${hash})`);
  // Whether the page rode the ride itself, step for step: its state at the clip's last step against the ride's
  // own replay played headless to that step. Said, not asked: the clip's proof is the line above.
  const ridden = source.ridden();
  const rideEqual = tape === null ? null : headless(`ride ${ride.path}`, ride.replay, build, now.step) === now.hash;
  // Where the page's run began otherwise than the ride: the words of the start that differ, and the cap row.
  const startApart = tape === null ? null : [
    ...[...new Set([...Object.keys(ride.replay.start), ...Object.keys(replay.start)])].filter((k) => JSON.stringify(ride.replay.start[k]) !== JSON.stringify(replay.start[k])).sort(),
    ...(JSON.stringify(ride.replay.capRow) === JSON.stringify(replay.capRow) ? [] : ['capRow']),
  ];
  return {
    route: view.route, seed: view.seed, level: replay.start.level, lengthSeconds: view.lengthSeconds, fps, pictures: written.pictures, playsSeconds: Number((written.pictures / fps).toFixed(3)),
    before: { screen: first, pressed: before }, walked: source.walked, stillMenus, levelPart: level, heldSeconds: HAND_HELD.seconds,
    ...(tape === null ? {} : { ride: ride.path, rideCommitted: ride.committed ?? null, ridden, rideTaken: taken(tape, replay, level.lastStep), rideEqual, startApart }),
    stateEqual: 'headless', stateHash: hash, width: written.width, height: written.height, bytes: statSync(at(file)).size, sha256: fileHash(file), frames: framesDir,
    capBitsASecond: cap.bitsASecond, capBytes: cap.bytes,
  };
}

/**
 * What the page took of a ride's tape: of the tape's steerings and picks whose tick lies before `lastStep`,
 * how many the page's own replay holds at the same tick, number for number.
 * @param {{ timed: { type: string, tick: number, x?: number, y?: number }[], picks: { tick: number, position: number }[] }} tape tools/playproof.mjs, tapeOf
 * @param {{ inputs: { type: string, tick: number, x?: number, y?: number, position?: number }[] }} replay the page's own
 */
export function taken(tape, replay, lastStep) {
  const has = (type, tick, same) => replay.inputs.some((i) => i.type === type && i.tick === tick && same(i));
  const steers = tape.timed.filter((e) => e.type === 'steer' && e.tick < lastStep);
  const picks = tape.picks.filter((e) => e.tick < lastStep);
  return {
    steers: steers.length, steersTaken: steers.filter((e) => has('steer', e.tick, (i) => i.x === e.x && i.y === e.y)).length,
    picks: picks.length, picksTaken: picks.filter((e) => has('pick', e.tick, (i) => i.position === e.position)).length,
  };
}

/**
 * The route of a clip begun on a page: the route's first screen opened as the play proof opens it, the next
 * run given the view's seed, the first screen's lead pressed. Gives the first screen, the control pressed on
 * it, and the press of a later screen's lead.
 */
async function routeOpen(opened, window, view, picture = {}) {
  const { page } = opened;
  if (window.touch !== true) throw new Error(`a clip of a route is pressed on by a finger, and the window ${window.name} takes none (the plan's reference shapes)`);
  const missing = await page.evaluate((names) => names.filter((n) => typeof window.showcase[n] !== 'function'), ROUTE_NEEDS);
  if (missing.length) throw new Error(`window.showcase lacks ${missing.join(', ')}: a clip of a route can not be pressed on`);
  const route = SEAM.routes[view.route];
  if (!route) throw new Error(`the play proof rides no route "${view.route}" (tools/playproof.mjs, SEAM.routes)`);
  const cdp = await opened.context.newCDPSession(page);
  const said = (screen) => `${screen.id}/${screen.moment}`;
  const pressLead = async (screen) => {
    const id = SEAM.lead(screen);
    if (id === null) throw new Error(`the play proof names no control that leads on from ${said(screen)} (tools/playproof.mjs, SEAM.lead)`);
    // The app lays a screen's controls with its first picture (as the play proof finds, controlsNow there):
    // a screen that names no control yet is drawn once and asked again.
    let controls = await call(page, 'controls');
    if (controls.length === 0) { await stillBytes(page, picture); controls = await call(page, 'controls'); }
    const control = controls.find((c) => c.id === id && c.enabled) ?? null;
    if (control === null) throw new Error(`${said(screen)} shows no control ${id} that takes a press`);
    await fingerPress(page, cdp, control);
    // One call of the loop, as after every press of the play proof: the app takes the press in it.
    await call(page, 'advanceUntil', 1);
    // A press that starts a level asks the door for the level's land first, and the ride begins when the door
    // has answered (tools/playproof.mjs says so of src/app/core.ts, R119): until then the screen before
    // stays. A picture waits for what the page asked for, so where nothing has moved yet, one picture.
    const now = await call(page, 'screen');
    if (now.id === screen.id && now.moment === screen.moment && (await call(page, 'run')) === null) await stillBytes(page, picture);
    return id;
  };
  await call(page, 'openScreen', route.screen, route.moment);
  await call(page, 'seedNextRun', view.seed);
  const first = await call(page, 'screen');
  if (first.id !== route.screen || first.moment !== route.moment) throw new Error(`"${said(first)}" stands, not the route's first screen ${route.screen}/${route.moment}`);
  const before = await pressLead(first);
  return { first, before, pressLead, said, cdp };
}

/**
 * A route walked with no picture kept (the judged command's proof of a clip of a route, tools/judged.mjs): the
 * page pressed on as the clip presses it, until a run stands. Gives the screens passed after the route's
 * first, in their order, the level entered and the seed of its run; `level` is null where the route reaches
 * none in the presses a route may take.
 * @param {Awaited<ReturnType<typeof openGamePage>>} opened
 * @param {{ name: string, touch?: boolean }} window
 * @param {{ route: string, seed: number }} view
 */
export async function routeWalk(opened, window, view) {
  const { page } = opened;
  const { pressLead } = await routeOpen(opened, window, view);
  const walked = [];
  for (let n = 0; n <= ROUTE_PRESSES_MOST; n++) {
    const replay = await call(page, 'gameReplay');
    if ((await call(page, 'run')) !== null && replay !== null) return { walked, level: replay.start.level, seed: replay.seed };
    if (n === ROUTE_PRESSES_MOST) break;
    const screen = await call(page, 'screen');
    walked.push(screen.id);
    // As the clip looks at a menu before it presses on: a picture, a call of the loop, a picture. The app lays
    // a screen's controls with its pictures (a screen pressed on after one picture alone names its lead late).
    await stillBytes(page, {});
    await call(page, 'advanceUntil', 1);
    await stillBytes(page, {});
    await pressLead(screen);
  }
  return { walked, level: null, seed: null };
}

/**
 * A ROAD WALKED TO A SCREEN, for a still of the screen as a player meets it (a view's `road`; the mapper's row
 * O2324, by the lead's line of Dec 9, 2026, 10:17 AM MT: "each screen the film shows is taken as a player meets
 * it and not as a fixed look"). The page is opened at the route's first screen as the play proof opens it
 * (tools/playproof.mjs, SEAM.routes: the Title, which the app lays live), then each control of `presses` is
 * pressed in its order, with one call of the loop after it, in which the app takes the press. Nothing is drawn
 * but where the page waits for a picture: a screen that names no control yet is drawn once and asked again (the
 * app lays a screen's controls with its first picture).
 * Refused, by name: a page that opens on another screen than the route's first; a control the screen does not
 * show; one that takes no press; a press that begins a ride (a road to a screen's still ends in the menus); a
 * press after which the same screen and moment stand.
 * Passed: a press that moves the moment alone (a locked row's line is a screen a player meets).
 * Gives { first, passed: [{ pressed, from, to }], stands }: the route's first screen, each press with the
 * screens before and after it as "id/moment", and the screen that stands at its end.
 * @param {{ route: { screen: string, moment: string }, presses: string[], open: (screen: string, moment: string) => Promise<unknown>, screen: () => Promise<{ id: string, moment: string }>, run: () => Promise<unknown>, controls: () => Promise<{ id: string, enabled: boolean }[]>, draw: () => Promise<unknown>, press: (control: any) => Promise<unknown>, step: () => Promise<unknown> }} ask
 */
export async function roadWalk(ask) {
  const { route, presses } = ask;
  const said = (screen) => `${screen.id}/${screen.moment}`;
  await ask.open(route.screen, route.moment);
  const first = await ask.screen();
  if (first.id !== route.screen || first.moment !== route.moment) throw new Error(`"${said(first)}" stands, not the road's first screen ${route.screen}/${route.moment}`);
  const passed = [];
  let stands = first;
  for (const id of presses) {
    let controls = await ask.controls();
    if (controls.length === 0) { await ask.draw(); controls = await ask.controls(); }
    const control = controls.find((c) => c.id === id) ?? null;
    if (control === null) throw new Error(`${said(stands)} shows no control ${id} for the road's press ${passed.length + 1}; it shows ${controls.map((c) => c.id).join(', ') || 'none'}`);
    if (control.enabled !== true) throw new Error(`the control ${id} of ${said(stands)} takes no press: the road's press ${passed.length + 1} is one no player can make`);
    await ask.press(control);
    await ask.step();
    if ((await ask.run()) !== null) throw new Error(`the press of ${id} on ${said(stands)} began a ride: a road to a screen's still ends in the menus`);
    const now = await ask.screen();
    if (now.id === stands.id && now.moment === stands.moment) throw new Error(`${said(stands)} still stands after the press of ${id}: the road's press ${passed.length + 1} moves nothing`);
    passed.push({ pressed: id, from: said(stands), to: said(now) });
    stands = now;
  }
  return { first, passed, stands };
}

/**
 * What a still says of its road: where it began and each control pressed with the screen it led to, and of a
 * road of a save that has ridden, the ride the save was made by; of a screen with no road, that it was opened
 * from outside (the app lays such a screen as the planning's composed file stands, but for the Title, which it
 * lays live: src/app/core.ts, openScreen), and where the view says so itself, that it is COMPOSED and why.
 * @param {{ route: string, first: string, passed: { pressed: string, from: string, to: string }[], ridden?: { ride: string, window: string, seed: number, level: string, steps: number, left?: { way: string, of: number, step: number, pressed: string[] } } } | undefined} road
 * @param {string} [composed] the view's own word of why it is kept composed
 */
export function roadWords(road, composed = undefined) {
  if (road === undefined || road === null) return `, opened from outside at that moment, by no road${typeof composed === 'string' ? `: COMPOSED, a look no player meets (${composed})` : ''}`;
  const left = road.ridden?.left ? `left ${road.ridden.left.way} at step ${road.ridden.left.step} of its ${road.ridden.left.of} by ${road.ridden.left.pressed.join(', ')}` : null;
  const save = road.ridden ? `, on a save that has ridden ${road.ridden.ride} on the page itself (${road.ridden.level}, seed ${road.ridden.seed}, ${left ?? `${road.ridden.steps} steps`}, in the window ${road.ridden.window})` : '';
  return `, as a player meets it by the road ${road.route}${save}: ${road.first}${road.passed.map((p) => `, ${p.pressed} pressed: ${p.to}`).join('')}`;
}

/** The calls of the page a road is pressed on by, beside the views' own (NEEDS). */
const ROAD_NEEDS = ['controls', 'advanceUntil'];

/**
 * One press of the mouse at a control's middle: the pointer moved there, the button down and up, a picture
 * frame after each, as a finger's two events have one (tools/playproof.mjs, fingerPress).
 * PICK (the windows' devices: the plan gives the wide screen no touch; game-plan names the mouse a device of
 * the computer): where a window takes no finger a road is pressed by the mouse. To undo: refuse such a window,
 * as a clip of a route does.
 * @param {import('playwright-core').Page} page
 * @param {{ x: number, y: number, width: number, height: number }} control its box in device pixels of the game's window
 */
async function mousePress(page, control) {
  // A point of the canvas, given in device pixels of the game's window, as a point of the page.
  const point = await page.evaluate(([px, py]) => {
    const r = document.querySelector('canvas').getBoundingClientRect();
    const layout = window.showcase.layout();
    return { x: r.left + (px * r.width) / layout.widthPx, y: r.top + (py * r.height) / layout.heightPx };
  }, [control.x + control.width / 2, control.y + control.height / 2]);
  const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await frame();
  await page.mouse.up();
  await frame();
}

/**
 * The road of a view walked on a page (roadWalk), pressed as the window's player presses: by a finger where
 * the window takes one, by the mouse where it takes none. Gives roadWalk's record.
 */
async function roadOnPage(opened, window, view, picture, saved = false) {
  const { page } = opened;
  const lacks = roadLacks(view.road);
  if (lacks.length) throw new Error(`the view's road lacks ${lacks.join('; ')}`);
  const route = SEAM.routes[view.road.route];
  if (!route) throw new Error(`the play proof rides no route "${view.road.route}" (tools/playproof.mjs, SEAM.routes)`);
  const missing = await page.evaluate((names) => names.filter((n) => typeof window.showcase[n] !== 'function'), ROAD_NEEDS);
  if (missing.length) throw new Error(`window.showcase lacks ${missing.join(', ')}: a road can not be pressed on`);
  const cdp = window.touch === true ? await opened.context.newCDPSession(page) : null;
  return roadWalk({
    route, presses: view.road.presses,
    // A page that holds a save is opened nowhere: it must stand on the route's first screen by itself, as a
    // player's does at a launch (roadWalk refuses any other).
    open: saved ? async () => undefined : (screen, moment) => call(page, 'openScreen', screen, moment),
    screen: () => call(page, 'screen'),
    run: () => call(page, 'run'),
    controls: () => call(page, 'controls'),
    draw: () => stillBytes(page, picture),
    press: (control) => (cdp !== null ? fingerPress(page, cdp, control) : mousePress(page, control)),
    // One call of the loop, as after every press of the play proof: the app takes the press in it.
    step: () => call(page, 'advanceUntil', 1),
  });
}

/** The calls of the page a save is ridden by, beside the views' own (NEEDS). */
const RIDE_NEEDS = ['controls', 'seedNextRun', 'advanceUntil', 'gameReplay', 'clock', 'queueInputs'];

/** The most presses a ride may take to begin: a bound of this tool (Ride on the Title of a first launch is one), no number of the game. */
const RIDE_PRESSES_MOST = 4;

/** The most pictures a ride is waited for after the press that begins it: a bound of this tool (three were met, MEASURED), no number of the game. */
const RIDE_WAITS_MOST = 40;

/** What two values hold apart, as dotted names: `apart` where both hold a name with other words or `here` lacks one, `beside` where `here` holds a name `file` lacks. The order of an object's names is nothing; a list's order is its own. */
function heldApart(file, here, name, found = { apart: [], beside: [] }) {
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (isObject(file) && isObject(here)) {
    for (const key of Object.keys(file)) {
      if (!Object.hasOwn(here, key)) found.apart.push(name ? `${name}.${key}` : key);
      else heldApart(file[key], here[key], name ? `${name}.${key}` : key, found);
    }
    for (const key of Object.keys(here)) if (!Object.hasOwn(file, key)) found.beside.push(name ? `${name}.${key}` : key);
    return found;
  }
  if (Array.isArray(file) && Array.isArray(here) && file.length === here.length) {
    file.forEach((v, i) => heldApart(v, here[i], `${name}[${i}]`, found));
    return found;
  }
  if (file !== here) found.apart.push(name);
  return found;
}

/**
 * THE STEP AT WHICH A RIDE IS LEFT, for each way a road may say it is left (tools/lib/views-read.mjs, ROAD_LEFT;
 * tests/capture/view-ridden.test.ts holds the two lists to each other): given the steps of the ride's file.
 * `midway`: the half of them, a whole step. No number of the game: the word's own meaning.
 */
export const LEFT_AT = { midway: (steps) => Math.floor(steps / 2) };

/**
 * The inputs a page's run took held against a stored ride's (`inputs`: the file's, or its first part): each of
 * the file's in its place and none beside, but for one the page's own run made at the tick where the file
 * holds the same one (rideOnPage's pick of `twice`), which is given back. Refused by name otherwise.
 */
function tapeHeld(took, inputs, path) {
  const words = (value) => JSON.stringify(value, (_name, held) => (held !== null && typeof held === 'object' && !Array.isArray(held) ? Object.fromEntries(Object.keys(held).sort().map((k) => [k, held[k]])) : held));
  const ofTick = new Map();
  for (const input of inputs) ofTick.set(input.tick, [...(ofTick.get(input.tick) ?? []), words(input)]);
  const twice = [];
  let next = 0;
  for (const input of took) {
    if (next < inputs.length && words(input) === words(inputs[next])) next += 1;
    else if ((ofTick.get(input.tick) ?? []).includes(words(input))) twice.push(input);
    else throw new Error(`the page's ride took other inputs than those of ${path}: ${words(input)} is none of the file's in its place (the file's next is ${next < inputs.length ? words(inputs[next]) : 'none'})`);
  }
  if (next < inputs.length) throw new Error(`the page's ride took other inputs than those of ${path}: ${next} of the file's ${inputs.length}, and not ${words(inputs[next])}`);
  return twice;
}

/**
 * A STORED RIDE RIDDEN ON THE GAME'S OWN PAGE, for the save it leaves (the lead's word of Dec 9, 2026,
 * 1:51 PM MT: "The five stills are of a save that has ridden, made by riding on the page itself: ... level 1
 * cleared by the tape of the judged ride, nothing bought"). The page is one that keeps its save and holds none
 * (openGamePage with an empty `save`): it must stand on the Title of a first launch BY ITSELF. The ride is begun
 * as a player begins it, by the control that leads on (the play proof's, SEAM.lead), with the ride's seed told
 * to the page as the play proof tells it. The page's ride must BEGIN AS THE FILE'S: seed, cap row and every
 * word of the file's start (the page's start may hold words beside, said by name in `beside`). Then the file's
 * inputs are handed to the page's own run, each taken at its own tick, and the loop is called on until a screen
 * of an end stands. The ride must END AS THE FILE ENDS, at the file's step, having taken the file's inputs and
 * no other. Nothing of a state is set from outside: what the page then keeps is what a player's page keeps
 * after that ride.
 * Refused, by name: a page that opens on another screen (it holds a save already); a screen with no control
 * that leads on to a ride; a ride that begins apart from the file's; one that stood past an input's tick before
 * the inputs were handed; a page that takes no step; no end at the file's step; an end apart from the file's;
 * a ride that took an input the file does not hold at that tick, or not every input of the file in its order.
 * Gives { first, pressed, steps, end, stands, beside, twice }: `twice`, the inputs the page's own run made at
 * the tick where the file holds the same one (see the pick below).
 * A RIDE LEFT BEFORE ITS END (`left`: { way, pause, presses }, row O2409; none: the ride is ridden whole, as
 * above): the ride is ridden to the step LEFT_AT gives the way, with the file's inputs before that step and no
 * other; from there on a step at a time, each with its own inputs, to the first step at which the control
 * `pause` shows and takes a press; the page's run must then have taken the file's inputs so far and no other;
 * then the ride is left as a player leaves it: `pause` is pressed, then each control of `presses` in its order
 * (Leave, Save and leave), each by the window's device, each on a control the page shows and that takes a
 * press, with one call of the loop after it. The page must then hold no ride. Gives the same, with `steps` the
 * step the ride was left at, `end` null, and `left`: { way, of (the file's steps), half (LEFT_AT's step), step,
 * tick and wave (the page's clocks there, where it tells them), from (the screen Pause was pressed on),
 * pressed, added (what the page's own run took at the player's presses, read before the last of them) }.
 * Refused, by name: a ride over before that step; Pause taking no press from there to the file's end; a
 * control of the leaving that is not shown or takes no press (Save and leave shows dim on a ride the page
 * cannot keep: src/ui/binders/pause.ts); a press that moves nothing; a page that still holds the ride after
 * the last press (its store refused the write: exact-rules l.103, G6).
 * @param {{ left?: { way: string, pause: string, presses: string[] } | null, replay: any, path: string, first: { screen: string, moment: string }, results: readonly string[], lead: (screen: { id: string, moment: string }) => string | null, screen: () => Promise<{ id: string, moment: string }>, controls: () => Promise<{ id: string, enabled: boolean }[]>, draw: () => Promise<unknown>, press: (control: any) => Promise<unknown>, seed: (seed: number) => Promise<unknown>, clock: () => Promise<{ step: number } | null>, begun: () => Promise<any>, queue: (inputs: unknown[]) => Promise<unknown>, step: (steps: number) => Promise<{ screen: { id: string, moment: string }, clock: { step: number } | null }>, run: () => Promise<any> }} ask
 * @returns {Promise<{ first: string, pressed: string[], steps: number, end: any, stands: { id: string, moment: string }, beside: any[], twice: any[], left?: { way: string, of: number, half: number, step: number, tick?: number, wave?: number, from: string, pressed: string[], added: any[] } }>}
 */
export async function rideOnPage(ask) {
  const { replay, path, first, results } = ask;
  const said = (screen) => `${screen.id}/${screen.moment}`;
  const opened = await ask.screen();
  if (opened.id !== first.screen || opened.moment !== first.moment) throw new Error(`"${said(opened)}" stands where the page opened, not ${first.screen}/${first.moment}: the ride that makes a save begins on a page that holds no save`);
  await ask.seed(replay.seed);
  const pressed = [];
  let stands = opened;
  while ((await ask.clock()) === null) {
    const id = ask.lead(stands);
    if (id === null) throw new Error(`${said(stands)} shows no control that leads on to a ride${pressed.length ? ` (pressed so far: ${pressed.join(', ')})` : ''}`);
    if (pressed.length >= RIDE_PRESSES_MOST) throw new Error(`${pressed.length} presses began no ride (${pressed.join(', ')}); ${said(stands)} stands`);
    let controls = await ask.controls();
    if (!controls.some((c) => c.id === id)) { await ask.draw(); controls = await ask.controls(); }
    const control = controls.find((c) => c.id === id) ?? null;
    if (control === null) throw new Error(`${said(stands)} shows no control ${id}, the way on to a ride; it shows ${controls.map((c) => c.id).join(', ') || 'none'}`);
    if (control.enabled !== true) throw new Error(`the control ${id} of ${said(stands)} takes no press: no player can begin the ride there`);
    await ask.press(control);
    pressed.push(id);
    // One call of the loop, as after every press of the play proof: the app takes the press in it. The ride
    // stands when the page has what the field asks for (MEASURED Dec 9, 2026, MT: after Ride the Title's name
    // still stands, its controls gone, for some calls): while no run stands and the control pressed is gone, a
    // picture, for which the page waits for its files, and one call more, RIDE_WAITS_MOST times at most.
    await ask.step(1);
    for (let waits = 0; waits < RIDE_WAITS_MOST && (await ask.clock()) === null && !(await ask.controls()).some((c) => c.id === id); waits++) {
      await ask.draw();
      await ask.step(1);
    }
    stands = await ask.screen();
    if ((await ask.clock()) === null && !(await ask.controls()).some((c) => ask.lead(stands) === c.id)) throw new Error(`the press of ${id} began no ride: ${said(stands)} stands with ${(await ask.controls()).map((c) => c.id).join(', ') || 'no control'}`);
  }
  const begun = await ask.begun();
  const start = heldApart(replay.start, begun?.start ?? null, 'start');
  const apart = [...(begun?.seed === replay.seed ? [] : ['seed']), ...(begun?.capRow === replay.capRow ? [] : ['capRow']), ...start.apart];
  if (apart.length) throw new Error(`the page's ride does not begin as ${path}: apart are ${apart.join(', ')}`);
  const beside = start.beside.map((name) => name.slice('start.'.length));
  // An input is taken at the first step from its tick on (src/app/core.ts): one handed late would be taken late.
  const at = (await ask.clock())?.step ?? 0;
  const late = replay.inputs.find((input) => input.tick < at) ?? null;
  if (late !== null) throw new Error(`the page's ride stood at step ${at} before the inputs of ${path} could be handed, and the file holds an input of tick ${late.tick}`);
  if (ask.left) return { first: said(opened), pressed, beside, ...(await leaveOnPage(ask, stands)) };
  await ask.queue(replay.inputs);
  let clock = await ask.clock();
  for (;;) {
    if (results.includes(stands.id)) break;
    if (clock === null) throw new Error(`the page's ride is gone at ${said(stands)} with no end's screen`);
    if (clock.step >= replay.steps) throw new Error(`the page's ride has no end at the file's step ${replay.steps}: ${said(stands)} stands at step ${clock.step}`);
    const before = clock.step;
    const now = await ask.step(replay.steps - clock.step);
    stands = now.screen;
    clock = now.clock;
    if (clock !== null && clock.step === before && !results.includes(stands.id)) throw new Error(`the page takes no step: ${said(stands)} stands at step ${before} of ${replay.steps}`);
  }
  const run = await ask.run();
  const ended = heldApart(replay.end, run?.end ?? null, 'end');
  if (run === null || run.step !== replay.steps || ended.apart.length || ended.beside.length) throw new Error(`the page's ride ends apart from ${path}: the page at step ${run?.step ?? 'none'} with ${JSON.stringify(run?.end ?? null)}, the file at step ${replay.steps} with ${JSON.stringify(replay.end)}`);
  // The page's run took the file's inputs, each in its place, and none of a device or of the window.
  // PICK (the lead's word names "the tape of the judged ride"; no line says what the page may add): an input
  // the page's own run made AT THE TICK WHERE THE FILE HOLDS THE SAME ONE is passed and said by name (`twice`).
  // A chest's show owes the rules a Skip at its own end (src/app/core.ts, skipOwed), the file holds that Skip
  // from the ride it was recorded on, and the page that rides makes it again; the rules take the first and a
  // Skip on a chest's choice or summary does nothing (src/sim/chests/index.ts, exact-rules D7). MEASURED Dec 9,
  // 2026, MT, on the iPad's judged ride of LA1.1: one such, the Skip of tick 27,185, and the ride ends as the
  // file. Every other input beside the file's is refused. To undo: refuse `twice` as well.
  const took = (await ask.begun())?.inputs;
  const twice = took === undefined ? [] : tapeHeld(took, replay.inputs, path);
  return { first: said(opened), pressed, steps: run.step, end: run.end, stands, beside, twice };
}

/**
 * rideOnPage's second half for a ride that is left (see there): the ride stands begun and as the file's, no
 * input handed yet. Gives { steps, end, stands, twice, left }.
 */
async function leaveOnPage(ask, begunOn) {
  const { replay, path, left, results } = ask;
  const said = (screen) => `${screen.id}/${screen.moment}`;
  const stepOf = LEFT_AT[left.way];
  if (typeof stepOf !== 'function') throw new Error(`a ride is left in no way "${String(left.way)}" (the ways are ${Object.keys(LEFT_AT).join(', ')})`);
  const half = stepOf(replay.steps);
  // The file's inputs are handed as far as the ride goes, and no further: one handed for a later tick would be
  // taken by the rules while they stand paused (the steps are counted on under Pause).
  let handed = 0;
  const hand = async (below) => {
    let to = handed;
    while (to < replay.inputs.length && replay.inputs[to].tick < below) to += 1;
    if (to > handed) await ask.queue(replay.inputs.slice(handed, to));
    handed = to;
  };
  let stands = begunOn;
  let clock = await ask.clock();
  const over = () => clock === null || results.includes(stands.id);
  const stepOn = async (steps) => {
    const before = clock.step;
    const now = await ask.step(steps);
    stands = now.screen;
    clock = now.clock;
    if (clock !== null && clock.step === before && !results.includes(stands.id)) throw new Error(`the page takes no step: ${said(stands)} stands at step ${before} of ${replay.steps}`);
  };
  await hand(half);
  while (!over() && clock.step < half) await stepOn(half - clock.step);
  if (over()) throw new Error(`the page's ride is over at ${said(stands)}${clock === null ? '' : `, step ${clock.step},`} before the step ${half} at which ${path} is left ${left.way}`);
  // The control as the page shows it, drawn once where it shows none of that name.
  const shown = async (id) => {
    let controls = await ask.controls();
    if (!controls.some((c) => c.id === id)) { await ask.draw(); controls = await ask.controls(); }
    return { control: controls.find((c) => c.id === id) ?? null, controls };
  };
  let pause = (await shown(left.pause)).control;
  while (pause === null || pause.enabled !== true) {
    if (clock.step >= replay.steps) break;
    await hand(clock.step + 1);
    await stepOn(1);
    if (over()) break;
    pause = (await shown(left.pause)).control;
  }
  if (over() || pause === null || pause.enabled !== true) throw new Error(`Pause takes no press from step ${half} to the end of ${path}: the control ${left.pause} is not shown, or shows dim, at every step of them (${said(stands)} stands)`);
  // What the page's run took so far is the file's so far, before a thing is pressed.
  const took = (await ask.begun())?.inputs;
  const twice = took === undefined ? [] : tapeHeld(took, replay.inputs.slice(0, handed), path);
  const at = { step: clock.step, ...(Number.isInteger(clock.tick) ? { tick: clock.tick } : {}), ...(Number.isInteger(clock.wave) ? { wave: clock.wave } : {}) };
  const from = said(stands);
  const leaving = [left.pause, ...left.presses];
  const leftBy = [];
  let added = [];
  for (const id of leaving) {
    const { control, controls } = await shown(id);
    if (control === null) throw new Error(`${said(stands)} shows no control ${id}, the press ${leftBy.length + 1} of ${leaving.length} by which a ride is left; it shows ${controls.map((c) => c.id).join(', ') || 'none'}`);
    if (control.enabled !== true) throw new Error(`the control ${id} of ${said(stands)} takes no press: no player can leave the ride there and keep it`);
    // Before the last press the ride is still on hand: what the page's own run took at the presses is read.
    if (leftBy.length === leaving.length - 1) added = ((await ask.begun())?.inputs ?? []).filter((input) => input.tick >= at.step);
    const before = stands;
    await ask.press(control);
    leftBy.push(id);
    const now = await ask.step(1);
    stands = now.screen;
    clock = now.clock;
    if (leftBy.length < leaving.length) {
      if (clock === null) throw new Error(`the page's ride is gone at ${said(stands)} after the press of ${id}, before it was kept (pressed so far: ${leftBy.join(', ')})`);
      if (stands.id === before.id && stands.moment === before.moment) throw new Error(`${said(before)} still stands after the press of ${id}: the press ${leftBy.length} of the leaving moves nothing`);
    }
  }
  // The page leaves at the step that finds its store took the ride (src/app/core.ts, saveAndLeave): a picture
  // and a call of the loop, RIDE_WAITS_MOST times at most, while the ride is still on hand.
  for (let waits = 0; waits < RIDE_WAITS_MOST && clock !== null; waits++) {
    await ask.draw();
    const now = await ask.step(1);
    stands = now.screen;
    clock = now.clock;
  }
  if (clock !== null) throw new Error(`the page still holds the ride after ${leftBy.join(', ')}: ${said(stands)} stands at step ${clock.step}; it did not keep the ride and leave`);
  return { steps: at.step, end: null, stands, twice, left: { way: left.way, of: replay.steps, half, ...at, from, pressed: leftBy, added } };
}

/** The saves made in this run, each a promise: one ride serves every still that names it. */
const SAVES = new Map();

/**
 * THE SAVE A STORED RIDE LEAVES, made once a run for each ride named (by the site, the file, its bytes and the
 * way it is left, where the road says one: a ride left midway leaves another save than the ride ridden whole): a
 * browser of its own is launched (`own`), the page that keeps its save opened in the window of the config the
 * ride was recorded in, the ride ridden (rideOnPage), the page's storage read, the browser closed. Gives
 * { entries, record }: what the storage held, a name to its words, for openGamePage's `save`, and what a still's
 * record says of the ride. A ride that was refused is refused for every still that names it.
 * @param {string} baseUrl
 * @param {string} named the ride as the view names it
 * @param {{ path: string, replay: any }} found readReplay's
 * @param {() => Promise<{ browser: any }>} own
 * @param {string | null} [left] the road's word of how the ride is left (ROAD_LEFT); none: it is ridden whole
 */
function riddenSave(baseUrl, named, found, own, left = null) {
  const rideSha256 = fileHash(found.path);
  const key = [baseUrl, found.path, rideSha256, left ?? ''].join('\n');
  if (!SAVES.has(key)) SAVES.set(key, makeSave(baseUrl, named, found, rideSha256, own, left));
  return SAVES.get(key);
}

async function makeSave(baseUrl, named, found, rideSha256, own, left) {
  const { replay } = found;
  if (replay?.start === null || typeof replay?.start !== 'object' || !Array.isArray(replay.inputs)) throw new Error(`${named} holds no ride (a start and its inputs)`);
  const window = windowsAsked(null).find((w) => replayFitsWindow(replay, w)) ?? null;
  if (window === null) throw new Error(`${named} was recorded in no window of the config${replay.start.view ? ` (its field is ${replay.start.view.w} by ${replay.start.view.h})` : ' (it names no field)'}: a ride is ridden in the window it was recorded in`);
  const first = SEAM.routes[RIDE_ROUTE];
  if (!first) throw new Error(`the play proof rides no route "${RIDE_ROUTE}" (tools/playproof.mjs, SEAM.routes)`);
  const startedAt = process.hrtime.bigint();
  const launched = await own();
  try {
    const opened = await openGamePage(launched.browser, baseUrl, window, { needs: [...NEEDS, ...RIDE_NEEDS], save: {} });
    try {
      const { page } = opened;
      const layout = await call(page, 'layout');
      if (replay.capRow !== layout.capRow) throw new Error(`${named} was recorded on the cap row ${replay.capRow}; the window ${window.name} plays on ${layout.capRow}`);
      const cdp = window.touch === true ? await opened.context.newCDPSession(page) : null;
      const rode = await rideOnPage({
        left: left === null ? null : { way: left, pause: SEAM.controls.pause, presses: [SEAM.controls.leave, SEAM.controls.saveAndLeave] },
        replay, path: named, first, results: SEAM.screens.results,
        lead: (screen) => SEAM.lead(screen),
        screen: () => call(page, 'screen'),
        controls: () => call(page, 'controls'),
        draw: () => stillBytes(page, {}),
        press: (control) => (cdp !== null ? fingerPress(page, cdp, control) : mousePress(page, control)),
        seed: (seed) => call(page, 'seedNextRun', seed),
        clock: () => call(page, 'clock'),
        begun: () => call(page, 'gameReplay'),
        queue: (inputs) => call(page, 'queueInputs', inputs),
        step: (steps) => call(page, 'advanceUntil', steps),
        run: () => call(page, 'run'),
      });
      const entries = await pageStorage(page);
      const names = Object.keys(entries);
      if (names.length === 0) throw new Error(`the page kept nothing in its storage after it rode ${named}: there is no save to meet`);
      if (opened.faults.length) throw new Error(`the page that rode ${named} said: ${opened.faults.join('; ')}`);
      return {
        entries,
        record: { ride: named, rideSha256, window: window.name, seed: replay.seed, level: replay.start.level, first: rode.first, pressed: rode.pressed, steps: rode.steps, end: rode.end, stands: `${rode.stands.id}/${rode.stands.moment}`, beside: rode.beside, twice: rode.twice, ...(rode.left ? { left: rode.left } : {}), entries: names.length, seconds: secondsSince(startedAt) },
      };
    } finally {
      await opened.close();
    }
  } finally {
    await launched.browser.close();
  }
}

/** The calls of the page a route is pressed on by, for a tool that opens the page itself. */
export const ROUTE_PAGE_NEEDS = ['openScreen', 'screen', 'run', 'gamePng', ...ROUTE_NEEDS];

/** The most presses a route may take to a level: a bound of this tool (the returning route takes four after the Title), no number of the game. */
const ROUTE_PRESSES_MOST = 8;

/**
 * The views of one window, written: the one engine of the judged list's views and of the level's stills and
 * clips (tools/view.mjs). `jobs`, of this window: [{ entry: { name, kind, view }, replay: { path, replay } | null,
 * file?, anyWindow?, diagnostic?, interface? }]. A view names its place in the replay by `second`, or by `tick`
 * on a `clock` of the page's toTick (step, world, wave). `file`: another name for the view's file under `out`.
 * `anyWindow`: the replay may be one recorded in another window's shape (said in the record as `ownWindow`).
 * `headless`: headlessHashes(rules), for a replay whose checkpoints the page can not meet (see there).
 * `own`: launches a browser for one view and gives { browser }: A VIEW OF NO STORED RIDE (a screen's still, a
 * route's clip) IS DRAWN IN A BROWSER OF ITS OWN, launched for it and closed after it (see pagesOf). With no
 * `own`, or where the launch fails, such a view is a fault by name and no picture of `browser`.
 * Gives a record a view, with what it cost in seconds; a view that could not be written carries `fault`.
 * @param {(() => Promise<{ browser: any }>) | null} [own]
 */
export async function writeWindow(browser, baseUrl, window, jobs, hz, fps, out, keepFrames, headless = null, own = null) {
  const done = [];
  for (const page of pagesOf(jobs)) {
    if (page.some((j) => j.replay !== null)) {
      done.push(...await writePage(browser, baseUrl, window, page, hz, fps, out, keepFrames, headless));
      continue;
    }
    const fault = (why) => page.map((j) => ({ name: j.entry.name, kind: j.entry.kind, window: window.name, fault: why }));
    // A road of a save that has ridden: the save is made first, in a browser of its own, once for the ride.
    let save = null;
    const road = page[0].entry.view?.road;
    if (typeof road?.ridden === 'string') {
      try {
        const lacks = roadLacks(road);
        if (lacks.length) throw new Error(`the view's road lacks ${lacks.join('; ')}`);
        if (own === null) throw new Error('no browser of its own was given to the engine (writeWindow, own)');
        save = await riddenSave(baseUrl, road.ridden, page[0].ridden ?? readReplay(road.ridden), own, road.left ?? null);
      } catch (e) {
        done.push(...fault(`the save of the view's road was not made: ${String(e.message ?? e).split('\n')[0]}`));
        continue;
      }
    }
    let launched;
    try {
      if (own === null) throw new Error('none was given to the engine (writeWindow, own)');
      launched = await own();
    } catch (e) {
      done.push(...fault(`a view of no stored ride is drawn in a browser of its own, and it was not launched: ${String(e.message ?? e).split('\n')[0]}`));
      continue;
    }
    try {
      done.push(...await writePage(launched.browser, baseUrl, window, page, hz, fps, out, keepFrames, headless, save));
    } finally {
      await launched.browser.close();
    }
  }
  return done;
}

/**
 * THE PAGES A WINDOW'S VIEWS ARE DRAWN ON (the lead's ruling of Dec 9, 2026, 10:08 AM MT: "a page of its own
 * for each screens still"). The views of stored rides on one page: those of one replay together in the order
 * of their places, so the page steps one way only. Then EACH VIEW OF NO STORED RIDE (a screen's still, a
 * route's clip) ON A PAGE OF ITS OWN, in the order given, AND THAT PAGE IN A BROWSER OF ITS OWN (writeWindow):
 * a screen's picture differed by up to 12 pixels of 1 part in 255 by what its browser did before it, a page
 * opened and closed without a picture included, and by how long ago (MEASURED on title/first_ride in the
 * upright phone, cause UNKNOWN: tests/capture/view-pages.test.ts has the figures). A page of its own in the
 * browser of the other views did not cure it; in a browser that did nothing before the picture is one.
 * PICK (the ruling says "a page of its own"; the page alone was built first and measured not to cure): the
 * browser of its own. To undo: hand writeWindow's `browser` to writePage for these pages as well.
 * PICK (the ruling names a screen's still): a route's clip, which begins at a screen too, has its own browser
 * as well, so that no still follows a route's walk. To undo: lay the route's job with the rides.
 * Gives the pages in their order, each the list of its jobs; the jobs are the ones handed, none made anew.
 * @param {{ entry: { view: { second?: number, tick?: number } }, replay: { path: string } | null }[]} jobs
 */
export function pagesOf(jobs) {
  const place = (j) => j.entry.view.second ?? j.entry.view.tick ?? 0;
  const rides = jobs.filter((j) => j.replay !== null).sort((a, b) => a.replay.path.localeCompare(b.replay.path) || place(a) - place(b));
  return [...(rides.length ? [rides] : []), ...jobs.filter((j) => j.replay === null).map((j) => [j])];
}

/** One page of a window's views (pagesOf), opened, its views written in the order given, closed: writeWindow's record of each. */
async function writePage(browser, baseUrl, window, order, hz, fps, out, keepFrames, headless, save = null) {
  const jobs = order;
  const done = [];
  let opened;
  const openedAt = process.hrtime.bigint();
  try {
    // `save`: riddenSave's, for the one view of a road of a save that has ridden: the page keeps the save and meets it.
    opened = await openGamePage(browser, baseUrl, window, { needs: NEEDS, ...(save === null ? {} : { save: save.entries }) });
  } catch (e) {
    return jobs.map((j) => ({ name: j.entry.name, kind: j.entry.kind, window: window.name, fault: String(e.message ?? e).split('\n')[0] }));
  }
  const openSeconds = secondsSince(openedAt);
  try {
    const layout = await call(opened.page, 'layout');
    let loaded = null;
    let diagnostic = 'none';
    let flashing = null;
    for (const job of order) {
      const { entry } = job;
      const { name, kind, view } = entry;
      const file = `${out}/${job.file ?? viewFile(name, kind)}`;
      const base = { name, kind, window: window.name, shows: view.shows ?? null, file };
      const faultsBefore = opened.faults.length;
      const startedAt = process.hrtime.bigint();
      const picture = job.interface === false ? { interface: false } : {};
      try {
        // The diagnostic view of the scene, where the page has the call for it.
        const asked = job.diagnostic ?? 'none';
        if (asked !== diagnostic) {
          const has = await opened.page.evaluate(() => typeof window.showcase.setDiagnostic === 'function');
          if (!has) throw new Error(`the game's page has no call for the diagnostic view "${asked}" (window.showcase.setDiagnostic): the app's Game does not fill Game.setDiagnostic of the contract yet (src/contracts/game.ts)`);
          await call(opened.page, 'setDiagnostic', asked);
          diagnostic = asked;
        }
        // The setting Flashing, where the view asks a word (tools/view.mjs --flashing): set as a player sets it,
        // and the app tells the scene at the next drawing. A word that is not the setting's start needs the call.
        if (job.flashing !== undefined && job.flashing !== flashing) {
          const has = await opened.page.evaluate(() => typeof window.showcase.setFlashing === 'function');
          if (has) {
            await call(opened.page, 'setFlashing', job.flashing);
            flashing = job.flashing;
          } else if (job.flashingMust === true) throw new Error(`the game's page has no call for the setting Flashing (window.showcase.setFlashing): the app's Game has no setFlashing and flashings, so "${job.flashing}" can not be told to the scene`);
        }
        // A list turned to its end is of a ride's still (tools/lib/game-page.mjs, turnToEnd): a word of SCROLLS.
        if (view.scroll !== undefined && !SCROLLS.includes(view.scroll)) throw new Error(`the view asks its list at "${view.scroll}": the words are ${SCROLLS.join(', ')}`);
        if (view.scroll !== undefined && (job.replay === null || kind !== 'still')) throw new Error(`the view asks its list at its ${view.scroll}, and that is of a still of a ride: ${job.replay === null ? 'a screen opened at a fixed moment is laid as its file stands' : 'a clip is the ride as it runs'}`);
        // Calls of the loop after the ride's last step are of a ride's still too, and never with a list turned.
        if (view.afterEnd !== undefined && (job.replay === null || kind !== 'still')) throw new Error(`the view asks ${view.afterEnd} calls of the loop after the ride's end, and that is of a still of a ride`);
        if (view.afterEnd !== undefined && (!Number.isInteger(view.afterEnd) || view.afterEnd < 0)) throw new Error(`the view asks "${view.afterEnd}" calls after the ride's end: a whole number, none or more`);
        if (view.afterEnd !== undefined && view.scroll !== undefined) throw new Error('the view asks calls after the ride\'s end and a list turned: in the death moment no list stands to be turned');
        if (kind === 'clip' && typeof view.route === 'string') {
          done.push({ ...base, ...(await routeClip(opened, window, view, { hz, fps, file, framesDir: keepFrames ? `${out}/${job.file ? `${job.file}-frames` : FRAMES}` : null, picture, headless, ride: job.ride ?? null })), seconds: secondsSince(startedAt) });
          loaded = null;
          continue;
        }
        if (job.replay === null && view.road !== undefined) {
          // The screen as a player meets it: reached by the road's presses, and no picture kept of a road that
          // ends elsewhere than the view names.
          loaded = null;
          if ((save !== null) !== (typeof view.road.ridden === 'string')) throw new Error(save === null ? `the view's road names the ride ${view.road.ridden} and no save of it was made` : 'the page holds a save and the view\'s road names no ride');
          const walked = await roadOnPage(opened, window, view, picture, save !== null);
          const road = { route: view.road.route, ...(save === null ? {} : { ridden: save.record }), first: `${walked.first.id}/${walked.first.moment}`, passed: walked.passed };
          if (walked.stands.id !== view.screen || (typeof view.moment === 'string' && walked.stands.moment !== view.moment)) throw new Error(`"${walked.stands.id}/${walked.stands.moment}" stands after the road (${road.first}${road.passed.map((p) => `, ${p.pressed} pressed: ${p.to}`).join('')}), not the screen the view names, ${view.screen}${typeof view.moment === 'string' ? `/${view.moment}` : ''}`);
          const still = await keepStill(opened.page, file, picture);
          const stands = await call(opened.page, 'screen');
          if (stands.id !== walked.stands.id || stands.moment !== walked.stands.moment) throw new Error(`"${stands.id}/${stands.moment}" stands after the picture, not the screen the road reached, ${walked.stands.id}/${walked.stands.moment}`);
          done.push({ ...base, screen: stands, road, bytes: still.bytes, sha256: still.sha256, width: still.width, height: still.height, seconds: secondsSince(startedAt) });
          continue;
        }
        if (job.replay === null) {
          await call(opened.page, 'openScreen', view.screen, ...(typeof view.moment === 'string' ? [view.moment] : []));
          loaded = null;
          const still = await keepStill(opened.page, file, picture);
          const stands = await call(opened.page, 'screen');
          if (stands.id !== view.screen || (typeof view.moment === 'string' && stands.moment !== view.moment)) throw new Error(`"${stands.id}/${stands.moment}" stands, not the screen the view names`);
          // A view kept at its composed look says so itself, and why (`composed`): its record carries the word.
          done.push({ ...base, screen: stands, ...(typeof view.composed === 'string' ? { composed: view.composed } : {}), bytes: still.bytes, sha256: still.sha256, width: still.width, height: still.height, seconds: secondsSince(startedAt) });
          continue;
        }
        const { path, replay } = job.replay;
        // A replay holds the cap row and the camera's field of the window it was recorded in: in another
        // window the rules still play it step for step, and the field's edges are not that window's player's.
        const sameRow = replay.capRow === layout.capRow;
        const ownWindow = sameRow && (replay.start.view === undefined || replayFitsWindow(replay, window));
        if (!ownWindow && job.anyWindow !== true) throw new Error(sameRow ? `${path} was recorded in a field of ${replay.start.view.w} by ${replay.start.view.h}, which is not the shape of the window ${window.name}` : `${path} was recorded on the cap row ${replay.capRow}; the window ${window.name} plays on ${layout.capRow}`);
        // Loaded and drawn once before any step (tools/lib/game-page.mjs, loadRide): the steps are taken when
        // what the page asked for at the load has come, so a step's picture is one picture, run after run.
        if (loaded !== path) { await loadRide(opened.page, replay, picture); loaded = path; }
        // The view's place: a second of the steps' clock, or a tick the page goes to on the clock named.
        let step;
        if (view.tick !== undefined) step = (await call(opened.page, 'toTick', view.tick, view.clock ?? 'step')).step;
        else step = stepOfSecond(view.second, hz);
        if (step > replay.steps) throw new Error(`second ${view.second} is step ${step}; ${path} has ${replay.steps} steps (${secondOfStep(replay.steps, hz).toFixed(2)} s)`);
        const second = view.second ?? secondOfStep(step, hz);
        const from = { replay: path, replaySha256: fileHash(path), seed: replay.seed, level: replay.start.level, second, step, ownWindow, diagnostic, flashing: job.flashing ?? null, interface: job.interface !== false };
        if (kind === 'still' && view.afterEnd !== undefined) {
          // A still inside the death moment (the lead's word of Dec 6, 2026, 9:45 AM MT: "a view rule for a call of
          // the fall"). toTick to a ride's last step passes the moment on to the end's screen (passEnd), so the
          // page goes to the step before it, takes the last step by the loop's own call, and then the calls asked:
          // the rules take no step in them, the app counts them and the scene plays the knight's fall.
          if (step !== replay.steps) throw new Error(`the view asks ${view.afterEnd} calls after the ride's end at step ${step}, and ${path} ends at step ${replay.steps}: the calls are counted from the ride's last step`);
          if (replay.end?.route !== 'death') throw new Error(`the view asks ${view.afterEnd} calls after the ride's end, and ${path} ends by ${replay.end?.route ?? 'no end'}: the moment after the end is a death's alone`);
          if (step < 1) throw new Error(`${path} has no step before its last`);
          await call(opened.page, 'toTick', step - 1);
          const ended = await call(opened.page, 'advance', 1);
          if (ended === null || ended.step !== step || ended.end === null || ended.end.route !== 'death') throw new Error(`the run does not end by a death at step ${step} on the page (it stands at ${ended === null ? 'no run' : `step ${ended.step}, ${ended.end === null ? 'not ended' : `ended by ${ended.end.route}`}`})`);
          const stood = await call(opened.page, 'screen');
          // The picture at the ending step itself, kept under the view's own name and written over below: what
          // the still is held against, so that a moment that does not play is a fault and no judged still.
          const atEnd = view.afterEnd > 0 ? await keepStill(opened.page, file, picture) : null;
          const now = view.afterEnd > 0 ? await call(opened.page, 'advance', view.afterEnd) : ended;
          // The replay is loaded anew for the next view: this page stands past the ride's end, where toTick passes no end.
          loaded = null;
          if (now === null || now.step !== step) throw new Error(`a call of the loop after the run's end at step ${step} took a step of the rules (the run stands at ${now === null ? 'no run' : `step ${now.step}`})`);
          const screen = await call(opened.page, 'screen');
          if (screen.id !== stood.id || screen.moment !== stood.moment) throw new Error(`${view.afterEnd} calls after the ride's end the screen "${screen.id}/${screen.moment}" stands, not the one of the ending step ("${stood.id}/${stood.moment}"): the death moment is over, and the still would be the end's screen`);
          const still = await keepStill(opened.page, file, picture);
          if (atEnd !== null && still.sha256 === atEnd.sha256) throw new Error(`the picture ${view.afterEnd} calls after the ride's end is the picture of the ending step itself (${still.sha256.slice(0, 12)}): the death moment does not play on this page`);
          const proof = await stateProof(opened.page, path, replay, step, headless);
          const flashingTold = await toldFlashing(opened.page, job.flashing);
          done.push({ ...base, ...from, flashingTold, run: now, screen, ...proof, afterEnd: view.afterEnd, ...(atEnd === null ? {} : { endSha256: atEnd.sha256 }), bytes: still.bytes, sha256: still.sha256, width: still.width, height: still.height, seconds: secondsSince(startedAt) });
          continue;
        }
        if (kind === 'still') {
          const now = await call(opened.page, 'toTick', step);
          // The list turned as a player's wheel turns it, before the picture is kept; turned back after it, the
          // picture held against the one before, so that the next still of this page is not a turned one unsaid.
          const hand = view.scroll === undefined ? null : wheelHand(opened.page, window, picture);
          const turned = hand === null ? null : await turnToEnd(hand);
          const still = await keepStill(opened.page, file, picture);
          if (turned !== null && still.sha256 !== turned.end) throw new Error(`the still kept (${still.sha256.slice(0, 12)}) is not the picture the list ended on (${turned.end.slice(0, 12)}): the page draws two pictures of one standing moment`);
          const screen = await call(opened.page, 'screen');
          if (hand !== null) await turnBack(hand, turned);
          const proof = await stateProof(opened.page, path, replay, step, headless);
          const flashingTold = await toldFlashing(opened.page, job.flashing);
          done.push({ ...base, ...from, flashingTold, run: now, screen, ...proof, ...(turned === null ? {} : { scroll: view.scroll, turns: turned.turns, ...(turned.place === undefined ? {} : { wheelAt: turned.place }), plainSha256: turned.first }), bytes: still.bytes, sha256: still.sha256, width: still.width, height: still.height, seconds: secondsSince(startedAt) });
          continue;
        }
        // The clip: its pictures one after another, then the encoder.
        const pictures = clipPictures(second, view.lengthSeconds, fps, hz);
        const last = pictures[pictures.length - 1];
        if (!last) throw new Error(`a clip of ${view.lengthSeconds} s at ${fps} pictures a second holds no picture`);
        if (last.step > replay.steps) throw new Error(`the clip ends at step ${last.step}; ${path} has ${replay.steps} steps (${secondOfStep(replay.steps, hz).toFixed(2)} s)`);
        const framesDir = `${out}/${job.file ? `${job.file}-frames` : FRAMES}`;
        // The pictures of a run before are taken away whether or not this run keeps its own.
        rmSync(at(framesDir), { recursive: true, force: true });
        let first = null;
        let end = null;
        // The ride's pictures in their order, a Level Up hand held its time (HAND_HELD): the clip's own length
        // is known when its last picture is given.
        const source = heldSource({
          count: pictures.length, hold: heldCount(fps),
          look: async (j) => {
            end = await call(opened.page, 'toTick', pictures[j].step);
            first ??= end;
            const clock = await call(opened.page, 'clock');
            const png = (await stillBytes(opened.page, { ...picture, alpha: pictures[j].alpha })).png;
            return { png, hand: Number.isInteger(clock?.handNo) ? `hand ${clock.handNo}` : null, step: pictures[j].step };
          },
        });
        const cap = keptClipCap(pictures.length / fps);
        const written = await writeClip({ fps, file, framesDir: keepFrames ? framesDir : null, picture: source.picture, under: cap });
        if (source.drawn() !== pictures.length) throw new Error(`the clip ended after ${source.drawn()} of the ${pictures.length} pictures of its stretch`);
        const size = { width: written.width, height: written.height };
        const picturesSeconds = secondsSince(startedAt);
        const proof = await stateProof(opened.page, path, replay, last.step, headless);
        const flashingTold = await toldFlashing(opened.page, job.flashing);
        done.push({
          ...base, ...from, flashingTold, lengthSeconds: view.lengthSeconds, fps, pictures: written.pictures, ridePictures: pictures.length,
          playsSeconds: Number((written.pictures / fps).toFixed(3)), held: source.held, heldSeconds: HAND_HELD.seconds, firstStep: pictures[0].step, lastStep: last.step,
          firstTick: first.tick, lastTick: end.tick, ...proof, ...size, bytes: statSync(at(file)).size, sha256: fileHash(file),
          frames: keepFrames ? framesDir : null, seconds: secondsSince(startedAt), picturesSeconds, capBitsASecond: cap.bitsASecond, capBytes: cap.bytes,
        });
      } catch (e) {
        const more = opened.faults.length > faultsBefore ? ` (the page faulted: ${opened.faults.slice(faultsBefore).join('; ')})` : '';
        done.push({ ...base, fault: `${String(e.message ?? e).split('\n')[0]}${more}`, seconds: secondsSince(startedAt) });
      }
    }
    if (opened.outside.length) for (const d of done) d.fault ??= `the page asked for ${opened.outside.length} addresses outside this machine`;
    for (const d of done) d.openSeconds = openSeconds;
  } finally {
    await opened.close();
  }
  return done;
}

/** The command's words: the ones that take a value, and the ones that are said alone. */
export const WORDS = { moments: 'value', only: 'value', views: 'value', out: 'value', fps: 'value', 'keep-frames': 'alone', gpu: 'alone' };
/** The words that go with `--moments`: it alone, and no unit. */
const MOMENTS_WORDS = { moments: WORDS.moments };

/** The command. @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args) */
export async function main(a = args()) {
  // Before anything is read or built: a word that is not the command's is refused (tools/lib/replay-run.mjs, knownWords).
  knownWords(a, WORDS, { tool: 'node tools/views.mjs', bare: 1, head: 'tools/views.mjs' });
  // Then, before a ride is played, drawn or stored: the data on disk is the data set the MANIFEST names, or
  // the command ends here with NOT JUDGED (row O2013; tools/lib/judged-data.mjs).
  refuseDataOnDisk();
  if (a.moments !== undefined) {
    knownWords(a, MOMENTS_WORDS, { tool: 'node tools/views.mjs --moments <replay>', head: 'tools/views.mjs' });
    return moments(a.moments);
  }
  const unit = a._[0];
  if (!unit) throw new Error('Usage: node tools/views.mjs <unit> [--only still1,clip] [--views file.json] [--out dir] [--fps N] [--keep-frames] | --moments <replay>');
  const cfg = readJson(CONFIG);
  const trial = typeof a.views === 'string';
  if (trial && !Object.hasOwn(cfg.units ?? {}, unit)) throw new Error(`There is no unit "${unit}" in ${CONFIG}. The units are: ${Object.keys(cfg.units ?? {}).join(', ')}.`);
  const where = trial ? a.views : `units.${unit}.views of ${CONFIG}`;
  let entries = trial ? viewsOf(readJson(a.views), a.views) : unitViews(unit, cfg);
  const clip = entries.find((e) => e.name === CLIP) ?? null;
  const only = list(a.only);
  if (only !== null) {
    const unknown = only.filter((n) => !entries.some((e) => e.name === n));
    if (unknown.length) throw new Error(`${where} holds no view "${unknown.join('", "')}". Its views are: ${entries.map((e) => e.name).join(', ')}.`);
    entries = entries.filter((e) => only.includes(e.name));
  }
  const out = typeof a.out === 'string' ? a.out : `${OUT}/${unit}`;
  const windows = configWindows(cfg);
  const results = [];
  const jobs = [];

  // What is not set is said first, a view a line, before any browser.
  const rules = await openRules();
  let hz;
  try {
    hz = rules.data.stepHz;
    for (const entry of entries) {
      const lacks = viewLacks(entry, Object.keys(windows));
      if (lacks.length) { results.push({ name: entry.name, kind: entry.kind, window: entry.view?.window ?? null, shows: entry.view?.shows ?? null, notSet: lacks, fault: `not set: it lacks ${lacks.join(', ')}` }); continue; }
      const window = { ...windows[entry.view.window], name: entry.view.window };
      if (entry.kind === 'still' && typeof entry.view.screen === 'string') {
        // The ride a road's save is made by, where the road names one: read, refused by name as a view's replay
        // is, and of a committed file where the view is the config's.
        if (typeof entry.view.road?.ridden === 'string') {
          try {
            const found = readReplay(entry.view.road.ridden);
            rules.sim.refuseReplay(found.replay, rules.data);
            const committed = isCommitted(found.path);
            if (!trial && committed !== true) throw new Error(`${found.path} is not committed${committed === null ? ' as far as git says' : ' (or is changed since)'}: a save is made by a committed replay`);
            jobs.push({ entry, window, replay: null, ridden: found, riddenCommitted: committed });
          } catch (e) {
            results.push({ name: entry.name, kind: entry.kind, window: window.name, shows: entry.view.shows ?? null, fault: isRefusal(e) ? `the ride of its save is refused (${e.name}): ${e.message}` : String(e.message ?? e) });
          }
          continue;
        }
        jobs.push({ entry, window, replay: null });
        continue;
      }
      if (entry.kind === 'clip' && typeof entry.view.route === 'string') {
        // The ride its level is ridden by, where the view names one: read, refused by name as a view's replay
        // is, and of a committed file where the view is the config's.
        let ride = null;
        if (typeof entry.view.ride === 'string') {
          try {
            const found = readReplay(entry.view.ride);
            rules.sim.refuseReplay(found.replay, rules.data);
            const committed = isCommitted(found.path);
            if (!trial && committed !== true) throw new Error(`${found.path} is not committed${committed === null ? ' as far as git says' : ' (or is changed since)'}: a view is ridden by a committed replay`);
            ride = { path: entry.view.ride, replay: found.replay, committed, grid: rules.sim.STEER_GRID, stick: await stickRules(rules) };
          } catch (e) {
            results.push({ name: entry.name, kind: entry.kind, window: window.name, shows: entry.view.shows ?? null, fault: isRefusal(e) ? `its ride is refused (${e.name}): ${e.message}` : String(e.message ?? e) });
            continue;
          }
        }
        jobs.push({ entry, window, replay: null, ride });
        continue;
      }
      try {
        const found = replayOfView(entry, clip, window);
        // Refused by name before a step: a replay of another data set or another file format is no view's.
        rules.sim.refuseReplay(found.replay, rules.data);
        const committed = isCommitted(found.path);
        // A view of the config comes from a committed replay (kit/07 l.97); a trial's may lie anywhere.
        if (!trial && committed !== true) throw new Error(`${found.path} is not committed${committed === null ? ' as far as git says' : ' (or is changed since)'}: a view comes from a committed replay`);
        jobs.push({ entry, window, replay: found, committed });
      } catch (e) {
        results.push({ name: entry.name, kind: entry.kind, window: window.name, shows: entry.view.shows ?? null, fault: isRefusal(e) ? `its replay is refused (${e.name}): ${e.message}` : String(e.message ?? e) });
      }
    }
  } catch (e) {
    await rules.close();
    throw e;
  }
  const fps = a.fps === undefined ? hz : Number(a.fps);
  if (!(fps > 0)) throw new Error('--fps is a number above 0.');
  const needsClip = jobs.some((j) => j.entry.kind === 'clip');
  const encoder = needsClip ? encoderFound() : null;
  if (needsClip && encoder === null) {
    for (const j of jobs.filter((x) => x.entry.kind === 'clip')) results.push({ name: j.entry.name, kind: 'clip', window: j.window.name, shows: j.entry.view.shows ?? null, fault: `this machine has no ${ENCODER.program}: the clip is not made` });
  }
  const toWrite = jobs.filter((j) => j.entry.kind !== 'clip' || encoder !== null);

  let launched = null;
  try {
    if (toWrite.length) {
      ensureBuilt();
      const site = await serveDist();
      launched = await launch({ gpu: Boolean(a.gpu) });
      const headless = headlessHashes(rules);
      try {
        for (const window of windowsAsked([...new Set(toWrite.map((j) => j.window.name))], cfg)) {
          const written = await writeWindow(launched.browser, site.url, window, toWrite.filter((j) => j.window.name === window.name), hz, fps, out, Boolean(a['keep-frames']), headless, () => launch({ gpu: Boolean(a.gpu) }));
          for (const w of written) {
            const job = toWrite.find((j) => j.entry.name === w.name);
            results.push(job && job.replay ? { ...w, replayCommitted: job.committed } : job && job.ridden && w.road?.ridden ? { ...w, road: { ...w.road, ridden: { ...w.road.ridden, committed: job.riddenCommitted } } } : w);
          }
        }
      } finally {
        await launched.browser.close();
        await site.close();
      }
    }
  } finally {
    await rules.close();
  }

  results.sort((x, y) => entries.findIndex((e) => e.name === x.name) - entries.findIndex((e) => e.name === y.name));
  const written = results.filter((r) => !r.fault);
  const pass = results.length > 0 && written.length === results.length;
  for (const r of results) {
    if (r.fault) console.log(`views:   FAIL  ${r.name}${r.window ? ` (${r.window})` : ''}: ${r.fault}`);
    else if (r.replay) console.log(`views:   pass  ${r.name} (${r.window}): ${r.file}, ${r.width} x ${r.height}, ${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)}; seed ${r.seed} of ${r.level} at second ${r.second} (step ${r.step})${r.kind === 'clip' ? `, ${clipLength(r)}${heldWords(r.held, r.fps)}${capWords(r)}` : `, the screen ${r.screen.id}/${r.screen.moment}`}; ${r.stateEqual === 'headless' ? 'the state equal to the rules played headless to that step' : `${r.checkpointsMet} checkpoints met`}${turnedWords(r)}${afterEndSaid(r)}; from ${r.replay}${r.replayCommitted === true ? '' : ' (NOT committed)'}`);
    else if (r.route) console.log(`views:   pass  ${r.name} (${r.window}): ${r.file}, ${r.width} x ${r.height}, ${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)}; ${r.lengthSeconds} s as ${r.pictures} pictures at ${r.fps} a second${capWords(r)}; ${routeWords({ route: r.route, fps: r.fps, walked: r.walked, level: r.levelPart, levelId: r.level, seed: r.seed, ride: r.ride, ridden: r.ridden })}${rideTakenWords(r)}; before its first picture ${r.before.screen.id}/${r.before.screen.moment} was pressed on by ${r.before.pressed}; each menu held ${r.heldSeconds} s; the state of its last step equal to the rules played headless from the run's own replay`);
    else console.log(`views:   pass  ${r.name} (${r.window}): ${r.file}, ${r.width} x ${r.height}, ${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)}; the screen ${r.screen.id}/${r.screen.moment}${roadWords(r.road, r.composed)}`);
  }
  writeJson(`${out}/views.json`, record({ made: mt(), unit, from: where, trial, stepHz: hz, clipFps: fps, encoder, browser: launched?.version ?? null, drawing: launched?.drawing ?? null, pass, views: results }));
  const notSet = results.filter((r) => r.notSet).length;
  console.log(`views: ${pass ? 'PASS' : 'FAIL'}  ${unit}: ${written.length} of ${results.length} views written${trial ? ` (a trial: the views are ${where}'s, not the config's)` : ''}${notSet ? `; ${notSet} not set in ${where} (the Builder sets them in the phase that first builds the unit: kit/07-QUALITY-BAR.md, Judged stills and frames)` : ''}; record: ${out}/views.json`);
  return pass ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/views.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`views: ${e.message ?? e}`);
    process.exit(1);
  });
}
