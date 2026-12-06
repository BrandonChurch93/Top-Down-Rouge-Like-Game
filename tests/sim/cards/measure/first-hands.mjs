// THE FIRST LEVEL UP HANDS OF A FIRST RIDE, AS THE RULES DEAL THEM (the lead's row of Dec 6, 2026, 9:11 AM MT:
// "a READING, no build ... which cards are dealt, and every hand a new player would fault ... counts by seed,
// MEASURED by a script outside the game's loaded files").
//
//   node tests/sim/cards/measure/first-hands.mjs                 prints the reading (Markdown)
//   node tests/sim/cards/measure/first-hands.mjs --hands N       how many hands of each ride are read (the row's three where none is named)
//
// WHAT IT RIDES. A new save's first Ride (bots/riders.ts, riderStart of the rider `none`: the contract's
// firstRideStart and nothing bought) on the first ride's own level, through the loop's createSim, the view made
// through the app's door (bots/bar-view.ts, barViewOf) in the block that makes the sim and told each step as
// the app tells it. The seeds: the page's seed of a first ride (config/showcase.json, `seed`; src/app/core.ts
// l.688) and, beside it, the riders' gate's seeds (the model's first seed on, bots/command.ts GATE_SEEDS of
// them). The hands are answered by the riders' own mind (bots/policy.ts, decide: the model's card score), so a
// second and a third hand are the hands after HIS picks, not after a player's. Each seed is ridden twice: once
// as he rides it, once with a Reroll pressed at each hand that has one left (a new save holds
// `starting_rerolls`), to read what a Reroll deals. A ride stops when its last hand is answered.
//
// WHAT IT COUNTS, a hand at a time, on the cards as first dealt:
//   NOTHING   a relic card that moves no figure of the build's stats which a held weapon reads, nor one that
//             every weapon reads, nor one of the rider's own; a heal card at full health.
//   TWICE     two cards of one item, or two fallbacks of one kind.
//   NO WEAPON no card of a new weapon while a weapon slot is empty (`slot_counts`).
//   MOUNT     a relic card that moves the mount's speed.
//   REROLL    (the second ride) a Reroll that deals the same items again, and how many items it kept.
// HOW "MOVES" AND "READS" ARE MEASURED: a relic's moved figures are the keys of build.derived that differ when
// the rules' own derive() (src/sim/weapons/stats.ts) is asked on a copy of the state with one rank more of the
// relic. A figure is read by every weapon when src/sim/weapons/frame.ts or index.ts names it; it is the
// rider's own (or another rule's: health, armour, speed, reach, luck, gains) when a file of src/sim outside
// src/sim/weapons names it; else it is a weapon's alone, and a held weapon reads it when the weapon's own file
// (src/sim/weapons/<id>.ts) names it or, for the area, calls a function of src/sim/weapons/shapes.ts.
// A reading of text, not of a ride: it says what a file names, not what a player notices.
//
// IT TYPES NO NUMBER AND NO NAME OF THE GAME, and writes no file. Nothing the game loads imports it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../../../../tools/load-ts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const has = (file) => fs.existsSync(path.join(ROOT, file));

/** The row's own count of hands ("the first three Level Up hands"): a count of the reading, no number of the game. */
const HANDS_ASKED = 3;
/** Per cent: a unit. */
const PCT = 100;
const RULES_DIR = 'src/sim';
const WEAPONS_DIR = `${RULES_DIR}/weapons`;
const EVERY_WEAPON_FILES = [`${WEAPONS_DIR}/frame.ts`, `${WEAPONS_DIR}/index.ts`];
const SHAPES_FILE = `${WEAPONS_DIR}/shapes.ts`;
const AREA_FIGURE = 'areaMult';
const MOUNT_FIGURE = 'mountSpeed';

const words = process.argv.slice(2);
const handsAt = words.indexOf('--hands');
const HANDS = handsAt >= 0 ? Number(words[handsAt + 1]) : HANDS_ASKED;
if (!Number.isInteger(HANDS) || HANDS < 1) throw new Error('--hands: a whole count of hands, one or more');

const copy = (v) => JSON.parse(JSON.stringify(v));
const code = (text) => text.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, '').replace(/(^|\s)\/\/.*$/gm, '$1');

