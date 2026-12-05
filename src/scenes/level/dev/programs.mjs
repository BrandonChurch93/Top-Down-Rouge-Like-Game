// NO PROGRAM IS MADE INSIDE A RIDE (R134, the lead's order of Dec 5, 2026, 12:51 AM MT: "that program is made
// before the ride's first step ... a test that fails when any program is made after a ride's first step"),
// measured on the BUILT page (dist/), the game in the driven drive, a stored ride of replays/.
//   node src/scenes/level/dev/programs.mjs [--replay la1-1-all-seed-0] [--windows wide,ipad] [--seconds 8] [--every 1] [--gpu]
//   (--every N draws a picture at every Nth step alone: a survey of a long ride; the proof is every step.)
// In each window named (all four where none is): the page is opened with the card's own words counted (every
// program linked, every texture made, every frame buffer made: counted in the page before any script of the
// game runs, by the names WebGL 2 itself gives them); the ride is loaded and its FIRST PICTURE drawn with no
// step (as the app draws a land's first picture, src/app/game.ts, loop); then the ride is stepped tick by
// tick and a picture drawn after each, to `seconds` of the ride.
// What is read: the programs made before the first step, each by the name the engine writes into its source,
// and its cost in ms (from the first word of its making to the card's answer that it is linked: read inside
// the page by the page's own clock, which is a measure of the machine and reaches no rule and no pixel); and
// every program made AFTER the first step, with the step at which it was made. The exit code is 0 only when
// none was made after the first step. Facts to out/work/scene/programs/PROGRAMS[-windows].json.
// No number of the game is typed here: the windows are config/showcase.json's, the steps a second the plan's.
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at, readJson } from '../../../../tools/lib.mjs';
import { launch, serveDist } from '../../../../tools/browser.mjs';
import { SEAM, windowSpecs } from '../../../../tools/playproof.mjs';
import { windowNames } from '../../../../tools/lib/game-page.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';

const a = args();
const names = typeof a.windows === 'string' ? a.windows.split(',') : windowNames();
const REPLAY = typeof a.replay === 'string' ? a.replay : 'la1-1-all-seed-0';
const SECONDS = typeof a.seconds === 'string' ? Number(a.seconds) : 8;
const EVERY = typeof a.every === 'string' ? Number(a.every) : 1;
const OUT = 'out/work/scene/programs';
const file = readJson(`replays/${REPLAY}.json`);
// The rules' steps a second, from the rules' own data.
const rules = await openRules();
const HZ = rules.data.stepHz;
await rules.close();

/** Runs in the page before any script of it: the card's words of making, counted. */
function count() {
  const made = { programs: [], textures: 0, frameBuffers: 0, step: -1, sized: [] };
  window.__made = made;
  const gl = WebGL2RenderingContext.prototype;
  const sources = new WeakMap();
  const began = new WeakMap();
  const shaderSource = gl.shaderSource;
  gl.shaderSource = function (shader, source) { sources.set(shader, source); return shaderSource.call(this, shader, source); };
  const createProgram = gl.createProgram;
  gl.createProgram = function () { const p = createProgram.call(this); began.set(p, { names: [] }); return p; };
  const attachShader = gl.attachShader;
  gl.attachShader = function (program, shader) {
    const name = /#define\s+SHADER_NAME\s+(\S+)/.exec(sources.get(shader) ?? '');
    began.get(program)?.names.push(name ? name[1] : 'unnamed');
    return attachShader.call(this, program, shader);
  };
  const linkProgram = gl.linkProgram;
  gl.linkProgram = function (program) {
    linkProgram.call(this, program);
    // The card's answer is waited for here, as the engine waits for it at the program's first use.
    const ok = this.getProgramParameter(program, this.LINK_STATUS);
    const b = began.get(program);
    const source = sources.get(this.getAttachedShaders(program)?.[1] ?? null) ?? '';
    made.programs.push({ names: b ? [...new Set(b.names)] : [], step: made.step, linked: ok, flat: source.includes('vFlat') });
  };
  const createTexture = gl.createTexture;
  gl.createTexture = function () { made.textures += 1; return createTexture.call(this); };
  // A texture given its room inside the ride, by its size (a picture laid on the card, or a room to draw into).
  const texImage2D = gl.texImage2D;
  gl.texImage2D = function (...given) {
    if (made.step >= 1) {
      const src = given[given.length - 1];
      const size = given.length >= 9 ? [given[3], given[4]] : [src?.width ?? 0, src?.height ?? 0];
      made.sized.push({ step: made.step, w: size[0], h: size[1], from: given.length >= 9 ? (src === null || src === undefined ? 'room' : 'bytes') : (src?.constructor?.name ?? 'picture') });
    }
    return texImage2D.apply(this, given);
  };
  const createFramebuffer = gl.createFramebuffer;
  gl.createFramebuffer = function () { made.frameBuffers += 1; return createFramebuffer.call(this); };
}

