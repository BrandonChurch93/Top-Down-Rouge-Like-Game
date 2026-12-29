import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const shotGap = ticksOf(settingNumber('marksman.burst.gap_s'));
const titan = 'enemy_la8_gold_seam_titan';

/** Both running cuts share the glove and lid sockets on the 320 x 248
 * sheet. Follow the driver's lean and the recoil, not the axle. */
export function chariotCues(item: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, bend: PictureBend | undefined, flinch: number): void {
  if (item.look !== 'enemy_la8_treasury_chariot' || item.flags & FLAG.leaving) return;
  function socket(u: number, v: number) {
    const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
    return {
      px: x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0),
      py: y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0),
    };
  }
  // The last flinch key is a spray under the lid, not the collectible
  // spill behind the wheels. Fade above the car before the next stride.
  if (flinch >= .5 && flinch < 1) {
    const { px, py } = socket(-w*114/320, -h*178/248);
    const t = 2*flinch-1;
    for (let i = -1; i <= 1; ++i) {
      sink.picture('field-loot/coin', px - w*t*(.12 + i*.09), py - h*t*(.22 - i*.08),
        h*.085, h*.068, i*.6 + t, 0xffffff, Math.min(1, (1-t)*3), .5, .5);
    }
  }
  // The lid reacts on the rails too. Only the glove announces an open gate.
  if (item.state !== 'gate' || item.stateSince === undefined || sink.now === undefined) return;
  const age = sink.now - item.stateSince;
  if (age < 0 || age >= ticksOf(.45)) return;
  const { px, py } = socket(w*17/320, -h*196/248);
  const a = item.angle, c = Math.cos(a), s = Math.sin(a);
  function plate(at: number, length: number, width: number, colour: number) {
    sink.add('box', px + h*at*c, py + h*at*s, h*length, h*width, a, colour, 1);
  }
  // Blackened bronze cuff, curled knuckles and one extended gilt finger.
  plate(.055, .14, .066, 0x140f10);
  plate(.15, .105, .034, 0x140f10);
  plate(.045, .101, .046, 0x85522b);
  plate(.027, .018, .056, 0xffd26b);
  plate(.101, .04, .048, 0xd18a37);
  plate(.147, .093, .015, 0xffdf88);
}

/** The charge is spent. Kick gold chips back from the capital, not the
 * smaller collision body, without extending the crimson contact band. */
export function titanImpact(item: WorldItem, sink: WorldSink): void {
  if (item.look !== titan || item.state !== 'wallStun' || !(item.flags & FLAG.open) ||
      (item.card !== 'B1' && item.card !== 'B4') || item.stateSince === undefined ||
      sink.now === undefined || item.until === undefined || sink.now >= item.until) return;
  const t = (sink.now - item.stateSince) / ticksOf(.24);
  if (t < 0 || t >= 1) return;
  const reach = settingNumber('enemy_boss_hurt_radius_L');
  const x = item.x + reach * Math.cos(item.angle), y = item.y + reach * Math.sin(item.angle);
  const still = item.flags & FLAG.reduceMotion || sink.flashing === 'off' || sink.flashing === 'reduced';
  const travel = still ? .35 : 1 - (1 - t) ** 2;
  for (let i = -3; i <= 3; i++) {
    const a = item.angle + Math.PI + i * .46;
    const d = travel * (i % 2 ? .62 : .4);
    const px = x + d * Math.cos(a), py = y + d * Math.sin(a);
    sink.add('diamond', px, py, .22, .095, a, 0x221824, 1 - t);
    sink.add('diamond', px, py, .17, .056, a, i % 2 ? 0xe3a344 : 0xffedc3, 1 - t);
  }
}
const arbiter = 'enemy_la8_arbiter_of_rays';
const hierarch = 'enemy_la8_hierarch_of_the_host';

/** The square can fall during Reave. Keep the last tell on the mace,
 * independent of the rings, until the locked cone fires. */
