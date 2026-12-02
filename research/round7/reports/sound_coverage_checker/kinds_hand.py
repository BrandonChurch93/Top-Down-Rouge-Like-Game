# kinds_hand.py: the hand table of check 2 (sound_coverage_checker). One row per kind of sound.
# (area, kind, practice claim with its label, [(plan file, regex)], regex on the cue name, groups, note)
# Pages read by me on Dec 2, 2026 unless another day is given. PR = PRACTICE.md of sound_practice_researcher.
T = 'https://teemo.dev/game-design/vampire-survivors/systems/audio-design-and-feedback/'
SB = 'https://www.101soundboards.com/boards/76130-vampire-survivors-soundboard'
VSM = 'https://vampire.survivors.wiki/w/Music'
VSO = 'https://vampire.survivors.wiki/w/Options'
SR = 'https://www.reddit.com/r/Survivorio/comments/z96lxj/survivor_io_sound_design/'
LS = 'https://steamdb.info/patchnotes/25721822/'
UNK_SIO = 'Survivor.io: UNKNOWN (no page lists its effects; PR line 209).'
K = [
# ---------------- interface
('interface', 'press of a button', 'STATED Vampire Survivors: `Menu navigation runs on plain ticks and a confirm chime` (third party, no date, ' + T + '); fan board entries `Menu Selection SFX Sounds`, `Start Button Select SFX Sound` (' + SB + ', Jan 26, 2023). STATED Survivor.io: a player names the sounds of `clicking buttons` (' + SR + ').',
 [('SCREENS-menus.md', r'Gold primary|primary button')], r'button pressed|Iron button', 'U', ''),
('interface', 'back', 'UNKNOWN for both games (no page names a back sound). PROPOSAL: common practice, a softer press.', [('SCREENS-menus.md', r'\bBack\b')], r'^Back pressed', 'U', ''),
('interface', 'tab', 'UNKNOWN for both games.', [('SCREENS-menus.md', r'\btabs?\b')], r'^Tab changed', 'U', ''),
('interface', 'toggle', 'UNKNOWN for both games.', [('GAME-PLAN-settings.md', r'\bbool\b|On.{0,6}Off')], r'^Toggle switched', 'U', ''),
('interface', 'slider', 'STATED Vampire Survivors has a `Sounds` and a `Music` slider (' + VSO + '); a sound on the slider step: UNKNOWN.', [('GAME-PLAN-settings.md', r'audio_sfx_pct')], r'^Slider moves', 'U', ''),
('interface', 'focus move (keys or controller)', 'STATED Vampire Survivors: `plain ticks` for navigation (' + T + ').', [('GAME-PLAN-settings.md', r'gamepad|focus')], r'^Focus moves', 'U', ''),
('interface', 'denied (locked or disabled control)', 'UNKNOWN for both games. PROPOSAL: common practice.', [('SCREENS-menus.md', r'locked|disabled')], r'^Locked or disabled', 'U', ''),
('interface', 'confirm (a choice that cannot be undone)', 'UNKNOWN for both games.', [('SCREENS-run.md', r'LEAVE THE RUN\?|END THE RUN\?')], r'^Destructive confirm', 'U', ''),
('interface', 'panel or prompt opens', 'UNKNOWN for both games.', [('SCREENS-menus.md', r'prompt|panel')], r'^Panel or prompt opens', 'U', ''),
('interface', 'notice or toast', 'UNKNOWN for both games.', [('SCREENS-run.md', r'notice')], r'plain notice arrives', 'U', ''),
('interface', 'purchase done (gold)', 'STATED Survivor.io: a player names the sound of crafting and of `claiming battle pass rewards` (' + SR + '). Vampire Survivors: UNKNOWN.', [('GAME-PLAN-systems.md', r'Gold is the only currency')], r'^Purchase confirmed|^Upgrade rank bought', 'U', ''),
('interface', 'purchase done (a pack, real money)', 'UNKNOWN for both games.', [('STORE:PACKS.md', r'Pack bought|bought|granted')], r'^Pack bought', 'U', 'PACKS.md is not in the plan copy; read in the store writer folder.'),
('interface', 'purchase failed', 'UNKNOWN for both games. PROPOSAL: a failed purchase is heard as a soft refusal, never as a reward.', [('STORE:PACKS.md', r'Purchase not completed')], r'^Locked or disabled', 'U', 'The list gives it the denied sound (coverage row `A purchase or a restore fails`); no sound of its own.'),
('interface', 'refund', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'[Rr]efund')], r'^Refund confirmed', 'U', ''),
('interface', 'reward claimed', 'STATED Survivor.io: `claiming battle pass rewards` has a sound (' + SR + ').', [('GAME-PLAN-catalogue.md', r'achievement_')], r'thing won is named', 'R', 'The plan has no claim button: a deed pays when it is done; heard on the results.'),
('interface', 'currency counted', 'UNKNOWN for both games. PROPOSAL: common practice, a tick while a total counts and a mark on the total.', [('SCREENS-run.md', r'counts? up|count-up|counting')], r'^Gold counts up|gold count ends', 'R', ''),
('interface', 'save failed', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'a save that failed')], r'^Save failed', 'U', ''),
# ---------------- the run
('run', 'run start', 'STATED Vampire Survivors: fan board entry `Start Button Select SFX Sound` (' + SB + ').', [('SCREENS-run.md', r'ride out|Hold to ride')], r'^A run begins', 'U', ''),
('run', 'movement', 'UNKNOWN for both games (no page names a footstep). PROPOSAL: a mounted knight is the picture of this game; a quiet gallop is its own need.', [('GAME-PLAN-systems.md', r'gallop')], r'^Gallop|^Run, |^Push off|^Stop and settle|^Sharp turn', 'M', ''),
('run', 'each attack of the rider', 'STATED Vampire Survivors: `Each weapon ships with a distinct audio cue` in the words of the third party page (' + T + '); fan board `Knife Throwing SFX Sound` (' + SB + ').', [('GAME-PLAN-systems.md', r'Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound')], r'.', 'W', 'Every weapon, evolution and fusion is found in coverage.tsv (plan_side.tsv, categories weapon, evolution, fusion).'),
('run', 'hits on a foe', 'STATED Vampire Survivors: enemy hit and death sounds are kept minimal (third party, ' + T + '). STATED 20 Minutes Till Dawn is faulted for a kill sound on every enemy (PR line 227).', [('ENEMIES-behaviours.md', r'[Ff]linch')], r'takes a hit|is struck|boss flinch', 'ELB', ''),
('run', 'critical hit', 'UNKNOWN for both games.', [('GAME-PLAN-text.md', r'Critical chance')], r'critical hit', 'W', ''),
('run', 'statuses (Burn, Chill, Freeze)', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'\bChill\b')], r'takes hold|Freezes', 'W', ''),
('run', 'hurt', 'STATED Vampire Survivors: a hit sound with a flash (' + T + '); fan board `Damage Received SFX Sound` (' + SB + '). STATED Lone Survivors: `taking damage` has its sound (' + LS + ', Oct 5, 2026).', [('GAME-PLAN-systems.md', r'boss warning, hurt')], r'^The knight is hit|heavy or crushing hit', 'M', ''),
('run', 'low health', 'STATED Vampire Survivors: `The wiki does not document a dedicated low-health warning cue` (third party, ' + T + '). ' + UNK_SIO, [('SCREENS-run.md', r'low[- ]health (warning|pulse|cue)|health_low|low_health')], r'low health', 'MU', ''),
('run', 'shield', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'A shield blocks one hit')], r'Bulwark|shield blocks|block', 'W', ''),
('run', 'heal', 'STATED Vampire Survivors: Floor Chicken `plays a short, bright confirmation chime` (third party, ' + T + '). STATED Lone Survivors: `healing` has its sound (' + LS + '). STATED Survivor.io: a player names the sound of `consuming a potion` (' + SR + ').', [('GAME-PLAN-systems.md', r'Pickups: heal, magnet, bomb, freeze')], r'Roast Haunch|heals the knight', 'PX', ''),
('run', 'death', 'STATED Vampire Survivors: fan board `GAME OVER SFX` (' + SB + '). STATED Lone Survivors: `dying` has its sound (' + LS + ').', [('GAME-PLAN-systems.md', r'the death moment and the defeat screen')], r'^Death moment', 'M', ''),
('run', 'revive', 'UNKNOWN for both games (no page names a revive sound).', [('GAME-PLAN-systems.md', r'revive prompt')], r'Fallen prompt|rises again|safety aura', 'UR', ''),
('run', 'pickups (gem, coin)', 'STATED Vampire Survivors: `each experience gem, coin and Floor Chicken plays a short, bright confirmation chime` (third party, ' + T + '); `a delightful chime` (The Verge, Feb 19, 2022, PR line 199); fan board `Jewel Collect SFX Sound`. STATED Lone Survivors: pickups `chime higher and higher as they chain` (' + LS + ').', [('GAME-PLAN-systems.md', r'Gems fill the experience bar')], r'gem taken|coin taken|pouch|gold pile|flood of gems', 'P', ''),
('run', 'magnet', 'UNKNOWN for both games (the Vacuum pickup exists, its sound is not on a page).', [('GAME-PLAN-systems.md', r'Pickups: heal, magnet, bomb, freeze')], r'Rallying Horn taken', 'P', ''),
('run', 'bomb and freeze pickups', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'Stillwater Phial')], r'Powder Keg|Stillwater Phial|Phial freeze', 'P', ''),
('run', 'breakable prop', 'UNKNOWN for both games (Vampire Survivors has light sources that drop pickups; their sound is not on a page).', [('GAME-PLAN-systems.md', r'Crates? dr|breakable|crate')], r'breakable prop|drops to the ground', 'P', ''),
('run', 'level up', 'STATED Vampire Survivors: `The level-up card carries its own whoosh-and-chime pair` (third party, ' + T + '); fan board `Level Up Sfx Sound`. STATED Lone Survivors: `levelling up` has its sound.', [('GAME-PLAN-systems.md', r'Each fill opens the card screen')], r'^Level-up hand opens', 'R', ''),
('run', 'card pick', 'UNKNOWN as a separate sound for both games.', [('GAME-PLAN-systems.md', r'Three cards|card screen')], r'^A card is chosen', 'R', ''),
('run', 'reroll, hold, banish, skip', 'UNKNOWN for both games.', [('SCREENS-run.md', r'[Rr]eroll')], r'rerolled|card is held|banished|skipped for XP', 'R', ''),
('run', 'chest', 'STATED Vampire Survivors: `Treasure Found jingle`, then `Treasure A`, `B` or `C` for 1, 3 or 5 items (' + VSM + '); the stage music stops for it (third party, ' + T + '); the maker: PR line 195; fan board `Jackpot Chest Drop SFX Sound`. STATED Survivor.io: chests of 1, 3 or 5 items (levelwinner.com guide); its sound UNKNOWN.', [('GAME-PLAN-systems.md', r'Peaks: one item')], r'^Chest moment|^Chest peak|^A chest drops|COLLECT', 'RP', ''),
('run', 'evolution', 'STATED Vampire Survivors: an evolution sting with a distorted voice, the only voice in the game (third party, ' + T + ').', [('GAME-PLAN-systems.md', r'[Ee]volution')], r'^Evolution moment|new card springs|Fusion moment|Ready mark', 'R', 'The plan has no spoken words (SOUND.md 4.1); the sting stands without the voice.'),
('run', 'elite arrival', 'STATED Lone Survivors: `Elites and bosses arrive with a horn` (' + LS + '). STATED Vampire Survivors: `an elite\'s death broadcasts its own drop cue` (third party, ' + T + ').', [('GAME-PLAN-systems.md', r'Elites arrive five times')], r'^elite arrival|^elite dies', 'L', ''),
('run', 'boss warning', 'STATED Survivor.io: before a boss the field clears, the space closes and the player gets a warning (ENEMIES-lords.md line 18, with its pages); its sound UNKNOWN. STATED Lone Survivors: a horn.', [('ENEMIES-bosses.md', r'What the rider hears: one war horn of the land')], r'boss warning, the war horn|^Warning drum', 'S', ''),
('run', 'boss death', 'STATED Vampire Survivors: `only bosses and named minibosses carry a distinct death cry` (third party, ' + T + ').', [('ENEMIES-bosses.md', r'the 1\.0 s fall and fade')], r'boss is beaten|^boss dies', 'SB', ''),
('run', 'wave or timer marks', 'UNKNOWN for both games: PR line 186 `what music or sting plays ... in the final minute; the wiki page does not say`.', [('SCREENS-run.md', r'(minute|wave) (mark|banner|chime)|final minute|timer (pulses|flashes|turns)')], r'minute|wave mark|timer', 'URS', 'The plan parks the clock at a boss (heard as the warning) and has no other mark on the clock; coverage.tsv leaves the run clock out by the lead, 11:18 AM.'),
('run', 'victory', 'STATED Vampire Survivors: `Stage Clear jingle` (' + VSM + ', PR line 183).', [('SCREENS-run.md', r'Level clear')], r'^Victory|land is cleared|End of the level', 'SR', ''),
('run', 'defeat', 'STATED Vampire Survivors: fan board `GAME OVER SFX` (' + SB + ').', [('GAME-PLAN-systems.md', r'defeat screen')], r'^Defeat', 'S', ''),
('run', 'pause and resume', 'UNKNOWN for both games.', [('SCREENS-run.md', r'[Pp]ause')], r'^Pause opens|^Resume', 'U', ''),
('run', 'enemy attacks and tells', 'STATED Archero: `Sound cues for incoming attacks and skill activations do their job` (PR line 228).', [('ENEMIES-bosses.md', r'the marks and sounds say it')], r'tell|wind-up', 'EBLD', 'Boss attacks with no tell sound: boss_attacks.tsv (check 1).'),
('run', 'enemy death', 'STATED Vampire Survivors: `most fodder vanishes silently on death` (third party, ' + T + '). STATED Lone Survivors: `Kills have their own pop`. STATED 20 Minutes Till Dawn: a kill sound on every enemy is called a `cacophony` (PR line 227).', [('ENEMIES-behaviours.md', r'fall and fade|[Dd]eath')], r'falls$|falls\b|dies', 'EL', 'Practice is split; the list gives ten fall families, each `must`. See tiers.tsv.'),
# ---------------- the world
('world', 'ambience', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'[Ll]ands?\b')], r'ambience bed', 'A', ''),
('world', 'weather', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'\bweather\b|\brain(fall|storm)?\b.*(falls|starts)|snowstorm|blizzard')], r'weather|rain|blizzard|snowfall', 'A', ''),
('world', 'hazards and the rule of a land', 'STATED Survivor.io: `the beeping of landmines three times every second` is the complaint (PR line 206).', [('GAME-PLAN-systems.md', r'land rule|rule of the land|Briar|hazard')], r'land rule|hazard|Briar|geyser|rule', 'A', ''),
# ---------------- music
('music', 'menu', 'STATED Vampire Survivors: menu music Side A and B (' + VSM + '). STATED Survivor.io: `Main Background` (fan upload, PR line 203); a player calls the home music `boring elevator muzak` (PR line 207).', [('SCREENS-menus.md', r'Title')], r'Title and menus theme|World Map theme|Store theme', 'S', ''),
('music', 'each land', 'STATED Vampire Survivors: one track per stage (' + VSM + '). STATED Survivor.io: `Mission1_BG` to `Mission10_BG` (fan upload).', [('GAME-PLAN-systems.md', r'[Ll]and')], r'land track', 'S', ''),
('music', 'boss', 'STATED Survivor.io: `Boss Zhan BG` (fan upload). STATED Halls of Torment: one shared `Lord Battle` (PR line 220).', [('ENEMIES-bosses.md', r'boss_warning_s')], r'^Boss fight music', 'S', ''),
('music', 'lord', 'STATED Survivor.io: `BossZhanBG_Final` (fan upload).', [('ENEMIES-lords.md', r'lord_arrival_s')], r'^Lord fight music|music of the last lord', 'S', ''),
('music', 'victory', 'STATED Vampire Survivors: `Stage Clear jingle`.', [('SCREENS-run.md', r'Level clear')], r'^Victory', 'S', ''),
('music', 'defeat', 'STATED Vampire Survivors: fan board `GAME OVER SFX`.', [('GAME-PLAN-systems.md', r'defeat screen')], r'^Defeat', 'S', ''),
('music', 'ending and credits', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'ending and credits')], r'campaign ending|credits', 'S', ''),
# ---------------- meta
('meta', 'unlocks (weapon revealed, mount won)', 'STATED Vampire Survivors: `Character Reveal jingle`, `Character Unlock jingle` (' + VSM + ').', [('GAME-PLAN-systems.md', r'gives the Gryphon|revealed')], r'Weapon revealed|^Mount won|Stinger: Mount won|Something new is marked', 'RUS', ''),
('meta', 'achievements', 'UNKNOWN for both games (Vampire Survivors has an unlock list; its sound is not on a page).', [('GAME-PLAN-catalogue.md', r'achievement_')], r'thing won is named', 'R', ''),
('meta', 'codex entries', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'Codex')], r'Bestiary entry|^Codex', 'RU', ''),
('meta', 'cosmetics equipped', 'UNKNOWN for both games.', [('GAME-PLAN-systems.md', r'dyes and other looks')], r'^Look equipped|^Mount equipped|^Starter weapon chosen|^Plinth', 'U', ''),
('meta', 'map travel and fog lifting', 'UNKNOWN for both games.', [('SCREENS-menus.md', r'World Map')], r'Land selected|Level seal|fog lifts|new land opens', 'US', ''),
('meta', 'upgrade bought', 'STATED Survivor.io: a player names the sound of crafting (' + SR + ').', [('GAME-PLAN-systems.md', r'permanent upgrades')], r'^Upgrade rank bought', 'U', ''),
('meta', 'daily or milestone rewards', 'STATED Survivor.io: `claiming battle pass rewards` has a sound (' + SR + ').', [('GAME-PLAN-systems.md', r'daily rewards? (are|is) (given|paid)|battle pass')], r'daily|battle pass', 'UR', 'STATED: the plan rules them out, GAME-PLAN-systems.md line 57 `No ads, energy, daily rewards, mail, events or second currency`. Not a gap: his rule.'),
('meta', 'touch feedback (vibration) on a phone', 'STATED Lone Survivors has vibration options (' + LS + '). Not a sound.', [('GAME-PLAN-settings.md', r'phone_vibration|haptics_on|touch_vibration')], r'vibration|haptic', 'U', 'SOUND.md 11.2 names this gap itself.'),
]
