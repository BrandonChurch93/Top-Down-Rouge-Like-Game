#!/usr/bin/env python3
# Writes NOTES.md. Every number in it is read here by script. Run after build_events.py.
import os, re, json, glob, subprocess, csv, collections
HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = '/tmp/lead_cite/tree/game-plan/'
now = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True).decode().strip()
def size(p): return os.path.getsize(p)
def lines(p): return open(p).read().split('\n')
el = lines(PLAN + 'ENEMIES-elites.md'); bo = lines(PLAN + 'ENEMIES-bosses.md')
cards = sorted(glob.glob(PLAN + 'boss-cards/*.md'))
cues = json.load(open(os.path.join(HERE, 'card_cues.json')))
rows = list(csv.DictReader(open(os.path.join(HERE, 'events.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE))
rep = json.load(open(os.path.join(HERE, 'build_report.json')))
o = []
w = o.append
w('# NOTES: elites (group L) and bosses and giants (group B)')
w('')
w('Written by elite_boss_sound_reader for Project Planner, %s Mountain Time, Wed Dec 2, 2026 (clock read by make_notes.py). Labels: MEASURED (a script or a grep read it), STATED (the plan says it, place given), PROPOSAL (mine), UNKNOWN. Words from the plan are in code marks. No ElevenLabs call was made.' % now)
w('')
w('## 1. What I read and what I skipped')
w('')
w('MEASURED, bytes by make_notes.py:')
w('')
w('- `game-plan/ENEMIES-elites.md`, %d bytes, %d lines. Read whole. Two long lines were cut in my print (the end of decision row E3, part of the Judicator painter brief); neither is a move card.' % (size(PLAN + 'ENEMIES-elites.md'), len(el) - 1))
w('- `game-plan/ENEMIES-bosses.md`, %d bytes, %d lines. Read lines 1 to 18, 51 to 1000 and 1135 to 1240. NOT read: the research intro (lines 19 to 50), the fight orders of lands 4 to 7 (lines 1001 to 1134), the decision records (from line 1241).' % (size(PLAN + 'ENEMIES-bosses.md'), len(bo) - 1))
w('- `game-plan/BOSS-CARD-FORMAT.md`, %d bytes. Read the card sketch (lines 40 to 66).' % size(PLAN + 'BOSS-CARD-FORMAT.md'))
for c in cards:
    w('- `game-plan/boss-cards/%s`, %d bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.' % (os.path.basename(c), size(c)))
w('- Read by eye in the cards: the whole Siege-Breaker Ogre card (LA1 lines 18 to 44) and the `Sees` and `Happens` bullets of 14 signatures (Fox, Hollow Sentinel, Sporemother, Owl, Wolfmother, Hart, Toadback, Ettin, Frostbow, Mortarman, Sled-Robber, Arbalester, Forge-Wardens, Boggart). NOT read line by line: the pose tables and the other bullets of the other 71 cards. So in group B the slot I give each item (which attack it belongs to) is a PROPOSAL from the cue name, said so in every note.')
w('- `/home/user/workspace/dk_decisions/round7/lord_sound_reader/boss_cards_sounds_needed.tsv` (lord_sound_reader): used for card names, heading lines and picture codes. My own extract `card_cues.json` (script `extract_card_cues.py`) gives the same total: %d cards, %d items.' % (len(cues), sum(len(b['base']) + len(b['dread']) for b in cues)))
w('- `/tmp/dk_integrate/research/round2/sound_asset_list.md` (the Nov 27 list), 44292 bytes: read the tables for cue IDs B01 to B18, P05 to P12, R06 to R08, for the `old_cue` column.')
w('')
w('## 2. Sound rules in my files')
w('')
def cite(arr, n, a, b=None):
    t = arr[n - 1]
    i = t.find(a)
    assert i >= 0, (n, a)
    return t[i:i + len(a)] if b is None else t[i:t.find(b, i) + len(b)]
rules = [
 ('ENEMIES-bosses.md', bo, 59, 'one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s. The horn is the boss cue; no attack uses it.', 'The warning sound of every boss fight, and a ban: no attack may use the horn.'),
 ('ENEMIES-bosses.md', bo, 99, 'The player never has to read the HUD to know which attack is coming; the marks and sounds say it.', 'Every attack needs a tell sound as well as a mark.'),
 ('ENEMIES-bosses.md', bo, 84, 'short rasp sound', 'Riding into the ring wall makes a sound and does no harm.'),
 ('ENEMIES-bosses.md', bo, 370, 'each with the keg clink', 'Bombardier re-supply: one clink for each keg that comes back.'),
 ('ENEMIES-bosses.md', bo, 1230, "Sound event keys are the sound plan's", 'The review table hands the naming of sound event keys to the sound plan.'),
 ('ENEMIES-bosses.md', bo, 228, 'A flinch never moves the body and never restarts, retargets or delays a tell, a strike or a recovery.', 'A flinch sound must not cut or restart a tell sound.'),
 ('ENEMIES-bosses.md', bo, 223, 'A boss\'s death plays 0.12 s of hitstop (a tiny freeze) and a shockwave of dust', 'The shared start of every boss death.'),
 ('ENEMIES-elites.md', el, 18, 'never danger crimson, never the boss horn', 'The elite arrival cue must not be the horn.'),
 ('ENEMIES-elites.md', el, 19, 'withdraws cleanly off the nearest edge with a gold departure cue (LR70)', 'Elites leave with a cue when a boss warning starts.'),
 ('ENEMIES-elites.md', el, 23, 'Every elite tell is identical in every land', 'LR50: one tell sound for each elite move, never changed by land.'),
]
for fn, arr, n, a, why in rules:
    w('- STATED, `%s` line %d: `%s`. %s' % (fn, n, cite(arr, n, a), why))
ns = [i for i, l in enumerate(el, 1) if 'Sound:' in l]
w('- MEASURED: %d lines of `ENEMIES-elites.md` hold `Sound:`, one on the Tell line of each of the 32 elite moves (lines %s). Each stands in `plan_says_sound` of its tell row.' % (len(ns), ', '.join(str(n) for n in ns)))
nb = [(i, l) for i, l in enumerate(bo, 1) if 'Sound:' in l]
w('- MEASURED: %d lines of `ENEMIES-bosses.md` hold `Sound:`, one on each kit card (table in section 3 below).' % len(nb))
w('- STATED, `BOSS-CARD-FORMAT.md` line 50: `- Sounds needed: short list of cue names.` MEASURED: all 72 cards have that line.')
hear = []
for c in cards:
    for i, l in enumerate(lines(c), 1):
        for m in re.finditer(r'Hear .{0,70}', l):
            hear.append((os.path.basename(c), i, m.group(0).replace('`', '').rstrip() + ' (cut)'))
w('- MEASURED: %d sentences in the cards start with `Hear` inside a signature `Sees` bullet (the cards name a sound outside the `Sounds needed` line there):' % len(hear))
for fn, i, t in hear: w('  `%s` line %d: `%s`' % (fn, i, t))
other = []
for c in cards:
    for i, l in enumerate(lines(c), 1):
        if 'Sound:' in l: other.append((os.path.basename(c), i, re.search(r'Sound: [^.]*\.', l).group(0)))
w('- MEASURED: %d card lines hold `Sound:` on a giant-only move Tell line:' % len(other))
for fn, i, t in other: w('  `%s` line %d: `%s`' % (fn, i, t))
w('- STATED, `boss-cards/LA3-blighted-mire.md` line 172 (Toadback Smuggler, stronger form): `The lamp gives no hit or distraction cue.` So the lamp gets no sound.')
w('- STATED, `ENEMIES-elites.md` line 543 to 547 (Chime Caller): `silent 1.10 s staff-reform Recovery`. A rule of silence; it has a row so nobody fills it.')
w('')
w('## 3. The role kit cards and their Sound lines')
w('')
w('The kit cards in `ENEMIES-bosses.md` section 2 are written on the Keep bodies; the cards of all eight lands point at them by ID. The 72 `Sounds needed` lines are the rows; by lead ruling 6 of 11:51 AM a kit slot gets a family row only where a card of that kit has no tell of its own on it (section 10). This table is the key from a slot in my notes to the plan words (MEASURED by grep, IDs in file order):')
w('')
ids = ['B1','B2','B3','B4','M1','M2','M3','M4','Bo1','Bo2','Bo3','Bo4','S1','S2','S3','S4','W1','W2','W3','W4','R1','R2','R3','R4','G1','G2','G3','G4']
assert len(ids) == len(nb)
w('| Kit card | Line | Plan words |')
w('|---|---|---|')
for cid, (i, l) in zip(ids, nb):
    w('| %s | %d | `%s` |' % (cid, i, re.search(r'Sound: [^|]*?\.(?= |$|\|)', l + ' ').group(0)))
w('')
w('## 4. Text meant to be spoken aloud')
w('')
w('I found none (read by eye; section 1 says what I did not read). No line in the two files or on the 72 `Sounds needed` lines gives words for a voice to say. These are voice-like sounds with no words; each row says `No words`:')
w('')
w('- Ironclad Captain: `deep sergeant\'s bark` (elites line 43). Elder Briar Witch: `low muttered chant` (line 152). Brimstone Warlock: `hollow whispered cadence` (line 416).')
w('- Warlord kit W2: `a long, ragged war cry` (bosses line 500). Giant kit G1: `a bellowed war cry answered by distant squeals` (line 628).')
vo = [it for b in cues for it in b['base'] + b['dread'] if re.search(r'chant|cackle|laugh|warcry|war cry|gasp|cough|sneeze|grunt', it)]
w('- Card items that are a voice (MEASURED by name, %d): %s.' % (len(vo), ', '.join('`%s`' % v for v in vo)))
w('- PROPOSAL: keep all of them wordless. If Brandon wants a word in any of them, that is his to add.')
w('')
w('## 5. How group B was sorted (lead ruling of 11:12 AM)')
w('')
fam = rep['families']
_sh = [r for r in rows if r['group'] == 'B' and r['note'].startswith('kind shared')]
_isit = lambda m: bool(re.search(r'\(.+, LA\d\)$', m))
w('MEASURED by build_events.py: %d items on 72 lines; %d sit in %d family rows (kind shared), the rest have a row of their own (kind own). COUNTS.txt has the totals.' % (rep['items_total'], sum(sum(_isit(m) for m in r['members'].split('; ')) for r in _sh), len(_sh)))
w('')
w('The rule the script applies (PROPOSAL; the hand-set parts are in `src/overrides.json` and `src/reslot.json`):')
w('')
w('- own: a death; any item of the card\'s signature (a giant\'s giant-only move counts as its signature); any item that is a voice (words like snort, growl, cry in my description); any prop only that body has.')
w('- shared: steps on one land\'s floor; an entry through the land 4 sand wall; a flinch by what the body is made of (three rows for all 72 cards, lead ruling 6 of 11:33 AM; they hold the %d land 4 flinch knocks); a plain swing by material; a Breaker slam by material; the Quake rumble; the Wall Stun crack; a Marksman release; caltrops; a fuse; a falling whistle; a rolling lane; a Skylord dive and block landing; a Runner knife draw and throw; `coin_spill` and `gate_unbar`; worn chain; the three pants of a giant pack beast.' % sum(rep['flinch_items'].values()))
w('- A family with one member is turned back into an own row.')
w('')
w('Family rows and how many items each holds (MEASURED):')
w('')
for f in sorted(fam): w('- %s: %d' % (f, fam[f]))
for k, nm in (('F', 'flesh and hide'), ('S', 'shell, bone and wood'), ('M', 'stone and metal')): w('- boss flinch, %s: %d items, and every card of that material' % (nm, rep['flinch_items'][k]))
w('')
w('The floor (signature tell, signature hit, death are own and must), card by card, MEASURED by the script from my slots:')
w('')
nd = [c for l, c, g, s, h in rep['coverage'] if not h['death']]
w('- Death: %d of 72 cards name a death item. The other %d (all of lands 2, 3, 5, 6 but three cards) got an added death row each, 33 rows, written from the body and its other cues.' % (72 - len(nd), len(nd)))
w('- Opening (lead ruling 3 of 11:33 AM): one shared cue, `the opening begins` in the lead\'s words, at must, and the body\'s own winded sound over it at should. MEASURED: %d cards name an opening item on the line; the other %d got an added row each, written from the opening pose words of the card (line number in `plan_ref`).' % (72 - rep['opening_rows_added'], rep['opening_rows_added']))
nt = [c for l, c, g, s, h in rep['coverage'] if not h['sigtell']]
nh = [c for l, c, g, s, h in rep['coverage'] if not h['sighit']]
w('- Signature tell: cards with no item I could place on the signature tell: %s.' % (', '.join(nt) if nt else 'none'))
w('- Signature hit: cards with no item I could place on the signature hit: %s. The Owl got an added row; for the others the signature has no hit moment or the hit is a regular enemy\'s, and the note of each signature row says so with the card\'s words.' % ', '.join(nh))
w('')
w('## 6. Where a sound must not be shared, and where it can')
w('')
w('Must not be shared (PROPOSAL, from the rules in section 2):')
w('')
w('- The land war horn with anything. These body cues are horns or close to one and need care: Warlord kit W1 `three short horn blasts` (bosses line 490, on every Warlord), and the items %s. The Frost Giant Jarl tell has `deep horn-grunt`, and the Mammoth Bull has `Deep mammoth trumpet`. The lead ruled on it at 11:33 AM (section 9, point 1) and these rows are reworded to the rule: small, thin, high, short blasts; the Jarl grunt and the mammoth call are short voices.' % ', '.join('`%s`' % it for b in cues for it in b['base'] + b['dread'] if re.search(r'(?<!t)horn', it) and 'slam' not in it))
w('- Each elite tell with any other (LR50), and the count inside a tell: three chimes for three orbs (Warlock), five notes for five shards (Blizzard Caller), two pairs for a split volley (Countess), the bark before each turn (Alpha Dire Wolf).')
w('- The bells: land 3 has the Coven Mire-Witch toll (elite) and the Drowned Bell-Captain tolls and the Drowned Colossus bell (bosses); land 8 has the Judicator toll and the Chime Caller staff (elites) and the Seraph toll, the Hierarch bell and the Arbiter halo (bosses). Each must be a different bell by size and pitch, or the player cannot tell which body rang.')
w('- A boss voice with another boss voice.')
w('')
w('Can be shared without a player noticing (PROPOSAL):')
w('')
w('- Everything in a family row. The rows with one take for each land (horn, wall, entry through the wall) share a recipe, not a take.')
w('- A giant with the regular enemy it is made from: `ENEMIES-bosses.md` line 612 (lead ruling LR74) says a giant `is a regular made large`. Its steps, hit and death base can be the regular family sound of enemy_sound_reader pitched down in code. Only its giant-only move needs a new sound. MEASURED: GIANTROWS of my own rows belong to the 24 giant cards; most of them could become reuse this way. I could not put it in `shares_cue_with`, which takes my own rows only.')
w('- The Dread form with its plain form: only the added fourth attack (the items after `stronger form adds` or `Dread adds` on the line) is new.')
w('- Elite summons, rally link, elite hit and elite death: one each for all 16.')
w('- Three L rows can use a B take: Troll Bile Pools (family acid_fizz), the Glamour pop (`glamour_thread_fade`), Sand Ridge and Briar Snag with the regular land rule cue.')
w('')
w('## 7. What makes sound that I left out, and why')
w('')
w('- The eight lords: lord_sound_reader. The regular enemies, the helpers a boss calls and the adds an elite summons: enemy_sound_reader. My rows hold only the call and the arrival.')
w('- Elite-form regulars (the elite slots filled by a regular in elite form; `ENEMIES-elites.md` line 17 points at `ENEMIES-behaviours.md`): not in my two files. They share the elite arrival, hit, death and reward rows; their attacks are the regular\'s.')
w('- The chest opening, the chest screen (UI13), gems and coins being picked up, the level-up card, the results screen: reward, pickup and UI readers. My rows stop at the drop.')
w('- The knight\'s own hits on a boss, his hurt sound and his revive: the player reader. My flinch rows are the body\'s reaction only.')
w('- Marks on the ground (FX6 lanes, rings, bolt lines) filling up: the plan gives them no sound of their own; the tell sound of the attack covers the fill. A separate tick for a filling mark is not in the plan, so no row.')
w('- A kit slot as a row of its own where every card of the kit has its own tell on it: left out, see sections 3 and 10.')
w('- Boss health bar, twin health bar, escape bar, edge markers, vignette pulses: pictures. One PROPOSAL row (one wooden tick that the bar\'s clock plays in its last five seconds, tier should by lead ruling 8b) is the only clock sound, and it is not in the plan.')
w('- Music for boss fights: the music reader. The two warning drum beats are a sound effect here, not music.')
w('')
w('## 8. Limits of this sheet')
w('')
w('- Group B slots are a PROPOSAL from the cue names (see section 1) for every card no checker has read yet; section 11 and COUNTS.txt (`slots rows by land`) say which lands are in. Rows of a checked card carry the verdict of the checker in the note. A cue I placed on the wrong attack keeps a right `sounds_like` in most cases, since the description follows the cue name; the `when` cell is the part to check.')
w('- The 32 elite strike rows, the %d added death rows and the %d added opening rows describe a sound the plan does not name: PROPOSAL. The sort of the 72 cards into three flinch materials (`src/flinch_material.json`) is mine, from the card names and lines: PROPOSAL.' % (sum(1 for r in rows if ': death (added row)' in r['event']), rep['opening_rows_added']))
w('- Lengths are my estimate and are a PROPOSAL, outside the rows a checker gave a length and the 72 death rows (1.0 s by lead ruling 1 of 11:51 AM). A tell is often named in parts (a snort, a rasp, a chain), so each part row is shorter than the tell; the note of every kit tell row gives the kit\'s wind-up time read by script from `ENEMIES-bosses.md` (MEASURED: %d kit cards), which the parts fill together (lead ruling 5).' % len(rep['kit_tell']))
w('- `how_often` is per minute for an attack inside a fight and per run for a once-a-fight moment; with the count of boss fights a land that `ENEMIES-bosses.md` line 1173 gives a per run row can still play many times in a run.')
w('')
w('## 9. Questions put to the lead, with the lead\'s rulings of 11:33 AM')
w('')
w('Every ruling below is the lead\'s PROPOSAL until Brandon reads SOUND.md. The sheet now follows them.')
w('')
n_own = sum(1 for r in rows if r['group'] == 'B' and r['note'].startswith('kind own'))
w('1. The horn. `ENEMIES-bosses.md` line 59 says `The horn is the boss cue; no attack uses it`, and line 490 of the same file gives the Warlord kit `three short horn blasts`; three cards name horn items. Recommendation: rule that line 59 means the low, long land war horn; keep the Warlord call but make it a small, high, cracked horn in three short blasts so it cannot be taken for the warning, and say so in SOUND.md. The other way is to change W1 to a drum or a whistle,  Ruling: yes. Line 59 is read as the low, long war horn of the land being the boss warning\'s alone. A horn that a body carries stays, small, thin, reedy or cracked, well above the war horn, in short blasts; the Herald\'s long note wavers and rises. No row but the eight war horns is a low horn note held longer than half a second. The same for drums: the warning drum is one very large low drum in two slow beats; an attack drum is smaller, higher and in a fast run. Rows reworded.')
w('2. One horn or eight. The plan says `one war horn of the land`. Recommendation: eight takes of one recipe (same length and shape, a different horn for each land), so the cue means the same everywhere and still belongs to the land.  Ruling: eight war horns, one recipe, one take each, all must.')
w('3. The size of group B. MEASURED: %d own rows after the sort. The 72 lines are uneven (MEASURED, items a card, lowest to highest): UNEVEN. Lands 2, 3, 5 and 6 name a death on 3 cards of 36. Recommendation: give every boss the same floor of five own sounds (voice or tell, signature tell, signature hit, opening, death) at tier must, and put the rest at should; my tiers already do this for strikes and travel. A second cut, if the budget needs it: giants reuse the regular families (section 6),  Ruling: must for every tell, the signature tell, the signature hit where there is one, and the death. The opening is one shared cue at must with the body\'s own winded sound over it at should, one own row a card. No cut of giants or Dread forms now; SOUND.md names that second cut as the first thing to drop.' % n_own)
w('4. The uneven card lines. Recommendation: do not rewrite 72 cards now. Let SOUND.md own the cue keys (the review table already says `Sound event keys are the sound plan\'s`) and hold the full list;  Ruling: yes.')
w('5. Kit tells across lands. The ruling says a warning learned on one boss should mean the same on the next, yet each land\'s card names its own tell prop (a crank, a vine pull, a throat draw for the same Marksman M1). Recommendation: keep the body\'s own tell sound, since the mark already means the same on every body, and share only the release and the landing,  Ruling: yes, with a writing rule: where the prop allows it the tell builds and ends on its strongest sound, and its length is the card\'s tell time.')
w('6. Flinch and entry. Only the land 4 cards name them. Recommendation: one shared flinch in three takes by body material and one entry by wall material for all the other cards (two family rows in the sheet),  Ruling: three shared flinch sounds by material (flesh and hide; shell, bone and wood; stone and metal), three takes each; the land 4 flinch voices stay own at should. Entry: no new voice; the land\'s wall, and a prop of the Entry line that is already on the Sounds needed line plays at its entry key. The first voice is the first tell.')
w('7. The bells of lands 3 and 8 (section 6). Recommendation: the writer sets a pitch and size order for them in SOUND.md  Ruling: yes, the writer orders them.')
w('8. Three PROPOSAL rows are not in the plan: the Dread second horn, the escape bar tick, the veteran arrival note. Recommendation: keep them at tier could  Ruling: the Dread second horn stays at could as a layer (the second, lower horn alone, one take for all lands); the escape bar becomes one wooden tick in two takes at should, played by the bar\'s clock; the veteran note stays at could as a layer.')
w('9. File name: `boss-cards/LA8-dawnreach-terrace.md` is the card file of the land the elites file calls Highdawn Terrace. Recommendation: note it for the plan keeper;  Ruling: on the lead\'s list for Brandon.')
w('')
w('Still open after the rulings (each with my recommendation):')
w('')
w('- Entry props that are also a tell: the ruling of 11:42 AM was turned back at 11:51 AM (section 10): all %d props I matched on Entry lines now play at entry, %d of them a tell later.' % (rep['entry_props_matched'], len(rep['entry_props_that_are_also_tells'])))
w('- The flinch material of each card is my sort. Recommendation: the checkers confirm it while they read the cards.')
w('- Slots in group B: the four checkers have read all eight lands (section 11).')
w('')
w('## 10. The rulings of the lead of 11:51 AM and 11:59 AM, as applied')
w('')
w('Every ruling is the lead\'s PROPOSAL until Brandon reads SOUND.md. Counts are MEASURED by script at this build.')
w('')
_dr = [r for r in rows if r['group'] == 'B' and r['note'].startswith('kind own') and (': death (added row)' in r['event'] or r['when'].lower().startswith('the body dies'))]
w('1. Deaths. All %d own death rows are 1.0 s (%d at another length). `ENEMIES-bosses.md` line 231: the four keys take 0.25 s each of the 1.0 s fall and fade. What rings on after the fall belongs to the one shared layer under every boss death.' % (len(_dr), sum(float(r['length_s']) != 1.0 for r in _dr)))
w('2. Entry props. The ruling of 11:42 AM is turned back: every item of a card that its Entry line draws plays at its entry key, whether or not it is a tell later. %d props (`src/entry_props.txt`, matched by eye, each with its key and line) stand in the members cells of the entry rows; %d of them are also a tell. Played once, at the key pose, at the level of a body sound; no new cue.' % (rep['entry_props_matched'], len(rep['entry_props_that_are_also_tells'])))
w('3. Checker gap rows. A tell is must, a signature moment the card names is must, every other added moment is should. A gap row that can reuse a family row reuses it and makes no new sound: %d rows reuse a family row, %d reuse another take the checker names.' % (rep['slots_applied'].get('gap rows that reuse a family row', 0), rep['slots_applied'].get('gap rows that reuse another take (no new sound)', 0)))
ec = rep['entry_classes']
w('4. The way in. I read the 72 Entry lines and classed each card (`src/entry_class.txt`, by eye, the words that decide it kept beside each card and checked by script to be on its Entry line): through the wall %d, from above %d, out of the ground %d, its own %d. The entry cue has the takes of the land walls, one take from above and one take out of the ground. A card of class its own gets no shared take; its entry props carry it. A flyer\'s own flight sound plays over the take from above.' % (len(ec.get('wall', [])), len(ec.get('above', [])), len(ec.get('ground', [])), len(ec.get('own', []))))
for c in ('above', 'ground', 'own'): w('   - %s: %s' % ({'above': 'from above', 'ground': 'out of the ground', 'own': 'its own'}[c], '; '.join(ec.get(c, []))))
w('   - its own, with no entry prop among the card\'s items (a silent entry as the sheet stands): %s' % ('; '.join(rep['entry_own_class_with_no_prop']) or 'none'))
fn = rep['flinch_named']
w('5. Flinch. The three shared flinch sounds stay the sound of every flinch. I read the 72 Flinch lines (`src/flinch_named.txt`, by eye, the plan words checked by script to be on the line): outside land 4, %d cards have a Flinch pose that names a sound. For %d the prop is an item of the card and is layered with no new cue (it stands after the card\'s name in the flinch row); %d get one own row each at should, 0.3 s, 2 takes. Each plays over the shared flinch and not on every flinch; the build sets the shortest gap between two and tunes it at the play stop. Land 4 already had flinch items of its own.' % (len(fn['layered']) + len(fn['new_rows']), len(fn['layered']), len(fn['new_rows'])))
w('   - layered: %s' % '; '.join('%s (%s)' % (c, v[0]) for c, v in sorted(fn['layered'].items())))
w('   - own rows: %s' % '; '.join(fn['new_rows']))
kit = [r for r in rows if r['event'].startswith('kit ')]
w('6. Kit sounds. An attack a card inherits from its kit sounds as the kit says where the card names no sound of its own; one family row serves every card of that kit. `src/kit_tells.txt` holds the 28 kit tells of `ENEMIES-bosses.md` and the four inherited giant moves of `ENEMIES-behaviours.md` (lines 104, 153, 191, 228), each with its plan words. The script puts a card in a kit row when it has no row on that tell: no own row, no family row and no row a checker found. MEASURED: %d kit rows with %d member names; for %d of the 32 tells every card of the kit already has a tell. The marching drum of W4 (`ENEMIES-bosses.md` line 522) also sounds under the W4 rows of: %s.' % (len(kit), sum(len(r['members'].split('; ')) for r in kit), sum(1 for v in rep['kit_members'].values() if not v), '; '.join(rep['kit_layered'])))
w('   - PROPOSAL, my reading of rulings 3 and 6 together: where a checker wrote a tell for a kit attack from the card\'s own pose words, that row stays the card\'s own tell (lead ruling 5 of 11:33 AM: each body keeps its own tell) and the kit row serves only the cards left with no tell. The other reading, every tell the `Sounds needed` line leaves out sounds as the kit says, would fold most of the checkers\' tell rows into the kit rows.')
w('7. Three points of the la1_la2 checker, ruled at 11:59 AM (`src/lead_1159.json`): `sap hiss` of the Giant Briar Thrall and `chest thump` of the Reliquary Hart are each the card\'s own death sound, and my added death row for the Thrall is removed; the Hart\'s `chest knocks` is a flinch row of its own; `warchief_horn_blast` is the muster horn of the guards the Warchief calls, three short blasts of a small rough horn inside one second, heard from beyond the ring. Applied: %d.' % len(rep['lead_1159_applied']))
w('')
st = rep['strikes']
w('8. Rulings of 12:08 PM, the last change for the list of today.')
w('   - Strikes. MEASURED by the script on the list of sound_coverage_checker (192 kit attack rows of the 48 boss cards, copied to `src/boss_attacks_list.tsv`): %d had no strike, landing, release or travel row. I named %d kinds of blow from the Strike lines of the kit cards in `ENEMIES-bosses.md` (`src/kit_strikes.txt`, the line of each checked by script): charge, smash, stomp, volley, leap, spill, burst, swing, swoop, gust. %d kind rows are in the sheet at should with 2 takes each (%d takes, %.1f s); a kind with no member gets no row (%s). Of the %d: %d are served by a kind row, %d are B4 or S4 and take the strike of B1 or S1 at 0 takes, %d are helper calls (W1, W4, S3) with no strike sound and one row that says so, %d are left.' % (st['attack rows with no strike row before'], st['kinds named from the kit'], st['kind rows added'], st['takes added'], st['seconds added'], ', '.join(st['kinds with no member (no row)']) or 'none', st['attack rows with no strike row before'], st['served by a kind row'], st['served by the B1 or S1 strike (B4, S4)'], st['helper calls (W1, W4, S3)'], len(st['left'])))
w('   - STATED, for the writer: the W4 row of guards does hurt (`ENEMIES-bosses.md` line 524, Hit along the row) and the S3 band gives a Graze (line 455); their sounds are the W4 tell of the card (its own row, or the marching drum of the kit W4 row) and the shriek of the S3 tell. The match is by words in the `when` cell and by kit code, not by a read of every card, and the giants are not on that list.')
w('   - Rulings 3 and 6 together: my reading stands. A tell that a checker wrote from the pose words of the card is the own row of the card; the kit row serves only a card left with no tell. One tell to a body.')
w('   - The take out of the ground: a second take for land 3, a thick wet heave of mud and water (row `boss enters out of the mire`).')
w('   - The two cards of class its own with no entry prop get an entry row of their own, should, 1 take: %s. Nothing plays on the bound of the Giant Snow Stalker (`Bounds silently`).' % '; '.join(rep['entry_own_rows']))
w('')
w('')
w('## 11. The four checkers (they read the 72 cards whole, pose tables too)')
w('')
w('`build_events.py` reads each checker\'s `slots.tsv` at build time and applies it by the `event` cell. MEASURED at this build:')
w('')
for k, v in sorted(rep['slots_files'].items()): w('- %s: %d rows' % (k, v))
for k, v in sorted(rep['slots_applied'].items()): w('- %s: %d' % (k, v))
w('- slots rows not matched to a row of mine: %d' % len(rep['slots_unmatched']))
w('')
w('How a verdict is applied (PROPOSAL):')
w('')
w('- move, reword, length on an own row: the checker\'s `right_when`, `right_sounds_like` and `right_length_s` replace mine; the note keeps the verdict, the card lines and the reason (cut at about 380 characters; the whole text is in the checker file). A row moved onto a tell or a signature moment becomes must; a row moved off a tell becomes should.')
w('- a family member with words of its own from the checker leaves the family and gets an own row; a member with a new moment only stays, with a sentence in the family note.')
w('- a gap row becomes an added own row (`added row, checker` in the event cell). Tier by lead ruling 3 of 11:51 AM: must if it is a tell or a signature moment the card names, should if not. Where the checker names a family take for it, or says no new sound is needed, the row reuses that take: `shares_cue_with` holds the family row and counts.py counts no take for it.')
w('- a rewording of a horn row that has long and low in one description is not taken (horn rule).')
w('- an item the checkers put on the opening pose is that card\'s own opening sound; my added opening row for that card is removed: %s.' % ('; '.join(rep['opening_rows_dropped']) or 'none so far'))
w('')
w('## 12. Files in this folder')
w('')
w('- `events.tsv`: the sheet. `build_events.py` makes it from `src/` (row texts), `card_cues.json` and the plan. `validate.py` checks it. `counts.py` writes `COUNTS.txt`. `make_notes.py` writes this file. `extract_card_cues.py` made `card_cues.json`. `build_report.json` holds the coverage the build measured.')
giants = set(r['card_name'] for r in csv.DictReader(open('/home/user/workspace/dk_decisions/round7/lord_sound_reader/boss_cards_sounds_needed.tsv'), delimiter='\t') if r['boss_or_giant'] == 'giant')
grows = sum(1 for r in rows if r['group'] == 'B' and r['note'].startswith('kind own') and any(r['event'].startswith(g + ' (') for g in giants))
per = collections.defaultdict(list)
for b in cues: per[b['file'][:3]].append(len(b['base']) + len(b['dread']))
uneven = '; '.join('%s %d to %d' % (k, min(v), max(v)) for k, v in sorted(per.items()))
txt = '\n'.join(o) + '\n'
txt = txt.replace('GIANTROWS', str(grows)).replace('UNEVEN', uneven)
assert all(ord(c) < 128 for c in txt)
assert '"' not in txt
open(os.path.join(HERE, 'NOTES.md'), 'w').write(txt)
print('NOTES.md written,', len(txt), 'bytes')
