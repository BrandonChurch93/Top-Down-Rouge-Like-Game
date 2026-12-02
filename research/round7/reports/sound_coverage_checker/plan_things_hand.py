# plan_things_hand.py: the rest of the checker's own plan-side list (screens of SCREENS-run.md and SCREENS-menus.md,
# the catalogue, the store, the packs, the lands, the music, the notices) and the hand aliases.
# Every thing is read from the plan copy by script (file and line found by pattern); the needles are the checker's.
import re, os
from lib import lines, norm, split_row, GP, PLAN, STORE
T = []
def add(cat, thing, f, line, needles, groups='', ctx=(), how='table'):
    T.append(dict(cat=cat, thing=thing, file=f, line=line, needles=[norm(n) if not n.startswith('@') else n for n in needles], ctx=[norm(c) for c in ctx], groups=groups, how=how))
def find(L, pat, start=0):
    for i in range(start, len(L)):
        if re.search(pat, L[i]): return i
    return -1

# ---------- SCREENS-run.md: the 26 screens, and every row of an Inventory table that is a button
f = 'game-plan/SCREENS-run.md'; L = lines(GP + '/SCREENS-run.md')
heads = [(i, re.match(r'^## Screen (\d+)[^:]*: (.+)$', s)) for i, s in enumerate(L) if re.match(r'^## Screen \d+', s)]
SCREEN_ALIAS = {  # screens with no row that names `Screen N`: the checker's own words to look for, each read against the plan
    '1': ['HUD', 'Screen 1'], '2': ['HUD', 'Screen 2'], '3': ['HUD', 'Screen 3'],
    '6': ['chest'], '7': ['chest'], '8': ['chest'], '11': ['evolved', 'evolution'], '25': ['@none'], '26': ['@none']}
for hi, (i, m) in enumerate(heads):
    n = m.group(1); title = re.sub(r'\s*\(`.*$', '', m.group(2)).strip()
    add('screen (run)', 'SCREENS-run Screen %s: %s' % (n, title), f, i + 1, ['Screen %s' % n], '', ctx=['SCREENS-run'], how='heading')
    end = heads[hi + 1][0] if hi + 1 < len(heads) else len(L)
    for j in range(i, end):
        s = L[j]
        if s.startswith('|') and re.match(r'^\|\s*[^|]*\b[Bb]utton', s):
            c = split_row(s)
            lab = re.findall(r'`([^`]+)`', c[1]) if len(c) > 1 else []
            lab = [x for x in lab if re.match(r"^[A-Z][A-Za-z' ]+( \d+)?$", x)]
            if not lab: continue
            word = re.sub(r' \d+$', '', lab[0])
            add('control (run)', 'SCREENS-run Screen %s, %s `%s`' % (n, c[0], lab[0]), f, j + 1, [word], 'RUBS', how='Inventory row with `button`')

# ---------- SCREENS-menus.md: the views of the table `Views not yet shown`
f = 'game-plan/SCREENS-menus.md'; L = lines(GP + '/SCREENS-menus.md')
a = find(L, r'^## Views not yet shown')
VIEW_N = {'Title / Ride': ['Title'], 'Main menu, B': ['Main menu', 'Main'], 'World map, realm': ['World Map'], 'Land view': ['Land view'], 'Upgrades': ['Upgrade', 'forge'],
          'Loadout': ['Loadout'], 'Outfitter, from Loadout': ['Outfitter'], 'B Store': ['Store'], 'Stable': ['Stable'], 'Codex, Armoury': ['Codex', 'Armoury'],
          'Codex, Bestiary grid and entry': ['Bestiary'], 'Codex, Achievements': ['Achievement'], 'Settings and save states': ['Settings'],
          'Shared buy/refund confirmation and locked tooltip': ['Purchase confirmed', 'Refund confirmed', 'Locked or disabled'], 'Campaign end and credits': ['ending', 'Credits']}
