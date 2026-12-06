// THE STILLS OF A LORD'S BEAM IN THE GAME ITSELF, FROM A RIDE OF THE RULES (the lead's order of Dec 6, 2026,
// 2:14 PM MT: "one still by the rules once a tree carries the beam of a lord"; his rule of 6:29 AM MT that
// day: "one sheet from a ride of the rules (not hand-set), the computer and the upright phone, the tell at
// three moments and the strike at three, at true size"):
//   node src/world/marks/dev/lord-beam-still.mjs --window <wide|phoneUpright> [--steer <none|east|west|south|north>] [--level LA5.10] [--card F1] [--out <dir>]
//        [--play <none|lord>] [--told <flee|hold|stand>]
// The built game's own page (dist/, tools/browser.mjs: serveDist and launch; `npm run build` first), in its
// capture mode. Nothing of the mark is set by hand: the rules lay it and the scene hands it to the painter.
//
// HOW IT COMES TO THE LORD (the lords' builder's probe f1_still.mjs of LORD 62, his mail of Dec 6, 2026,
// 2:36 PM MT, READ and followed): the level is entered at its start, the fights before the last are written
// into the state as done, the lord's warning is set due, and from there the page is advanced a tick of the
// rules at a time, a card pressed where an overlay asks one, until the lord's own card is told. IT IS A JUMP
// NO PLAYER RIDES (Level 1, the run's first second): the hero is as he starts, no enemy of the fights
// before stands. From the lord's warning on, every tick is the rules' own.
// `--steer`: the one input of the ride, queued once before the lord's warning: the hero is steered that way
// for the whole ride (none: he stands where the level sets him, and a beam that reaches him is spent on him).
//
// For the card: <window>-<steer>-tell-{first,half,last}.png and <window>-<steer>-strike-{first,half,last}.png (the
// first, the middle and the last of the step's ticks at which a mark of the lord stood from its first on), the whole
// stage at its own pixels, and <window>-<steer>.json: for each still the tick, the lord's step, the place of the
// lord, the window and every mark of the lord then (its word, its phase, its fan), and `box`, the fan's
// bounds on the stage in pixels (the sheet's cut); and `stands`, for each tick of the strike, whether a mark
// of the lord stood then. Every figure of it is a tool's: STATED.
// `--play lord` (a card of a later phase, V5 of Phase III: the lords' builder's mail of Dec 6, 2026, 3:29 PM
// MT, "ride by play ... until state().boss.phase is 3, then steer at the lord and wait for boss.own.card"):
// from the lord's lock on the hero is STEERED AT THE LORD, tick by tick, a new steer queued where the way
// changes, and stops within `NEAR_RADII` of the lord's own radius; his weapons bring the lord through his
// gates by the rules, nothing of the lord is written. The hero is kept alive by the rules' own test switch
// (Core.rideAt's second word, as tests/sim/boss/lords/lord-ride-by-play.test.ts). `--told`: what the hero
// does from the first tick of the card's tell: flee (steered straight away from the lord), hold (still
// steered at him) or stand (the stick let go). The json says the lord's phase at each still, the ticks the
// ride took from the lock and whether the strike was spent on the hero (`stands`).
// Drawn in software (SwiftShader); a real GPU is UNKNOWN.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const { launch, serveDist } = await import(`${ROOT}/tools/browser.mjs`);
const args = process.argv.slice(2);
const arg = (name, or) => { const i = args.indexOf(`--${name}`); return i < 0 ? or : args[i + 1]; };
const windowName = arg('window', 'wide');
const level = arg('level', 'LA5.10');
const card = arg('card', 'F1');
const steer = arg('steer', 'none');
const play = arg('play', 'none');
const told = arg('told', 'flee');
if (!['none', 'lord'].includes(play)) throw new Error(`There is no play "${play}": none, lord`);
if (!['flee', 'hold', 'stand'].includes(told)) throw new Error(`There is no "${told}": flee, hold, stand`);
/** The grid of steering (src/sim/contract/inputs.ts, STEER_GRID: a constant of the file format, read from the page's module where it gives it). */
const GRID = 1000;
/** The tool's own: the hero steered at the lord stops within this many of the lord's own radius. */
const NEAR_RADII = 2;
/** The ways the hero is steered: a direction alone, as the page's steer reads it (no number of the game). */
const WAYS = { none: [0, 0], east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
if (!(steer in WAYS)) throw new Error(`There is no way "${steer}": ${Object.keys(WAYS).join(', ')}`);
const out = resolve(ROOT, arg('out', 'out/work/marks/lord-beam'));
/** The tool's own bounds, no number of the game: how many ticks it waits for a thing before it gives up. */
const WAIT = { strip: 2000, card: 200000 };
/** How far off the place steered to lies, in the page's own units: far enough to be a direction alone. */
const FAR = 1000;
mkdirSync(out, { recursive: true });

const site = await serveDist();
const { browser, version, drawing } = await launch({});
try {
  // The page sizes its own stage from the window it is asked; the viewport here is the browser's alone.
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=capture&window=${windowName}&scene=game`);
  const rode = await page.evaluate(async ({ level, card, WAIT, way, play, told, GRID, NEAR_RADII }) => {
    await window.showcase.ready;
    const g = window.game;
    const fights = g.core.data.level(level).fights;
    const fight = fights.length - 1;
    g.core.rideAt(level, true);
    await g.draw();
    const strip = g.state().view.base.hudTop;
    for (let i = 0; i < fight; i++) g.state().fightsDone.push(i);
    const press = () => {
      if (g.state().run.overlay === null) return;
      const c = g.controls().find((x) => x.id.startsWith('card:') && x.enabled);
      if (c !== undefined) g.pressControl(c.id);
    };
    for (let n = 0; fight > 0 && g.state().view.base.hudTop === strip; n++) {
      if (n >= WAIT.strip) throw new Error('the strip of the lord\'s block was never told to the rules');
      g.advance(1); press();
    }
    g.state().due.bossWarning = fight;
    g.queueInputs([{ type: 'steer', x: way[0], y: way[1], tick: g.state().clock.tick + 1 }]);
    const stage = document.getElementById('stage');
    const geo = () => {
      const st = g.state(); const b = st.boss; const v = st.view;
      const e = b ? st.enemies.find((x) => x.id === b.enemyId) : undefined;
      const perL = stage.width / v.w;
      const px = (p) => ({ x: (p.x - (v.x - v.w / 2)) * perL, y: (p.y - (v.y - v.h / 2)) * perL });
      let box = null;
      const marks = st.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').map((h) => {
        const m = h.mark; const s = m?.shape;
        const row = { id: h.id, card: h.own?.card ?? null, phase: h.phase, word: m?.kind ?? null, wide: m?.wide ?? null, hurt: h.shape.kind };
        if (s && s.kind === 'sector') {
          row.fan = { x: s.x, y: s.y, rInner: s.rInner, rOuter: s.rOuter, dir: s.dir, halfAngle: s.halfAngle };
          // The fan's bounds on the stage: its point and its far arc, walked.
          const pts = [px({ x: s.x, y: s.y })];
          const steps = 64;
          for (let i = 0; i <= steps; i++) {
            const a = s.dir - s.halfAngle + (2 * s.halfAngle * i) / steps;
            pts.push(px({ x: s.x + Math.cos(a) * s.rOuter, y: s.y + Math.sin(a) * s.rOuter }));
          }
          const xs = pts.map((p) => p.x); const ys = pts.map((p) => p.y);
          const one = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
          box = box === null ? one : { left: Math.min(box.left, one.left), right: Math.max(box.right, one.right), top: Math.min(box.top, one.top), bottom: Math.max(box.bottom, one.bottom) };
        }
        return row;
      });
      return {
        tick: st.clock.tick, stage: b?.stage ?? null, step: b?.own?.step ?? null, card: b?.own?.card ?? null, phase: b?.own?.phase ?? null, riderHp: st.rider.hp ?? null, lordHp: e ? e.hp : null, lordMaxHp: e ? e.maxHp : null,
        width: stage.width, height: stage.height, pxPerL: perL, hudTopPx: v.base.hudTop * v.zoom * perL,
        lord: e ? { x: e.pos.x, y: e.pos.y, px: px(e.pos) } : null, rider: { x: st.rider.pos.x, y: st.rider.pos.y, px: px(st.rider.pos) },
        box, marks,
        // What else the rules hold on the ground then, said so that a thing seen in a still can be named.
        others: st.hazards.filter((h) => h.owner !== 'boss' && h.phase !== 'spent').map((h) => ({ id: h.id, owner: h.owner, phase: h.phase, word: h.mark?.kind ?? null, hurt: h.shape.kind, px: px({ x: h.shape.x ?? h.shape.x1 ?? 0, y: h.shape.y ?? h.shape.y1 ?? 0 }) })),
      };
    };
    const snap = async () => {
      await g.draw({ alpha: 1 });
      return { ...geo(), url: stage.toDataURL('image/png') };
    };
    const own = () => g.state().boss?.own ?? {};
    // The play: the stick, set anew before each tick of the rules where its way changed.
    let held = null;
    let lockTick = -1;
    const stick = () => {
      if (play !== 'lord') return;
      const st = g.state(); const b = st.boss;
      const e = b ? st.enemies.find((x) => x.id === b.enemyId) : undefined;
      if (!b || !e || b.stage === 'warning') return;
      if (lockTick < 0) lockTick = st.clock.tick;
      const dx = e.pos.x - st.rider.pos.x; const dy = e.pos.y - st.rider.pos.y; const d = Math.hypot(dx, dy);
      const onCard = b.own?.card === card && (b.own?.step === 'tell' || b.own?.step === 'strike');
      let sign = d > e.radius * NEAR_RADII ? 1 : 0;
      if (onCard) sign = told === 'flee' ? -1 : told === 'hold' ? sign : 0;
      const sx = d > 0 ? Math.round((dx / d) * GRID * sign) : 0; const sy = d > 0 ? Math.round((dy / d) * GRID * sign) : 0;
      if (held === null || sx !== held[0] || sy !== held[1]) { held = [sx, sy]; g.queueInputs([{ type: 'steer', x: sx, y: sy, tick: st.clock.tick + 1 }]); }
    };
    const until = (ok, what) => {
      for (let n = 0; n < WAIT.card; n++) {
        if (ok()) return;
        stick(); g.advance(1); press();
        if (g.state().run.end !== null) throw new Error(`the run ended before ${what}`);
      }
      throw new Error(`never: ${what}`);
    };
    // Every tick of a step is drawn and kept, and the first, the middle and the last of them are handed out.
    const whole = async (step) => {
      until(() => g.state().boss?.stage === 'fight' && own().card === card && own().step === step, `the ${step} of ${card}`);
      const all = [];
      while (own().card === card && own().step === step) { all.push(await snap()); stick(); g.advance(1); press(); }
      // The three moments are of the ticks at which a mark of the lord stood from the step's first on (a beam
      // spent on the hero stands no longer: the stills are of the mark, not of the bare floor after it).
      const stood = all.findIndex((s) => s.marks.length === 0);
      const shown = stood <= 0 ? all : all.slice(0, stood);
      const half = Math.floor((shown.length - 1) / 2);
      return { ticks: all.length, stands: all.map((s) => s.marks.length > 0), stills: [['first', shown[0]], ['half', shown[half]], ['last', shown[shown.length - 1]]].map(([label, s]) => ({ label: `${step}-${label}`, of: all.indexOf(s), ...s })) };
    };
    const tell = await whole('tell');
    const strike = await whole('strike');
    return { fight, fights: fights.length, lockTick, tellTicks: tell.ticks, strikeTicks: strike.ticks, stands: strike.stands, stills: [...tell.stills, ...strike.stills] };
  }, { level, card, WAIT, way: WAYS[steer].map((n) => n * FAR), play, told, GRID, NEAR_RADII });
  const rows = rode.stills.map((s) => {
    const { url, ...rest } = s;
    const bytes = Buffer.from(url.split(',')[1], 'base64');
    const file = `${out}/${windowName}-${steer}-${s.label}.png`;
    writeFileSync(file, bytes);
    console.log(`lord beam still: ${file} ${s.width}x${s.height}, tick ${s.tick}, ${s.step} ${s.of + 1} of ${s.label.startsWith('tell') ? rode.tellTicks : rode.strikeTicks}, marks ${s.marks.map((m) => `${m.card} ${m.phase} ${m.word}`).join('; ') || 'none'}, ${bytes.length} bytes, sha256 ${createHash('sha256').update(bytes).digest('hex').slice(0, 16)}`);
    return { file, ...rest };
  });
  writeFileSync(`${out}/${windowName}-${steer}.json`, `${JSON.stringify({ window: windowName, steer, play, told, level, card, lockTick: rode.lockTick, stands: rode.stands, fight: rode.fight, fights: rode.fights, tellTicks: rode.tellTicks, strikeTicks: rode.strikeTicks, faults, browser: version, drawing, stills: rows }, null, 1)}\n`);
  console.log(`lord beam still: of the strike's ${rode.strikeTicks} ticks a mark of the lord stood at ${rode.stands.filter(Boolean).length}${rode.stands.includes(false) ? `, the first without one the ${rode.stands.indexOf(false) + 1}th` : ''}`);
  console.log(`lord beam still: browser ${version}, drawn in ${drawing}; ${rows.length} stills in ${out}/; the page's own faults: ${faults.length}${faults.length ? ` (${faults.join(' | ')})` : ''}`);
} finally {
  await browser.close();
  await site.close();
}
