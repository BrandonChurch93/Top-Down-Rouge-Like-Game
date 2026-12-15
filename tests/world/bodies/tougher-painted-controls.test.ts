// THE KEYS ON WHICH NO BODY STANDS, over the whole list of the regulars whose tougher forms the bodies builder
// paints (ONE FILE A BODY: tests/world/bodies/tougher-painted.ts, THE MOVE). THE LIST is typed here and nowhere
// else: a body enters it when its part is laid, with a file of its own under tests/world/bodies/tougher-painted/.
// THE LIST AGAINST THE FILES is held below by a case of its own (floor reader 2's ruling of Dec 14, 2026,
// 7:19:03 PM MT, by sense: a case is owed; the guard of bod303a (3) holds nothing of a listed body without a case).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { noBodyControlsOf } from './tougher-painted';

const REGULARS = ['body-la1-camp-looter', 'body-la1-ogre-knight', 'body-la1-rookery-gargoyle'] as const;
/** The bodies that stand apart from this head (held below). A name leaves this list in the piece that brings its part back whole. */
const APART: readonly string[] = ['body-la1-boar-raider', 'body-la1-siege-sapper'];

// A PICK of the bodies builder: the controls of the keys on which no body stands ride THE LIST AND THE BODIES THAT
// STAND APART together. They read a regular's own part.json and the game's cards (lookOf and cardsOf of the reader)
// and no file of a tougher form, and both lie on this head for a body that stands apart. Of this file's bodies the
// one of which the game's cards say that it dies at its own strike is the Siege Sapper, and it stands apart: over
// THE LIST alone the case "the control holds something" finds no body with such keys and is red. So no case of
// these controls leaves with a part, and none is loosened.
noBodyControlsOf([...REGULARS, ...APART].sort());

// ONE FILE A BODY, HELD. A PICK of the bodies builder, read by floor reader 2: THREE lists, each with the line that
// needs it:
//  - noFile: a body of the list without `<its name>.test.ts` in the folder. Its cases ride nowhere, and a red key of
//    it stops no round: the guard of the lead's bod303a (3) by part would hold nothing of that part.
//  - noBody: a file of the folder whose name is no body of the list. That body rides the cases of its form, but the
//    cases above, of the keys on which no body stands, ride the list and the bodies that stand apart, and never reach it.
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

// THE BODIES THAT STAND APART, HELD. The lead's bod304a (b) of Dec 14, 2026, 8:08 PM MT, by sense: the six stand apart
// by the part; a case that leaves with its whole part is not skipped; whole or not at all. How it is held here is
// A PICK of the bodies builder, read by floor reader 2: a body whose
// tougher form has a red key stands apart from a head for a round BY THE PART, and whole. On such a head lie
// neither the folder of its tougher form, nor its file under tests/world/bodies/tougher-painted/, nor its name on
// THE LIST above. Its part and its cases lie, red by name, at a0670eb4008bf385761ecfe0990802ccf6d77f7c
// (agent/world-bodies-o1607) and come back together, by one revert. A body that came back by half would ride a
// part without its cases, or cases without their part: each of the three is asked, and named by a line of its own.
/** Where the parts lie. */
const PARTS = join(__dirname, '..', '..', '..', 'assets-src');
/** The folder of a body's tougher form, and its file of cases. */
const folderOf = (id: string): string => join(PARTS, `${id}-tougher`);
const fileOf = (id: string): string => join(OWN_FILES, `${id}${OWN_END}`);
/** What still lies of the bodies that stand apart, a line a thing: `lies` answers for a path. It reads no disk. */
const stillLying = (apart: readonly string[], list: readonly string[], lies: (path: string) => boolean): string[] => apart.flatMap((id) => [
  ...(lies(folderOf(id)) ? [`${id}: the folder of its tougher form lies`] : []),
  ...(lies(fileOf(id)) ? [`${id}: its file of cases lies`] : []),
  ...(list.includes(id) ? [`${id}: the list holds its name`] : []),
]);

describe('a body that stands apart stands apart whole: neither the folder of its tougher form, nor its file, nor its name on the list lies on this head', () => {
  it('the tree as it lies: of no body that stands apart does the folder, the file or the name lie', () => {
    const lying = stillLying(APART, REGULARS, existsSync);
    expect(lying, lying.join('; ')).toEqual([]);
  });

  it('MADE CONTROL: of made bodies nothing lies, and each made fault is named by its own line', () => {
    const apart = ['made-a', 'made-b'];
    const none = (): boolean => false;
    expect(stillLying(apart, ['made-c'], none)).toEqual([]);
    // the folder of one lies
    expect(stillLying(apart, ['made-c'], (path) => path === folderOf('made-b'))).toEqual(['made-b: the folder of its tougher form lies']);
    // the file of one lies
    expect(stillLying(apart, ['made-c'], (path) => path === fileOf('made-a'))).toEqual(['made-a: its file of cases lies']);
    // the list holds one
    expect(stillLying(apart, ['made-c', 'made-b'], none)).toEqual(['made-b: the list holds its name']);
  });
});
