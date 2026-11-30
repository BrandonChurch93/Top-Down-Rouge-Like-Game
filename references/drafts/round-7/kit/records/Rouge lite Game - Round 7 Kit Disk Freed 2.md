# DISK-FREED-2: Job 10, hard links over identical bytes, plus the largest single-link folders

By painter_ab. Labels: MEASURED (read from disk or clock), STATED (from a file or root), UNKNOWN.

## Part A

- df before (MEASURED, read Mon Nov 30 08:04:03 MST 2026): 1,407,307,776 B free.
- df after (MEASURED, read Mon Nov 30 08:05:04 MST 2026 when this file was written): 1,500,831,744 B free (1,431 MiB).
- Paths replaced: 423, all checked (sha256 unchanged, inode = kept inode after mv). Failed checks: 0. Bytes freed by the plan (MEASURED, sum of sizes of inodes whose every link was replaced): 100,703,955 B. The df gain was 93,523,968 B; the difference is block rounding and any other writer on the disk.
- Scan (MEASURED): 49,714 eligible files (types listed by root, at least 64 KiB, mtime and ctime older than 10 minutes, the named folders pruned and never read); 528 sizes held more than one inode; 1,156 inodes hashed.

Not replaced, and why:

- r6/packets: 49 paths, 69,431,127 B, held back by me. My standing rule is to build packets and never read them; their bytes were hashed but not opened, and I did not link them without your word. Plan is in /dev/shm/dd/packets_skipped.json, ready to run.
- 30 inodes, 16,978,978 B: a duplicate that sits under game/ (never replaced) or rr6-deploy/ (read-only by my standing rules).
- 2 inodes: a link sits outside the scope, so replacing would free nothing.

Totals by top folder of the replaced path:

| Folder | Paths | Bytes freed |
|---|---|---|
| r6/kit | 42 | 26,150,990 |
| r6/tk | 14 | 24,484,320 |
| rr5-deploy/r5 | 81 | 6,853,485 |
| r6/tmp | 7 | 6,836,411 |
| r6/deliver | 1 | 6,076,382 |
| r5/refs | 13 | 5,216,578 |
| r6/preview | 46 | 4,081,882 |
| motion-test/art | 25 | 3,972,311 |
| r6/build16-prep | 4 | 3,945,341 |
| /home | 17 | 2,779,552 |
| blender-test/site | 11 | 1,672,428 |
| rr-pagea/r4 | 19 | 1,588,541 |
| rr-src/shots5 | 3 | 1,324,340 |
| blender-test/kit | 6 | 1,000,862 |
| blender-test/work_r4 | 6 | 1,000,862 |
| blender-test/workB | 6 | 1,000,862 |
| r6/page_look | 6 | 899,933 |
| r6/inbox | 10 | 764,551 |
| r3/briefs | 2 | 361,114 |
| r6/status3 | 1 | 280,363 |
| r4/deliver | 1 | 178,342 |
| r6/build15-prep | 1 | 148,239 |
| blender-test/stage | 1 | 86,266 |
| rr-deploy/r5 | 81 | 0 |
| rr-deploy/r4 | 19 | 0 |

One row per replaced path:

