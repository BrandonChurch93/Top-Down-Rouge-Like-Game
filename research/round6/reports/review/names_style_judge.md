# Decision 5, working names of lands 7 and 8: style judge

names_style_judge, Nov 29, 2026, about 2:40 PM MT. A teammate checks the names against other games and marks; this report doesn't.

## Verdict

- Keep both lands, both lords and 37 of the 44 enemy and boss names. PROPOSAL. Lords fit the earlier pattern (The + one word + a plain rank; the Ashen Monarch already shares his land's word).
- Change, matters most: Gilded Hob-King → `Hob Horse-Thief` or `Hob on a Water Horse`. PROPOSAL. The drawn body rides a black horse (EN34-3) and the name doesn't say so. It also starts like the regular Gilded Hob (EN31-5).
- Change, matters most: Dusk Moth → `Ghost Moth` or `Lamp Moth`. PROPOSAL. Two skull-backed moths are drawn (EN31-4 and EN34-1), and `Dusk` is the game's own word. Tell the bodies judge too, because the name alone can't separate two skull moths.
- Change, matters most: Seraph of the Choir → `Chime Caller` or `Chime-Staff Bearer`. PROPOSAL. There are two Seraphs, and three six-winged bronze bodies (EN38-2, EN40-1, EN37-5). `Choir` is also used twice.
- Change, matters most: Colossus of the Gate → `Marble Titan` or `Gold-Seam Titan`. PROPOSAL. `Gate` is used three times in land 8. Land 3's Breaker is Drowned Colossus, also a statue of a warrior.
- Change, matters most: Thurifer → `Incense Swinger` or `Smoke-Chain Bearer`. PROPOSAL. The word can't be read aloud and doesn't say the body. It is also the one name taken straight from a real church job.
- Change, cheap, second tier: Judicator of the Gate → `Halberd Judge` or `Bastion Captain`. Gloom Piper → `Reed Piper` or `Fae Piper`. Hollow Herald → `Stilt Steward` or `Bone-Mask Steward`. Briar Boggart → `Moss Boggart` or `Stone-Fist Boggart`. PROPOSAL. Reasons are in Evidence 2.
- Keep with a note: Gloam Hound (if Brandon picks the Gloam Fox mount MO15-6, one of the two needs a new name), Blackthorn Knight, Spore Duchess, Will-o'-Wisp, Marble Acolyte and Marble Praetor, Hierarch of the Host, Lady of the Ring, Huntsman of the Glade, Cap-Blight Toadstool, Votive Censer, Dawn Archon. PROPOSAL.
- Printed room: no new name overflows the boss bar, the warning banner or the defeat line. MEASURED with the plan's own formula, below. Eleven new names wrap to two lines on the Bestiary title, as land 1 to 6 names already do. `Dread Seraph of the Long Watch` is exactly 30 capitals, the banner's limit.
- Spellings: they match across the plan, the sheets and the Bestiary text keys. MEASURED. The only variants (`Hob King`, `Death's Head`) sit in one alias map in a model script.
- Religious words: low risk on the stores, no rename forced. STATED and PROPOSAL. Vampire Survivors ships Fallen Archangel, Archdemon, Archon bosses and a `Missing Church Boss` on the App Store at 13+.

## Evidence

### 1. The pattern of lands 1 to 6 and where the new names break it

Method: I typed every name from `game-plan/ENEMIES-rosters.md` (#1 to #96), `ENEMIES-elites.md`, `ENEMIES-bosses.md` section 4 and `ENEMIES-lords.md` into `dk_decisions/names_style_judge/names.py`. The script counts letters, words and `of`, and every word shared between names. MEASURED.

- Regulars, lands 1 to 6: 2 words, 11 to 14 letters on average (longest 19). Each is a place or material word plus a plain creature or job (Boar Raider, Mire Troll, Frost Draugr, Ash Thrall). The rare words are folklore nouns a player half knows (Draugr, Huskarl, Treant, Owlkin, Wyrmling). Only one regular uses `of` (Banner of Ruin).
- Named elites, lands 1 to 6: 0 of 12 use `of the`. All are a descriptor plus a noun: Ironclad Captain, Elder Briar Witch, Sun-Priestess, Blizzard Caller, Brimstone Warlock.
- Bosses, lands 1 to 6: mostly hyphenated job compounds (Siege-Breaker Ogre, Marsh-Gas Ferryman, Cinder Dung-Roller, Ashen Tithe-Rider). Only 3 of 36 use of or on (Sand-Khan of the Jackals, Gold-Thief on a Sand Strider, Marshal of Ruin).
- Lords: `The` + adjective + plain rank (The Horned Warden, The Drowned Baron, The Winter Sovereign, The Ashen Monarch), or a rank and a name (Castellan Vane, Pharaoh of Dust). The Ashen Monarch reuses his land's word. The Gloaming Queen and The Dawn Archon follow this pattern, so keep both.
- The new names break it in two places. All 4 new named elites use `X of the Y` (Huntsman of the Glade, Lady of the Ring, Judicator of the Gate, Seraph of the Choir), against 0 of 12 before. 4 of the 6 land 8 bosses use `of` (Colossus of the Gate, Arbiter of Rays, Seraph of the Long Watch, Hierarch of the Host), against 3 of 36 before. MEASURED. Land 8 reads more ornate than any earlier land. Renaming the Judicator, the Seraph of the Choir and the Colossus takes land 8 down to 2 `of` bosses, 1 `of` elite and 1 `Gate`. PROPOSAL.
- The land 7 regulars and bosses are in pattern: 1.8 words and 13.5 letters on average for regulars, 2 words for bosses.

### 2. Pairs a player would mix up (every repeat the script found)

These are words shared between the new names and the earlier lands, the game's name or the mount candidates. MEASURED with `names.py`.

| Shared word | Names | Judgment (PROPOSAL) |
|---|---|---|
| moth | Dusk Moth (L7 regular), Death's-Head Moth (L7 boss) | Change the regular: both bodies are skull moths (pairs.jpg row 1) |
| dusk | Dusk Moth, Dusk Knight (the game), Dusk Unicorn (mount candidate) | Same change |
| gilded, hob | Gilded Hob, Gilded Hob-King | Change the boss name, which also hides its horse |
| seraph | Seraph of the Choir (elite), Seraph of the Long Watch (boss) | Change the elite |
| choir | Choir Cantor, Seraph of the Choir | Fixed by the same change |
| gate | Gate Prelate, Judicator of the Gate, Colossus of the Gate | Change the Colossus first, then the Judicator |
| colossus | Drowned Colossus (L3 Breaker, a statue of a knight), Colossus of the Gate (L8 Breaker, a statue of a warrior) | Same role, same idea, same word: change |
| gloam, gloom, gloaming | Gloam Hound, Gloom Piper, The Gloaming Queen, Gloaming Glade, mount candidate Gloam Fox | Gloom and Gloam are one letter apart: change Gloom Piper. Keep Gloam Hound unless the Gloam Fox mount wins |
| glade | Gloaming Glade, Huntsman of the Glade, mount candidate Glade Strider | Keep. It is the land's own word, as Ashen is twice in land 6 |
| herald | Warhorn Herald (L1), Dread Herald (L6), Hollow Herald (L7) | Third Herald: change |
| hollow | Hollow Sentinel and Hollowmoon Owl (L2), Hollow Herald | Same change fixes both repeats |
| briar | Briar Thrall, Elder Briar Witch, Briar Huntmistress, and land 2's rule Briar Snags; Briar Boggart (L7) | Briar is land 2's word. A player may expect Briar Snags: change, second tier |
| spore | Spore Puff and Rotcap Sporemother (L2 Bombardier, a fungus hag); Spore Duchess (L7 Bombardier, a fungus dowager) | Same role and same idea. Keep the drawn L7 name; rename the undrawn L2 boss later if anything |
| knight | Ogre-Knight (L1), Obsidian Knight (L6), Blackthorn Knight (L7), Dusk Knight (the player) | Enemy knights have precedent: keep |
| thorn | Thorn Archer (L2), Blackthorn Knight, Blackwood Weald (land 2) | Mild: keep |
| hunt | Briar Huntmistress (L2 boss), Huntsman of the Glade (L7 elite; antlered, like The Horned Warden) | Mild: keep, note it |
| acolyte | Cinder Acolyte (L6), Marble Acolyte (L8) | Keep. Different bodies, and the Giant Marble Acolyte is built on it |
| marble | Marble Acolyte (hooded monk), Marble Praetor (shield and halberd) | Keep. The bodies differ clearly (pairs.jpg row 5) |
| ring | Ring-Weaver, Lady of the Ring | Keep. This is the land's fairy-ring rule |
| wisp | Shatter Wisp (L5), Will-o'-Wisp (L7) | Keep. Different lands, and Will-o'-Wisp is the common word |
| sentinel | Hollow Sentinel (L2), Winged Sentinel (L8) | Keep |
| sun | four land 4 names, Sun-Wheel | Keep |
| queen | Bloodfen Mosquito Queen (L3), The Gloaming Queen | Keep: lord against boss |
| dawn | The Dawn Archon, Dawn Lancer, Standard of Dawn, Dawnreach | Keep: the land's word |
| cap | Redcap Cutthroat, Cap-Blight Toadstool, Rotcap Sporemother (L2) | Keep. Redcap and Rotcap are lands apart |
| hart, fox, strider, thorn | mount candidates White Hart, Gloam Fox, Glade Strider, Thorn Beetle against Reliquary Hart, Fox Plunder-Rider, Gold-Thief on a Sand Strider, Thorn Archer | For the mount judge |

Redcap and Thrall: Redcap appears only in land 7. Thrall is in lands 2 and 6 (Briar Thrall, Ash Thrall) and not in land 7 or 8. MEASURED.

### 3. Does the name say the body? (pictures opened)

Opened `Rouge lite Game - Round 5 EN30 Sheet` to `EN41 Sheet` (montages: `dk_decisions/names_style_judge/sheets_glade.jpg`, `sheets_dawn.jpg`). Opened tiles EN31-4, EN34-1, EN38-2, EN40-1, EN37-5, EN31-5, EN34-3, EN30-2, MO15-6, EN36-1, EN36-3 and EN39-3 side by side in `dk_decisions/names_style_judge/pairs.jpg` (1600 px wide).

- EN34-3 Gilded Hob-King: a silver-haired imp riding a black horse with a weed mane. The rider is small; the horse is most of the body. `Hob-King` says nothing about a horse, and every earlier Runner name says how it travels (Fox Plunder-Rider, Toadback Smuggler, Draugr Sled-Robber, Ashen Tithe-Rider). Its own Bestiary line already says `A hob king on a water horse` (`GAME-PLAN-text.md`, key `bestiary.enemy_la7_gilded_hob_king.lore`). STATED and PROPOSAL.
- EN31-4 Dusk Moth and EN34-1 Death's-Head Moth: both are dark moths with a cream skull on the back and ringed eye-spots. One is warmer orange. At game size the boss is bigger, but in the Bestiary grid both are `a skull moth`. The boss keeps the real moth's name, which says the body. The regular's name should not be a near-twin. PROPOSAL.
- EN38-2 Seraph of the Choir, EN40-1 Seraph of the Long Watch, EN37-5 Winged Sentinel: all three are dark-bronze figures with three pairs of black wings and a halo. The names lean on the same word for the same look. Renaming the elite to its chime-staff (its attacks are Resonant Chime-Staff and Harmonic Cadence, `ENEMIES-elites.md` #16) gives it a name tied to what it carries. PROPOSAL.
- EN39-3 Thurifer: a hooded robed figure swinging a censer on a chain. Its silhouette is close to EN36-1 Marble Acolyte. A player can't get `swings a smoking ball on a chain` from `Thurifer`. `Incense Swinger` says it. PROPOSAL.
- EN39-1 Colossus of the Gate: an armoured statue with a column. `Titan` keeps the scale and drops two repeats. PROPOSAL.
- EN34-2 Hollow Herald: a very thin figure on stilts with a banner. `Stilt` says the body, which `Hollow` doesn't. PROPOSAL.
- The names that read straight from the picture: Redcap Cutthroat, Gloam Hound, Blackthorn Knight, Will-o'-Wisp (a lantern with a blue trail), Glamour Changeling, Ring-Weaver, Gilded Hob, Lantern Courtier, Spore Duchess, Death's-Head Moth, Sun-Wheel, Marble Praetor, Choir Cantor, Votive Censer (a walking censer pot), Dawn Lancer, Shattered Idol, Standard of Dawn, Winged Sentinel, Treasury Chariot, Arbiter of Rays (a sun-disc halo), Hierarch of the Host (a robed figure under a standard). PROPOSAL.

### 4. Plain reading

I sorted these by whether a phone player can say them aloud and guess the body. PROPOSAL.

- Hard to read and no help from the picture: Thurifer (change), Judicator (change, second tier), Hierarch (keep, because `of the Host` and the standard carry it).
- Readable but rare: Praetor, Cantor, Votive, Prelate, Boggart, Hob, Archon, Glamour (players may take it for fashion). Lands 1 to 6 already use rare folklore nouns of this kind (Draugr, Huskarl, Treant, Ettin, Arbalester), so keep them.
- Competitors (pages below): Vampire Survivors mixes plain names (Skeleton, Zombie, Mummy, Werewolf, Giant Bat, Big Mummy) with ornate and pun names (Mantichana, Nesufritto, Trinacria, Archon Spada, Fallen Archangel). Survivor.io bosses are plain compound words that say the body or the attack (Devourer, Steel Gasher, Sapper Worm, Rushgnasher, Raging Bull, Corpsehound, Gigastinger, Zombie Leader, Blowout Ball, Spirit Queen). STATED. Dusk Knight's lands 1 to 6 sit between them, closer to Survivor.io. `Thurifer` and `Judicator of the Gate` are further from both than anything in lands 1 to 6. PROPOSAL.

### 5. Room where the names print

The formula is from `GAME-PLAN-text.md`, `The length model`: characters per line = floor(0.95 x width / (font size x k)), with k 0.52 for mixed case and 0.66 for capitals. The rooms come from section 6 and the codex and land rows. MEASURED by `python3` in this folder.

- Warning banner `run.boss.name_banner` (340/16/1, capitals): 30 characters. The longest new name with its Dread form is `Dread Seraph of the Long Watch`, 30, at the limit. The file's own example `Dread Gold-Thief on a Sand Strider` (34) is already over, an old problem and not a new one.
- Boss bar `run.boss.bar_name` (220/10/1): 40 characters. All new names fit with Dread (longest 30).
- Defeat line `run.defeat.ring_heading_lord` (313/11/1): 51 characters. `The Gloaming Queen, Phase 3 of 3` is 32: fits.
- Land view boss row `menu.land.boss_row` (252/16/2): 28 per line, 2 lines. All fit. Land on the map `menu.map.land_name` (200/14/1, capitals): 20. DAWNREACH TERRACE is 17: fits.
- Drawn boss bar, `Rouge lite Game - Round 5 UI19-3 - 692x1686.jpg` (upright phone; crop `ui19_3_bar.jpg`). `Castellan Vane` takes about 130 px of 692, about 73 pt of 390 pt, which is 5.2 pt a letter, the same as the model. The drawn name plate beside `Phase 1 of 3` holds about 19 letters (about 101 pt). MEASURED by eye on a 2x crop. The Gloaming Queen (18) and The Dawn Archon (15) fit; The Winter Sovereign (20) from land 6 is already one over. LR11 lets the bar take the open space.
- Drawn Bestiary title, `Rouge lite Game - Round 5 UI43-3 - 1786x1234.jpg`, state 2 (crop `ui43_title.jpg`). `GARGOYLE HOUND` (14) fills about 82% of the panel, so one line holds about 17 capitals. MEASURED by eye on a 4x crop. Eleven new names over 17 will wrap to two lines, as many lands 1 to 6 names do (Bloodfen Mosquito Queen 23). `SCREENS-menus.md` already says labels wrap, not shrink. My renames don't lengthen any name (`Hob on a Water Horse` is 20 against 15; `Hob Horse-Thief` is 15).
- I couldn't open the defeat (UI28) or land view (UI36) tiles for a measurement in the time; the figures above for them come from the text-key rooms. UNKNOWN for the drawn plates.
- Spellings: `rg` across `game-plan/`, the Round 5 `README.md` and `SHEETS-PLAN.md` found 15x `Will-o'-Wisp`, 29x `Sun-Wheel`, 51x `Hob-King`, 21x `Death's-Head`, 11x `Cap-Blight`, 32x `Ring-Weaver`, 122x `Gloaming Glade`, 108x `Archon`. The only variants are one alias map in a model script and lower case in prose. Enemy names have no text key of their own: only the lore lines `bestiary.enemy_la7_*` and `_la8_*` are keyed, and those match. MEASURED.

### 6. Religious words

- In the plan's own text the land 8 enemies are explicitly priestly. Thurifer is `A priest who swings a censer`; Hierarch is `The high priest of the host` (`GAME-PLAN-text.md`, Bestiary keys). STATED.
- A thurifer is a real altar-server role, and hierarch and prelate are real church ranks. Seraph, acolyte, censer and idol are general fantasy words. PROPOSAL.
- Nothing in the rules below bans fantasy angels or priests as enemies. The rules target mean-spirited or inflammatory religious content and enemies that solely target a real group. Renaming Thurifer (already done for readability) removes the most liturgical word; the rest can stay. PROPOSAL.

## Competitors and guidelines

- [Vampire Survivors Wiki (Fandom), Enemies](https://vampire-survivors.fandom.com/wiki/Enemies): regulars include Skeleton, Zombie, Mudman, Ghost, Werewolf, Mummy, Hag, Undead Mage, Archon Spada and Archon Disco. Bosses include Giant Bat, Werewolf Lord, Queen Merdusa, Master Witch, Colossus, Fallen Archangel, Colossal Archdemon, Elite Devil, Missing Church Boss and The Reaper.
- [Vampire Survivors Wiki (vampire.survivors.wiki), Enemies](https://vampire.survivors.wiki/w/Enemies): lists Fallen Archangel, Colossal Fallen Archangel, Colossal Archon Rame and Colossal Archdemon in the stage Cappella Magna. It notes some names `are not official and are assumed based on the enemy's internal ID`.
- [Vampire Survivors on the App Store](https://apps.apple.com/us/app/vampire-survivors/id6444525702): iPhone and iPad, rated 13+, with the descriptors `Frequent Cartoon or Fantasy Violence` and `Infrequent Horror/Fear Themes`. No religion descriptor is listed.
- [Pro Game Guides, Survivor.io chapters 1 to 10](https://progameguides.com/survivor-io/how-to-clear-chapters-1-10-in-survivor-io/): bosses are Boucebloom, Devourer, Steel Gasher, The Toxinator, Sapper Worm, Rushgnasher, Raging Bull, Corpsehound, Gigastinger, The Manager, Zombie Leader, Spirit Bloom, Rusher Papillon, Mega Devourer, Zombie Chief, Blowout Ball, Spirit Queen and Director. The [Survivor.io Fandom wiki boss page](https://survivorio.fandom.com/wiki/Bosses) wouldn't open, so this is a fan guide, not the developer.
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), 1.1.1: `Defamatory, discriminatory, or mean-spirited content, including references or commentary about religion...`. 1.1.2: `'Enemies' within the context of a game cannot solely target a specific race, culture, real government, corporation, or any other real entity.` 1.1.5: `Inflammatory religious commentary or inaccurate or misleading quotations of religious texts.`
- [Google Play, Inappropriate Content](https://support.google.com/googleplay/android-developer/answer/9878810): `We don't allow apps that promote violence, or incite hatred against individuals or groups based on ... religion...`.

## Against my own verdict

- The strongest case against my changes is that the fae-court and heavenly-host flavour is the point of lands 7 and 8. Ornate titles like `Judicator of the Gate` and `Thurifer` may be what makes the late game feel grander, and Vampire Survivors shows ornate names ship and sell. Every rename costs a pass over the plan files, the boss cards, the prompts and the text keys.
- Against the moth rename: the real fix may be redrawing EN31-4 without the skull, not renaming it.
- Against `Titan`: `Titan` may be taken for a giant-class enemy.
- Against my keeps: Spore Duchess and Rotcap Sporemother may still feel like the same boss twice, whatever the names.

## Unknown

- How a player actually reads these names: no play test. UNKNOWN.
- Drawn name room on UI28 and UI36: not measured, only the text-key rooms. UNKNOWN.
- Whether any regional rating board (for example in the Middle East or China) objects to angel or priest enemies: no page opened says. UNKNOWN.
- Whether the proposed names clash with other games or marks: that is the teammate's check. UNKNOWN here.

Files in `planning-workspace/names_style_judge/`: `names.py`, `sheets_glade.jpg`, `sheets_dawn.jpg`, `pairs.jpg`, `ui19_3_bar.jpg`, `ui43_title.jpg`, `UI20-3_view.jpg`, `UI43-3_view.jpg`, `UI28-3_view.jpg`, `UI36-3_view.jpg`.
