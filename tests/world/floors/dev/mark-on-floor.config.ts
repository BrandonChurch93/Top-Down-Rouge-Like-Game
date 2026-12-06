// The config of the one tool `mark-on-floor.ts` (a lane and a ring of the game laid on a floor the game has no
// level of): vitest is the runner of TypeScript this tree has, so the tool is run by it and by nothing of
// `npm test` (whose include is tests/**/*.test.ts).
//   MOF_PX=96.44 MOF_OUT=out/work/floors/la2/mark-phoneUpright npx vitest run -c tests/world/floors/dev/mark-on-floor.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['tests/world/floors/dev/mark-on-floor.ts'], environment: 'node' } });
