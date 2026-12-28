// THE KEPT LIST OF GUARDS that the quick check before a push rides as a run of their own, after the tools'
// tests and the contract's (tools/pre-push.mjs; the lead's ruling by mail, Dec 6, 2026, 6:34 PM MT: "the
// kept list tests/tools/guards.list.ts in your folder, a row a file, seeded with pikes-what, boot-mark,
// boss-flash and boot-mark-scripts; a builder names a row by one mail line to you or me").
//
// A GUARD is a file of tests that reads what several builders write (the tree of the code, a record that
// names the sum of a file, the kit's register, the stored rides, the build) and runs in seconds: it can go
// red only where two pieces meet, at a joining, and so it is ridden there before the push. The head of round
// T54 was pushed with the four below red; MEASURED on that head (e962ba75), alone: the four in one run, 28 s.
//
// A ROW: `file` the file of tests, from the repo's root; `owner` the builder who answers for it (UNKNOWN is
// allowed in a new row until he is asked; no row of the list holds it now: the boot mark's two files are the
// sheets' builder's by his own word, his mail of Dec 10, 2026, 11:33 AM MT, row O1932 of work/OWED.md; the
// lords' and the bodies' builders' rows are theirs by their own word too, their mails of Dec 11, 2026, 2:40 PM
// and 2:42 PM MT, the same row);
// `reads` what it reads, one of READS below; `why` a line of the case that brought it here.
// TO ADD A GUARD: one mail line to the lead or to the tools' builder; no builder edits this file, so the list
// itself cannot part at a joining. A guard that rides over a minute is named by the step as no guard: a test
// that rides the real loop belongs to the step after the push (tools/after-push.mjs), not here.
// A row whose file no longer stands is a red of tests/tools/pre-push-guards.test.ts and a refusal of the step.
//
// The file is read as plain JavaScript by the tool: one `export const GUARDS = [...]`, no import, no type.

export const GUARDS = [
  { file: 'tests/sim/boss/lords/pikes-what.test.ts', owner: 'lords_builder', reads: 'stored rides', why: 'T54: its clause 6, no stored ride starts in a level with a lord\'s fight' },
  { file: 'tests/page/boot-mark.test.ts', owner: 'sheets_builder', reads: 'register', why: 'T54: the page\'s boot mark against the kit\'s register' },
  { file: 'tests/world/bodies/boss-flash.test.ts', owner: 'bodies_builder', reads: 'record', why: 'T54: a record that names the sum of a file two builders changed' },
  { file: 'tests/page/boot-mark-scripts.test.ts', owner: 'sheets_builder', reads: 'build', why: 'T54: the world\'s built script asked for the game\'s; it makes a build of its own' },
];