for j in range(a, len(L)):
    if L[j].startswith('## ') and j > a: break
    if L[j].startswith('|') and not L[j].startswith('| Screen') and not L[j].startswith('|---'):
        c = split_row(L[j])
        if c[0] in VIEW_N: add('view (menus)', 'SCREENS-menus view: ' + c[0], f, j + 1, VIEW_N[c[0]], 'UASR', how='table `Views not yet shown`')

# ---------- GAME-PLAN-catalogue.md: store tabs, the Stable, achievements, Armoury, Bestiary
f = 'game-plan/GAME-PLAN-catalogue.md'; L = lines(GP + '/GAME-PLAN-catalogue.md')
for tab, nd in (('Weapons', ['A weapon is bought', 'weapon chosen']), ('Armour', ['armour']), ('Dyes', ['dye']), ('Banners', ['banner is raised', 'banner']), ('Card Frames', ['card frame']), ('Horse Cloth', ['horse cloth'])):
    add('store tab', 'Store and Outfitter tab: %s (buy, wear)' % tab, f, find(L, r'^### ' + tab) + 1, nd, 'U', how='heading')
a = find(L, r'^## Achievements')
for j in range(a, find(L, r'^## Armoury')):
    if L[j].startswith('| achievement_'):
        c = split_row(L[j]); add('achievement', 'Achievement: %s (%s)' % (c[1], c[0]), f, j + 1, [c[1], c[0], 'Achievement shown as done'], 'UR')
add('codex', 'Codex: Armoury and build IDs', f, find(L, r'^## Armoury') + 1, ['Armoury', 'Codex opens', 'Codex entry'], 'UR', how='heading')
add('codex', 'Codex: Bestiary, an entry is revealed at the first true kill', f, find(L, r'^## Bestiary') + 1, ['Bestiary entry is revealed', 'Bestiary'], 'UR', how='heading')
add('codex', 'Stable: a mount is unlocked and chosen', f, find(L, r'^## Stable') + 1, ['Mount equipped', 'A mount is chosen', 'Mount won'], 'UR', how='heading')

# ---------- STORES.md section 11 (the extra try, version 1.1) and 13 (packs); PACKS.md (not in the plan copy: read in the store writer's folder)
f = 'game-plan/STORES.md'; L = lines(GP + '/STORES.md')
a = find(L, r'^## 11\. The extra try'); b = find(L, r'^## 12\.')
add('store', 'STORES 11: the FALLEN prompt with the ad way on it', f, a + 1, ['Fallen prompt', 'FALLEN prompt'], 'UR', how='read')
add('store', 'STORES 11: the ad button is pressed, the prompt waits', f, a + 1, ['Ad button pressed'], 'U', how='read')
add('store', 'STORES 11: no ad is ready', f, a + 1, ['No ad is ready'], 'U', how='read')
add('store', 'STORES 11: the ad covers the screen, the game is silent', f, a + 1, ['covers the whole screen'], 'U', how='read')
add('store', 'STORES 11: the ad ends, the sound returns', f, a + 1, ['The cover is gone'], 'U', how='read')
add('store', 'STORES 11: the knight rises after the ad', f, a + 1, ['rises after the ad'], 'UR', how='read')
add('store', 'STORES 11: the ad was not watched to its end, no rise', f, a + 1, ['not watched', 'ad is closed early', 'closed early', 'no reward', 'ad fails', 'ad failed'], 'UR', how='read')
add('store', 'STORES 13: packs (the door is on Main, PACKS.md section 3)', f, find(L, r'^## 13\. (Later, packs|Packs)') + 1, ['PACKS door'], 'U', how='read')
pf = STORE + '/PACKS.md'
if os.path.exists(pf):
    L = lines(pf); f = 'game-plan/PACKS.md' if STORE == GP else 'round7/store_plan_writer/PACKS.md (not in the plan copy)'
    add('packs', 'PACKS 3: the door', f, find(L, r'^## 3\. The door') + 1, ['PACKS door'], 'U', how='heading')
    add('packs', 'PACKS 4: the list', f, find(L, r'^## 4\. The list') + 1, ["packs' list", 'pack pages', 'pack control'], 'U', how='heading')
    add('packs', "PACKS 5: a pack's page", f, find(L, r"^## 5\. A pack's page") + 1, ["pack's page", 'pack pages', 'pack control'], 'U', how='heading')
    a = find(L, r'^## 6\. The twelve states')
    ST = {'1': ['pack control that takes no press'], '2': ['purchase or a restore fails', 'plain pack notice', 'pack notice'], '3': ['pack control that takes no press'], '4': ['Price button pressed', "store's own sheet"],
          '5': ['Pack bought'], '6': ['@cancel'], '7': ['purchase or a restore fails'], '8': ['plain pack notice', 'pack arrives later'], '9': ['@owned'], '10': ['plain pack notice', 'no longer owned', 'removed'],
          '11': ['@owned'], '12': ['@owned']}
    for j in range(a, find(L, r'^## 7\. Restore')):
        m = re.match(r'^\| (\d+)\. ([^|]+)\|', L[j])
        if m: add('packs', 'PACKS 6, state %s: %s' % (m.group(1), m.group(2).strip()), f, j + 1, ST[m.group(1)], 'U', how='table of the twelve states')
    add('packs', 'PACKS 7: Restore', f, find(L, r'^## 7\. Restore') + 1, ['Purchases restored', 'Restore row'], 'U', how='heading')