export function hostMace(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  if (item.look !== hierarch || item.state !== 'tell' || !key.endsWith('_tell') ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
      sink.now >= item.until || item.until <= item.stateSince) return;
  const t = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (t < .66) return;
  // Both cuts put the gilt flanges at (30,125), above the fully bent grip.
  const u = w * (30/184 - .5), v = h * (125/320 - 1);
  const cx = x + u*Math.cos(rot) - v*Math.sin(rot) + (bend?.dx ?? 0);
  const cy = y + u*Math.sin(rot) + v*Math.cos(rot) + (bend?.dy ?? 0);
  const still = item.flags & FLAG.reduceMotion || sink.flashing === 'off' || sink.flashing === 'reduced';
  const size = h * (still ? .13 : .21*ease((t-.66)/.14));
  for (const a of [rot, rot + Math.PI/2]) {
    sink.add('diamond', cx, cy, size, size*.29, a, 0x64340e, 1);
    sink.add('diamond', cx, cy, size*.9, size*.17, a, still ? 0xffda86 : 0xfff7cd, 1);
  }
}

/** Trace the three moving bands around the painted sun, inside the Dread
 * mounting ring. The kneeling cut lowers the spindle, not just the robe. */
export function hostRings(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  if (item.look !== hierarch) return;
  const dread = key.startsWith('field-la8-dread/'), kneel = key.endsWith('_open');
  const muster = dread && item.card === 'W4' && (item.state === 'tell' || item.state === 'strike') &&
    key.endsWith('_' + item.state) && item.stateSince !== undefined && item.until !== undefined &&
    sink.now !== undefined && sink.now >= item.stateSince && sink.now < item.until;
  if (!item.astrolabe && !muster) return;
  const u = w * ((dread ? kneel ? 132 : 136 : kneel ? 147 : 150)/184 - .5);
  const v = h * ((dread ? kneel ? 113 : 58 : kneel ? 107 : 49)/320 - 1);
  const k = bend && bend.to !== bend.from ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
  const cx = x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0);
  const cy = y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0);
  const still = item.flags & FLAG.reduceMotion;
  const subdued = still || sink.flashing === 'off' || sink.flashing === 'reduced';
  // The three inner bands can align during the order. Read the six bell
  // strokes on the painted fourth band alone. A broken square cancels a
  // tell, but not a marching row: keep its order lit until the strike ends.
  if (muster) {
    const p = (sink.now! - item.stateSince!) / (item.until! - item.stateSince!);
    const beats = item.state === 'strike' || still ? 6 : 1 + Math.floor(6*p);
    const tilt = rot - Math.sign(w)*62*Math.PI/180;
    for (let i = 0; i < beats; i++) {
      const a = Math.sign(w)*i*Math.PI/3;
      const dx = h*84/510*Math.cos(a), dy = h*65/510*Math.sin(a);
      const px = cx + dx*Math.cos(tilt) - dy*Math.sin(tilt);
      const py = cy + dx*Math.sin(tilt) + dy*Math.cos(tilt);
      sink.add('diamond', px, py, .074*h, .057*h, tilt+a, 0x180f0c, 1);
      sink.add('diamond', px, py, .054*h, .037*h, tilt+a, subdued ? 0xe8b665 : 0xffefab, 1);
    }
  }
  if (!item.astrolabe) return;
  const { phase, t } = item.astrolabe;
  const swing = phase === 'align' ? 1-ease(t) : 1;
  const loose = phase === 'loose' && !still ? 2*Math.PI*ease(t) : 0;
  const r = h * (dread ? .084 : .106) * (kneel ? .83 : 1);
  for (let i = 0; i < 3; i++) {
    const angle = rot + Math.sign(w) * (i*Math.PI/3*swing + (i+1)*loose);
    const lit = phase !== 'call' || i === Math.min(2, Math.floor(t*3));
    sink.add('annulus', cx, cy, r, .4*r, angle, 0x180f0c, 1, .57);
    sink.add('annulus', cx, cy, .96*r, .35*r, angle,
      !lit ? 0xab6727 : subdued ? 0xe8b665 : 0xffe397, 1, .76);
  }
}

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function bossBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, card, state, stateSince, until } = item;
  if (item.form !== 'boss' || item.deadAt !== undefined || !card ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable) ||
      stateSince === undefined || until === undefined || sink.now === undefined) return;
  const age = sink.now-stateSince, span = until-stateSince;
  if (age < 0 || age >= span) return;
  const tell = state === 'tell';
  // Call has no strike tick. Only its own release cut can point to a guard;
  // never replay an attack from the strike carry of an ordinary recovery.
  const call = card === 'W1' && state === 'recovery' && age < 6;
  if (!tell && state !== 'strike' && !call) return;
  if (key !== 'field-la8/'+look+(tell ? '_tell' : '_strike') &&
      key !== 'field-la8-dread/'+look+(tell ? '_tell' : '_strike')) return;

  const t = age/span, set = ease(t/.7), face = Math.sign(w);
  // Rows measured upward from the boots on the approved cuts. Keep the
  // grip and weapon head together above the hinge, also in the hit pass.
  function grip(row: number, across: number, down: number, start = .1): PictureBend {
    return { from: -start*h, to: -row*h, dx: across*face*h, dy: down*h };
  }
  if (look === titan) {
    const hands = tell ? .43 : .32;
    switch (card) {
      case 'B1':
      case 'B4': {
        // The second lane has a fresh tell, not a recovery or a continuation
        // of the first run. Brace the capital; movement belongs to the lane.
        const brace = ease((t-.32)/.46);
        return tell ? grip(hands, .145*brace, .085*set)
          : grip(hands, .08-.035*t, -.075+.04*ease((t-.74)/.26));
      }
      case 'B2':
        return tell ? grip(hands, -.04*set, .045*ease(t/.2)-.23*ease((t-.18)/.56))
          : grip(hands, .04, .14-.055*ease(t));
      case 'B3':
        // Take the weight off the forward boot, then compress at the knee.
        return tell ? grip(.24, -.055*set, -.095*set, .025)
          : grip(.24, 0, .084*(1-ease(t/.45)), .025);
    }
  }
  if (look === arbiter && (item.arbiterAngles ?? 0) >= 0) {
    // The halo lies entirely above this row. Its compass overlay follows
    // the same full displacement, never the mirror of the world bearing.
    const gripRow = tell ? .51 : .46;
    const aim = .055*Math.sin(item.angle);
    switch (card) {
      case 'M1':
      case 'M2':
      case 'M4': {
        const wall = card === 'M4';
        if (tell) return grip(gripRow, .085*set, (wall ? -.165 : aim-.04)*set);
        // Burst keeps one strike phase from the first launch to the last
        // bolt's expiry. Cancelled lines shorten that same interval.
        const elapsed = card === 'M2' ? age % shotGap : age;
        const kick = 1-ease(elapsed/(shotGap*(wall ? .82 : .52)));
        const recoil = wall ? .185 : card === 'M1' ? .135 : .095;
        return grip(gripRow, -recoil*kick-gripRow*Math.sin(rot)*face, aim-.045*kick);
      }
      case 'M3':
        return tell ? grip(gripRow, 0, .105*set) : grip(gripRow, -.095*(1-t), -.08*Math.sin(Math.PI*t));
    }
  }
  if (look === hierarch) {
    switch (card) {
      case 'W1':
        return tell ? grip(.5, .052*set, -.07*set) : grip(.43, .075, 0);
      case 'W2':
        return tell ? grip(.82, 0, -.13*set, .38) : grip(.82, 0, -.13*(1-ease(t)), .38);
      case 'W3':
        // The painted mace crosses from the far left to the right hand
        // edge. Load away from that edge, then follow through low.
        return tell ? grip(.47, -.09*set, .075*ease((t-.26)/.45))
          : grip(.415, .095*(1-ease(t)), .098*ease(t/.65));
      case 'W4':
        return tell ? grip(.8, .115*ease((t-.4)/.4), -.12*ease(t/.35)+.175*ease((t-.4)/.4), .23)
          : grip(.8, .06*(1-ease(t)), .055*(1-ease(t)), .23);
    }
  }
  return;
}
