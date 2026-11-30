# Hit-area practice in top-down games: what the sources say

Written by `hit_area_practice_reader` for Project Planner. Research done Mon Nov 30, 2026, about 03:17 to 03:21 MST (sandbox clock).

## How to read the labels

- MEASURED: I fetched the page and the quoted words are on it.
- STATED: a fetched page says so second hand (a player, a wiki editor, a guide writer describing a game they did not build).
- UNKNOWN: no fetched page backs it. Nothing here is filled from memory.
- "search excerpt": the words came from a search result; I did not fetch the page.
- Caution on wording: two reading routes were used. Read as raw page text (wording exact): akhmorning, Rock Paper Shotgun, GDKeys, VFX Apprentice, the League of Legends wiki pages, Game Developer, the Vampire Survivors wiki, modding notes and Steam thread, Maddy Thorson's article, the World of Warcraft GitHub discussion, makko.ai, note.com, valdemird. Read through a fetch layer that can lightly reword text (treat wording as close paraphrase, substance as reported): every Reddit thread, the Isaac, Gungeon and Limitless Survivor Steam threads, the Diablo IV forum, TV Tropes and the Touhou wiki. The Brotato comment is the one most likely reworded.

## Q1. Where the player's hit area sits, and how big it is

Games in the same view as Dusk Knight (flat ground, upright bodies):

