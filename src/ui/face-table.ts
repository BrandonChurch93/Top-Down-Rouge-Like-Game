// The widths of the plan's faces, as its own chunk of the built game: src/ui/own-words.ts asks for it when a
// screen first measures an entry's own words (the Codex), so the first screen does not carry it (the lead,
// Dec 3, 2026, 5:07 AM MT, point 2). Only the widths are taken: the table's proof (strings of the text the
// tool proved itself on) stays out of the built game. The table is written by tests/ui/fit/face-widths.py alone.
export { faces } from './face-widths.json';
