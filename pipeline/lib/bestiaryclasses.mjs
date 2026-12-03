// The three class words of every Bestiary entry in capitals, in a view of their own (views.bestiaryClasses), by
// the catalogue's Bestiary id. The rule is the text file's row `{class_caps}` (game-plan/GAME-PLAN-text.md):
// "The class words of an entry are read from the enemy's data by one rule, not typed for each: HEALTH is its
// health class; DAMAGE is the class of its strongest strike; SPEED is its fastest gait between attacks."
// Where each kind of body keeps the three:
//   a regular and a named elite: the line "Stats" of its body in the rosters ("<class> health, <class> damage,
//     <class> speed" or "gait"), the plan's own three words;
//   a lord: the three words the row `{class_caps}` gives for the eight lords (views.bestiaryWords);
//   a boss: HEALTH the health word of views.bestiaryWords; DAMAGE the strongest class word that stands in the
//     Strike field of the kit cards its own table on the land card names, in the Overrides cells of those rows,
//     and in the lines "Sees" and "Happens" of its own section (its signature); SPEED the fastest gait word of
//     its role's line "How it moves" (the Runner's: "How it flees") in the bosses' file, up to "Helpers:";
//   a giant: HEALTH as a boss; DAMAGE the strongest class word of its row in the giants' table of the bosses'
//     file (the inherited move's cell) and of the Strike field of the kit card that row names as its added
//     attack; SPEED the gait of the regular it is made of, from the rosters.
// "Strongest" and "fastest" are by the numbers of the balance file's table "The class words, with their
// numbers"; no order is typed. A word that is no word of that table, a body with no class word in the places
// named, a role with no such line or with two: each stops the build by name.
// PICK (game-plan/ENEMIES-bosses.md l.601, "Three regulars of each land appear on early levels at boss size",
// and LR74, "It is a regular made large"): the plan writes no gait class for a giant; its SPEED is the gait
// class of its regular's line "Stats".
// PICK (game-plan/ENEMIES-bosses.md, "- How it flees": "it runs at Run ... it bursts to Sprint"):
// a Runner's bursts stand between its attacks, so its SPEED is the fastest gait word of that line.
export class BestiaryClassError extends Error {}

const WORDS_LEAD = 'The class words, with their numbers:';
const GAIT_NUMBER = /= ([\d.]+) L\/s\b/;
const DAMAGE_NUMBER = /^(\d+)(?: health\b.*)?$/;
const HEALTH_ROW = 'Health classes';
const ROLE_HEADING = /^### \d+\.\d+ (.+)$/;
const MOVES = /^(?:- )?How it (?:moves|flees): /;
const HELPERS = ' Helpers:';
const GIANTS_HEADER = /^\| Giant \| Inherited move at giant size\b.*\| Added attack \|$/;
const ADDED = /\(card (\w+)\)/;
const SIGNATURE = /^- (?:Sees|Happens): /;
const GIANT = 'Giant ';
const caps = (w) => w.toUpperCase();
const cells = (line) => line.split('|').slice(1, -1).map((c) => c.trim());

/**
 * @param {{order: string[], entries: Record<string, any>, lordClassCaps: {order: string[], words: Record<string, string>}}} words views.bestiaryWords
 * @param {any} wordsProv its provenance
 * @param {{lands: any[]}} rosters
 * @param {{lands: any[]}} rostersProv
 * @param {{cards: Record<string, any>}} kit the kit cards
 * @param {Record<string, any>} kitProv
 * @param {Record<string, any[]>} bossCards the land cards, by land code
 * @param {Record<string, any[]>} bossProv
 * @param {(file: string) => string[]} linesOf the lines of a file of the plan
 * @param {{file: string, lines: string[]}} bosses the bosses' file
 * @param {{file: string, lines: string[]}} balance the balance file
 */