| Path | Bytes | sha256 | Kept path |
|---|---|---|---|
| /home/user/.perplexity/attachments/36b634b704f54d59ba44ea68e694d74e/at45-ring-fix.jpg | 109,406 | 2bc23ee22229214cd215aafc281ed67715cafdcd57b7d3fe7ed02ab7c0b203f5 | /home/user/.perplexity/attachments/2b94928ff8e34a48ad262ab900429ec5/at45-ring-fix.jpg |
| /home/user/.perplexity/attachments/38324bff84a7468abbb5e3ec3808f863/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour 200pct Side by Side - 970x310.png | 70,002 | ff9cd89d92548eea5b0665e4a0585c2bade565cf8cad2a5f5cf96ca44207b38e | game/research/round6/run-tools/follow-up/recolour/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour 200pct Side by Side - 970x310.png |
| /home/user/.perplexity/attachments/38324bff84a7468abbb5e3ec3808f863/Rouge lite Game - Round 6 AT22-5 m2 Head Recolour 200pct Side by Side - 1012x306.png | 68,718 | bb5ac4c7b0b3af027b9ea3a4da3d59492d8943aa47af9c2151766f7b0c9ac7ec | game/research/round6/run-tools/follow-up/recolour/Rouge lite Game - Round 6 AT22-5 m2 Head Recolour 200pct Side by Side - 1012x306.png |
| /home/user/.perplexity/attachments/38324bff84a7468abbb5e3ec3808f863/Rouge lite Game - Round 6 Icons Clause E Weapon Match - 1284x374.png | 171,377 | 3d1b9762c6fdbeddd40a8365e3f4d73055958637a29344e32a939c361439783d | game/research/round6/run-tools/follow-up/recolour/Rouge lite Game - Round 6 Icons Clause E Weapon Match - 1284x374.png |
| /home/user/.perplexity/attachments/52989a7870b14856a2b93762dda7d7b9/cmp_c3_zoom3.png | 431,840 | 61eae64071d2ee38c614d215eacc30d4ee4f022c38eab4fb36835066c53d5826 | blender-test/out/lookA_r1_zoom3.png |
| /home/user/.perplexity/attachments/687b7aa85c5b4d85853e1a9727d352e0/fight_computer_hud.jpg | 1,007,566 | 60eb44c16e03ebdc3d45f53849a45a23ac674e0ad6fdcd7a6dcee492657780b1 | r5/bg/fight_computer_hud.jpg |
| /home/user/.perplexity/attachments/6a3a973a04cf4a92aab662d74070a9b2/Rouge lite Game - Round 6 Ground Flat Floor take 1 - readings.tar | 71,680 | 0ece61128de172d5b0e31886fbf5b65c752765fb5849cbfd78eebdce797ce81c | r6/inbox/d1/Rouge lite Game - Round 6 Ground Flat Floor take 1 - readings.tar |
| /home/user/.perplexity/attachments/96bde6900c1242a18baf0c41ae9bab1e/LA7_moss.png | 89,017 | c86c48b2323ff2ddfe5aaebcbe93f305fcde6079035e7d404e672d2413ec8151 | /home/user/.perplexity/attachments/a0ce3dd25a784c12ad95f997d40a43c9/LA7_moss.png |
| /home/user/.perplexity/attachments/983fbe70c2bf4a9c9cb4054b34b75ab9/Rouge lite Game - Round 6 Ground Flat Floor take 1 - readings.tar | 71,680 | 0ece61128de172d5b0e31886fbf5b65c752765fb5849cbfd78eebdce797ce81c | r6/inbox/d1/Rouge lite Game - Round 6 Ground Flat Floor take 1 - readings.tar |
| /home/user/.perplexity/attachments/a39b39cdb59043e99489983d7c0a4aaf/at66-fixes.jpg | 127,851 | d6d1c63eab8eb3c20a431431eec0a27e8b4af307f3ac1b67ce64328355bcf39a | /home/user/.perplexity/attachments/9f47f427af964ead834d5a3b007e1542/at66-fixes.jpg |
| /home/user/.perplexity/attachments/a9b245c960b042a4ab4178502f704165/Rouge lite Game - Round 7 Job 2 - Two Packet D Readings.tar | 122,880 | c602ec2730a86fae9349ac0ca8cdb97cdb6e7b779604f2b3d7050954f5440668 | r6/kit/inbox/x_kba_job2_packetD/Rouge lite Game - Round 7 Job 2 - Two Packet D Readings.tar |
| /home/user/.perplexity/attachments/aa933d7cc31a4007a6fdb1918f4a0360/at47-pounce-fix.jpg | 122,523 | 747a780761beecb8abba54b36914b3ed74f0af92078838a19f26a41ebd2ddb9b | /home/user/.perplexity/attachments/e06b457849194bdb92b712767eda45f0/at47-pounce-fix.jpg |
| /home/user/.perplexity/attachments/ae131ee3091949f3bec126ad711f7e79/Rouge lite Game - Round 7 Job 1 - Seam Step Diagnostic.tar | 133,120 | c5abd396e76dd4d76314299a521ab0f7804d2b5a33b3582308472ed89806ef56 | r6/kit/inbox/x_kba_job1_seam/Rouge lite Game - Round 7 Job 1 - Seam Step Diagnostic.tar |
| /home/user/.perplexity/attachments/db30b4f3cdc74376a0ef25010679a6c8/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour v1 vs v2 200pct Board - 930x304.png | 71,658 | 2eda0843a7e229752ffab287d155f0a93c55c9bcfe0ae76f94e0f1f5282620f4 | game/research/round6/run-tools/follow-up/recolour-v2/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour v1 vs v2 200pct Board - 930x304.png |
| /home/user/.perplexity/attachments/db30b4f3cdc74376a0ef25010679a6c8/Rouge lite Game - Round 6 AT22-5 m2 Head Recolour v1 vs v2 200pct Board - 972x300.png | 72,275 | 0fc89ac9b50a557bec739cd82ef1e3d0f69c28138c00b58afede802d42d41f00 | game/research/round6/run-tools/follow-up/recolour-v2/Rouge lite Game - Round 6 AT22-5 m2 Head Recolour v1 vs v2 200pct Board - 972x300.png |
| /home/user/.perplexity/attachments/e72cdc4d0a414dc3b9d0934a1ffb8a75/Rouge lite Game - Round 7 Packet D - Is a Join Seen - Operator Record.tar.gz | 107,660 | 56a4c15833e6e5777897059b0e3960426649674745ce63b2a8127728fa1ebbc2 | r6/kit/inbox/x_kba_packetD/Rouge lite Game - Round 7 Packet D - Is a Join Seen - Operator Record.tar.gz |
| /home/user/.perplexity/attachments/ea6726934f9e48e080053cf695dbcf6d/at87-2-review.jpg | 101,676 | 80aa8f322df5a723832bbd354e06f6faa5677c51e7d85c8bae8a1f9a5d4b7ebe | /home/user/.perplexity/attachments/6479d47b7b1342b1a2bc20459f66d892/at87-2-review.jpg |
| blender-test/kit/refs/knight_0.png | 159,002 | c445f52fb0b27e2bd7db3350a7602837320e2f1963d9f83ef6fb039f7d4cfeb5 | game/research/blender-test/pipeline/refs/knight_0.png |
| blender-test/kit/refs/knight_1.png | 165,705 | b2146577ee2c6bac8d2998e094b58b9f9b1ee8818ba0e7e94854218492e93b53 | game/research/blender-test/pipeline/refs/knight_1.png |
| blender-test/kit/refs/knight_2.png | 171,320 | 689f6481a1fd0625ac562304d8637b819a3b22012828665b9b2ae0fdb54c6320 | game/research/blender-test/pipeline/refs/knight_2.png |
| blender-test/kit/refs/knight_3.png | 168,619 | 074f3f42509a1deb9e7a9ac7016bde3d79d3f1cbee5d646ae0ccad776d8d14c0 | game/research/blender-test/pipeline/refs/knight_3.png |
| blender-test/kit/refs/knight_4.png | 170,079 | 87647b5d0bb88555683c1efabe591e0c83aeac42b5c0bde55f468413ea44b792 | game/research/blender-test/pipeline/refs/knight_4.png |
| blender-test/kit/refs/knight_5.png | 166,137 | 57e91155c623d77d1af1ae1933c412e3ba453e87bed3d26939216a74c23d9d58 | game/research/blender-test/pipeline/refs/knight_5.png |
| blender-test/site/art/ACE/arrow.png | 117,954 | 209eaa69f4b4b5cd277b9c306c7dd501370933f9c0b3a86f2852ddb400fa21ca | game/research/motion-test/art/ACE/arrow.png |
| blender-test/site/art/ACE/coin.png | 166,253 | ceef13384a06a9cc89d0d27f04c86bf9a0508c7a9c6f6108baa9c4d76070a416 | game/research/motion-test/art/ACE/coin.png |
| blender-test/site/art/ACE/gem_cyan.png | 86,066 | d5afe86f4fc3acad9f1724e455f428b8bbba0789915e636d8b79cc60f25310c4 | game/research/motion-test/art/ACE/gem_cyan.png |
| blender-test/site/art/ACE/gem_violet.png | 107,321 | 9c71c1b25006c9787a95f6caadddb4868c654a9de2e350e256f7669d362b7fd8 | game/research/motion-test/art/ACE/gem_violet.png |
| blender-test/site/art/ACE/knight_0.png | 159,002 | c445f52fb0b27e2bd7db3350a7602837320e2f1963d9f83ef6fb039f7d4cfeb5 | game/research/blender-test/pipeline/refs/knight_0.png |
| blender-test/site/art/ACE/knight_1.png | 165,705 | b2146577ee2c6bac8d2998e094b58b9f9b1ee8818ba0e7e94854218492e93b53 | game/research/blender-test/pipeline/refs/knight_1.png |
| blender-test/site/art/ACE/knight_2.png | 171,320 | 689f6481a1fd0625ac562304d8637b819a3b22012828665b9b2ae0fdb54c6320 | game/research/blender-test/pipeline/refs/knight_2.png |
| blender-test/site/art/ACE/knight_3.png | 168,619 | 074f3f42509a1deb9e7a9ac7016bde3d79d3f1cbee5d646ae0ccad776d8d14c0 | game/research/blender-test/pipeline/refs/knight_3.png |
| blender-test/site/art/ACE/knight_4.png | 170,079 | 87647b5d0bb88555683c1efabe591e0c83aeac42b5c0bde55f468413ea44b792 | game/research/blender-test/pipeline/refs/knight_4.png |
| blender-test/site/art/ACE/knight_5.png | 166,137 | 57e91155c623d77d1af1ae1933c412e3ba453e87bed3d26939216a74c23d9d58 | game/research/blender-test/pipeline/refs/knight_5.png |
| blender-test/site/art/ACE/raider_1.png | 193,972 | e638931da4e8a01668a0223e20e9f74f6eb8719dc2d28156142fe4daf6d04eb1 | game/research/motion-test/art/ACE/raider_1.png |
| blender-test/stage/look_b4/bt/emblem_sunburst.png | 86,266 | 9aef0b5c1f0caf8bea68afc287dbc21a0f615d26b58cee243d8564f5aa8e756d | blender-test/workB/bt/emblem_sunburst.png |
| blender-test/workB/refs/knight_0.png | 159,002 | c445f52fb0b27e2bd7db3350a7602837320e2f1963d9f83ef6fb039f7d4cfeb5 | game/research/blender-test/pipeline/refs/knight_0.png |
| blender-test/workB/refs/knight_1.png | 165,705 | b2146577ee2c6bac8d2998e094b58b9f9b1ee8818ba0e7e94854218492e93b53 | game/research/blender-test/pipeline/refs/knight_1.png |
| blender-test/workB/refs/knight_2.png | 171,320 | 689f6481a1fd0625ac562304d8637b819a3b22012828665b9b2ae0fdb54c6320 | game/research/blender-test/pipeline/refs/knight_2.png |
| blender-test/workB/refs/knight_3.png | 168,619 | 074f3f42509a1deb9e7a9ac7016bde3d79d3f1cbee5d646ae0ccad776d8d14c0 | game/research/blender-test/pipeline/refs/knight_3.png |
| blender-test/workB/refs/knight_4.png | 170,079 | 87647b5d0bb88555683c1efabe591e0c83aeac42b5c0bde55f468413ea44b792 | game/research/blender-test/pipeline/refs/knight_4.png |
| blender-test/workB/refs/knight_5.png | 166,137 | 57e91155c623d77d1af1ae1933c412e3ba453e87bed3d26939216a74c23d9d58 | game/research/blender-test/pipeline/refs/knight_5.png |
| blender-test/work_r4/refs/knight_0.png | 159,002 | c445f52fb0b27e2bd7db3350a7602837320e2f1963d9f83ef6fb039f7d4cfeb5 | game/research/blender-test/pipeline/refs/knight_0.png |
| blender-test/work_r4/refs/knight_1.png | 165,705 | b2146577ee2c6bac8d2998e094b58b9f9b1ee8818ba0e7e94854218492e93b53 | game/research/blender-test/pipeline/refs/knight_1.png |
| blender-test/work_r4/refs/knight_2.png | 171,320 | 689f6481a1fd0625ac562304d8637b819a3b22012828665b9b2ae0fdb54c6320 | game/research/blender-test/pipeline/refs/knight_2.png |
| blender-test/work_r4/refs/knight_3.png | 168,619 | 074f3f42509a1deb9e7a9ac7016bde3d79d3f1cbee5d646ae0ccad776d8d14c0 | game/research/blender-test/pipeline/refs/knight_3.png |
| blender-test/work_r4/refs/knight_4.png | 170,079 | 87647b5d0bb88555683c1efabe591e0c83aeac42b5c0bde55f468413ea44b792 | game/research/blender-test/pipeline/refs/knight_4.png |
| blender-test/work_r4/refs/knight_5.png | 166,137 | 57e91155c623d77d1af1ae1933c412e3ba453e87bed3d26939216a74c23d9d58 | game/research/blender-test/pipeline/refs/knight_5.png |
| motion-test/art/A/arrow.png | 79,793 | 61f6b9b42be8de002ae1cbf99213d50e335834e6e703c3ab4b45a1c9cbe5d754 | game/research/motion-test/art/A/arrow.png |
| motion-test/art/A/axe.png | 153,889 | 9df536abecfe1432e0eceb5d3dabe6fecc0367c96b0372e89657970fee5c8884 | game/research/motion-test/art/A/axe.png |
| motion-test/art/A/chest.png | 184,900 | 488feb325a8e47495ee5fa0182cbd2bc5af9fa8dbae2d6244aca79c30f668118 | game/research/motion-test/art/A/chest.png |
| motion-test/art/A/explosion_0.png | 85,855 | 855d1096298787a42bf9d4bc618c2e7791658e4946fcf14869596f9162383a21 | game/research/motion-test/art/A/explosion_0.png |
| motion-test/art/A/explosion_1.png | 190,281 | 349564ac968d2eb11e0337be9688d5d339f16e3d25558d803d2ffb755c448dcf | game/research/motion-test/art/A/explosion_1.png |
| motion-test/art/A/explosion_5.png | 134,984 | 167d60812e89e3aae9e68a55404aef994113fc2fa34b8d90f84290ca831a220e | game/research/motion-test/art/A/explosion_5.png |
| motion-test/art/A/hound_0.png | 195,754 | 13a73b6b5e80089d160b28fd1d4bfed8250c302b5654090209a2054f6951b9f3 | game/research/motion-test/art/A/hound_0.png |
| motion-test/art/A/hound_1.png | 199,549 | 410ab278ecfd666d2c5b8608d113001cd11f37e6eab1429bf92b1b06c5e50c6b | game/research/motion-test/art/A/hound_1.png |
| motion-test/art/A/knight_0.png | 177,931 | beb4aca8dd9018bbf57fcb0a6f2b3d2504f5e3b8553e50aa493ae0137db47c9c | game/research/motion-test/art/A/knight_0.png |
| motion-test/art/A/knight_1.png | 173,634 | e9551c616126def246798a4493370bd3934eccc421448eb2c5788a11259e7ec2 | game/research/motion-test/art/A/knight_1.png |
| motion-test/art/A/knight_2.png | 180,069 | 164a6384b17b0f71f6e4a346e202b68e501ede85daa226baa05f71e76b695590 | game/research/motion-test/art/A/knight_2.png |
| motion-test/art/A/knight_3.png | 185,937 | d91f3e7d75c5c69f32f2fa9e5b7ef668998bfaa2bf01b303da4ecb10c58c8730 | game/research/motion-test/art/A/knight_3.png |
| motion-test/art/A/knight_4.png | 182,463 | 593d44fb26eedeec9226c996c98f8a29e2c2c78ea7e4b07c1c37fdb0815e9d83 | game/research/motion-test/art/A/knight_4.png |
| motion-test/art/A/knight_5.png | 174,844 | df0b23c4ed776295330d0e1505ec8cbb382edbc5a71a40a93d267cc9df909148 | game/research/motion-test/art/A/knight_5.png |
| motion-test/art/ACE/arrow.png | 117,954 | 209eaa69f4b4b5cd277b9c306c7dd501370933f9c0b3a86f2852ddb400fa21ca | game/research/motion-test/art/ACE/arrow.png |
| motion-test/art/ACE/coin.png | 166,253 | ceef13384a06a9cc89d0d27f04c86bf9a0508c7a9c6f6108baa9c4d76070a416 | game/research/motion-test/art/ACE/coin.png |
| motion-test/art/ACE/gem_cyan.png | 86,066 | d5afe86f4fc3acad9f1724e455f428b8bbba0789915e636d8b79cc60f25310c4 | game/research/motion-test/art/ACE/gem_cyan.png |
| motion-test/art/ACE/gem_violet.png | 107,321 | 9c71c1b25006c9787a95f6caadddb4868c654a9de2e350e256f7669d362b7fd8 | game/research/motion-test/art/ACE/gem_violet.png |
| motion-test/art/ACE/knight_0.png | 159,002 | c445f52fb0b27e2bd7db3350a7602837320e2f1963d9f83ef6fb039f7d4cfeb5 | game/research/blender-test/pipeline/refs/knight_0.png |
| motion-test/art/ACE/knight_1.png | 165,705 | b2146577ee2c6bac8d2998e094b58b9f9b1ee8818ba0e7e94854218492e93b53 | game/research/blender-test/pipeline/refs/knight_1.png |
| motion-test/art/ACE/knight_2.png | 171,320 | 689f6481a1fd0625ac562304d8637b819a3b22012828665b9b2ae0fdb54c6320 | game/research/blender-test/pipeline/refs/knight_2.png |
| motion-test/art/ACE/knight_3.png | 168,619 | 074f3f42509a1deb9e7a9ac7016bde3d79d3f1cbee5d646ae0ccad776d8d14c0 | game/research/blender-test/pipeline/refs/knight_3.png |
| motion-test/art/ACE/knight_4.png | 170,079 | 87647b5d0bb88555683c1efabe591e0c83aeac42b5c0bde55f468413ea44b792 | game/research/blender-test/pipeline/refs/knight_4.png |
| motion-test/art/ACE/knight_5.png | 166,137 | 57e91155c623d77d1af1ae1933c412e3ba453e87bed3d26939216a74c23d9d58 | game/research/blender-test/pipeline/refs/knight_5.png |
| motion-test/art/ACE/raider_1.png | 193,972 | e638931da4e8a01668a0223e20e9f74f6eb8719dc2d28156142fe4daf6d04eb1 | game/research/motion-test/art/ACE/raider_1.png |
| r3/briefs/EN1_sample.jpg | 196,357 | ad9bf086d53e7f47e5ba8e7d1c8841432b42ae6073a843c92bdb0be706bdf911 | r3/out/look/EN1_t1.jpg |
| r3/briefs/KN1_sample.jpg | 164,757 | 37635911a9026aef011fda024ad179c952cbd337630f49b59aa80a0242727097 | r3/out/look/KN1_t1.jpg |
| r4/deliver/closing/Rouge lite Game - Round 4 UI14 Sheet - 1698x295.jpg | 178,342 | d0df399439a9fe16d603ea8d5abd9a791e1a320d0d50180f1ce9e6283c9e5492 | game/references/drafts/round-4/Rouge lite Game - Round 4 UI14 Sheet - 1698x295.jpg |
| r5/refs/cut3/KN1-1.png | 456,856 | da53dd05e8c99132ae3e8a46f9d2765dbab9dfee8c66f7cc7f971cccbb8291d5 | r4/refs/cut/KN1-1.png |
| r5/refs/cut3/MO1-1.png | 254,415 | 5480210d54070d3a42eb63362ef8f7cf3fe0d0cd62dc45c91927cd76ac17929e | r4/refs/cut/MO1-1.png |
| r5/refs/cut3/MO1-6.png | 278,429 | b108682309995df8e8bd2998f1013e8cbf5bcf445a3c18cbdf811d2bdcf33d11 | r4/refs/cut/MO1-6.png |
| r5/refs/cut3/MO12-3.png | 310,747 | 026acde9b63d01e2ab0404e17539fef05556be7df8e6a89b7bd561be619b39e9 | r4/refs/cut/MO12-3.png |
| r5/refs/cut3/MO2-2.png | 276,638 | 98f218a63d7dd6897c11def15712c354983489cca73f3480057b9a931d707697 | r4/refs/cut/MO2-2.png |
| r5/refs/cut3/MO4-1.png | 268,859 | 13a01e2f98d4d4bfdfbfea35031445e4f680bc4196fb923e3d910fcc125515d0 | r4/refs/cut/MO4-1.png |
| r5/refs/cut3/MO5-3.png | 331,254 | 9d132e1a60016969692271a638186145748aff45c9924abbac74aeb3726b2515 | r4/refs/cut/MO5-3.png |
| r5/refs/cut3/MO7-1.png | 279,913 | 990241a01ff1e926c57cccca4dcabf7ec8d332921b176bb6fb289e61158be94d | r4/refs/cut/MO7-1.png |
| r5/refs/cut3/MO9-3.png | 256,353 | 4682835d4ffa32e92f8b7299ebd814dfa36969bdce269b0b2ab8a01cbd5afd71 | r4/refs/cut/MO9-3.png |
| r5/refs/method/AT1-1_m1_t1.webp | 634,966 | 8cfc522994ed224adf6b268d4d76af6794f15dfb19343c72795500979f906160 | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-1_m1 - Clean - 1672x941.webp |
| r5/refs/method/AT1-1_m4_t1.webp | 536,592 | 75ff8fba26f48ddd92168cf3de68eaadfe64ca18c3b1fb0a29b169e59bf8b953 | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-1_m4 - Clean - 1672x941.webp |
| r5/refs/method/AT1-2_m1_t1.webp | 719,270 | 756213aa7b6e84c9585509d1042200900a9d3fddd95563adaabf0f8695993936 | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-2_m1 - Clean - 1672x941.webp |
| r5/refs/method/AT1-2_m5_t1.webp | 612,286 | 41895f4737f8e5671e53f54000044baa7ec1931bd1731e9daa30cbcd130036b1 | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-2_m5 - Clean - 1672x941.webp |
| r6/build15-prep/reviewed-023882143f5c/Rouge lite Game - Round 6 Group 5 The missing tell keys Contact Sheet - 620x958.jpg | 148,239 | cc1c663888ede7664558083d75de07a6ca1a8d332ce0cffaf36eefd9ccbb792c | /home/user/.perplexity/attachments/1318a187c97d4453be249a2c8ca57abc/Rouge lite Game - Round 6 Group 5 The missing tell keys Contact Sheet - 620x958.jpg |
| r6/build16-prep/held-42369b567b6e/Rouge lite Game - Round 6 AT183-1 Sheet - 1500x2308.jpg | 1,146,191 | 6f90fad37b7816fa5aa20e858b6eaa61449bbb2d1fec2c30f6caefe11d21e84c | r6/deliver/Rouge lite Game - Round 6 AT183-1 Sheet - 1500x2308.jpg |
| r6/build16-prep/held-42369b567b6e/Rouge lite Game - Round 6 AT184-1 Sheet - 1500x2719.jpg | 1,358,827 | 1b0179e5c987e7163195af0464b468525e30d090aa152bf10958eb4e118cac3b | r6/deliver/Rouge lite Game - Round 6 AT184-1 Sheet - 1500x2719.jpg |
| r6/build16-prep/held-42369b567b6e/Rouge lite Game - Round 6 AT185-1 Sheet - 1500x2718.jpg | 1,292,546 | 2815a63e09ffb4ef6cecb2b492432d7a2dbd7e4e419f3d9bfc81c6c53f098e2a | r6/deliver/Rouge lite Game - Round 6 AT185-1 Sheet - 1500x2718.jpg |
| r6/build16-prep/held-42369b567b6e/Rouge lite Game - Round 6 Group 5 The missing tell keys Contact Sheet - 620x974.jpg | 147,777 | 98c141ff2cd3413dfad627d02f0993877ce6b8d1775fc1f2f3cefc556367aa5a | r6/deliver/Rouge lite Game - Round 6 Group 5 The missing tell keys Contact Sheet - 620x974.jpg |
| r6/deliver/Rouge lite Game - Round 6 UI55-1 App Icon Exports.zip | 6,076,382 | 2d191bc2a591fec1f788b66f0f5f2351f20bad7c0be18e788a814fd297e4af26 | /home/user/.perplexity/attachments/5fd41ccbd7834732b56d404dd54234a4/UI55-1_exports.zip |
| r6/inbox/cutouts/transparent_png/Rouge lite Game - Round 6 LB10-1 Cut-out Game Size - 234x212.png | 74,834 | 7f1dad9243469779243a3ba873f7ea4d91c22b1d2ed6bc4231ac5b1dbcb14992 | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 LB10-1 Cut-out Game Size - 234x212.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 EN103-1 Cut-out Game Size - 231x179.png | 83,660 | 2f2cb0b4793654c135742de9a4343064fb6b7b943b41536a0f2aa5f519bbd24a | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 EN103-1 Cut-out Game Size - 231x179.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 EN111-1 Cut-out Game Size - 204x178.png | 85,715 | ed40166b962c22207b5eeca877cf4f42d9722a202ae7ae652546930f800fa4c0 | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 EN111-1 Cut-out Game Size - 204x178.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 EN115-1 Cut-out Game Size - 158x236.png | 68,174 | fee666fd0863229939e80cc4f9573151a6587c5f96934f493f02188d51a45bea | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 EN115-1 Cut-out Game Size - 158x236.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 EN125-2 Cut-out Game Size - 159x236.png | 68,001 | de81fce0dd93c8c2b32680f19ba1745771eedc57c7cdfdd1fe728cf55b488774 | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 EN125-2 Cut-out Game Size - 159x236.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 EN128-1 Cut-out Game Size - 173x212.png | 71,699 | a67196a6420544d69f3358070c4d3c70cdce47681f8a7765aeb5ffaf8d90c174 | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 EN128-1 Cut-out Game Size - 173x212.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 EN129-2 Cut-out Game Size - 231x159.png | 73,792 | f94d308c2bdbe2b618e6e83c8b94df5fa6e2a5f75189c7eb85251cbb9f648206 | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 EN129-2 Cut-out Game Size - 231x159.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 EN99-1_c Cut-out Game Size - 229x165.png | 75,146 | b1f1e6aa382aec6054c1c55fc538c07da8dbe4944d4df57743912f4b2c9c4958 | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 EN99-1_c Cut-out Game Size - 229x165.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 LB10-1 Cut-out Game Size - 234x212.png | 74,834 | 7f1dad9243469779243a3ba873f7ea4d91c22b1d2ed6bc4231ac5b1dbcb14992 | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 LB10-1 Cut-out Game Size - 234x212.png |
| r6/inbox/cutouts_all/transparent_png/Rouge lite Game - Round 6 LB11-1 Cut-out Game Size - 280x212.png | 88,696 | 985019eff8100ac49059a063a72a4e96cba8e89c96006ab8f462db0117f1797f | game/references/drafts/round-6/extra/cutouts/transparent_png/Rouge lite Game - Round 6 LB11-1 Cut-out Game Size - 280x212.png |
| r6/kit/inbox/rev3/R7_Rev3_K04_t1/K04_t1/floor.iron.webp | 1,617,060 | 2fd68ccb0306d195460ecba103608f4139c9743770e1be0190db11ac2a376703 | r6/kit/inbox/rev4/pilot/K04_t1/floor.iron.webp |
| r6/kit/inbox/rev3/R7_Rev3_K05_t1/K05_t1/floor.parchment.webp | 1,745,222 | 993ced7c8ef08efbff8ab86445a69c96267a02c78e1ea1724e79b638e41eb66f | r6/kit/inbox/rev4/pilot/K05_t1/floor.parchment.webp |
| r6/kit/inbox/rev3/R7_Rev3_K15_t2/K15_t2/strips/K15_t2/tab.selected/6_reader_token_crops.png | 101,218 | 0c221cbb5d325925da3ee9a68e25e3c915e453d1dfe507af35d5c7b443b922ce | r6/kit/inbox/x_diag_r3/finder/K15_t2/tab.selected/6_reader_token_crops.png |
| r6/kit/inbox/rev4/inputs/diagnostic_cuts/K13a_t1/button.gold.webp | 526,422 | 7e5029e47d7003c83af455d39a4242b4af4bd781189a6cfef0d78ace0bcb5947 | r6/kit/inbox/rev3/R7_Rev3_K13a_t1/K13a_t1/button.gold.webp |
| r6/kit/inbox/rev4/inputs/diagnostic_cuts/K13b_t2/button.iron.webp | 453,124 | fac67805047750bea8071f1e2cf1d5f5c678a6a5fab14d0f15c85a4b0442c6cb | r6/kit/inbox/rev3/R7_Rev3_K13b_t2/K13b_t2/button.iron.webp |
| r6/kit/inbox/rev4/inputs/diagnostic_cuts/K15_t1/tab.selected.webp | 415,548 | 79ec0bf3c96a676a7f1b4a81bd5a6f6724c12a3f402799011a835c0305ce9894 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/tab.selected.webp |
| r6/kit/inbox/rev4/inputs/diagnostic_cuts/K15_t1/tab.unselected.webp | 317,052 | 3c0d680a122013379a21466219559d0c4ed596c925970f8aff6d5e5329a84456 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/tab.unselected.webp |
| r6/kit/inbox/rev4/inputs/handovers/K13b_t2/Rouge lite Game - Round 7 Kit K13b Take 2 Raw - 2172x724.png | 1,498,961 | 789174792dbb137e8f747181cb60886e3902208fe83860d0583a318a4e2353ff | r6/kit/inbox/x_K13b_t2/Rouge lite Game - Round 7 Kit K13b Take 2 Raw - 2172x724.png |
| r6/kit/inbox/rev4/inputs/handovers/K15_t1/Rouge lite Game - Round 7 Kit K15 Take 1 Raw - 1536x1024.png | 1,936,143 | 6d74d3a70c1d1840963fc0fa6e2b32c4190d97bc283346bb40006fc22b068a11 | r6/kit/inbox/x_K15_t1/Rouge lite Game - Round 7 Kit K15 Take 1 Raw - 1536x1024.png |
| r6/kit/inbox/rev4/inputs/official_rev3/K01_t2/panel.frame.webp | 317,840 | d0f726623bb0fd0f041d96b5b2c06879ce0dad572b502805903ed5501853089a | r6/kit/inbox/rev3/R7_Rev3_K01_t2/K01_t2/panel.frame.webp |
| r6/kit/inbox/rev4/inputs/official_rev3/K13b_t2/button.iron.webp | 453,124 | fac67805047750bea8071f1e2cf1d5f5c678a6a5fab14d0f15c85a4b0442c6cb | r6/kit/inbox/rev3/R7_Rev3_K13b_t2/K13b_t2/button.iron.webp |
| r6/kit/inbox/rev4/inputs/official_rev3/K15_t1/tab.selected.webp | 415,548 | 79ec0bf3c96a676a7f1b4a81bd5a6f6724c12a3f402799011a835c0305ce9894 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/tab.selected.webp |
| r6/kit/inbox/rev4/inputs/official_rev3/K15_t1/tab.unselected.webp | 317,052 | 3c0d680a122013379a21466219559d0c4ed596c925970f8aff6d5e5329a84456 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/tab.unselected.webp |
| r6/kit/inbox/rev4/inputs/official_rev3/K15_t2/tab.selected.webp | 363,974 | ab8a200c868147687cd912e300b4d226be77e8b1b1001e7c155786a1d5577be7 | r6/kit/inbox/rev3/R7_Rev3_K15_t2/K15_t2/tab.selected.webp |
| r6/kit/inbox/rev4/inputs/official_rev3/K15_t2/tab.unselected.webp | 296,292 | 5df0a06940fe8e2e6fddf3fe9e8c9bbd874759a8f7de212e1ac4272fe3016460 | r6/kit/inbox/rev3/R7_Rev3_K15_t2/K15_t2/tab.unselected.webp |
| r6/kit/inbox/rev4/inputs/proposal/K13b_t2_letter_control_NOT_ART.png | 627,785 | c4074517547eb1cb085f083dca0e783110e43a11fe4add9a132c31f1f07287b3 | r6/kit/inbox/x_diag_r3/proposal/K13b_t2_letter_control_NOT_ART.png |
| r6/kit/inbox/rev4/proofs/real_K15_take_1/pips.square_empty.webp | 74,002 | accac1ef58cea6721f58f1cec8325fe9a0bca0f182f5dfa069a0d1b7cb4e7cf9 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/pips.square_empty.webp |
| r6/kit/inbox/rev4/proofs/real_K15_take_1/pips.square_filled.webp | 89,814 | 5598fe4ae23ab7f6aa1abda422fee81711a7cd05a91f67f2ce8897b5936bbad3 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/pips.square_filled.webp |
| r6/kit/inbox/rev4/proofs/real_K15_take_1/tab.selected.webp | 415,548 | 79ec0bf3c96a676a7f1b4a81bd5a6f6724c12a3f402799011a835c0305ce9894 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/tab.selected.webp |
| r6/kit/inbox/rev4/proofs/real_K15_take_1/tab.unselected.webp | 317,052 | 3c0d680a122013379a21466219559d0c4ed596c925970f8aff6d5e5329a84456 | r6/kit/inbox/rev3/R7_Rev3_K15_t1/K15_t1/tab.unselected.webp |
| r6/kit/inbox/rev4/proofs/real_paint/K13b_t2_untouched/button.iron.webp | 453,124 | fac67805047750bea8071f1e2cf1d5f5c678a6a5fab14d0f15c85a4b0442c6cb | r6/kit/inbox/rev3/R7_Rev3_K13b_t2/K13b_t2/button.iron.webp |
| r6/kit/inbox/x_kba_K24_t1/x/Verified Identities/Parts by Identity/node.cleared.webp | 137,710 | 6fb619130a84f995cab674bdb38294c9eb687230d2b05e836b797068c1e16121 | r6/kit/inbox/x_kba_K24_t1/x/Frozen Cut/node.locked.webp |
| r6/kit/inbox/x_kba_K24_t1/x/Verified Identities/Parts by Identity/node.current.webp | 149,594 | d3e068e043c056f41d4d3898efc4a0391cb74bd8e8b4c4c4ef23184295424e64 | r6/kit/inbox/x_kba_K24_t1/x/Frozen Cut/node.current.webp |
| r6/kit/inbox/x_kba_K24_t1/x/Verified Identities/Parts by Identity/node.locked.webp | 139,280 | 506e740515a9cf705d35444015eca16cd97256d77a21c9737a12ad311db738b8 | r6/kit/inbox/x_kba_K24_t1/x/Frozen Cut/node.open.webp |
| r6/kit/inbox/x_kba_K24_t1/x/Verified Identities/Parts by Identity/node.open.webp | 142,012 | c524c248f315621c56ebe4d0a1c7c0338d324903700014c8b50577a01fbe4ed3 | r6/kit/inbox/x_kba_K24_t1/x/Frozen Cut/node.cleared.webp |
| r6/kit/inbox/x_kba_K24_t1/x/Verified Identities/Parts by Identity/panel.crest.webp | 341,128 | d560b4db83d236b6f47bef1174f781cd2656a2ece53732013f661d0dc4b45873 | r6/kit/inbox/x_kba_K24_t1/x/Frozen Cut/panel.crest.webp |
| r6/kit/look/K08_t1/cuts/Handover/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png | 1,972,980 | e166facc67b31e8a08ec3731e11c4c21dfa5ad626ed408aa57a6942b6b506d7d | r6/kit/look/K08_t1/raw/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png |
| r6/kit/look/K08_t1/cuts/Supplemental Axis and Way 3 NOT ART/scroll.thumb - painted identity from scroll.track.webp/scroll.thumb.webp | 143,914 | b916166c6bfb31aff5e0fe27352867a652fbeb409fc3259225251c6502098139 | r6/kit/look/K08_t1/cuts/Frozen Cut/scroll.track.webp |
| r6/kit/look/K08_t1/cuts/Supplemental Axis and Way 3 NOT ART/scroll.track - painted identity from scroll.thumb.webp/scroll.track.webp | 126,468 | 72b1487163b47690ca39df578426c0e04dae1fa7f00040bf55bab79a63fdc426 | r6/kit/look/K08_t1/cuts/Frozen Cut/scroll.thumb.webp |
| r6/kit/look/K09_t1/Handover/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png | 1,931,238 | 4ee92cb879c43e9bad80451a0cbdaa7652f5120df559258363397c871ea0dbc6 | r6/kit/look/K09_t1/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png |
| r6/kit/look/K30_t1/cuts/Handover/K30_t1/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png | 2,546,008 | 40b085f9dbc4ba896b034718b14ac53a1adcd6f89146efb96ec8f91da1374487 | r6/kit/look/K30_t1/K30_t1/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/badge.gold.webp | 428,522 | 50dd9243a40bc7544b22ce66db672f4dbcf7bf611495e674e931217a96c14924 | r6/kit/look/K30_t1/cuts/Frozen Cut/badge.gold.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/badge.iron.webp | 366,448 | 6dfd99035dd66750189a3c12b9ece3d9f086cc7355ba9485a4c0b652b53fae7e | r6/kit/look/K30_t1/cuts/Frozen Cut/badge.iron.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/pill.dark.webp | 258,050 | 00a6d03aa98dde9b3a26e272ed7c2acaf6d24a38bae8c2721b1d61c27f0d7cef | r6/kit/look/K30_t1/cuts/Frozen Cut/pill.dark.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/pips.diamond_empty.webp | 77,590 | 9882035fac44257abeee97e90b45cf16f45efaae50103aba39b10dfeb447a7db | r6/kit/look/K30_t1/cuts/Frozen Cut/pips.diamond_filled.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/pips.diamond_filled.webp | 80,920 | d1e2448ecb5b7ca17ab8fb2430547debeddae190581b9fb23d22f8c92d757dd5 | r6/kit/look/K30_t1/cuts/Frozen Cut/pips.dot_filled.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/pips.dot_empty.webp | 82,994 | 628d913dc9e60d2828616490edf46121172c62d147ba09a7b140e37aac5dce1e | r6/kit/look/K30_t1/cuts/Frozen Cut/pips.dot_empty.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/pips.dot_filled.webp | 82,470 | 0b8518fad899edaac760256ff078c9dfb1a5f625a0649983f493f5e2077eb951 | r6/kit/look/K30_t1/cuts/Frozen Cut/pips.star_filled.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/pips.star_empty.webp | 82,388 | 6692a45f6544dd518817216267d6b7c3a634bba4c05ad74b76c1e3b916b6cf3c | r6/kit/look/K30_t1/cuts/Frozen Cut/pips.star_empty.webp |
| r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/pips.star_filled.webp | 80,432 | e31c7fb430229f534d1ed7e5249c516a3f2c4cbc929a0fd3c142be651f1f6d3e | r6/kit/look/K30_t1/cuts/Frozen Cut/pips.diamond_empty.webp |
| r6/kit/packets/kbb_AB/PacketB-Panels/Panel1.png | 2,785,064 | 64811444c675efa5c57d5f5c65dde5aab2ba71b5409b81555a9fc578358efe6b | r6/tmp/pC/PacketC-Panels/Panel3.png |
| r6/kit/packets/kbb_AB/PacketB-Panels/Panel2.png | 1,443,875 | 49c65782c89e12f9fcb3e45d6446f521c16b0047e8abedbba59eb0dd48772eb5 | r6/tmp/pC/PacketC-Panels/Panel4.png |
| r6/page_look/build15-AT183-1-opened-023882143f5c.png | 149,083 | 972883a1b1e471ebc6f62171f7fc830cecc8161a49949f6c58c6509c412de0a9 | /home/user/.perplexity/attachments/67b4b780b77345348485ecda9f5262e0/build15-AT183-1-opened-023882143f5c.png |
| r6/page_look/build15-AT183-1-opened-42369b567b6e.png | 157,492 | a988a6e448da8053f2af087510bb4a28da95b5ff563804af3b276485c45307cb | r6/page_look/build15-AT183-1-opened-6adb47d6f67d.png |
| r6/page_look/build15-AT183-1-opened-a2a91688f998.png | 157,492 | a988a6e448da8053f2af087510bb4a28da95b5ff563804af3b276485c45307cb | r6/page_look/build15-AT183-1-opened-6adb47d6f67d.png |
| r6/page_look/build15-AT184-1-phone-orders-42369b567b6e.png | 122,721 | c352254ecd6340ea324396290172afe41cadf5cbc63c9e6d60a1e4a07bad8700 | r6/page_look/build15-AT184-1-phone-orders-a2a91688f998.png |
| r6/page_look/build15-AT185-1-opened-a2a91688f998.png | 151,577 | e29e95bbfd1e911ffb1841c5918380665a0433764b5968b2e7b8aff7f5e6c84b | r6/page_look/build15-AT185-1-opened-6adb47d6f67d.png |
| r6/page_look/r5menu_w1280_top.png | 161,568 | de8436770000ede0b1b1ca8c148abf2eb5273b1801bb539d5bcb28da1a99f2e6 | shots5/split_desk_B_top.png |
| r6/preview/site/img/r5_AT1-2_m4.webp | 72,176 | 16c88631020f15c39af73832ebafcc45f971296c192a0161f7cb4ee8b4aebcfc | r6/preview/site/img/r6_AT1-2_m4.webp |
| r6/preview/site/img/r5_AT1-2_m9_t2.webp | 83,510 | 3bcf9cc030be437049a136afc7a69487aa574957d1fc546fe1c83310f3e8e418 | r6/preview/site/img/r6_AT1-2_m9_t2.webp |
| r6/preview/site/img/r5_AT1-4_m8.webp | 66,924 | 1d7236ef9a7cd33374360d167a952fd4e85bb87f795d5bcfd3e9016263b95abb | r6/preview/site/img/r6_AT1-4_m8.webp |
| r6/preview/site/img/r5_AT10-2_m5.webp | 92,156 | d07307d46e6af1ae14b084d4a662f236e07ad668a042b3afd29b7b2226693587 | r6/preview/site/img/r6_AT10-2_m5.webp |
| r6/preview/site/img/r5_AT10-2_m6.webp | 96,354 | 6680ee886e788e411874d048ee48ef015a7822afb7a8f569bc28ccfeace8b44d | r6/preview/site/img/r6_AT10-2_m6.webp |
| r6/preview/site/img/r5_AT10-2_m7.webp | 99,608 | e837fe2a9596c13c3c3283d897f4312d7f9b835ce52a50ac9dc13b979ef1e8d8 | r6/preview/site/img/r6_AT10-2_m7.webp |
| r6/preview/site/img/r5_AT18-4_m6.webp | 91,312 | be6ed04cb291b782ecc3702f0489724659254de68d44bfffc968464dd7bb8508 | r6/preview/site/img/r6_AT18-4_m6.webp |
| r6/preview/site/img/r5_AT18-4_m8.webp | 101,598 | 01736bf7b590c73778c77ad306056e38e7962686557303ae23eb662472bbde3e | r6/preview/site/img/r6_AT18-4_m8.webp |
| r6/preview/site/img/r5_AT28-5_m3.webp | 72,532 | 2ec60e88528d83d64308ec0ba86e7a4ff087661cefead156d7b612b5bd35b923 | r6/preview/site/img/r6_AT28-5_m3.webp |
| r6/preview/site/img/r5_AT28-5_v2.webp | 159,292 | bb51a82eb1938955fa229c6e6841ba31e85b87a7199ef65bb82ad3b539cd6eda | r6/preview/site/img/tk_AT28-5_S3.webp |
| r6/preview/site/img/r5_AT3-1_m4.webp | 66,016 | 5e3891a357be8e3aaf986cd2969e5970cd9c38ba06c01e43536e8495858d0e48 | r6/preview/site/img/r6_AT3-1_m4.webp |
| r6/preview/site/img/r5_AT8-4_m2.webp | 69,700 | 96a976e43554c83f2a27609d07f0cba9520424735ee34d14125480d68c01aa94 | r6/preview/site/img/r6_AT8-4_m2.webp |
| r6/preview/site/img/r6_AT1-2_m1.webp | 75,074 | a642a5530d46c90e5314d7d9850d31bb35a9226fc251cc82f0c75fa6aac4828b | r6/preview/site/img/r5_AT1-2_m1.webp |
| r6/preview/site/img/r6_AT1-2_m2.webp | 70,326 | 5578826d3552b215e0c7e897831f2250d21ecfe4bdc98e9a8611ce837dd57f29 | r6/preview/site/img/r5_AT1-2_m2.webp |
| r6/preview/site/img/r6_AT1-2_m3.webp | 70,236 | 6b89214eb43d733329c2947c006a754d665db85e4a60f27668535d69e78eddf8 | r6/preview/site/img/r5_AT1-2_m3.webp |
| r6/preview/site/img/r6_AT1-2_m5.webp | 120,044 | c03559114614352a713f91261c0010595a3fa413d699de25e290f52eadb68df7 | r6/preview/site/img/r5_AT1-2_m5.webp |
| r6/preview/site/img/r6_AT1-2_m6.webp | 77,982 | 9c3175a2163700826dd660feb3a71935b3952c1ecdf228418f9549f6b717d281 | r6/preview/site/img/r5_AT1-2_m6.webp |
| r6/preview/site/img/r6_AT1-2_m7.webp | 96,334 | eeedc3ba20dbd60bf5a2a419fedb9a501ee8f5544152c5b7f50613f1fc566044 | r6/preview/site/img/r5_AT1-2_m7.webp |
| r6/preview/site/img/r6_AT1-2_m8_t2.webp | 82,822 | 5f2f469b57fe6779ee55c4058f2bd8de533e65da5ddb11c362e7a42cd19fb01a | r6/preview/site/img/r5_AT1-2_m8_t2.webp |
| r6/preview/site/img/r6_AT1-4_m1.webp | 84,388 | d817f7b8cf3821656c894a0b00661b071cc00cae11cbe8867557d554c767d1e4 | r6/preview/site/img/r5_AT1-4_m1.webp |
| r6/preview/site/img/r6_AT1-4_m2.webp | 84,574 | 91803720d5a3027f5b47819474379ad4594c261162976dc04b9e0037e6eeb03e | r6/preview/site/img/r5_AT1-4_m2.webp |
| r6/preview/site/img/r6_AT1-4_m3.webp | 76,918 | b0d526b7fae3603731cfbc4d928e5d2f02d1cbb23422c9a4090ec501455e9931 | r6/preview/site/img/r5_AT1-4_m3.webp |
| r6/preview/site/img/r6_AT1-4_m4.webp | 82,036 | 65534355f1fb08540c98174cb29e5614b54bfba9afa6e3d8d8efc665bf407084 | r6/preview/site/img/r5_AT1-4_m4.webp |
| r6/preview/site/img/r6_AT1-4_m5.webp | 86,604 | 101fe5b8456b4e847ef33786d17c396683670e6439abfa803f6ee9ee89af8290 | r6/preview/site/img/r5_AT1-4_m5.webp |
| r6/preview/site/img/r6_AT1-4_m6.webp | 70,474 | 8f11281786a09ec677984017492e1711fed9072d08f0f4e4f1c6bfd00a72a302 | r6/preview/site/img/r5_AT1-4_m6.webp |
| r6/preview/site/img/r6_AT10-2_m1.webp | 108,662 | f81da218406fdb2bf14ae8e7a9c57a3ed466042a91e9bd0b57ad1d67de44bcf0 | r6/preview/site/img/r5_AT10-2_m1.webp |
| r6/preview/site/img/r6_AT10-2_m2.webp | 93,782 | 940fa27ad2e8f1ffa06aae36190896de115ffc815f59db99bfd9518e157f6f7b | r6/preview/site/img/r5_AT10-2_m2.webp |
| r6/preview/site/img/r6_AT10-2_m3.webp | 118,128 | dfb152218f00f635f635da42604d3195c47bf4a7560ff6deaa0818ff69bc715d | r6/preview/site/img/r5_AT10-2_m3.webp |
| r6/preview/site/img/r6_AT18-4_m1.webp | 106,464 | c85e847f3c105d6329b3b7e6e92bc6a1e813a17d585af3fe7893b15a4e1866a5 | r6/preview/site/img/r5_AT18-4_m1.webp |
| r6/preview/site/img/r6_AT18-4_m2.webp | 95,786 | e68870c49393fb928ef0cc5b54bcd6976d7c02ca52b61c7642250eabdb7891fa | r6/preview/site/img/r5_AT18-4_m2.webp |
| r6/preview/site/img/r6_AT18-4_m3.webp | 96,122 | 99fe11aacdbbb257e9590d3f5bb2ad9c134c4b7233a6911dd9534c85b64d6d21 | r6/preview/site/img/r5_AT18-4_m3.webp |
| r6/preview/site/img/r6_AT18-4_m4.webp | 93,142 | eb1e838bae746d5e231ccb3c51ccdc100c47e87f13d2564671b3545c90d7edc3 | r6/preview/site/img/r5_AT18-4_m4.webp |
| r6/preview/site/img/r6_AT18-4_m7.webp | 106,366 | 64515147a9f8b70daa7906fb5179e362c11ea752f001976b90f903e732900368 | r6/preview/site/img/r5_AT18-4_m7.webp |
| r6/preview/site/img/r6_AT28-5_m1.webp | 79,338 | 4eb0cdbd13c47f9a97e7d16c0abfb9a696f63fd0f8926c323708f2120ec9f98b | r6/preview/site/img/r5_AT28-5_m1.webp |
| r6/preview/site/img/r6_AT28-5_m2.webp | 74,846 | d52bc334593520ed7157f51d61a5cf637608b6cd41feb2df1bfba7268402202a | r6/preview/site/img/r5_AT28-5_m2.webp |
| r6/preview/site/img/r6_AT28-5_v1.webp | 84,820 | cb4be0309b2d9428f3b7b77a8a9bacbab65578366b3e37a7067bf3b2b91514fb | r6/preview/site/img/r5_AT28-5_v1.webp |
| r6/preview/site/img/r6_AT28-5_v2.webp | 159,292 | bb51a82eb1938955fa229c6e6841ba31e85b87a7199ef65bb82ad3b539cd6eda | r6/preview/site/img/tk_AT28-5_S3.webp |
| r6/preview/site/img/r6_AT28-5_v3.webp | 93,688 | b571af3582f854dfa81e80251ca7836a65757e6f20ce2e70e0031bf107136d2a | r6/preview/site/img/r5_AT28-5_v3.webp |
| r6/preview/site/img/r6_AT3-1_m5.webp | 73,362 | 331d5cbce89f437975599bf9828156e9a4e1d039e262440922d59aee5df07833 | r6/preview/site/img/r5_AT3-1_m5.webp |
| r6/preview/site/img/r6_AT3-1_m8.webp | 73,976 | 6883d93d134991468751952f420f7d31f2a8a5d5c4766be15971d8927244c84c | r6/preview/site/img/r5_AT3-1_m8.webp |
| r6/preview/site/img/r6_AT8-4_m1.webp | 75,204 | 13b28b6cf43252a46ad5c7c612af80805ab63bed879763974e305a52d3aedeb4 | r6/preview/site/img/r5_AT8-4_m1.webp |
| r6/preview/site/img/r6_AT8-4_m10.webp | 67,222 | a388644d702ff4cdd959369c0776a6b1e72111bc561d3396a17c14207b1c872f | r6/preview/site/img/r5_AT8-4_m10.webp |
| r6/preview/site/img/tk_AT28-5_P1.webp | 79,338 | 4eb0cdbd13c47f9a97e7d16c0abfb9a696f63fd0f8926c323708f2120ec9f98b | r6/preview/site/img/r5_AT28-5_m1.webp |
| r6/preview/site/img/tk_AT28-5_P2.webp | 74,846 | d52bc334593520ed7157f51d61a5cf637608b6cd41feb2df1bfba7268402202a | r6/preview/site/img/r5_AT28-5_m2.webp |
| r6/preview/site/img/tk_AT28-5_R1.webp | 93,688 | b571af3582f854dfa81e80251ca7836a65757e6f20ce2e70e0031bf107136d2a | r6/preview/site/img/r5_AT28-5_v3.webp |
| r6/preview/site/img/tk_AT28-5_W4.webp | 84,820 | cb4be0309b2d9428f3b7b77a8a9bacbab65578366b3e37a7067bf3b2b91514fb | r6/preview/site/img/r5_AT28-5_v1.webp |
| r6/status3/Rouge lite Game - Round 6 Moving Preview Family Clip G2 Pounce Chain After Fixes Phone Width Nov 30 - 585x1266.jpg | 280,363 | 318cc74575ba093286762dec49804f83cb983a1e8bef9c514409b005afd5c4cf | r6/status3/fam_AT8-4_700_small.jpg |
| r6/tk/AT183-1/AT183-1_S2_c.png | 2,992,270 | 96f7f43ae6b80567d243fc153ab538f04d95ddcb0e91b5ee33f2ef8bc0b2fdbb | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L6/reader/picture.png |
| r6/tk/AT183-1/_nomot_W3_hold.png | 2,928,119 | 8c46881d25738e66e2bf8bdd4966277504b8f164c8f018330572caea9b925a5e | r6/tk/AT183-1/_nomot_W3.png |
| r6/tk/AT184-1/AT184-1_W1_c.png | 3,244,699 | acd177dbfe10aeaa40675ed4c1d5d940dbd711a59ef3c912ff5f1c27637593eb | game/references/drafts/round-6/extra/tell-keys/relays/Rouge lite Game - Round 6 AT184-1_W1_c take 2 - By Code - 1670x941.png |
| r6/tk/AT184-1/_nomot_W3_hold.png | 3,249,301 | 81946e141af1717c8e04ae687e974131cc1a398817c0960767a6336a85efb182 | r6/tk/AT184-1/_nomot_W3.png |
| r6/tk/AT185-1/AT185-1_R1_c.png | 3,171,844 | b25eff95f9edcb39e73781d373229c311b462be14db23aaa691b6548be39a885 | /home/user/.perplexity/attachments/a7ae60f27a3843d681d54dc42a23328b/pair 1 first.png |
| r6/tk/AT185-1/AT185-1_R3_c.png | 3,033,870 | 51661abe1cb8532fb40c19172c2ae1ad2810702b55406fe77378e90263b6621c | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L8/reader/pair 3 second.png |
| r6/tk/AT185-1/_nomot_W4_hold.png | 3,300,074 | 353d3c32b8bad7c75162fd3405bdc7d6999269fef18b4c8a0dd399287f6a48a9 | r6/tk/AT185-1/_nomot_W4.png |
| r6/tk/in/AT185-1/pass-ins/Rouge lite Game - Round 5 AT28-3_m1 - Clean - 1672x941.webp | 716,432 | 6330a74670f97647fe4df1d9da720a87be599833fe295bd436ff37aa9a97909e | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT28-3_m1 - Clean - 1672x941.webp |
| r6/tk/in/AT185-1/pass-ins/Rouge lite Game - Round 5 AT28-3_m2 - Clean - 1672x941.webp | 619,402 | ef92a461d670f33c9facc1a2aaf3e9ceabc0b0d0e8b31be3cb2fdba395b63c29 | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT28-3_m2 - Clean - 1672x941.webp |
| r6/tk/in/AT185-1/pass-ins/Rouge lite Game - Round 5 AT28-3_m3 - Clean - 1672x941.webp | 628,580 | 286335eb08be0f33117f4d4b862681672bd13d84f5388b5afdcea08b519fff80 | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT28-3_m3 - Clean - 1672x941.webp |
| r6/tk/in/AT185-1/pass-ins/Rouge lite Game - Round 5 EN32-1 - Clean - 1448x1086.webp | 289,632 | 741858dbaccd7f1e8b380fbcd428eb9c4d1c6138c90accb338278673282eb6a0 | game/references/drafts/round-5/clean/Rouge lite Game - Round 5 EN32-1 - Clean - 1448x1086.webp |
| r6/tk/recolour/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour 200pct Side by Side - 970x310.png | 70,002 | ff9cd89d92548eea5b0665e4a0585c2bade565cf8cad2a5f5cf96ca44207b38e | game/research/round6/run-tools/follow-up/recolour/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour 200pct Side by Side - 970x310.png |
| r6/tk/recolour/Rouge lite Game - Round 6 AT22-5 m2 Head Recolour 200pct Side by Side - 1012x306.png | 68,718 | bb5ac4c7b0b3af027b9ea3a4da3d59492d8943aa47af9c2151766f7b0c9ac7ec | game/research/round6/run-tools/follow-up/recolour/Rouge lite Game - Round 6 AT22-5 m2 Head Recolour 200pct Side by Side - 1012x306.png |
| r6/tk/recolour/Rouge lite Game - Round 6 Icons Clause E Weapon Match - 1284x374.png | 171,377 | 3d1b9762c6fdbeddd40a8365e3f4d73055958637a29344e32a939c361439783d | game/research/round6/run-tools/follow-up/recolour/Rouge lite Game - Round 6 Icons Clause E Weapon Match - 1284x374.png |
| r6/tmp/look14/b15n_AT185-1.jpg | 600,474 | 0f4b75fdba4ffaa15949322eeed7fbacd2a24dec6665afdba3a36c1d49f7717a | r6/tmp/look14/a2_AT185-1.jpg |
| r6/tmp/look14/b16h_g5.jpg | 174,517 | 7135aa863908a5ea2fc1068d91e1f134bee1a848ddd5cbfc033f3d3575d796ec | r6/tmp/look14/b16_g5.jpg |
| r6/tmp/pC/PacketC-Panels/Panel2.png | 1,536,926 | 19039de0e6f267429905305cf9691cc670bde0a195475ae095193e53196031be | r6/kit/packets/kbb_E/PacketE-Panels/Panel4.png |
| r6/tmp/pC/PacketC-Panels/Panel6.png | 2,980,682 | 3d35d3931250774bbccf5726ce49061112ac654e7f3d8d6efe46308b01b57acb | r6/kit/packets/kbb_E/PacketE-Panels/Panel1.png |
| r6/tmp/prev16/host0620_phone_index_top.jpg | 583,847 | 05af155655c370b3e098f5be3571dd147ec53e957b863831cb8497847b5df1e9 | r6/tmp/prev16/host_phone_index_top.jpg |
| r6/tmp/prev16/loc2_desk_tk_top.jpg | 379,549 | 7df124dfe99814e1db560f01516606268ec1d7dd4a988879e99176467d0d32bb | r6/tmp/prev16/host_desk_tk_top.jpg |
| r6/tmp/prev16/loc2_phone_tk_top.jpg | 580,416 | a022fcaa4eeb5a904afd60eb09c5b281239342cb09508704d3eee327f7e45bc2 | r6/tmp/prev16/loc_phone_tk_top.jpg |
| rr-deploy/r4/c/WE-EV10-1 Icon at 40px.jpg | 77,854 | a832edcb03d4ffaf33ec42745a2ed141bc2dae35d4e280679a4b0619ccf3abb2 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV10-1 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV10-2 Icon at 40px.jpg | 85,794 | ea10d7dbf5bb9691332b7ebe29c9a692833154ee395cfc702a633595ee69658b | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV10-2 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV10-3 Icon at 40px.jpg | 82,686 | 8b425f1a435010b03450574e486776a4c9e680895c21565b2b3cf73e74007f60 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV10-3 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV7-1 Icon at 40px.jpg | 79,131 | 7de5433b5e11ac77b9f7b790006c7e74a7b6881674a87866f37cb81254bae2ab | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-1 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV7-2 Icon at 40px.jpg | 72,987 | 7976b678a2712d985231e145959577bad10ae1a874fb06cb008b18b7b320efba | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-2 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV7-3 Icon at 40px.jpg | 74,940 | def0a337725c7cb5e837581016f59fd91a24817a976d1cd11fbb4392408740e4 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-3 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV7-4 Icon at 40px.jpg | 76,117 | 38e322b68baca2e1bce8a8f6c6e0fadda48fb803aa2fa4c0bfa3d566024f9d84 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-4 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV8-1 Icon at 40px.jpg | 89,753 | 567710b9c4f54c8f268975e828e5c3eadaf87fef03bccf441ccfc998b86d7b96 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-1 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV8-2 Icon at 40px.jpg | 97,664 | 0e4a24a84daf5aff3586ef922828b1444ea0681cb101126569d143243c2de329 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-2 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV8-3 Icon at 40px.jpg | 79,069 | e7c6fafdfef06631906f4fd32af6d2453ecc5128eff8ce9bbb1a0740ce126b4f | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-3 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV8-4 Icon at 40px.jpg | 77,451 | 3feb059c2c8a57016a3cea8e1f341f2cffa55a62eefd1119f73c430bb72bc57f | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-4 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV9-1 Icon at 40px.jpg | 74,547 | b44bb4e7126d5cc445ce18f4beb99f9f15d2f794577d60c51fa675cfe77f654a | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV9-1 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-EV9-3 Icon at 40px.jpg | 75,953 | 35e7c471a60aa4a266ac5f2c562aacb3072438a9bf4f7ddd26647af0c7057573 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV9-3 Icon at 40px - 618x465.jpg |
| rr-deploy/r4/c/WE-FU3-1 Icon at 40px.jpg | 78,873 | 7dab760f2899a708816b072d0e774ef66796ae23ed4c51b575bd27742391657c | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU3-1 Icon at 40px - 816x465.jpg |
| rr-deploy/r4/c/WE-FU3-2 Icon at 40px.jpg | 97,314 | 5ab3bb902d8ebb6721478f230b1e334c4c0479ee7c0d8427908426af96e70b65 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU3-2 Icon at 40px - 816x465.jpg |
| rr-deploy/r4/c/WE-FU3-3 Icon at 40px.jpg | 106,903 | 7cbbc322c5f2abc35cbf5965a139344ed18ae0e4d92c9492b5da0f1f5438c98c | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU3-3 Icon at 40px - 816x465.jpg |
| rr-deploy/r4/c/WE-FU4-1 Icon at 40px.jpg | 74,678 | 15dfcf0b3d9a2c6d8ad06a6443b28dfec2d4d1692a13a8610f5d543d1f8269cc | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU4-1 Icon at 40px - 816x465.jpg |
| rr-deploy/r4/c/WE-FU4-2 Icon at 40px.jpg | 93,221 | ecbfbee303d672db49a2f2aa6a27ac9107de0f2474a1a223b1f5626eb3d3eacf | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU4-2 Icon at 40px - 816x465.jpg |
| rr-deploy/r4/c/WE-FU4-3 Icon at 40px.jpg | 93,606 | bf8c88d083783bf02a0574700f22bcdcdae34e8f7ca370a3ea9fc58b80d14971 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU4-3 Icon at 40px - 816x465.jpg |
| rr-deploy/r5/c/AT1-1_strip_tests.jpg | 81,123 | 686906f0f1328da7fddd5f13609dc036cd8158060bdaeb5d3de6c5de0b820bde | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT1-2_strip_tests.jpg | 82,795 | 114ab62974575b1341fd3cc9d43b6f5c712050e8af5afa59d182db64223763c3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-2 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT1-3_strip_tests.jpg | 75,084 | 1a8056013634422a33c0093a16e6d4c2dc60ec350bd110ecd28af673ee696240 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-3 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT1-4_strip_tests.jpg | 90,130 | dc7fd46e2ec95262d11ce278104e4ef9b3ac44d85a53117ff44339ebfff8043d | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-4 Strip Tests - 840x504.jpg |
| rr-deploy/r5/c/AT10-1_strip_tests.jpg | 68,567 | 9dc5663cd058842c3bb79b9d617dedb4a359bea6764ceae6c5dd5348d21d3fc5 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT10-1 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT10-2_strip_tests.jpg | 69,938 | e1034b69bd582c7bb92076d2ca5168dfbd8537f16e58b9f30f6c2f6b723e159d | game/references/drafts/round-5/Rouge lite Game - Round 5 AT10-2 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT10-5_strip_tests.jpg | 90,976 | 5bf0bfa9a8aca640548ec2c8af9a3058dbd75a33fc5d3c6903c7354f29fc10b8 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT10-5 Strip Tests - 840x564.jpg |
| rr-deploy/r5/c/AT11-1_strip_tests.jpg | 70,071 | 07ee5ba8981dfc7b5fc392b2406beb72ccb026073bcc60b58037945f49fcf2bd | game/references/drafts/round-5/Rouge lite Game - Round 5 AT11-1 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT11-2_strip_tests.jpg | 96,603 | 047d9967b9a91367e4bc7e8a27f0558e3489ba1118da0cfddb3c1443773e5be3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT11-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT11-3_strip_tests.jpg | 69,492 | fc6a0e63d7d13c51d3f683c099a9fc86f239a55d47b4acd43c08190a9593509e | game/references/drafts/round-5/Rouge lite Game - Round 5 AT11-3 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT12-1_strip_tests.jpg | 95,108 | cd9e8565935115cbbb562977b10401e35d161d4dd29529c7771a243c6be667a6 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT12-1 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT12-2_strip_tests.jpg | 75,183 | 9b5b0774af3a0c5872cf3793c3614d1d6e073ec2be8332c6c4679eef84356bbe | game/references/drafts/round-5/Rouge lite Game - Round 5 AT12-2 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT12-3_strip_tests.jpg | 88,592 | 6ea4b7994e9a87bec28fa8f9bf7e9d325719fa15c5c97b9ec9d2afbf8cd7fa49 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT12-3 Strip Tests - 840x444.jpg |
| rr-deploy/r5/c/AT13-1_strip_tests.jpg | 82,291 | b008a350886bcff70787335acc44bc06aee0f893ad297a352b30c30a797c296a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT13-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT13-2_strip_tests.jpg | 68,988 | d8dfc4aab61375b92aea4726a222685eb2fa0a9ffcf09566dce2a40d7863ac2f | game/references/drafts/round-5/Rouge lite Game - Round 5 AT13-2 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT13-3_strip_tests.jpg | 68,225 | 8c525c8b6f121506225314077365dc10191dfd194f16eed9ca66533c1b162275 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT13-3 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT14-1_strip_tests.jpg | 68,269 | 8d0b7fe6e80e38ac4271b95a294fbf06d82ed38d429b5380e8844d6eeedbf85d | game/references/drafts/round-5/Rouge lite Game - Round 5 AT14-1 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT14-2_strip_tests.jpg | 68,524 | 5c4fd8427b3a5cf0f7a28a0911c41b661b04a535269154bb0b556131881522f9 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT14-2 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT14-3_strip_tests.jpg | 68,378 | d75cdb3690db05cee1a097e6a130a1760f26ded975dcd677012bde1e9144aaa6 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT14-3 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT15-1_strip_tests.jpg | 68,452 | 2cc1b42da0c8a4a385132ce518881cade29978a8dff574ef7af4fd31867cdb45 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT15-1 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT15-2_strip_tests.jpg | 68,320 | f2fde5ba960e05cbe2cdc8452ec482e7a424f64a625032f1b945864f6a83c87b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT15-2 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT15-3_strip_tests.jpg | 75,326 | e125d86bcbe7870663d0e19a641009d377a84f05a96ab3ba19a2c1afa5640aa3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT15-3 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT16-1_strip_tests.jpg | 75,652 | 35a3eb73e976602bc91efb9a1a7a2c8ab968d6b55b23bc44dd688931fd9fb900 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-1 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT16-2_strip_tests.jpg | 95,384 | 153d2d72be450ef630cb2c76ed3d26fc64e66358d5d8e78d2a83f8fb8bd33aab | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT16-3_strip_tests.jpg | 92,559 | 7b5944bb97a40915e74faf71b537fd0124416ce3876258a013e8cec7fec7e227 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-3 Strip Tests - 840x564.jpg |
| rr-deploy/r5/c/AT16-4_strip_tests.jpg | 75,454 | 98788af770e3ba4a3d3eca68c0d403e66bca29a26739d75ddda005262824ce15 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-4 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT17-1_strip_tests.jpg | 67,984 | c88b31b87726d01b45d2aa0ec4839f1374537c7413dd8add70fbfaee83963eb3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT17-1 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT18-1_strip_tests.jpg | 81,379 | dff73543ac6b5d23aab535bf2edc4e4276f1302ce1cecd5128e1cc597cf74d7b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT18-2_strip_tests.jpg | 75,713 | 0bd1e133e95838688ba519e00c7588f40babd7bd23e738f3c4bc474f9f0f79cb | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-2 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT18-3_strip_tests.jpg | 81,740 | 6d5f7d10a30516b92d0df2a9c2f3ff4318d34d71bf788a367bf6d637ff3494d8 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-3 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT18-4_strip_tests.jpg | 74,838 | 9e55e6652762e0c807b3e8bfcab59b3d3ec60c3a5e237171455b50145130fc21 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-4 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT19-1_strip_tests.jpg | 74,937 | 58d8d8fdf159f1575d8a35fb43ca809a7005b4d32e3dfbff8a7ccf1821b182c2 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT19-1 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT2-1_strip_tests.jpg | 94,896 | 2618a66f6f5b95e374af63bb1b20b7db53b48b34c4732edecda37ee2e3af2b4c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-1 Strip Tests - 840x534.jpg |
| rr-deploy/r5/c/AT2-2_strip_tests.jpg | 96,422 | 8102246f0d24e1bfb121ddd64e97a2daa91516cc8f9efa5066121c1e1332b89e | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT2-3_strip_tests.jpg | 81,376 | 77cd2d6f2651fb308f4b4995b9c5476f348dabfed95f7868372d114ef7a8d7d0 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-3 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT2-4_strip_tests.jpg | 95,240 | 0fcbd2559d8811aa8657ccf76e1942c28401efff6aeed8da6bdc8e8fe023e7d2 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-4 Strip Tests - 840x534.jpg |
| rr-deploy/r5/c/AT2-5_strip_tests.jpg | 81,769 | 3a392751352c669234274317be755fa8933208667bf9b52837da1416addec87c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-5 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT20-1_strip_tests.jpg | 95,131 | 31adbcec1482774193f7160e26399366251bce277223b0b749b16aeea83a8c5b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-1 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT20-2_strip_tests.jpg | 94,932 | 4c6d62e273c7db07e3dca86c9517a7f42c20790cd413c5d986263e7c21af8140 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT20-3_strip_tests.jpg | 95,205 | db2dbe3988806fff1de936263eac941444440fb66d730932437b4c0bc26fecc1 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-3 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT20-4_strip_tests.jpg | 94,766 | d30fbd225d2b8f2ca895041bc87e31cfcd01417c21ca10adad413385ab26e94b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-4 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT3-1_strip_tests.jpg | 81,412 | d5dae15409e948a5b6f73f0db00265f30474c750cab2d3b9d9c9e6ab9c21c7ec | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT3-2_strip_tests.jpg | 95,390 | 4bbf65d29851b42e8b34c457b00abb97f7a4bb8e0864915f9c221e1410ec5966 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT3-3_strip_tests.jpg | 82,431 | cd8af1589b5e49b2fd1096055d01194313ae4e4fca29774fb70a35ae337592b2 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-3 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT3-4_strip_tests.jpg | 96,724 | 1bbb4a1213131b7796f0ac1358957e911732c513b0e3e7d36f97f21a71e692ed | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-4 Strip Tests - 840x534.jpg |
| rr-deploy/r5/c/AT4-1_strip_tests.jpg | 82,119 | d6d784c1bdcfdbe0ef16de85d5d7a96cf5b15294f869ee18b3171279d30265b5 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT4-2_strip_tests.jpg | 96,257 | dab5b3ffb013232674f861e8b3b830354073583e8f2b5c9589ac4feb49213527 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT4-3_strip_tests.jpg | 99,588 | 51389267dc2da408d9832ce6bc9feaf5393447dc15129e0747d9cd4635c5be49 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-3 Strip Tests - 840x504.jpg |
| rr-deploy/r5/c/AT4-4_strip_tests.jpg | 81,284 | 52336f49cb8a3793d8067daa447c150b1282275665b460c9191a46f044801eca | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-4 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT4-5_strip_tests.jpg | 93,896 | 7bef98535190a6435c89796dab2c81a98e21767541e8ec1a6b8d1c2df4adcf69 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-5 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT5-1_strip_tests.jpg | 81,532 | ead8c597be5504fa998439081aaa36751ccd114990f20e17b7854dc24f41fac5 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT5-2_strip_tests.jpg | 94,865 | c444ce78a39ef9dc39a636308a8a81d20b7f98b7ca53ff0a5917c61d6b5673b6 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT5-3_strip_tests.jpg | 81,734 | f121eb70249fde4f4f78fdadae9fb83b94b7ca3dce399ac5c1c2bb4338f110b3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-3 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT5-4_strip_tests.jpg | 95,827 | 7200c7bea4ba63de992ba6646c5facf7243b609a678224b102e6f15e2f3d67d7 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-4 Strip Tests - 840x534.jpg |
| rr-deploy/r5/c/AT6-1_strip_tests.jpg | 81,349 | 204ebf02dd2cf52022f0a0c689682643fd3820123e1426ec16a416128267ea93 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT6-2_strip_tests.jpg | 94,942 | 0e0e8c5999a6e8ee197717dcfae72011a6c82da2c0707658bcf902e571e7bebf | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT6-3_strip_tests.jpg | 88,663 | f7504a0ee29ea65bf8ebc77fc7578550bcc47e5751a44f31d9e08340235085c1 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-3 Strip Tests - 840x444.jpg |
| rr-deploy/r5/c/AT6-4_strip_tests.jpg | 94,698 | 7627e5e86cf84b6941c8691965159a24372571cee4a5e9234521c68c2dd475d3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-4 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT7-1_strip_tests.jpg | 81,476 | 426a82e40d939ae4ed4bf95fd579630cf4aa0f58a64b0b7cca57744a1f84f1c0 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT7-2_strip_tests.jpg | 95,392 | 7f2fbb173e43d909e85f789f58dd0ac0bc6a440bde677bd04f4e045beeffd90a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-2 Strip Tests - 840x474.jpg |
| rr-deploy/r5/c/AT7-3_strip_tests.jpg | 81,812 | fcb026b478c892f7f3a2d8d578fbf2424418bfe9f1e9c7f11c992a9a510e9e4a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-3 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT7-4_strip_tests.jpg | 95,687 | 659d34a209de9bd5c741ed508287928a9d9dd123ea76086760352661740d0d6a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-4 Strip Tests - 840x534.jpg |
| rr-deploy/r5/c/AT7-5_strip_tests.jpg | 90,151 | 24c237982f67d9daefc922fd9324562e968838f9cbc3d18174dac1b8dad7ca17 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-5 Strip Tests - 840x504.jpg |
| rr-deploy/r5/c/AT7-6_strip_tests.jpg | 89,296 | a605015718dda6315148d8276f0592c998cad2ae13ff173b53844f12b7c24c41 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-6 Strip Tests - 840x624.jpg |
| rr-deploy/r5/c/AT8-1_strip_tests.jpg | 81,299 | 0141cdc4541e5657c8c8d644fa58af701f7a93db929e925e9774fca2451bff42 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-1 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT8-2_strip_tests.jpg | 68,264 | 4412633938591eefe4304ea630085740c1b9ab96cedf92149282ac2919250ef1 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-2 Strip Tests - 840x354.jpg |
| rr-deploy/r5/c/AT8-3_strip_tests.jpg | 66,396 | d23825032a69011248916d70bedc2b410e21e441f574d5c0d73d4920f9aecd28 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-3 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT8-4_strip_tests.jpg | 86,211 | 9c442db765dd9a1a0c08863a0b8f0d679ff70fbce0a1960d92bb6b639fd4308e | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-4 Strip Tests - 840x504.jpg |
| rr-deploy/r5/c/AT84-1_strip_tests.jpg | 96,089 | ff150d8ddf3f0e895a7b9162f95ccceb49dd904989b0db58fa50247b75bd8e24 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT84-1 Strip Tests - 840x594.jpg |
| rr-deploy/r5/c/AT84-2_strip_tests.jpg | 97,313 | fb3472824d47ab4c7e19a180fbb5be963ff162744ef91d7a90916811cf11aa08 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT84-2 Strip Tests - 840x594.jpg |
| rr-deploy/r5/c/AT84-3_strip_tests.jpg | 97,104 | 1b6d6588434b94dd53ffae568a1745d11ed16520889009edbabe0d36c3f26106 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT84-3 Strip Tests - 840x594.jpg |
| rr-deploy/r5/c/AT85-1_strip_tests.jpg | 96,044 | 7e4ce59c66e99db3ef680be70685acefa6a689a070c96b7cb33577be7f4febfb | game/references/drafts/round-5/Rouge lite Game - Round 5 AT85-1 Strip Tests - 840x594.jpg |
| rr-deploy/r5/c/AT85-2_strip_tests.jpg | 97,174 | 13fa13eeb4296e2db8874cec557782b05a7fd378ea21f5b9f68a50e39d705ca3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT85-2 Strip Tests - 840x594.jpg |
| rr-deploy/r5/c/AT85-3_strip_tests.jpg | 97,315 | 1733fb1c57be2af228703bc447e8738aab64fbf77c054ec469a5208c89801547 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT85-3 Strip Tests - 840x594.jpg |
| rr-deploy/r5/c/AT86-1_strip_tests.jpg | 91,625 | 395026b190acff13b5720ccfcf518cf02b6d949afa23fa79d0968b403e317d8c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT86-1 Strip Tests - 840x564.jpg |
| rr-deploy/r5/c/AT86-2_strip_tests.jpg | 91,720 | 3f866e8fcc0aeef1d971956a2150b49c36f0e82ae5ae451399c4c61fd9262c2b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT86-2 Strip Tests - 840x564.jpg |
| rr-deploy/r5/c/AT86-3_strip_tests.jpg | 92,113 | 8f151b05fd54c783bd1ee1c2e1304600f0b94c20098aa4644304f804c857ed48 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT86-3 Strip Tests - 840x564.jpg |
| rr-deploy/r5/c/AT9-1_strip_tests.jpg | 76,102 | 7111ffde68b40dfe3bbf6f6d0e87f6ef83fed0fdad050d32ec45954130f16782 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-1 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT9-2_strip_tests.jpg | 82,351 | d94e8fcf127e2673fd9ed314dea06e137e731f88d79f8ba6f111613f99c01eca | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-2 Strip Tests - 840x414.jpg |
| rr-deploy/r5/c/AT9-3_strip_tests.jpg | 75,108 | f9258c92490253ab58158bb66a5b155781f848cd77c7e911d88b50892eda427c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-3 Strip Tests - 840x384.jpg |
| rr-deploy/r5/c/AT9-4_strip_tests.jpg | 88,920 | 9a73c7b3019af39d8b0a28b0631cc7f30109947ef554afb646945b3260be1ab4 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-4 Strip Tests - 840x444.jpg |
| rr-pagea/r4/c/WE-EV10-1 Icon at 40px.jpg | 77,854 | a832edcb03d4ffaf33ec42745a2ed141bc2dae35d4e280679a4b0619ccf3abb2 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV10-1 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV10-2 Icon at 40px.jpg | 85,794 | ea10d7dbf5bb9691332b7ebe29c9a692833154ee395cfc702a633595ee69658b | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV10-2 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV10-3 Icon at 40px.jpg | 82,686 | 8b425f1a435010b03450574e486776a4c9e680895c21565b2b3cf73e74007f60 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV10-3 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV7-1 Icon at 40px.jpg | 79,131 | 7de5433b5e11ac77b9f7b790006c7e74a7b6881674a87866f37cb81254bae2ab | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-1 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV7-2 Icon at 40px.jpg | 72,987 | 7976b678a2712d985231e145959577bad10ae1a874fb06cb008b18b7b320efba | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-2 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV7-3 Icon at 40px.jpg | 74,940 | def0a337725c7cb5e837581016f59fd91a24817a976d1cd11fbb4392408740e4 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-3 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV7-4 Icon at 40px.jpg | 76,117 | 38e322b68baca2e1bce8a8f6c6e0fadda48fb803aa2fa4c0bfa3d566024f9d84 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV7-4 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV8-1 Icon at 40px.jpg | 89,753 | 567710b9c4f54c8f268975e828e5c3eadaf87fef03bccf441ccfc998b86d7b96 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-1 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV8-2 Icon at 40px.jpg | 97,664 | 0e4a24a84daf5aff3586ef922828b1444ea0681cb101126569d143243c2de329 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-2 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV8-3 Icon at 40px.jpg | 79,069 | e7c6fafdfef06631906f4fd32af6d2453ecc5128eff8ce9bbb1a0740ce126b4f | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-3 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV8-4 Icon at 40px.jpg | 77,451 | 3feb059c2c8a57016a3cea8e1f341f2cffa55a62eefd1119f73c430bb72bc57f | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV8-4 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV9-1 Icon at 40px.jpg | 74,547 | b44bb4e7126d5cc445ce18f4beb99f9f15d2f794577d60c51fa675cfe77f654a | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV9-1 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-EV9-3 Icon at 40px.jpg | 75,953 | 35e7c471a60aa4a266ac5f2c562aacb3072438a9bf4f7ddd26647af0c7057573 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-EV9-3 Icon at 40px - 618x465.jpg |
| rr-pagea/r4/c/WE-FU3-1 Icon at 40px.jpg | 78,873 | 7dab760f2899a708816b072d0e774ef66796ae23ed4c51b575bd27742391657c | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU3-1 Icon at 40px - 816x465.jpg |
| rr-pagea/r4/c/WE-FU3-2 Icon at 40px.jpg | 97,314 | 5ab3bb902d8ebb6721478f230b1e334c4c0479ee7c0d8427908426af96e70b65 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU3-2 Icon at 40px - 816x465.jpg |
| rr-pagea/r4/c/WE-FU3-3 Icon at 40px.jpg | 106,903 | 7cbbc322c5f2abc35cbf5965a139344ed18ae0e4d92c9492b5da0f1f5438c98c | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU3-3 Icon at 40px - 816x465.jpg |
| rr-pagea/r4/c/WE-FU4-1 Icon at 40px.jpg | 74,678 | 15dfcf0b3d9a2c6d8ad06a6443b28dfec2d4d1692a13a8610f5d543d1f8269cc | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU4-1 Icon at 40px - 816x465.jpg |
| rr-pagea/r4/c/WE-FU4-2 Icon at 40px.jpg | 93,221 | ecbfbee303d672db49a2f2aa6a27ac9107de0f2474a1a223b1f5626eb3d3eacf | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU4-2 Icon at 40px - 816x465.jpg |
| rr-pagea/r4/c/WE-FU4-3 Icon at 40px.jpg | 93,606 | bf8c88d083783bf02a0574700f22bcdcdae34e8f7ca370a3ea9fc58b80d14971 | game/references/drafts/round-4/Rouge lite Game - Round 4 WE-FU4-3 Icon at 40px - 816x465.jpg |
| rr-src/shots5/r6backlink_desk_B_top.png | 162,307 | 86da0b07b9a9b7d457bcf7fdffd61cc534de78667e121ae691f268ce42cb4474 | r6/page_look/r5_local_desk_top.png |
| rr-src/shots5/r6backlink_phone_B_beside.png | 952,529 | 36156eb62922dfb85be6b643f33bdee40356b067a1436c259f2c97050b1fb93f | shots5/split_phone_B_beside.png |
| rr-src/shots5/r6backlink_phone_B_top.png | 209,504 | 504d3d5f65eed4d925fd30533125adc52e5ff93c67ec1ac5a43c68a89b0c50da | shots5/split_phone_B_top.png |
| rr5-deploy/r5/c/AT1-1_strip_tests.jpg | 81,123 | 686906f0f1328da7fddd5f13609dc036cd8158060bdaeb5d3de6c5de0b820bde | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT1-2_strip_tests.jpg | 82,795 | 114ab62974575b1341fd3cc9d43b6f5c712050e8af5afa59d182db64223763c3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-2 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT1-3_strip_tests.jpg | 75,084 | 1a8056013634422a33c0093a16e6d4c2dc60ec350bd110ecd28af673ee696240 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-3 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT1-4_strip_tests.jpg | 90,130 | dc7fd46e2ec95262d11ce278104e4ef9b3ac44d85a53117ff44339ebfff8043d | game/references/drafts/round-5/Rouge lite Game - Round 5 AT1-4 Strip Tests - 840x504.jpg |
| rr5-deploy/r5/c/AT10-1_strip_tests.jpg | 68,567 | 9dc5663cd058842c3bb79b9d617dedb4a359bea6764ceae6c5dd5348d21d3fc5 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT10-1 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT10-2_strip_tests.jpg | 69,938 | e1034b69bd582c7bb92076d2ca5168dfbd8537f16e58b9f30f6c2f6b723e159d | game/references/drafts/round-5/Rouge lite Game - Round 5 AT10-2 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT10-5_strip_tests.jpg | 90,976 | 5bf0bfa9a8aca640548ec2c8af9a3058dbd75a33fc5d3c6903c7354f29fc10b8 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT10-5 Strip Tests - 840x564.jpg |
| rr5-deploy/r5/c/AT11-1_strip_tests.jpg | 70,071 | 07ee5ba8981dfc7b5fc392b2406beb72ccb026073bcc60b58037945f49fcf2bd | game/references/drafts/round-5/Rouge lite Game - Round 5 AT11-1 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT11-2_strip_tests.jpg | 96,603 | 047d9967b9a91367e4bc7e8a27f0558e3489ba1118da0cfddb3c1443773e5be3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT11-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT11-3_strip_tests.jpg | 69,492 | fc6a0e63d7d13c51d3f683c099a9fc86f239a55d47b4acd43c08190a9593509e | game/references/drafts/round-5/Rouge lite Game - Round 5 AT11-3 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT12-1_strip_tests.jpg | 95,108 | cd9e8565935115cbbb562977b10401e35d161d4dd29529c7771a243c6be667a6 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT12-1 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT12-2_strip_tests.jpg | 75,183 | 9b5b0774af3a0c5872cf3793c3614d1d6e073ec2be8332c6c4679eef84356bbe | game/references/drafts/round-5/Rouge lite Game - Round 5 AT12-2 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT12-3_strip_tests.jpg | 88,592 | 6ea4b7994e9a87bec28fa8f9bf7e9d325719fa15c5c97b9ec9d2afbf8cd7fa49 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT12-3 Strip Tests - 840x444.jpg |
| rr5-deploy/r5/c/AT13-1_strip_tests.jpg | 82,291 | b008a350886bcff70787335acc44bc06aee0f893ad297a352b30c30a797c296a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT13-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT13-2_strip_tests.jpg | 68,988 | d8dfc4aab61375b92aea4726a222685eb2fa0a9ffcf09566dce2a40d7863ac2f | game/references/drafts/round-5/Rouge lite Game - Round 5 AT13-2 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT13-3_strip_tests.jpg | 68,225 | 8c525c8b6f121506225314077365dc10191dfd194f16eed9ca66533c1b162275 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT13-3 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT14-1_strip_tests.jpg | 68,269 | 8d0b7fe6e80e38ac4271b95a294fbf06d82ed38d429b5380e8844d6eeedbf85d | game/references/drafts/round-5/Rouge lite Game - Round 5 AT14-1 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT14-2_strip_tests.jpg | 68,524 | 5c4fd8427b3a5cf0f7a28a0911c41b661b04a535269154bb0b556131881522f9 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT14-2 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT14-3_strip_tests.jpg | 68,378 | d75cdb3690db05cee1a097e6a130a1760f26ded975dcd677012bde1e9144aaa6 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT14-3 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT15-1_strip_tests.jpg | 68,452 | 2cc1b42da0c8a4a385132ce518881cade29978a8dff574ef7af4fd31867cdb45 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT15-1 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT15-2_strip_tests.jpg | 68,320 | f2fde5ba960e05cbe2cdc8452ec482e7a424f64a625032f1b945864f6a83c87b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT15-2 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT15-3_strip_tests.jpg | 75,326 | e125d86bcbe7870663d0e19a641009d377a84f05a96ab3ba19a2c1afa5640aa3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT15-3 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT16-1_strip_tests.jpg | 75,652 | 35a3eb73e976602bc91efb9a1a7a2c8ab968d6b55b23bc44dd688931fd9fb900 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-1 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT16-2_strip_tests.jpg | 95,384 | 153d2d72be450ef630cb2c76ed3d26fc64e66358d5d8e78d2a83f8fb8bd33aab | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT16-3_strip_tests.jpg | 92,559 | 7b5944bb97a40915e74faf71b537fd0124416ce3876258a013e8cec7fec7e227 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-3 Strip Tests - 840x564.jpg |
| rr5-deploy/r5/c/AT16-4_strip_tests.jpg | 75,454 | 98788af770e3ba4a3d3eca68c0d403e66bca29a26739d75ddda005262824ce15 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT16-4 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT17-1_strip_tests.jpg | 67,984 | c88b31b87726d01b45d2aa0ec4839f1374537c7413dd8add70fbfaee83963eb3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT17-1 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT18-1_strip_tests.jpg | 81,379 | dff73543ac6b5d23aab535bf2edc4e4276f1302ce1cecd5128e1cc597cf74d7b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT18-2_strip_tests.jpg | 75,713 | 0bd1e133e95838688ba519e00c7588f40babd7bd23e738f3c4bc474f9f0f79cb | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-2 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT18-3_strip_tests.jpg | 81,740 | 6d5f7d10a30516b92d0df2a9c2f3ff4318d34d71bf788a367bf6d637ff3494d8 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-3 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT18-4_strip_tests.jpg | 74,838 | 9e55e6652762e0c807b3e8bfcab59b3d3ec60c3a5e237171455b50145130fc21 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT18-4 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT19-1_strip_tests.jpg | 74,937 | 58d8d8fdf159f1575d8a35fb43ca809a7005b4d32e3dfbff8a7ccf1821b182c2 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT19-1 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT2-1_strip_tests.jpg | 94,896 | 2618a66f6f5b95e374af63bb1b20b7db53b48b34c4732edecda37ee2e3af2b4c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-1 Strip Tests - 840x534.jpg |
| rr5-deploy/r5/c/AT2-2_strip_tests.jpg | 96,422 | 8102246f0d24e1bfb121ddd64e97a2daa91516cc8f9efa5066121c1e1332b89e | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT2-3_strip_tests.jpg | 81,376 | 77cd2d6f2651fb308f4b4995b9c5476f348dabfed95f7868372d114ef7a8d7d0 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-3 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT2-4_strip_tests.jpg | 95,240 | 0fcbd2559d8811aa8657ccf76e1942c28401efff6aeed8da6bdc8e8fe023e7d2 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-4 Strip Tests - 840x534.jpg |
| rr5-deploy/r5/c/AT2-5_strip_tests.jpg | 81,769 | 3a392751352c669234274317be755fa8933208667bf9b52837da1416addec87c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT2-5 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT20-1_strip_tests.jpg | 95,131 | 31adbcec1482774193f7160e26399366251bce277223b0b749b16aeea83a8c5b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-1 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT20-2_strip_tests.jpg | 94,932 | 4c6d62e273c7db07e3dca86c9517a7f42c20790cd413c5d986263e7c21af8140 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT20-3_strip_tests.jpg | 95,205 | db2dbe3988806fff1de936263eac941444440fb66d730932437b4c0bc26fecc1 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-3 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT20-4_strip_tests.jpg | 94,766 | d30fbd225d2b8f2ca895041bc87e31cfcd01417c21ca10adad413385ab26e94b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT20-4 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT3-1_strip_tests.jpg | 81,412 | d5dae15409e948a5b6f73f0db00265f30474c750cab2d3b9d9c9e6ab9c21c7ec | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT3-2_strip_tests.jpg | 95,390 | 4bbf65d29851b42e8b34c457b00abb97f7a4bb8e0864915f9c221e1410ec5966 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT3-3_strip_tests.jpg | 82,431 | cd8af1589b5e49b2fd1096055d01194313ae4e4fca29774fb70a35ae337592b2 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-3 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT3-4_strip_tests.jpg | 96,724 | 1bbb4a1213131b7796f0ac1358957e911732c513b0e3e7d36f97f21a71e692ed | game/references/drafts/round-5/Rouge lite Game - Round 5 AT3-4 Strip Tests - 840x534.jpg |
| rr5-deploy/r5/c/AT4-1_strip_tests.jpg | 82,119 | d6d784c1bdcfdbe0ef16de85d5d7a96cf5b15294f869ee18b3171279d30265b5 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT4-2_strip_tests.jpg | 96,257 | dab5b3ffb013232674f861e8b3b830354073583e8f2b5c9589ac4feb49213527 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT4-3_strip_tests.jpg | 99,588 | 51389267dc2da408d9832ce6bc9feaf5393447dc15129e0747d9cd4635c5be49 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-3 Strip Tests - 840x504.jpg |
| rr5-deploy/r5/c/AT4-4_strip_tests.jpg | 81,284 | 52336f49cb8a3793d8067daa447c150b1282275665b460c9191a46f044801eca | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-4 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT4-5_strip_tests.jpg | 93,896 | 7bef98535190a6435c89796dab2c81a98e21767541e8ec1a6b8d1c2df4adcf69 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT4-5 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT5-1_strip_tests.jpg | 81,532 | ead8c597be5504fa998439081aaa36751ccd114990f20e17b7854dc24f41fac5 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT5-2_strip_tests.jpg | 94,865 | c444ce78a39ef9dc39a636308a8a81d20b7f98b7ca53ff0a5917c61d6b5673b6 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT5-3_strip_tests.jpg | 81,734 | f121eb70249fde4f4f78fdadae9fb83b94b7ca3dce399ac5c1c2bb4338f110b3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-3 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT5-4_strip_tests.jpg | 95,827 | 7200c7bea4ba63de992ba6646c5facf7243b609a678224b102e6f15e2f3d67d7 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT5-4 Strip Tests - 840x534.jpg |
| rr5-deploy/r5/c/AT6-1_strip_tests.jpg | 81,349 | 204ebf02dd2cf52022f0a0c689682643fd3820123e1426ec16a416128267ea93 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT6-2_strip_tests.jpg | 94,942 | 0e0e8c5999a6e8ee197717dcfae72011a6c82da2c0707658bcf902e571e7bebf | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT6-3_strip_tests.jpg | 88,663 | f7504a0ee29ea65bf8ebc77fc7578550bcc47e5751a44f31d9e08340235085c1 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-3 Strip Tests - 840x444.jpg |
| rr5-deploy/r5/c/AT6-4_strip_tests.jpg | 94,698 | 7627e5e86cf84b6941c8691965159a24372571cee4a5e9234521c68c2dd475d3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT6-4 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT7-1_strip_tests.jpg | 81,476 | 426a82e40d939ae4ed4bf95fd579630cf4aa0f58a64b0b7cca57744a1f84f1c0 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT7-2_strip_tests.jpg | 95,392 | 7f2fbb173e43d909e85f789f58dd0ac0bc6a440bde677bd04f4e045beeffd90a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-2 Strip Tests - 840x474.jpg |
| rr5-deploy/r5/c/AT7-3_strip_tests.jpg | 81,812 | fcb026b478c892f7f3a2d8d578fbf2424418bfe9f1e9c7f11c992a9a510e9e4a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-3 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT7-4_strip_tests.jpg | 95,687 | 659d34a209de9bd5c741ed508287928a9d9dd123ea76086760352661740d0d6a | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-4 Strip Tests - 840x534.jpg |
| rr5-deploy/r5/c/AT7-5_strip_tests.jpg | 90,151 | 24c237982f67d9daefc922fd9324562e968838f9cbc3d18174dac1b8dad7ca17 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-5 Strip Tests - 840x504.jpg |
| rr5-deploy/r5/c/AT7-6_strip_tests.jpg | 89,296 | a605015718dda6315148d8276f0592c998cad2ae13ff173b53844f12b7c24c41 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT7-6 Strip Tests - 840x624.jpg |
| rr5-deploy/r5/c/AT8-1_strip_tests.jpg | 81,299 | 0141cdc4541e5657c8c8d644fa58af701f7a93db929e925e9774fca2451bff42 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-1 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT8-2_strip_tests.jpg | 68,264 | 4412633938591eefe4304ea630085740c1b9ab96cedf92149282ac2919250ef1 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-2 Strip Tests - 840x354.jpg |
| rr5-deploy/r5/c/AT8-3_strip_tests.jpg | 66,396 | d23825032a69011248916d70bedc2b410e21e441f574d5c0d73d4920f9aecd28 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-3 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT8-4_strip_tests.jpg | 86,211 | 9c442db765dd9a1a0c08863a0b8f0d679ff70fbce0a1960d92bb6b639fd4308e | game/references/drafts/round-5/Rouge lite Game - Round 5 AT8-4 Strip Tests - 840x504.jpg |
| rr5-deploy/r5/c/AT84-1_strip_tests.jpg | 96,089 | ff150d8ddf3f0e895a7b9162f95ccceb49dd904989b0db58fa50247b75bd8e24 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT84-1 Strip Tests - 840x594.jpg |
| rr5-deploy/r5/c/AT84-2_strip_tests.jpg | 97,313 | fb3472824d47ab4c7e19a180fbb5be963ff162744ef91d7a90916811cf11aa08 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT84-2 Strip Tests - 840x594.jpg |
| rr5-deploy/r5/c/AT84-3_strip_tests.jpg | 97,104 | 1b6d6588434b94dd53ffae568a1745d11ed16520889009edbabe0d36c3f26106 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT84-3 Strip Tests - 840x594.jpg |
| rr5-deploy/r5/c/AT85-1_strip_tests.jpg | 96,044 | 7e4ce59c66e99db3ef680be70685acefa6a689a070c96b7cb33577be7f4febfb | game/references/drafts/round-5/Rouge lite Game - Round 5 AT85-1 Strip Tests - 840x594.jpg |
| rr5-deploy/r5/c/AT85-2_strip_tests.jpg | 97,174 | 13fa13eeb4296e2db8874cec557782b05a7fd378ea21f5b9f68a50e39d705ca3 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT85-2 Strip Tests - 840x594.jpg |
| rr5-deploy/r5/c/AT85-3_strip_tests.jpg | 97,315 | 1733fb1c57be2af228703bc447e8738aab64fbf77c054ec469a5208c89801547 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT85-3 Strip Tests - 840x594.jpg |
| rr5-deploy/r5/c/AT86-1_strip_tests.jpg | 91,625 | 395026b190acff13b5720ccfcf518cf02b6d949afa23fa79d0968b403e317d8c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT86-1 Strip Tests - 840x564.jpg |
| rr5-deploy/r5/c/AT86-2_strip_tests.jpg | 91,720 | 3f866e8fcc0aeef1d971956a2150b49c36f0e82ae5ae451399c4c61fd9262c2b | game/references/drafts/round-5/Rouge lite Game - Round 5 AT86-2 Strip Tests - 840x564.jpg |
| rr5-deploy/r5/c/AT86-3_strip_tests.jpg | 92,113 | 8f151b05fd54c783bd1ee1c2e1304600f0b94c20098aa4644304f804c857ed48 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT86-3 Strip Tests - 840x564.jpg |
| rr5-deploy/r5/c/AT9-1_strip_tests.jpg | 76,102 | 7111ffde68b40dfe3bbf6f6d0e87f6ef83fed0fdad050d32ec45954130f16782 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-1 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT9-2_strip_tests.jpg | 82,351 | d94e8fcf127e2673fd9ed314dea06e137e731f88d79f8ba6f111613f99c01eca | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-2 Strip Tests - 840x414.jpg |
| rr5-deploy/r5/c/AT9-3_strip_tests.jpg | 75,108 | f9258c92490253ab58158bb66a5b155781f848cd77c7e911d88b50892eda427c | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-3 Strip Tests - 840x384.jpg |
| rr5-deploy/r5/c/AT9-4_strip_tests.jpg | 88,920 | 9a73c7b3019af39d8b0a28b0631cc7f30109947ef554afb646945b3260be1ab4 | game/references/drafts/round-5/Rouge lite Game - Round 5 AT9-4 Strip Tests - 840x444.jpg |

