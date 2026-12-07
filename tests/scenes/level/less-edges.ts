// A MODEL WITH THE EDGES LAID OFF BY NAME. Since the flip of MARK_EDGES_LISTED (src/scenes/level/kinds.ts; the
// lead's order of Dec 6, 2026, 11:22 PM MT) every mark that hurts is listed once more after the last weapon's
// shape, as its edges. A test that asks how a mark is listed on the ground (its shape, its cut, its line, its
// place under the bodies) and not its edges makes its model here, so that it reads the listings it is about;
// the edges themselves, where they stand in the list and what the view's sink answers their painter, are held
// by mark-edges.test.ts and mark-edges-view.test.ts with the switch as it stands.
import { SceneModel } from '../../../src/scenes/level/model';

/** A new model whose switch of the edges is off (SceneModel.markEdges): every other switch as the tree has it. */
export function modelLessEdges(): SceneModel {
  const model = new SceneModel();
  model.markEdges = false;
  return model;
}