export function readBestiaryClasses(words, wordsProv, rosters, rostersProv, kit, kitProv, bossCards, bossProv, linesOf, bosses, balance) {
  // the class words with their numbers
  const leadAt = balance.lines.indexOf(WORDS_LEAD);
  if (leadAt < 0 || balance.lines.indexOf(WORDS_LEAD, leadAt + 1) >= 0) throw new BestiaryClassError(`${balance.file}: the line "${WORDS_LEAD}" does not stand once; the order of the class words is read from the table under it`);
  let i = leadAt + 1;
  while (i < balance.lines.length && balance.lines[i].trim() === '') i++;
  if (cells(balance.lines[i] ?? '').slice(0, 2).join('|') !== 'Word|Number') throw new BestiaryClassError(`${balance.file} line ${i + 1}: the table under "${WORDS_LEAD}" no longer opens with the columns Word and Number`);
  const gaits = new Map(), damages = new Map(), healths = new Map(), tableLine = i + 1;
  for (i += 2; i < balance.lines.length && balance.lines[i].startsWith('|'); i++) {
    const [word, number, notes] = cells(balance.lines[i]);
    const g = GAIT_NUMBER.exec(number), d = DAMAGE_NUMBER.exec(number);
    if (word === HEALTH_ROW) { (notes ?? '').replace(/\.$/, '').split(', ').forEach((w) => healths.set(w, i + 1)); continue; }
    if (g) gaits.set(word, { n: Number(g[1]), line: i + 1 });
    else if (d) damages.set(word, { n: Number(d[1]), line: i + 1 });
    else throw new BestiaryClassError(`${balance.file} line ${i + 1}: the class word ${word} has the number "${number}", which reads as no speed ("= <n> L/s") and as no damage ("<n>" or "<n> health")`);
  }
  if (!gaits.size || !damages.size || !healths.size) throw new BestiaryClassError(`${balance.file} line ${tableLine}: the table of the class words holds ${gaits.size} gaits, ${damages.size} damage classes and ${healths.size} health classes; each must hold one at least`);
  const finder = (map) => new RegExp('\\b(' + [...map.keys()].join('|') + ')\\b', 'g');
  const damageRe = finder(damages), gaitRe = finder(gaits);
  const top = (map, found) => found.reduce((a, b) => (a === null || map.get(b.word).n > map.get(a.word).n ? b : a), null);
  const wordsIn = (re, raw, file, line) => [...String(raw ?? '').matchAll(re)].map((m) => ({ word: m[1], file, line }));

  // the rosters' bodies by land and shown name
  const regular = new Map();
  rosters.lands.forEach((land, li) => land.bodies.forEach((b, bi) => {
    regular.set(`${land.number}|${b.name}`, { body: b, file: rostersProv.lands[li].file, line: rostersProv.lands[li].bodies[bi].fields ?? rostersProv.lands[li].bodies[bi].line });
  }));
  const statsOf = (land, name, id) => {
    const r = regular.get(`${land}|${name}`);
    const c = r?.body.fields?.Stats?.classes;
    if (!c) throw new BestiaryClassError(`the rosters hold no line "Stats" with its classes for ${name} of land ${land} (the Bestiary's ${id})`);
    const speed = c.speed ?? c.gait;
    if (!c.health?.class || !c.damage?.class || !speed?.class || (c.speed && c.gait)) throw new BestiaryClassError(`${r.file} line ${r.line}: the line "Stats" of ${name} does not give one health class, one damage class and one speed or gait`);
    if (!healths.has(c.health.class)) throw new BestiaryClassError(`${r.file} line ${r.line}: the health class ${c.health.class} of ${name} is no health class of ${balance.file} line ${tableLine}`);
    if (!damages.has(c.damage.class)) throw new BestiaryClassError(`${r.file} line ${r.line}: the damage class ${c.damage.class} of ${name} is no damage class of ${balance.file} line ${tableLine}`);
    if (!gaits.has(speed.class)) throw new BestiaryClassError(`${r.file} line ${r.line}: the speed ${speed.class} of ${name} is no gait of ${balance.file} line ${tableLine}`);
    return { health: c.health.class, damage: c.damage.class, speed: speed.class, file: r.file, line: r.line };
  };

  // a role's line "How it moves"
  const roleLine = new Map();
  let role = null;
  bosses.lines.forEach((l, at) => {
    const h = ROLE_HEADING.exec(l);
    if (h) { role = h[1]; return; }
    if (/^#{1,3} /.test(l)) { role = null; return; }
    if (role !== null && MOVES.test(l)) {
      if (roleLine.has(role)) throw new BestiaryClassError(`${bosses.file} line ${at + 1}: the role ${role} has a second line "How it moves" or "How it flees" (the first is line ${roleLine.get(role).line}); its gait is read from one`);
      roleLine.set(role, { line: at + 1, raw: l.split(HELPERS)[0] });
    }
  });
  const speedOfRole = (r, id) => {
    const at = roleLine.get(r);
    if (!at) throw new BestiaryClassError(`${bosses.file}: the role ${r} (the Bestiary's ${id}) has no line "How it moves" or "How it flees" under a heading "### <n>.<n> ${r}"`);
    const best = top(gaits, wordsIn(gaitRe, at.raw, bosses.file, at.line));
    if (!best) throw new BestiaryClassError(`${bosses.file} line ${at.line}: the line of the role ${r} names no gait of ${balance.file} line ${tableLine}`);
    return best;
  };

  // the giants' table
  const headAt = bosses.lines.map((l, at) => (GIANTS_HEADER.test(l) ? at : -1)).filter((at) => at >= 0);
  if (headAt.length !== 1) throw new BestiaryClassError(`${bosses.file}: the giants' table (Giant, Inherited move at giant size, Added attack) stands ${headAt.length} times`);
  const giantRows = [];
  for (i = headAt[0] + 2; i < bosses.lines.length && bosses.lines[i].startsWith('|'); i++) {
    const [name, inherited, added] = cells(bosses.lines[i]);
    if (!name.startsWith(GIANT)) throw new BestiaryClassError(`${bosses.file} line ${i + 1}: the row "${name}" of the giants' table does not open with "${GIANT.trim()}"`);
    const code = ADDED.exec(added ?? '');
    if (!code || !kit.cards[code[1]]) throw new BestiaryClassError(`${bosses.file} line ${i + 1}: the added attack of ${name} names no kit card ("(card <code>)")`);
    giantRows.push({ name: name.slice(GIANT.length), inherited, code: code[1], line: i + 1 });
  }
  const strikeOf = (code, where) => {
    const c = kit.cards[code], strike = c?.fields?.Strike;
    if (!strike) throw new BestiaryClassError(`${where}: the kit card ${code} has no field "Strike"`);
    return wordsIn(damageRe, strike.raw, kitProv[code].file, kitProv[code].fields.Strike);
  };

  const order = [], entries = {}, provenance = {}, counts = { rosters: 0, lords: 0, bosses: 0, giants: 0 };
  const lordWords = (() => {
    const out = {};
    for (const key of words.lordClassCaps.order) out[key.split('.').pop()] = words.lordClassCaps.words[key];
    if (Object.keys(out).sort().join() !== 'damage,health,speed') throw new BestiaryClassError(`the lords' class words stand under ${words.lordClassCaps.order.join(', ')}; the view wants one line that ends in health, one in damage and one in speed`);
    return out;
  })();
  for (const id of words.order) {
    const e = words.entries[id], land = Number(e.land.replace(/^LA/, '')), [kind, sub] = e.kind.split(': ');
    let health, damage, speed, prov;
    if (e.from === 'rosters') {
      const s = statsOf(land, e.name, id);
      health = caps(s.health); damage = caps(s.damage); speed = caps(s.speed);
      const at = { file: s.file, line: s.line, how: 'the line "Stats" of its body in the rosters' };
      prov = { health: at, damage: at, speed: at };
      counts.rosters++;
    } else if (e.from === 'lords') {
      ({ health, damage, speed } = lordWords);
      const at = { ...wordsProv.lordClassCaps };
      prov = { health: at, damage: at, speed: at };
      counts.lords++;
    } else {
      if (!e.healthCaps) throw new BestiaryClassError(`the Bestiary's ${id} (${e.kind}) has no health word in views.bestiaryWords`);
      health = e.healthCaps;
      const healthProv = { ...wordsProv.healthCaps[kind] };
      const cardAt = (bossCards[e.land] ?? []).findIndex((c) => c.name === e.name);
      if (cardAt < 0) throw new BestiaryClassError(`the land cards of ${e.land} hold no card of ${e.name} (the Bestiary's ${id})`);
      const card = bossCards[e.land][cardAt], cardProv = bossProv[e.land][cardAt];
      if (kind === 'Boss') {
        if (card.role !== sub) throw new BestiaryClassError(`${cardProv.file} line ${cardProv.line}: the card of ${e.name} is a ${card.role} and the catalogue's ${id} a ${sub}`);
        const found = [];
        card.tables.forEach((t, ti) => t.rows.forEach((r, ri) => {
          if (!r['Kit card']) return;
          const line = cardProv.tables[ti].rowLines[ri], code = /^\w+/.exec(r['Kit card'].raw)?.[0];
          if (!code || !kit.cards[code]) throw new BestiaryClassError(`${cardProv.file} line ${line}: the cell "Kit card" of ${e.name} names no kit card`);
          found.push(...strikeOf(code, `${cardProv.file} line ${line}`));
          found.push(...wordsIn(damageRe, r.Overrides?.raw, cardProv.file, line));
        }));
        const lines = linesOf(cardProv.file);
        for (let at = cardProv.line; at < cardProv.endLine; at++) if (SIGNATURE.test(lines[at] ?? '')) found.push(...wordsIn(damageRe, lines[at], cardProv.file, at + 1));
        const best = top(damages, found);
        if (!best) throw new BestiaryClassError(`${cardProv.file} line ${cardProv.line}: no damage class stands in the kit cards, the Overrides or the signature of ${e.name}`);
        const fast = speedOfRole(sub, id);
        damage = caps(best.word); speed = caps(fast.word);
        prov = {
          health: healthProv,
          damage: { file: best.file, line: best.line, how: 'the strongest class word of the Strike field of the kit cards its table names, of the Overrides of those rows and of the lines "Sees" and "Happens" of its section; this is the first place that holds it' },
          speed: { file: fast.file, line: fast.line, how: 'the fastest gait word of its role\'s line "How it moves" (the Runner\'s: "How it flees"), up to "Helpers:"' },
        };
        counts.bosses++;
      } else if (kind === 'Giant') {
        const rows = giantRows.filter((r) => r.name === sub || sub.split(' ').includes(r.name));
        if (rows.length !== 1) throw new BestiaryClassError(`${bosses.file} line ${headAt[0] + 1}: ${rows.length} rows of the giants' table fit the giant of the ${sub} (${e.name}); one is read`);
        const row = rows[0];
        const best = top(damages, [...wordsIn(damageRe, row.inherited, bosses.file, row.line), ...strikeOf(row.code, `${bosses.file} line ${row.line}`)]);
        if (!best) throw new BestiaryClassError(`${bosses.file} line ${row.line}: no damage class stands in the inherited move or in the card ${row.code} of the giant of the ${sub}`);
        if (!e.name.startsWith(GIANT)) throw new BestiaryClassError(`the giant ${id} is shown as "${e.name}", which does not open with "${GIANT.trim()}"; its regular is found by the rest of the name`);
        const s = statsOf(land, e.name.slice(GIANT.length), id);
        damage = caps(best.word); speed = caps(s.speed);
        prov = {
          health: healthProv,
          damage: { file: best.file, line: best.line, how: 'the stronger class word of its row in the giants\' table (the inherited move) and of the Strike field of the kit card the row names; this is the first place that holds it' },
          speed: { file: s.file, line: s.line, how: 'the gait of the regular it is made of (the line "Stats" of that body in the rosters); a pick, the plan writes a giant no gait class' },
        };
        counts.giants++;
      } else throw new BestiaryClassError(`the Bestiary's ${id} is a ${e.kind}; the view knows a regular, a named elite, a giant, a boss and a lord`);
    }
    entries[id] = { health, damage, speed };
    provenance[id] = prov;
    order.push(id);
  }
  const ruleAt = wordsProv.lordClassCaps;
  return {
    value: { order, entries },
    provenance: {
      file: ruleAt.file, line: ruleAt.line,
      how: 'the rule of the row `{class_caps}` ("HEALTH is its health class; DAMAGE is the class of its strongest strike; SPEED is its fastest gait between attacks"), each word in capitals from the place its kind keeps it: the rosters\' line "Stats", the row\'s own three words for the lords, a boss\'s kit cards with its land card and its role\'s line "How it moves", a giant\'s row of the giants\' table with its added card and its regular\'s gait; strongest and fastest by the numbers of the class words\' table',
      classWords: { file: balance.file, line: tableLine },
      entries: provenance,
    },
    counts: { entries: order.length, ...counts },
  };
}
