// The Ironclad Captain, the first named elite of LA1 (game-plan/ENEMIES-elites.md l.32 to l.59; the approved
// picture is EN3-1): his clips, timed by the plan's clip table of an elite and by his two cards as the rules
// play them (src/sim/enemies/elites/cards.ts), so the picture and the rules cannot part.
import { catalogue } from '../../../data/index';
import { buildData } from '../../../sim/contract/data';
import { stepHz as rulesHz, ticksOf } from '../../../sim/contract/ticks';
import { bodyDef } from '../../../sim/enemies/bodies';
import { cardsOfElite } from '../../../sim/enemies/elites/index';
import type { Card } from '../../../sim/enemies/elites/index';
import { tellKeys } from '../clip';
import { bodyOfPlan, codeMotionOfRegular, stepHz } from '../plan';
import { even } from './big';
import { need } from './cards';
import type { EliteAttack, EliteBody, EliteClips } from './elite';
import type { PartName } from './plan';
import { bigLineColour, bigLineNumber, eliteClipTable, eliteShadowShare, partKeys } from './plan';

/** The part of assets-src/ that holds his keys. Its id, pack and form are the part's own (keys.json). */
export const CAPTAIN_PART: PartName = 'body-la1-ironclad-captain';

/**
 * The clips' name in the part for a card of the rules (src/sim/enemies/elites/cards.ts): his card that links
 * the regulars round him is the Shield-Wall Rally, his cone the Heavy Cleave.
 */
function prefixOf(card: Card): string | undefined {
  return card.rally !== null ? 'rally' : card.form === 'cone' ? 'cleave' : undefined;
}

/** The name the catalogue shows for a body: the rules list an elite's cards by it. */
function shownName(id: string): string {
  for (const group of Object.values(catalogue)) {
    const name = group.items[id]?.['Shown name']?.raw;
    if (name) return name;
  }
  throw new Error(`The catalogue holds no body ${id}`);
}

/** A named elite's body of a part: the clips of its keys on the plan's times and its cards'. */
export function captainBody(part: PartName = CAPTAIN_PART): EliteBody {
  const keys = partKeys(part), id = keys.look;
  const n = (clip: string) => need(keys.clips, clip, part);
  const table = eliteClipTable(), m = codeMotionOfRegular(), hz = stepHz();
  const def = bodyDef(buildData(), id, 'namedElite');
  // his cards as the rules play them, in the rules' order, their times in ticks
  const cards = cardsOfElite(ticksOf, rulesHz(), shownName(id));
  if (cards.length === 0) throw new Error(`The rules hold no card of ${id}`);
  const attacks = cards.map((card): EliteAttack => {
    const prefix = prefixOf(card), act = card.acts[0];
    if (!prefix || !act || card.acts.length !== 1) throw new Error(`The part ${part} holds no keys for the card ${card.heading}`);
    return {
      names: [card.name, card.heading],
      prefix,
      // the rules hold the tell in ticks: its seconds are those ticks at the step rate
      tell: tellKeys(act.tell / hz, act.tell, n(`${prefix}-tell`), m),
      strike: even(n(`${prefix}-strike`), act.strike),
      recovery: even(n(`${prefix}-recovery`), card.recovery),
    };
  });
  const clips: EliteClips = {
    // a pose a second by his gait; not rounded to whole ticks, so the rate is the plan's at any step rate
    move: even(n('move'), (n('move') * hz) / table.movePoseRate[bodyOfPlan(id).gait], true),
    idle: even(n('idle'), (n('idle') * hz) / table.idlePoseRate, true),
    arrival: even(n('arrival'), ticksOf(table.arrivalS)),
    hit: even(n('hit'), ticksOf(table.hitS)),
    death: even(n('death'), ticksOf(table.deathS)),
    attacks,
    motion: m,
  };
  // his painted rim, as the part's derive.py lays it: the rim's two lines in device px of the upright phone,
  // at that phone's px a L (LR175; BALANCE-feel.md, the dark edge's line)
  const rimL = (bigLineNumber('elite_rim_gold_px') + bigLineNumber('elite_rim_dark_px')) / bigLineNumber('phone_px_per_L');
  return { id, part, clips, radiusL: def.radius, shadowShare: eliteShadowShare(), rimDarkRgb: bigLineColour('elite_rim_dark_rgb'), rimL };
}
