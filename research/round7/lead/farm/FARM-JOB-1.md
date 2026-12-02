# Render farm, job 1 (Project Planner, Tue Dec 1, 2026, 7:08 PM MT)

You are a render farm worker for the Dusk Knight game plan. You run a ready-made picture tool on a list of modules and send the pictures back to `/root`. You do not judge, mend or change anything in the tool. You report to `/root` only, by message.

Your messages: plain words, the ugly parts first, facts you ran labelled MEASURED, no emojis. Times in Mountain Time, read from the clock in the same command that makes the claim: `TZ=America/Boise date '+%-I:%M %p'`.

## Setup

1. Attached: `dk_tree.tar.part_00` (47,185,920 bytes, md5 62b0b805398d06ba4f0b03597c804b38), `dk_tree.tar.part_01` (47,185,920 bytes, md5 e97b04492b6ce4f92b43b3a290573361), `dk_tree.tar.part_02` (20,981,760 bytes, md5 4b0ae9ebdadca756de568d8d3cbf8f87), `dk_repo_bits.tar` (31,160,320 bytes, md5 0a5124f3e979b548af28815f127cf308).
2. `mkdir -p /home/user/workspace/farm /home/user/workspace/tdr_r6`. Join the three parts in order (`cat part_00 part_01 part_02 > /home/user/workspace/farm/dk_tree.tar`); its md5 must be 5ef3f5cb7a733ee9009f5b3f3a0018ff (115,353,600 bytes). Unpack it in `/home/user/workspace/farm` (it gives `/home/user/workspace/farm/dk_compose`; if a folder of that name is there from an earlier trial, delete it first). Unpack `dk_repo_bits.tar` in `/home/user/workspace/tdr_r6` (the tool reads `/home/user/workspace/tdr_r6/game-plan/*.md` and the kit pictures there by absolute path).
3. Tools the job needs: python3 with playwright, playwright's Chromium, pillow, numpy. Expected: playwright 1.65.2, the browser folder `chromium-1255` under `~/.cache/ms-playwright`, pillow 13.0.0. Report what you have (python, playwright, Chromium build, pillow, numpy, CPU model, cores, free RAM, free disk). If a version differs, tell me and wait. If only the browser is missing, `python3 -m playwright install chromium` is allowed; tell me the build it gave.

## The job: Text size 150%, every moment, four shapes

Your modules are listed at the end. For each module M and each shape S of `upright_phone`, `sideways_phone`, `ipad`, `computer`, run in `/home/user/workspace/farm/dk_compose`:

    python3 make.py M --shape S --text-scale 1.5 --no-board

- Four such commands at a time (the machine has 4 cores), never more.
- Each command's whole output (stdout and stderr) goes to `/home/user/workspace/farm/logs/r1/M__S.log`. Record its exit code and its seconds.
- A command draws all of the module's moments on that shape. Pictures land in `out/M/<moment>_<shape>_t150.webp`, each with `_t150_measures.json` and `_t150_measures.md` beside it.
- Exit codes: 0 pass; 1 a MISS line; 2 a layout could not be built or read. All three are results to report, not faults of yours. Do not edit any file. Retry a command once at most, and only if it died without the tool's own last line.
- A command that runs past 20 minutes: kill it, note it, go on.
- Start drawing as soon as setup is right. Do not wait for an answer from me between setup and drawing.

## Send back

1. From `/home/user/workspace/farm/dk_compose/out`, pack every file under your modules' folders whose name ends `_t150.webp`, `_t150_measures.json` or `_t150_measures.md` into tar files `r1_<LETTER>_01.tar`, `r1_<LETTER>_02.tar`, and so on, each at most 45,000,000 bytes, member names like `settings/toggle_off_upright_phone_t150.webp` (plain tar, no compression). One more tar, `r1_<LETTER>_logs.tar`: the logs and a file `summary.tsv` (module, shape, exit code, seconds, pictures drawn, the log's last line).
2. Send them to `/root` as attachments, at most 10 files a message. In the first message: every file's name, bytes and md5; a table by module (pictures drawn on each shape, exit codes); every log line that starts with `MISS`, `ERROR` or `OWED`, word for word (over 30 such lines: the first 30 and the count); the wall time of the whole job and pictures per minute.
3. Keep everything in place and wait. A second job follows later (a new bundle; all three Text sizes).

## Your letter and modules
