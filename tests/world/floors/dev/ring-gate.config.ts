// The config of the one tool `ring-gate.ts` (the sheet of a ring's gates): vitest is the runner of TypeScript
// this tree has, so the tool is run by it and by nothing of `npm test` (whose include is tests/**/*.test.ts).
//   RG_OUT=out/work/floors/ring-gate npx vitest run -c tests/world/floors/dev/ring-gate.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['tests/world/floors/dev/ring-gate.ts'], environment: 'node' } });
