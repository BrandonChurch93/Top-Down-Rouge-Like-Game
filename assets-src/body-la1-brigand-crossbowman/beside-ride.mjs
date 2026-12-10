// A RIDE OF MY OWN IN WHICH THE BRIGAND CROSSBOWMAN AND THE WARHORN HERALD STAND BESIDE A BOAR RAIDER (the lead's
// order of Dec 5, 2026, 2:05 AM MT: `one sheet of the two DRAWN BY THE GAME at 100 percent in the four windows on
// land 1's palest and darkest floor, beside a Boar Raider`). Nothing is laid by a page's hand: the rules alone are
// ridden, the stick never touched (he stands where the level begins and the bodies come to him), a hand of cards
// answered by its first card and a chest collected on the first step the rules take it, until the Revive prompt
// (the ride ends before its answer) or --limit steps. The rules hand the ride back as a replay (sim.replay()),
// which `npm run view` draws in the game's own page.
//   node assets-src/body-la1-brigand-crossbowman/beside-ride.mjs --level LA1.4 --window wide --out out/work/bodies-q4/beside/wide.json
//        [--replay replays/la1-1-all-seed-0.json] [--limit 14000] [--kept]
// --kept: THE RULES' OWN TEST SWITCH RunStart.keptAlive (src/sim/contract/types.ts: a hit lands and is counted, his
// health never falls under 1, no death and no Revive prompt; `never on in a run started from a screen`), as the
// bodies' builder's stills of the real level ride (src/world/bodies/dev/two-lines-still.mjs). The Crossbowman's ride
// needs it: in LA1.2 a knight who stands falls (the wide window: step 4,792) before the first Crossbowman comes. The
// facts and the replay's own start say it.
// THE VIEW THE RULES ARE HANDED IS THE APP'S (src/world/rider/dev/ride-view.mjs: windowView, with the tray's foot
// and the parts over the field), and the rules are told the next bar's view as the app's step() tells it.
// THE RIDE IS MADE TWICE and the two replays must be equal byte for byte, or it stops.
// Beside the replay it writes <out>.facts.json: every moment (each EVERY-th step with no overlay up) at which a
// regular Crossbowman or Herald and a regular Boar Raider, both alive, stand between APART_L[0] and APART_L[1] of
// each other, both inside the window clear of its edges and of what hangs from its top; and the last step before
// any body comes into the window (the floor's still: the sheet's script reads the floor's lightness from it);
// and `bodies`, how often each body and form was alive at a reading.
// The named values below are this tool's own picks, in L or in steps, no number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { args, at } from '../../tools/lib.mjs';
import { openTs } from '../../tools/load-ts.mjs';
import { rideViewOf } from '../../src/world/rider/dev/ride-view.mjs';

const a = args();
if (typeof a.level !== 'string' || typeof a.out !== 'string') {
  console.error('beside ride: --level <LA<n>.<m>> and --out <file> are needed');
  process.exit(1);
}
const from = typeof a.replay === 'string' ? a.replay : 'replays/la1-1-all-seed-0.json';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const limit = typeof a.limit === 'string' ? Number(a.limit) : 14000;
const BOAR = 'enemy_la1_boar_raider';
const HOUND = 'enemy_la1_gargoyle_hound';   // the land's winged body: a moment also says the nearest one in the window (`hound`, `houndL`), for the Herald's banner sheet
const TWO = { crossbowman: 'enemy_la1_brigand_crossbowman', herald: 'enemy_la1_warhorn_herald' };
const EVERY = 3;                 // a moment is read on each third step
const APART_L = [0.9, 2.2];      // beside: no nearer (they would stand in each other), no further
const SIDE_L = 2.2;              // clear of the window's left and right edge
const HEAD_L = 2.0;              // clear of what hangs from the window's top: a body's head room over its ground point
const FOOT_L = 1.2;              // clear of the window's lower edge
const CROWD_L = 1.6;             // another body this near one of the two is counted (`crowd`)
const FLOOR_ROOM_L = 1.0;        // the floor's still: no body within the window widened by this

