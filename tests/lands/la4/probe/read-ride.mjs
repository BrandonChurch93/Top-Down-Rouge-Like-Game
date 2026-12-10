// THE LAND 4 TEAM'S READER OF A RIDE (a probe and no test: vitest does not run it; what it prints is STATED
// until a test of tests/lands/la4/ holds it).
//
//   node tests/lands/la4/probe/read-ride.mjs --level LA4.3 [--window wide] [--seed N] [--rider kept-alive|none|all] [--loan] [--out FILE.json]
//
// It rides one level by the riders' own ride (bots/levels-ride.ts, levelRide: the test rider the ride keeps
// alive unless --rider says another) and reads, beside the ride's own record, what the plan's pages of the
// land speak of: which bodies came and when (and which came tougher), which attacks were told and which hit
// the knight, the fights with their clocks and how each ended, the elites, the field's events, and the land's
// rule (how many ridges were told, how many stood, by whom, a minute at a time).
//
// HOW: the rules' createSim is wrapped, so that the riders' ride steps the very sim it would step and this
// reader sees every report and the state after it. Nothing of the rules is changed and no number of the game
// is typed: every name read here is the state's or an event's own.
// It writes one JSON file (--out; else it prints it) and moves no stored ride and no file of bots/.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../../../../tools/load-ts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const S_PER_MIN = 60;

function word(argv, name, otherwise) {
  const at = argv.indexOf(name);
  return at < 0 ? otherwise : argv[at + 1];
}