# ---------- the lands: place, arena wall, land rule (the plan has no weather: the word stands in no rule of the plan)
f = 'game-plan/SPINE.md'; L = lines(GP + '/SPINE.md'); LB = lines(GP + '/ENEMIES-bosses.md')
for j, s in enumerate(L):
    m = re.match(r'^\| (\d) \| (LA\d) \| ([^|(]+?)\s*(\(|\|)', s)
    if m:
        la, nm = m.group(2), m.group(3).strip()
        add('land place', '%s %s: the place itself (ambience)' % (la, nm), f, j + 1, ['the air of the land'], 'A', ctx=[la])
        w = find(LB, r'^### 4\.%s ' % m.group(1)); wl = find(LB, r'Arena wall:', w)
        for what, nd in (('the arena wall rises', ['ring wall rises']), ('the rider rides into the arena wall', ['rides into the ring wall']), ('the arena wall breaks apart', ['ring wall breaks apart'])):
            add('land wall', '%s %s: %s' % (la, nm, what), 'game-plan/ENEMIES-bosses.md', wl + 1, nd, 'A', ctx=[la])
        add('land music', '%s %s: music of the land' % (la, nm), f, j + 1, ['land track'], 'S', ctx=[la])
f = 'game-plan/ENEMIES-behaviours.md'; L = lines(GP + '/ENEMIES-behaviours.md')
a = find(L, r'^### Land rule caps')
for j in range(a, len(L)):
    m = re.match(r'^#### (.+?), (LA\d) ', L[j])
    if m: add('land rule', '%s land rule: %s' % (m.group(2), m.group(1)), f, j + 1, [m.group(1)], 'AE', how='card heading')
    if L[j].startswith('### What the two baselines'): break

# ---------- music moments
f = 'game-plan/ENEMIES-bosses.md'
for thing, key, ff, pat in (('Music: menu (Title, Main)', 'Title', 'game-plan/SCREENS-menus.md', r'^## Main menu'), ('Music: World Map', 'World Map', 'game-plan/SCREENS-menus.md', r'^## World map'),
                            ('Music: boss fight', 'ring lock to the death of a boss', 'game-plan/ENEMIES-bosses.md', r'^### The arena ring'), ('Music: lord fight', 'last hit on a lord', 'game-plan/ENEMIES-lords.md', r'^### Fight, space'),
                            ('Music: Victory', 'Victory screen', 'game-plan/SCREENS-run.md', r'^## Screen 13'), ('Music: Defeat', 'Defeat screen', 'game-plan/SCREENS-run.md', r'^## Screen 14'),
                            ('Music: ending', 'ending view', 'game-plan/SCREENS-menus.md', r'Campaign end and credits'), ('Music: credits', 'credits roll', 'game-plan/SCREENS-menus.md', r'Campaign end and credits')):
    LL = lines(PLAN + '/' + ff)
    add('music', thing, ff, find(LL, pat) + 1, ['@music:' + key + '|'], 'S', how='read')

