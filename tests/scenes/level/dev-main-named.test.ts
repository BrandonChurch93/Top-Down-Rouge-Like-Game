// THE DEV TOOLS OF THE SCENE NAME THE MAIN BY HAND (the keeper's row O2899).
// A tool of src/scenes/level/dev/ that writes pictures says in their names and facts which main the tree
// stands on. A clone that fetches no branch name holds a stale `origin/main` (the words of eight of the
// tools, at their `--main`), so a tool that asks git for `origin/main` names a main that is not the one the
// tree stands on, and where the name is not held at all the tool ends before its first picture. The main is
// named by hand, `--main`, and is the word `unnamed` where no hand names it.
// This test reads the tools' own text: no line of code of a tool types the name `origin/main` (a line that is
// nothing but a comment may say it), and a tool that names a main in its files reads `--main`.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DEV = 'src/scenes/level/dev';
const STALE = 'origin/main';
/** How a tool reads the main a hand names: the word of its arguments, or the one it will not start without. */
const HAND = ['a.main', "need('main')"];

/** The lines of a tool that are code: all but those that are nothing but a comment. */
function code(text: string): string[] {
  return text.split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line));
}

describe('the dev tools of the scene name the main by hand (the keeper\'s row O2899)', () => {
  const tools = readdirSync(DEV).filter((name) => name.endsWith('.mjs')).sort();

  it('no tool asks git for the name origin/main', () => {
    const typed: string[] = [];
    for (const name of tools) {
      const lines = code(readFileSync(`${DEV}/${name}`, 'utf8'));
      if (lines.some((line) => line.includes(STALE))) typed.push(name);
    }
    console.log(`dev-main-named: ${tools.length} tools read, ${typed.length} type ${STALE}: ${typed.join(', ')}`);
    expect(tools.length).toBeGreaterThan(0);
    expect(typed).toEqual([]);
  });

  it('a tool that holds a main in its names reads it from --main', () => {
    const deaf: string[] = [];
    let naming = 0;
    for (const name of tools) {
      const lines = code(readFileSync(`${DEV}/${name}`, 'utf8'));
      if (!lines.some((line) => /^const main\b/.test(line))) continue;
      naming += 1;
      if (!lines.some((line) => /^const main\b/.test(line) && HAND.some((word) => line.includes(word)))) deaf.push(name);
    }
    console.log(`dev-main-named: ${naming} tools hold a main, ${deaf.length} do not read --main: ${deaf.join(', ')}`);
    expect(naming).toBeGreaterThan(0);
    expect(deaf).toEqual([]);
  });
});
