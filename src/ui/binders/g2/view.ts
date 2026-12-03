// The view the road hands a binder (BindContext.view): what the screen shows after a press. A binder of G2
// shows it when it is there, and the new save's view when it is not (a still of the composed moment).
import type { BindContext } from '../../bind';

/** The road's view of the screen, as the screen's own View; undefined where the road gave none. */
export const viewIn = <V>(ctx: BindContext): V | undefined => (ctx as { view?: unknown }).view as V | undefined;