# ---------- notices and captions (GAME-PLAN-text.md keys that are a moment, not a label)
f = 'game-plan/GAME-PLAN-text.md'; L = lines(GP + '/GAME-PLAN-text.md')
KEYS = {'run.teach.ride': ['caption'], 'run.teach.first_card': ['caption'], 'run.teach.first_chest': ['caption'], 'run.teach.first_boss': ['caption'],
        'run.found.banner': ['found weapon', 'found-weapon'], 'run.hud.land_rule_la2': ['caption', 'first meeting'], 'run.hud.levelups_waiting': ['level-up', 'level up'],
        'run.hud.ready': ['Ready', 'evolve ready'], 'run.boss.name_banner': ['Boss warning banner'], 'run.ctrl.lost_title': ['controller lost', 'controller is lost', 'Controller lost'],
        'menu.abandon.receipt': ['abandon', 'passing notice'], 'menu.save.import_invalid': ['Import code rejected'], 'menu.save.export_done': ['export', 'Small task done'],
        'menu.save.cannot_save': ['save failed'], 'menu.save.other_tab': ['Second tab'], 'menu.save.unreadable': ['Unreadable or newer save'], 'menu.save.delete2_title': ['save is deleted', 'Destructive confirm'],
        'menu.resume.title': ['resume'], 'menu.resume.discard_title': ['discard', 'Destructive confirm'], 'menu.mount_won.title': ['Mount won'], 'menu.main.new': ['Something new is marked']}
for k, nd in KEYS.items():
    j = find(L, r'^\| `%s` ' % re.escape(k))
    c = split_row(L[j]) if j >= 0 else [k, '?']
    add('notice', 'Text key `%s` %s' % (k, c[1]), f, j + 1, nd, 'URSAP', how='text table row')

