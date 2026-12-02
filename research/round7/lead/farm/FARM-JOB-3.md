# Render farm, job 3 (Project Planner, Wed Dec 2, 2026, 1:10 AM MT)

Same rules as jobs 1 and 2: you run the picture tool, you judge, mend and change nothing in it, and you report to `/root` only, by message. Plain words, the ugly parts first, facts you ran labelled MEASURED, no emojis. Times in Mountain Time, read from the clock in the same command that makes the claim: `TZ=America/Boise date '+%-I:%M %p'`.

## Setup

1. Attached: `dk_tree.tar.part_00` (47,185,920 bytes, md5 95fd33f4eb85214b69a0b61359f3d854), `dk_tree.tar.part_01` (7,659,520 bytes, md5 d54a2e33beeaaece89318dabb03fe802), `dk_repo_bits.tar` (30,955,520 bytes, md5 9f442f0a43c01f65291f9f3fa2fbebd9).
2. Move your round 2 tree out of the way: `mv /home/user/workspace/farm/dk_compose /home/user/workspace/farm/dk_compose_r2`. If your free disk is then under 3,000 MB: delete `/home/user/workspace/farm/dk_compose_r1` whole and `/home/user/workspace/farm/dk_compose_r2/out`, and say so.
3. Join the parts in order (`cat dk_tree.tar.part_00 dk_tree.tar.part_01 > /home/user/workspace/farm/dk_tree.tar`); its md5 must be e463f431d968cb79a9db901163470b15 (54,845,440 bytes). Unpack it in `/home/user/workspace/farm`. It gives a new `/home/user/workspace/farm/dk_compose` with no `out` folder and no `art/cache` folder.
4. Move the cache into the new tree: `mv /home/user/workspace/farm/dk_compose_r2/art/cache /home/user/workspace/farm/dk_compose/art/cache` (807 files or more).
5. Unpack `dk_repo_bits.tar` in `/home/user/workspace/tdr_r6`, over what is there (leave `.git` as it is). Then `md5sum -c --quiet /home/user/workspace/tdr_r6/kit_md5.tsv` must print nothing and end with exit code 0 (206 files). If it does not, send me the lines it printed and wait.
6. Tools as before; no new package. If anything in setup is not as written, tell me in one line and wait; else start at once and do not wait for an answer.

## The job: three Text sizes, every moment, four shapes

The sizes, in this order: 100% (`--text-scale 1`, tag `t100`), then 125% (`--text-scale 1.25`, tag `t125`), then 150% (`--text-scale 1.5`, tag `t150`). For each size, for each of your modules M and each shape S of `upright_phone`, `sideways_phone`, `ipad`, `computer`, run in `/home/user/workspace/farm/dk_compose`:

    python3 make.py M --shape S --text-scale <scale> --no-board

- One size is finished whole before the next begins. Two sizes of one module and shape must never run at the same time: they write the same layout files. Within a size, four commands at a time, never more.
- Each command's whole output (stdout and stderr) goes to `/home/user/workspace/farm/logs/r3/<tag>/M__S.log`. Record its exit code and its seconds.
- Right after each command ends, copy the layout files it wrote to `/home/user/workspace/farm/layouts_keep_r3/<tag>/M/` (a new folder, not job 2's): the files `layouts/M/*_S.json` whose file time is not older than that command's start. (The next size writes over them, and I need each size's.)
- Pictures land in `out/M/`: at 100% `<moment>_<shape>.webp`, at 125% `<moment>_<shape>_t125.webp`, at 150% `<moment>_<shape>_t150.webp`, each with its `_measures.json` and `_measures.md` beside it.
- New in this job: a moment that states its own Text size is built only in that size's run. So a module's count can differ from size to size; the table below gives what I expect. Tell me every module and size where your count differs from it.
- Exit codes: 0 pass; 1 a MISS line; 2 a layout could not be built or read. All three are results to report, not faults of yours. A command that ends in under a second with the last line `0 layout file(s) in layouts/<module>/` is whole (no moment on that shape at that size): do not run it again, list it. Retry a command once at most, and only if it died without the tool's own last line. A command past 20 minutes: kill it, note it, go on.
- If a log holds `not a git repository`, `CalledProcessError` or `cat-file`, the cache lacked a painting; your `.git` of job 1 cuts it. Run that command again once and name it in your report.
- Edit no file of the tool.

## Send back, one size at a time

As soon as a size is finished, send it and go on drawing the next size while you send. Do not hold a finished size back.

1. From `/home/user/workspace/farm/dk_compose/out`, pack that size's files under your modules' folders (the pictures and both measures files; for 100% that is every file whose name holds neither `_t125` nor `_t150`) into `r3_A_<tag>_01.tar`, `r3_A_<tag>_02.tar` and so on, each at most 45,000,000 bytes, member names like `settings/toggle_off_upright_phone_t125.webp`. Plain tar, no compression.
2. Pack `/home/user/workspace/farm/layouts_keep_r3/<tag>/` into `r3_A_<tag>_layouts.tar`, member names like `<tag>/settings/toggle_off_upright_phone.json`.
3. Send them to `/root` as attachments, at most 10 files a message. With them: every file's name, bytes and md5; pictures drawn by module; every exit code that is not 0; every log line that starts with `MISS`, `ERROR` or `OWED`, word for word (over 30 such lines: the first 30 and the count); the size's wall time and pictures per minute.
4. After 150%: one more tar, `r3_A_logs.tar`, with all logs of the job and a file `summary.tsv` (tag, module, shape, exit code, seconds, pictures drawn, the log's last line), and the whole job's wall time.
5. Keep everything in place and wait. A fourth job follows.

## Your letter and modules

Letter A. 11 modules; expected layouts 100%: 318, 125%: 322, 150%: 322, in all 962:

boss_warning controller_lost defeat evolve_fuse_choice fusion outfitter pack_page packs post_revive refund_confirm settings

| module | 100% | 125% | 150% |
|---|---|---|---|
| boss_warning | 24 | 24 | 24 |
| controller_lost | 8 | 8 | 8 |
| defeat | 23 | 23 | 23 |
| evolve_fuse_choice | 20 | 20 | 20 |
| fusion | 16 | 16 | 16 |
| outfitter | 33 | 33 | 33 |
| pack_page | 56 | 56 | 56 |
| packs | 28 | 28 | 28 |
| post_revive | 4 | 4 | 4 |
| refund_confirm | 8 | 8 | 8 |
| settings | 98 | 102 | 102 |
