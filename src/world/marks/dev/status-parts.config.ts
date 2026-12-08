// The config of the one tool `status-parts.ts` (Q6): vitest is the runner of TypeScript this tree has, so the
// tool is run by it and by nothing of `npm test` (whose include is tests/**/*.test.ts).
//   STATUS_OUT=/tmp/status-parts.json npx vitest run -c src/world/marks/dev/status-parts.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['src/world/marks/dev/status-parts.ts'], environment: 'node' } });
