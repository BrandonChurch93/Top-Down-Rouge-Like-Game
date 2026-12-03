// The sound's own door: the names of what fires a cue, the pairing of all the cues, the signals of an event
// of the rules, the count of a run, and the silent engine. src/sound/cues.ts is Phase 1's table (25 cues);
// the pairing here holds all of them (tests/sound/count.test.ts names the one it reads otherwise).
export * from './triggers';
export * from './pairing';
export * from './ends';
export * from './lines';
export * from './signals';
export * from './count';
export * from './loops';
export * from './engine';
