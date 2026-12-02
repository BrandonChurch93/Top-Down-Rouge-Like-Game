#!/usr/bin/env python3
# make_sources.py: writes sources.tsv and checks that every link of the three documents is in it.
import re, urllib.parse
D = "Dec 2, 2026"
rows = [
("https://vampire.survivors.wiki/w/Music","Vampire Survivors wiki, Music","A: track count in the game, how a stage gets its track, menu and credits pieces"),
("https://vampire.survivors.wiki/w/Stages","Vampire Survivors wiki, Stages","A, B: stage time limits, alternate track, music selection, Hyper mode"),
("https://steamdb.info/app/2169090/info/","SteamDB, Vampire Survivors Soundtrack","A: count of the sold soundtrack, track lengths, chest pieces"),
("https://teemo.dev/game-design/vampire-survivors/systems/audio-design-and-feedback/","Game Design Lab, Vampire Survivors audio","A, B: third party reading of how the music works"),
("https://www.nme.com/news/gaming-news/vampire-survivors-soundtrack-vinyl-iam8bit-3599674","NME, Mar 11, 2024","A: the composer on how a track is asked for"),
("https://www.youtube.com/watch?v=kFonwQTDKoQ","YouTube, Survivor.io music list","A, F: 16 entries and their time marks"),
("https://www.youtube.com/watch?v=CLXNNX_Vkys","YouTube, Phasecast on Survivor.io chapters","A: chapter lengths and boss times"),
("https://hardcoreios.com/super-ninja-survivor-io-review/","Hardcore iOS, review","A: a reviewer on the Survivor.io music"),
("https://www.reddit.com/r/Survivorio/comments/1bd6y44/anyone_else/","Reddit, r/Survivorio, Anyone else","A, F: players on the music"),
("https://www.reddit.com/r/Survivorio/comments/1lob11i/i_found_this_old_commercial/","Reddit, r/Survivorio, old commercial","A: a player's claim on bought music; excerpt only"),
("https://store.steampowered.com/app/3464980/Halls_of_Torment_Soundtrack/","Steam, Halls of Torment Soundtrack","A, F: 17 tracks, names and lengths"),
("https://store.steampowered.com/app/2218750/Halls_of_Torment/","Steam, Halls of Torment","A: run length and number of stages"),
("https://store.playstation.com/en-us/concept/10013883","PlayStation Store, Halls of Torment","A: music selection per stage"),
("https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/","Xbox Wire, Oct 30, 2025","A, B, F: the maker on the soundtrack and the Bard's layered tracks"),
("https://djmmtgamechangerdoc.wordpress.com/2025/11/04/halls-of-torment-review-8-10/","DJMMT, review, Nov 4, 2025","A: a reviewer on the music"),
("https://teemo.dev/game-design/brotato/systems/content-inventory-and-unused-data/","Game Design Lab, Brotato content inventory","A, F: six stock tracks plus five"),
("https://teemo.dev/game-design/brotato/systems/audio-design/","Game Design Lab, Brotato audio","A, B: plain loops, shop loop"),
("https://brotato.wiki.spellsandguns.com/Waves","Brotato wiki, Waves","A: wave lengths for the run length"),
("https://brotator.com/articles/how-many-waves-characters-items-brotato","Brotator, how many waves","A: run length 17:30"),
("https://teemo.dev/game-design/brotato/systems/wave-scripting-and-spawns/","Game Design Lab, Brotato waves","A: the differing run length"),
("https://itch.io/post/5922818","flanne on itch.io","A: the maker on the music pack of 10 Minutes Till Dawn"),
("https://downloads.khinsider.com/game-soundtracks/album/20-minutes-till-dawn-unofficial-soundtrack-android-ios-macos-windows-gamerip-2022","KHInsider, 20 Minutes Till Dawn rip","A: 2 tracks and lengths; list read on the page"),
("https://downloads.khinsider.com/game-soundtracks/album/archero-mobile-gamerip","KHInsider, Archero rip","A: 1 track and length; list read on the page"),
("https://games.gg/archero/","GAMES.GG, Archero","A: one sentence on the music"),
("https://weplaygames.net/2024/14/07/archero-a-strategic-challenge-with-endless-replayability/","We Play Games, Archero","A: one sentence on the music; excerpt only"),
("https://www.reddit.com/r/Archero/comments/eljzna/","Reddit, r/Archero","A: a thread title; excerpt only"),
("https://magic-survival-rpg.fandom.com/wiki/Music","Magic Survival wiki, Music","A: the menu piece"),
("https://steamdb.info/app/2202970/","SteamDB, Soulstone Survivors Soundtrack","A, B, F: 29 tracks, names and lengths"),
("https://store.steampowered.com/developer/gamesmithing","Steam, Game Smithing","A: the maker's words on the style"),
("https://finalboss.io/soulstone-survivors-1-0-hits-pc-consoles-why","FinalBoss, Soulstone Survivors 1.0","A: a claim without basis, named and not counted"),
("https://steamcommunity.com/app/2334730/discussions/0/4035852333645775810/","Steam discussion, Death Must Die","A: players on the bought soundtrack"),
("https://downloads.khinsider.com/game-soundtracks/album/death-must-die-macos-windows-gamerip-2023","KHInsider, Death Must Die rip","A: 10 files and their names; list read on the page"),
("https://game8.co/reviews/death-must-die/death-must-die-review","Game8, Death Must Die review","A: a reviewer on the music; excerpt only"),
("https://vgmdb.net/album/103989","VGMdb, Hades Original Soundtrack","A, F: 30 tracks"),
("https://online.ucpress.edu/jsmg/article/6/1/8/205397/Interview-with-Darren-Korb","Journal of Sound and Music in Games, interview","A, B, F: playlist of up to four pieces, drums off"),
("https://gameplay.co/hades-game-music-sound-design-darren-korb-supergiant-games/","Gameplay, interview","A, B: drum layer and boss section"),
("https://www.rpgsite.net/interview/20348-supergiant-games-interview-2026-greg-kasavin-darren-korb-hades-2-ending-music-future-coffee","RPG Site, 2026 interview","A: layers that change by room"),
("https://www.lacedrecords.co/blogs/news/how-rock-band-influenced-hades-soundtrack","Laced Records, interview","A, F: why more than one piece an area"),
("https://music.apple.com/us/album/dead-cells-original-soundtrack/1413811527","Apple Music, Dead Cells","A, F: 25 songs"),
("https://store.steampowered.com/app/665380/Dead_Cells_Soundtrack/","Steam, Dead Cells Soundtrack","A: 35 tracks"),
("https://deadcells.fandom.com/wiki/Soundtracks","Dead Cells wiki, Soundtracks","A, B, F: which piece plays where, lengths, shops, credits"),
("https://teemo.dev/game-design/dead-cells/systems/audio-design/","Game Design Lab, Dead Cells audio","A, B: one track an area; the composer on loops"),
("https://steamdb.info/app/3089240/info/","SteamDB, Chronicon: Survivors soundtrack","A, B, F: 13 tracks, names and lengths"),
("https://idntg.com/music","In-Depth Nuclear Throne Guide, Music","A, B, F: 36 tracks, B-Themes, boss-beaten and credits pieces"),
("https://stuartchatwood.bandcamp.com/album/darkest-dungeon-original-video-game-soundtrack-deluxe-edition","Stuart Chatwood on Bandcamp, Darkest Dungeon","A, D, F: 18 tracks, names and lengths; no pointer taken"),
("https://steamdb.info/patchnotes/25721822/","SteamDB, Lone Survivors 1.3.0 notes","B: music at elites and bosses"),
("https://artlist.io/royalty-free-music","Artlist, music filters","C: genre, mood, instrument and theme lists"),
("https://developer.artlist.io/dictionaries","Artlist developers, dictionaries","C: the same lists as data; not linked in the documents"),
("https://help.artlist.io/hc/en-us/articles/7814665166877-Music-search-tips","Artlist help, search tips","C: filters by vocals, duration, tempo"),
("https://artlist.io/collection/medieval/11321","Artlist, Medieval collection","C: a collection named Medieval exists"),
("https://audiojungle.net/category/music/world-beat/ancient-medieval-celtic","AudioJungle, Ancient, Medieval and Celtic","C: category, tempo ranges, item fields"),
("https://audiojungle.net/category/music-packs/world-beat/ancient-medieval-celtic","AudioJungle, medieval packs","C, E: 94 packs, 18 looped"),
("https://audiojungle.net/item/medieval-folk/62353790","AudioJungle, Medieval Folk","C, E: an item with a short and a looped version"),
("https://audiojungle.net/item/fantasy-mystery-forest/37328494","AudioJungle, Fantasy Mystery Forest","C: item tags and a loop file; not linked in the documents"),
("https://audiojungle.net/item/the-wandering-bard/65206168","AudioJungle, The Wandering Bard","C: item fields and tags; not linked in the documents"),
("https://audiojungle.net/search/nordic%20viking?category=music","AudioJungle, search for nordic viking","C: 302 items, tempo of the first five; not linked in the documents"),
("https://www.epidemicsound.com/music/genres/medieval/","Epidemic Sound, Medieval genre","C: genre, track tags, length and tempo shown"),
("https://www.epidemicsound.com/music/moods/","Epidemic Sound, moods","C: mood list"),
("https://www.epidemicsound.com/music/genres/","Epidemic Sound, genres","C: genre list"),
("https://uppbeat.io/music/category/medieval","Uppbeat, Medieval","C: category and track tags"),
("https://uppbeat.io/music/category/fantasy","Uppbeat, Fantasy","C: category and related searches"),
("https://uppbeat.io/music/category/game","Uppbeat, Game","C: category exists; not linked in the documents"),
("https://uppbeat.io/music/collection","Uppbeat, collections","C: collection names"),
("https://incompetech.com/music/royalty-free/music.html","Incompetech, music search","C, F: feels and genres, among them Stings"),
("https://en.wikipedia.org/wiki/Diablo_II_Soundtrack","Wikipedia, Diablo II Soundtrack","D: Rogue and Desert, composer, lengths, words on the sound"),
("https://en.wikipedia.org/wiki/The_Elder_Scrolls_V:_Skyrim_(soundtrack)","Wikipedia, The Elder Scrolls V: Skyrim (soundtrack)","D: four pieces, composer, words on the sound"),
("https://music.apple.com/us/album/the-elder-scrolls-v-skyrim-original-game-soundtrack/1849547039","Apple Music, Skyrim (Original Game Soundtrack)","D: official album, the four pieces and their lengths"),
("https://en.wikipedia.org/wiki/Music_of_The_Lord_of_the_Rings_film_series","Wikipedia, Music of The Lord of the Rings film series","D: the Isengard theme, composer, words on the sound"),
("https://en.wikipedia.org/wiki/Danse_macabre_(Saint-Sa%C3%ABns)","Wikipedia, Danse macabre (Saint-Saens)","D: the piece, composer, year, words on the sound"),
("https://en.wikipedia.org/wiki/Sicario_(soundtrack)","Wikipedia, Sicario (soundtrack)","D: a piece considered and left out"),
("https://witcher.fandom.com/wiki/The_Witcher_3_soundtrack","Witcher wiki, The Witcher 3 soundtrack","D: pieces considered and left out"),
("https://store.steampowered.com/app/1229320/The_Witcher_3_Wild_Hunt_Soundtrack/","Steam, The Witcher 3: Wild Hunt Soundtrack","D: track list and instrument credits; pieces left out"),
("https://uncommonear.com/guides/seamless-game-music-loops","Uncommon Ear, loop game music without gaps","E: what makes a file loop"),
("https://www.marikaschanz.com/post/the-perfect-game-loop","Marika Speck, The Perfect Game Loop","E: what makes a piece bear repeating"),
("https://tunaryinstruments.com/guides/music-for-video-games/","Tunary Instruments, music for video games","E: hooks and loop length"),
("https://www.premiumbeat.com/royalty-free/licensed-stock-music","PremiumBeat, stock music","E, F: loops, short clips, stems"),
("https://www.epidemicsound.com/blog/what-is-a-stem-splitter/","Epidemic Sound, what is a stem splitter","B, E: stems on every track"),
("https://www.epidemicsound.com/tools/","Epidemic Sound, tools","E: four stems, the versions tool"),
("https://developers.epidemicsound.com/docs/music/","Epidemic Sound developers, music","E: a track has 0 to 4 stems; not linked in the documents"),
("https://help.artlist.io/hc/en-us/articles/6093322625565-About-stems-solo-tracks","Artlist help, about stems","B, E: stems where the artist gave them; shorter versions"),
("https://uppbeat.io/music/category/loop","Uppbeat, loop category","E: a category of loops"),
]
px = ["medieval","lute","war drums","medieval battle","dark forest","swamp","oud","nordic","anvil","dark waltz","procession","tavern",
      "medieval ambient","sad medieval","sacred","nordic folk","pagan","medieval tavern","peaceful medieval","medieval adventure",
      "solemn","majestic","cello","fairytale","blacksmith","drone","dark fantasy","homecoming","twilight","eerie harp","war march","viking"]
