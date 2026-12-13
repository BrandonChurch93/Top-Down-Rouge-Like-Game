// KIT 190: the config of ONE child run of the runner, started by tests/world/kit/ui_kit.draw_said.test.ts alone.
// It collects the fixture of this folder and nothing else; the game's own config (vite.config.ts, `test.include`:
// tests/**/*.test.ts) never collects a file of this folder, so the whole run does not ride it.
export default {
  test: {
    include: ['tests/world/kit/fixtures/draw_said/*.fixture.mjs'],
    environment: 'node',
  },
};
