// KIT 52. Every card the data can put in a hand, as the game's own modules tell it (the list of
// tests/app/card-fit.test.ts `everyCard`): its name, its body's lines (src/ui/card-lines.ts `bodyLines`), its
// partners (`partnerItems`), a weapon's element (src/sim/weapons/recipes.ts `factsOf`), the names of the mount's
// stages. Written to out/work/levelup/cards.json for proof_levelup_options.py, which picks the worst hand from
// it. Nothing of the game is typed here and nothing of src/ is written.
//   node assets-src/ui-kit/proof_levelup_cards.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const data = await server.ssrLoadModule('/src/data/index.ts');
const lines = await server.ssrLoadModule('/src/ui/card-lines.ts');
const say = await server.ssrLoadModule('/src/ui/words.ts');
const recipes = await server.ssrLoadModule('/src/sim/weapons/recipes.ts');
const text = (await server.ssrLoadModule('/src/data/text.json')).default.strings;
const cap = data.settingNumber('rank_cap');
const row = (kind, id, rank) => ({
  kind, id, rank, name: say.nameOf(id),
  lines: lines.bodyLines(kind, id, rank, 1).map((l) => ({ key: l.key, vars: l.vars, said: say.words(l.key, l.vars) })),
  partners: lines.partnerItems(kind, id).map((p) => ({ id: p, name: say.nameOf(p) })),
  ...(kind === 'weapon' && recipes.factsOf(id)?.element ? { element: recipes.factsOf(id).element.toLowerCase() } : {}),
});
const cards = [];
for (const id of Object.keys(data.weapons)) for (let rank = 1; rank <= cap; rank++) if (rank === 1 || `card.weapon.${id}.rank${rank}` in data.rankCards) cards.push(row('weapon', id, rank));
for (const id of data.relics.order) for (let rank = 1; rank <= cap; rank++) cards.push(row('relic', id, rank));
const stages = Object.keys(text).filter((k) => /^card\.mutation\..*\.name$/.test(k)).map((k) => ({ key: k, name: text[k] }));
mkdirSync('out/work/levelup', { recursive: true });
writeFileSync('out/work/levelup/cards.json', `${JSON.stringify({ rank_cap: cap, cards, stages }, null, 1)}\n`);
console.log(`level up cards: ${cards.length} cards the data can put in a hand, ${stages.length} stages of the mount, rank cap ${cap}`);
await server.close();
