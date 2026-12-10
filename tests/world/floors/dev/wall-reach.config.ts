// The config of the one tool `wall-reach.ts` (what the map wall's and the gates' painters lay inside the legal
// ground): vitest is the runner of TypeScript this tree has; nothing of `npm test` runs it.
//   WR_PACK=<a made pack.json of la1> WR_OUT=out/work/floors/wall-reach npx vitest run -c tests/world/floors/dev/wall-reach.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['tests/world/floors/dev/wall-reach.ts'], environment: 'node' } });