for w in px:
    rows.append((f"https://pixabay.com/music/search/{urllib.parse.quote(w)}/", f"Pixabay, search for {w}", "C: result count, related tags and first track names"))
assert len(set(r[0] for r in rows)) == len(rows)
with open("sources.tsv", "w", encoding="utf-8") as f:
    f.write("address\tname\tdate read\tused for\n")
    for u, n, use in rows: f.write(f"{u}\t{n}\t{D}\t{use}\n")
have = {r[0] for r in rows}
# every link of the documents must be in the list
def links(s):
    out = []; i = 0
    while True:
        i = s.find("](http", i)
        if i < 0: break
        j = i + 2; depth = 0
        while j < len(s):
            c = s[j]
            if c == "(": depth += 1
            elif c == ")":
                if depth == 0: break
                depth -= 1
            elif c in " \n": break
            j += 1
        out.append(s[i+2:j]); i = j
    return out
missing = 0
for doc in ["MUSIC-RESEARCH.md", "MUSIC-ADDITIONS.md", "FIRST-PASS.md"]:
    ls = links(open(doc, encoding="utf-8").read())
    bad = sorted(set(l for l in ls if l not in have))
    print(doc, "links:", len(ls), "| different pages:", len(set(ls)), "| not in sources.tsv:", bad)
    missing += len(bad)
ex = sum(1 for r in rows if "excerpt only" in r[2])
print("rows (pages read):", len(rows), "| Pixabay searches:", len(px), "| other pages:", len(rows) - len(px), "| read as excerpt only:", ex, "| missing:", missing)
