// The scene of a level (LA1, level 1 in Phase 1): it draws the field from the state of the rules and from
// nothing else, on stand-in art drawn by code. It implements LevelScene of src/contracts/level-scene.ts.
//
//   model.ts    the state, the events and alpha to the list of things to draw (no PixiJS)
//   kinds.ts    the kinds and the looks inside a kind, read from the data (no PixiJS)
//   table.ts    one row a kind: the stand-in as parts; a painted sprite swaps in at the row (no PixiJS)
//   shapes.ts   the unit shapes, drawn by code
//   view.ts     the list on the canvas, with pooled Graphics
//   standins.ts and STAND-INS.md: every stand-in, what it stands for, what ends it
//   standin-style.ts: every colour and ratio of the stand-in art
//   dev/        a dev page and a still script, in no part of the built site
import type { CreateLevelScene } from '../../contracts/level-scene';
import { LevelView } from './view';

export const createLevelScene: CreateLevelScene = () => new LevelView();
