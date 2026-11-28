# Top-Down Roguelike: round 2 summary and decisions

Prepared Nov 27, 2026, Mountain Time, by Project Planner. Everything below is a proposal unless it quotes Brandon. Labels: MEASURED (counted or worked out here), STATED (a named source or Brandon says it), UNKNOWN (not established).

The five documents this summarises, all in the repo under `research/round2/`:

- Weapons, relics and mutations, version 2
- Sound asset list and credit gate
- Balance and testing plan
- Visual and interface bar
- Unlocks and replay

Two source checks were run on them (93 links opened in one, 81 in the other; corrections applied). MEASURED: the checks are in the same folder as CHECK_A and CHECK_B.

## What your last two messages settled

STATED by Brandon, Nov 27, 2026:

- The game is free: "let's just keep it free."
- iPad: "It should be addressed as a custom experience from the start."
- Mounts: "six different animals" unlocked by beating the lords, "all have the same stats purely cosmetic."
- Mutations follow the weapons carried, change how the mount looks, add an effect, and stack.
- Deaths are shown by element.
- Unlocks are bought with earned game currency, "not actual US dollars": weapons, and "like 20 different cosmetics for the player".
- ElevenLabs: "we need to have everything documented upfront". No number is set, so nothing is spent.
- The bar: "super tasteful and Modern and feel like a AAA video game", "think like Diablo immortal", with "multiple review steps" where you play in the browser.

## Slots