const site = await serveDist();
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const round = (n) => Math.round(n * 10) / 10;
const facts = { replay: REPLAY, seconds: SECONDS, aPictureEvery: EVERY, browser: version, drawing, page: 'dist/ (npm run build), the driven drive', windows: {} };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const w of windowSpecs(names)) {
    const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1, hasTouch: w.touch === true, colorScheme: 'dark', reducedMotion: 'no-preference' });
    const outside = [];
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(site.url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    await context.addInitScript(count);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${site.url}${SEAM.url(w.name)}`, { waitUntil: 'load' });
    await page.evaluate(() => window.showcase.ready);
    const read = () => page.evaluate(() => ({ programs: window.__made.programs.length, textures: window.__made.textures, frameBuffers: window.__made.frameBuffers }));
    const atBoot = await read();
    const info = await page.evaluate((name) => window.showcase.loadReplay(name), REPLAY);
    // THE LAND'S FIRST PICTURE, with no step: what the first drawing costs lies here, before the ride's clock begins.
    const t0 = process.hrtime.bigint();
    await page.evaluate(() => window.showcase.renderGame({}));
    const firstPictureMs = Number(process.hrtime.bigint() - t0) / 1e6;
    const atLoad = await read();
    // THE RIDE, tick by tick, a picture after each.
    const steps = Math.min(file.steps, Math.round(SECONDS * HZ));
    if (!(steps > 0) || !(EVERY >= 1) || info.seed !== file.seed) throw new Error(`The ride gives no steps for ${SECONDS} s, or the page loaded another ride (${JSON.stringify(info).slice(0, 200)})`);
    // Each step and its picture are timed from this side (the page reads no clock): the call's own way there
    // and back is in every step alike, so a making stands out of the middle value by its own length.
    const all = [];
    const makings = [];
    let worst = { ms: 0, step: 0 };
    for (let i = EVERY; i <= steps; i += EVERY) {
      const t = process.hrtime.bigint();
      const grew = await page.evaluate(async (at) => {
        const m = window.__made;
        m.step = at;
        const was = [m.programs.length, m.textures, m.frameBuffers];
        window.showcase.toTick(at);
        await window.showcase.renderGame({});
        return { programs: m.programs.length - was[0], textures: m.textures - was[1], frameBuffers: m.frameBuffers - was[2] };
      }, i);
      const ms = Number(process.hrtime.bigint() - t) / 1e6;
      all.push(ms);
      if (ms > worst.ms) worst = { ms, step: i };
      if (grew.programs > 0 || grew.textures > 0 || grew.frameBuffers > 0) makings.push({ step: i, ms, ...grew });
    }
    all.sort((x, y) => x - y);
    const end = await page.evaluate(() => { const m = window.__made; return { sized: m.sized, programs: m.programs, textures: m.textures, frameBuffers: m.frameBuffers }; });
    const rode = { worst, median: all[Math.floor(all.length / 2)], makings, ...end };
    /** The length of the step and picture a thing was made in. */
    const stepMs = (step) => round(makings.find((k) => k.step === step)?.ms ?? -1);
    const before = rode.programs.filter((p) => p.step < 1);
    const after = rode.programs.filter((p) => p.step >= 1);
    const flat = rode.programs.filter((p) => p.flat);
    facts.windows[w.name] = {
      width: w.width, height: w.height, steps,
      programs: { atBoot: atBoot.programs, atTheLandsFirstPicture: atLoad.programs, afterTheFirstStep: after.length },
      madeBeforeTheFirstStep: before.map((p) => ({ names: p.names, flat: p.flat })),
      madeAfterTheFirstStep: after.map((p) => ({ names: p.names, step: p.step, stepMs: stepMs(p.step), flat: p.flat })),
      theFlatProgram: flat.map((p) => ({ step: p.step, stepMs: p.step >= 1 ? stepMs(p.step) : null })),
      textures: { atBoot: atBoot.textures, atTheLandsFirstPicture: atLoad.textures, atTheEnd: rode.textures },
      frameBuffers: { atBoot: atBoot.frameBuffers, atTheLandsFirstPicture: atLoad.frameBuffers, atTheEnd: rode.frameBuffers },
      theLandsFirstPictureMs: round(firstPictureMs),
      worstStepAndPicture: { ms: round(rode.worst.ms), step: rode.worst.step },
      medianStepAndPictureMs: round(rode.median), aPictureEvery: EVERY,
      // Every step of the ride at which the card was asked to make a thing, with the time of that step and its picture.
      stepsWithAMaking: rode.makings.map((k) => ({ ...k, ms: round(k.ms) })),
      texturesGivenRoomInTheRide: rode.sized,
      errors, outside,
    };
    const line = after.length ? `FAULT ${after.length} made after the first step: ${after.map((p) => `${p.names.join('+')}${p.flat ? ' (flat)' : ''} at step ${p.step}, its step and picture ${stepMs(p.step)} ms`).join('; ')}` : 'none after the first step';
    console.log(`programs: ${w.name} ${w.width}x${w.height}, ${steps} steps: ${before.length} before the first step (${atBoot.programs} at boot), ${line}; the flat program ${flat.length ? `at step ${flat[0].step}` : 'never made'}; textures ${atLoad.textures} at the first picture, ${rode.textures} at the end; first picture ${round(firstPictureMs)} ms; worst step and picture ${round(rode.worst.ms)} ms at step ${rode.worst.step} (median ${round(rode.median)} ms); a making on ${rode.makings.length} steps`);
    if (after.length || errors.length || outside.length) failed = true;
    if (errors.length) console.error(`programs: ${w.name}: the page said: ${errors.join(' | ')}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
facts.failed = failed;
writeFileSync(at(`${OUT}/PROGRAMS${typeof a.windows === 'string' ? `-${names.join('-')}` : ''}${typeof a.tag === 'string' ? `-${a.tag}` : ''}.json`), JSON.stringify(facts, null, 1));
process.exit(failed ? 1 : 0);