const ts = await openTs();
try {
  const bots = await ts.load('bots/index.ts');
  const sim = await ts.load('src/sim/index.ts');
  const stats = await ts.load(`${WEAPONS_DIR}/stats.ts`);
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const windowRule = await ts.load('src/ui/window-rule.ts');
  const io = { read };
  const textPct = windowRule.textScales()[0] * PCT;
  const strip = {
    shareOf: (name, size) => hudTop.hudTopShareOf(windowRule.referenceWindow(name, size), textPct),
    viewOf: (name, size, data, kind) => {
      const win = windowRule.referenceWindow(name, size);
      return hudTop.windowView(win, windowRule.layoutWindow(win), data, textPct, kind);
    },
    bar: hudTop,
    from: 'src/ui/hud-top.ts',
  };
  const data = sim.buildData();
  const level = sim.firstRideStart(data).level;
  const facts = bots.levelFactsOf(level, data);
  const modelText = read(bots.MODEL_FILE);
  const score = bots.readCardScore(modelText).value;
  const recipes = bots.readRecipes(read(bots.SYSTEMS_FILE), read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const pageSeed = JSON.parse(read(bots.SHOWCASE_FILE)).seed;
  const model = bots.readModelSeeds(modelText).value;
  const seeds = [pageSeed, ...Array.from({ length: bots.GATE_SEEDS }, (_, i) => model.from + i)];
  const [weaponSlots] = data.numbers('slot_counts');
  const hz = data.stepHz;
  const guard = facts.lengthS * hz * bots.STEP_GUARD;

  // ---- which figure a weapon's file reads ----
  const everyText = EVERY_WEAPON_FILES.filter(has).map((f) => code(read(f))).join('\n');
  const areaCalls = [...code(read(SHAPES_FILE)).matchAll(/export function (\w+)\(/g)].map((m) => m[1]);
  const weaponText = new Map();
  const textOf = (item) => {
    if (!weaponText.has(item)) weaponText.set(item, has(`${WEAPONS_DIR}/${item}.ts`) ? code(read(`${WEAPONS_DIR}/${item}.ts`)) : null);
    return weaponText.get(item);
  };
  /** A figure's own name: the last word of its key (a key of `more` is named by its own word). */
  const named = (figure) => new RegExp(`(?:\\.|\\[['"])${figure.split('.').pop()}\\b`);
  const names = (text, figure) => named(figure).test(text) || (figure === AREA_FIGURE && new RegExp(`\\b(?:${areaCalls.join('|')})\\(`).test(text));
  const everyReads = (figure) => named(figure).test(everyText);
  /** Every file of the rules outside the weapons' folder, as one text. */
  const filesUnder = (rel) => fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (`${rel}/${e.name}` === WEAPONS_DIR ? [] : filesUnder(`${rel}/${e.name}`)) : e.name.endsWith('.ts') ? [`${rel}/${e.name}`] : []));
  const outsideText = filesUnder(RULES_DIR).map((f) => code(read(f))).join('\n');
  const ridersOwn = (figure) => named(figure).test(outsideText);

  /** The keys of build.derived that one rank more of a relic moves, by the rules' own derive(). */
  function movedBy(state, relic) {
    const next = copy(state);
    const slot = next.build.relics.find((s) => s.item === relic);
    if (slot) slot.rank += 1;
    else next.build.relics.push({ item: relic, rank: 1, form: 'base', since: next.clock.tick, own: {} });
    const a = stats.derive(state), b = stats.derive(next);
    const flat = (d) => Object.fromEntries(Object.entries(d).flatMap(([k, v]) => (v !== null && typeof v === 'object' ? Object.entries(v).map(([k2, v2]) => [`${k}.${k2}`, v2]) : [[k, v]])));
    const fa = flat(a), fb = flat(b);
    return [...new Set([...Object.keys(fa), ...Object.keys(fb)])].filter((k) => fa[k] !== fb[k]);
  }

  /** What a hand's cards are to the build that meets them. */
  function readHand(state, cards) {
    const held = state.build.weapons.map((s) => s.item);
    const said = cards.map((card) => {
      const base = { kind: card.kind, item: card.item, rank: card.rank, isNew: card.isNew, guaranteed: card.guaranteed };
      if (card.kind === 'heal') return { ...base, nothing: state.rider.hp >= state.rider.maxHp, why: state.rider.hp >= state.rider.maxHp ? 'a heal at full health' : '' };
      if (card.kind !== 'relic') return { ...base, nothing: false, why: '' };
      const moved = movedBy(state, card.item);
      const every = moved.filter(everyReads);
      const riders = moved.filter((f) => !everyReads(f) && ridersOwn(f));
      const weaponOnly = moved.filter((f) => !everyReads(f) && !ridersOwn(f));
      const readers = held.filter((w) => {
        const text = textOf(w);
        return text === null || weaponOnly.some((f) => names(text, f));
      });
      const nothing = moved.length === 0 || (every.length === 0 && riders.length === 0 && readers.length === 0);
      return { ...base, moved, every, riders, weaponOnly, readers, mount: moved.includes(MOUNT_FIGURE), nothing, why: nothing ? `moves ${moved.join(', ') || 'no figure'}; no held weapon (${held.join(', ')}) reads it` : '' };
    });
    const keyOf = (c) => `${c.kind}:${c.item ?? ''}`;
    const twice = [...new Set(said.map(keyOf).filter((k, i, all) => all.indexOf(k) !== i))];
    const noWeapon = held.length < weaponSlots && !cards.some((c) => c.kind === 'weapon' && c.isNew);
    return { cards: said, twice, noWeapon, newWeapons: cards.filter((c) => c.kind === 'weapon' && c.isNew).length, nothing: said.filter((c) => c.nothing).length, mount: said.filter((c) => c.mount).length };
  }

  /** One ride of a seed to the answer of its last hand; with `reroll`, a Reroll pressed at each hand that has one. */
  function ride(seed, reroll) {
    const { viewOfKind } = bots.startWindow(sim, io, data, strip);
    const barView = bots.barViewOf(strip.bar, data, level, viewOfKind);
    const start = bots.riderStart('none', { level, view: barView.start, modelWay: false, data });
    const run = sim.createSim(structuredClone(start), seed, bots.CAP_ROW, sim.buildModules(), { data, buildCommit: '' });
    const mind = bots.makeMind({ data, seed, score, recipes, modelWay: false, lord: facts.lord });
    const tell = barView.teller();
    const state = run.state;
    const hands = [];
    let steps = 0;
    let done = false;
    while (state.run.end === null && !done) {
      if (steps >= guard) throw new Error(`Seed ${seed}: no end and no ${HANDS} hands in ${guard} calls of step()`);
      const overlay = state.run.overlay;
      let inputs = bots.decide(state, mind);
      let hand = null;
      let pressed = false;
      if (overlay?.kind === 'hand') {
        hand = hands.find((h) => h.handNo === overlay.handNo) ?? null;
        if (!hand) {
          hand = {
            handNo: overlay.handNo, level: overlay.level, atS: state.clock.wave / hz,
            weapons: state.build.weapons.map((s) => `${s.item} ${s.rank}`), relics: state.build.relics.map((s) => `${s.item} ${s.rank}`),
            rerolls: state.charges.reroll, dealt: readHand(state, overlay.cards), reroll: null, picked: null,
          };
          hands.push(hand);
        }
        const open = state.run.gateTick >= overlay.inputFrom && overlay.banishAsk === null;
        if (reroll && open && hand.reroll === null && state.charges.reroll > 0) {
          hand.reroll = { before: overlay.cards.map((c) => `${c.kind}:${c.item ?? ''}`), after: null };
          inputs = [{ type: 'reroll' }];
          pressed = true;
        } else {
          const pick = inputs.find((i) => i.type === 'pick');
          if (pick) hand.asked = { position: pick.position, card: copy(overlay.cards[pick.position]) };
        }
      }
      const told = tell(state);
      run.step(told === null ? inputs : [...inputs, told]);
      steps++;
      const after = state.run.overlay;
      if (hand && pressed) {
        const same = after?.kind === 'hand' && after.handNo === hand.handNo;
        hand.reroll.after = same ? after.cards.map((c) => `${c.kind}:${c.item ?? ''}`) : null;
        hand.reroll.left = state.charges.reroll;
        if (same) hand.redealt = readHand(state, after.cards);
      }
      if (hand && hand.asked && hand.picked === null && !(after?.kind === 'hand' && after.handNo === hand.handNo)) {
        hand.picked = hand.asked.card;
        if (hands.length >= HANDS && hand === hands[HANDS - 1]) done = true;
      }
    }
    return { seed, hands: hands.slice(0, HANDS), end: state.run.end === null ? null : String(state.run.end.route ?? state.run.end.kind ?? 'ended'), steps, hash: run.hash?.() ?? '' };
  }

  const rides = seeds.map((seed) => ({ seed, plain: ride(seed, false), rerolled: ride(seed, true) }));

  // ---- the reading ----
  const out = [];
  const say = (line = '') => out.push(line);
  const cardWords = (c) => `${c.kind}${c.item ? ` ${c.item}` : ''}${c.kind === 'weapon' || c.kind === 'relic' ? (c.isNew ? ' (new)' : ` (to rank ${c.rank})`) : ''}${c.guaranteed ? ' [guaranteed]' : ''}`;
  const faultsOf = (h) => [
    ...(h.dealt.nothing ? [`NOTHING x${h.dealt.nothing}`] : []), ...(h.dealt.twice.length ? [`TWICE ${h.dealt.twice.join(', ')}`] : []),
    ...(h.dealt.noWeapon ? ['NO WEAPON'] : []), ...(h.dealt.mount ? [`MOUNT x${h.dealt.mount}`] : []),
  ];
  say(`# The first ${HANDS} Level Up hands of a first ride`);
  say();
  say(`Level ${level}, the rider \`none\` (a new save's first Ride), ${seeds.length} seeds: the page's ${pageSeed} and ${model.from} to ${model.from + bots.GATE_SEEDS - 1}. Data ${data.hash}. Weapon slots ${weaponSlots}; a new save's Rerolls ${data.number('starting_rerolls')}.`);
  say(`The area is read by a call of: ${areaCalls.join(', ')} (${SHAPES_FILE}).`);
  say();
  say('## Every hand as first dealt (the ride he rides, no Reroll pressed)');
  say();
  say('| Seed | Hand | Level | At s | Holds | Card 1 | Card 2 | Card 3 | He takes | Faults |');
  say('|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rides) for (const h of r.plain.hands) {
    const cards = h.dealt.cards.map(cardWords);
    say(`| ${r.seed} | ${h.handNo} | ${h.level} | ${h.atS.toFixed(1)} | ${[...h.weapons, ...h.relics].join('; ')} | ${cards.join(' | ')} | ${h.picked ? cardWords(h.picked) : 'none'} | ${faultsOf(h).join('; ') || 'none'} |`);
  }
  say();
  say('## Counts by seed');
  say();
  say('| Seed | Hands read | NOTHING cards | TWICE hands | NO WEAPON hands | MOUNT cards | Rerolls pressed | Reroll dealt the same items | Items a Reroll kept, by press |');
  say('|---|---|---|---|---|---|---|---|---|');
  const total = { hands: 0, nothing: 0, twice: 0, noWeapon: 0, mount: 0, pressed: 0, same: 0, kept: 0 };
  for (const r of rides) {
    const hs = r.plain.hands;
    const presses = r.rerolled.hands.filter((h) => h.reroll !== null && h.reroll.after !== null);
    const kept = presses.map((h) => h.reroll.after.filter((k) => h.reroll.before.includes(k)).length);
    const same = presses.filter((h) => [...h.reroll.after].sort().join('|') === [...h.reroll.before].sort().join('|')).length;
    const row = { hands: hs.length, nothing: hs.reduce((a, h) => a + h.dealt.nothing, 0), twice: hs.filter((h) => h.dealt.twice.length).length, noWeapon: hs.filter((h) => h.dealt.noWeapon).length, mount: hs.reduce((a, h) => a + h.dealt.mount, 0), pressed: presses.length, same, kept: kept.reduce((a, b) => a + b, 0) };
    for (const k of Object.keys(total)) total[k] += row[k];
    say(`| ${r.seed} | ${row.hands} | ${row.nothing} | ${row.twice} | ${row.noWeapon} | ${row.mount} | ${row.pressed} | ${row.same} | ${kept.join(', ') || 'none'} |`);
  }
  say(`| ALL | ${total.hands} | ${total.nothing} | ${total.twice} | ${total.noWeapon} | ${total.mount} | ${total.pressed} | ${total.same} | ${total.kept} in all |`);
  say();
  say('## New weapons offered, by hand (how many of the seeds\' hands offered that many)');
  say();
  say(`| New weapons in the hand | ${Array.from({ length: HANDS }, (_, i) => `Hand ${i + 1}`).join(' | ')} |`);
  say(`|---|${Array.from({ length: HANDS }, () => '---').join('|')}|`);
  for (let n = 0; n <= data.number('hand_size'); n++) say(`| ${n} | ${Array.from({ length: HANDS }, (_, i) => rides.filter((r) => r.plain.hands[i]?.dealt.newWeapons === n).length).join(' | ')} |`);
  say();
  say('## The cards dealt, by hand (how many of the seeds\' hands held each)');
  say();
  const tally = new Map();
  for (const r of rides) for (const h of r.plain.hands) for (const c of h.dealt.cards) {
    const key = `${c.kind} ${c.item ?? ''}`.trim();
    const row = tally.get(key) ?? Array.from({ length: HANDS }, () => 0);
    const at = r.plain.hands.indexOf(h);
    row[at] += 1;
    tally.set(key, row);
  }
  say(`| Card | ${Array.from({ length: HANDS }, (_, i) => `Hand ${i + 1}`).join(' | ')} | All |`);
  say(`|---|${Array.from({ length: HANDS }, () => '---').join('|')}|---|`);
  for (const [key, row] of [...tally].sort((a, b) => b[1].reduce((x, y) => x + y, 0) - a[1].reduce((x, y) => x + y, 0))) say(`| ${key} | ${row.join(' | ')} | ${row.reduce((x, y) => x + y, 0)} |`);
  say();
  say('## Every relic card: what one rank moves, and who reads it');
  say();
  say('| Relic | Moves | Read by every weapon | The rider\'s own | A weapon\'s alone |');
  say('|---|---|---|---|---|');
  const relicSeen = new Map();
  for (const r of rides) for (const h of [...r.plain.hands, ...r.rerolled.hands]) for (const c of [...h.dealt.cards, ...(h.redealt?.cards ?? [])]) if (c.kind === 'relic' && c.isNew && !relicSeen.has(c.item)) relicSeen.set(c.item, c);
  for (const [item, c] of [...relicSeen].sort()) say(`| ${item} | ${c.moved.join(', ') || 'nothing'} | ${c.every.join(', ') || 'none'} | ${c.riders.join(', ') || 'none'} | ${c.weaponOnly.join(', ') || 'none'} |`);
  say();
  say('## The NOTHING cards, each with its reason');
  say();
  for (const r of rides) for (const h of r.plain.hands) for (const c of h.dealt.cards) if (c.nothing) say(`- seed ${r.seed}, hand ${h.handNo}: ${cardWords(c)}: ${c.why}`);
  say();
  say('## Every Reroll pressed (the second ride of each seed)');
  say();
  say('| Seed | Hand | Rerolls before | Before | After | Kept | Left |');
  say('|---|---|---|---|---|---|---|');
  for (const r of rides) for (const h of r.rerolled.hands) if (h.reroll) say(`| ${r.seed} | ${h.handNo} | ${h.rerolls} | ${h.reroll.before.join(', ')} | ${h.reroll.after ? h.reroll.after.join(', ') : 'the hand closed'} | ${h.reroll.after ? h.reroll.after.filter((k) => h.reroll.before.includes(k)).length : ''} | ${h.reroll.left} |`);
  say();
  say('## The rides');
  say();
  say('| Seed | Hands reached | Calls of step() | End | Hash at the stop |');
  say('|---|---|---|---|---|');
  for (const r of rides) say(`| ${r.seed} | ${r.plain.hands.length} | ${r.plain.steps} | ${r.plain.end ?? 'stopped at the last hand\'s answer'} | ${r.plain.hash} |`);
  process.stdout.write(`${out.join('\n')}\n`);
} finally {
  await ts.close();
}