STATED: Vampire Survivors and Survivor.io both carry 6 weapons and 6 passives, 12 in all ([Vampire Survivors wiki](https://vampire.survivors.wiki/w/Level_up), [One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). Deep Rock Galactic: Survivor carries 4 weapons ([TechRaptor](https://techraptor.net/gaming/guides/deep-rock-galactic-survivor-guide)).

MEASURED arithmetic, at 5 levels per item, against my proposed 17 to 24 picks in a winning run:

| Option | Picks to max everything | Share reached after 24 picks |
|---|---|---|
| 6 weapons + 6 relics | 59 | 42 percent |
| 6 weapons + 4 relics | 49 | 50 percent |
| 4 weapons + 4 relics | 39 | 63 percent |

PROPOSAL: 6 weapons and 4 relics, with both counts built as settings so 6 and 6 can be tried at your first play review. Reason: our runs are 8 to 10 minutes against 20 to 30 in those games, so 12 slots would rarely fill, while six weapon slots keep room for fusions and for three mutation lines.

## Weapons

- PROPOSAL: the five starting weapons are the Greatsword (Steel), Knight's Lance (Holy), Spiked Flail (Blight), Longbow (Frost) and Fireball (Fire). Each starts a different mutation on the mount, so the first minute already shows your idea. Chain Lightning (Storm) is the alternative spell.
- The 18 weapons keep six elements of three and 18 different jobs. Trail of Embers is gone because the fire trail now belongs to the mount. The flail takes the orbit job. MEASURED: 18 weapon-to-relic links, one per weapon; six fusions use 12 weapons, each once.
- All names are working names. None is a pick.

## Mutations and mounts

- PROPOSAL, the rule: one weapon of an element gives step 1 of that element's mutation, two give step 2, three give step 3. A fused weapon counts for both parents, so fusing never lowers a step. At most three lines show at once.
- PROPOSAL: each element owns one place on the mount so they stack without covering each other: Steel the armour parts, Fire the trail behind, Frost the hoofprints, Storm sparks at the legs, Holy a ring on the ground, Blight the body tint. Mutations never sit on the knight, so any armour look still reads.
- Your fire stream is Fire step 1. Each step adds a small helper effect, never stronger than a weapon. The target that a step-3 effect deals under half of a level-1 weapon's damage is UNKNOWN until tested.
- MEASURED: drawing every step on every animal is 108 mount looks. Drawing effects once and fitting them to each animal is 30 drawn items plus 24 fittings. I propose the second.
- Mount shortlist, for you to pick six: destrier, dire wolf, war bear, great stag, giant boar, wingless drake, sabre cat, aurochs, war ram, gryphon, skeletal horse. The six I would take for the clearest outlines from above are the first six.

## Unlocks and staying power

- PROPOSAL: Greatsword and Fireball are free. Lance, Flail and Longbow are the first cheap purchases (200 gold each, all owned by about run 7). The other 13 weapons are each revealed by clearing a set level, lent free for that run, then bought. The alternative is all five starters free.
- PROPOSAL: about 20 looks as 10 armour shapes (the default, one per landscape, three earned only by deeds) plus 10 dyes that work on every shape. The alternative is 5 shapes with 4 colour themes each, about half the painting. The shapes themselves are yours to pick from a reference round.
- PROPOSAL: no interface skins. STATED: Hades players wrote that they unlocked a theme and did not notice the change ([r/HadesTheGame](https://www.reddit.com/r/HadesTheGame/comments/iwh2oc/new_house_contractor_themes_what_do_they_do/)). One interface has to meet your bar on four layouts; each skin repeats that work. Stand-ins: card frames, a heraldry banner on the results screen and the lance pennant, titles.
- Not offered, with reasons: sold kill effects (they would erase the death-by-element read), pets (one more moving thing in a crowd), cosmetic hoof trails (they would be mistaken for mutations).
- MEASURED arithmetic on assumed prices and pay, not on play: everything costs 17,480 gold; clearing all 60 levels once pays 7,095 over about 10.6 hours; weapons arrive from run 3 to run 56; owning everything takes about 30 hours. Real times are UNKNOWN until played.
- After level 60, PROPOSAL for the first build: Oaths (a harder rule set per landscape), weapon mastery marks, a collection book, and a daily ride seeded from the date, which needs no server. Later or cut: endless ride, weekly twist, side campaigns; leaderboards need a server and are cut unless you ask.

## Sound

- MEASURED: of the 193 planned cues, 144 come from free libraries or are assembled from them, and 49 are candidates for ElevenLabs. Every one of the 49 has its place in the game, its length, its exact prompt and its acceptance checks written down.
- STATED: ElevenLabs lists 200 credits per generation at automatic length, or 40 credits per second when the length is set ([ElevenLabs pricing](https://elevenlabs.io/pricing)). The rate on your account is UNKNOWN until one call is measured.
- MEASURED arithmetic on those published rates, including a one-fifth retake reserve:

| Tier | Sounds | At 40 credits per second | At 200 per generation |
|---|---|---|---|
| Musts only | 11 | 840 | 2,640 |
| Musts and shoulds | 36 | 2,055 | 8,640 |
| Everything | 49 | 3,216 | 11,760 |

- PROPOSAL: a cap of 12,000 credits covering everything at the dearer published rate. If the first call bills at the set-length rate, the whole list costs about 3,216 and the rest stays unspent. The first call is a real asset, not a test; every call goes in a ledger; one take of everything before any retake; you judge by ear from a grouped listening pack, because the AI cannot hear.
- The number is yours. Until you state one, zero calls.

## The bar and how it is tested

Visual and interface:

- STATED: Blizzard's Diablo IV team polished a small set of visual features deeply rather than chasing every effect, and IGN praised Diablo Immortal's overhead art direction while faulting its close-up models, crashes on an iPad and crowded-event frame rates ([Wowhead on Blizzard's graphics blog](https://www.wowhead.com/diablo-4/news/peeling-back-the-varnish-the-graphics-of-diablo-4-blog-released-333334), [IGN](https://www.ign.com/articles/diablo-immortal-review)).
- STATED: iPad players of Diablo Immortal complain that the squarer screen crops the sides and that buttons sit too high ([r/DiabloImmortal on the iPad interface](https://www.reddit.com/r/DiabloImmortal/comments/10rdf7w/ipad_ui_rework_needed/), [r/DiabloImmortal on iPad problems](https://www.reddit.com/r/DiabloImmortal/comments/zoknpi/ipad_problems/)). PROPOSAL: on iPad show the same battlefield width as a phone held sideways and more above and below.
- MEASURED in the repo's motion test: 300 enemies in 14 draw calls on a cloud machine. UNKNOWN: frame rate, heat and memory on a real iPhone, iPad or Android phone, and whether the wrapped app uses the newer graphics path.
- Gap against the bar today (MEASURED from the repo): no attack wind-ups, one generic death, left and right flips only, visible ground tiling seams, no mutations, no danger marks, no interface.
- PROPOSAL: a written finish bar in seven areas, each with checks a reviewer can judge from a screenshot or clip, and five reference rounds before the build: interface kit, card screen, effects per element with the danger look, six mounts with sample mutations, armour shapes.

Balance and fun:

- STATED: Slay the Spire's developers logged how often each card was picked when offered and paired those records with player feedback ([Game Developer](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)). UNKNOWN: whether any of the nine games studied used automated riders or batch runs; the developer accounts opened do not show it, so that part is our proposal, not their practice.
- PROPOSAL: the build chat tests with five automated riders (stands still, circles, flees, greedy for pickups, strong kiter) crossed with five ways of choosing cards, on the same rules the browser game uses, in seeded runs that can be replayed. Each level reports clear rate per rider, when deaths happen, picks reached, time to first evolution and fusion, damage share and pick rate per weapon, enemies alive, frame time, and gold earned.
- PROPOSAL, starting targets to tune, not facts: the standing rider never clears; a weak rider clears level 1 in 20 to 40 percent of runs; a middle rider 55 to 75 percent; a strong rider 80 to 95 percent, falling to 60 to 80 percent on a lord.
- A rider that is a program cannot say whether the game is fun. That is what your play reviews are for.

## Proposed play reviews in the browser

PROPOSAL, four stops, each a playable link with a seven-question sheet. You name the stops; these are candidates.

| Stop | What you play | What is already tested before it reaches you |
|---|---|---|
| First slice | One level, the five starting weapons, one mount, first mutations | Every starter can survive with sensible play; mutations show and behave |
| First full landscape | Menus, ten levels by shortcut, the first lord | Unlocks, retries, recipe timing, win and loss screens |
| All landscapes | A mid level, a late lord, an early level with a different build | Full campaign sweep, all lords and recipes, stress replays |
| Final play and film plan | A level and lord, then the proposed film moments | Replay checks on the film candidate, device findings |

The film plan stop you asked for earlier sits in the last one.

## Decisions I need from you

1. Slots: 6 weapons and 4 relics to start, adjustable at your first play review (my proposal), or 6 and 6, or 4 and 4.
2. The starting spell: Fireball (my proposal) or Chain Lightning, and whether the five starters each begin a different element.
3. Starters: two free and three bought early (my proposal), or all five free.
4. The six animals, and whether the horse is the free first mount with five more from lords, or all six come from lords.
5. Looks: 10 armour shapes plus 10 dyes (my proposal), or 5 shapes with 4 themes each. And interface skins left out.
6. The play reviews: the four above, or your own list.
7. ElevenLabs: a credit number and which tier it covers.

Still needed before the kit is written, whenever you are ready: the name, the quality clock (12, 24 or 36 hours), and the final resolution of the showcase film.
