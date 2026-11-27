# Sound and music for the mounted roguelite

**Research scope:** Five comparable games, game audio practice, audio on the web and inside phone apps, and sources for effects and music. This report separates what was published from what is being proposed. It does not reproduce other games' sounds. The project's look is not being reconsidered.

**Labels:** STATED means a named source says it. MEASURED means the research directly counted or tested it. UNKNOWN means no reliable public evidence or hands-on test was found. PROPOSAL means a choice for this game, not a decision already made.

## 1. What the research found

### The five games

| Game | Feedback the sources describe | Music the sources describe | What remains unknown |
|---|---|---|---|
| Vampire Survivors | STATED: A third-party walkthrough describes a whip crack, a quiet magic wand, fluttering orbiting pages, bright pickup sounds, a level-up whoosh and chime, and many ordinary enemies dying silently. It describes stage music dropping out for chest jingles; these are observations, not engine documentation ([Game Design Lab audio walkthrough](https://teemo.dev/game-design/vampire-survivors/systems/audio-design-and-feedback/)). | STATED: The stage normally has a default track, with character-specific tracks and later track selection able to override it ([Vampire Survivors Music wiki](https://vampire.survivors.wiki/w/Music)). The developer's Steam album lists chest jingles as soundtrack entries ([poncle on Steam](https://store.steampowered.com/app/2169090/Vampire_Survivors_Soundtrack/)). | UNKNOWN: Exact playback caps, attack and release times, and whether busy-hit suppression is always the same across versions. |
| Survivor.io | STATED: One player recalls menu clicks, reward and crafting cues, and a sparkly effect for a positive event such as taking a potion; this does not establish where the samples came from ([Survivor.io community discussion](https://www.reddit.com/r/Survivorio/comments/z96lxj/survivor_io_sound_design/)). | STATED: A fan-uploaded recording lists a main background, mission tracks and separate boss and final boss track names. The list is evidence of track labels, not when each one plays in current builds ([Survivor.io soundtrack upload](https://www.youtube.com/watch?v=kFonwQTDKoQ)). | UNKNOWN: Level-up cue details, whether each current chapter has distinct music, dynamic music rules, and mixer settings. The publisher's [Survivor.io page](https://www.habby.com/game/detail/survivor) does not describe them. |
| Halls of Torment | STATED: Bard ability triggers are timed to hand-placed cues in the music; that is an intentional character feature, not a rule for all attacks ([Paul Lawitzki on Xbox Wire](https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/)). | STATED: Lawitzki describes the world score as moody and orchestral. Three Bard tracks each have three intensity versions; reaching a character level causes a fade to a stronger version of the current track ([Paul Lawitzki on Xbox Wire](https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/)). The fan track list names level themes and a Lord Battle track ([Halls of Torment Soundtrack wiki](https://hot.fandom.com/wiki/Soundtrack)). | UNKNOWN: Ordinary pickup, death and warning rules, playback caps, and which bosses use which themes. |
| Brotato | STATED: Blobfish added a choice of material pickup sounds and turned down the Potato Thrower in the same patch ([Blobfish patch notes](https://steamcommunity.com/games/1942280/announcements/detail/3328747612262322174)). | STATED: Its official album credits music to Adonai and says it excludes original legacy tracks because Blobfish does not own exclusive rights to them ([Blobfish soundtrack on Steam](https://store.steampowered.com/app/3281080/Brotato_Soundtrack/)). | UNKNOWN: How music is selected by wave, whether boss cues replace it, and the live playback limits. Do not infer a specific mixer from the game's attack rate. |
| Death Must Die | STATED: One demo player wanted a clearer injury cue and one wanted independent gem and level-up sound settings. Two other players disagreed over a metallic elite defeat sound that reminded them of opening a soda can; these are individual reactions ([Death Must Die demo feedback](https://steamcommunity.com/app/2334730/discussions/0/5264193038182744058/?l=tchinese&ctp=17), [Death Must Die launch feedback](https://steamcommunity.com/app/2334730/discussions/0/3954784199576552299/?ctp=2)). | STATED: The Act II notes say the Endless Desert has its own thematic score; players also discuss Act II music separately in the Steam soundtrack thread ([Act II notes reproduced by Hard Drive](https://hard-drive.net/death-must-die-update-patch-notes-april-29/), [Death Must Die soundtrack discussion](https://steamcommunity.com/app/2334730/discussions/0/4035852333645775810/)). | UNKNOWN: Per-boss tracks, intensity logic, and audio overlap and cooldown limits. |

### What makes pickups and milestones work

- **Animation and sound should land together.** STATED: Luca Galante said the Vampire Survivors chest was inspired by a game with a jingle he liked but an animation that did not live up to it. He designed his own chest animation around making the sound and the reveal feel equally rewarding ([Luca Galante interview in Android Police](https://www.androidpolice.com/vampire-survivors-developer-interview/)).
- **Finding a chest is a different event from opening one.** STATED: A Vampire Survivors player said it was easy to miss late-run drops even with a pointer. Galante liked the idea of adding a cue; the exchange alone does not prove when it shipped ([poncle developer AMA](https://www.reddit.com/r/pcgaming/comments/16rsuh0/vampire_survivors_ama_with_developers_poncle/)).
- **A little musical progression can reward a chain.** STATED: Lone Survivors patch notes say experience chimes rise in pitch when pickups chain. The same notes add distinct cues for healing, taking damage, leveling up, and elite or boss arrivals ([Lone Survivors developer patch notes](https://steamdb.info/patchnotes/25721822/)).
- **Appeal and fatigue can coexist.** STATED: A reviewer praised the sensation of gathering XP gems in the related Vampire Crawlers; that is one review of a related game, not a vote about the best pickup sound in the genre ([John Walker in Kotaku](https://kotaku.com/vampire-crawlers-survivors-garlic-poe-decks-chests-sponge-2000689719)). Blobfish shipped switchable material sounds, and a Death Must Die demo player specifically wanted control over gem and level-up sounds ([Blobfish patch notes](https://steamcommunity.com/games/1942280/announcements/detail/3328747612262322174), [Death Must Die demo feedback](https://steamcommunity.com/app/2334730/discussions/0/5264193038182744058/?l=tchinese&ctp=17)).
- **What players love is not settled by these sources.** UNKNOWN: No representative ranking or public comparison of level-up sounds was found for the five games. Use the published cues as leads, then test whether this game's sounds remain pleasant after a full run.

### Why dense combat can stay legible

| Technique | What was actually published |
|---|---|
| Playback cap | STATED: Wwise allows a limit on simultaneous playing copies and uses priority and volume threshold to decide what plays. FMOD likewise exposes maximum instances, cooldowns, and ways to choose which copy stops or is not played. FMOD uses repeated debris collisions and pickups as examples ([Wwise Managing Priority](https://www.audiokinetic.com/library/2026.1.4_9341/?source=Help&id=managing_priority), [FMOD Event Macros](https://fmod.com/docs/studio/event-macro-controls-reference.html)). |
| Omit or group repetitive sounds | STATED: Audio designer Oliver Smith used short ordinary monster sounds and limited fast repeated attacks in Wolcen; ordinary foes usually had no pre-attack cue but elites often did. Bannerlord's audio system can replace many individual sounds with a group emitter above a threshold ([Oliver Smith on Wolcen](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem), [TaleWorlds Audio Systems & Optimization](https://moddocs.bannerlord.com/audio-modding/audio-modding-systems/)). |
| Keep the warning above the crowd | STATED: The Men in Black: Galactic Getaway audio team describes limiting unneeded voices in scenes with hundreds of enemies. It grouped sounds into separate mix channels and used ducking to keep important cues and dialogue audible ([Hexany Audio on Audiokinetic](https://www.audiokinetic.com/fr/blog/men-in-black-galactic-getaway/)). |
| Variation without muddying the message | STATED: Wwise can randomly vary pitch within a set range. Smith used multiple attack takes so repeated enemies did not sound identical, while still making each attack recognizable ([Wwise Randomizer](https://www.audiokinetic.com/en/public-library/2021.1.14_8108/?source=Help&id=randomizer_view), [Oliver Smith on Wolcen](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem)). |
| Ducking is selective, not a cap | STATED: Ducking means briefly turning down a group of sounds to make another group easier to hear. Wwise allows a chosen amount and timed fade-out and recovery. It does not replace the need to limit repeated plays ([Wwise Auto-Ducking](https://www.audiokinetic.com/library/edge/?source=Help&id=auto_ducking_tab), [Wwise Managing Priority](https://www.audiokinetic.com/library/2026.1.4_9341/?source=Help&id=managing_priority)). |
| Music can mark a section rather than narrate each wave | STATED: Halls of Torment's Bard fades among versions; Lone Survivors patch notes say boss changes were improved by crossfading, which means overlapping one track fading out with the next fading in. Chronicon: Survivors has named level and boss themes for its settings, although track names do not prove exact triggers ([Paul Lawitzki on Xbox Wire](https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/), [Lone Survivors patch notes](https://steamdb.info/patchnotes/25721822/), [Chronicon: Survivors soundtrack on Apple Music](https://music.apple.com/us/album/chronicon-survivors-official-game-soundtrack/1761989809)). |

UNKNOWN: None of the five games yielded a verified table of per-sound caps, priority numbers, pitch ranges, or duck amounts. The proposed starting points below are not presented as their settings. No playing or timed listening test was performed for this report.

### Browser and wrapped phone audio

- **Short effects:** STATED: MDN recommends loading and decoding short sample-like audio to a buffer, which is decoded audio held in memory. Decode takes a complete file and resamples it to the audio context's rate. The decoded buffer can be reused, but each play needs a new source node ([MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [MDN decodeAudioData](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData), [MDN AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode)).
- **Long music:** STATED: An HTML audio element can stream full tracks without requiring the whole file before playback. MDN lists MP3 as widely supported and discusses AAC in an MP4 container, WAV and FLAC for lossless use, and Opus or Vorbis with container-specific compatibility. Loops are a case where playback timing can matter ([MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [MDN audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)).
- **First tap matters:** STATED: MDN recommends creating or resuming the audio context from a user's gesture. Chrome documents suspended contexts and exceptions to its autoplay policy; do not depend on those exceptions. WebKit distinguishes audible media from muted or silent video, and Apple's web-view settings show that playback rules can be configured. Do not assume an app wrapper makes playback automatic ([MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [Chrome autoplay policy](https://developer.chrome.com/blog/autoplay/), [WebKit iOS media policy](https://webkit.org/blog/6784/new-video-policies-for-ios/), [Apple WebKit media types](https://developer.apple.com/documentation/webkit/wkaudiovisualmediatypes)).
- **Interruption is normal:** STATED: In iOS Safari the audio context can be interrupted by leaving the page or turning the screen off. The browser reports visibility changes and Capacitor exposes app foreground/background, pause, and resume events ([MDN AudioContext state](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state), [MDN Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), [Capacitor App API](https://capacitorjs.com/docs/apis/app)).
- **Accessibility is part of the mix:** STATED: Game Accessibility Guidelines recommends independent volume controls or mutes and no essential information conveyed by sound alone ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/basic/)).

UNKNOWN: Lowest acceptable audio and memory performance on this game's target phones, reliability of sample-matched music layers inside the wrapper, and any device-specific interruption bugs until tested on real hardware.

### Sources for commercial game assets

STATED: CC0 is a public-domain dedication that allows commercial use, changes and redistribution without asking. It does not clear other people's rights or certify the upload. CC BY 4.0 permits commercial use and changes, but requires credit, a licence link, and an indication of changes; it prohibits adding legal or technical restrictions that block the licence's freedoms. These are different from a paid or free royalty-free licence, whose permitted uses depend on its own terms ([Creative Commons CC0](https://creativecommons.org/publicdomain/zero/1.0/), [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/), [Sonniss bundle licence](https://sonniss.com/gdc-bundle-license/)).

| Library | Good place to look | Terms the provider states |
|---|---|---|
| Kenney | PROPOSAL: First stop for menu taps, inventory sounds and basic impacts. | STATED: Its asset pages are CC0, allow commercial use and do not require credit. It lists [Interface Sounds](https://kenney.nl/assets/interface-sounds) and [Impact Sounds](https://kenney.nl/assets/impact-sounds) under CC0 ([Kenney support](https://kenney.nl/support)). |
| Freesound | PROPOSAL: Field recordings of tack, hooves, smithing, water, wind and wildlife. Filter to CC0 and check each recording. | STATED: Licence depends on the individual upload. CC0 and CC BY have different obligations; BY-NC is for noncommercial use. The FAQ notes a legacy Sampling Plus licence and also warns that users can upload material they did not have rights to ([Freesound FAQ](https://freesound.org/help/faq/)). |
| OpenGameArt | PROPOSAL: A second place for CC0 effects and music packs. | STATED: Licence is per asset and one offered licence can be chosen. Its FAQ covers CC0, CC BY, OGA-BY and share-alike terms and warns about possible store restrictions conflicting with CC licences that prohibit added restrictions. The site cannot grant extra permission on a creator's behalf ([OpenGameArt FAQ](https://opengameart.org/content/faq)). |
| Sonniss GDC bundles | PROPOSAL: Search for battle weight: metal, rock, grit, beasts and weather. | STATED: The GDC terms allow embedded use in finished commercial games and apps, editing, and no required attribution. No repackaging either original or edited samples as effects, a template, or a sound library without permission. AI training, development or enhancement is restricted under that licence ([Sonniss bundle archive](https://sonniss.com/gameaudiogdc), [Sonniss GDC bundle licence](https://sonniss.com/gdc-bundle-license/)). |
| Pixabay | PROPOSAL: Backup for nature beds and stock tracks. | STATED: The terms allow commercial incorporation and edits, generally without credit, but not selling or distributing content alone in substantially the same form. Other rights can still apply ([Pixabay Content License terms](https://pixabay.com/service/terms/)). |
| Incompetech | PROPOSAL: Optional catalog if a temp score or a replacement track is needed. | STATED: Its FAQ offers attributed Creative Commons music with a suggested in-game credits screen. Its licence page offers a paid Standard License where credit is unwanted or impossible ([Incompetech FAQ](https://www.incompetech.com/music/royalty-free/faq.html), [Incompetech licence choices](https://incompetech.com/music/royalty-free/licenses/)). |

STATED: Apple's review guidelines say to use content you created or have a licence for. Google Play can ask for proof of rights and explicitly lists unauthorized soundboards as an example problem. These are reasons to keep records, not claims that a library is pre-approved by either store ([Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [Google Play intellectual-property policy](https://support.google.com/googleplay/android-developer/answer/9888072)).

## 2. What to build for this game

### Direction and effect count

**PROPOSAL:** Make the crimson knight sound like a horse and rider before making the battle sound large. Hooves, tack, tempered steel and hide give the player a recognizable center. Surround that with weather, distant crowds, fire, and restrained magic. Use dry impacts and brief bodily reactions rather than gore; avoid novelty boings, jackpot sounds and toy-like voices. Death Must Die's divided response to a can-like metallic sound shows why it is worth testing whether the source material sounds like it belongs in the world ([Death Must Die launch feedback](https://steamcommunity.com/app/2334730/discussions/0/3954784199576552299/?ctp=2)).

**PROPOSAL:** Plan **193 named effect cues**. A cue is one named sound or sound recipe, not a promise of a new recording for every event. It may have several takes, may mix existing parts, or may resolve to one rendered clip. A weapon accent can be built into the final attack clip; it need not consume an extra playback slot. These cue counts are not a cap on assets or a new count of game content.

| Group | Cue count | What it covers |
|---|---:|---|
| Knight and mount | 20 | Rider condition and horse motion, plus reusable mutation events. |
| Weapons | 66 | 36 shared behavior cues, 18 weapon signatures, 6 evolution overlays and 6 fusion accents. |
| Regular enemies | 27 | Nine behavior types, three events apiece. |
| Bosses and elites | 24 | 18 reusable action cues and six proposed capstone signatures, one per landscape. |
| Pickups | 12 | XP, currency, map drops and collectibles, including chest drop. |
| Interface | 14 | Between-run and in-run interaction, excluding card and chest reveal. |
| Cards, chests and run milestones | 12 | Upgrades, major rewards and run transition stings, short musical cues. |
| Landscape ambience | 18 | One sustained bed and two occasional sounds for each of six landscapes. |
| **Total** | **193** | **Proposed cue list, not the number of playback voices or shipped files.** |

MEASURED: The cue ranges below were counted by script. They cover 193 entries without gaps or repeated IDs. This counts the proposal only; no sounds were made or tested.

#### Knight and horse: 20

**PROPOSAL:** Play hooves only at contact and change the set with the actual surface. Keep saddle and armor movement occasional. The hurt cue tells the player far more than a constant horse whinny. Bannerlord's docs separate animal vocalizations and material-dependent collisions; Death Must Die players also specifically asked for clearer player hurt feedback ([TaleWorlds Audio Systems & Optimization](https://moddocs.bannerlord.com/audio-modding/audio-modding-systems/), [Death Must Die demo feedback](https://steamcommunity.com/app/2334730/discussions/0/5264193038182744058/?l=tchinese&ctp=17)).

| IDs | Named cues | Count |
|---|---|---:|
| M01–M06 | Hoof on stone; hoof on hard dirt; hoof in sand; hoof in mud or shallow water; hoof in snow or on ice; hoof on timber or a bridge. | 6 |
| M07–M12 | Reins and saddle creak; rider armor shift; horse acceleration breath; sharp turn or skid; exertion snort; stop and settle. | 6 |
| M13–M16 | Rider light hurt; rider heavy hurt or stagger; low-health onset; knight defeated. The last is body and tack, not a horse scream. | 4 |
| M17–M20 | Mount mutation reveal; changed gait accent; mount ability activation; mount ability cast or impact. Reuse weapon behavior layers where useful. | 4 |

The mutation entries are hooks, not a commitment to any animal, mechanic or mutation count. If a playable form visibly has claws or wings, its gait should replace the hoof, not double it.

#### Weapons: 66

**PROPOSAL:** Every weapon should be identifiable by its first useful action, not by a loud death sound. Cooldown changes should be audible in the rhythm, while hits may be represented in groups. Begin with the weapon behaviors already seen in the motion test: orbiting fire axes, a fan of fire arrows, and a fire blast. The Vampire Survivors walkthrough's examples of a whip, wand and orbit illustrate the value of distinct attack textures at different volumes ([Game Design Lab audio walkthrough](https://teemo.dev/game-design/vampire-survivors/systems/audio-design-and-feedback/)).

| IDs | Proposed behavior family | Three shared cues in that family |
|---|---|---|
| W01–W03 | Melee arc | Draw or swing; close cut impact; heavy or armored contact. |
| W04–W06 | Thrust / charge-through line | Brace; passing thrust; end stop or strike. |
| W07–W09 | Single fast projectile | Loose or snap; flight only for a prominent shot; impact or deflection. |
| W10–W12 | Fan / volley | Bundle launch; broad passing hiss; representative landing cluster. |
| W13–W15 | Returning thrown weapon | Throw; turn whoosh; catch or retract. |
| W16–W18 | Orbiting weapon | Summon ring; sparse pass-by; grouped orbit contact. |
| W19–W21 | Burst / explosion | Brief ignition or wind-up; blast; falling ash or stone tail. |
| W22–W24 | Persistent ground area | Place or spill; soft active texture; expire or snuff. |
| W25–W27 | Chain jump | First strike; short jump sequence; last strike discharge. |
| W28–W30 | Sustained beam or stream | Start; restrained sustain; cutoff. |
| W31–W33 | Summon / trap | Place or summon; attack or spring; fade or break. |
| W34–W36 | Guard / repulsion | Shield rise; block or pulse; break or fade. |
| W37–W54 | Base-weapon signatures | One primary identity sound each for the 18 weapons once the roster is fixed. Use layers like iron edge, hemp bowstring, or rune tone without adding a separate sound on every impact. |
| W55–W60 | Evolution overlays | Hot flare; frost crack; storm split; holy overtone; rot or earth groan; heavy steel ring. Map the six reusable colors only after the evolutions are known. |
| W61–W66 | Fusion accents | One accent for each of the six fusions, built from both parents with an audible new note or texture. The combination should sound new even with the visuals off. |

The behavior names are options, not a list of 12 approved weapons. An evolved form keeps the recognizable attack and gains an accent on the key moment. A fusion keeps the parent identity and does not automatically play both full sets of impacts. A flame coating or an ice effect that ticks constantly should not add a sound for every damage number.

#### Regular enemies: 27

**PROPOSAL:** Share short near-field sounds by behavior, with variants by material or creature only where the difference is useful. Default ordinary footsteps, routine deaths and offscreen grunts to silent. Keep dangerous tells even if the creature dies silently. Wolcen's sound designer describes short ordinary-mob sounds, stronger elite warnings and limiting frequent attacks ([Oliver Smith on Wolcen](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem)).

| IDs | Behavior | Approach or tell | Attack or contact | Reaction or defeat |
|---|---|---|---|---|
| E01–E03 | Common foot pack | Sparse group shuffle | Cloth and steel swipe | Quiet drop, sampled only when useful |
| E04–E06 | Fast beast | Close growl or rush breath | Pounce and claws | Short skid or yelp |
| E07–E09 | Flying enemy | Wing swell when close | Dive rush | Feather, membrane or stone fall |
| E10–E12 | Armored guard | Armor brace | Shield bash or weapon clang | Plates collapse |
| E13–E15 | Heavy brute | Foot plant and inhale | Big swing or slam | Stone and body fall |
| E16–E18 | Ranged enemy | String draw or load | Loose or clear launch | Small collapse |
| E19–E21 | Caster | Rising rune or charge | Cast or pulse | Magic snaps out |
| E22–E24 | Suicidal / volatile enemy | Distinct build warning | Blast | Short debris or sizzle |
| E25–E27 | Summoner / support | Chant or rattle | Summon or buff pulse | Chant cuts out |

The raiders, gargoyle hounds and ogre-knights in the motion test offer the first three test sounds: pack movement, a close rush and a heavy tell. The behavior types do not fix the final enemy roster.

#### Bosses and elites: 24

**PROPOSAL:** Create separate warnings for very different player responses, but share the cue recipes across the roster. Allow a capstone boss in each landscape one identity sound. A dangerous arena-wide attack gets a distinct wind-up and visible warning, not just loudness at impact. This follows the published pattern of elite pre-attack sounds in Wolcen and the boss or elite arrival horns described by Lone Survivors ([Oliver Smith on Wolcen](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem), [Lone Survivors patch notes](https://steamdb.info/patchnotes/25721822/)).

| IDs | Named cues | Count |
|---|---|---:|
| B01–B03 | Elite arrival; boss gate or arrival; arena closes or opens for engagement. | 3 |
| B04–B06 | Charge warning; charge follow-through; stop or wall collision. | 3 |
| B07–B09 | Ground slam warning; ground slam strike; wave tail. | 3 |
| B10–B12 | Targeted volley warning; volley release; hazardous arrival. | 3 |
| B13–B15 | Summon or teleport tell; return or summons emerge; phase-change or enrage cue. | 3 |
| B16–B18 | Vulnerable or staggered; elite defeat; boss defeat and release of arena pressure. | 3 |
| B19–B24 | Six capstone signature calls, one per landscape. Examples: ruined bell; sand rasp; bog roar; the other three follow their chosen bosses. | 6 |

Do not attach a separate bed or a full sonic identity to every working-range elite. Test the boss warning over the worst fight, with the music on, before choosing its final tone.

#### Pickups: 12

**PROPOSAL:** Make XP a soft, short strike on glass or muted metal; make coins drier, and healing rounder. The goal is to hear the first catch and the mass sweep without hearing hundreds of little coins. Rising collections have a shipped example in Lone Survivors, and Brotato's alternate pickup setting is a reminder to plan for fatigue ([Lone Survivors patch notes](https://steamdb.info/patchnotes/25721822/), [Blobfish patch notes](https://steamcommunity.com/games/1942280/announcements/detail/3328747612262322174)).

| IDs | Named cues | Count |
|---|---|---:|
| P01–P04 | Small XP; large XP; XP cluster or catch; XP magnet onset. | 4 |
| P05–P08 | Coin or gold; gold bundle; heal pickup; big heal. | 4 |
| P09–P12 | Rare find or equipment; temporary boon pickup; chest drops; breakable or cache cracks. | 4 |

Pickups beyond XP, coins and chests are possible cue slots, not promises of feature types. Trigger the XP sound on collection, not on a gem merely starting to move.

#### Interface: 14

**PROPOSAL:** Use restrained parchment, leather and little iron sounds in menus. Separate normal navigation from acceptance and errors, and do not make mouse players hear a sound for every pass over a control. Provide separate control over the loudness of important sound groups ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/basic/)).

| IDs | Named cues | Count |
|---|---|---:|
| U01–U05 | Keyboard or controller focus step; click or tap; accept; back; denied or unavailable. | 5 |
| U06–U10 | Menu or panel open; close; tab switch; pause; resume. | 5 |
| U11–U14 | Equip item; unequip item; purchase or upgrade confirmed; new unlock or objective notice. | 4 |

#### Level-up, chest and run milestones: 12

**PROPOSAL:** Make cards and ordinary chests fast and satisfying. Set the level-up cue where cards appear, and the selection answer where one commits. Give rare rewards more space, not more delay. Galante's distinction between the animation and the jingle, and his work to make the two match, is the model for timing, not for copying the gambling sound ([Luca Galante interview in Android Police](https://www.androidpolice.com/vampire-survivors-developer-interview/)).

| IDs | Named cues | Count |
|---|---|---:|
| R01–R04 | Start of run sting; meaningful wave change; level-up rise into cards; card committed. | 4 |
| R05–R08 | Card reroll if used; chest latch; standard chest reveal; rare chest reveal. | 4 |
| R09–R12 | Weapon evolution reveal; weapon fusion reveal; run cleared; run failed or results revealed. | 4 |

A chest drop and a reveal are intentionally different. Use a small motif shared by XP, card and chest so they feel like related rewards. Do not replay the full fanfare for every queued level; extra cards can use a shorter bed or just the selection response.

#### Landscape ambience: 18

**PROPOSAL:** Give each landscape one quiet repeating background and two sparse local events. Three rows follow shown reference scenes; the final three are placeholders to replace with Brandon's chosen locations. Reuse these sounds across levels in a landscape, with different blends or omissions. Halls of Torment's developer describes underscoring the ambience of each world; the examples below make the environment legible even with the Music slider down ([Paul Lawitzki on Xbox Wire](https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/)).

| IDs | Landscape | Main bed and two occasional cues |
|---|---|---|
| A01–A03 | Sunlit castle ruins | Courtyard wind; distant rook; stone grit or creaking shutter. |
| A04–A06 | Desert at sunset | Dry crosswind; sand skitter; distant pebble clatter. |
| A07–A09 | Swamp | Wet reeds and low air; water suck or bubble; far night creature. |
| A10–A12 | Placeholder: woodland | Steady canopy wind; twig break; distant owl. |
| A13–A15 | Placeholder: frozen pass | High thin wind; ice strain; snow slough from rock. |
| A16–A18 | Placeholder: catacomb | Low draft; spaced drip; loose stone or chain. |

Use no call in the ambience that can be mistaken for an enemy warning. A weather or crowd loop should fade down as pressure rises, then become audible again after the fight.

### What plays on a crowded screen

**PROPOSAL:** Put sound selection between the fight and the mixer. Gameplay reports what happened; the sound system chooses which events merit a voice, meaning one playing instance. Group repeated hits across nearby enemies before starting audio. Choose by danger, distance from the rider and audibility. Keep analytics counts by cue and suppression reason so a silent attack can be diagnosed without guessing. This applies the published practice from [Wolcen's sound designer](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem), [TaleWorlds](https://moddocs.bannerlord.com/audio-modding/audio-modding-systems/) and [Wwise](https://www.audiokinetic.com/library/2026.1.4_9341/?source=Help&id=managing_priority).

| Priority | Protect or limit | Proposed rule |
|---|---|---|
| Critical danger | Player hurt and defeat, imminent attack tells, critical health | Keep these centered or only gently panned. Reserve playback space; evict a quiet routine clip if needed. Collapse duplicate tells for the same imminent hazard, not distinct hazards. Heavy hurt replaces light hurt within the same cluster. |
| Active reward and UI | Card reveal and confirm, chest drop or opening, evolution or fusion, results, input confirmation | Protect rare rewards and positive input responses. While a paused reward menu is visible, do not let old attack or hit sounds run underneath it. Queue other large rewards rather than stack their stings. |
| Readable attack | First launch or swing, armored deflection, selected heavy hit | Start with the first cue of a volley and one grouped landing, not every arrow. Select one contact for an orbit burst; cap repeated little flames or ice pulses. |
| Common reward | XP and coin trails, regular heal | Play the first arrival promptly; bucket the rest of a dense sweep. Use a limited ascending XP pattern, a separate catch cue for a large cluster, and reset to the lowest note after a short gap. |
| Background | Ordinary deaths and footsteps, weapon hum, ambience | Silence routine distant events. Use one bed for a crowd sector or ongoing effect when it conveys something; kill or fade it before it can mask a tell. Stop loops when their owner disappears or a run ends. |

**PROPOSAL: Audition settings, not decided limits.** Try one or two simultaneous copies per repeated clip family and an initial 80 to 120 ms grouping window for common hits and XP. During that window, take the nearest or most important impact, and make a dense hit group sound fuller by choosing a different take, not by summing every event. Trial a 24-effect-voice pool, with four of those unavailable to routine sounds, plus separately managed music. Compare with a lower and a higher pool on real phones. The right counts are UNKNOWN until varied builds and devices are tested. The published evidence for using both timing and concurrency controls is [FMOD's Event Macros](https://fmod.com/docs/studio/event-macro-controls-reference.html).

**PROPOSAL: Variation.** Make two to four swappable takes for the busiest hooves, hits and currency cues and avoid the same take twice in a row. Try no more than about a semitone of random pitch on natural repeats at first. Use a deliberately rising short XP sequence instead of random pitch for pickup chains. Keep boss warning and level-up motifs stable so the player recognizes the event immediately. This is a design use of the range control described by the [Wwise Randomizer](https://www.audiokinetic.com/en/public-library/2021.1.14_8108/?source=Help&id=randomizer_view) and the repeat attacks described by [Oliver Smith](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem).

**PROPOSAL: Duck only when the player needs to hear something.** When the card screen opens, a boss warns, or the knight takes a heavy hit, briefly reduce the music, room sound and routine combat, starting with an audition of about 3 to 6 dB of reduction. A decibel is a unit for change in sound level. Make the fade short and the recovery a little slower. Use the strongest active reduction, not a sum of reductions, when cues overlap. Do not duck for every gem or attack. If an important cue still cannot be heard on a phone speaker, edit its tone rather than keep boosting it. Wwise exposes duck amount and fade controls, and Hexany reports using ducking in a scene with heavy weapon and enemy activity ([Wwise Auto-Ducking](https://www.audiokinetic.com/library/edge/?source=Help&id=auto_ducking_tab), [Hexany Audio on Audiokinetic](https://www.audiokinetic.com/fr/blog/men-in-black-galactic-getaway/)).

**PROPOSAL: Controls.** Provide Master, Music, Effects and Ambience sliders, a Pickup level or Soft/Standard/Off setting, and an optional quiet mix. Tie critical events to screen tells, visible status or clear reward animation. Use restrained side placement and a centered mix for critical cues; check small speakers and mono, which combines left and right. This follows [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/basic/) and addresses published individual examples of discomfort and pickup repetition ([Death Must Die launch feedback](https://steamcommunity.com/app/2334730/discussions/0/3954784199576552299/?ctp=2), [Blobfish patch notes](https://steamcommunity.com/games/1942280/announcements/detail/3328747612262322174)).

### How many tracks, and when they play

**PROPOSAL:** Use **10 themes and six optional intensity layers**, for 10 full tracks and up to 16 music files in the planned layered form. An intensity layer is a separately mixed part, such as drums, that plays in time over the main track. If appropriate matched layers are not available, ship the theme-only plan and let boss transitions and brief reward dips do the work instead. The six main stage tracks serve the landscapes rather than all 60 levels individually. Halls of Torment is a precedent for giving locations their own mood and raising intensity within one track; the shared boss track plus last-boss exception preserves that escalation without needing six additional boss scores ([Paul Lawitzki on Xbox Wire](https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/), [Chronicon: Survivors official soundtrack](https://music.apple.com/us/album/chronicon-survivors-official-game-soundtrack/1761989809)).

| Tracks | Where to play | Proposed sound |
|---|---|---|
| 1: Title and keep | Main menu, map, camp or between-run loadout. | Low strings and a lone plucked motif that can return at the end. |
| 1: Castle ruins | All stage runs in the castle landscape when a major boss is not active. | Worn bell, bowed note, marching pulse introduced gradually. |
| 1: Desert | All stage runs in the desert outside major bosses. | Open space, low frame drum and plucked string. |
| 1: Swamp | All stage runs in the swamp outside major bosses. | Low reed, airy drone, irregular spare percussion. |
| 3: Remaining landscapes | One for each pending location. | Give each a different lead instrument or rhythm; keep the same musical world. |
| 1: Shared major boss | Major arena encounters across landscapes; not every elite. | Bell or horn attack, tight pulse and space for warnings. |
| 1: Final capstone | One top-tier final encounter if the run structure includes one; otherwise the last landscape's capstone. | A darker or fuller version of the title motif, not just more volume. |
| 1: Aftermath | Results and longer post-run reading. | Low, reflective resolution that can work after either success or failure. |
| Up to 6 layers | One optional matched addition for each landscape theme. | Bowed rhythm, drums or another part entered at a phrase boundary, not a full new tune. |

**PROPOSAL: Playback changes.** Begin each field with a light base arrangement. Bring in its intensity part on a meaningful late pressure phase; let it stay rather than react to quick enemy-count spikes. Let elites use a short warning horn while keeping the stage music. Crossfade into a major boss track after its arrival tells, then back to the current stage state after defeat. Plan the cue at a natural musical transition where practical; do not make a real danger warning wait on a beat. During level-up, duck and hold the score; for an important chest, leave more room for the sting. Recovery should not restart the track. Halls of Torment documents music rising during play, and Lone Survivors explicitly changed boss transitions to crossfades ([Paul Lawitzki on Xbox Wire](https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/), [Lone Survivors patch notes](https://steamdb.info/patchnotes/25721822/)).

### How the browser and app should load it

- **PROPOSAL: One shared audio system.** Use one Web Audio context for the game. Give music, ambience, routine effects and important effects their own controls. Route the effects through named channels for adjustment. Use one decoded buffer per clip and create a fresh source only after a play has been accepted. This suits the buffer and gain controls described by [MDN Web Audio Best Practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) and [MDN AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode).
- **PROPOSAL: Unlock through Play.** First load has no sound until the user clicks or taps Play or enables audio. Attempt the unlock in that input handler. If playback remains blocked, the game still starts and shows Enable Sound rather than pretending audio is on. Do not rely on a prior site visit or a quiet autoplay trick. See the [Chrome autoplay policy](https://developer.chrome.com/blog/autoplay/) and [MDN autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).
- **PROPOSAL: Save masters, deliver small files.** Keep WAV or FLAC originals. Try mono clips for short placed sounds, stereo where music and ambience need width. Start with MP3 for broad delivery and compare WAV/FLAC for especially short, timing-sensitive cues; test Ogg Opus only where the target runtime decodes it or a fallback exists. Try a short decoded loop with explicit loop points whenever streaming produces a seam. Don't assume splitting two independent streaming elements will keep layers locked. See [MDN audio codecs](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs) and [MDN AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode).
- **PROPOSAL: Load in groups.** Load essential UI, hoof, player hurt, warning, reward and starting weapon cues first. Ahead of a fight load only its landscape and active encounter sounds; fetch optional music while the stage loads. Avoid decoding every long track into memory. Stream full tracks where seams and transitions pass tests. If matched intensity layers are needed, consider a short aligned pair in memory, with a shared starting time. Bundle shipping audio as local files in the wrapped app and verify the installed game can run with no network. See [MDN Web Audio Best Practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) and [MDN decodeAudioData](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData).
- **PROPOSAL: Pause and return safely.** Pause on backgrounding, suspend or fade audio, and discard stale combat events. On resume check actual audio state; if still blocked, let the next player gesture restore it. Test tab switches, screen lock, calls or interruptions, Bluetooth or headphones reconnecting, volume controls and repeat pause/resume. Test in iOS Safari and Chrome for Android, then in both installed wrappers. See [MDN AudioContext state](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state), [MDN Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), and [Capacitor App API](https://capacitorjs.com/docs/apis/app).
- **PROPOSAL: Make the assets traceable.** For each found effect, record cue ID, asset title, creator, URL, downloaded terms, selected licence, modifications and credit text. Prefer CC0 or clear commercial embedded-use terms. If a chosen effect has an added-rights restriction or uncertain provenance, switch assets or get a direct grant rather than guessing about store packaging. Keep restricted pack files out of public source archives and downloads as loose effects. Brandon handles his own music choices and their licensing; this register recommendation does not ask him to revisit music he supplies. The records are useful if asked for proof ([Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/), [Sonniss GDC bundle licence](https://sonniss.com/gdc-bundle-license/), [Google Play intellectual-property policy](https://support.google.com/googleplay/android-developer/answer/9888072)).

### What to test before committing the full cue list

**PROPOSAL:** Use the castle motion test as a starting scene for an audio trial, not as game code. Build one example per pressure type: a moving horse, orbit, volley, blast, XP sweep, level-up and chest, plus one heavy warning and hurt cue. Test calm and late pressure profiles, holding the same scene replay so differences are in the sound rules. Compare raw vs grouped hits and two pickup patterns, then use the better version in a run-length listen. Smith describes settling the mix by testing in game and adjusting it, not from the asset browser alone ([Oliver Smith on Wolcen](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem)).

| Test | What would count as a useful result |
|---|---|
| Simultaneous danger and reward | The player can identify the urgent tell even over a mass gem sweep; large rewards are distinct from damage and warnings. |
| One weapon vs a full build | A volley or orbit is recognizable when first gained. Adding attacks makes the fight feel bigger, not just louder and harder to read. |
| Quiet vs dense fight | No clipping, stale impact bursts or loops left hanging. The mixer log matches the intended choices, and peak active voices and frame-time change can be measured. |
| Phone speaker, mono and headphones | Player hurt, charge, chest drop and level-up remain distinct at ordinary volume. No attack depends on bass or hard left or right placement to be understood. |
| First load, failed audio and foregrounding | The game can be played without sound, restores sound when requested, and does not run two copies of the track after resuming. |
| Muted and low sensory setting | Warnings and pickups still have visual confirmation; important information survives reduced sound. |

**PROPOSAL: No generated audio needed to start.** Use original layered recordings or cleared libraries now. ElevenLabs is an option only if Brandon later provides a project credit budget. Then use it for a few distinctive accents that are hard to find, such as a changed-mount breath, a capstone call or a fusion reveal, not the whole library. No credits are assumed and no generation is planned without that approval.

## 3. The choices only Brandon can answer

- **Sound of the knight:** Mostly grounded hoof and steel with magic accents, or overtly supernatural from the opening scene? Recommend grounded first. A future mount change then has a clear contrast.
- **Chest ceremony:** Quick opening on ordinary finds and a rare flourish, or a full fanfare for every chest? Recommend quick ordinary openings. A rare evolution or fusion is more memorable when it has a sound that is not heard on every chest.
- **Music shape:** One theme per landscape with optional intensity when matched versions are available, or a flat theme throughout each run with boss-only switches? Recommend the first, with the second as the reliable fallback for a track without a matched part.
