// THE KEYS ON WHICH NO BODY STANDS, over the whole list of the regulars whose tougher forms the bodies builder
// paints (ONE FILE A BODY: tests/world/bodies/tougher-painted.ts, THE MOVE). THE LIST is typed here and nowhere
// else: a body enters it when its part is laid, with a file of its own under tests/world/bodies/tougher-painted/.
// THE LIST AGAINST THE FILES is held below by a case of its own (floor reader 2's ruling of Dec 14, 2026,
// 7:19:03 PM MT, by sense: a case is owed; the guard of bod303a (3) holds nothing of a listed body without a case).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { noBodyControlsOf } from './tougher-painted';

const REGULARS = ['body-la1-boar-raider', 'body-la1-camp-looter', 'body-la1-ogre-knight', 'body-la1-siege-sapper'] as const;

noBodyControlsOf(REGULARS);

// ONE FILE A BODY, HELD. A PICK of the bodies builder, read by floor reader 2: THREE lists, each with the line that
// needs it:
//  - noFile: a body of the list without `<its name>.test.ts` in the folder. Its cases ride nowhere, and a red key of
//    it stops no round: the guard of the lead's bod303a (3) by part would hold nothing of that part.
//  - noBody: a file of the folder whose name is no body of the list. That body rides the cases of its form, but the
//    cases above, of the keys on which no body stands, ride the list alone and never reach it.
//  - otherName: a file that does not hand the reader its own name, once and alone. The body whose name the file
//    bears rides no case, while noFile finds its file and is silent.
/** The folder of the bodies' own files. */
const OWN_FILES = join(__dirname, 'tougher-painted');
/** How a file of that folder ends. */
const OWN_END = '.test.ts';
interface Parted { noFile: string[]; noBody: string[]; otherName: string[] }
/** The list of the bodies against the files of the folder (a file's name to its text). It reads no disk. */
const listAgainstFiles = (list: readonly string[], files: ReadonlyMap<string, string>): Parted => {
  const names = [...files.keys()].sort();
  /** The names a text hands the reader, call by call, as they are typed between the brackets. */
  const handed = (text: string): string => [...text.matchAll(/tougherFormsOf\(\[([^\]]*)\]\)/g)].map((m) => m[1]!.trim()).join(' | ');
  return {
    noFile: list.filter((id) => !files.has(`${id}${OWN_END}`)),
    noBody: names.filter((name) => !list.some((id) => `${id}${OWN_END}` === name)),
    otherName: names.filter((name) => handed(files.get(name)!) !== `'${name.slice(0, name.length - OWN_END.length)}'`),
  };
};

describe('one file a body: every body of the list rides a file of its own, and no file rides another body', () => {
  it('the folder as it lies: no body of the list is without a file, no file is without a body of the list, and every file hands the reader its own name alone', () => {
    const dir = OWN_FILES;
    const files = new Map<string, string>(readdirSync(dir).sort().map((name): [string, string] => [name, readFileSync(join(dir, name), 'utf8')]));
    const parted = listAgainstFiles(REGULARS, files);
    expect(parted.noFile, 'a body of the list has no file of its own').toEqual([]);
    expect(parted.noBody, 'a file of the folder bears the name of no body of the list').toEqual([]);
    expect(parted.otherName, 'a file does not hand the reader its own name, once and alone').toEqual([]);
  });

  it('MADE CONTROL: made files without a fault part nowhere, and each made fault is named by its own list', () => {
    const call = (id: string): string => `import { tougherFormsOf } from '../tougher-painted';\n\ntougherFormsOf(['${id}']);\n`;
    const list = ['made-a', 'made-b'];
    const whole = new Map<string, string>([['made-a.test.ts', call('made-a')], ['made-b.test.ts', call('made-b')]]);
    expect(listAgainstFiles(list, whole)).toEqual({ noFile: [], noBody: [], otherName: [] });
    // a body of the list without a file
    expect(listAgainstFiles(list, new Map<string, string>([['made-a.test.ts', call('made-a')]]))).toEqual({ noFile: ['made-b'], noBody: [], otherName: [] });
    // a file without a body of the list
    expect(listAgainstFiles(list, new Map<string, string>([...whole, ['made-c.test.ts', call('made-c')]]))).toEqual({ noFile: [], noBody: ['made-c.test.ts'], otherName: [] });
    // a file that hands the reader another body's name
    expect(listAgainstFiles(list, new Map<string, string>([...whole, ['made-b.test.ts', call('made-a')]]))).toEqual({ noFile: [], noBody: [], otherName: ['made-b.test.ts'] });
  });
});
