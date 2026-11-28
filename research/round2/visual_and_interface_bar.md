# Visual finish and interface bar

Research and proposals for Top-Down Roguelike (working title). Written Nov 27, 2026 (Mountain Time) for the planning team. Labels: MEASURED = tested or counted directly; STATED = a named source says it (wikis, guides, reviews and forum posts are STATED); UNKNOWN = not tested or no reliable source found. Brandon's words appear only inside quotation marks, dated Nov 27, 2026. Section 1 holds research findings; Section 2 holds proposals with reasons. Nothing in Section 2 is decided until Brandon says so.

Brandon's bar (STATED by him, Nov 27, 2026): "The user experience and the user interface has to be super tasteful and Modern and feel like a AAA video game. The graphics themselves have to look amazing much better than the typical games you see in this genre think like Diablo immortal and he look really good!" and "The particle affects the animations all the weapons have to be fun and look good." He also said (Nov 27, 2026): "our rouge lite game has finished the over overall looking feel of the game and it's looking really good. I'm happy where it is." The goal below is to raise finish, lighting, motion and interface craft without replacing the approved medieval look.

---

## Section 1: Findings

### 1.1 What makes Diablo Immortal and Diablo IV look and feel premium

Plain terms: physically based rendering (PBR) means materials are authored with values for how rough, smooth or metallic they are so light reacts consistently across scenes. Hitstop is a tiny pause (a few hundredths of a second) when a heavy attack lands so hits feel weighty.

