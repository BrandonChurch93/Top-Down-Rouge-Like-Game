// The config of the one tool `field-parts.ts` (Q6): vitest is the runner of TypeScript this tree has, so the
// tool is run by it and by nothing of `npm test` (whose include is tests/**/*.test.ts).
//   npx vitest run -c src/world/marks/dev/field-parts.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['src/world/marks/dev/field-parts.ts'], environment: 'node' } });