const ts = await openTs();
try {
  const levels = await ts.load('bots/levels-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const { stepHz } = await ts.load('src/sim/contract/ticks.ts');
  const bar = await ts.load('bots/bar-view.ts');
  const io = { read: (file) => fs.readFileSync(at(file), 'utf8') };
  const file = JSON.parse(io.read(from));
  const data = sim.buildData();
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();

  const rideOnce = (keep) => {
    const { window, start: view, teller: tell } = rideViewOf({ levels, bar, sim, hudTop, rule }, io, data, a.level, windowName);
    const start = { ...structuredClone(file.start), level: a.level, firstRun: false, view, ...(a.kept ? { keptAlive: true } : {}) };
    const made = sim.createSim(start, file.seed, window.capRow, sim.buildModules(), { data, buildCommit: commit });
    const state = made.state;
    const facts = { level: a.level, window: windowName, keptAlive: Boolean(a.kept), from, seed: file.seed, capRow: window.capRow, view, hz: stepHz(), every: EVERY, apartL: APART_L,
      sideL: SIDE_L, headL: HEAD_L, footL: FOOT_L, crowdL: CROWD_L, startAt: { x: state.rider.pos.x, y: state.rider.pos.y }, floor: null, moments: [], seen: {}, bodies: {} };
    const alive = (e) => !e.gone && e.hp > 0;
    const viewNow = () => ({ x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h, zoom: state.view.zoom });
    const inside = (p, v, foot) => Math.abs(p.x - v.x) <= v.w / 2 - SIDE_L && p.y >= v.y - v.h / 2 + foot + HEAD_L && p.y <= v.y + v.h / 2 - FOOT_L;
    const said = (e) => ({ id: e.id, x: e.pos.x, y: e.pos.y, st: e.act?.state ?? e.ai?.st ?? null, hp: e.hp, maxHp: e.maxHp });
    let played = 0, promptStep = null, floorOpen = true;
    while (played < limit && state.run.end === null) {
      const overlay = state.run.overlay;
      const due = overlay !== null && state.run.gateTick >= overlay.inputFrom;
      if (overlay !== null && overlay.kind === 'revive') { promptStep = played; break; }
      if (keep) {
        const v = viewNow(), r = state.rider.pos;
        // the floor's still: the last step on which no living body stands in the window (widened), while none has yet
        if (floorOpen) {
          const any = state.enemies.some((e) => alive(e) && Math.abs(e.pos.x - v.x) <= v.w / 2 + FLOOR_ROOM_L && Math.abs(e.pos.y - v.y) <= v.h / 2 + FLOOR_ROOM_L);
          if (any) floorOpen = false;
          else if (played >= 2) facts.floor = { step: played, tick: state.clock.tick, view: v, rider: { x: r.x, y: r.y } };
        }
        if (overlay === null && played % EVERY === 0) {
          const foot = sim.hudFoot(state) * state.view.zoom;
          for (const e of state.enemies) if (alive(e)) facts.bodies[`${e.body} ${e.form}`] = (facts.bodies[`${e.body} ${e.form}`] ?? 0) + 1;
          const boars = state.enemies.filter((e) => alive(e) && e.body === BOAR && e.form === 'regular' && inside(e.pos, v, foot));
          for (const [name, body] of Object.entries(TWO)) {
            for (const e of state.enemies) {
              if (e.body !== body) continue;
              facts.seen[name] = (facts.seen[name] ?? 0) + 1;
              if (!alive(e) || e.form !== 'regular' || !inside(e.pos, v, foot)) continue;
              let best = null, away = Infinity;
              for (const b of boars) { const d = Math.hypot(b.pos.x - e.pos.x, b.pos.y - e.pos.y); if (d < away) { away = d; best = b; } }
              if (best === null || away < APART_L[0] || away > APART_L[1]) continue;
              const crowd = state.enemies.filter((o) => alive(o) && o !== e && o !== best && Math.min(Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y), Math.hypot(o.pos.x - best.pos.x, o.pos.y - best.pos.y)) <= CROWD_L).length;
              const riderL = Math.min(Math.hypot(r.x - e.pos.x, r.y - e.pos.y), Math.hypot(r.x - best.pos.x, r.y - best.pos.y));
              let hound = null, houndL = Infinity;
              for (const h of state.enemies) {
                if (!alive(h) || h.body !== HOUND || h.form !== 'regular' || !inside(h.pos, v, foot)) continue;
                const d = Math.hypot(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
                if (d < houndL) { houndL = d; hound = h; }
              }
              facts.moments.push({ which: name, step: played, tick: state.clock.tick, body: said(e), boar: said(best), apartL: away, crowd, riderL, rider: { x: r.x, y: r.y }, view: v, hudFootL: foot,
                hound: hound === null ? null : said(hound), houndL: hound === null ? null : houndL });
            }
          }
        }
      }
      const told = tell?.(state) ?? null;   // the app's word of the next bar's view, before the step (bots/play.ts)
      const given = told === null ? [] : [told];
      if (due && overlay.kind === 'hand') given.push({ type: 'pick', position: 0 });
      else if (due && overlay.kind === 'chest') given.push({ type: 'prompt', prompt: 'chestCollect' });
      made.step(given);
      played += 1;
    }
    facts.steps = played; facts.endTick = state.clock.tick; facts.promptStep = promptStep; facts.end = state.run.end;
    return { text: `${JSON.stringify(made.replay())}\n`, facts };
  };
  const first = rideOnce(true), second = rideOnce(false);
  if (first.text !== second.text) throw new Error('the second ride is not the first: the replays differ');
  const facts = first.facts;
  facts.secondRideEqual = true;
  facts.replaySha256 = createHash('sha256').update(first.text).digest('hex');
  fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
  fs.writeFileSync(at(a.out), first.text);
  fs.writeFileSync(at(a.out.replace(/\.json$/, '.facts.json')), `${JSON.stringify(facts)}\n`);
  const count = (name) => facts.moments.filter((m) => m.which === name).length;
  console.log(`beside ride: ${a.level}, ${windowName}: ${facts.steps} steps (${facts.promptStep === null ? `no prompt; end ${JSON.stringify(facts.end)}` : `the Revive prompt on step ${facts.promptStep}`}); the floor alone on step ${facts.floor?.step ?? 'NONE'}; moments beside a Boar Raider: Crossbowman ${count('crossbowman')}, Herald ${count('herald')} (seen on ${facts.seen.crossbowman ?? 0} and ${facts.seen.herald ?? 0} readings); the second ride equal; replay ${a.out}`);
} finally {
  await ts.close();
}
