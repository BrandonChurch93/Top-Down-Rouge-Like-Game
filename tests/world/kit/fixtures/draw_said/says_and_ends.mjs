// KIT 201, a fixture and no tool of the game: it stands where the stills tool stands, says one line on each of its
// two streams, the first with the words it was started with, and ends with 0. tests/world/kit/
// ui_kit.draw_said.test.ts reads both lines back from the helper's run that gives what the tool said
// (tests/world/kit/drawn.mjs, `answerBy`). It reads nothing, writes nothing and starts nothing.
export const SAID = 'says_and_ends: the fixture tool was started with';
export const ALSO = 'says_and_ends: and this line went by the other stream';
if (process.argv[1] && process.argv[1].endsWith('says_and_ends.mjs')) {
  console.log(`${SAID} ${process.argv.slice(2).join(' ')}`);
  console.error(ALSO);
}
