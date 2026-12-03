// The one doorway of the app to the loop of the rules (src/sim/loop/, through src/sim/index.ts) and to the
// registry of the modules. Everything the app needs of the rules is named here and nowhere else in src/app/.
export { buildModules, createSim, frame, frameRules, playReplay, refuseReplay, VIEW_UNITS_PER_L } from '../sim/index';
export type { FrameResult, FrameRules, Sim, StepReport } from '../sim/index';
