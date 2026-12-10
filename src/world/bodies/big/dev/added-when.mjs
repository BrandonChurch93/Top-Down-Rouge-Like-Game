// WHY A GIANT'S ADDED ATTACK IS, OR IS NOT, BEGUN IN A RIDE: the rider's distance on the first tick of the loop's
// last place, beside the When the rules read for that attack (a dev tool of the giants' painter; no code of the game).
//
//   node src/world/bodies/big/dev/added-when.mjs --replay out/work/giants/rides/<ride>.json
//
// The painter's keys of a giant's added attack (the Giant Hellhound's Pounce Chain, the Giant Iron Juggernaut's Wall
// Breaker) are seen at play only where the rules begin that attack. The rules try it on the first tick of the last
// place of the giant's loop (src/sim/boss/index.ts, beginStep: `step === LAST_STEP ? addedOf(own) : inheritedOf(own)`)
// where its When holds: the rider's middle so far from the giant's middle (pounceHolds, wallBreakerHolds). Nearer
// than the When's near end, the inherited move is told in that place (addendum 010, rule 4, as the code cites it);
// farther than its far end, the place stays open and the giant tries on every tick (addendum 011, rule 3).
//
// This tool plays a ride of level-ride.mjs again in the rules alone, and for each giant's fight says: how often the
// loop came to its last place, how far the rider was on that tick each time (least, middle, most), the When's ends
// as the rules' kit reads them from the data (src/sim/boss/kit.ts, kitOf: read here by name, none typed), how many
// of those ticks lay nearer, inside and farther, and how many ticks of the whole fight the rider stood inside the
// When at all. It writes ADDED-WHEN-<ride>.json beside the ride, under out/. It changes nothing and records nothing.
// Reads no clock and no random number; no number of the game is typed.
import { readFileSync, writeFileSync } from 'node:fs';
import { args, at } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';

const a = args();
if (typeof a.replay !== 'string' || !a.replay.startsWith('out/') || !a.replay.endsWith('.json')) throw new Error('added-when: --replay is a ride under out/ ending .json');
const rules = await openRules();
try {
  const { sim, data } = rules;
  const replay = JSON.parse(readFileSync(at(a.replay), 'utf8'));
  const again = checkFile(rules, replay);
  if (!again.equal) throw new Error(`The ride does not play again on this tree: ${differenceWords(again)}`);
  const { kitOf } = await rules.load('src/sim/boss/kit.ts');
  const by = new Map();
  for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
  const fights = [];
  let cur = null, step = null;
  for (let s = 1; s <= replay.steps; s++) {
    run.step(by.get(s - 1) ?? []);
    const st = run.state, f = st.boss ?? null;
    const own = f?.own ?? null;
    const body = f ? st.enemies.find((e) => e.id === f.enemyId) ?? null : null;
    if (!f || !own || own.kind !== 'giant' || !body) { cur = null; step = null; continue; }
    if (cur === null || cur.id !== f.enemyId) {
      const g = kitOf(data, st.meta.level.land).giant;
      const added = own.giant === 'Pack Flanker' ? { name: g.pounce.name, fromL: g.pounce.fromL, toL: g.pounce.toL }
        : own.giant === 'Charger' ? { name: g.wallbreaker.name, fromL: g.wallbreaker.fromL, toL: null }
        : own.giant === 'Heavy' ? { name: g.bulwark.name, fromL: null, toL: g.bulwark.withinL }
        : { name: g.warcry.name, fromL: null, toL: null };
      cur = { id: f.enemyId, look: body.body, giant: own.giant, added, from: s, to: s, places: [], ticks: 0, inside: 0, least: Infinity, most: 0, cards: {} };
      fights.push(cur);
      step = null;
    }
    cur.to = s;
    const away = Math.hypot(st.rider.pos.x - body.pos.x, st.rider.pos.y - body.pos.y);
    const where = cur.added.fromL !== null && away < cur.added.fromL ? 'nearer' : cur.added.toL !== null && away > cur.added.toL ? 'farther' : 'inside';
    cur.ticks += 1;
    if (where === 'inside') cur.inside += 1;
    cur.least = Math.min(cur.least, away); cur.most = Math.max(cur.most, away);
    const card = body.act?.card ?? null;
    if (card && (f.pose === 'tell') && cur.lastTell !== `${card}`) cur.cards[card] = (cur.cards[card] ?? 0) + 1;
    cur.lastTell = f.pose === 'tell' ? `${card}` : null;
    // the first tick the loop stands in a place: the highest place of the loop is its last (the added attack's)
    if (own.step !== step) { cur.places.push({ step: s, tick: st.clock.tick, place: own.step, away, where, pose: f.pose ?? null, card }); step = own.step; }
  }
  const out = a.replay.replace(/([^/]+)\.json$/, 'ADDED-WHEN-$1.json');
  for (const f of fights) {
    delete f.lastTell;
    const last = Math.max(...f.places.map((p) => p.place));
    const at3 = f.places.filter((p) => p.place === last).map((p) => p.away).sort((x, y) => x - y);
    const n = (w) => f.places.filter((p) => p.place === last && p.where === w).length;
    f.lastPlace = { place: last, times: at3.length, least: at3[0] ?? null, middle: at3[Math.floor(at3.length / 2)] ?? null, most: at3[at3.length - 1] ?? null, nearer: n('nearer'), inside: n('inside'), farther: n('farther') };
    const L = (v) => (v === null || v === undefined ? 'none' : `${v.toFixed(2)} L`);
    console.log(`added when: ${f.look} (${f.giant}), steps ${f.from} to ${f.to}: the added attack "${f.added.name}", its When from ${L(f.added.fromL)} to ${L(f.added.toL)} (the rules' kit, from the data)`);
    console.log(`added when:   the loop came to its last place ${at3.length} times; the rider then ${L(f.lastPlace.least)} at the least, ${L(f.lastPlace.middle)} in the middle, ${L(f.lastPlace.most)} at the most away: nearer than the When ${n('nearer')}, inside it ${n('inside')}, farther ${n('farther')}`);
    console.log(`added when:   of the fight's ${f.ticks} ticks the rider stood inside the When in ${f.inside}; away ${L(f.least)} to ${L(f.most)} over the whole fight`);
    console.log(`added when:   tells begun, by card: ${Object.entries(f.cards).map(([c, k]) => `"${c}" ${k}`).join(', ') || 'none'}`);
  }
  if (fights.length === 0) console.log('added when: no giant\'s fight in this ride');
  writeFileSync(at(out), JSON.stringify({ replay: a.replay, steps: replay.steps, fights }) + '\n');
  console.log(`added when: ${out}`);
} finally {
  rules.close?.();
}