function gitWord(...words) {
  try {
    return execFileSync('git', words, { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

const argv = process.argv.slice(2);
const levelAsked = word(argv, '--level', null);
if (levelAsked === null) {
  process.stderr.write('read-ride: --level LA4.N is asked\n');
  process.exit(2);
}
const windowAsked = word(argv, '--window', 'wide');
const riderAsked = word(argv, '--rider', 'kept-alive');
const out = word(argv, '--out', null);

const bump = (bag, key, by = 1) => {
  bag[key] = (bag[key] ?? 0) + by;
};

const ts = await openTs();
let code = 0;
try {
  const levels = await ts.load('bots/levels-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const { RIDGE_RULE } = await ts.load('src/sim/enemies/ridges.ts');
  const { loanAt } = await ts.load('src/sim/cards/index.ts');
  const { firstRideStart } = await ts.load('src/sim/contract/fixture.ts');
  // With --loan the ride begins as the app begins a Ride (src/app/core.ts: start.loan = loanAt(level, poolUnlocks)):
  // with the level's found weapon on loan, where a new save's pool does not hold it. Without it, as the bots ride.
  let loan;
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const textPct = rule.textScales()[0] * 100;
  const windowRule = {
    shareOf: (name, size) => hudTop.hudTopShareOf(rule.referenceWindow(name, size), textPct),
    viewOf: (name, size, data, kind) => {
      const win = rule.referenceWindow(name, size);
      return hudTop.windowView(win, rule.layoutWindow(win), data, textPct, kind);
    },
    bar: hudTop,
    familyOf: (name, size) => rule.layoutWindow(rule.referenceWindow(name, size)).family,
    from: 'src/ui/window-rule.ts and src/ui/hud-top.ts, as bots/levels.mjs reads them',
  };
  const io = { read: (file) => fs.readFileSync(path.join(ROOT, file), 'utf8') };
  const args = levels.parseLevelsArgs(['--levels', levelAsked, '--windows', windowAsked, '--rider', riderAsked]);
  const seedWord = word(argv, '--seed', null);

  // What this reader keeps of the ride.
  const read = {
    bodies: {}, // body -> { form -> { count, tougher, firstS, lastS } }
    killed: {}, // body -> count
    attacks: {}, // body -> attack -> { told, hits, taken }
    riderHits: {}, // attack -> { hits, taken, classes }
    fights: [], // { fight, card, role, dread, warnedS, warnedTick, lockedTick, endTick, end, attacks: {attack: count}, moments: {moment: count}, opens, phases, hitsTaken }
    elites: [], // { body, slot, veteran, waveS }
    events: [], // { kind, waveS }
    rule: { metS: null, told: 0, stood: 0, crumbled: 0, inFights: 0, byCarrier: {}, mostInPlay: 0, byMinute: {} },
    hazards: {}, // owner|attack -> { count, classes }
    minutes: [], // per whole minute of the wave clock: { alive, onScreen, level, kills }
    cards: [], // the cards picked, in order
    hands: [], // the first hand, and every hand that offers the level's loan (with --loan)
    chests: 0,
    weapons: [],
    relics: [],
  };

  const wrapped = {
    ...sim,
    createSim(...given) {
      const made = sim.createSim(...given);
      const data = given[4]?.data ?? sim.buildData();
      const hz = data.stepHz;
      const state = made.state;
      const bodyOfId = new Map();
      const seenHazard = new Map(); // id -> { phase, name }
      let fightNow = null;
      let minuteAt = 0;
      const waveS = () => state.clock.wave / hz;
      const noteMinute = () => {
        const alive = state.enemies.filter((e) => !e.gone).length;
        read.minutes.push({ waveS: waveS(), alive, level: state.xp.level, kills: state.stats.kills, weapons: state.build.weapons.map((w) => `${w.item}:${w.rank}`) });
      };
      noteMinute();
      return {
        get state() {
          return made.state;
        },
        replay: () => made.replay(),
        step(inputs) {
          const report = made.step(inputs);
          for (const e of state.enemies) if (!bodyOfId.has(e.id)) bodyOfId.set(e.id, { body: e.body, form: e.form, role: e.role, owner: e.owner, tougher: e.tougher === true });
          for (const event of report.events) {
            switch (event.type) {
              case 'enemySpawned': {
                const known = bodyOfId.get(event.id);
                const forms = (read.bodies[event.body] ??= {});
                const row = (forms[event.form] ??= { count: 0, tougher: 0, firstS: waveS(), lastS: waveS(), role: known?.role ?? null, owner: known?.owner ?? null });
                row.count += 1;
                row.lastS = waveS();
                if (known?.tougher) { row.tougher += 1; row.firstTougherS ??= waveS(); }
                if (fightNow && (event.form === 'helper' || known?.owner === 'boss')) bump(fightNow.came, `${event.body} (${event.form})`);
                break;
              }
              case 'enemyKilled':
                bump(read.killed, event.body);
                break;
              case 'attackBeat': {
                const row = ((read.attacks[event.body] ??= {})[event.attack] ??= { beats: {}, cls: {} });
                bump(row.beats, String(event.beat));
                bump(row.cls, String(event.class));
                if (fightNow && bodyOfId.get(event.id)?.owner === 'boss') bump((fightNow.beats[event.attack] ??= {}), String(event.beat));
                break;
              }
              case 'riderHit': {
                const from = bodyOfId.get(event.from);
                const key = `${from ? from.body : `no body (${event.from})`} | ${event.attack}`;
                const row = (read.riderHits[key] ??= { hits: 0, taken: 0, classes: {}, firstS: waveS(), inFight: 0 });
                row.hits += 1;
                row.taken += event.taken;
                bump(row.classes, event.class);
                if (fightNow) {
                  row.inFight += 1;
                  fightNow.hits += 1;
                  fightNow.taken += event.taken;
                }
                break;
              }
              case 'bossWarning':
                fightNow = { fight: event.fight, card: event.card, role: event.role ?? null, dread: event.dread ?? null, warnedS: waveS(), warnedTick: state.clock.tick, lockedTick: null, endTick: null, end: null, beats: {}, moments: {}, opens: 0, phases: [], hits: 0, taken: 0, marks: {}, bodies: {}, came: {} };
                read.fights.push(fightNow);
                break;
              case 'ringLocked':
                if (fightNow) fightNow.lockedTick = state.clock.tick;
                break;
              case 'bossOpen':
                if (fightNow && event.open) fightNow.opens += 1;
                break;
              case 'bossBeat':
                if (fightNow) bump(fightNow.moments, event.moment);
                break;
              case 'lordPhase':
                if (fightNow) fightNow.phases.push({ phase: event.phase, tick: state.clock.tick });
                break;
              case 'bossKilled':
              case 'bossEscaped':
                if (fightNow) {
                  fightNow.endTick = state.clock.tick;
                  fightNow.end = event.type;
                  fightNow = null;
                }
                break;
              case 'eliteArrived':
                read.elites.push({ body: event.body, slot: event.slot, veteran: event.veteran ?? null, waveS: waveS() });
                break;
              case 'eliteWithdrawn':
              case 'eliteReturned':
                read.elites.push({ body: event.body, [event.type]: true, hp: event.hp, waveS: waveS() });
                break;
              case 'eventStarted':
                read.events.push({ kind: event.kind, waveS: waveS() });
                break;
              case 'eventNotHeld':
                read.events.push({ notHeld: event, waveS: waveS() });
                break;
              case 'landRuleMet':
                if (read.rule.metS === null) read.rule.metS = waveS();
                break;
              case 'handOpened':
                if (event.handNo <= 1 || (loan !== undefined && event.cards.some((c) => c.item === loan))) read.hands.push({ handNo: event.handNo, waveS: Math.round(waveS()), cards: event.cards.map((c) => `${c.kind}:${c.item}:${c.rank}${c.isNew ? ' new' : ''}${c.guaranteed ? ' GUARANTEED' : ''}`) });
                break;
              case 'handPicked':
                read.cards.push({ waveS: Math.round(waveS()), card: `${event.card.kind}:${event.card.item}:${event.card.rank}` });
                break;
              case 'chestCollected':
                read.chests += 1;
                break;
              default:
            }
          }
          // The hazards as they stand: each counted once at its first sight, and its phases as they pass.
          let inPlay = 0;
          for (const h of state.hazards) {
            // A ridge of the land's rule (src/sim/enemies/ridges.ts, isRidge: the rule's name, no rest of a site, no
            // claim) or an elite's own (src/sim/enemies/elites/play.ts: own.elite, own.form 'ridge').
            const ofRule = h.attack === RIDGE_RULE && typeof h.own?.hand === 'string' && h.own?.rest !== true && h.own?.claim !== true;
            const ofElite = h.own?.elite === true && h.own?.form === 'ridge';
            const isRule = ofRule || ofElite;
            if (isRule && h.phase !== 'spent') inPlay += 1;
            const seen = seenHazard.get(h.id);
            if (!seen) {
              const from = bodyOfId.get(h.ownerId);
              const name = `${h.owner} | ${from ? `${from.body}${from.form === 'regular' ? '' : ` (${from.form})`}` : '-'} | ${h.attack}`;
              seenHazard.set(h.id, { phase: h.phase, name, isRule, stood: false, over: false });
              const row = (read.hazards[name] ??= { count: 0, classes: {}, shapes: {}, live: 0, own: {} });
              row.count += 1;
              bump(row.classes, String(h.class));
              bump(row.shapes, h.shape.kind);
              bump(row.own, Object.keys(h.own ?? {}).filter((k) => ['hand', 'rule', 'rest', 'claim', 'elite', 'form', 'part'].includes(k)).map((k) => `${k}=${typeof h.own[k] === 'object' ? '{}' : h.own[k]}`).join(' '));
              if (h.phase === 'live') row.live += 1;
              if (fightNow && h.owner === 'boss') {
                bump(fightNow.marks, h.attack);
                // The order of the fight's attacks: an attack's name once a run of its marks, with the lord's phase.
                const order = (fightNow.order ??= []);
                const phase = fightNow.phases.length > 0 ? fightNow.phases[fightNow.phases.length - 1].phase : 1;
                const last = order[order.length - 1];
                if (!last || last.attack !== h.attack || last.phase !== phase) order.push({ attack: h.attack, phase, tick: state.clock.tick });
              }
              if (isRule) {
                read.rule.told += 1;
                bump(read.rule.byCarrier, `${from ? from.body : '-'} (${from ? from.form : '-'})${ofElite ? ", an elite's own" : ''}`);
                bump(read.rule.byMinute, String(Math.floor(waveS() / S_PER_MIN)));
                if (fightNow) read.rule.inFights += 1;
              }
            } else if (seen.phase !== h.phase && h.phase === 'live') read.hazards[seen.name].live += 1;
            const now = seenHazard.get(h.id);
            now.phase = h.phase;
            if (now.isRule && !now.over) {
              // Stood: the field holds its crest (the rule writes own.solid; an elite's ridge stands from its liveAt while not spent).
              const crest = ofRule ? typeof h.own?.solid === 'number' : h.phase !== 'spent' && state.clock.tick >= h.liveAt && h.own?.ridge === null;
              if (crest && !now.stood) { now.stood = true; read.rule.stood += 1; }
              if (h.phase === 'spent') now.over = true;
            }
          }
          if (inPlay > read.rule.mostInPlay) read.rule.mostInPlay = inPlay;
          if (fightNow) {
            for (const e of state.enemies) {
              if (e.gone) continue;
              if (e.owner === 'boss' || e.form === 'helper') fightNow.bodies[`${e.body} (${e.form})`] = true;
            }
          }
          const minute = Math.floor(waveS() / S_PER_MIN);
          if (minute > minuteAt && state.clock.held === 'none') {
            minuteAt = minute;
            noteMinute();
          }
          if (state.run.end !== null) {
            read.weapons = state.build.weapons.map((w) => ({ item: w.item, rank: w.rank, form: w.form }));
            read.relics = (state.build.relics ?? []).map((r) => r.item ?? r);
            // A ridge that crumbled: told and never stood (a spent ridge leaves State.hazards, so its last phase is never seen here).
            read.rule.crumbled = read.rule.told - read.rule.stood;
            read.end = { route: state.run.end.route ?? state.run.end, tick: state.clock.tick, waveS: waveS(), kills: state.stats.kills, level: state.xp.level };
          }
          return report;
        },
      };
    },
  };

  const options = { buildCommit: gitWord('rev-parse', '--short', 'HEAD'), windowRule };
  const plan = levels.levelsPlan(args, wrapped, io, options);
  const todo = plan.todo[0];
  const seed = seedWord === null ? todo.seed : Number(seedWord);
  const began = process.hrtime.bigint();
  if (argv.includes('--loan')) loan = loanAt(todo.level, firstRideStart(plan.setup.data).poolUnlocks) ?? undefined;
  const ride = levels.levelRide(plan.setup, todo.level, todo.window, seed, loan);
  const seconds = Number(process.hrtime.bigint() - began) / 1e9;
  const data = plan.setup.data;
  const record = {
    made: { commit: gitWord('rev-parse', 'HEAD'), dataHash: data.hash, level: todo.level, window: todo.window.name, capRow: todo.window.capRow, seed, rider: riderAsked, loan: loan ?? null, wallS: Math.round(seconds) },
    ride: { end: ride.end, thrown: ride.thrown, waveS: ride.waveS, ticks: ride.ticks, fights: ride.fights, eliteSlots: ride.eliteSlots, ruleMetS: ride.ruleMetS, mostAlive: ride.mostAlive, mostDirector: ride.mostDirector, events: ride.events },
    read,
  };
  const text = `${JSON.stringify(record, null, 1)}\n`;
  if (out === null) process.stdout.write(text);
  else {
    const full = path.join(ROOT, out);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text);
    process.stdout.write(`${todo.level} ${todo.window.name} seed ${seed} ${riderAsked}: ${ride.end ? `${ride.end.route} at ${Math.round(ride.waveS)} s` : `THROWS ${ride.thrown?.message}`}; ${seconds.toFixed(0)} s of wall time; ${out}\n`);
  }
  if (ride.thrown) code = 1;
} catch (error) {
  process.stderr.write(`${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