# ---------- hand aliases: a thing of plan_things.py whose own needles miss the list's wording.
# thing -> (needles to look for in coverage.tsv, why the checker holds them to be the same thing)
ALIAS = {
 # second pass (last build): signatures and one inherited attack whose sounds the list names by the reader's file name
 'Fen Hydra-Spawn (LA3): Signature Acid Backwash': (['Fen Hydra-Spawn (LA3): backwash cough'], 'the cough at surfacing is the sound of the signature (plays_when of the row)'),
 'Great Roc (LA4): Signature Buck the Downdraft': (['la4_roc_downdraft_boom', 'la4_roc_wing_stall'], 'the downdraft and the Stall are the two halves of the signature (card, line 124 and 127)'),
 'Sand-Khan of the Jackals (LA4): Signature Outrider Fork': (['la4_sandkhan_tether_snap'], 'the ribbon of a linked Outrider parts: the mark of the signature'),
 'Seraph of the Long Watch (LA8): Signature Keep the Head': (['seraph_reach_hum', 'head_reform_shimmer'], 'the reach for the head and the new head are the signature'),
 'Giant Battering Rammer (LA1): Attacks inherited': (['Giant Battering Rammer (LA1): tell of the inherited Ram'], 'the inherited attack is the Ram'),
 'Control: Pick any on Main menu, layout B': (['Iron button, small button, icon box or tapped row pressed', 'Plain (iron) button'], 'a row of the Main menu is a plain press'),
 'Control: Pick a land on World map': (['Land selected on the World Map'], 'same act'),
 'Control: Pick a level on Land view': (['Level seal selected'], 'a level is a seal on the Land view'),
 'Screen: Locked tooltip (opens, closes)': (['Locked or disabled control pressed', 'Press on a dimmed control'], 'the tooltip opens on that press'),
 'Control: buy a locked starter on Loadout': (['A weapon is bought (Store or Loadout)'], 'same act'),
 'Control: revealed weapon there on Loadout': (["A found weapon's offer opens"], 'same act'),
 'Control: Wear on Outfitter': (['Look equipped', 'is put on (Outfitter)'], 'same act'),
 'Screen: First-run teaching (opens, closes)': (['passing notice or caption plate'], 'the teaching is captions'),
 'Screen: End the run or Restart confirm (opens, closes)': (['Compact iron prompt opens over the frozen fight', 'costly choice confirmed'], 'the prompt and its confirm'),
 'Screen: Campaign end, credits (opens, closes)': (['Campaign ending view opens', 'Credits open and roll'], 'same views'),
 'Control: `CONTINUE` on the Ending on Campaign end, credits': (['Gold primary button pressed', 'Primary (gold) button pressed'], 'a gold button'),
 'Control: `WORLD MAP` on the Credits in the finale; Back alone on a later viewing of the Credits on Campaign end, credits': (['Gold primary button pressed', 'Back pressed'], 'a gold button, or Back'),
 'Screen: Buy or Refund confirm (opens, closes)': (['Purchase confirmed', 'Refund confirmed', 'Panel or prompt opens'], 'the prompt and its two ends'),
 'Control: Confirm twice on Delete save confirm': (['Destructive confirm pressed', 'The save is deleted'], 'same act'),
 'Chest: Skip the show': (['The chest show is skipped'], 'same act'),
 'Control: Reconnect on Controller lost': (['Screen 24 `RESUME`', 'Screen 24 any fresh input'], 'the prompt is cleared by RESUME or any fresh input'),
 'Control: carry on with keyboard on Controller lost': (['Screen 24 any fresh input'], 'same act'),
 'Elite Obsidian Scarab-Guard: Obsidian Lance-Charge, tell': (['Obsidian Scarab-Guard (LA4, EN24-1): Lance-Charge, tell'], 'same move, shorter name in the list'),
 'Elite Obsidian Scarab-Guard: Obsidian Lance-Charge, strike': (['Obsidian Scarab-Guard (LA4, EN24-1): Lance-Charge, strike'], 'same move, shorter name in the list'),
 'Lord Castellan Vane: V6 To the Gate, strike': (['V6 To the Gate: the helpers enter'], 'the card calls helpers; its release is their entry'),
 'Lord The Horned Warden: W4 Call the Hunt, strike': (['W4 Call the Hunt: the helpers enter'], 'the card calls helpers; its release is their entry'),
 'Lord The Gloaming Queen: G4 Loose the Pale Hunt, strike': (['G4 Loose the Pale Hunt: the helpers enter'], 'the card calls helpers; its release is their entry'),
 'Lord The Winter Sovereign: F3 Glacier Draws In, strike': (['F3 Glacier Draws In: the rim closes'], 'the release of F3 is the rim closing'),
 'SCREENS-run Screen 12, Quit button `QUIT RUN`': (['Screen 12 `LEAVE` (opens the prompt)'], 'QUIT RUN is the label on the old picture; the list names the button LEAVE'),
}
NOEVENT = {  # things of plan_things.py for which the plan itself says there is no such event
 'Lord The Drowned Baron (Blighted Mire): helpers called': 'ENEMIES-lords.md line 213: `Helpers: None.`',
 'Lord Pharaoh of Dust (Scorched Wastes): helpers called': 'ENEMIES-lords.md line 291: `Helpers: None.`',
 'Lord The Winter Sovereign (Frostpeak Pass): helpers called': 'ENEMIES-lords.md line 380: `Helpers: None.`',
 'Lord The Ashen Monarch (Ashen Citadel): helpers called': 'ENEMIES-lords.md line 469: `Helpers: None.`',
 'Lord The Dawn Archon (Highdawn Terrace): helpers called': 'ENEMIES-lords.md line 658: `Helpers: None.`',
}
