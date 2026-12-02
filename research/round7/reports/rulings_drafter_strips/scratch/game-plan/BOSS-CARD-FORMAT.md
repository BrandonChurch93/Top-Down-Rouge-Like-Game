# Boss and giant body cards: the format (lead ruling LR30)

One file per land in `game-plan/boss-cards/`, named `LA1-borderland-keep.md`, `LA2-blackwood-weald.md`, `LA3-blighted-mire.md`, `LA4-scorched-wastes.md`, `LA5-frostpeak-pass.md`, `LA6-ashen-citadel.md`, `LA7-gloaming-glade.md`, `LA8-dawnreach-terrace.md`.

Why: Brandon, Nov 28, 2026, about 5:20 PM MT: "we have yet to find what all the enemy attacks are going to look like" [yet to find = yet to define] and "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing". And about 5:42 PM MT: "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."

The role kits in `game-plan/ENEMIES-bosses.md` section 2 stay the shared language and own the numbers (tell seconds, sizes in L, damage class, setting names). A body card says how this one body does each attack. It restates a number only when it overrides the kit, and then it names the setting and the new value. Giants take their numbers from the giant rows of `game-plan/ENEMIES-behaviours.md` and section 3 of the bosses file; never rescale.

## Each file

1. Title, one line on the land, its arena wall, its helpers (from section 4 of the bosses file).
2. Six boss cards in role order, then three giant cards.
3. A short table at the end: every picture this land still needs (name, what, drawn code or to be drawn).
4. Decision records only where the card makes a choice the role kit did not: what Vampire Survivors does, what Survivor.io does, what Dusk Knight does, why it is better for the player, source link you opened (or UNKNOWN).

## How animation is written (lead ruling LR39)

A card lists key poses, not a fixed frame count. A key pose is one painted picture of the body (or of a layer of it) that the build holds, eases into and out of, and keeps alive with small motion.

- Tell (wind-up): at least one key pose for every 0.35 s of the kit's tell, never fewer than 3. The last one is the pose held as the mark completes.
- Strike: one impact pose for every damage beat, and it lands when that beat's damage starts. A strike that travels adds one travel pose.
- Recovery: 3 or more. When the recovery is an opening, the opening pose is held and breathing.
- Between key poses the build moves the parts painted apart (weapon, arms, cloak, head, wings, rider) with easing, and every hold has small motion (breath, cloth, glow). No picture stands frozen longer than 0.25 s.
- Bosses and giants are painted in one facing and mirrored. Say which way the painted facing looks.
- Write each pose as a few plain words a painter can draw: what the body, the weapon and the eyes are doing.

## A boss card

```
### <Name> (<Role>)

- Picture: <drawn code, MEASURED notes> or to be drawn. Size on screen against the knight.
- Body and gait: what it is, how it travels (walk, glide, hop, fly), which way the painted facing looks.
- Painted apart: the parts on their own layer (weapon, rider, banner, wings, heads) and what each does at rest.
- Entry (key poses): ...
- Rest (key poses and the small motion): ...
- Opening pose (held, and what breathes): ...
- Flinch (key poses): ...
- Death (key poses): ... (house rule: by element, a short fading spray, no pools, no dismemberment)

| Attack | Kit card | Tell poses (count: each pose) | Strike poses (one per damage beat) | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| name on this body | B1 | 4: pose; pose; pose; pose | 1: ... | 3: ... | which FX6 mark, where | none, or `setting` = value |
| ... one row per attack of the kit, including the fourth card of the stronger form |

- Signature: <name>.
  - Written as four flat bullets directly under the card, not indented in the file: Sees (the tell: mark, pose, sound, seconds); Happens (sizes in L, damage class, how long); Can do (the play that earns an opening, and what the opening is in seconds); Never (the unfair thing it never does, for example damage with no mark).
- Stronger form, levels <which>: the look change (to be drawn or drawn code) and the changed or added attack in full, with its poses.
- Loop on this body: only if it differs from the role's loop.
- Sounds needed: short list of cue names.
```

Write the bullets flat (no indented bullets anywhere in the file; the sketch above only shows the order).

## A giant card

```
### Giant <Name> (giant of <behaviour>)

- Picture, size, body and gait, painted apart.
- Entry, rest, opening pose, flinch, death (key poses).
- Attacks inherited: the behaviour's attack card IDs with the giant row's numbers, each with this body's tell, strike and recovery poses.
- Giant-only move: full card (when, tell seconds, mark, sizes in L, damage class, poses, what the rider does).
- Sounds needed.
```

## The test every signature must pass

- It changes how the rider fights this boss, not only what the boss looks like.
- It is a cause and an effect the rider can read: something shown, a play the rider can make, an opening earned by making it.
- Every harmful area has a mark for its full warning time; nothing harmful appears on the rider with no warning.
- It suits this body and this land, and no other boss in the game has the same one.
- It can be drawn: say the key poses.

The auditor's proposals for the five weakest signatures are in `research/round5/DECISIONS-bosses-rosters.md` (the table headed Weakest five: Drowned Bell-Captain, Sand-Khan of the Jackals, Bloodfen Mosquito Queen, Jackal Sun-Archer, Basalt Behemoth). Start from them for those five. Hold every other boss to the same test and rewrite a signature that fails it.

## Rules that bind every card

- `LEAD-RULINGS.md`: LR1 (helpers pay nothing), LR2 (no The on boss names), LR3, LR4, LR29 (arena and reachable gaps), LR31 (order per land is the bosses file's), LR32 (Runner escape), LR33, LR34, LR39 (key poses), LR44 (the opening bonus is a named setting in `BALANCE.md`; a card never states its own).
- Classes and words: Slow, Walk, Run, Sprint; Graze, Hit, Heavy, Crushing; L is the mounted knight's length; marks are FX6 (Bolt line, Charge lane, Cone, Landing ring, striped patch, Arena ring).
- Tells never shorten on later lands. No instant kills. Bosses resist Freeze.
- Style: plain words, flat bullets and tables, no em or en dashes, no exclamation marks, no italics, no emojis. Quotation marks only for Brandon's exact words with the date. Labels MEASURED (seen on a picture or counted), STATED (a source says), UNKNOWN, PROPOSAL.
- Look at the drawn picture before describing a drawn body: Round 3 pictures are in `references/drafts/round-3/` (names like `Rouge lite Game - Round 3 EN23 - 1672x941.jpg`); the lands LA7 and LA8 are `references/drafts/round-4/Rouge lite Game - Round 4 LA7 - 1672x1033.jpg` and `references/drafts/round-4/Rouge lite Game - Round 4 LA8 - 1672x1033.jpg`.
