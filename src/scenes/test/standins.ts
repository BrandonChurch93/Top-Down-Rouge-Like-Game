// Every piece of art in the test scene is a stand-in, and says so here (kit/05-ARCHITECTURE.md,
// Placeholders). `info().standIns` of the frame interface lists these lines, and the diagnostic
// view `standins` paints every one of them in the flag colour.
//
// The loads below are numbers of the test scene, not of the game: the plan asks for "every effect"
// in the densest scene (game-plan/STORES.md, section 5) and lists none, so the scaffold sets a load
// for each kind of thing a run draws, as a share of the crowd's cap. They end with the test scene.

export const STAND_IN = true as const;
export const STAND_IN_FLAG_COLOUR = 0xff2bd6;

export interface StandIn {
  id: string;
  unit: 'test';
  state: 'stand-in';
  what: string;
}

const part = (id: string, what: string): StandIn => ({ id: `test.${id}`, unit: 'test', state: 'stand-in', what });

export const STAND_INS: readonly StandIn[] = [
  part('ground', 'the floor: a flat painted tile that scrolls under the rider'),
  part('knight', 'the knight on the horse: painted ovals and a lance'),
  part('enemy', 'the crowd: one painted body for each of the five regular classes, with its contact shadow'),
  part('enemy.flash', 'the hit flash of a body: its shape in white for a few frames'),
  part('shot', 'shots in flight: a bright capsule'),
  part('pickup', 'pickups on the ground: a small gem'),
  part('mark', 'marks on the ground: a ring that fills before an attack lands'),
  part('ring', 'a weapon effect that crosses the field: one ring that grows from the rider'),
  part('ember', 'embers: small lights, drawn additive'),
  part('number', 'damage numbers: digits made of painted bars, rising and fading'),
];

/** The loads of the test scene, each as a share of the crowd's cap. Stand-in values. */
export const STAND_IN_LOAD = {
  shotsPerEnemy: 1 / 5,
  pickupsPerEnemy: 1,
  embersPerEnemy: 1,
  numbersPerEnemy: 1 / 8,
  marksPerEnemy: 1 / 50,
  rings: 1,
  /** The share of each regular class in the crowd, in the order of the plan's table. */
  classShare: { Fodder: 0.4, Light: 0.25, Medium: 0.2, Heavy: 0.12, Elite: 0.03 },
  /** How long a body flashes when hit, and how long a number lives, in frames. */
  flashFrames: 4,
  numberFrames: 45,
} as const;