- **Focused lighting and shadows:** Blizzard's graphics team for Diablo IV explained that they chose a smaller set of visual features and polished them deeply rather than chasing every effect, pairing PBR materials with layered static and dynamic shadows plus volumetric dusty air light (STATED, [Wowhead summary of Blizzard's graphics blog](https://www.wowhead.com/diablo-4/news/peeling-back-the-varnish-the-graphics-of-diablo-4-blog-released-333334)). In Diablo Immortal, NetEase engine programmer Hao Wu described rebuilding the mobile lighting and shadow pipeline specifically so outdoor wilderness scenes could hold multiple dynamic lights and shadows within phone memory and power limits (STATED, [GDC Vault 2023](https://www.gdcvault.com/play/1029299/Rendering-Lights-and-Shadows-on)). On supported Android phones, Diablo Immortal also uses Vulkan ray queries for real-time reflections on water and metal while skipping very rough surfaces whose reflections contribute little (STATED, [Android Developers](https://developer.android.com/stories/games/diablo-raytracing)).
- **Painterly colour and grounded contrast:** Diablo IV lead lighting artist Sean Murphy described an internal pillar called Old Master's Influence, aiming for naturalistic colours and a classical painterly style inspired in part by Rembrandt and Remington's nocturnals; he also showed two dungeons built from identical tiles that looked distinct through themed props and lighting (STATED, [Game Developer](https://www.gamedeveloper.com/design/designing-the-gameplay-and-aesthetic-of-i-diablo-iv-i-)).
- **Camera height hides simple models:** IGN praised Diablo Immortal's overhead art direction and distinct environments (such as dark cemetery, scorching desert and lava hellscape) plus sound design despite the detail missing from its character models up close (STATED, [IGN Diablo Immortal review](https://www.ign.com/articles/diablo-immortal-review)).
- **Layered effects and hit feel:** JangaFX's Diablo III fire recreation uses three layered scrolling noise textures and alpha-composite blending (keeping a dark backing behind bright fire so overlapping effects do not wash out to solid white) (STATED, [JangaFX](https://jangafx.com/insights/diablo-3-vfx-experiments)). For impact weight, Game Dev Cheat Sheet suggests trying a 50 to 100 ms pause on hit while continuing to read and buffer input, tuning whether particles continue alongside knockback and sound separately (STATED, [Game Dev Cheat Sheet](https://gamedev-cheatsheet.com/concepts/hit-stop/)).
- **What reviewers criticise:** IGN criticised Diablo Immortal for low-detail character models in close-up cutscenes, frequent crashes on a 9th-generation iPad, slideshow frame rates during crowded world events, missing animation frames on some non-player characters, and an auto-navigation button that drifted near combat skills and caused accidental casts (STATED, [IGN review](https://www.ign.com/articles/diablo-immortal-review)). TechRadar criticised crowded town screens and a left-side quest log that extended down into the thumb steering zone (STATED, [TechRadar](https://www.techradar.com/news/ive-played-diablo-immortal-how-blizzards-dark-action-rpg-plays-on-smartphones)).

### 1.2 Diablo Immortal on phones and iPad

| Device or topic | What Diablo Immortal does and what players report (STATED) | Source |
|---|---|---|
| Phone controls | STATED in TechRadar's iPhone 12 Pro closed-alpha trial: a floating directional pad on the left, attack and skill buttons on the right; hold an ability to aim using the ground indicator (such as an arrow, cone or lane), then release to fire. | [TechRadar](https://www.techradar.com/news/ive-played-diablo-immortal-how-blizzards-dark-action-rpg-plays-on-smartphones) |
| Customisation and display | Settings let players resize the UI, reposition skill buttons and movement pad, pick warm or cool picture modes, choose 30 or 60 fps, and check a device-stress meter (with a battery-drain warning at 60 fps). | [iMore iOS review](https://www.imore.com/diablo-immortal-ios-review) |
| iPad strengths | Reviewers preferred touch play on iPad because the larger display keeps thumbs clear of the centre of combat; one iPad player reported that a PS4 controller worked. | [IGN](https://www.ign.com/articles/diablo-immortal-review), [r/DiabloImmortal](https://www.reddit.com/r/DiabloImmortal/comments/zoknpi/ipad_problems/) |
| iPad complaints | Players repeatedly complained that the iPad's squarer 4:3 screen proportion crops the left and right edges of the battlefield compared with wide phones, making the view feel zoomed in, and that skill buttons sit too high. | [r/DiabloImmortal UI rework](https://www.reddit.com/r/DiabloImmortal/comments/10rdf7w/ipad_ui_rework_needed/), [r/DiabloImmortal iPad problems](https://www.reddit.com/r/DiabloImmortal/comments/zoknpi/ipad_problems/) |
| Apple guidance | Apple's game guidelines explicitly instruct games to adapt cleanly across 19.5:9 phones, 16:10 screens and 4:3 iPads using dynamic constraints and safe areas rather than fixed cropped layouts. | [Apple HIG, Designing for Games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games/) |

### 1.3 What a browser and wrapped app can render today

Plain terms: WebGL 2 is the mature browser graphics interface; WebGPU is its newer replacement that talks more directly to modern phone and computer graphics chips. WKWebView is Apple's built-in web view used by wrapped iOS apps such as Capacitor. A draw call is one instruction sent to the graphics chip to draw a batch of shapes or sprites.

| Platform | WebGPU status (STATED) | WebGL 2 fallback and known limits | Source |
|---|---|---|---|
| Desktop Chrome and Edge | Introduced WebGPU in version 113 on eligible Windows (Direct3D 12), macOS and ChromeOS configurations. | PROPOSAL: probe the device and explicitly provide a WebGL 2 rendering path. | [web.dev](https://web.dev/blog/webgpu-supported-major-browsers) |
| Desktop Firefox | Shipped WebGPU on Windows in 141, on Apple Silicon with macOS Tahoe 26 in 145, and on all supported Apple Silicon macOS versions in 147. | Check Stable separately from Nightly and flagged configurations; use WebGL 2 if it is available and WebGPU initialization fails. | [web.dev](https://web.dev/blog/webgpu-supported-major-browsers), [Firefox 147 release notes](https://www.firefox.com/en-US/firefox/147.0/releasenotes/), [W3C Implementation Status](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status) |
| Safari on Mac, iPhone, iPad | Shipped WebGPU in Safari 26.0 on macOS, iOS, iPadOS and visionOS; WebKit says it maps better to modern hardware and Metal. | On older supported devices, use WebGL 2 only if initialization succeeds; the PixiJS 3D beta documents fallback when initialized to prefer WebGPU. | [WebKit Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), [W3C Implementation Status](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status), [PixiJS 3D blog](https://pixijs.com/blog/pixi-3d-open-beta) |
| Android Chrome | Began shipping WebGPU in 121 on supported Android 12+ devices (Arm, Qualcomm and Intel); Chrome 139 added Imagination GPUs on Android 16+. | Probe the actual device rather than assuming WebGPU or WebGL 2 is available. | [web.dev](https://web.dev/blog/webgpu-supported-major-browsers), [W3C Implementation Status](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status) |
| Wrapped iOS app (WKWebView) | An Apple forum reply says Safari feature flags do not carry into WKWebView and points to the iOS 26 beta where WebGPU is enabled by default. UNKNOWN: the graphics path, memory behavior and recovery in our actual Capacitor builds and target devices. | Cross Mini App reports that iOS may terminate the WKWebView graphics process under memory pressure without a WebGL context-lost event (leaving a black screen while JavaScript keeps running). | [Apple Developer Forums](https://developer.apple.com/forums/thread/770862), [Cross Mini App](https://crossminiapp.com/en/blog/webview-render-lag-runtime) |

- **Reported iPhone GPU process memory ceiling:** In Anderson Mancini's Endurance Racing case study, iPhone WebKit GPU-process kills appeared at roughly 300 to 305 MB; a Mac WKWebView profiling harness run with the phone profile suggested about 1.1 MB per retained shader module in that setup (STATED, [Anderson Mancini](https://andersonmancini.dev/blog/endurance-racing-iphone-gpu-memory)). UNKNOWN: our actual device limits and memory peaks. PROPOSAL: measure peak process memory and loss recovery on target phones.
- **Draw calls and batching:** PixiJS 8 automatically batches sprites sharing packed texture sheets (up to 16 textures per batch depending on hardware), but alternating blend modes or mixing normal sprites with glowing sprites breaks batching and multiplies draw calls (STATED, [PixiJS 8 Performance Tips](https://pixijs.com/8.x/guides/concepts/performance-tips)).
- **Thermal throttling and real phone fps:** UNKNOWN for our game with 300 enemies and ACE2 lighting on real iPhones, iPads and Android phones until tested on physical devices.
- **Published high-finish browser examples:** PixiJS's open showcase features Nightward (a moonlit survival game with six auto-firing weapons, lit billboard sprites, cast shadows, bloom, tilt-shift and fog running in WebGPU with WebGL 2 fallback) and Mach 2 (a 3D runner with a crisp 2D HUD on computer or phone) (STATED, [PixiJS 3D blog](https://pixijs.com/blog/pixi-3d-open-beta)). PlayCanvas showcases Seemore (an ARM mobile WebGL tech demo using compressed textures and interpolated lightmaps) and Fields of Fury (a fast multiplayer browser shooter with full animation and effects) (STATED, [PlayCanvas Explore](https://playcanvas.com/explore)).

### 1.4 High-finish techniques for top-down horde games

| Technique | Plain explanation | What it buys | What it costs | Source (STATED) |
|---|---|---|---|---|
| Pre-rendered 3D sprites | Build and animate a 3D model, then export flat 2D picture frames. | Smooth, consistent angles and lighting while keeping gameplay in 2D (a player thread notes Hades uses pre-rendered 3D sprites on a 2D gameplay plane). | Texture memory grows with frame count; swapping gear live needs extra sheets or layers (exact cost UNKNOWN until packed). | [r/HadesTheGame thread](https://www.reddit.com/r/HadesTheGame/comments/nq64c8/how_are_hitboxes_programmed_in_hades_game_which/) |
| Normal-mapped 2D sprites | Pair each sprite with a hidden surface-angle map so dynamic lights catch ridges. | Gives flat sprites 3D-like directional lighting under fire and spell lights. | Enabling lighting changes the shader and breaks sprite batching (STATED, Phaser); exact texture overhead and phone frame cost are UNKNOWN. | [Phaser 4 Lighting](https://phaser.io/news/2026/05/phaser-4-dynamic-lighting), [Godot 2D lighting docs](https://docs.godotengine.org/en/latest/tutorials/2d/2d_lights_and_shadows.html) |
| Sprite batching and instancing | Pack many sprites onto one image sheet and draw them in grouped GPU commands. | Reduces draw calls when sprites share textures and blend modes (our separate cloud-browser test recorded 300 enemies in 14 draw calls). | Requires grouping objects by texture sheet and blend mode; real mobile draw-call and frame costs are UNKNOWN. | [PixiJS 8 Performance Tips](https://pixijs.com/8.x/guides/concepts/performance-tips); MEASURED in `research/motion-test/README.md` |
| Soft shadows and light map | Draw blurred ground shadows and a half-size light layer multiplied over the scene. | Grounds every figure to the floor and lets fire light nearby foes (Godot documents 2D lights and shadows; tested in our ACE2 cloud-browser prototype). | Extra off-screen pass; real mobile fill-rate and frame cost are UNKNOWN. | [Godot 2D lighting docs](https://docs.godotengine.org/en/latest/tutorials/2d/2d_lights_and_shadows.html); MEASURED in `research/motion-test/README.md` |
| Bloom and colour grading | Full-screen glow on bright pixels plus a colour tint curve. | Unifies colours and makes fire, holy and storm spells feel luminous. | PixiJS recommends minimizing filters; exact mobile frame and battery cost are UNKNOWN. | [PixiJS 8 Performance Tips](https://pixijs.com/8.x/guides/concepts/performance-tips) |
| Layered scrolling particles | Combine three moving noise textures and a shape mask with dark-rimmed alpha-composite blending. | Organic fire, smoke and magic that avoid a stiff repeating loop. | Custom shader work and tuning so overlapping spells do not blow out to white; mobile cost UNKNOWN. | [JangaFX Diablo 3 VFX](https://jangafx.com/insights/diablo-3-vfx-experiments) |
| Flipbook effects | Play a short sequence of hand-painted or rendered effect frames (PROPOSAL: trial short loops). | Rich painterly explosions and slashes without complex live simulations. | Repeating patterns show if used alone; optimal frame count and mobile cost are UNKNOWN. | [JangaFX Diablo 3 VFX](https://jangafx.com/insights/diablo-3-vfx-experiments) |
| Additive light sprites | Place soft glowing sprites over attacks instead of true dynamic lights. | Simple glow for projectiles and blasts (Godot documents additive Sprite2D lighting). | Cannot cast shadows; exact phone frame cost is UNKNOWN. | [Godot 2D lighting docs](https://docs.godotengine.org/en/latest/tutorials/2d/2d_lights_and_shadows.html) |
| Screen-space distortion | Slightly warp the image behind a blast wave or heat shimmer (PROPOSAL: optional localized use). | Sells heavy impacts, lightning snaps and fire heat. | Extra rendering passes and mobile GPU cost are UNKNOWN until tested. | UNKNOWN exact PixiJS mobile cost; STATED method in [JangaFX](https://jangafx.com/insights/diablo-3-vfx-experiments) |

### 1.5 Producing about 20 cosmetic armour looks for a top-down knight

Brandon said (STATED by him, Nov 27, 2026) he is open to "like 20" cosmetic player looks with different armour bought with earned game currency, while noting interface skins "might be kind of weird". Four technical paths can deliver about 20 armour looks on a browser and wrapped phone build:

| Method | Plain explanation | Files and phone memory cost | Trade-off at gameplay zoom |
|---|---|---|---|
| Full sprite sheet per armour set | Draw or pre-render a complete rider animation sheet for each of the 20 sets (rider separated from mount). | MEASURED from `research/motion-test/art/ACE/knight_0.png`: 159,002 PNG bytes and 622x337x4 = 838,456 raw RGBA bytes per frame. ASSUMED at 6 to 12 identical-size frames per set: 20 sets hold ~19.1 to 38.2 MB of PNG data before packing, and the single equipped set needs ~5.0 to 10.1 MB of raw RGBA storage before mips and overhead (actual packed download and phone GPU memory UNKNOWN). | Highest painterly polish and zero seam issues, with 20 distinct silhouettes; highest art production effort. |
| Modular swapped parts | Separate the rider into 3 to 4 synced layers (base body, helmet/crest, cloak, shoulders) and mix parts at runtime. | Packed download size and runtime GPU overhead are UNKNOWN until tested (adds 2 to 4 extra sprite draws per frame for the single player). | Lets fewer base silhouettes and part swaps combine into 20+ looks cleanly, though shadows across layers must align carefully. |
| Dye and colour-mask shader | Pair distinct armour silhouettes with an RGBA variation-mask sheet (up to 4 independent dye zones per sprite: plate, trim, cloak, crest) recoloured by a shader (STATED, [GameDev Stack Exchange](https://gamedev.stackexchange.com/questions/143547/how-to-make-a-palette-swap-shader-that-works-withn-non-pixel-art-sprites)), or a 1D colour lookup table for indexed palettes (STATED, [MonoGame Docs](https://docs.monogame.net/articles/tutorials/advanced/2d_shaders/06_color_swap_effect/index.html)). | ASSUMED at 6 to 12 frames per shape: a full-size RGBA mask adds another ~5.0 to 10.1 MB of raw RGBA storage (~10.1 to 20.1 MB total for the equipped rider before packing/overhead); packed download and phone GPU memory are UNKNOWN until tested. | Recommended mix (10 shapes + 10 reusable dyes = 20 items, up to 110 combinations) or leaner PROPOSAL alternative (5 shapes x 4 curated themes = 20 fixed looks); pure dye swaps without silhouette changes feel thin from above. |
| Real-time 3D knight over 2D world | Render the knight as a live 3D model inside a `View3D` layer over the 2D battlefield (supported on WebGPU and WebGL 2 in PixiJS 3D, STATED, [PixiJS 3D blog](https://pixijs.com/blog/pixi-3d-open-beta)). | Packed mesh download size, GPU memory, shader compile cost and thermal impact inside Capacitor WKWebView are UNKNOWN until tested on a phone. | Smooth 360-degree turning and easy gear swaps, but matching ACE2's hand-inked painterly look so the rider does not look plastic next to 2D foes is difficult. |

### 1.6 What makes a game interface read as modern and AAA

- **Restraint and clear hierarchy:** A practitioner guide recommends showing only what the player needs this second during combat and uses a two-second reading exercise for the top three priorities (STATED, [Game UI Design Guide](https://www.uichallenges.design/guides/game-ui-design)). The Game UI Database is a reference library cataloguing 1,489 games, 61,545 screens and 2,350 videos by material, shape, transition and layout pattern (STATED, [Game UI Database](https://www.gameuidatabase.com/)).
- **Legible typography and contrast:** Apple recommends a 17 pt default text size (11 pt minimum) on iOS and iPadOS and 13 pt default on macOS, with clear contrast over busy gameplay (STATED, [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/designing-for-games/)). The practitioner guide targets at least 4.5:1 contrast for body text and 3:1 for large labels, using a backplate, subtle shadow or outline over live action and never conveying meaning by colour alone (STATED, [Game UI Design Guide](https://www.uichallenges.design/guides/game-ui-design)).
- **Fast feedback and disciplined motion:** The practitioner guide suggests responding to presses, hovers or selections within about 100 ms with visual motion plus sound, keeping toast notices visible for 2 to 5 seconds, avoiding large high-contrast flashes in the 3 to 50 Hz range, and respecting reduced-motion settings (STATED, [Game UI Design Guide](https://www.uichallenges.design/guides/game-ui-design)).
- **Input parity across touch, mouse and controller:** Apple's HIG explicitly calls for at least 44x44 pt hit targets for iOS touch interaction (despite displaying a 28x28 pt general minimum in its layout table) and clear adaptation across touch, mouse/keyboard and controllers with visible focus, consistent cancel buttons and live glyph prompts (STATED, [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/designing-for-games/), [Game UI Design Guide](https://www.uichallenges.design/guides/game-ui-design)).

---

## Section 2: Proposals

Every item below is a PROPOSAL for Brandon to review, not a decision.

### 2.1 Written finish bar (seven areas)

PROPOSAL: Judge every milestone screenshot and 10-second clip against these seven checklists. Reason: turns Brandon's high-level AAA and Diablo Immortal bar into concrete pass-fail checks that both Brandon and automated visual review can verify.

#### 1. Knight, cosmetic armour and mounts
- Silhouette reads in under half a second inside 300 enemies, with crisp contrast between cloak, steel armour and mount coat.
- Cosmetic armour sets stay recognisable from the high top-down camera by changing the big upper shapes (helmet crest, horns or crown, broad shoulder pauldrons, cloak cut and hem, and metal finish) rather than tiny chest details invisible at 128 px height.
- Rider cosmetics and mount mutations never fight for the same pixels: armour sits on the upper rider silhouette while every mutation sits on the mount or the ground around it (only mount tack, barding, hooves, ground trails or body tint change, never the rider).
- Hooves kick up landscape-matched dust, snow or mud puffs synced to the stride, and ground contact shadows sit firmly under all four hooves.
- Below the bar: stiff sliding horse, floating feet, 20 armour sets that look like minor flat colour tints from above, or rider colours that vanish under mount mutation glows.

#### 2. Enemies
- Every enemy type in a landscape has a distinct silhouette, size tier (small hound, medium raider, tall elite, towering lord) and value contrast against the floor.
- Regular foes show slight stride phase offsets so a crowd of 50 raiders does not march in lockstep like clones.
- Elites and lords carry clear visual hierarchy (scale, ornate armour or banner, rim highlight, readable wind-up pose before heavy attacks).
- Damage lands visibly: brief hit-flash, knockback stagger and directional spark or impact mark.
- Below the bar: identical cloned sprites moving in sync, enemies blending into ground rubble, or hits that feel like walking through paper.

#### 3. Ground and landscapes
- Tile repetition is broken up with hand-placed decals (cracks, grass tufts, puddles, scorch marks) and layered props so no mirror seam shows on screen.
- Tall ruins, pillars and trees depth-sort properly or fade cleanly when the knight rides behind them, and small brush tramples smoothly without snagging.
- Subtle ambient life moves in the scene (drifting dust or embers, swaying banners, water shimmer) without competing with combat effects.
- Each of the 6 landscapes has its own light temperature and value range while keeping the playable floor lower in contrast than characters and projectiles.
- Below the bar: visible mirror-tiling seams, flat painted rocks that characters walk over awkwardly, or noisy floors that hide pickups and enemies.

#### 4. Weapon effects
- Every weapon has three visible phases: wind-up or launch, active travel with a smooth trail (curved ribbons for orbits, crisp cores for projectiles), and impact burst with brief ground residue.
- Base, evolved and fused forms escalate clearly in silhouette and layering, not only in scale or brightness.
- Overlapping weapons stay legible through dark-rimmed alpha-composite cores and controlled transparency.
- Major impacts trigger a local light pulse on the ground and nearby foes.
- Below the bar: blocky flat streaks, single-frame pop-in blasts, or blinding white overlap that hides the knight.

#### 5. Mutation effects
- Each element owns one home layer on the mount so stacked lines never draw in the same place (matching `weapons_relics_mutations_v2.md` section 5): Steel (Ironclad) owns armour parts, Fire (Emberborn) the ground fire trail behind the mount, Frost (Rimeborn) icy hoofprints, Storm (Stormborn) sparks around the legs, Holy (Haloed) a halo ring on the ground, and Blight (Blightborn) body tint and drip (only the highest line tints the body).
- At most three mutation lines show at once (the three highest counts), drawn on the mount or the ground around it under enemies, gems and chests, and never on the knight's armour.
- Mutation trails stay below the brightness of enemy danger telegraphs and fade with the effect brightness setting.
- Below the bar: simple colour-tint swaps on the horse, or stacked auras that turn the knight into an unreadable glowing blob.

#### 6. Deaths by element
- Each element plays a short death beat matching Brandon's approved direction and `weapons_relics_mutations_v2.md` section 7: Steel staggers and falls with a short 0.5 s blood spray (no pools; grey dust and metal sparks when blood is off); Fire blackens and falls to a small ash heap with embers (~2 s); Frost freezes solid and shatters into glinting ice shards (~1.5 s); Storm (new PROPOSAL, not in Brandon's original list) locks rigid with arcs then collapses smoking into a scorch outline (~1.5 s); Holy cracks with light and rises as warm gold motes (~1 s); Blight melts down into green-black sludge leaving a small fading stain (~1.5 s, never reading as a pool).
- Ground leftovers draw under gems and are capped on screen (oldest fades first) so 50 simultaneous kills look dramatic without hiding pickups or live threats.
- Below the bar: every enemy using the same generic squash-and-fade regardless of weapon, or lingering gore pools.

#### 7. Interface
- Combat HUD occupies less than 12% of the screen area, sits cleanly inside safe areas on phone and iPad, and never blocks thumb steering.
- One cohesive mature medieval material language (dark iron, matte slate, crisp gold and crimson accents) runs across title, HUD, level-up cards, pause and results.
- Typography stays sharp and readable at arm's length on a phone and on a 4:3 iPad without cropping the battlefield.
- Every hover, tap, card reveal and chest beat responds in under 100 ms with restrained easing and matched sound.
- Below the bar: default browser fonts, mismatched icon art styles, tiny unreadable stats, or cropped iPad edges.

### 2.2 Gap list: current look and motion test vs the bar

What I inspected directly (MEASURED from `PLAN.md`, `references/drafts/round-2/` stills A1, ACE1 and Close Look, and `research/motion-test/` stills 01, 02, 04 plus `src/game.js` and `src/styles.js`):

| Area | Already in repo (MEASURED in repo files/prototype) | Missing to reach the finish bar |
|---|---|---|
| Overall look and lighting | Round 2 ACE1 establishes the painterly medieval tone and proportions (design assessment). MEASURED in the repository's 300-enemy desktop cloud software-renderer test (ACE2): 14 draw calls, with cast silhouette shadows, half-res warm light map, hoof dust, scorch marks, embers, smoke and gem glints. UNKNOWN on physical devices. | Figures are lit uniformly as flat cards with no selective normal maps or rim highlights on the knight, elites and lords. |
| Character and enemy motion | Knight has 6 gallop frames; raider, hound and ogre have 4 walk frames each; 60 ms hit flash and axe knockback exist in `game.js`. | Single-axis left/right flips only; no attack wind-up animations; no lord boss animations; one generic 0.2 s squash-and-fade death. |
| Ground and props | Brightened sunlit ruins ground (`ground_bright.jpg`) is used under the ACE2 light map. | 2x2 mirrored tiling shows visible symmetry seams; flat painted rocks lack depth-sorting; no swaying grass, water shimmer or drifting ambient motes. |
| Weapon effects | Orbiting flaming axes, fire-arrow fan and 6-frame explosion flipbook are implemented in PixiJS. | Orbiting axe trails are short segmented stamps instead of ACE1's smooth curved ribbon; arrows read as wide yellow bars; no hitstop or shockwave ring. |
| Mutations, danger and UI | None yet (explicitly out of scope for the throwaway motion test). | Zero mount mutations, zero elemental death types, zero enemy danger telegraphs, zero audio, and zero game UI beyond a debug readout. |

What I could not see (UNKNOWN):
- The 60 fps motion test video clips (50 to 95 MB each, delivered in chat and not stored in the repo).
- Real frame rate, temperature, GPU memory footprint and touch responsiveness on a physical iPhone, iPad and Android phone (the repo only measured software WebGL on a 2-core cloud machine).

### 2.3 Effects language and visual budgets

PROPOSAL: Give every element a locked colour, shape and motion signature so 6 weapons and 300 enemies stay readable, and reserve one unmistakable look for enemy danger. Reason: late-run visual clutter is a recurring concern in this genre (found in `genre_tone_researcher.md` and `ui_ux_menu_researcher.md`), and pairing colour with distinct shapes supports colour-blind players (1.6).

| Element | Core colour and rim | Dominant shape | Motion signature | Death beat |
|---|---|---|---|---|
| Steel | Cool silver core, dark iron edge, brief warm sparks | Sharp arcs, straight chevrons, clean slash crescents | Snappy sweep with brief hitstop | Staggers and falls; short 0.5 s blood spray (dust and sparks if blood is off) |
| Fire | Bright gold-white core, deep orange-crimson outer flame | Billowing tongues, curved ribbons, ragged embers | Rising turbulent flicker and warm ground scorch | Blackens and collapses to a small ash heap with embers (~2 s) |
| Frost | Pale ice-white core, crisp glacier cyan edge | Faceted crystals, geometric hex rings, jagged shards | Brittle snap, brief freeze frame, sharp shatter | Freezes solid and shatters into glinting ice shards (~1.5 s) |
| Storm | Electric white-blue core, violet-indigo halo | Jagged forked bolts, crackling arcs, tight rings | Instantaneous zig-zag flash with brief after-spark | Locks rigid with arcs, collapses smoking into a scorch outline (~1.5 s) |
| Holy | Soft cream-gold core, burnished amber rim | Sunbursts, halos, clean vertical beams and runes | Smooth radiant bloom and upward drift | Cracks with light and rises as warm gold motes (~1 s) |
| Blight | Sickly chartreuse-green core, deep bog-violet shadow | Dripping globules, curling miasma rings, thorny tendrils | Heavy oozing spread and clinging ground mist | Melts down into green-black sludge; small fading stain (~1.5 s) |

- **Player effect budgets (PROPOSAL):** Keep continuous weapon auras and trails at 45 to 65% opacity, draw player ground effects under enemies and pickups, ban full-screen white flashes (use local ground light pulses only, staying below 3 flashes per second), and dim player effects automatically by 15 to 25% when more than four weapons overlap near the knight.
- **Reserved enemy danger look (PROPOSAL):** Reserve crisp magenta-crimson outlines with a high-contrast pale inner ring (never used by any of the six player elements) strictly for enemy projectiles and boss ground telegraphs, drawn above all player weapon effects. Reason: players must spot lethal boss attacks immediately even at max build.

### 2.4 Minimum animation list (drawn vs code-driven)

PROPOSAL: Keep drawn frame counts lean enough to stay well inside the reported ~300 MB iPhone WebKit GPU-process ceiling (1.3; our actual device ceiling is UNKNOWN), and add tactile weight in code so every unit feels alive.

| Actor | Drawn animations (minimum) | Code-driven approaches (memory impact UNKNOWN) |
|---|---|---|
| Knight (rider) | 6-frame gallop ride (seated torso/cape), 4-frame weapon swing/cast upper-body overlay, 2-frame hurt recoil | Subtle forward lean at top speed, cape/plume sway, directional tilt into turns, hitstop freeze on heavy crits |
| Mount (each of 6) | 6-frame gallop, 4-frame idle breath (loadout/pause), 4-frame charge surge | Banking tilt on turns, gallop squash-and-stretch on burst, hoof dust/spark emitters synced to stride, 4 mutation attach points (head, chest, flanks, tail) |
| Regular enemy | 4-frame walk/run, 3-frame attack wind-up and strike (for ranged or lunging types) | Randomised stride phase, white hit-flash (50 ms), directional knockback squash, elemental death shader/particles |
| Elite enemy | 6-frame walk, 4-frame wind-up + strike, 3-frame stagger | Subtle rim-light pulse, heavier camera shake on slam, scaled-up elemental death burst |
| Landscape Lord (boss) | 6-frame march, 4-frame melee cleave, 4-frame telegraph charge/cast, 4-frame enrage/phase shift, 6-frame defeat sequence | Telegraph ground fill rings, 80 ms hitstop on boss break, local shockwave ring, dedicated victory dust/light dissolve |

Facing note (PROPOSAL): Start with left/right mirrored sprites plus slight code tilt for regular hordes to protect atlas memory, and test 4-direction or 8-direction pre-rendered sprites for the knight and lords if hardware testing leaves GPU memory headroom.

Armour production recommendation (PROPOSAL, aligned with `unlocks_and_replay.md`; final shape count is Brandon's call): Render the rider, held starting weapon and mount as separate layers so sets never multiply across mounts or weapons. Recommended mix: 10 armour shapes (1 free base crimson + 6 landscape sets + 3 deed-only prestige sets) plus 10 reusable RGBA mask dyes (6 element + 4 finish) = 20 collectible items (19 earned, up to 110 wearable combinations). PROPOSAL, alternative: 5 armour shapes x 4 curated dye themes = 20 fixed looks (about half the painting). MEASURED sample-based arithmetic (`knight_0.png`: 159,002 PNG bytes; 838,456 raw RGBA bytes) ASSUMED at 12 rider frames per shape per drawn direction (6 gallop + 4 swing overlay + 2 hurt, mirrored): recommended = 9 new shapes x 12 = 108 painted frames plus 10 x 12 = 120 mask frames (~19.1 MB PNG payload before masks); alternative = 4 x 12 = 48 painted plus 60 mask frames (~9.5 MB PNG payload before masks). Only the 1 equipped shape loads into memory (~10.1 MB raw RGBA for 12 frames, or ~20.1 MB if a full-size RGBA mask also loads, before packing and overhead); multiplying by 4 or 8 applies only to assets authored for 4 or 8 directions. Actual packaged bytes, phone memory and production hours are UNKNOWN until tested.

### 2.5 Interface style proposal

PROPOSAL: Pair modern AAA restraint (clean spacing, fast readable typography, smooth 150 to 250 ms easing) with mature medieval materials, building on the screen map in `ui_ux_menu_researcher.md` without repeating its layout rules.

- **Typography:** Two fonts only. A sharp chiseled serif (such as Cinzel or Cormorant proportions) strictly for titles, boss banners and card names, paired with a clean modern humanist sans-serif with tabular numerals for timers, damage numbers, stats and card descriptions. Minimum 17 pt equivalent on iPhone and iPad, backed by a subtle dark drop-shadow or slate plate for 4.5:1 contrast.
- **Panels and icons:** Dark brushed iron frames with fine bevelled gold-bronze hairlines and matte charcoal-slate fills (about 85% opacity so the lit world subtly breathes behind menus). Every weapon, relic and mutation icon shares one painterly style with a clear silhouette, elemental rim colour and corner shape mark.
- **Motion timings:** Hover and tap response under 80 ms (subtle metallic highlight and 2% scale settle); card screen entrance 220 ms ease-out with staggered card reveal (60 ms apart) and a 300 ms accidental-tap guard; chest and evolution reveals skippable after the first time. All decorative motion stops when reduced-motion is enabled.
- **Card screen:** Three tall dark-slate banners framed in rarity metal (iron, silver, gold, heraldic crimson) with large painted icon, crisp name, level pips, one short plain-English effect line showing exact numbers, and a bottom evolution or mutation synergy badge. A slim current-build strip sits above the cards so players never have to pause to check their slots.
- **In-run display across phone, iPad and computer:** Keep the knight slightly above vertical centre in phone portrait so the lower 40% is a clean floating thumb zone. On iPad (4:3), zoom the camera slightly wider so the horizontal field of view matches 16:9 phones and computers instead of cropping the sides like Diablo Immortal (1.2), and anchor HUD clusters tightly to safe-area corners with comfortable thumb reach for optional gallop-charge or pause buttons. On computer, scale HUD to 90% and swap keyboard or controller glyphs automatically on last input used.
- **Three things to avoid:** Never use glossy cartoon mobile-casino banners, red notification dots or bouncing buttons; never let text panels or quest logs overlap the left thumb steering zone (TechRadar's Diablo Immortal complaint, 1.1); never put thin ornate serif fonts on small stat numbers. PROPOSAL: also skip unlockable interface skins (Brandon said on Nov 27, 2026 that the interface idea "might be kind of weird") and keep one unmistakable AAA interface look while putting cosmetic variety into rider armour, mounts, card frames, a heraldry banner on the results screen and titles (matching `unlocks_and_replay.md`).

### 2.6 Reference round proposal before the build

PROPOSAL: Run five focused, coded reference rounds in the locked ACE look so Brandon chooses every high-risk visual pillar before build code begins. (No round limit is implied; Brandon can add, combine or skip any round.)

| Proposed round | Coded options to show Brandon | What it settles |
|---|---|---|
| UI Kit and HUD | UI1 (dark iron + warm gold), UI2 (weathered slate + crimson wax seals), UI3 (minimalist dark obsidian + fine parchment lines), each shown on 16:9 desktop, 4:3 iPad and 9:16 phone frames | Overall AAA interface direction, type pairing, icon framing and safe-area spacing |
| Level-Up Card Screen | CA1, CA2, CA3 matching the picked UI direction, showing a base weapon, an evolution-ready weapon and a mount mutation indicator | Card readability, rarity framing, number clarity and build-strip placement |
| Elemental Effects Sheet | FX1 (Steel + Fire + Frost), FX2 (Storm + Holy + Blight), plus FX-DANGER (enemy attack telegraph palette) over ACE2 ground | Colour separation, dark-rimmed clarity and enemy danger contrast |
| Six Cosmetic Mounts and Sample Mutations | MO1 to MO6 (six candidate animals at gameplay zoom plus close look) and MU1 to MU3 (one mount showing Fire, Frost and stacked Fire+Storm mutations) | Mount silhouettes, rider fit and how stacked mutations read at gameplay size |
| Cosmetic Armour Families | AR1 to AR5 (coded silhouette studies showing big top-down shape differences such as helmet crest, broad shoulders or cloak cut, placeholder examples only since Brandon picks every look) plus sample mask-dye previews at gameplay zoom | Confirms how the recommended 10-shape + 10-dye mix (or 5-shape alternative) stays distinct from above without cluttering mount mutations |

### 2.7 What is UNKNOWN and questions only Brandon can answer

UNKNOWN until tested on real hardware:
- Whether Capacitor's WKWebView on Brandon's iPhone and iPad runs WebGPU by default or falls back to WebGL 2, and the real frame rate, device temperature and GPU memory footprint with 300 enemies plus ACE2 lighting.
- Whether selective normal-map lighting on the knight and lords holds 60 fps on older iPhones without exceeding batching budgets.
- Exact asset load time, dye-mask quality on painterly 2D sprites, and GPU memory overhead of swapping between 10 armour shapes + 10 mask dyes (or the 5-shape alternative) versus a real-time 3D knight layer on a phone.

Questions only Brandon can answer:
1. **Visual lock:** Is ACE2 (ACE1's painterly figures and dynamic weapon light on the brighter sunlit ground) the target look for all six landscapes, or should flat style A stay open? Recommendation: lock ACE2 as the target because it already delivers the lit-world depth you want while staying bright and readable.
2. **iPad camera framing:** On iPad's 4:3 screen, should the camera show the same horizontal battlefield width as wide phones and computers (with slightly more vertical view above and below), rather than zooming in and cropping the sides? Recommendation: yes, match horizontal width so iPad play feels spacious rather than cramped.
3. **First visual reference round next:** Which of the five proposed reference sets (UI Kit, Card Screen, Elemental Effects Sheet, Six Mounts, or Cosmetic Armour Families) do you want to see first? Recommendation: start with the UI Kit and Card Screen together so the AAA interface bar is locked early.