## Part B: the twenty largest folders by bytes in files with link count 1 (read-only)

These figures are MEASURED after Part A. Only files directly in each folder are counted. The pruned folders were not read. "Makes again" names a script found by searching the .py and .sh files for the folder's path. I ran none of these scripts, so whether a rerun gives identical bytes is UNKNOWN for every row.

| # | Folder | Bytes (files) | What it holds | Made by | Made again by a kept script from kept inputs? |
|---|---|---|---|---|---|
| 1 | game/references/drafts/round-5 | 245,201,172 (1134) | Round 5 draft pictures in the repo | the repo | No. This is a game/ and Round 5 folder, never to be changed. |
| 2 | r6/gen | 163,309,282 (79) | Raw generator returns, for example FX11-8_c_t1.png and FX13-3_m1_c_t2.png | the painters (generator); r6/STATE.md:241 says "r6/gen is KEPT" | No. These are raws, and a generator call does not repeat itself. They are inputs to r6/preview/tools/cut.py, cut_auto.py and cut_tk.py. |
| 3 | r6/q7/eye | 145,250,203 (13) | Round 6 Mixed Body Check boards, PNG, about 8000 x 1400 | painter_ab, 3:05 AM MT (README); source r6/q7/MIXED-BODY-STRIPS.json (painter_ef) | Builder script UNKNOWN (none found by search). The repo holds JPEG q90 copies of all of them: game/research/round6/run-tools/follow-up/q7/eye, 37.7 MB. Its README (root) says "the PNG originals stay on the run machine". |
| 4 | r5/refs/cut3 | 98,884,807 (327) | Every Round 3 cut-out as a transparent PNG | r5/tools/cut3_all.py (its docstring) | Yes: r5/tools/cut3_all.py, from r3/spec/sheets.json, r3/state/landed.json and the r3 sheets (inputs present, MEASURED). It is a Round 5 folder, so root rules. |
| 5 | r6/deliver/check | 90,408,960 (4) | g3/g4 check tars per helper (horse, knight, look developer) | UNKNOWN (not opened; under r6/deliver) | UNKNOWN |
| 6 | r6/deliver | 90,286,407 (188) | Delivered Round 6 sheets, zips and notes (for example "Round 6 UI55-1 App Icon Exports.zip", the AT sheets) | root's delivery | No. These are deliveries. |
| 7 | r6/deliver-build13/check12 | 79,349,760 (3) | b12 check tars for three helpers | UNKNOWN; read by r6/state/verify_final14.py | UNKNOWN |
| 8 | r6/tk/AT184-1 | 66,587,966 (32) | AT184-1 by-code lays (_c), masks, floors (_tk17_*), the bare snow donor, previews and report.json | r6/tk/at184_lay.py (OUT_DIR at line 31) | Yes: r6/tk/at184_lay.py, from r6/tk/in/AT184-1/ (present, MEASURED). Byte identity UNKNOWN. |
| 9 | r6/sweep/handout | 64,779,092 (12) | Handout tars per helper, with SHARE_*.txt | r6/tools/sweephand6.py (also r6/run-tools/sweephand6.py) | Inputs UNKNOWN; the tars are not opened |
| 10 | r5/base | 55,991,517 (12) | Round 5 ground pictures (world_ground, ground*_t1) | read by r5/tools/playview.py | No (Round 5, never change) |
| 11 | r5/stage | 54,060,057 (10) | Round 5 UI stage takes (UI49/UI50 _t1) | read by r5/tools/playview.py | No (Round 5) |
| 12 | r6/tk/AT185-1 | 42,211,529 (29) | AT185-1 Charge-lane lays, holds and bare moss | r6/tk/at185_lay.py (OUT_DIR at line 29) | Yes: r6/tk/at185_lay.py, from r6/tk/in/AT185-1/ and r5/clean/AT28-* (named at line 51). Byte identity UNKNOWN. |
| 13 | game/references/drafts/round-3 | 40,590,856 (64) | Round 3 drafts in the repo | the repo | No (game/) |
| 14 | game/research/round6/run-tools/follow-up/q7/eye | 37,726,830 (13) | JPEG repo copies of row 3 | root (README) | No (game/) |
| 15 | r6/tk/AT185-1/left | 37,387,710 (12) | The mirrored left-facing set of row 12 | r6/tk/at185_lay.py (LEFT_DIR at line 30) | Yes, the same script and inputs as row 12 |
| 16 | r6/tk/root_look | 33,670,106 (30) | Root's look crops and overlays of AT184-1 W1 (crop2x, danger overlay, side by side) | root, by the folder name (STATED by no file) | UNKNOWN script |
| 17 | r5/refs/marks | 31,239,914 (74) | Mark tiles for the attack strips; R4 FX6 picks by Brandon (README.txt) | Round 5 | No (Round 5; Brandon's picks) |
| 18 | r6/outbox/blind | 31,232,000 (2) | Not opened (blind) | UNKNOWN | UNKNOWN |
| 19 | r6/tmp/tklook | 31,094,903 (59) | Frame looks of AT1-3 (f47 to f114, main and inset jpg) with AT1-3.json | UNKNOWN; DISK-PLAN.md:38 lists it with no link | UNKNOWN script |
| 20 | r6/ground/work | 29,791,152 (9) | Ground work pictures (D1/D2 toned, floor_tilt, floor_flat_t4) | r6/ground/compose.py, board_toned.py, tilt_floor_scaled.py, swap_floor.sh | Partly: those scripts write here. Which file each script makes is UNKNOWN. |

The three I would propose first, deleting nothing until root rules:

1. Row 3, r6/q7/eye (145.3 MB). JPEG copies of every board are in the repo, and I built the PNGs myself. The trade is loss of PNG precision on a sample board that makes no judgement (README).
2. Rows 12 and 15, r6/tk/AT185-1 and /left (79.6 MB together). The kept script r6/tk/at185_lay.py makes them again from kept inputs. A dry rerun into /dev/shm with a hash comparison should come first.
3. Row 8, r6/tk/AT184-1 (66.6 MB). The kept script r6/tk/at184_lay.py makes it again from r6/tk/in/AT184-1, with the same proof by rerun first.

## Job 11 Part A: the held r6/packets plan (hold lifted by root for these 49 paths only)

- df before (MEASURED, read Mon Nov 30 08:22:09 MST 2026): 1,490,677,760 B.
- df after (MEASURED, read Mon Nov 30 08:22:17 MST 2026 when written): 1,560,207,360 B (1,488 MiB).
- Paths replaced: 49 of 49, every check passed (sha256 unchanged, inode = kept). Failed: 0. Bytes freed by plan: 69,431,127 B. No picture opened.
- New totals, Jobs 10 and 11: 472 paths, 170,135,082 B freed by plan.

| Path | Bytes | sha256 | Kept path |
|---|---|---|---|
| r6/packets/t5-order/p10-proof-at96-1-at4-1-t2/reader-packet.tar | 409,600 | 5c649b7407e5811508b4bdce99c5ba41bfe72708590c1148a758477524a33dc2 | r6/outbox/t5/Blind Order Packet P10.tar |
| r6/packets/t5-order/p10-proof-at96-1-at4-1-t2/reader/body IRMS.png | 102,600 | 47ca1b60ba046961b9e4a5cb099a4f9a2aa8b369ff72c75239fb1596aec0e9cb | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P10/reader/body IRMS.png |
| r6/packets/t5-order/p10-proof-at96-1-at4-1-t2/reader/body SYCG.png | 98,065 | ddd63a33b1cbe65e156ca483ed7ef3cf4b6ba59f495c8fd30a428d13282db8ff | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P10/reader/body SYCG.png |
| r6/packets/t5-order/p10-proof-at96-1-at4-1-t2/reader/body UZNR.png | 100,980 | 5227059fcf3a13985bc2f3fd1c8aa912cf41b5e35d3524467e2bf8ce67a57889 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P10/reader/body UZNR.png |
| r6/packets/t5-order/p10-proof-at96-1-at4-1-t2/reader/body VWYD.png | 95,887 | 07f4a380e80bbd567e0c975e5333055a2747f65207012541056e1dbebf2bc211 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P10/reader/body VWYD.png |
| r6/packets/t5-order/p11-at185-1-windup-whole/reader-packet.tar | 768,000 | 3213bff5ee29933988a8bd2fc88ad08c876a92a6994c06baec729add5cb5f418 | r6/outbox/t5/Blind Order Packet P11.tar |
| r6/packets/t5-order/p11-at185-1-windup-whole/reader/body JOHF.png | 177,510 | 84c10f40bbe45fb0d9d34f9c3c8a35ee05aa8c1c0f68443527d5e3be03a4b19a | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P11/reader/body JOHF.png |
| r6/packets/t5-order/p11-at185-1-windup-whole/reader/body OKTZ.png | 198,404 | 9b8875454f487023035f32deccfbd3881e6cf7383d57c4b39084755ac90b1ab4 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P11/reader/body OKTZ.png |
| r6/packets/t5-order/p11-at185-1-windup-whole/reader/body REHG.png | 187,451 | 7d01c9575efeccb2022d49c95d3d61ad427411830a271163e31648765c2a0db8 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P11/reader/body REHG.png |
| r6/packets/t5-order/p11-at185-1-windup-whole/reader/body SUFR.png | 187,822 | bd41a440d17f295f1875e82caa5117a318190c4f93b1d86d719296150ab497b0 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P11/reader/body SUFR.png |
| r6/packets/t5-order/p4-at185-1-windup-w1t2/reader-packet.tar | 747,520 | 596de845ba422b8f525ad20a9fe78968dd27928e3554468a0732bbc6d553f86f | r6/outbox/t5/Blind Order Packet P4.tar |
| r6/packets/t5-order/p5-at183-1-windup/reader-packet.tar | 993,280 | 170359754f5e6cf6539f30396359a64d7896d91ae941e97ebad4daef1e2c9567 | r6/outbox/t5/Blind Order Packet P5.tar |
| r6/packets/t5-order/p5-at183-1-windup/reader/body BSNZ.png | 239,581 | 3013a9d609fd9b7c448edba57cc1648539659d8fadcbc936298b990117199630 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P5/reader/body BSNZ.png |
| r6/packets/t5-order/p5-at183-1-windup/reader/body JLEW.png | 264,232 | 48a5d2473feba6db4c733a828e8904601c8329414c65345443301cdcb423fe7a | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P5/reader/body JLEW.png |
| r6/packets/t5-order/p5-at183-1-windup/reader/body JUBJ.png | 227,694 | d0bbe59c346077d43186e67c775dd6cca13617345c480df52d9a2f7e5a9b2b14 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P5/reader/body JUBJ.png |
| r6/packets/t5-order/p5-at183-1-windup/reader/body MTCQ.png | 248,847 | 362cb19a0fe1a92225c968a42426e5cce5af446e64a22985d53bb06d535a65c1 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P5/reader/body MTCQ.png |
| r6/packets/t5-order/p6-proof-at1-1-m1-m4/reader-packet.tar | 645,120 | 194ce2fe715c3a925c4e841b8e4d7645f6bbb56171ac01319a309aaa0d21a9f8 | r6/outbox/t5/Blind Order Packet P6.tar |
| r6/packets/t5-order/p6-proof-at1-1-m1-m4/reader/body EUHF.png | 163,515 | bca3b79cf76db203e86cd49c2506d16df2d9fc26e151b965e06eea291bd7756c | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body EUHF.png |
| r6/packets/t5-order/p6-proof-at1-1-m1-m4/reader/body HKMG.png | 148,807 | 68f74c5e2aa9a3a899eb1756ded43412ac66188d65f21b4b3d185f7a738e5c67 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body HKMG.png |
| r6/packets/t5-order/p6-proof-at1-1-m1-m4/reader/body NLCP.png | 160,310 | 50b25d25a3dbe4ae8c88c908fcf5d675a34a79fbcba4b2674c2dd6a10440f182 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body NLCP.png |
| r6/packets/t5-order/p6-proof-at1-1-m1-m4/reader/body PBHZ.png | 164,711 | f1f87a69ffe1c65f213357dd1c0df281a4c8db663d13ccb43a1ed96cbe0a7150 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body PBHZ.png |
| r6/packets/t5-order/p7-dummy-at1-1-m1-twice/reader-packet.tar | 665,600 | a9dad69fec190572999fff3807e545117de8ee63d0b966f7d86ea52e3ff833c8 | r6/outbox/t5/Blind Order Packet P7.tar |
| r6/packets/t5-order/p7-dummy-at1-1-m1-twice/reader/body ADNV.png | 163,515 | bca3b79cf76db203e86cd49c2506d16df2d9fc26e151b965e06eea291bd7756c | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body EUHF.png |
| r6/packets/t5-order/p7-dummy-at1-1-m1-twice/reader/body KBXN.png | 163,515 | bca3b79cf76db203e86cd49c2506d16df2d9fc26e151b965e06eea291bd7756c | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body EUHF.png |
| r6/packets/t5-order/p7-dummy-at1-1-m1-twice/reader/body KQED.png | 160,310 | 50b25d25a3dbe4ae8c88c908fcf5d675a34a79fbcba4b2674c2dd6a10440f182 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body NLCP.png |
| r6/packets/t5-order/p7-dummy-at1-1-m1-twice/reader/body SDAD.png | 164,711 | f1f87a69ffe1c65f213357dd1c0df281a4c8db663d13ccb43a1ed96cbe0a7150 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P6/reader/body PBHZ.png |
| r6/packets/t5-order/p8-at184-1-windup/reader-packet.tar | 460,800 | 3f408183fea8b5caba1d839c62068d09a13a255e61442c3ab9e77fdc992349d5 | r6/outbox/t5/Blind Order Packet P8.tar |
| r6/packets/t5-order/p9-proof-at96-1-at4-1/reader-packet.tar | 409,600 | 225d4bb04868b143801f1ccc2e779e3fbebcc4a17f66107a5ac3389bfb42f1eb | r6/outbox/t5/Blind Order Packet P9.tar |
| r6/packets/t5-order/p9-proof-at96-1-at4-1/reader/body TJGD.png | 98,065 | ddd63a33b1cbe65e156ca483ed7ef3cf4b6ba59f495c8fd30a428d13282db8ff | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P10/reader/body SYCG.png |
| r6/packets/t5-order/p9-proof-at96-1-at4-1/reader/body UNTP.png | 95,887 | 07f4a380e80bbd567e0c975e5333055a2747f65207012541056e1dbebf2bc211 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P10/reader/body VWYD.png |
| r6/packets/t5-order/p9-proof-at96-1-at4-1/reader/body YTFT.png | 102,600 | 47ca1b60ba046961b9e4a5cb099a4f9a2aa8b369ff72c75239fb1596aec0e9cb | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Order Packet P10/reader/body IRMS.png |
| r6/packets/t5-order/void/Blind Order Packet P4/reader/body BSAT.png | 200,547 | 6121faae47c4df0eaaa160f0d61e066c42f86f5fdd5034d91efec80693b078d3 | r6/packets/t5-order/p4-at185-1-windup-w1t2/reader/body BSAT.png |
| r6/packets/t5-order/void/Blind Order Packet P4/reader/body LBAS.png | 183,437 | bb94d033f18c87ee8fa33d262d13092a8009e1263cde64987591c0efaf12071f | r6/packets/t5-order/p4-at185-1-windup-w1t2/reader/body LBAS.png |
| r6/packets/t5-order/void/Blind Order Packet P4/reader/body LUVP.png | 171,374 | 5e2928be0d6b96b094c767cf9297ff48bf1023a2fc26719115161abcd48f95b9 | r6/packets/t5-order/p4-at185-1-windup-w1t2/reader/body LUVP.png |
| r6/packets/t5-order/void/Blind Order Packet P4/reader/body OIHK.png | 178,656 | 791003c1b71336a1dc7dd25b663f087524f32f7fb008529aaf64abe9f76cab07 | r6/packets/t5-order/p4-at185-1-windup-w1t2/reader/body OIHK.png |
| r6/packets/t5-ties/L1/reader/picture A.png | 3,137,639 | 1da9f7703fef371292bd53c5550d341eaafededdeba2c6a04a920a11acdb3563 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L8/reader/pair 1 first.png |
| r6/packets/t5-ties/L1/reader/picture B.png | 3,135,479 | 5ebbbfa75deef0c4033ee16e1e05b499326c528466e9b1c4f694f165647d6e27 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L1/reader/picture B.png |
| r6/packets/t5-ties/L2/reader/picture.png | 3,129,155 | 6b019436729e9a408930649f630c299e235d24b1dd3f858722d6b9c0c4835dca | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L2/reader/picture.png |
| r6/packets/t5-ties/L5/reader/picture.png | 3,035,073 | d42aac76acfd19d6821a5bf70f486e3ca42f386518ca42e802ef0f29e3d8d64a | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L5/reader/picture.png |
| r6/packets/t5-ties/L6/reader/picture.png | 2,992,270 | 96f7f43ae6b80567d243fc153ab538f04d95ddcb0e91b5ee33f2ef8bc0b2fdbb | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L6/reader/picture.png |
| r6/packets/t5-ties/L7/reader-packet.tar | 3,061,760 | 339a943240ebdca10877499a502855494fc3e37a045a1f21ea8d22e722e55adb | r6/outbox/t5/Blind Look Packet L7.tar |
| r6/packets/t5-ties/L7/reader/picture.png | 3,048,550 | d28e8f5d0e675305fef57600fcb541bb9381af481c57a930ccf9826d9622f78c | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L7/reader/picture.png |
| r6/packets/t5-ties/L8/reader-packet.tar | 19,179,520 | 25e4331eda38905a134d917df0e8a72cc5b9cdf365ce89d91241ca90e9d2716b | r6/outbox/t5/Blind Look Packet L8.tar |
| r6/packets/t5-ties/L8/reader/pair 1 first.png | 3,137,639 | 1da9f7703fef371292bd53c5550d341eaafededdeba2c6a04a920a11acdb3563 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L8/reader/pair 1 first.png |
| r6/packets/t5-ties/L8/reader/pair 1 second.png | 3,355,951 | 05797b5ac15b8a862e4aaf2bb92568374da19d850e8803b4b9e10f2220a619b0 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L8/reader/pair 2 first.png |
| r6/packets/t5-ties/L8/reader/pair 2 first.png | 3,355,951 | 05797b5ac15b8a862e4aaf2bb92568374da19d850e8803b4b9e10f2220a619b0 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L8/reader/pair 2 first.png |
| r6/packets/t5-ties/L8/reader/pair 2 second.png | 3,107,873 | 3489e82b287038aa01d4b8193f5a78e84da6f71353be7ee190209420a37b4ea5 | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L8/reader/pair 2 second.png |
| r6/packets/t5-ties/L8/reader/pair 3 first.png | 3,171,844 | b25eff95f9edcb39e73781d373229c311b462be14db23aaa691b6548be39a885 | /home/user/.perplexity/attachments/a7ae60f27a3843d681d54dc42a23328b/pair 1 first.png |
| r6/packets/t5-ties/L8/reader/pair 3 second.png | 3,033,870 | 51661abe1cb8532fb40c19172c2ae1ad2810702b55406fe77378e90263b6621c | game/research/round6/run-tools/packets/t5-order/for-planner/Blind Look Packet L8/reader/pair 3 second.png |
