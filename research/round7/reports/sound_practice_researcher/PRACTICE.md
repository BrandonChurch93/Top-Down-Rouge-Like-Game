# PRACTICE.md: what sound costs, what the competitors do, and the craft rules

Written by sound_practice_researcher for the lead (Project Planner) and sound_plan_writer. Dusk Knight, round 7.
Part 1 written 11:06 AM MT, Dec 2, 2026. Every web page below was fetched on Dec 2, 2026.
No account was opened, nothing was bought, no generation was made, no credit was spent (MEASURED: zero calls by this helper).

Labels: MEASURED (run or counted by script here), STATED (a page or a file says it), UNKNOWN, PROPOSAL (mine), HIS (Brandon's words).
Page words stand in code marks; a page's own double marks are written as single marks. The arithmetic is in `rate_math.py` in this folder (MEASURED where a number is computed).

How each page was read: the fetch tool marks a page as fresh or as its stored copy. Fresh today (cache off): the pricing page,
the sound effects capability page, the sound effects product page, the help article on sound effect cost. All other
ElevenLabs pages came back as the tool's stored copy; their own page dates, where shown, are Oct 9 to Dec 1, 2026.

## Part 1. ElevenLabs, from its own pages

### 1.0 The short version for the budget

| Question | Answer | Label |
|---|---|---|
| Sound effect, length set | `40 credits per second when duration is specified` | STATED, two official pages |
| Sound effect, length left to the model | `200 per generation` | STATED, pricing page |
| Web app: sounds per click | four, for one charge | STATED |
| API: sounds per request | one audio file | STATED |
| A thrown-away take | costs the same as a kept one: `Credits are charged per generation and not per download` | STATED |
| Shortest / longest | 0.5 s (API page) or 0.1 s (capability page) / 30 s | STATED, pages disagree on the shortest |
| Loop | yes: `loop` true in the API, a Looping switch in the web app | STATED |
| Current model | `eleven_text_to_sound_v3` (SFX v3). The API default is still v2, which is removed on March 1, 2027 | STATED |
| Music | `about 900 per minute`, `the exact cost varies by plan and is shown before you generate` | STATED |
| Music length | 3 s to 5 min (capability page, API pricing page) or to 10 min (API page, product guide) | STATED, pages disagree |
| Rights, sound effects | commercial use on every paid plan (Starter and up); not on Free | STATED |
| Rights, music in a game | paid plans below Enterprise Music: allowed only while the game is an `Indie Game` (under $500,000 revenue for the game, under $1,000,000 a year for the publisher) | STATED, music terms |
| Real charge on Brandon's account | not known until one authorized call is measured | UNKNOWN |

### 1.1 Sound effects: what one generation costs

Official pages:

- STATED: `Sound Effects use 200 per generation or 40 per second with manual duration.` Page: https://elevenlabs.io/pricing (FAQ `How many credits does each ElevenCreative product use?`), read fresh Dec 2, 2026.
- STATED: `Cost: 40 credits per second when duration is specified`. Page: https://elevenlabs.io/docs/overview/capabilities/sound-effects (Usage, Duration), read fresh Dec 2, 2026.
- STATED: `The cost for generating sound effects varies based on the settings you choose, and whether you are using the website or API platform. The settings affect how many sound effects are produced and the duration of each sound effect.` and `The cost is not influenced by the text input you use.` Page: https://elevenlabs.io/docs/help-center/product/core-capabilities/sound-effects/how-much-does-it-cost-to-generate-sound-effects , read fresh Dec 2, 2026. So the length of the description does not change the price, and the website and the API may charge differently; the page gives no numbers.
- STATED: the plan tables count in generations of 200 credits. Sound effects product page: `Generations per month` 50 (Free), 150 (Starter), 605 (Creator), 3,000 (Pro); `Extra generation` $0.07, $0.04, $0.04, $0.03. Page: https://elevenlabs.io/sound-effects , read fresh Dec 2, 2026. MEASURED by script: credits per month divided by these counts is 200.0 on all four plans.

Where the official pages disagree with each other:

- STATED: the API price page lists Sound Effects at `$0.12` `Price per minute` and says `Dollar prices are the same on every plan. Self-serve plans deduct credits at a plan-specific rate.` Page: https://elevenlabs.io/pricing/api , read Dec 2, 2026 (stored copy, page date Dec 1, 2026). The same page lists `Number of included generations` 8, 150, 605, 3,000, 9,000, 30,000 for Free to Business.
- MEASURED by script from those STATED figures: $0.12 buys 600 credits on Starter, 660 on Creator, 727 on Pro, which is 10.0, 11.0 and 12.1 credits per second of sound. The capability page's 40 credits per second is 2,400 credits per minute. The two official figures differ by about four times. No ElevenLabs page explains the gap.
- STATED: the same API price page gives 8 included generations on Free; the product page gives 50 on Free. Both pages agree from Starter up.

Web app against API:

- STATED: web app: `Click the arrow to generate. Four sound effects will be created each time.` Page: https://elevenlabs.io/docs/eleven-creative/playground/sound-effects , read Dec 2, 2026 (stored copy). Also `Start generating and get four samples within seconds` on https://elevenlabs.io/sound-effects (fresh).
- STATED: API: one request returns `The generated sound effect audio, encoded in the specified output_format`, that is one file. Page: https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert , read Dec 2, 2026 (stored copy, page date Nov 3, 2026).
- UNKNOWN from official pages: whether the published 200 and 40 are the price of the web app's four sounds together or of one API sound. No official page says.

Third-party reports (STATED reports, not official, not Brandon's account):

- STATED (AI Alleyway, article dated Nov 2, 2026, test Nov 1, 2026, web app, Free plan with pay as you go): `paid 40 credits for four 3-second clips, 67 for an Auto-length request`, four 10-second loops 133, a 30-second request quoted at 400. The writer read the balance before and after: `8,652 before my first request and 8,171 after the seventh, a total of 481` for 28 clips. Page: https://aialleyway.com/elevenlabs-sound-effects/ . MEASURED by script: that is 13.3 credits per second for the four clips together, 3.3 per second per clip, and the shown estimates follow the fraction of a second (1.4 s shown 20, 2 s shown 28, 5.4 s shown 72).
- STATED (Ran This, updated Nov 30, 2026, test Nov 11, 2026, API, Free plan key, 25 sounds): `Fixed length: 10 credits per second. 1 second cost 10 credits, 5 seconds 50, 10 seconds 100.` `Auto length: 50 credits flat.` (a 20-second automatic clip also cost 50). `The model does not change the price. v2 and v3 cost the same.` `Looping costs nothing extra.` A request for 0.3 s or 31 s returned error 400 and 0 credits. `The API still charged 50 credits for each near-silent clip.` Page: https://ranthis.com/guides/elevenlabs-sound-effects . MEASURED by script: both figures are one quarter of the published 40 and 200, and 10 per second equals what the API price page's $0.12 a minute implies on Starter.
- STATED (Mr Review AI, page dated Nov 27, 2026): the web app showed `50 credits per generation (down from 200)` on June 8, 2026, Free plan, four variants. Page: https://mrreviewai.com/elevenlabs-free-plan-review-i-tested-every-feature-and-tracked-every-credit/ (search excerpt read Dec 2, 2026; the page itself was not opened).
- STATED (The DT Global, Nov 28, 2026, search excerpt only): two web requests of four variations cost 84 and 92 credits. Page: https://thedtglobal.com/elevenlabs-review/ .
- The reports agree on the direction (the real charge is at or below the published one) and not on one number. None is Brandon's plan.

### 1.2 Sound effects: length, loop, models, settings

- STATED: longest 30 seconds: `Maximum duration: 30 seconds per generation` (capability page). Shortest: `Range: 0.1 to 30 seconds` (capability page, fresh) against `Must be at least 0.5 and at most 30` (API page). The two disagree; the API figure is the one a script meets. A third-party API test got error 400 at 0.3 s (Ran This, above).
- STATED: length left out: `If set to None we will guess the optimal duration using the prompt.` (API page).
- STATED: loop: API field `loop`, `Whether to create a sound effect that loops smoothly.`, default false (API page). Web app: `Turn Looping on to create a seamless loop. The ending will blend into the beginning without a noticeable gap.` (product guide). `SFX v3 supports looping.` (https://elevenlabs.io/docs/overview/models , stored copy, page date Nov 23, 2026). A loop is still at most 30 seconds of audio; it is repeated by the player.
- STATED: models: `eleven_text_to_sound_v3` (SFX v3) `is our newest sound effects model`; it `follows prompts that contain several instructions more closely, handles prompts with music or vocals better, sounds more natural, and is less likely to clip on high-frequency sounds such as chimes and whistles`. `eleven_text_to_sound_v2` `is still the default but is deprecated and will be removed on March 1, 2027`. `If your requests don't set model_id, set it explicitly.` (capability page fresh; models page). Every request must therefore name `eleven_text_to_sound_v3`.
- STATED: how closely it follows the text: `prompt_influence`, 0 to 1, default 0.3: `A higher prompt influence makes your generation follow the prompt more closely while also making generations less variable.` (API page). Web app default 30% (product guide).
- STATED: the description is at most 450 characters in the web app (product guide, FAQ). The API page gives no limit: UNKNOWN for the API.
- STATED: output. Capability page: `Output formats: MP3 for all effects; WAV at 48 kHz for non-looping effects`. Web app download: `MP3 (44.1kHz) or WAV (48kHz)` (product guide); product table: Free `MP3 44.1 kHz`, Starter, Creator, Pro `MP3 + WAV 48 kHz`. API: default `mp3_44100_128`; `MP3 with 192kbps bitrate requires you to be subscribed to Creator tier or above. PCM and WAV formats with 44.1kHz sample rate requires you to be subscribed to Pro tier or above.` (API page; it lists 28 format values that the page keeps folded: the full list is UNKNOWN here).
- So, STATED: a loop comes as MP3 only. An MP3 carries a short silence at its start and end, which is why part 3 says how a loop must be cut and stored before it is shipped.
- STATED: no seed and no negative-prompt field exist on the API page; what to leave out goes into the description itself.
- STATED: how many at once: sound effects concurrency 4 (Free), 4 (Starter), 6 (Creator), 6 (Pro), 8 (Scale), 8 (Business) on the models page; the product page's table says 2, 3, 5, 10 for Free to Pro. The two disagree. PROPOSAL: one request at a time; the spending order in the brief needs no parallel calls.
- STATED: prompting advice: `use clear, concise descriptions`; for a sequence `describe the sequence of events`; `for the best results, we would recommend generating individual sound effects and then combining them in an audio editor`; `Prompts that ask for an exact number of repetitions, such as 'triangle hit 4 times', are not always followed.` (capability page, product guide).

### 1.3 A take that is thrown away; limits and the ledger

- STATED: `Credits are charged per generation and not per download. On the website, you're able to get 2 free regenerations within 2 hours if the text, voice, and model stay the same. This does not apply to ElevenAPI or Enterprise workspaces.` (pricing page FAQ, fresh). The free regeneration names text and voice; the account page says `Free regenerations for Text to Speech and Speech to Speech are only available via the website` (https://elevenlabs.io/docs/overview/administration/account , search excerpt). So a discarded sound effect costs the same as a kept one. Whether a free regeneration ever applies to sound effects: UNKNOWN, and the budget must not count on it.
- STATED: `All sales are final. We may offer refunds at our sole discretion.` (Terms of Service, section 6(e), https://elevenlabs.io/terms-of-use , last updated Oct 9, 2026). No page promises credits back for a bad or silent result.
- Asked by the writer (1), a limit enforced by ElevenLabs: STATED: yes for an API key. `Credit quota: Define custom credit limits to control usage.` (https://elevenlabs.io/docs/api-reference/authentication). The key field is `character_limit`: `this will limit the usage of this api key to n characters per month where n is the chosen value. Requests that incur charges will fail after reaching this monthly limit.` (https://elevenlabs.io/docs/api-reference/service-accounts/api-keys/update , search excerpt, page date Nov 4, 2026). `You can also set optional credit limits for each API key.` (help article `How do I authorize myself using an API key?`). A key can also be limited to chosen endpoints (`Scope restriction`). The limit is monthly and on the key: it does not cap what is spent in the web app. A limit on a whole workspace exists only for linked workspaces under consolidated billing (https://elevenlabs.io/docs/overview/administration/consolidated-billing). PROPOSAL: one key made for this game alone, scoped to sound effects (and music if he keeps it), with its credit quota set to the approved budget.
- Asked by the writer (2), the real charge of one call: STATED: the sound effect response carries the header `character-cost`: `The number of characters used for billing` (API page). The music compose page lists only the header `song-id`: whether music returns `character-cost` is UNKNOWN. STATED fallbacks: `GET /v1/user/subscription` returns `character_count` (`The number of characters used by the user`) and `character_limit`, readable before and after a call (https://elevenlabs.io/docs/api-reference/user/subscription/get); usage analytics breaks credit use down `by voice, product, or API key` and a Request Log lists every API request (https://elevenlabs.io/docs/overview/administration/usage-analytics). The web app shows the cost before generating (music: `by hovering over the number of credits remaining`).
- Asked by the writer (3), rounding: UNKNOWN on every official page. STATED reports: the API refused 0.3 s with error 400 and no charge (Ran This); the web app's shown estimates followed the fraction of a second, not whole seconds (AI Alleyway, MEASURED by script above); the API charged 10 for 1 s, 50 for 5 s, 100 for 10 s (Ran This; no fractional length was reported).

### 1.4 Sound effects: the rights

- STATED: Terms of Service (non-EEA), last updated Oct 9, 2026, section 1(c): `if you access or use our Services free of charge (such a user, a 'Free User'), you may only use the Services for non-commercial purposes; (ii) if you access or use our Services through a paid subscription plan (such a user, a 'Paid User'), you may use the Services for commercial purposes`. Section 4(c)(ii): `as between you and ElevenLabs, you retain all rights in and to your Output.` Section 4(a): downloaded Output may be used `outside of the Services but always subject to these Terms and our Prohibited Use Policy`. Page: https://elevenlabs.io/terms-of-use .
- STATED: product page FAQ: `As long as you have a paid account, you can use our sound effects royalty-free in commercial projects`; `The sounds are ideal for film production, commercial ads, media, commercials, and video game development`; `we ask that you do not sell or license our tools or use the output to develop competitive products or services`. Table row `Commercial use`: Free `Personal use only`; Starter, Creator, Pro `Commercial`. Page: https://elevenlabs.io/sound-effects (fresh).
- STATED: after the plan ends: `Once your subscription ends, you will still have a commercial license to use whatever you generated during that subscription forever.` Page: https://elevenlabs.io/docs/help-center/account/general/what-happens-to-my-content-after-my-subscription-ends (search excerpt, page date Nov 18, 2026). And `Content created outside of a paid subscription (before or after) cannot be used commercially` (https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform , search excerpt).
- STATED: the Prohibited Use Policy forbids `Using our Services for commercial purposes on a free plan` and `Making our Services or Output available to your own end users or other third parties on terms more permissive than those that apply to you` (https://elevenlabs.io/use-policy , search excerpt, page date Oct 16, 2026).
- One page disagrees on the plan: a sign-up page says both `Paid plans include a full commercial license` and `The Creator plan and above include a full commercial license`, while its own plan cards give Starter a `Commercial License` (https://join.elevenlabs.io/sound-effects , stored copy). The Terms and the product table say every paid plan.
- Reading for this game (PROPOSAL, not legal advice): a free game with ads and purchases on the Apple and Google stores is a commercial use. Sounds generated while the account is on any paid plan (Starter, Creator, Pro or higher) may ship in it, with no credit line and no royalty, and stay licensed after the plan ends. Sounds generated on the Free plan may not ship. The sounds must ship inside the game, not as a sound pack for others to reuse. No page names app stores as an exception.

### 1.5 Music

- STATED: cost: `Eleven Music uses about 900 per minute, and the exact cost varies by plan and is shown before you generate.` (pricing page FAQ, fresh). `The cost of Eleven Music depends on the length of your track and how many variants you're generating.` (music product guide FAQ, https://elevenlabs.io/docs/eleven-creative/products/music , stored copy). API price page: `$0.15` per minute, `Minutes included` 3, 40, 147, 660, 1,993, 6,600 for Free to Business. MEASURED by script: credits per month divided by those minutes is 750 (Starter), 823 (Creator), 909 (Pro), 903 (Scale), 909 (Business) credits per minute.
- STATED reports: one user was charged 1,799.6 credits for each 120-second track on Oct 24, 2026 (https://galatea-ai.hashnode.dev/elevenlabs-review-2026-an-ai-agent-s-notes-on-voice-sfx-and-music , search excerpt), and one 450 credits for 30 seconds, one variant (Mr Review AI, above). Both are 900 a minute. One ElevenLabs landing page says `One minute costs 1,000 credits` (https://start.elevenlabs.io/cp/for-developers , search excerpt, page date Oct 7, 2026).
- STATED: a second limit beside credits. Music terms, Exhibit A, `Monthly Generation Limit`: 11 minutes (Free), 17 (Starter), 62 (Creator), 304 (Pro), 1,100 (Scale), 4,800 (Business). `Monthly Download Limit`: `Not permitted` (Free), 30 minutes (Starter), 250 (Creator), 500 (Pro), 1,500 (Scale), 4,000 (Business). Page: https://elevenlabs.io/music-terms , last updated Oct 9, 2026 (stored copy). These minutes disagree with the API price page's included minutes (40, 147, 660); both are shown. For a soundtrack this cap can bind before the credits do: on Starter no more than 17 minutes can be generated in a month, counting discarded takes.
- STATED: length: `Generated music has a minimum duration of 3 seconds and a maximum duration of 5 minutes.` (https://elevenlabs.io/docs/overview/capabilities/music , stored copy) and `5 minute duration limit` (API price page), against `music_length_ms` `Must be between 3000ms and 600000ms` (https://elevenlabs.io/docs/api-reference/music/compose , page date Nov 3, 2026) and `The minimum duration of a song is 3 seconds and the maximum is 10 minutes.` (product guide). The pages disagree: 5 or 10 minutes.
- STATED: a set length: API field `music_length_ms`; web app `a fixed length (e.g., 30s, 1m) or Auto`.
- STATED: instrumental only: API field `force_instrumental`: `If true, guarantees that the generated song will be instrumental.` `Can only be used with prompt.` In the web app: `To generate music without vocals, add 'instrumental only' to your prompt.` (https://elevenlabs.io/docs/overview/capabilities/music/best-practices , stored copy).
- STATED: loop: there is no loop switch for music. The compose page has no loop field. The best-practices page treats a loop as a matter of wording: `State the bars, the BPM, the key - and state what's banned`, and `The model accurately follows BPM and often captures the intended musical key.` So a music track that joins its own start is not promised: UNKNOWN until heard. A composition plan can fix sections and their lengths, and a section can exclude styles such as `abrupt ending`; the quickstart example excludes `fadeout`.
- STATED: one character across tracks: `Audio Reference lets you upload a short audio track to guide the style and sound of a new Music v2 or v2.5 generation` (up to about 30 seconds, `available with Music v2 and v2.5 on all paid plans`); a `seed` exists for composition plans (`exact reproducibility is not guaranteed`); a Music Finetune costs `$1.50` (API price page) and needs own, non-copyrighted tracks.
- STATED: models: `music_v2_5` is `Our most advanced music model`; the API default is still `music_v1`, which `is deprecated and will be removed on January 31, 2027`. Every request must name `music_v2_5`.
- STATED: API: `POST /v1/music`; `The Music API is only available to paid users.` Output default `mp3_48000_192` for v2 models; `High-Quality Downloads (lossless WAV or 192 kbps mp3)` are `No` for Free, Starter and Creator and `Yes` from Pro (music terms, Exhibit A).
- STATED: prompts may not name an artist, a songwriter, a song, an album, a label or a publisher (music terms 2.1); the API returns a `bad_prompt` error with a suggested replacement.

Music rights in a released game (STATED, music terms, last updated Oct 9, 2026):

- `Media Rights` for Free, Starter, Creator, Pro, Scale, Business and Enterprise Music Lite: `All online and offline commercial use permitted, except film, TV, radio, and Studio Games`. Only Enterprise Music has `All online and offline commercial use permitted`.
- `'Studio Game' means a video game or other interactive or playable experience made available to the public ... and commercialized by sale, advertising, or any other form of monetization, but does not include an Indie Game`.
- `'Indie Game' means a game that, together with all of its versions, editions, and downloadable content, has generated revenue of less than $500,000 since its first commercial release, and that is developed or published by an entity whose revenue from all games was less than $1,000,000 in its most recently completed financial year, in each case measured net of platform, storefront, and distribution fees and of refunds and chargebacks, and including revenue of that entity's affiliates and revenue from all forms of monetization`.
- Section 4.7: `You are responsible for determining whether a game you develop or publish qualifies as an Indie Game and for monitoring its continued qualification. If a game ceases to qualify as an Indie Game, you have 60 days from that date to obtain a plan that permits use of Output in a Studio Game, after which you must stop using Output in that game, except that Output embodied in copies of the game distributed before the end of that period may continue to be used and distributed in those copies.`
- Free: `Attribution` `Required (denote Eleven Music when distributing)` and downloads `Not permitted`; and the Terms bar commercial use on Free. Starter to Pro: `For Individual Use Only`, `No Attribution Required`.
- `Music Streaming Distribution` (the soundtrack on a music service): `Prohibited` on Free and Starter, `Permitted` from Creator.
- Section 1.5: after a downgrade `Output remains subject to the plan in effect when that Output was created`.
- Reading for this game (PROPOSAL, not legal advice): generated music may ship in Dusk Knight from any paid plan while the game earns under $500,000 in its life and its publisher under $1,000,000 a year from games. Above either line, an Enterprise Music plan is required within 60 days or the tracks must be replaced in new versions. This is a condition that royalty-free music supplied by Brandon does not carry, and that the sound effects do not carry. It bears on part 5.

### 1.6 Plans (context only; Brandon's plan is UNKNOWN)

STATED, https://elevenlabs.io/pricing , read fresh Dec 2, 2026. MEASURED by script: the last three columns.

| Plan | Price a month | Credits a month | Seconds of sound effect at 40 a second | Sound effects of 200 | Minutes of music at 900 |
|---|---|---|---|---|---|
| Free | $0 | 10,000 | 250 | 50 | 11.1 |
| Starter | $6 | 30,000 | 750 | 150 | 33.3 |
| Creator | $22 | 121,000 | 3,025 | 605 | 134.4 |
| Pro | $99 | 600,000 | 15,000 | 3,000 | 666.7 |
| Scale | $299 | 1,800,000 | 45,000 | 9,000 | 2,000.0 |
| Business | $990 | 6,000,000 | 150,000 | 30,000 | 6,666.7 |

- STATED: `Credits are shared across all products.` `Credits reset each billing cycle`. `On paid plans, unused credits roll over for up to two months, up to 2x your quota (balance capped at 3x). Rollover ends if you downgrade or cancel and does not apply to Free. Pay-as-you-go top-ups are separate and expire 12 months after purchase.`
- The credits are shared with his films: house rule 17 and his film-sound work draw on the same balance. The game budget is a share of that balance, not the whole of it (PROPOSAL: the plan says so).

### 1.7 The rate the budget should use (PROPOSAL)

1. Sound effects: 40 credits for every second asked for, per take, with the length always set, one take per API request, model `eleven_text_to_sound_v3`. Count a take of under one second as one second (40 credits). Reasons: it is the figure two official pages state; it is the highest figure stated or reported anywhere, so the budget is a ceiling and cannot be overrun by the rate; a set length makes every charge known before the call (an automatic length is 200 by the page whatever comes back, and its length cannot be planned); the API returns a header with the charge, so the ledger is exact.
2. Show beside it, not as the budget, what the same list would cost if the reported API rate holds: 10 credits a second (one quarter). After the first authorized call is measured, the ledger is rescaled by the measured rate and the unspent rest is reported to Brandon; it is not respent without his word.
3. Ambience beds: the same 40 a second at a set length (20 s is 800, 30 s is 1,200), `loop` true. At the published prices an automatic length is cheaper above 5 seconds (200 flat; MEASURED: break-even 5.0 s), but its length is not ours to choose, so it is not the planning rate.
4. Music: 1,000 credits a minute per generated track, as its own line. Reason: it covers `about 900 per minute`, `the exact cost varies by plan`, and the one page that says 1,000. Plan the music minutes against the monthly generation and download limits of his plan as well as against credits.
5. Web app or API: the API, by a script, for the ledger and the per-key limit. If the measured call shows that the web app's four takes cost what one API take costs, say so to Brandon as a saving he may choose; a model cannot hear the four to pick one, so the saving is real only when a person listens.

### 1.8 What stays UNKNOWN until one authorized call is measured on his account

1. His plan. It sets the monthly credits, whether the sounds may ship (any paid plan), the API output formats (192 kbps from Creator, 44.1 kHz WAV and PCM from Pro), the music generation and download limits, and whether the soundtrack may go on streaming services.
2. The real credits per second of a set-length v3 sound effect over the API on that plan: 40 (published), about 10 to 12 (the API price page's dollars, and one report), or another number. One call of a known length, with the `character-cost` header and the balance before and after, settles it.
3. How a fraction of a second is billed, and whether 0.5 s is the working minimum.
4. Whether `loop` changes the charge (one report: no).
5. What an automatic length costs on his account (published 200; reports 50 by API and 67 by web app).
6. Whether a request that fails or returns near-silence is charged (one report: an error cost 0, a silent clip was charged).
7. The real credits per minute of music on his plan, and whether the music response reports the charge.
8. Whether a generated music track joins its own start cleanly. That is heard, not read.
9. Not a call but his fact: whether the game and its publisher will stay under the `Indie Game` lines of the music terms.

One measured call verifies that plan, that model, that route and that length only. PROPOSAL: the first authorized spend is two calls made for the game anyway (one 1-second `must` sound and one 20-second ambience bed), both read from the header, before anything else is generated.

---

Parts 2 to 5 written from 11:15 AM MT, Dec 2, 2026. Every page below was fetched on Dec 2, 2026. Unless a line says fresh, the fetch tool returned its stored copy of the page; the page's own date is given where the tool showed one. Where a line says search excerpt only, the page itself was not opened and the words come from the search result. The counts and sums are in `counts.py` in this folder (MEASURED where a number is computed).

## Part 2. What the competitors do

### 2.0 The short version

| Game | Music tracks | Own music per stage | At a boss | At a chest | Effects shipped | How the horde is kept from noise |
|---|---|---|---|---|---|---|
| Vampire Survivors | 55 in the base game (42 listed + 13 unlisted), 227 with expansions (STATED, wiki; sums MEASURED) | Yes, one track per stage; a character's own track or the player's pick overrides it (STATED) | Named boss tracks exist for some bosses (STATED) | The stage music stops for a jingle, then resumes (STATED, third party); three jingle lengths for 1, 3 and 5 items (STATED, wiki) | UNKNOWN | Regular enemies die silently, only bosses and named minibosses have a death cry (STATED, third party, basis not stated) |
| Survivor.io | 16 entries in a fan upload: 10 numbered mission tracks of 62 to 102 s, 2 boss tracks (STATED upload; lengths MEASURED from its timestamps) | The file names say one per mission (reading of names; not confirmed in play: UNKNOWN) | Two boss tracks, one named final (STATED upload) | UNKNOWN | UNKNOWN | UNKNOWN; a review complains of a weapon that beeps three times a second (STATED) |
| Brotato | 11 in the game files: 6 licensed stock tracks + 5 composed for streamer mode (STATED, third party count of the files) | No. Linear loops, `no per-wave variation` (STATED, third party) | UNKNOWN | UNKNOWN | 168 WAV effect files, weapons with 3 to 5 shot variants picked at random (STATED, third party count of the files) | Voice limits and ducking `Not publicly documented` (STATED, third party) |
| Halls of Torment | 17 on the soundtrack: 1 camp, 6 stage, 1 boss, 9 bard (STATED wiki; split MEASURED) | Yes, one per stage, 5:56 to 8:05 long (STATED) | One shared track, `Lord Battle`, 1:41 (STATED) | UNKNOWN | UNKNOWN | UNKNOWN |
| 20 Minutes Till Dawn | 2 in an unofficial rip (STATED; the rip may be incomplete) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | It does not: a review calls the kill sound on every enemy a `cacophony` (STATED) |
| Archero | 1 in a rip (STATED; the rip may be incomplete) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Magic Survival | 1 named library track for the main menu (STATED, wiki) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |

What no source gave for any of these games (UNKNOWN): the number of distinct sound effects (Brotato's file count is the one figure found), a published limit on how many copies of one sound play at once, and a published pitch or loudness variation range. No interview with a sound designer of Vampire Survivors or Survivor.io on these points was found.

### 2.1 Vampire Survivors

Music:
- STATED: `The base game features a total of 42 original tracks in 3 disk sides: A, B, and C.` plus 13 unlisted tracks; with expansions 209 listed and 18 unlisted. MEASURED sums: 55 and 227. Page: https://vampire.survivors.wiki/w/Music (page date Jul 27, 2026).
- STATED: per stage: `By default, when the player visits a stage, the music track of that stage will be played, unless if their selected character has their own music track`; a track picked by the player overrides both. Same page.
- STATED: boss tracks exist for named bosses (for example `Extinguished Flame`). Same page.
- STATED: chest: a `Treasure Found jingle`, then `Treasure A jingle`, `Treasure B jingle` or `Treasure C jingle` for a chest of 1, 3 or 5 items; a second full set under the name `Blast Processed`, chosen in the options. Other jingles named: `Character Reveal jingle`, `Character Unlock jingle`, `Stage Clear jingle`. The 5-item jingle runs 00:19 in play (https://vampire.survivors.wiki/w/Treasure_C_jingle). Menu music: `Side A`, `Side B`. Same wiki.
- STATED: the wiki's file category holds 130 music track files (https://vampire.survivors.wiki/w/Category:Music_track_files).
- STATED: composers Daniele Zandara, Filippo Vicarelli, Will Davies (wiki Music page). A developer in the studio's question session: `Everyone involved in the soundtrack has a background in music to a different degree (sound effect designer, piano teacher, music producer etc.)` (https://www.reddit.com/r/pcgaming/comments/16rsuh0/vampire_survivors_ama_with_developers_poncle/ , Sep 25, 2023).
- UNKNOWN: what music or sting plays at level up, at death and in the final minute; the wiki page does not say.

Effects and the horde:
- UNKNOWN: how many sound effects the game ships. No page gave a count.
- STATED (third party walkthrough, no author, no date, its basis not given): `most fodder vanishes silently on death, and only bosses and named minibosses carry a distinct death cry`; `each experience gem, coin and Floor Chicken plays a short, bright confirmation chime`; at a chest `the stage track cuts out entirely for a two-part jingle`, then resumes; `The level-up card carries its own whoosh-and-chime pair, timed to the screen flash`; `Each weapon fires with a distinct cue`; the options have separate Sounds and Music sliders. It documents no pitch variation and no limit. Page: https://teemo.dev/game-design/vampire-survivors/systems/audio-design-and-feedback/
- STATED: a fan soundboard has 19 entries; MEASURED from their names: 8 are music, 11 are effects, among them `Damage Received`, `GAME OVER`, `Jackpot Chest Drop`, `Jewel Collect`, `Knife Throwing`, `Level Up`, `Menu Selection`, `Start Button Select` (https://www.101soundboards.com/boards/76130-vampire-survivors-soundboard , Jan 26, 2023). That is a list of what one fan pulled out, not the game's count.

What its maker says:
- STATED: Luca Galante on slot games: `there's a huge attention to detail on the sounds, the animations, and the sequences, because you have so few elements to work with` (The Verge, Feb 19, 2022, https://www.theverge.com/2022/2/19/22941145/vampire-survivors-early-access-steam-pc-mac-luca-galante).
- STATED: on the chest: `One of the slot games had a really good jingle when a treasure chest opened.` `So, for Vampire Survivors, I put a lot of work into making a super rewarding and over-the-top treasure chest animation that matches a catchy little sound.` On music: `if you're not careful and use stock music elements, they can get hit with copyright claims` (of small streamers). Android Police interview, date not shown: https://www.androidpolice.com/vampire-survivors-developer-interview/
- STATED: the same question session shows a developer spending `the following 2 days looking for the right sound effect` for one small cue.

Signature sounds players and press name:
- STATED: the gem pickup: `you'll hear a delightful chime every time you pick up one of the countless experience gems`; the chest: `all backed by a catchy jingle` (The Verge, same page). A player on the gem sound: `It's like listening to a bag of popcorn in the microwave` (https://www.reddit.com/r/VampireSurvivors/comments/uhim7n/i_just_cant_get_enough_of_the_experiencegathering/). Players name the 5-item chest and the new-character sound as the best in the game (https://www.reddit.com/r/VampireSurvivors/comments/19ck4d6/what_is_the_best_sound_in_the_game_and_why_is_it/). These two player threads were read earlier today and not opened again for this part.

### 2.2 Survivor.io

- STATED: a fan upload of the game's music (`Survivor.io Original Game Music Soundtrack`, uploader Sound On, Oct 5, 2022, https://www.youtube.com/watch?v=kFonwQTDKoQ) lists 16 entries: `Main Background`, `CG 01 BGM`, `LaoHuJi BeiJing BGM`, `Mission GoldMine BGM`, `Mission1_BG` to `Mission10_BG`, `Boss Zhan BG`, `BossZhanBG_Final`.
- MEASURED from the upload's timestamps (`counts.py`): the 10 numbered mission entries run 62 to 102 seconds each, mean 74 seconds, 12:18 together; the main background entry 32 seconds; the first boss entry 34 seconds. Whether the upload plays each loop once is UNKNOWN, so these are the lengths as uploaded, not proven loop lengths. They still show the scale: about a minute a stage, not five.
- Reading (mine): the names say one track per mission and a boss track with a second, final form. UNKNOWN: whether later chapters reuse them, and what plays at a chest, at level up and at death.
- STATED (review of the game under the name Super Ninja - Survivor.io, date not shown): `The soundtrack could best be described as 'being there'.` `The sound effects are similarly functional, up until your bullet hell starts going crazy and the sounds become just a little bit too annoying. It takes a while to get used to the beeping of landmines three times every second.` https://hardcoreios.com/super-ninja-survivor-io-review/
- STATED (players, https://www.reddit.com/r/Survivorio/comments/1bd6y44/anyone_else/): `Dose anyone else just always have the game on mute entirely`; `Background music off, sound effects on.`; `If there was a way to turn off the home screen music only but still have the level music, I'd love that. The home screen music is like boring elevator muzak to me.`; `I hate that the sound is so loud even if I have my volume on the lowest setting. Gotta say, some of the music is pretty good though`.
- STATED: one review site scores it `Audio6.5/10` and says nothing more (https://bullethaven.com/mobile-reviews/survivor-io , Jan 10, 2026).
- UNKNOWN: effect count, any limit, any variation. No maker's statement on sound was found.

### 2.3 Brotato

- STATED (third party inventory of the game's own files, version 1.1.15.4): `Sound is 168 WAV effects plus a handful of MP3 and OGG files. Weapons carry their own shot sets, usually three to five variants played at random so rapid fire does not repeat`. `The music is six licensed tracks from a stock library` (named on the page) `plus five tracks by Adonai that replace them in streamer mode so that recordings avoid copyright claims.` https://teemo.dev/game-design/brotato/systems/content-inventory-and-unused-data/
- STATED (same site's audio page): the music is `linear looping tracks with no vertical layering and no horizontal re-sequencing`; `the wave boundary is the transition`; the worst case from the player alone is `~144 attack triggers per second`; `Voice limiting / ducking` is marked `Not publicly documented`. A patch `Added an accessibility option to change materials pickup sounds`. One store review: `The sound effects lack power and the satisfaction of killing something`. https://teemo.dev/game-design/brotato/systems/audio-design/
- STATED (read earlier today): the sold soundtrack has 11 tracks, 35:04 (https://vgmdb.net/album/144475); its store page says it leaves out the six stock tracks because the studio does not hold exclusive rights to them (https://store.steampowered.com/app/3281080/Brotato_Soundtrack/).
- What this shows (reading, mine): a top game of the kind shipped on stock music, then paid a composer so that streamers were not hit by claims, and could not sell the stock tracks as its soundtrack.

### 2.4 Halls of Torment and Chronicon: Survivors

- STATED: 17 tracks: `Campfire` 4:05; six stage tracks (`Haunted Caverns` 7:25, `Ember Grounds` 8:01, `Forgotten Viaduct` 8:05, `Frozen Depths` 6:47, `Chambers of Dissonance` 7:35, `The Vault` 5:56); `Lord Battle` 1:41; nine `Bardsong` tracks (three songs, each `Low`, `Medium`, `High`). https://hot.fandom.com/wiki/Soundtrack (page date Jan 9, 2026). The split into camp, stage and boss is my reading of the names; the page does not label them.
- MEASURED: stage tracks total 43:49, mean 7:18; the camp, stage and boss tracks together 49:35; all 17 together 68:29.
- STATED (developer Paul Lawitzki): `The Halls of Torment soundtrack is moody and orchestral, and it serves the purpose of underlining the ambience of each world in the game.` For one character they made `three tracks in three intensity variations. Once you would reach a certain character level, the game would fade to a higher-intensity variation of the currently played track.` https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/ (Oct 30, 2025). The page says nothing on effects for the horde.
- STATED (read earlier today): Chronicon: Survivors, 13 tracks: a main theme and, for each of 6 settings, a level track and a boss track, 3 to 6 minutes each (https://steamdb.info/app/3089240/info/). MEASURED: 1 + 6 + 6 = 13.

### 2.5 20 Minutes Till Dawn, Archero, Magic Survival, Lone Survivors

- 20 Minutes Till Dawn. STATED (review, Dec 30, 2023): `the scoring is fairly decent, with a mixture of menacing whimsy for the title screen and some pretty dynamic electronica for the stages themselves.` `But the interjection of the sound effects for when enemies are killed - especially in a game where you're killing hundreds if not thousands of mobs - makes this cacophony that becomes wildly distracting.` https://waytoomany.games/2023/12/30/review-20-minutes-till-dawn-switch/ . STATED: an unofficial rip holds 2 tracks, `Pretty Dungeon` 1:12 and `Wasteland Combat` 1:50 (https://downloads.khinsider.com/game-soundtracks/album/20-minutes-till-dawn-unofficial-soundtrack-android-ios-macos-windows-gamerip-2022). UNKNOWN: the true track count, the composer, effect counts. The store page id tried for a soundtrack (2238670) is another game, so no official soundtrack listing was found.
- Archero. STATED: `The audio design is functional rather than memorable. Sound cues for incoming attacks and skill activations do their job, and the looping background music stays out of the way without disappearing entirely.` (https://games.gg/archero/). STATED: a rip holds one track, `Main Theme`, 0:56 (https://downloads.khinsider.com/game-soundtracks/album/archero-mobile-gamerip). UNKNOWN: music per chapter, counts, limits. The fan wiki page tried (https://archero.fandom.com/wiki/Soundtrack) did not load.
- Magic Survival. STATED: `The name of the game's main menu music/song/piece is 'Surrender' by Asher Fulero.` (https://magic-survival-rpg.fandom.com/wiki/Music). That is a named outside track, so the game uses music it did not commission; which library it came from is UNKNOWN. Everything else UNKNOWN.
- Lone Survivors (a newer game of the kind; patch notes, Oct 5, 2026): `Kills have their own pop, experience pickups chime higher and higher as they chain, and levelling up, taking damage, healing and dying all have new sounds.` `Elites and bosses arrive with a horn, and the music now crossfades when they show up instead of going silent first.` https://steamdb.info/patchnotes/25721822/

### 2.6 What the record means for Dusk Knight (PROPOSALS, each from the facts above)

1. One music loop per land, one shared boss track, one track for the home screen. That is the pattern of Halls of Torment (6 stages, 1 boss, 1 camp), Chronicon and Survivor.io. Vampire Survivors has far more, built over years of expansions.
2. A chest sting that stops or lowers the music and is longer for a better chest (Vampire Survivors: three lengths). The sting, the gem pickup and the level-up are the sounds players and press name; they deserve the first takes and the most care.
3. Regular enemies do not each get a death sound. Vampire Survivors is reported to keep them silent; 20 Minutes Till Dawn is faulted for the opposite. This supports the lead's family sounds, and a strict limit on how many play (part 3.2).
4. Any sound that repeats several times a second must be soft, short and varied, or have a limit: the landmine beep of Survivor.io is the complaint to avoid.
5. Pickups that chain can rise in pitch in code from one take (Lone Survivors), which costs no extra credits.
6. Separate sliders for music and for effects, and the home screen music must be as good as the stage music or quiet: in one Survivor.io thread a player keeps effects on with music off, and another would mute the home music alone if he could.
7. Stock music carries a known cost in this kind of game: claims against streamers (Vampire Survivors' maker, Brotato's streamer mode). Part 5 weighs it.

## Part 3. Craft rules for a phone game's sound

### 3.0 The short version

| Question | Answer | Label |
|---|---|---|
| Takes for a frequent sound | 3 to 5 in the published advice; a shipped game of the kind uses 3 to 5 per weapon shot. The lead's 3 is the low end of that range | STATED |
| Variation in code | A new playback rate on every play changes pitch (and length); one page gives 0.94 to 1.06, about a semitone each way | STATED; cents MEASURED |
| Same sound at once | Cap at 2 or 3, drop the rest or cut the oldest; a cooldown for pickups | STATED |
| All sounds at once on a phone | 20 to 30 voices is named the risk zone | STATED |
| Music under an important sound | Ducking; the tool default is -6 dB with a 1 second recovery | STATED |
| Loudness of the whole mix | -16 to -18 LUFS for a handheld game, true peak not above -1 dB | STATED |
| Phone speaker | Falls away below about 800 Hz (rule of thumb), little under 200 Hz, harsh at 4 to 5 kHz, close to mono | STATED |
| Format that plays everywhere | MP3 (and AAC). Ogg Vorbis and Opus are not safe on older iPhones | STATED |
| Loop without a gap | Decode the file into memory and loop it there with loop points; a looping audio element leaves a gap with MP3 and AAC | STATED |
| Before any sound | A touch. The audio engine stays suspended until the first tap | STATED |
| iPhone silent switch | Mutes game sound made through the audio engine; does not mute an audio element | STATED |
| Another app's music | Keeps playing beside the game if the game stays the `ambient` kind | STATED |
| An ad with sound | Stop the game's sound when the ad shows, resume when it closes | STATED (Google) |
| Haptics | Only in the wrapped app on iPhone; iPhone Safari has no vibration; always optional, used sparingly | STATED |

### 3.1 Takes and variation

- STATED: `record or generate three to five versions of a frequent sound and pick a different one each time, never the same one twice in a row`; `Every time a sound plays, nudge its playback rate a small random amount, say between 0.94 and 1.06.` (Felicity Marrable, Oct 15, 2026, https://comfyengine.org/blog/game-audio-basics/). MEASURED: 0.94 to 1.06 is -107 to +101 cents, about one semitone down and up.
- STATED: `Anything the player hears often (footsteps, hits, pickups) needs 3 to 5 variations or a little random pitch, or it starts to grate.` `Make 3 or more takes per gun; they fire constantly.` (UnlockSFX, a seller of generated effects, page date Nov 18, 2026, https://www.unlocksfx.com/guides/game-sound-effects-checklist).
- STATED: `every sword swing, footstep, and impact usually has three to five variants to avoid the audio repetition that breaks immersion` (https://freegamedesigntools.com/sfx-prompt-builder/ , no date).
- STATED: shipped practice: Brotato's weapons carry `usually three to five variants played at random so rapid fire does not repeat` (part 2.3).
- STATED: a working sound designer on a game with large hordes: `Creating variations of the mob attacks and skills was important. I strived to create variations that walked the line of being different enough to avoid the repetitive nature of a frequently cast attack or skill, but not being so different that the player could still identify each attack or skill`; `trash mobs had more variations than elite mobs because of their faster rate of attacking`. No number given. (Oliver Smith, https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem)
- STATED: what the code does. In the browser's audio engine a sound's `playbackRate` is `the speed factor at which the audio asset will be played`; `Since no pitch correction is applied on the output, this can be used to change the pitch of the sample`; `detune` is the same in cents. A source `can only be played once`; `these nodes are very inexpensive to create, and the actual AudioBuffers can be reused for multiple plays of the sound.` (https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode , page date Sep 28, 2026). So one stored take can be played many times, each at its own pitch and loudness, at no cost in credits.
- STATED: the same idea in a professional tool: `The Randomizer allows you to randomly modify the property values of an object each time it is played.` (https://www.audiokinetic.com/en/public-library/2021.1.14_8108/?source=Help&id=randomizer_view)
- A second published figure, search excerpt only: `A shift of a few percent in pitch and a decibel or two in volume per play is usually enough. Large shifts change the character of the sound.` (https://horizonx.so/blog/game-sound-effects)
- UNKNOWN: a study that compares 3 takes against 5. The numbers are working advice, not measurements.
- PROPOSAL: keep the lead's rule (up to 3 takes for a frequent sound, 1 for a rare one) and make the code do the rest: never the same take twice in a row; rate 0.94 to 1.06 at random for hits, shots and footfalls; loudness within 2 dB; chained pickups step upward in pitch and reset after a pause (part 2.5). A sound that carries meaning (boss warning, hurt, save failed) gets no random pitch, because the plan says those `are the same every time` (`game-plan/GAME-PLAN-systems.md`, section 13).

### 3.2 Limits, priority, lowering the music

- STATED: the whole mix on a phone: `We consider the risk zone to be in the range of 20 to 30 simultaneous voices.`; identical sounds `are also a load on the CPU`; set priorities and voice limits (Illia Gogoliev, audio producer at Plarium, on the Audiokinetic blog, https://www.audiokinetic.com/en/blog/mobile-audio-challenges-and-solutions/ ; that figure is for a native audio engine, not a browser).
- STATED: the same sound: `limit how many copies of the same sound can play at once. Ten coins collected in one frame should not produce ten overlapping coin sounds at full volume. Cap it at two or three and drop the rest, or let a new one cut off the oldest.` (Marrable, same page as 3.1).
- STATED: the tools' words for it. FMOD: `Max Instances` (`Range: 1 to 64`); stealing `Oldest`, `Quietest`, `Virtualize`, `None`, with `stealing the oldest instance is good for when there is lots of frequent collision-triggered events`; `Cooldown`: `how soon an instance of this event can be played after an instance of this event has started to play`, `This can be used in situations such as pickup sounds where a player can pickup lots of items at the same time`; `Priority` from `Lowest` to `Highest`, `useful for ensuring instruments of events essential to your game, such as background music and dialogue, are not stolen by instruments of less important events, such as footsteps and ambience`. (https://fmod.com/docs/studio/event-macro-controls-reference.html , page date Oct 27, 2026)
- STATED: Wwise: `Playback Limit`: `A limit to the number of instances that can be played at any one time`; `Playback Priority`: `The importance of one object relative to another`; with equal priority `you can choose to kill the newest or the oldest instance`; `Volume Threshold`: `A certain volume level below which objects are not played.` (https://www.audiokinetic.com/library/edge/?source=Help&id=managing_priority)
- STATED: a horde game in practice: `it was very important to limit the voices of mob attacks and skills that had a high rate of fire. Not doing this could lead to machine gun-like effects`; mob sounds are kept `short and to the point`; `Trash mobs usually don't have a pre-attack sound. Their attacks are commonly low damage and therefore low priority for the player.` (Oliver Smith, Wolcen page above)
- STATED: lowering the music: Wwise auto-ducking: one bus `can lower the volume of other busses`; `Volume` `defaulting to -6` dB; `Fade Out`, `Fade In`; `Recovery Time` `Default value: 1` second (https://www.audiokinetic.com/library/edge/?source=Help&id=auto_ducking_tab). In the kind: Vampire Survivors cuts the stage music for the chest jingle (part 2.1); Lone Survivors crossfades at a boss `instead of going silent first` (part 2.5).
- STATED: starting levels by group, one page's table: player actions -6 dB, important feedback (hit, pickup, death) -4 dB, enemies and world -10 dB, footsteps -16 dB, ambience -20 dB, music -14 dB, interface clicks -12 dB; `Put each group on its own bus` (Marrable, same page).
- UNKNOWN: the limit a phone browser's audio engine can carry before it stutters. No page gave a number for Safari or Chrome on a phone. It has to be measured on the target phones.
- PROPOSAL (starting values to be tuned by ear on a phone; the sources give the kind of rule, the exact numbers are mine):
  - Whole mix: at most 16 effect voices beside the music and one ambience bed, under the 20 to 30 risk zone.
  - Same sound: at most 3 at once for player weapons, 2 for an enemy family, 1 for any interface sound; a new play replaces the oldest.
  - Cooldown: an enemy family sound not more often than every 60 ms, a pickup chime every 40 ms, so a hundred deaths in one second make a patter, not a wall.
  - Priority, highest first: 1 warnings and hurt (boss warning, player hurt, low health, save failed); 2 rewards (chest, level up, evolution); 3 player weapons; 4 elites and bosses; 5 regular enemy families; 6 pickups; 7 ambience. A lower group never takes a voice from a higher one.
  - Music lowered by 6 dB under the boss warning and the level-up card, with a fade of about 0.2 s down and 1 s back; stopped or lowered by 12 dB for the chest sting; lowered on the pause screen.
  - For the writer to weigh: a regular enemy's death is carried by the hit sound of the weapon that killed it and one soft family death sound under the limit above, not by a sound per body; an enemy family's own louder sounds are kept for attacks the player must dodge.

### 3.3 Loudness, and what a phone speaker loses

- STATED: an international recommendation for games: `A video games' output should be scaled so that a 30-minute integrated window is measured at no higher than -23 loudness unit relative to full scale (LUFS) with a deviation of +/- 2 loudness unit (LU).` For a game `specifically designed for game play on a handheld or portable device with on board loudspeaker with insufficient dynamic range` `an alternative -18 LUFS +/- 2 LU can be used, and the inclusion of a headphone output safety mode with reduction of 5 dB is strongly recommended`. (ITU-T H.872, 10/2024, https://www.itu.int/rec/dologin_pub.asp?lang=e&id=T-REC-H.872-202410-I!!PDF-E&type=items ; the page's minus and plus-or-minus signs are written here in plain letters)
- STATED: `Sony, Nintendo and Microsoft, through the Game Audio Network Guild, also recommend -24 LUFS for console games and -16 LUFS for portable games (originally it was -18 LUFS for portable Sony consoles).` `The Audio Engineering Society recommends not to go beyond -16 LUFS`. `The maximum amplitude of a wave form should not not be higher than -1 dB.` (Tim Reichert, page date Sep 6, 2026, https://tim-reichert.com/your-game-is-too-loud/ ; he cites the GANG IESD mix recommendation v03.02, Sony ASWG-R001 v1.10 and the AES streaming recommendation. Those three documents were not opened here.)
- STATED: `Follow the Sony (-18 LUFS) and Google Developers (-16 LUFS) recommendations for the mix level.` `Developers have to make everything a little louder and more compressed for mobile phones than for desktop computers or consoles.` `phones are severely limited in dynamic range`. `Create two mixes, one for headphones and one for speakers, with dynamic state changes.` (Gogoliev, Audiokinetic blog, same page as 3.2). UNKNOWN: Google's own page with the -16 figure; it was not found.
- STATED: the speaker: `Mobile speakers tend to drop off at around 800Hz. This will vary from handset to handset, but as a general rule of thumb it's a safe starting point to work with.` `4-5kHz can be particularly pronounced on mobile handsets`; a build up there `will get fatiguing to listen to quickly`. `Some of the earliest fall off is at 10kHz.` `Many mobile phone speakers are either mono or the speakers are so close together that they can appear to be mono`. The check: a high pass filter at `800Hz, 400Hz and 200Hz` on the master while reviewing. The fix: `try subtle Distortion or Saturation to add upper harmonics to your bass and low end elements`. `If your audio still has impact, definition and clarity at low levels, you can be confident that it will sound great on mobile speakers.` (Oliver Smith, Aug 23, 2021, https://www.oliversmithsound.com/blog/how-to-make-your-mobile-game-sound-better)
- Two more pages, search excerpts only: `Phone speakers can't reproduce bass below 200 Hz` and `typically 200 Hz to 12 kHz` (https://clickyapps.com/creator/video/guides/mobile-first-mixing-eq-leveling); 20 to 80 Hz `Effectively Invisible`, 80 to 250 Hz `Some phones hint at it` (https://audioforgepro.com/blog/mobile-audio-optimization-guide).
- UNKNOWN: a measured response curve for a current iPhone or Android speaker from its maker. The figures above are practitioners' rules of thumb.
- PROPOSAL:
  - Target for the whole game mix: -16 to -18 LUFS integrated over a full run, measured on a recording of real play, true peak not above -1 dB. A limiter on the master bus holds the peak when the horde is thick.
  - Every sound must still be recognisable with everything under 400 Hz removed, and must work in mono. This belongs in each sound's description: weight comes from the low mids and a sharp attack (iron, wood, bone), not from a deep boom. A boss's low rumble needs an upper layer (a crack, a roar, a rattle) that survives the speaker.
  - Nothing bright and steady: the 4 to 5 kHz band tires the ear on a phone, and a bright sound that repeats is the landmine beep of part 2.2.
  - Each file is delivered at an even level (PROPOSAL: peaks near -3 dB) and the balance is made in code by group, starting from the table in 3.2.
  - One mix for speaker and headphones in the first build; a second headphone mix is `could`.

### 3.4 File formats, sizes, loops, start delay

What plays everywhere:
- STATED (codec guide, page date Oct 13, 2026, https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs): MP3: Chrome, Edge, Firefox, Opera `Yes`, Safari `3.1`. `AAC is likely your best choice if you can only support one audio format.` Opus: Safari `11`, with `Safari supports Opus in the <audio> element only when packaged in a CAF file`. Vorbis: Safari `No`.
- STATED (support tables, data date Mar 5, 2026): Opus on Safari for iPhone: partial from 11 to 18.3, supported from 18.4 (https://caniuse.com/opus). Ogg Vorbis on Safari for iPhone: not supported up to 17.3, partial 17.4 to 18.3, supported from 18.4 (https://caniuse.com/ogg-vorbis). Chrome for Android supports both. The two sources differ on the newest iPhones; they agree that older iPhones do not play Ogg Vorbis.
- STATED: the common sound library for browser games: `your best bet is to default to webm and fallback to mp3`; it `selects the first compatible sound from your array of sources` (https://github.com/goldfire/howler.js/blob/master/README.md).
- STATED: what ElevenLabs delivers (part 1.2): `Output formats: MP3 for all effects; WAV at 48 kHz for non-looping effects`. So a looping bed arrives as MP3 only.
- Reading: MP3 is the one format that both arrives from ElevenLabs for every sound and plays in every browser and in the wrapped app (on iPhone the app's web view is WebKit as well; that is general knowledge of Capacitor, not read from a page today). A second format is an optimisation, not a need.

Loops without a gap:
- STATED: `encoders add at least 1024 samples of silence before the first 'true' audio sample, and often add more. This is called variously 'priming', 'priming samples', or 'encoder delay'`; in 2016 an AAC clip decoded by Chrome, Firefox or Edge showed `a huge gap. By huge I mean 45 milliseconds`, `Safari on the other hand gets it spot-on, no gap at all`; the remedy: `we can work around the gap by finding out how long it is`, then set `loopStart` and `loopEnd` on the buffer source (Jake Archibald, Nov 29, 2016, https://jakearchibald.com/2016/sounds-fun/). MEASURED: 1024 samples at 44.1 kHz is 23.2 ms; 45 ms is 1,984 samples. Whether today's browsers still leave that gap is UNKNOWN; the page is ten years old.
- STATED: the loop controls exist for decoded sound: `loop`, `loopStart` (`the time, in seconds, at which playback of the AudioBuffer must begin when loop is true`), `loopEnd` (MDN, AudioBufferSourceNode page above).
- STATED, search excerpt only: `most encoders insert a small amount of silence at the very start of the stream plus extra padding samples at the end`; with the `<audio loop>` attribute `you hear a tiny click or gap at the seam every cycle`; `The reliable fix is to decode the file with the Web Audio API` and loop the buffer, with `loopStart` and `loopEnd` if silence remains (https://playgama.com/blog/business-faqs/why-does-audio-fail-to-loop-cleanly-in-mp3-format-in-browser/).
- STATED: an engine's own advice: `Consider using WAV for short and repetitive sound effects, and Ogg Vorbis for music, speech, and long sound effects. MP3 is useful for mobile and web projects where CPU resources are limited`; `Unlike WAV files, Ogg Vorbis and MP3 only support a 'loop begin' loop point, not a 'loop end' point.` (Godot docs, https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_audio_samples.html)
- STATED: a generated bed may not join by itself: `The loop-readiness instruction does not always produce a perfect loop, so we will need to crossfade the endpoints in post-processing.` (https://www.strayspark.studio/blog/ai-sound-design-indie-games-pipeline , Mar 24, 2026; about generated ambience in general, not ElevenLabs by name). Part 1.8 item 8 already lists the join as heard, not read.
- PROPOSAL: every looping sound (beds and music) is decoded into memory and looped there, never with a looping audio element. At build time a script measures the silence at the head and tail of each loop file and writes the two loop points beside it. If a bed's ends do not match, the build crossfades the tail into the head (free, local) before any second take is paid for.

Start without delay:
- STATED: `it's more common to use the former` (an audio element) `when you are working with full-length tracks, and the latter` (fetch and decode into a buffer) `when working with shorter, more sample-like tracks.` (https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices , page date Aug 27, 2026)
- STATED: for games: audio sprites: `rather than having a bunch of small audio files that take time to load and play, we have one larger audio file containing all the smaller audio snippets we need`; `You'll also reduce the number of server requests and save bandwidth.`; `Buffering is disabled before playback has been initiated.`; `preloading is still useful` (https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games , page date Jan 25, 2026). Howler: `html5`: `This should be used for large audio files so that you don't have to wait for the full file to be downloaded and decoded before playing.`
- PROPOSAL: effects are fetched and decoded before the first fight (the must tier first, the rest while the title screen is up) and played from memory, which is what removes the start delay. Whether to pack them into sprites or leave them as files is a build choice with no effect on the sound list or the credits.

Sizes (MEASURED arithmetic in `counts.py`; bit rate times seconds):
- On disk: one second of sound is about 12 KiB at 96 kbps and 16 KiB at 128 kbps (one second of plain mono WAV at 44.1 kHz, 16 bit, is 86 KiB). A 20 second bed at 128 kbps is 312 KiB, a 30 second bed 469 KiB.
- Music on disk at 128 kbps: 15.5 minutes is 14.2 MiB; 29 to 30 minutes about 27.5 MiB; 63.7 minutes 58.3 MiB. At 192 kbps: 21.3, 41.2 and 87.5 MiB.
- In memory once decoded (assumption, not from a fetched page: 32 bit samples at 44.1 kHz): a 30 second stereo bed is 10.1 MiB, a 1.5 minute stereo loop 30.3 MiB, a 3 minute track 60.6 MiB, a 7 minute track 141.3 MiB. Eleven short tracks decoded at once would be 313 MiB, so only the playing track is held.
- Reading: decoded loops are cheap for beds and for music loops of a minute or two, and too heavy for seven-minute tracks on a phone. Long tracks would have to play through an audio element, which brings back the gap and, on iPhone, the silent switch problem of 3.5. This is a reason for short music loops (part 5).
- UNKNOWN: the memory a phone browser tab or a Capacitor web view may use before it is closed by the system. To be measured on the target phones.

### 3.5 What the phone requires

The first touch:
- STATED: `If an AudioContext is created before the document receives a user gesture, it will be created in the 'suspended' state, and you will need to call resume() after the user gesture.` (Chrome, policy `launched in Chrome 71`, https://developer.chrome.com/blog/autoplay/). `Create or resume context from inside a user gesture` (MDN best practices page above). iPhone: `Safari on iOS has required a user gesture to play media in a <video> or <audio> element.` (WebKit, Jul 25, 2016, https://webkit.org/blog/6784/new-video-policies-for-ios/). `Many browsers will ignore any requests made by your game to automatically play audio; instead playback for audio needs to be started by a user-initiated event, such as a click or tap.` (MDN games audio page above). A blocked start can be seen: `play()` returns a promise that `is rejected when playback fails to begin (such as if autoplay is denied)` (https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay , page date Sep 10, 2026).
- STATED: Howler's answer: `By default, audio on mobile browsers and Chrome/Safari is locked until a sound is played within a user interaction, and then it plays normally the rest of the page session`; it tries `to silently unlock audio playback by playing an empty buffer on the first touchend event`.
- UNKNOWN: whether the Capacitor web view on iPhone and Android also demands the touch; it is a setting of the web view and was not read. PROPOSAL: behave as if it does everywhere. The plan already has a first screen with a control to press before any fight (`game-plan/GAME-PLAN-systems.md`, line 63: `Title: Ride and a small gear, so sound, flashing and controls can be set before any fight`); the first tap there starts the audio engine. No sound is planned before that tap.

The silent switch on an iPhone:
- STATED (Apple): `People switch a device to silent when they want to avoid being interrupted by unexpected sounds`; `they also want to silence nonessential sounds, such as keyboard clicks, sound effects, game soundtracks, and other audible feedback.` (https://developer.apple.com/design/human-interface-guidelines/playing-audio)
- STATED (WebKit engineer Jean-Yves Avenard on bug 237322, `webaudio api is muted when the iOS ringer is muted`, status `RESOLVED CONFIGURATION CHANGED`): `By default the type is ambient and so audio will be muted if the phone is muted.` `Since iOS 17, you can set the audio session type to 'playback'.` (https://bugs.webkit.org/show_bug.cgi?id=237322)
- STATED (developer write-up, Aug 4, 2026): with the switch on silent `an <audio> or <video> element keeps playing` while `everything through the Web Audio API goes silent`; `WebKit maps playback to AVAudioSessionCategoryPlayback, which interrupts other non-mixable sessions and does not resume them. So the moment your page makes a sound, the user's music or podcast stops.`; its advice: `The sound is background - ambience under someone else's audio - stay mixable and accept being silent-switch-muted.` (https://blog.lans.cloud/ios-silent-switch-web-audio). The setting exists in Safari on iPhone from 16.4 and not in Chrome (https://caniuse.com/mdn-api_audiosession); the types are listed at https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type (`ambient`: `Ambient audio that can mix with other types of audio`).
- PROPOSAL: the game obeys the switch, as Apple asks of game sound. All game sound, music included, goes through the audio engine and the session type is left at `ambient`. No audio element is used for game sound on iPhone, because an element would keep the music playing while the effects fall silent. The cost: a player whose phone is on silent hears nothing and may think sound is broken, so the settings panel says, in a line under the sliders, that the phone's silent switch also silences the game. Whether the wrapped app behaves the same as Safari is UNKNOWN until tried on a phone (one forum report, search excerpt only, says a web view's audio elements ignore the switch: https://developer.apple.com/forums/thread/24464).

Another app's music:
- STATED (Apple): `don't make people stop listening to music from another app if you don't need to.` Category `Ambient`: `Sound isn't essential, and it doesn't silence other audio. For example, a game that lets people play music from another app during gameplay in place of the game's soundtrack.` `Responds to the silence switch. Mixes with other sounds. Doesn't play in the background.` Category `Solo ambient`: `Sound isn't essential, but it silences other audio. For example, a game with a soundtrack.` (same Apple page)
- STATED (Android): `Only one app can hold audio focus at a time.` When another app takes it `your app should pause playing or lower its volume`; from Android 12 `The system forces audio playback from an app to fade out when another app requests audio focus.` (https://developer.android.com/media/optimize/audio-focus)
- UNKNOWN: whether a web page or a web view on Android takes audio focus (and so pauses the player's music) when the game's audio engine starts. To be tried on a phone.
- PROPOSAL: on iPhone the `ambient` type gives Apple's second example for free: the player's own music keeps playing and the game's effects mix over it. The game cannot tell from a web page that other music is playing, so the player turns the game's music down with the music slider; the effects slider is separate (part 2.6 item 6).

A call, the app in the background:
- STATED (Apple): an interruption `can be resumable, like an incoming phone call, or nonresumable`; the ambient kinds do not play in the background.
- STATED (Android quality list): `Audio_Playback_Resume`: `If the app is in the background and audio is paused, audio resumes when the app returns to the foreground, or the app must indicate to the user that playback is in a paused state.` `Audio_Focus_Change`: `App should handle other apps' requests for audio focus.` (https://developer.android.com/docs/quality-guidelines/core-app-quality)
- STATED (Capacitor): the app can listen for `pause` (`On iOS it's fired when the native UIApplication.didEnterBackgroundNotification event gets fired. On Android it's fired when the Capacitor's Activity onPause method gets called.`), `resume`, and `appStateChange` (https://capacitorjs.com/docs/apis/app). Howler by default `Automatically suspends the Web Audio AudioContext after 30 seconds of inactivity` and `Automatically resumes upon new playback`.
- UNKNOWN: the exact state the audio engine is left in after a phone call on each system. To be tried on a phone.
- PROPOSAL: when the app or the browser tab is hidden or paused (a call, the home button, a notification pulled down, the screen locked), the run pauses and the audio engine is suspended at once; nothing plays in the background. On return the game is on its pause screen and silent; sound resumes when the player taps to continue, which also satisfies the first touch rule again if the system dropped it.

An ad that plays its own sound (the plan has an ad at death for an extra try, by the player's choice; `RESEARCH-TASK.md`, part 3):
- STATED (Google, full-screen ads): `Remember to pause the action when displaying an interstitial ad.` `when you make the call to display an interstitial ad, be sure to pause any audio output being produced by your app. You can resume playing sounds in the adDidDismissFullScreenContent: event handler` (https://developers.google.com/admob/ios/interstitial). The rewarded format has the same pair of events, `onAdShowedFullScreenContent` and `onAdDismissedFullScreenContent`; its page says nothing of sound (https://developers.google.com/admob/android/rewarded).
- STATED (Google): `If your app has its own volume controls (such as custom music or sound effect volumes), disclosing app volume to Google Mobile Ads SDK` `allows video ads to respect app volume settings.` Methods `setAppVolume()` (`0.0` to `1.0`) and `setAppMuted()`. `Video ads that are ineligible to be shown with muted audio are not returned for ad requests made when the app volume is reported as muted or set to a value of 0. This may restrict a subset of the broader video ads pool from serving.` (https://developers.google.com/admob/android/global-settings). Search excerpt only, Google's ads developer blog, Feb 2023: `Only toggle applicationMuted if the user selects your custom mute button.`
- UNKNOWN: which ad service and which Capacitor plugin the build will use, and whether that plugin passes these two settings through. Not in the files I was given.
- PROPOSAL: when the player chooses the ad, the game fades its own sound out in about 0.3 s and suspends the audio engine before the ad shows; when the ad is closed (finished or not) the engine resumes and the music returns with the revive. No game sound plays under an ad. If the player has turned both sliders to zero, the game tells the ad service it is muted, at the stated cost of fewer ads to choose from; otherwise it reports nothing and the ad plays at the phone's volume.

### 3.6 Apple's and Google's own guidance, gathered

- Apple, sound (https://developer.apple.com/design/human-interface-guidelines/playing-audio): silence game sound on the silent switch; pick the category that fits (`Ambient` for a game that lets other music play); do not stop another app's music without need; `Adjust levels automatically when necessary - don't adjust the overall volume. Your app can adjust relative, independent volume levels to achieve a great mix of audio, but the system volume always governs the final output.`; resume after an interruption only when it is the resumable kind. All STATED.
- Apple, haptics (https://developer.apple.com/design/human-interface-guidelines/playing-haptics): see 3.7. STATED.
- Google, Android (pages in 3.5): ask for audio focus when sound starts and give it up when it stops; handle another app's request; resume or show the paused state on return. The background playback rows (`Audio_Playback_Background`, `Audio_Notification_Style`) are for apps that play in the background, which this game does not. STATED; the last sentence is my reading.
- Google, ads: pause the app's sound under a full-screen ad; report the app's own volume or mute only if the app has its own controls. STATED.
- A third body, not Apple or Google: the Game Accessibility Guidelines, basic level (https://gameaccessibilityguidelines.com/basic/): `Provide separate volume controls or mutes for effects, speech and background / music`; `Ensure no essential information is conveyed by sounds alone`; `Include toggle/slider for any haptics`. STATED. The plan already holds the second (`game-plan/GAME-PLAN-systems.md`, section 13: `Nothing a player needs is in sound alone`).
- UNKNOWN: a Google page that gives a loudness figure for Android games (3.3).

### 3.7 Haptics beside sound

- STATED (Apple): `Use haptics consistently throughout your app or game.` `Prefer using haptics to complement other feedback in your app or game.` `you generally want to match the intensity and sharpness of a haptic with the intensity and sharpness of the animation it accompanies. You can also synchronize sound with haptics`. `Avoid overusing haptics. Sometimes a haptic can feel just right when it happens occasionally, but become tiresome when it plays frequently.` `Make haptics optional. Let people turn off or mute haptics, and make sure people can still enjoy your app or game without them.`
- STATED (Capacitor Haptics, https://capacitorjs.com/docs/apis/haptics): `impact` with `ImpactStyle.Heavy`, `Medium`, `Light`; `notification` with `NotificationType.Success`, `Warning`, `Error`; `vibrate` with a duration (default `300` milliseconds); `selectionStart`, `selectionChanged`, `selectionEnd`. `On devices that don't have Taptic Engine or Vibrator, the API calls will resolve without performing any action.`
- STATED: in a browser: `vibrate()` `pulses the vibration hardware on the device`; `Sticky user activation is required.` (https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate). Support: Safari and Safari on iPhone `Not supported`; Chrome for Android supported (https://caniuse.com/vibration , data date Mar 5, 2026).
- So (reading): on an iPhone, haptics exist only in the wrapped app. In the Safari version there are none. On Android the browser can vibrate, crudely; the app can do more.
- STATED: the plan's settings panel already carries vibration (`game-plan/GAME-PLAN-systems.md`, decision row D49: `Sound and music, vibration, effects, damage numbers, joystick and quality`).
- PROPOSAL: a haptic goes with a sound only for rare, heavy moments, each the same every time: the player is hurt (medium), the boss warning (heavy), the chest opening (success), level up (light), the knight's death (error), a lord's fall (heavy). Never for kills, pickups or the player's own repeating weapons, which fire many times a second. The game must read fully without them, since the Safari version has none. Haptics cost no credits and add no line to the sound list; they belong in the rules.

## Part 4. Counts

### 4.1 What shipped games of the kind hold (all from part 2)

| Game | Sound effects | Music tracks | Label |
|---|---|---|---|
| Brotato | 168 WAV files, takes included (weapons have 3 to 5 each) | 11 in the files (6 stock + 5 composed) | STATED, third party count of the game files |
| Vampire Survivors | UNKNOWN | 55 base, 227 with expansions; at least 9 named jingles beside them (Treasure Found, Treasure A, B, C in two sets, Character Reveal, Character Unlock, Stage Clear) | STATED wiki; sums MEASURED |
| Halls of Torment | UNKNOWN | 17 (8 without the one character's 9 bard tracks) | STATED wiki; split MEASURED |
| Chronicon: Survivors | UNKNOWN | 13 (1 + 6 level + 6 boss) | STATED |
| Survivor.io | UNKNOWN | 16 entries in a fan upload | STATED |
| 20 Minutes Till Dawn | UNKNOWN | at least 2 (a rip) | STATED |
| Archero | UNKNOWN | at least 1 (a rip) | STATED |
| Magic Survival | UNKNOWN | at least 1 named | STATED |

The only effect count for a shipped game of the kind is Brotato's 168 files. How many distinct sounds those files make is UNKNOWN; with 3 to 5 takes on the weapons it is well under 168.

### 4.2 Published ranges for a whole game (none is about this kind alone; all are advice pages, several from sellers of sound tools)

| Source | What it counts | Range | Page |
|---|---|---|---|
| Sorceress (May 4, 2026) | `A complete indie-game SFX pack`, distinct effects | 30 to 80 | https://sorceress.games/blog/ai-sound-effects-generator-build-a-full-sfx-pack-from-prompts |
| UnlockSFX (Nov 18, 2026) | `A small game`, distinct sounds, `and more once you count variations` | 30 to 100 | https://www.unlocksfx.com/guides/game-sound-effects-checklist |
| Free Game Design Tools (no date) | `A small jam game` | 20 to 40 | https://freegamedesigntools.com/sfx-prompt-builder/ |
| Free Game Design Tools | `A short narrative-driven indie title`, unique | 100 to 200 | same page |
| Free Game Design Tools | `A full-length action or RPG indie game`, `once you account for variations` | 400 to 800 | same page |
| StraySpark (Mar 24, 2026) | `A small game`, `unique sound effects` | 200 to 500 | https://www.strayspark.studio/blog/ai-sound-design-indie-games-pipeline |
| Cubix (Oct 27, 2026) | one worked example: a 2D mobile game of eight levels, `About 120 custom effects, plus some library sounds`, `10 minutes of looping music`; `This example is an illustration. It is not a verified benchmark.` | 120 | https://www.cubix.co/blog/game-sound-design-how-audio-shapes-players/ |

All STATED. The pages disagree by a factor of ten because they count different things (distinct sounds, or files with takes) for games of different size. None names its evidence.

### 4.3 By kind

| Kind | Published range | Shipped games of the kind | The plan's own Nov 27 list |
|---|---|---|---|
| Interface | 5 to 15 (`UI sounds`, Sorceress) | UNKNOWN | 14 |
| Player (movement, hurt, death) | 5 to 10 (`Movement`, Sorceress) | UNKNOWN | 20 (knight and mount) |
| Weapons | 5 to 15 (`Combat`) plus 4 to 12 (`Magic / abilities`), Sorceress | Brotato: a shot set of 3 to 5 takes for each weapon; Vampire Survivors: `Each weapon fires with a distinct cue` (third party) | 66 |
| Enemies | no range found: UNKNOWN | Vampire Survivors: regular enemies silent on death (third party); otherwise UNKNOWN | 27 |
| Bosses and elites | no range found: UNKNOWN | Vampire Survivors: a death cry for bosses and named minibosses (third party); Lone Survivors: a horn on arrival | 24 |
| Pickups and rewards | 3 to 6 (`Stingers / victory`, Sorceress) | Vampire Survivors: a chime for gem, coin and food; 4 chest jingles in each of 2 sets; reveal, unlock and stage clear jingles; a level-up pair | 24 (12 pickups + 12 cards, chests and milestones) |
| Ambience | 3 to 8 (`Environment / ambient`, Sorceress) | UNKNOWN: no page says any of these games ships ambience beds | 18 |
| Music | 10 minutes of loops in one worked example (Cubix) | 8 to 17 tracks for a game with 6 stages (Halls of Torment, Chronicon); 16 for Survivor.io; 11 in Brotato; 55 in Vampire Survivors' base game | not in that list |

Labels: the published column and the shipped column are STATED by the pages in parts 2 and 4.2. MEASURED: Sorceress's six categories sum to 25 to 66, not the 30 to 80 of its own headline. The last column is STATED by `research/round2/sound_asset_list.md`, table under `Source split`, and its sum is MEASURED: 193 cue IDs. That list is the plan's own earlier proposal, not a shipped game, and it was written for 6 lands; it is here only as a yardstick.

### 4.4 What to take from it (PROPOSAL)

- No source gives the count by kind for a shipped game of this kind. The honest statement for the plan is: one shipped game of the kind holds 168 effect files (Brotato); general advice puts a small game at 30 to 100 distinct sounds and a full action game at 400 to 800 files with takes.
- A list for Dusk Knight of roughly 150 to 250 distinct sounds, before takes, sits between those marks, and above Brotato because Dusk Knight has more kinds of thing to voice (PLAN.md, answers of Nov 27: `18 weapons in six elements, the mount, 12 enemy behaviours with 10 regular enemies and 4 elites or bosses per landscape`; 8 lands, PLAN.md table row `Landscapes`). The range is my judgment, not a sourced figure.
- The weight by kind in every source is the same: weapons are the largest group, interface and pickups are small, and the horde is the smallest per body. The writer's family rule keeps the enemy line from growing with 8 lands times 10 enemies.
- Music for a game of 8 lands, on the pattern of the games with 6 stages: 8 land tracks, 1 boss track, 1 home track, and 1 for the lord at the end of a land if the lords are to stand apart: 11 tracks. Stings (chest, level up, victory, defeat) are short and belong in the effects list.

## Part 5. The music route

### 5.0 The recommendation in three lines (PROPOSAL)

1. Route: Brandon supplies the music from royalty-free sources at zero credits (HIS, Nov 27, 2026: "I can use royalty, free music"), on one condition that only he can meet: all the tracks come from one composer or one pack, so that the eight lands sound like one game.
2. Size: 11 tracks, short loops: 8 land loops of about 1.5 minutes, 1 home, 1 boss, 1 lord. About 15.5 minutes in all (MEASURED sum).
3. The ElevenLabs route stays in the budget as its own priced line that he can switch on: 15,500 credits for one take of that set at the part 1 rate, 31,000 with a second take of each (MEASURED arithmetic). If he cannot find one composer's set, the whole set moves to ElevenLabs; the two sources are not mixed.

### 5.1 The track list both routes are measured against (PROPOSAL)

| Track | Where it plays | Count |
|---|---|---|
| Home | title, menus, shop | 1 |
| Land loop | levels of that land | 8 |
| Boss | while a boss is alive | 1 |
| Lord | the lord on level 10 of a land | 1 |

Plan facts behind it: 8 lands of 10 levels (PLAN.md, table row `Landscapes (the plan calls them lands)`); bosses in every level and one lord on level 10 (PLAN.md, rows `Named elites, giants, bosses and lords per land` and `Bosses in one level`); runs of 8 to 10 minutes, 15 for the final level of a land (HIS, Nov 27: "I agree with the run length I think 8 to 10 minutes is probably good for each level with 15 minutes being for the final level that unlocks the next portion of the game").

Three sizes, by how long a land loop is (MEASURED in `counts.py`; credits at 1,000 a minute, part 1.7):

| Size | Land loop | Whole set | One take of each | Two takes of each | Pattern it follows |
|---|---|---|---|---|---|
| Short | 1.5 min | 15.5 min | 15,500 | 31,000 | Survivor.io: mission tracks of 62 to 102 s |
| Middle | 3 min | 29.0 min | 29,000 | 58,000 | Chronicon: 3 to 6 min |
| Long | 7 min | 63.7 min | 63,700 | 127,400 | Halls of Torment: 5:56 to 8:05 |

- MEASURED: in a run of 8 to 10 minutes a 1.5 minute loop comes round 5.3 to 6.7 times, a 3 minute loop 2.7 to 3.3 times, a 7 minute track 1.1 to 1.4 times. In the 15 minute final level: 10 times, 5 times, 2.1 times.
- MEASURED against the monthly generation limits of the music terms (part 1.5: 17 minutes on Starter, 62 on Creator, 304 on Pro): one take of the short set is 0.9 of a Starter month; the middle set is 1.7 Starter months or half a Creator month; the long set is a full Creator month for one take.
- PROPOSAL: the short size. Reasons: it is the scale of Survivor.io's tracks as uploaded (part 2.2); a decoded loop of 1.5 minutes fits in a phone's memory and loops without a gap, a 7 minute track does not (part 3.4); several players in one Survivor.io thread play with the music off (part 2.2), so more minutes of music may not be heard; and it is the size at which either route is affordable. What is lost: a loop heard six times in a run must be good and must not have a hook that wears out. If he wants more, lengthen the home track first: it is the one a Survivor.io player singled out as tiresome.

### 5.2 The two routes weighed

| Question | ElevenLabs (Eleven Music) | Supplied by Brandon, royalty-free |
|---|---|---|
| One character across eight lands | Possible in principle: one written style sheet used in every prompt, and the features of part 1.5 (an audio reference of about 30 s; Finetune). How well it holds over 11 tracks is UNKNOWN until heard | Depends on the source. Tracks picked one by one from a library will not match. One composer's album or one pack will. That such a set exists in his sources, in the right mood, is UNKNOWN to me |
| Loops that join | No loop switch for music (part 1.5); the join is `heard, not read` (part 1.8 item 8); delivered as MP3, so the code must set loop points either way (part 3.4) | UNKNOWN per pack: whether its tracks are cut as loops is said on the pack's own page. The code sets loop points either way |
| Rights in a store release | Self-serve plans allow game use only while the game is an `Indie Game` under the music terms (part 1.5: the game under 500,000 dollars lifetime, the publisher under 1,000,000 dollars a year from games), else an Enterprise Music plan within 60 days. A free game fits today; the condition stays for the life of the game | His to handle: house rule 16, `He handles licensing. Builders do not raise licence questions`. So none are raised here |
| Cost in credits | 15,500 to 127,400 by size and takes (table above), the largest single line of the budget, at a rate not yet measured on his account (part 1.8 item 7) | 0 |
| Cost in his time | Writing and judging: each take must be listened through for the join and the character | Finding and judging: one search for a set that fits |
| What the competitors do | No game of the kind in part 2 is known to ship generated music (UNKNOWN for all) | Brotato shipped on six stock tracks; Magic Survival uses a named outside track. Vampire Survivors, Halls of Torment and Chronicon paid composers |
| The known harm | UNKNOWN: whether generated tracks can draw claims on players' videos | Claims against streamers: Vampire Survivors' maker (`if you're not careful and use stock music elements, they can get hit with copyright claims`) and Brotato's streamer mode (part 2). One seller of game music states the remedy from its side: `All our royalty-free game music is not content ID registered` (https://wowsound.com/faq/) |

Two facts from sellers' and guides' pages, for his use and not as questions (STATED): one seller does not allow its tracks `to be sold or redistributed separately as an OST` (https://wowsound.com/faq/), which is what Brotato met with its six stock tracks; and a guide of Nov 3, 2026 advises `Add a streamer mode` and `Publish a music page` for a game on licensed music (https://oryn.dev/blog/royalty-free-game-music). The same guide's line on ElevenLabs, `'Studio Games' excluded below the top Enterprise plan`, is shorter than the music terms themselves; part 1.5 has the terms.

### 5.3 Why the supplied route (PROPOSAL, reasons in order of weight)

1. It removes the largest and least certain line from the budget. The music rate, the join and the hold of one character are all UNKNOWN until calls are made, and house rule 17 allows no call before the budget. A budget whose biggest line rests on three unknowns is a weak budget; with music supplied, the credits go to what only ElevenLabs can do for this game, which is the effects and the beds.
2. The kind allows it. Brotato shipped on stock tracks; several players in one Survivor.io thread play with the music off. Nothing in part 2 shows a game of the kind judged by its music; the sounds players name are the pickup, the chest and the level-up.
3. The rights are simpler to hold. A track he licensed stays licensed; the ElevenLabs music rights carry a condition on the game's and the publisher's income for as long as the game is out.
4. It is his own offer, and house rule 16 already places the licensing with him.

What it gives up: tracks made for these eight lands, and the certainty of one voice. That is why the one condition matters. If the set he finds is from one hand, the eight lands will sound more alike than eight generated tracks would, not less.

### 5.4 What each route needs

The supplied route needs, from the plan:
- The track list of 5.1 written out track by track (where it plays, mood, tempo, instruments, length, loop), so that he can search against it. The lead's decision 2 already asks for this.
- A rule that all tracks come from one composer or one pack, each a loop or with a clean loop point, each at least a minute long, delivered as MP3, M4A or WAV.
- A place in the game for credits, if a track's terms ask for one. UNKNOWN: whether the plan has a credits screen; I did not find one in the lines I read.
- The music slider at zero is the streamer's remedy; the plan's settings already have sound and music apart (`game-plan/GAME-PLAN-systems.md`, decision row D49). A separate streamer mode is `could`.
- The stings (chest, level up, victory, defeat) are not part of this route: they stay in the effects list. PROPOSAL: they are written in the key and tempo of nothing in particular (unpitched or simple), so they sit over any music.

The ElevenLabs route would need:
- A budget line from Brandon for music by name (house rule 17), sized from the table in 5.1 plus a reserve for second takes. PROPOSAL if chosen: the short set with a second take for half the tracks.
- A plan with enough generation and download minutes for the set in the months it is made (part 1.5), read from his account, which is UNKNOWN today.
- His word that the game and its publisher are inside the `Indie Game` lines (part 1.8 item 9).
- One measured call first: one land loop, with the charge read from the response and the join listened to (part 1.8 items 7 and 8), before the rest is made.
- One style sheet for all 11 tracks (instruments, tempo range, key family, what is banned), `force_instrumental` on every call, and an audio reference from the first accepted track for the others.
- The same loop point script as the beds (part 3.4), and a local crossfade of tail into head before any retake is paid for.

### 5.5 What both routes share (so the choice changes no code)

- The same 11 slots, the same file format, the same loop point data, the same decoded-loop player, the same ducking rules (part 3.2), the same sliders. PROPOSAL: the build reads a track from a slot and does not know where it came from, so the route can be changed after the first build without touching the game.

## Open questions, each with my recommendation

1. Music route. Recommendation: supplied by Brandon, 11 short tracks from one composer or one pack; the ElevenLabs music line stays priced (15,500 credits a take for the short set) and struck unless he switches it on (part 5).
2. Length of a land loop. Recommendation: about 1.5 minutes, on Survivor.io's scale and inside a phone's memory; not the 6 to 8 minutes of Halls of Torment (parts 3.4, 5.1).
3. The iPhone silent switch. Recommendation: obey it. All sound through the audio engine, session type left `ambient`, no audio element for game sound; one line in the settings panel says the switch silences the game. The other way (type `playback`) would play over the switch and stop the player's own music (part 3.5).
4. File format. Recommendation: MP3 for every file, decoded into memory, loop points written by a build script; a second format only if a test shows a need (part 3.4).
5. Limits. Recommendation: start at 16 effect voices, 3 of one weapon sound, 2 of one enemy family, 1 of an interface sound, the priority order of part 3.2, music down 6 dB under warnings; then tune by ear on a real phone. The numbers are mine; the sources give only the kind of rule and the 20 to 30 voice risk zone.
6. Loudness. Recommendation: -16 to -18 LUFS over a full run, true peak not above -1 dB, every sound recognisable with everything under 400 Hz removed (part 3.3).
7. The ad at death. Recommendation: fade and suspend all game sound before the ad shows, resume when it closes; report mute to the ad service only when the player has both sliders at zero (part 3.5). Open with the builders: which ad service and plugin.
8. Haptics. Recommendation: six rare events only, optional, none in the Safari version on iPhone because Safari has no vibration; no credits, no lines in the sound list (part 3.7).
9. How many sounds. Recommendation: the plan states its own count and beside it the two outside marks (Brotato's 168 files; 400 to 800 files with takes for a full action game), and does not claim a sourced count by kind, because there is none (part 4).

## What was looked for and not found (UNKNOWN)

- The number of sound effects in Vampire Survivors, Survivor.io, Halls of Torment, 20 Minutes Till Dawn, Archero and Magic Survival.
- Any maker's statement of a limit on copies of one sound, or of a pitch range, in any game of the kind.
- What Survivor.io plays at a chest, at level up and at death; whether its later chapters reuse the ten mission tracks.
- Official soundtrack listings for 20 Minutes Till Dawn and Archero (only rips of 2 and 1 tracks).
- Google's own page for the -16 LUFS figure; a maker's measured curve for a phone speaker.
- How many voices a phone browser's audio engine carries; how much memory a web view may hold; what state the audio engine is in after a call; whether a Capacitor web view demands the first touch and obeys the silent switch as Safari does; whether a web page on Android takes audio focus. All five need a real phone.
- Whether the ElevenLabs sound effects model makes a usable short musical sting. Heard, not read.
