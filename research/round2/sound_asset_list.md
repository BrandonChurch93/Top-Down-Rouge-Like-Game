# Sound asset list and credit gate

STATED (Brandon, Nov 27, 2026): "You're 11 lab credits is very generous. I'm not opposed to it but we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need." UNKNOWN: His numeric cap is not set. MEASURED: Zero ElevenLabs calls and zero credits spent on this plan.

A cue is a named moment or way of building its sound, not necessarily a new recording. A take is one candidate performance; a request may return several takes. A one-shot plays once; a loop is a clip designed to repeat. A capstone is the final major fight in a landscape.

## Findings

- STATED: ElevenCreative lists 200 credits per generation with automatic length and 40 credits per second when length is set; the capability documentation also lists 40 credits per second for set length. The product guide says website and API settings can differ, including how many sounds the request makes; prompt wording is not a billing input ([ElevenCreative pricing](https://elevenlabs.io/pricing), [Sound Effects capability documentation](https://elevenlabs.io/docs/overview/capabilities/sound-effects), [Sound Effects product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects)).
- STATED: One web Generate click returns four variations; the separately documented API, a programmatic way to request audio, returns one audio file per request. The maximum is 30 seconds; the overview lists a 0.1-second minimum but the API endpoint specifies 0.5 seconds, so the minimum is not consistent across these pages ([Sound Effects product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects), [capability documentation](https://elevenlabs.io/docs/overview/capabilities/sound-effects), [Create sound effect endpoint](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert)).
- STATED: The web Looping toggle aims to blend the end back into the beginning; repeating a clip can last longer than 30 seconds, but it does not make the generated file longer. The product guide shows MP3 at 44.1 kHz and WAV at 48 kHz; the sound-effects product table lists Free as MP3 only and Starter, Creator and Pro as MP3 plus WAV, and the capability guide limits WAV to non-loops. Here kHz is thousands of audio samples per second ([Sound Effects product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects), [Sound Effects plan table](https://elevenlabs.io/sound-effects), [capability documentation](https://elevenlabs.io/docs/overview/capabilities/sound-effects)).
- STATED: API format rules differ from web downloads. The endpoint lists MP3 as its default, 192 kbps MP3 from Creator upward and 44.1 kHz WAV or PCM from Pro upward; kbps is thousands of bits per second, and PCM is uncompressed digital audio. Do not infer an account's enabled export formats from a different tool surface ([Create sound effect endpoint](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert)).
- STATED: Free is noncommercial; paid subscription terms allow commercial use subject to the terms and prohibited-use policy. The product's plan table names Starter, Creator and Pro as commercial, and its FAQ calls paid-account commercial use royalty-free. Enterprise terms are custom; do not assume the free plan is cleared for this release merely because players will not pay ([ElevenLabs Terms of Use](https://elevenlabs.io/terms-of-use), [Sound Effects plan table and FAQ](https://elevenlabs.io/sound-effects), [ElevenCreative pricing](https://elevenlabs.io/pricing)).
- STATED: AI Alleyway reports a Nov 1, 2026 web test costing 40 credits for four 3-second clips, 133 for four 10-second loops, and 67 for an automatic-length request. The first two examples differ from the published 120 and 400 at the set-length rate, and the auto example differs from the published 200 ([AI Alleyway web test](https://aialleyway.com/elevenlabs-sound-effects/), [ElevenCreative pricing](https://elevenlabs.io/pricing)).
- STATED: Ran This reports a Nov 11, 2026 Free-plan API test with 25 sounds: fixed length cost 10 credits per second, automatic length 50 per call. Its theory that the gap reflects one API output versus four web variations is not verified by that test, and its account was not Brandon's ([Ran This API test](https://ranthis.com/guides/elevenlabs-sound-effects), [Sound Effects product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects)).
- UNKNOWN: The real charge on Brandon's account is unknown until one authorized call is measured. A measured first call can verify that exact plan, model, tool, loop setting and duration, not every other configuration. No reported discount is a budget input.
- STATED: ElevenLabs recommends concise descriptions for basic effects and concrete words for the action, setting, atmosphere and performance; for multi-part effects, state the sequence of events. Its product guide recommends generating individual sounds and combining them in an audio editor for best results. Higher prompt influence makes the result follow the words more closely; the web default is 30% and the prompt limit is 450 characters ([Sound Effects capability and prompting guide](https://elevenlabs.io/docs/overview/capabilities/sound-effects), [Sound Effects product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects)).

### Browser and phone constraints

- STATED: Web Audio works well for short decoded samples held in memory; the decoder needs a whole file and resamples it to the audio engine's rate. A browser audio element can stream long tracks. MP3 is broadly supported; a decoded Web Audio source can use explicit points that mark where a clip repeats ([MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [MDN decoding](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData), [MDN codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs), [MDN loop points](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode)).
- STATED: Audible playback can need a tap or click; iOS Safari can interrupt audio after leaving the page or locking the screen, and Capacitor's phone app wrapper exposes resume and app state events ([MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [Chrome autoplay policy](https://developer.chrome.com/blog/autoplay/), [MDN audio interruptions](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state), [Capacitor app state](https://capacitorjs.com/docs/apis/app)).
- PROPOSAL: Decode the short effects for the loaded scene only, make common cues mono (one channel), and keep stereo (two channels) only when location beds or music benefit. Save original downloads, prefer a WAV master for non-loops when allowed, and test the encoded delivery file. Try MP3 for broad playback and a pre-cut decoded loop with an explicit repeat point where the original MP3's repeat clicks. Stream the supplied score rather than unpacking it all into memory.
- PROPOSAL: Unlock on Play, recover via a fresh tap if needed, and drop queued attacks on resume. Bundle shipping effects for installed offline play. Check iPhone and iPad Safari, Chrome on Android, and both installed apps, including iPad upright and sideways. Heavy cues need an audible middle range and a screen warning; no cue is the only signal.
- UNKNOWN: Supported devices' actual memory limits, interruptions and repeat-point behavior until measured in the game's final build. Whether events remain distinct on a small speaker is an ear check, not a waveform check.

## Source split

PROPOSAL: Use the free route for real materials and reusable shapes: an existing sample, an edit or a recipe assembled from several samples, with no new paid output. Pay only for a distinctive attack, warning, creature call, transition, altered mount or place texture where stock doesn't supply a convincing single identity and an approved free recipe cannot meet the brief. The split is a sourcing plan, not evidence of a library audition or that no sample exists. If a free match passes first, ask to retire the paid row rather than generate it anyway.

MEASURED: These counts cover each of the 193 original cue IDs once. The 49 paid candidates would be 49 calls for one complete first pass. The other 144 are free-library cues or local recipes. The additions, choices and auditions are PROPOSALS, not assets already made.

| Cue group | Free | Paid candidates | Why a paid candidate is here |
|---|---:|---:|---|
| Knight and mount (M) | 16 | 4 | Hooks for the transformation that use the normal riding sounds as a base. |
| Weapons (W) | 36 | 30 | Individual attack identity, color overlays shared by three evolutions each, and paired fusion identities. |
| Regular enemies (E) | 26 | 1 | One urgent rising warning shape, not a new sound for every enemy. |
| Elites and bosses (B) | 16 | 8 | Two distinct dodge warnings plus six encounter identities. |
| Pickups (P) | 12 | 0 | Use quiet touch textures and one locally pitched motif instead of many custom jingles. |
| Interface (U) | 14 | 0 | Reuse stock material; menus should not compete with the battle. |
| Cards, chests and milestones (R) | 8 | 4 | Reward transitions that need their sound to turn with the animation. |
| Landscape ambience (A) | 16 | 2 | Textured beds for two scenes where a plain recording would leave out the space. |
| Total | 144 | 49 | 193 cue IDs; final selected takes and layers can differ in file count. |

## First-pass generation list

PROPOSAL: The order is beds (steady backgrounds), then key events, then secondary sounds. Within each group, put must before should before could. Filter by the approved tier before spending, then preserve the order among selected rows. A row is one generation request, not four paid requests if the web app returns four candidates.

PROPOSAL: Use the set duration and the row's loop setting. Start in private web Sound Effects with SFX v3 and 30% influence; keep prompt enhancement off if offered so the entered text matches the ledger. The two price columns compare whole-request 200-credit auto pricing and set length at 40 credits a second; they are alternatives, not a sum. Auto is a comparison, not the default, because clip length matters.

### Acceptance codes used in every row

- PROPOSAL M (machine checks common to all rows): Verify the saved clip decodes, check its length and channels, measure peak and loudness on the decoded source and delivery file, flag clipping (flattened peaks or samples hitting the digital ceiling), and limit delivery peak to at most −1 dBTP. dBTP measures the estimated highest peak, including between samples. Never use gain reduction to hide clipping already present in a source.
- PROPOSAL S (M plus short one-shot): The duration tolerance for the delivery file is ±0.05 seconds. At a −50 dBFS silence threshold, flag more than 35 ms at the head or 120 ms at the tail; dBFS measures level relative to the digital ceiling, and ms means thousandths of a second. Measure RMS, an average-level reading, on the strongest 250 ms window and target −26 to −16 dBFS after offline gain; routinely repeated sounds can be quieter in the game's mix. The two edges should not click; a repeat seam is not applicable.
- PROPOSAL T (M plus longer one-shot): Duration tolerance is ±0.10 seconds; flag more than 60 ms head silence or 220 ms tail silence at −50 dBFS. Target strongest 400 ms RMS of −26 to −16 dBFS after offline gain. Keep any intended decay rather than hard cutting it; a repeat seam is not applicable.
- PROPOSAL L (M plus loop): Duration tolerance is ±0.10 seconds. Target full-file RMS of −38 to −25 dBFS after offline gain; flag more than 60 ms silence at either end at −60 dBFS. Render three repeats of the delivered file and flag a sample jump at the join if it exceeds the 99th percentile of ordinary sample-to-sample changes in that channel; also flag a jump over 3 dB between adjacent 50 ms RMS windows straddling the join. Make a short overlapping fade locally and test again if needed.
- PROPOSAL: Trim dead air, apply gain or repair a loop join offline before requesting a new take. Recheck decoded length, peak, active sound and join after every edit. Record any exception against the cue, not a quiet relaxation of the whole table.
- UNKNOWN: The AI cannot hear. A machine pass is not acceptance. The final column tells Brandon what to judge in a listening pack and in play; only he can confirm fit, fatigue, tone, unwanted voice or music, and an audible loop join.

### Ambient beds

| No. / cue ID | Cue name | Where it plays | Length (s) | Loop or one-shot | Exact prompt text | Auto credits | Set-length credits | Priority | Acceptance |
|---|---|---|---:|---|---|---:|---:|---|---|
| 01 / A01 | Castle courtyard hollow wind | Under castle runs | 8 | Loop | Steady wind under a ruined stone arch, gentle airy mids with a faint hollow stone resonance and fine dry grit. Even texture without a gust, beat, animal call, steps, voice or music. | 200 | 320 | Must | L; ear: A ruined space, not a storm or warning; no repeated swell or audible join. |
| 02 / A16 | Catacomb buried draft (location placeholder) | Under catacomb runs, only if chosen | 10 | Loop | Steady underground draft moving through long stone passages, close powdery air with a faint smooth tunnel resonance. Even texture, no drips, steps, voices, music, or sudden movement. | 200 | 400 | Could | L; ear: Below ground, not a bass note; quiet join and no warning-like sounds. |

### Key events and attacks

| No. / cue ID | Cue name | Where it plays | Length (s) | Loop or one-shot | Exact prompt text | Auto credits | Set-length credits | Priority | Acceptance |
|---|---|---|---:|---|---|---:|---:|---|---|
| 03 / B04 | Charge warning | Boss plants feet before a line rush | 0.8 | One-shot | Two close low leather tension creaks followed immediately by a short rising breath through a battered iron slit, ending before any impact. Dry, no speech or music. | 200 | 32 | Must | S; ear: Readable forward rush; distinct from a slam. |
| 04 / B07 | Ground slam warning | Boss lifts up before an area strike | 1.0 | One-shot | A close hollow stone suck, then a rising granular vibration under heavy rock, a sudden dry cutoff. Warning only, no impact, voice or music. | 200 | 40 | Must | S; ear: Reads as ground danger, not forward rush or an impact already landed. |
| 05 / B19 | Castle capstone call | At the castle capstone arrival | 1.6 | One-shot | A single cracked bronze bell struck from inside a ruined tower, immediate hard clang and a split hollow ring that fades into grit. No melody, voice or extra hits. | 200 | 64 | Must | T; ear: Castle authority; not loot, metal pickup or an ordinary block. |
| 06 / E22 | Volatile enemy build warning | Before a volatile enemy explodes | 0.9 | One-shot | A tight ascending fizz under a hard shell with three fast dry ticks gathering into a sharp cutoff. Warning only, no bang, speech or music. | 200 | 36 | Must | S; ear: Urgent without sounding like chest or XP; does not need exact ticks. |
| 07 / R03 | Level-up rise | As upgrade cards appear | 1.1 | One-shot | A brief dry parchment lift with a rising soft brushed-glass shimmer that lands on one muted bright tap. Warm and restrained, no talking, percussion rhythm or fanfare. | 200 | 44 | Must | T; ear: Card arrival reads instantly, not a danger alarm or a casino. |
| 08 / W37 | Greatsword signature | First useful sweep | 0.8 | One-shot | A very broad low rush of a heavy honed iron blade sweeping once through close air; a short dry steel shiver after the arc. No hit, clang loop, voice or music. | 200 | 32 | Must | S; ear: Weapon feels massive but leaves space for the hit. |
| 09 / W38 | Knight's Lance signature | Aimed passing thrust | 0.8 | One-shot | A stiff leather grip snaps tight and a narrow polished spear point cuts air forward into one brief bright, almost bell-like edge. Dry and fast; no collision or music. | 200 | 32 | Must | S; ear: Straight quick pressure, distinct from Greatsword width. |
| 10 / W39 | Spiked Flail signature | First orbit or spaced pass, never every contact | 1.0 | One-shot | One tight low pull of a short iron chain followed by a heavy spiked ball sweeping past with a dry gritty rattle. Midrange links, no landing, voice or music. | 200 | 40 | Must | S; ear: Orbital weight, not a sword sweep or a loose pile of chains. |
| 11 / W40 | Longbow signature | Release toward nearest target | 0.6 | One-shot | One taut hemp bowstring cracks close, with a thin cold crystalline whisper just behind the arrow leaving. No impact, dialogue or music. | 200 | 24 | Must | S; ear: String is first; frost does not cover the release. |
| 12 / W41 | Fireball signature | Lob leaves the hand toward a dense group | 0.9 | One-shot | A hot pellet of rolling air pulls free with one compact breathy pop and a curved rush of dry flame; faint ember grit. No landing blast, projectile whistle, voice or music. | 200 | 36 | Must | S; ear: The throw is readable, not mistaken for its later blast. |
| 13 / B20 | Desert capstone call | At the desert capstone arrival | 1.6 | One-shot | A brief guttural sandpaper rasp through a dry stone throat, then a falling hiss of sand on slate. Close, harsh upper mids, no intelligible voice or music. | 200 | 64 | Should | T; ear: Dry pressure rather than wind or a generic lion. |
| 14 / B21 | Swamp capstone call | At the swamp capstone arrival | 1.6 | One-shot | One low unnatural bog bellow bubbles through thick shallow water, its end swallowed by wet reeds. Short and heavy, intelligible words and music absent. | 200 | 64 | Should | T; ear: An animal-shaped menace, distinct from the ambient creature call. |
| 15 / R08 | Rare chest reveal | On the rare-chest flash | 1.6 | One-shot | A single dull old-bronze release that blooms into a broad soft bright glass shimmer, settling quickly under a single low warm thud. No jackpot rhythm, coin shower, voice or music. | 200 | 64 | Should | T; ear: Rarer than the ordinary chest but quick and dignified. |
| 16 / R11 | Run cleared | When the clear result locks | 1.8 | One-shot | One low blunt bronze ring rises into a soft warm overtone, then settles like a weight placed on oak. Brief and resolved, no tune, battle sounds or speech. | 200 | 72 | Should | T; ear: An earned end with score still audible; not a loot reveal. |
| 17 / W42 | Cinder Hatchets signature | Forward throw leaves the hand | 0.8 | One-shot | One short passing swish from a thrown heavy hatchet, edge dragging a bright hiss of dry sparks immediately after release. No wood impact, background fire, voice or music. | 200 | 32 | Should | S; ear: A sharp tossed blade, not the Fireball puff. |
| 18 / W43 | Pyre Nova signature | Ring expands outward | 1.1 | One-shot | An expanding circular sheet of flame flashes from a quick enclosed ignition into a widening dry roar, then settles fast. No blast debris, steady fire, voices or music. | 200 | 44 | Should | T; ear: Outward expansion reads without a huge bass boom. |
| 19 / W44 | Frost Horn signature | Cone comes out of the horn | 1.0 | One-shot | A single muted horn breath throws a fan of brittle ice dust ahead, ending with a soft frost hiss. Physical breath, not a trumpet tune; no voice or music. | 200 | 40 | Should | S; ear: Broad cold breath, not a horn melody or the bow hiss. |
| 20 / W45 | Rime Glaive signature | Main outward or return pass, not both every cycle | 0.9 | One-shot | A crescent blade curves past in one clean airy pass with thin ice shavings rasping along its edge, a tight reverse pull then silence. No collision, music or voice. | 200 | 36 | Should | S; ear: Motion bends; different from Longbow release. |
| 21 / W46 | Iron Bulwark signature | Shield comes up around the rider | 0.8 | One-shot | Thick hinged iron shield segments close into a protective lock with a short dull ring in leather. One closing movement, no hit, grinding loop, voice or music. | 200 | 32 | Should | S; ear: A solid defense pop, not an incoming strike. |
| 22 / W47 | Iron Snares signature | First nearby trap snaps shut | 0.7 | One-shot | Heavy spring tension releases and two forged trap jaws snap shut once with a low dry metal clack and a little soil grit. No victim sound or music. | 200 | 28 | Should | S; ear: A quick grounded bite; no pain or repeated ratchet. |
| 23 / W48 | Thunder Bell signature | First scattered lightning strike | 1.1 | One-shot | A tight cracked bell attack turns instantly into one coarse lightning split, with a short grounded metal decay. No tune, music, rain or second thunder strike. | 200 | 44 | Should | T; ear: Bell and storm both present; not the far castle arrival. |
| 24 / W49 | Rune Stones signature | First bounce with a grouped ricochet | 0.8 | One-shot | An etched hand-sized stone strikes hard slate, throwing a tiny sharp electric spit and a shorter skipping stone tap. No large rubble, repeated score notes or voice. | 200 | 32 | Should | S; ear: Stone remains the core; tiny spark makes it magical. |
| 25 / W50 | Storm Falcons signature | Falcon summon or first attack release | 1.0 | One-shot | One close strong feathered wing sweep with a bright short electrical prickle across the feathers, followed by open air. No screech, voice or music. | 200 | 40 | Should | S; ear: Bird shape without a common enemy alarm. |
| 26 / W55 | Fire evolution overlay | Fire evolutions, on the evolved attack's first key beat | 0.7 | One-shot | A fine flare of bright dry embers rising from one close enclosed heat crack, brief and clean. No large flame blast, voice or music. | 200 | 28 | Should | S; ear: Audibly hotter without drowning the parent. |
| 27 / W56 | Frost evolution overlay | Frost evolutions, on the evolved attack's first key beat | 0.7 | One-shot | One stressed little ice crystal fractures into fine bright grit with a very short cold air release. No falling glass pile, musical notes or voice. | 200 | 28 | Should | S; ear: Sharper than base frost, never like an XP pickup. |
| 28 / W57 | Storm evolution overlay | Storm evolutions, on the evolved attack's first key beat | 0.7 | One-shot | One sharp branch of static splits off a taut electric crack and vanishes into dry air. Close upper mids, no thunder roll or music. | 200 | 28 | Should | S; ear: Lightning detail without sounding like a separate attack. |
| 29 / W58 | Holy evolution overlay | Holy evolutions, on the evolved attack's first key beat | 0.7 | One-shot | One restrained warm bronze overtone brightens through a fine airy edge, then fades. No tune, choir, voice or impact. | 200 | 28 | Should | S; ear: Lift and contrast without becoming a loot chime. |
| 30 / W59 | Blight evolution overlay | Blight evolutions, on the evolved attack's first key beat | 0.7 | One-shot | A dense dry underground root tears once with a short earthy groan, ending in a damp soft rasp. No mouth, voice, splash or music. | 200 | 28 | Should | S; ear: Rot feels organic and unsettling, not gory or silly. |
| 31 / W60 | Steel evolution overlay | Steel evolutions, on the evolved attack's first key beat | 0.7 | One-shot | One compact ring from thick tempered iron, close hammer-like onset with a blunt low metallic tail. No repeated strikes, voice or music. | 200 | 28 | Should | S; ear: An earned stronger edge, not a second impact. |
| 32 / W61 | Unbroken Charge fusion accent | First lance-and-shield rush | 1.1 | One-shot | Heavy shield plates lock once into a tight leather brace, then a narrow bright spear rush breaks through with a compact new resonant edge. No collision, voice or music. | 200 | 44 | Should | T; ear: Both shield and thrust are clear, rather than two full cue stacks. |
| 33 / W62 | Stormward Snares fusion accent | First armed trap releases its storm | 1.1 | One-shot | One forged snare snaps shut in dirt and immediately releases a short cracked bell-metal spark with a bright crackling edge. No extra hits, speech or music. | 200 | 44 | Should | T; ear: Trap starts it, storm changes the bite. |
| 34 / W63 | Frostfire Maelstrom fusion accent | First circular fire and frost release | 1.3 | One-shot | A compact widening sheet of dry flame breaks into a hollow cold horn breath, then fine ice fragments hiss through the hot rim. No melody, sustained wind or voice. | 200 | 52 | Should | T; ear: Both cold cone breath and expanding fire are readable. |
| 35 / W64 | The Wild Hunt fusion accent | First coordinated falcon-and-arrow release | 1.1 | One-shot | A taut hemp string fires just as a heavy feathered wing cleaves the air; a tiny spark threads into the arrow's cold grain. Close, fast, no animal scream, voice or music. | 200 | 44 | Should | T; ear: Arrow and bird sound married, not two unrelated announcements. |
| 36 / M17 | Mount mutation reveal hook | First visible unlock or approved step reveal | 0.9 | One-shot | Close leather tack pulls against a single deep horse exhale, edged with a short quiet ripple as the gear settles into a changed shape. No neigh, melody or voice. | 200 | 36 | Should | S; ear: Conveys a physical change, distinct from rider hurt. |
| 37 / B22 | Woodland capstone call (placeholder) | At woodland capstone arrival if chosen | 1.6 | One-shot | A single hollow cracking wooden bellow, as if a huge living trunk flexes, bark splinters then the throat cuts out. No bird call, speech or music. | 200 | 64 | Could | T; ear: Living wood, not an ordinary tree falling. |
| 38 / B23 | Frozen pass capstone call (placeholder) | At frozen-pass capstone arrival if chosen | 1.6 | One-shot | A deep hollow ice-sheet stress tone rising to a sharp brittle crack, then a little crystal grit. Not a wind gust; no voice, melody or second strike. | 200 | 64 | Could | T; ear: Hear the ice bearing weight on phone speakers; not a spell trigger. |
| 39 / B24 | Catacomb capstone call (placeholder) | At catacomb capstone arrival if chosen | 1.6 | One-shot | One dry bone rasp opening into a heavy stony exhale, with a short iron grate rattle at the very end. Dark enclosed stone space, no words or music. | 200 | 64 | Could | T; ear: An arrival, not a weapon strike or a looping room sound. |
| 40 / W51 | Censer signature | Aura first forms or a sparse pulse | 1.0 | One-shot | A small swung bronze censer pulls its chain once; dry incense air swells through punched metal and leaves a soft warm resonance. No fire crackle, melody or speech. | 200 | 40 | Could | S; ear: Incense and hinged metal rather than the Flail chain. |
| 41 / W52 | Saint's Ray signature | Beam begins | 0.9 | One-shot | A narrow bright shaft of air opens with a focused glassy breath and a very short warm harmonic, then cuts cleanly. No laser sci-fi whine, choir, speech or music. | 200 | 36 | Could | S; ear: Focused holy beam without modern electronics. |
| 42 / W53 | Blight Curse signature | First chain jump | 0.8 | One-shot | A tight dried-root snap sends a quick fibrous rasp slipping sideways into a small sour bubbling pop. No voice, wet splat, music or long rumble. | 200 | 32 | Could | S; ear: Infection travelling, not slime percussion. |
| 43 / W54 | Plague Mire signature | First spill onto the ground | 1.0 | One-shot | A heavy patch of cold dark peat settles into wet soil with dull collapsing bubbles and one brief sticky suck. No splashy gore, voice or music. | 200 | 40 | Could | S; ear: Heavy poisonous earth, not healing water or comic mud. |
| 44 / W65 | Cathedral of Dawn fusion accent | First joined incense pulse and ray | 1.3 | One-shot | A swinging censer chain makes one low bronze touch, opening immediately into bright focused air with a faint warm stone-space resonance. No choir, tune, voice or laser noise. | 200 | 52 | Could | T; ear: An expansive sacred space with a clear beam, not a reward cue. |
| 45 / W66 | Comet Flail fusion accent | First fiery flail comet launch | 1.2 | One-shot | One tight iron chain rattle spins into a short round rushing fireball, then a heavy ember streak tears away from the links. Dry grit, no landing blast, voice or music. | 200 | 48 | Could | T; ear: Flail weight becomes a falling-star rush without an extra hit. |

### Secondary sounds

| No. / cue ID | Cue name | Where it plays | Length (s) | Loop or one-shot | Exact prompt text | Auto credits | Set-length credits | Priority | Acceptance |
|---|---|---|---:|---|---|---:|---:|---|---|
| 46 / M20 | Mount ability cast or impact hook | First meaningful contact or cast pulse, not damage ticks | 0.8 | One-shot | One padded hoof-driven air thud with a short gritty pressure edge and a clean decay. No roar, blade ring, creature pain, speech or music. | 200 | 32 | Should | S; ear: Supports rather than crowds the matching elemental effect. |
| 47 / R12 | Run failed | On defeat results, after rider fall | 1.8 | One-shot | A worn iron ring falls in pitch into thick dull cloth, leaving a short soft hollow air tail. Spare, no cry, thunder, music or extra strike. | 200 | 72 | Could | T; ear: Clear ending without ridicule; not confused with heavy hurt. |
| 48 / M18 | Mount changed gait hook | Sparse new-step accent, never doubled on every hoof | 0.6 | One-shot | One close hoof plants hard with restrained leather tension and a dry granular aftertouch. Small, grounded and easy to layer; no second step, music or voice. | 200 | 24 | Could | S; ear: Still riding, not a hit or a toy step. |
| 49 / M19 | Mount ability activation hook | First start of the approved persistent effect | 0.8 | One-shot | One restrained horse huff pushes through taut tack into a quick earthy airy release. Dry and close, no cry, collision, words or music. | 200 | 32 | Could | S; ear: Sounds like the mount starts it, not player hurt. |

### How names and shared cues connect

PROPOSAL: The 18 base signatures above use the revised proposed roster. An evolution is a stronger form of one weapon; keep its parent sound and add its shared element overlay on one key beat, not every hit. A fusion combines two weapons; use the six dedicated fusion accents above on the first useful action. That accent is not the same as R10, the reused chest-screen reveal.

| Shared overlay | Evolved forms using it |
|---|---|
| W55 Fire | Hellfire Barrage; Wildfire Volley; Pyre of Kings |
| W56 Frost | Bow of the Long Winter; Horn of the Long Winter; Winter's Crescent |
| W57 Storm | Doom Bell; Wyrd Stones; Storm Eagles |
| W58 Holy | Sunderlance; Thurible of Judgement; Eye of Dawn |
| W59 Blight | Morning Star of Ruin; Pestilence; Drowned Fen |
| W60 Steel | Crimson Oath; Aegis of the Last Keep; Maw of the Pit |

PROPOSAL: A mutation changes the mount. The four M rows are shared event hooks, not 24 new files. Start with the same grounded hooves and tack; vary the elemental layer and how often it plays. On later steps deepen that texture without adding a noisy new sound to every strike. Different elements can coexist; keep one chosen mount accent audible at a time when attacks pile up.

| Mutation | Proposed sound recipe, using M17 to M20 and free layers |
|---|---|
| Ironclad | Use tack reveal plus a low small plate shift; optional W60 edge on the first useful contact. |
| Emberborn | Use huff or a once-per-trail start and quiet sparks; W55 can colour the lead-in, never each burn tick. |
| Rimeborn | Swap the normal accent for a grit of ice under selected hoof plants; W56 on the first clear chill. |
| Stormborn | Keep a brief hoof spark at onset; W57 can distinguish the first arc, never every bounce. |
| Haloed | Use the short air hook on visible ring expansion; optional W58 overtone, no continuous chime bed. |
| Blightborn | Keep tack and hooves, put a damp root rasp at the first contact; use W59 sparingly. |

## Budget choices

MEASURED (arithmetic on published rates, not a billed test): A complete first pass is 49 requests at a combined 67.0 clip seconds if lengths are set. Multiply requests by 200 for the auto comparison; multiply set seconds by 40 for the requested fixed lengths. Neither model multiplies again by the four web variations ([ElevenCreative pricing](https://elevenlabs.io/pricing), [Sound Effects capability documentation](https://elevenlabs.io/docs/overview/capabilities/sound-effects), [Sound Effects product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects)).

PROPOSAL: Reserve one fifth of first-pass credits for justified retakes after the approved list is complete, rounded up to a whole credit. A credit reserve is not a promise of a specific retake count; long clips use more of the set-length reserve. These are comparison totals, not commitments or guarantees.

| Choice | First-pass requests | First pass at 200/call | First pass at 40/s | Retake reserve, auto / set | Total with reserve, auto / set |
|---|---:|---:|---:|---:|---:|
| Musts only | 11 | 2200 | 700 | 440 / 140 | 2640 / 840 |
| Musts and shoulds | 36 | 7200 | 1712 | 1440 / 343 | 8640 / 2055 |
| Everything | 49 | 9800 | 2680 | 1960 / 536 | 11760 / 3216 |

UNKNOWN: These are not rates measured on Brandon's account. PROPOSAL: If he wants to start small, pick musts only to test the knight, urgent warnings and the card rise in real play. The choice and the final numeric cap are his; no estimate authorizes spending.

## Spending and approval procedure

1. PROPOSAL: Until Brandon names this project's numeric credit cap, do not generate, even for a rate test. Confirm a plan with suitable rights, a private workspace, the tier and the cue list before starting; do not enable paid overages or buy credits on the project's behalf. Hold rows marked placeholder until their scenes are confirmed and the prompt matches the final design.
2. PROPOSAL: The first call is the first approved production row, not a throwaway. Using the same settings planned for production, capture the price shown, check the first request safely fits the cap, and read usage before and after. Isolate the call from other account activity and wait for the charge to settle. If there is no reliable upper estimate or the charge cannot be isolated, stop rather than guess. Keep the returned takes.
3. PROPOSAL: Before the next call, put the actual debit into the project ledger and compare it with the quote. Recalculate the selected tier from live quotes, not a one-duration extrapolation. If the plan or quote changes, record the difference and pause where the balance cannot cover the next call or the approved list. Do not infer the project spend from the shared account's balance.
4. PROPOSAL: One request for every approved row before any retake. Preserve all returned candidates; machine-check them, then select audible contenders with Brandon rather than paying to replace a whole batch blindly. Fix timing, gain, clicks or the repeat join locally first. Check the less critical candidates only after the priority sound in each stage is covered.
5. PROPOSAL: Make a private listening pack grouped into ambience, danger and boss, weapon and evolution, fusion, mount, and rewards. Label by cue ID and variation, include raw or minimally leveled comparisons at comparable playback levels, three joins for loops, plus short in-game examples over score and dense combat. Ask Brandon to mark keep, local edit, or reject with one note; never mark a tone as approved because the AI measured it.
6. PROPOSAL: On the second pass, retake only a rejected row with no usable sibling, after the full approved first pass, with one purposeful prompt or setting change. Never regenerate a kept sound, for more variants alone, or to fix an edit problem. Never pay to remake stock-library cues, ordinary reused layers or Brandon's supplied music. Do not repeat a failed prompt unchanged.
7. PROPOSAL: If the next request could exceed the approved cap or quota ends, stop, keep the best existing takes, list missing cue IDs and report credits used out of the cap in each spending update. Leave gaps silent in the private build or seek approval for a named free substitute; don't quietly switch sources or tiers. Record a zero-debit error attempt as well.

PROPOSAL: Ledger columns are call number, date and time in Mountain Time, cue ID, provider surface and plan, model, exact prompt and settings, quote, settled debit, running project total, approved cap, output IDs, technical results and Brandon's decision. Save the untouched download plus a separate edited delivery file and the generation record.

## Free-library sourcing and records

- STATED: K means Kenney; its Interface Sounds and Impact Sounds packs are CC0. CC0 is a public-domain dedication permitting copying, adaptation and commercial use without permission; the dedication does not clear other people's rights ([Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds), [Kenney Impact Sounds](https://kenney.nl/assets/impact-sounds), [Creative Commons CC0 deed](https://creativecommons.org/publicdomain/zero/1.0/)).
- STATED: F means Freesound; uploads there can use CC0, Attribution (CC BY), Attribution NonCommercial (CC BY-NC), or legacy Sampling+ licences ([Freesound licence FAQ](https://freesound.org/help/faq/), [Creative Commons CC0 deed](https://creativecommons.org/publicdomain/zero/1.0/)). PROPOSAL: Verify CC0 on each individual sound page rather than relying only on a search filter, and take only plausible original recordings with documented rights.
- STATED: S means the free Sonniss GDC bundles under the provider's bundle licence, not CC0. It permits edited effects embedded in commercial games without attribution, not redistribution as loose effects or in an asset kit, even after editing; the licence also restricts AI development, training or enhancement. The governing published licence is the one on the download date ([Sonniss GDC archive](https://sonniss.com/gameaudiogdc), [Sonniss GDC licence](https://sonniss.com/gdc-bundle-license/)).
- PROPOSAL: Use Sonniss only for permitted conventional editing and embedded playback after a human verifies use; do not feed its sounds to a generative tool or distribute raw or edited sounds in a listening pack, template or public repository. Prefer K/F when CC0 distribution is useful for the portfolio. Run preview listening with embedded game audio or CC0 stems.
- PROPOSAL: Register every installed source file by cue ID, creator, title, file name and hash (a digital fingerprint), source URL, exact asset licence and saved terms at download, date, edits, and required credit if any. Keep the record even for CC0. The locations below are leads, not cleared individual downloads.

### Free cue lookup

PROPOSAL: Use the same earned-currency purchase and unlock cues for weapon and cosmetic rewards; do not buy a new sound for each armour look. Keep elemental defeats restrained with stock textures or an already accepted elemental layer; there is no separate paid row for blood or for each enemy death.

#### Knight and mount

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| M01 to M03 | Hoof on stone; Hoof on hard dirt; Hoof in sand | F |
| M04 to M06 | Hoof in mud or shallow water; Hoof in snow or on ice; Hoof on timber or bridge | F |
| M07 | Reins and saddle creak | F |
| M08 | Rider armor shift | S |
| M09 to M11 | Horse acceleration breath; Sharp turn or skid; Exertion snort | F |
| M12 | Stop and settle | F |
| M13 to M14 | Rider light hurt; Rider heavy hurt or stagger | S |
| M15 | Low-health onset, damped tap plus breath | K + F |
| M16 | Knight defeated, body and tack with no horse scream | S + F |

#### Shared weapon actions

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| W01 to W03 | Melee draw or swing; Melee cut impact; Heavy armored hit | S |
| W04 to W06 | Thrust brace; Passing thrust; Thrust end strike | S |
| W07 to W08 | Projectile release; Prominent projectile flight | F |
| W09 to W11 | Projectile impact or deflection; Volley launch; Volley pass | S |
| W12 to W14 | Volley landing cluster; Returning throw; Returning turn | S |
| W15 to W17 | Returning catch; Orbit summon; Orbit pass | S |
| W18 to W20 | Grouped orbit contact; Burst wind-up; Blast | S |
| W21 | Falling ash or stone | F |
| W22 to W24 | Ground area placed; Ground area sustained; Ground area expires | S + F |
| W25 to W27 | Chain first strike; Chain jumps; Chain discharge | S + F |
| W28 to W30 | Beam start; Beam sustain; Beam cutoff | S + F |
| W31 to W33 | Trap place; Trap attack; Trap fade | S + F |
| W34 to W36 | Guard rise; Guard pulse or block; Guard breaks | S + F |

#### Regular enemies

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| E01 | Foot pack shuffle | F |
| E02 to E04 | Foot pack swipe; Foot pack fall; Beast rush | S |
| E05 to E06 | Beast pounce; Beast skid or yelp | S |
| E07 to E09 | Close wing swell; Dive rush; Winged enemy fall | F |
| E10 to E12 | Armored brace; Armored bash; Armor collapse | S |
| E13 to E15 | Brute plant and inhale; Brute swing or slam; Brute fall | S |
| E16 to E17 | Ranged enemy draw; Ranged enemy loose | F |
| E18 | Ranged enemy collapse | S |
| E19 to E21 | Caster charge; Caster pulse; Caster snaps out | S + F |
| E23 to E25 | Volatile blast; Volatile debris; Summoner chant or rattle | S |
| E26 to E27 | Summon pulse; Summoner cutout | S |

#### Elites and bosses

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| B01 to B03 | Elite arrival; Boss gate or arrival; Arena gate moves | S |
| B05 to B06 | Charge follow-through; Charge collision | S |
| B08 to B10 | Ground slam hit; Slam wave tail; Targeted volley warning | S |
| B11 to B13 | Boss volley release; Hazardous landing; Summon or teleport tell | S |
| B14 to B16 | Return or summoned emergence; Phase change; Vulnerability or stagger | S |
| B17 to B18 | Elite defeat; Boss defeat and arena release | S |

#### Pickups

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| P01 to P03 | Small XP; Large XP; XP cluster or catch | K + F |
| P04 | XP magnet onset | K + F |
| P05 to P06 | Coin; Gold bundle | F |
| P07 to P09 | Heal; Big heal; Rare find | K + F |
| P10 | Temporary boon | K + F |
| P11 to P12 | Chest drop; Cache crack | S + F |

#### Interface

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| U01 to U03 | Focus step; Click or tap; Accept | K |
| U04 to U06 | Back; Denied; Menu open | K |
| U07 to U09 | Menu close; Tab switch; Pause | K |
| U10 | Resume | K |
| U11 to U13 | Equip; Unequip; Purchase or upgrade | K + F |
| U14 | Unlock notice | K + F |

#### Cards, chests and milestones

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| R01 to R02 | Run start sting; Wave change | K + F |
| R04 to R05 | Card committed; Card reroll | K + F |
| R06 | Chest latch | F |
| R07 | Standard chest reveal | K + F |
| R09 to R10 | Evolution reveal, reusable bright reward material; Fusion reveal, paired strikes and distinct resolution | K + F |

#### Landscape ambience

| Cue | Stock search term or local recipe | First source |
|---|---|---|
| A02 to A04 | Distant rook; Stone grit or shutter; Desert crosswind | F |
| A05 to A07 | Sand skitter; Pebble clatter; Wet reeds and low air | F |
| A08 to A10 | Swamp water suck or bubble; Far night creature; Canopy wind | F |
| A11 to A13 | Twig break; Distant owl; High thin wind | F |
| A14 to A15 | Ice strain; Snow slough | F |
| A17 to A18 | Catacomb drip; Loose stone or chain | F |

## What is still open

- UNKNOWN: Actual account charge and enabled formats until the account is checked and the first authorized production call settles. Trial results do not set a cap.
- UNKNOWN: Which public-library clips fit, whether the generated clips sound right, and which optional cues actually enter play. The AI cannot hear; choose the sound in the actual scene, not from a filename or loudness number.
- PROPOSAL, Brandon's decisions: What exact credit cap do you approve, and which of the three tiers should it cover? Which capstone or location placeholders are locked before any corresponding request? At the listening gate, which candidates fit the grounded knight and mature fantasy tone, and which should be cut rather than retaken?
