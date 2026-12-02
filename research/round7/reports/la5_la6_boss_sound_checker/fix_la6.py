# one-off tidy of la6.txt records (checker's own file); safe to run twice
p='la6.txt'
t=open(p,encoding='utf-8').read()
subs=[
("L: 48; 49; 51; 40\nV: move\nW: the draw (tell pose 2) of M1 Slag Fan, of each of the three shots of M2 Cinder Bead, and tell pose 3 of M4 Furnace Fan; also Entry pose 3\nN: 0.9 on M1; cut to 0.5 on M2\n",
 "L: 48; 49; 51; 40\nV: move+length\nW: the draw (tell pose 2) of M1 Slag Fan, of each of the three shots of M2 Cinder Bead, and tell pose 3 of M4 Furnace Fan; also Entry pose 3\nN: 0.5 for each M2 shot (0.9 stands on M1 and M4)\n"),
("V: reword\nS: Four large clawed paws gallop over stone tiles, quick hard clicking scrapes in a fast four-beat, made to loop. Dry, close. No voice, no music.\nN: 1.0 (loop)\n",
 "V: reword\nS: One bound of a large clawed beast at a gallop on stone tiles, four quick hard clicking scrapes of claws close together. Dry, close, short. No voice, no music.\n"),
("S: A heavy iron blade is driven point first into a stone floor, one hard clang with a short dull ring and a scrape of grit. Dry, close. No voice, no music.\nN: 0.5\n",
 "S: A heavy iron blade is driven point first into a stone floor, one hard clang with a short dull ring and a scrape of grit. Dry, close. No voice, no music.\n"),
("W: S3 Ash-Roost Call: the strike, as the ring grows 0 to 3 L and up to 3 Ash Drakes are called\n",
 "W: S3 Ash-Roost Call: the 0.9 s tell (the screech starts as the jaws open) and the strike, as the ring grows 0 to 3 L and up to 3 Ash Drakes are called\n"),
("N: 0.8\nR: STATED line 102 strike `Slams both torn wings downward together",
 "N: 1.5\nR: Kit ENEMIES-bosses.md line 453 puts `a cracked shriek that echoes` on the tell. STATED line 102 strike `Slams both torn wings downward together"),
]
n=0
for a,b in subs:
    if a in t:
        t=t.replace(a,b); n+=1
open(p,'w',encoding='utf-8').write(t)
print('replaced',n,'of',len(subs))
