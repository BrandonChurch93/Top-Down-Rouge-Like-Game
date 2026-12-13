// A body with a card of its own in the plan's behaviours ("#### <attack>, <land> <its shown name>") plays that
// card, and the game sends each beat of an attack under the attack of the card the body plays (the part of the
// heading before its comma). So a line of the data that starts a cue at a beat of an attack of such a body names
// its own card's attack: under another card's attack the cue is asked by no beat the body sends (the keeper's row
// O3527, Dec 12, 2026: the strike of the Ring-Weaver's raise asked no cue). The same holds for the elite card
// that stands on the body's own card. No name of a card, a body, an attack or a cue is typed here: the cards are
// read from the behaviours' attacks, the bodies from the Bestiary, the lines from the made sound data.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, eliteMoveSoundLines, soundCues, soundTriggerLines, views } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data.
const READS_MADE_DATA_MS = 60_000;

interface Entry { id: string; name: string; land: string }
interface Own { card: string; attack: string; body: string }

/** The cards of the behaviours' attacks that name one body of the Bestiary after the comma: "<land> <shown name>". */
function ownCards(): Own[] {
  const entries = Object.values(views.bestiaryWords.entries as unknown as Record<string, Entry>);
  const found: Own[] = [];
  for (const card of views.behaviourAttacks.order as readonly string[]) {
    const comma = card.indexOf(',');
    if (comma < 0) continue;
    const after = card.slice(comma + 1).trim();
    const bodies = entries.filter((e) => `${e.land} ${e.name}` === after);
    if (bodies.length === 1) found.push({ card, attack: card.slice(0, comma).trim(), body: bodies[0]!.id });
  }
  return found;
}

/** The attacks a body is keyed by in the lines of a beat of an attack ("<body><join><attack><join><beat>"), with the cue of each. */
function attacksOf(body: string, linesOf: (cue: string) => { key: string }[]): string[] {
  const said: string[] = [];
  for (const cue of Object.keys(soundCues)) {
    for (const l of linesOf(cue)) {
      const parts = l.key.split(SOUND_KEY_JOIN);
      if (parts.length === 3 && parts[0] === body) said.push(`${cue}: ${parts[1]}`);
    }
  }
  return said;
}

describe('the beat of an attack of a body with a card of its own (O3527)', () => {
  it('finds bodies with a card of their own, more than one of them keyed to a beat of an attack', () => {
    const own = ownCards();
    expect(own.length).toBeGreaterThan(1);
    expect(new Set(own.map((o) => o.body)).size).toBe(own.length);
    expect(own.filter((o) => attacksOf(o.body, soundTriggerLines).length > 0).length).toBeGreaterThan(1);
  }, READS_MADE_DATA_MS);

  it('keys every beat of an attack of such a body by the attack of its own card', () => {
    for (const o of ownCards()) {
      const said = attacksOf(o.body, soundTriggerLines);
      expect(said.filter((s) => !s.endsWith(`: ${o.attack}`)), `${o.body} plays ${o.card}`).toEqual([]);
    }
  }, READS_MADE_DATA_MS);

  it('keys every beat of the elite card that stands on such a card by that elite card\'s attack', () => {
    const view = views.eliteMoveSounds;
    const cards = view.cards as unknown as Record<string, { attack: string; regular: string }>;
    let stood = 0;
    for (const o of ownCards()) {
      const elite = (view.order as readonly string[]).filter((c) => cards[c]!.regular === o.card);
      if (elite.length === 0) continue;
      expect(elite.length, o.card).toBe(1);
      stood++;
      const said = attacksOf(o.body, eliteMoveSoundLines);
      expect(said.length, o.card).toBeGreaterThan(0);
      expect(said.filter((s) => !s.endsWith(`: ${cards[elite[0]!]!.attack}`)), `${o.body} plays ${elite[0]}`).toEqual([]);
    }
    expect(stood).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});
