# Dusk Knight: trademark and domain check (Nov 28, 2026, Mountain Time)

Not a clearance opinion. Report of what registers showed; no legal conclusion.
Raw answers are in ./raw/ (USPTO JSON, RDAP JSON, whois text).

## Part 1: Trademark registers

### USPTO (MEASURED, 15:03:32 MT)
Endpoint the tmsearch.uspto.gov page itself calls: POST https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch,
query_string over wordmark + wordmarkPseudoText, AND operator, live and dead, all classes. Script: ./uspto_q.py.
Endpoint validated by the HOLLOW KNIGHT query returning Team Cherry's registrations.

| Search string | Results |
|---|---|
| dusk knight | 0 |
| duskknight | 0 |
| dusk knights | 0 |
| "the dusk knight" | 0 |
| dusk*knight* | 0 |

Neighbours (USPTO, MEASURED 15:03:33 MT):
- DUSK, New Blood Interactive, LLC: SN 88250924, Reg 5812640, LIVE (Sec 8 & 15 accepted), IC 009, filed 2019-01-05. Earlier New Blood DUSK SN 87411126 DEAD (abandoned), IC 009.
- DUSK, Ampere LLC: SN 90684390, Reg 7146202, LIVE, IC 009.
- DUSK, ResMed Pty Ltd: SN 50123267, LIVE application (suspension letter mailed), IC 009, 041, 044, filed 2026-09-22.
- DUSK GAMES, Dusk Ltd.: SN 88068953, Reg 6267120, LIVE, IC 009.
- THE DUSKBLOODS, FromSoftware: SN 79427620, Reg 8081918, LIVE, IC 009, 041.
- AS DUSK FALLS, Microsoft: SN 90260175, Reg 7055889, LIVE, IC 009, 041.
- HOTEL DUSK ROOM 215, Nintendo of America: SN 79428987, Reg 8098107, LIVE, IC 009.
- DUSKBREAKERS, Metatheory: SN 97502057, Reg 7273937, LIVE, IC 009, 041, 042, 045.
- DUSK PRINCESS, HGIP Ltd: SN 99424801, Reg 8242284, LIVE, IC 041, 042.
- Count: query "dusk" = 326 records total (live+dead, all classes); 33 of them LIVE with IC 009, 041 or 028.

KNIGHT marks (query "knight" = 2,312 records; API returned the first 1,000, so counts are partial):
49 live two-word "X KNIGHT" marks in IC 009/041/028 among those 1,000. Most relevant:
- HOLLOW KNIGHT, Team Cherry: SN 79237422 Reg 5784204 (IC 009); SN 79236306 Reg 5778066 (IC 009); SN 79372856 Reg 7518365 (IC 009, 028, 041 and others). HOLLOW KNIGHT SILKSONG SN 79236309 Reg 5790371.
- SHOVEL KNIGHT, Yacht Club Games: SN 86896436 Reg 6852641 (IC 009, 028 and others), plus SHOVEL KNIGHT DIG Regs 7006614, 6943759; POCKET DUNGEON Reg 6702397; DUNGEON DUELS Reg 6502938.
- SOUL KNIGHT: 0 USPTO results.
- FALLEN KNIGHT, FairPlay Studios: SN 90688597 Reg 6712903, IC 009.
- NONSTOP KNIGHT, Kopla Games: SN 88690467 Reg 6167435, IC 009.
- KILL KNIGHT, PlaySide Studios: SN 79416446 Reg 8428278, IC 009, 025.
- MOON KNIGHT, Marvel: SN 88589337 Reg 6873093 (IC 009); SN 88589363 Reg 6815498 (IC 041).
- JEDI KNIGHT, Lucas Licensing: SN 75318783 Reg 2235263, IC 009.
- EMBER KNIGHT, Flying Ideal LLC: SN 50063084, LIVE application, IC 041.
- RADIANT KNIGHT, Playtika: SN 97425486 Reg 7208981, IC 041.

## Part 2: Domains (MEASURED, 15:02 to 15:04 MT)
| Domain | Result | Registry source |
|---|---|---|
| duskknight.com | Not registered | Verisign whois "No match for DUSKKNIGHT.COM" (whois.verisign-grs.com) |
| duskknight.net | Not registered | Verisign RDAP 404 + whois "No match" |
| duskknight.org | Not registered | PIR RDAP via rdap.org, 404 not found |
| duskknight.io | Not registered | whois.nic.io "Domain not found." (no RDAP service for .io in IANA bootstrap) |
| duskknight.gg | Not registered | whois.gg "NOT FOUND" |
| duskknight.game | Not registered | CentralNic RDAP via rdap.org, 404 |
| duskknight.games | Not registered | Identity Digital RDAP via rdap.org, 404 |
| duskknight.app | Not registered | Google Registry RDAP, "not found" 404 |
| duskknight.dev | Not registered | Google Registry RDAP, "not found" 404 |
| playduskknight.com | Not registered | Verisign RDAP 404 + whois "No match" |
| duskknightgame.com | Not registered | Verisign RDAP 404 + whois "No match" |
| dusk-knight.com | Not registered | Verisign RDAP 404 + whois "No match" |
No site is live on any of them (none registered). Availability can change at any moment.

## Not yet checked / blocked
- TMview API (tmdn.org) returned HTTP 502 to a direct call; UK IPO text search returned HTTP 403 to a direct call. No sandbox browser in this task.
- Retry at about 15:07 MT with browser headers: TMview API returned 502 again; UK IPO returned 403 with a captcha page (raw/uk_home.html). WIPO Brand DB API (api.branddb.wipo.int) returned 403 "Missing Authentication Token". EUIPO eSearch JSON endpoint returned 502. Canada CIPO search page loads (200) but is script-driven; not queried.
- EU, UK, WIPO, Canada: UNKNOWN. A sandbox browser is needed (this task has none).
- Third-party web search (Justia, TrademarkElite, Trademarkia, tmdb.eu, uspto.report) for "DUSK KNIGHT": no Dusk Knight trademark record surfaced (STATED/negative; not exhaustive).

## Existing uses of the name "Dusk Knight" in games (STATED, not trademarks)
- Castle Clash hero "Dusk Knight": https://www.allclash.com/best-dusk-knight-build-in-castle-clash-talents-insignia-enchantments/
- Keeper's Toll unlockable skin "The Dusk Knight" (v1.2.0): https://steamdb.info/patchnotes/19978181/
- Hollow Knight: Kingsmould enemies are "dusk_knight" in game files and in concept art: https://hollowknight.wiki/w/Kingsmould
- Pathfinder (Paizo) paladin archetype "Dusk Knight": https://www.d20pfsrd.com/classes/core-classes/paladin/archetypes/paizo-paladin-archetypes/dusk-knight-paladin-archetype/
- "Dusk Knight Poster" from the game RUIN (Official Electric): https://officialelectric.com/products/dawn-knight-poster
- Similar title: PROJECT : KNIGHT 2 Dusk of Souls (Steam): https://store.steampowered.com/app/1890030/PROJECT_KNIGHT_2_Dusk_of_Souls/
