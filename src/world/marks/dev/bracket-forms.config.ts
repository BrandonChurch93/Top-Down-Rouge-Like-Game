// The config of the one tool `bracket-forms.ts` (Q6): run by vitest, the runner of TypeScript this tree has,
// and by nothing of `npm test` (whose include is tests/**/*.test.ts).
//   npx vitest run -c src/world/marks/dev/bracket-forms.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['src/world/marks/dev/bracket-forms.ts'], environment: 'node', testTimeout: 600_000 } });
