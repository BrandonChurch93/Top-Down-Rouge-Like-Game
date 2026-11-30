# Task: how games draw danger areas on the ground when several overlap

Written by the lead (Project Planner), 11:59 AM MT, Mon Nov 30, 2026.

## The game, in short

Dusk Knight is a top-down roguelite of the Vampire Survivors kind: a mounted knight, auto-attacking weapons, enemies and bosses whose attacks are announced on the floor before they land (a pink and red shape with a dark outer line, a pale inner line, a light wash inside, and a moving front that shows the time left: a fill that grows, a band that sweeps, a beam that lights along a line). Phone first, also iPad and computer.

Brandon's words (Nov 27, 2026): Vampire Survivors and Survivor.io are the baseline. Nov 28: "You do research and do what our competitors do." Nov 30: "the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality."

## The question

When two, three or five announced areas overlap on the floor round the player, how is the overlap drawn? We have three ways on a board:
1. Each area painted over the last: the washes stack (the overlap is darker) and every area keeps its full outline, so the overlap is a knot of crossing outlines.
2. One wash over everything (it never gets darker), every area keeps its full outline.
3. One wash over everything, one dark outline round the whole joined shape, and only thin pale lines where one area's edge runs inside another.

Find what real games do, and what their makers and players say about it:

Q1. Overlapping ground telegraphs in games with many of them at once: Final Fantasy XIV, Lost Ark, World of Warcraft, Guild Wars 2, Wildstar, Path of Exile and Path of Exile 2, Diablo IV, Last Epoch, Hades and Hades II, League of Legends, Heroes of the Storm; and in the genre: Survivor.io (bosses), Vampire Survivors, Soulstone Survivors, Halls of Torment, Brotato, Deep Rock Galactic: Survivor, Death Must Die, Archero, 20 Minutes Till Dawn. Do the fills stack or stay even? Does each area keep its own outline, or do outlines merge into one? Is the newest or the soonest drawn on top? Look at real screens and video frames where you can and say exactly which picture or video and what you saw.
Q2. Anything written by developers or UI and VFX artists on this: talks, postmortems, blog posts, patch notes (for example changes to how overlapping area markers are drawn, "AoE clutter", "telegraph readability", merged range rings or merged selection outlines in strategy games).
Q3. What players complain about or praise: clutter where telegraphs overlap, not being able to see safe floor, not being able to tell which goes off first.
Q4. Colour-blind and accessibility practice for such marks (outline plus fill, patterns, settings for telegraph opacity), where it bears on overlap.

Then give a lean with its reason: what gives the player the best reading in the middle of play, not what is easiest to build.

## Rules for evidence. These matter more than coverage

- Label every claim. MEASURED: you fetched the page (or looked at the picture or video frame yourself) and the words or the picture say it; quote the words, give the URL. STATED: a source you fetched says so second hand (a forum answer, a guide); quote and URL. UNKNOWN: you did not find it. Never fill a gap from memory. A claim from memory is UNKNOWN until a page backs it.
- Cite only pages you actually fetched and read. Do not cite a search result's excerpt as the page unless the excerpt itself carries the words; then say "search excerpt".
- A screenshot counts: official store pages, wiki images and press kits carry real screens. If you look at one, say which image (its URL) and what you saw.
- If games differ, say so; do not average them.
- Where no source answers, say UNKNOWN.

## Output

Write `practice.md` in your own folder `/home/user/workspace/dk_decisions/round7/overlap_practice_reader/`. One section per question: the findings as flat bullets with labels and URLs, then the lean in one or two sentences and how sure you are. End with a table: game, fills stack or even, outlines kept or merged, evidence (picture seen, words quoted, UNKNOWN). Write nowhere else. Then message `/root` with the path and the five findings you think matter most. Check the clock (`TZ=America/Boise date`) before you stamp a time. Do not use the words "scrape" or "crawl".
