// The one doorway of the app to the loop of the rules (src/sim/loop/, through src/sim/index.ts) and to the
// registry of the modules. Everything the app needs of the rules is named here and nowhere else in src/app/.
export { buildModules, createSim, frame, frameRules, playReplay, refuseReplay, resumeRide, resumeSim, stubEnemies, VIEW_UNITS_PER_L } from '../sim/index';
// The experience a run level costs (the cards module's own reading of the data): the stand-in of src/app/standins/modules.ts gives exactly what is missing.
export { xpNeed } from '../sim/cards/xp';
export type { FrameResult, FrameRules, Modules, Sim, StepReport } from '../sim/index';
