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
