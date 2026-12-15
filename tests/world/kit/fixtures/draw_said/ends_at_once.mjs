// KIT 190, a fixture and no tool of the game: it stands where the stills tool stands in a test that draws, says
// one line of why and ends at once with a code of its own. tests/world/kit/ui_kit.draw_said.test.ts reads that
// line back out of the json reporter. It reads nothing, writes nothing and starts nothing.
export const WHY = 'ends_at_once: the fixture tool ends at once and says why';
export const CODE = 3;
if (process.argv[1] && process.argv[1].endsWith('ends_at_once.mjs')) {
  console.error(WHY);
  process.exit(CODE);
}