- STATED, The Binding of Isaac: hit area is the shadow at the feet, not the sprite. "the hitbox is essentially the shadow by default" (Daemonologist) and "as soon as I figured out that it's his shadow (and enemy/bullets shadows) and not a whole sprite, everything seems fine" (UwU). https://steamcommunity.com/app/250900/discussions/0/3153076876631437305/
- STATED, The Binding of Isaac: the hit area does not grow when the sprite grows. "size ups DO NOT change the hitbox but size downs (of the whole body, not just the head) DO" (same Steam thread). Search excerpt, not fetched: the Rebirth wiki's Mega Mush page calls it a "collision circle or 'hitbox'".
- STATED, Brotato: "The player's hitbox is shaped like a circle, primarily encompassing the lower section of the character's visual representation, which includes the legs." (Twinge, answering whether the whole character must be outside a red attack area). One comment only. https://www.reddit.com/r/brotato/comments/1wjswne/hit_box_for_the_tatters/
- STATED, general advice for this view: "If you're doing an angled orthographic perspective like Binding of Isaac, you'll want to place your hitboxes around your characters' feet. That feels intuitive to players and means you can ignore collisions that pass by the character's head". https://www.reddit.com/r/gamedev/comments/15twtlr/hitboxes_in_top_down_game/
- STATED, Heroes of the Storm: "The real hitboxes in HotS are linked to the circle that appears at a character's feet, not to the character model itself." (dr4kun). https://www.reddit.com/r/heroesofthestorm/comments/a3p2ta/reminder_before_the_hitbox_sizes_change_aim_for/
- MEASURED, Final Fantasy XIV (raid guide by Oryza Mercury): "A player's position is determined by the direct center of their player model. This means that even if the player seems visually inside the AoE, they might not get hit by it." https://www.akhmorning.com/resources/raiding-fundamentals/
- STATED, Final Fantasy XIV: the point is on the ground. "The hit is a single 'dot' located at the center of your character, where their feet meet the ground." and "picture the dead center of the target circle—that's your hit registration point" (CrabCommander). https://www.reddit.com/r/ffxiv/comments/1t0fqb/question_do_tiny_lalafel_have_a_smaller_hitbox/
- MEASURED (a developer's reply, a small game): a survivors-like player asked for exactly this and the developer acknowledged it. Player XCh: "The hitbox of the player should be a small circle at the base of their feet, but it feels like I get hit when the head of my character overlaps the feet of the enemy which doesn't make sense since we're both standing. In games like this the player should be able to tell instinctively where their hitbox is." Developer Tam-Lab: "We'll take both ideas into consideration". https://steamcommunity.com/app/4438540/discussions/0/580550781202107436/

The counter-example (body, not feet):

- MEASURED, Enter the Gungeon (Rock Paper Shotgun, Dec 9, 2016, Alex Wiltshire interviewing lead Dave Crooks): "The player's collider is a macro pixel inside its art, and the bullet's is two macro pixels inside its art. So when you're hit it should look like three pixels are overlapping, a clear and evident indicator." So the collider is nearly the whole drawn body, inset by one art pixel. https://www.rockpapershotgun.com/how-enter-the-gungeon-brought-bullet-hell-to-the-dungeon-crawler
- MEASURED (page description of the official wiki; body text did not load), Enter the Gungeon: the Pilot's hitbox "starts above the pants, ends below his curl of hair and extends to either side of his head." https://enterthegungeon.fandom.com/wiki/Hitbox
- MEASURED, players disliked that choice in this view: "the devs need to set the hit zone only where the bottom of the guys feet are touching. otherwise its a 2.5d isometric game playing on 2d rules." and "determine the characters oval shadow under his body/feet is the real hitbox" (Hands, May 2016). https://steamcommunity.com/app/311690/discussions/0/364040961441615261/

Size against the drawn body:

- MEASURED, Touhou (not a ground-plane game, listed for the size habit): "In the Touhou games, the character's hitbox is a small area around the waist." and "the actual hitbox of the character is smaller than the sprite." https://en.touhouwiki.net/wiki/Hitbox
- STATED, guide numbers (makko.ai blog, no named designer): top-down body collider "50 to 70 percent of body width", "Only the footprint: roughly the bottom 20 to 30 percent of the character", "Centered on the feet"; player hurtbox "70 to 90 percent of the body collider's width". https://blog.makko.ai/2d-hitbox-size/
- MEASURED, Vampire Survivors wiki (one character): "Despite its massive appearance, Chaos' hitbox only surrounds the core in the middle of its body; therefore, it will only receive damage if enemies touch the core itself." This shows the hit area need not follow the sprite; it says "middle of its body", not feet. https://vampire.survivors.wiki/w/Chaos
- STATED, Vampire Survivors: a Steam user says the game has "rectangular hitboxes (play with Concetta to see this), with axis-aligned hitboxes". https://steamcommunity.com/app/1794680/discussions/0/3425564948157515863/
- MEASURED, Vampire Survivors data-mined modding notes: physics bodies carry `_isCircle`, `_radius` and `_size`, and there is an `OnPlayerOverlapsEnemy` callback. The notes give no player collider size or offset. https://github.com/lukeod/vampiresurvivors-modding/blob/main/physics-system.md
- UNKNOWN: the size and position of the player's collider in Vampire Survivors.
- UNKNOWN: anything about the player's hit area in Survivor.io, Halls of Torment, Hades (player), Diablo or Path of Exile. I found no page.
- Search excerpt only, Archero: guides say the "Dwarf" skill shrinks the hero and its hitbox and "Giant" enlarges both, so the hit area follows character size there.

Lean for Q1: in games of this view the hit area usually sits on the ground at the feet or shadow and is clearly smaller than the drawn body; Enter the Gungeon is the named exception (body collider) and drew complaints for it. Evidence: fair. Most of it is players and wiki editors; only Gungeon has a developer's own words, and the two baseline games are UNKNOWN on numbers.

## Q2. What decides a hit by a danger area on the floor

Centre point inside the drawn area:

- MEASURED, Final Fantasy XIV: position is "the direct center of their player model" (quote above), and "AoE indicators disappearing are the real tell for when castbar based attacks snapshot position". https://www.akhmorning.com/resources/raiding-fundamentals/
- STATED, Final Fantasy XIV: the game first tried a circle and changed it. "Initially, a character's hitbox was the inner circle around the feet when you selected yourself, and it varied with character size. After complaints, it was changed to the center point of that circle" (sconning); "Initially, avoiding AoEs was particularly difficult—you had to leave the indicator well before it vanished to avoid damage. One adjustment they made was to simplify the calculation by excluding your character's hitbox" (Virginth); "If that dot isn't within an area-of-effect, you won't be hit. This rule is consistent." (KusanagiKay). https://www.reddit.com/r/Asmongold/comments/ph0ocj/meanwhile_in_ucob_people_learn_that_your_hurtbox/
- STATED, TV Tropes on Final Fantasy XIV: "The game rigs this in your favor by having your hitbox be much smaller than what your character is, so there's some leniency in trying to avoid getting hit by AoE attacks". https://tvtropes.org/pmwiki/pmwiki.php/Main/HitboxDissonance

Player circle overlapping the area:

- STATED, World of Warcraft as rebuilt by a server-emulator developer (they add "Don't take any of this as gospel"): "All players, regardless of race, have a 1.5y CombatReach." and "Non-targeted spell range, like your typical AoE, is calculated from the center of the caster to the edge of the target's hitbox... So if you want to know how far away players must stand to be safe, look up the spell data and add 1.5y." Example given: a 10 yard ground hazard hurts out to 11.5 yards from its centre. https://github.com/mod-playerbots/mod-playerbots/discussions/2577
- STATED, a player on why that feels bad in World of Warcraft: "our hitboxes are reasonably large. So you can end up with a small amount of your hitbox inside that hard outline and still get hit, despite the majority of your character being outside." and "It'd be better if... your hitbox was nigh-on pixel perfect—if the very center pixel of your model isn't in the ability, you don't get hit." (zani1903). https://www.reddit.com/r/wow/comments/175pa24/can_we_leave_these_soft_edged_ground_effects_in/

League of Legends (the wiki disagrees with itself; ground circles not answered):

- MEASURED: "A unit's gameplay radius is a stat that most closely resembles the concept of a 'hitbox', and is the radius used for edge range effects, which include basic attacks, line collision missiles, rectangular AOEs, and others." https://wiki.leagueoflegends.com/en-us/Unit_radius
- MEASURED: "most champions have a gameplay radius of 65 units" and "Auras (self-centered areas-of-effect) use centered range." https://wiki.leagueoflegends.com/en-us/Range
- MEASURED, the conflict: the same wiki's edge-range note says "Edge range is mostly used for basic attacks; skill shots; and point-blank areas of effect (including auras)." https://wiki.leagueoflegends.com/en-us/Targeting
- UNKNOWN: whether a ground-targeted circle in League of Legends judges the centre or the edge. The wiki's Area of effect page does not say. https://wiki.leagueoflegends.com/en-us/Area_of_effect

Is the drawn telegraph the real area, larger or smaller?

- STATED, designers draw enemy telegraphs larger than the real area (VFX Apprentice, a training site; no game named): "Enemy attacks often have an indicator with a slightly larger effect than the hitbox since it feels like they narrowly avoided taking damage." Also: "Designers often intentionally skew indicators, slightly shrinking player templates... while inflating enemy indicators to provide a satisfying sense of a near-miss." https://www.vfxapprentice.com/blog/area-of-effect-aoe-in-games
- STATED, Nicolas Kraj (GDKeys) on enemy attacks: the enemy hitbox "is this time precisely positioned on the edges of his weapon (some games make it even shorter than the visual of the weapon)". https://gdkeys.com/game-design-dirty-little-secrets/
- STATED, guide table (makko.ai): "Enemy attack hitbox: Slightly smaller than the visible attack... Near-misses should miss". https://blog.makko.ai/2d-hitbox-size/
- STATED, a Japanese action developer's note (machine-translated page): "Enemy attack hitboxes: These are also made the same as their appearance or slightly smaller." https://note.com/darkangels_417/n/nb520b22d60f7?hl=en-US
- MEASURED, the opposite exists and is logged as a flaw, League of Legends Leona: "The cast indicator shows 300 radius for the area of effect and 120 radius for the epicenter, however the actual hitbox radii are larger than those values." https://wiki.leagueoflegends.com/en-us/Leona
- STATED, Hades: "static hit boxes for explosions and such are a 2:1 oval. Not a circle." (OttawaValley613). This is a tilted-ground game, so its floor shapes are ovals; Dusk Knight's flat ground keeps true circles. https://www.reddit.com/r/HadesTheGame/comments/10k4rbf/zagreus_moves_faster_updown_than_he_does_leftright/
- UNKNOWN: the rule in Vampire Survivors, Survivor.io, Brotato (beyond the one comment above), Halls of Torment, Archero, Diablo and Path of Exile. Search excerpt only: a Survivor.io guide says to "Look out for red target areas on the ground"; nothing on how they judge the player.

Lean for Q2: the best-documented and best-liked rule is Final Fantasy XIV's, where the drawn shape is the hurt area and it is tested against one point at the feet; overlap with a sizeable player circle (World of Warcraft) is the version players complain about, because hits land while the body is visibly outside the edge. Where designers bend the truth, the sources all bend it one way: real hurt area equal to or slightly inside the drawing, never outside. Evidence: fair for the principle, strong for Final Fantasy XIV alone, none for the two baseline games.

What this means for the plan (my inference, not a source): a 0.64 L circle is about 61 px across on a 96 px horse, so its radius is about 31 px. "Hurts on overlap" therefore hurts a rider whose centre is up to 31 px outside the drawn edge, which is the World of Warcraft pattern above. Testing the rider's centre point against the drawn area, or keeping overlap but pulling the real hurt area in by that radius, gives the Final Fantasy XIV result. This assumes the 0.64 L circle is centred on the ground pivot; the lead should confirm.

## Q3. What designers and players say feels fair

Forgiving the player:

- MEASURED, Dave Crooks (Enter the Gungeon) via Rock Paper Shotgun: the rule was "minimal bullshit"; "Every impact must be explicit and feel fair." and "so it feels like bullets absolutely connect, and nothing overlaps anything unless we say it's OK." https://www.rockpapershotgun.com/how-enter-the-gungeon-brought-bullet-hell-to-the-dungeon-crawler
- MEASURED, Nicolas Kraj (GDKeys): "players won't accept being hit if the enemy's weapon simply brushes the hand of their character without clearly going through it, thus why we focus on the head+torso block." and "the player hitbox of bullet-hells games like DoDonPachi is but a few pixels wide in the center of the model." https://gdkeys.com/game-design-dirty-little-secrets/
- MEASURED, Maddy Thorson (Celeste): "everything is fudged a tiny bit in the player's favor. I think that this is a big reason why Celeste can feel kind even though it's very difficult — it wants you to succeed." https://maddymakesgames.com/articles/celeste_and_forgiveness/
- STATED, rxninja ("Designer, here", Reddit): "In all video games, hitboxes should err in favor of the player." "the cardinal sin of the player experience is when the player hits a moment where they think it didn't feel fair. It doesn't matter if it was fair or not". "It's better to have the player not get hit when they should have than it is to have them get hit when they felt like they shouldn't have." https://www.reddit.com/r/shmups/comments/wpg3w2/bullet_hell_games_with_a_bigger_hitbox/
- STATED, makko.ai: "Players forgive a lot, but they do not forgive dying to a spike that clearly missed." and "Players judge danger by the character's solid shape. A fireball that grazes the hair or a cape tip and kills the player feels like cheating, even when the pixels overlapped." https://blog.makko.ai/2d-hitbox-size/
- STATED, valdemird blog: "Make every disagreement favor the player" and "Match the drawing only when fairness between two humans is the point." https://valdemird.com/blog/hitbox-vs-hurtbox/
- STATED, TV Tropes: "The most frequent intentional use is a small player hitbox, hopefully displayed clearly so the player knows exactly what they can and can not get away with." https://tvtropes.org/pmwiki/pmwiki.php/Main/HitboxDissonance

Telegraph honesty:

- MEASURED, Mike Stout (Game Developer, "Enemy Attacks and Telegraphing"): after a telegraph, "if the sword comes down and the player takes damage, it's not because they didn't know what they were being asked to do. It becomes fair." The article does not discuss floor markers or hit-area size. https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing
- MEASURED, Diablo IV forum (Zijkrial): "I am asking for the devs to give it a visual indicator that doesn't *lie* to me." https://us.forums.blizzard.com/en/d4/t/hitboxes-for-some-enemy-abilities-are-straight-up-lies/18978
- STATED, World of Warcraft players: "i took in all the information presented to me by the game and stood in a space that should have been clear, and was still killed by the effect. That is a failure on the part of the developer." (WinGreen1814). https://www.reddit.com/r/wow/comments/175pa24/can_we_leave_these_soft_edged_ground_effects_in/
- STATED, V Rising players: indicators "are roughly 15% smaller than the actual hitboxes"; "players might believe they are safe from an attack, only to be unexpectedly hit" (LycanBlackpaw). https://www.reddit.com/r/vrising/comments/1p5v1hi/i_always_knew_these_lightning_hitboxes_were_sus/
- Search excerpts only (not fetched): a tutorial site says "The one rule you can't break: the damage must match the marker exactly"; Steam complaints about Shape of Dreams ("the damage extends like 20% past the visible circle") and Viking Survivors ("Player hitbox is way too big... I'd really recommend reducing it to the players torso").
- UNKNOWN: Game Maker's Toolkit and GDC talk statements on this. I did not find or fetch any.

Lean for Q3: the named designers agree that every mismatch between drawing and rule should favour the player, and the complaints all come from the reverse case, a hit that lands outside what was drawn. Evidence: strong on forgiving hurt areas (three named developers plus consistent guides), fair on telegraph honesty (one developer article on timing, the rest player complaints).

## Where sources disagree

- Feet versus body: Isaac, Brotato, Heroes of the Storm and Final Fantasy XIV place the hit area at the feet; Enter the Gungeon uses the drawn body and was criticised for it by players in this view.
- Point versus circle: Final Fantasy XIV judges a point; World of Warcraft (per one emulator developer) adds a 1.5 yard player radius. Final Fantasy XIV reportedly started with a circle and dropped it after complaints.
- Telegraph size: design writers say equal or slightly larger than the real area; League of Legends (Leona), V Rising and Diablo IV show shipped cases where the real area is larger, each recorded as a fault.
- League of Legends wiki: one page says auras use centred range, another says edge range.

## What is thin

- Vampire Survivors and Survivor.io, the two baselines: no page gives the player's hit area size, position, or how floor danger areas judge the player.
- Halls of Torment, Archero, Diablo, Path of Exile, Hades (player): nothing fetched beyond the items above.
- Most game-specific claims are from players and wiki editors, not developers. Reddit wording may be lightly reworded by the fetch layer.
- No picture was measured; every size here is from text.
