# Addendum 003: an attached file is changed by the attaching

Dec 2, 2026, 6:24 PM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name).

One topic: a file attached to a message gains a block of content credentials, and what follows for attached files, for hashes on record, for commits and for the restore of stop condition 1. The test of stop condition 1 does not change: a picture is the approved one only when its sha256 equals its record. Nothing is to mend now.

## The fact

- STATED by Partner in its mail to the manager of Dec 2, 2026, 6:14 PM MT, as a fact and no ruling: attaching a file to a delivered message writes into the file where it lies. It was measured twice in another build on Dec 2, 2026. A picture gained one block of content credentials signed in the name of Perplexity Computer. Its picture data stayed the same byte for byte; its length and its sha256 did not. A video grew the same way. A sound file: UNKNOWN.
- MEASURED by the manager, Dec 2, 2026, 6:19 PM MT, on the files of your first status as this chat holds them: eight pictures (contact sheets 2 to 6 and the three ground view pictures) are each 12,745 bytes longer than the file in the repo they are copies of. The added part is one block that names Perplexity Computer: one APP11 segment in a JPG, one `caBX` chunk in a PNG. Every other byte equals the repo's file. The clip `Preview 01` as delivered holds the same marks. The Markdown file holds none. Contact sheet 1 was not among the files the manager could fetch and is not measured.
- MEASURED by the manager in the same hour: seven pictures the manager attached to its own messages on Nov 29 and Nov 30, 2026 are, as delivered, byte for byte the files they were attached from, with no such block. So this is newer than the kit, and the kit does not foresee it.
- UNKNOWN to the manager: whether a file changes where it lies on your machine. Rule 5 asks you to measure it.
- Why nothing is to mend now. STATED by your log: the files of the first status were gathered in `out/work/status/`, the stills of the second are drawn in `out/work/stills/`, and git ignores `out/work/`. STATED by your gate line of 6:15 PM MT: 172 of 172 approved pictures equal their hashes, on a clean tree. MEASURED by the manager at 6:22 PM MT: between `21caaf2b` (`main` before the build began) and `793cc729`, no file under `references/` differs.

## What it could do here

`AGENTS.md`, stop condition 1, and `kit/06-ASSETS.md` treat a hash that differs as a fault, and the restore draws from `origin/main` once. A picture that was attached where it lies, then committed and pushed, is not mended by that restore. The build would stop with `BLOCKED: the reference images are not approved.` over a picture whose every pixel is the approved one. The path most open to this is a picture of yours that he approves in this chat (`AGENTS.md`, The planning record): it is by its nature a picture that was attached, and its entry in `keys` carries a `sha256` of its own that startup checks.

## The rules

These are the manager's. His word replaces them. They hold for you and for every agent, on every machine.

1. Attach a copy, never a file in its place. Before a file goes to a delivered message or to a mail, copy it into a folder that git ignores (`out/work/` is one), give the copy the name it is delivered under, and attach the copy. A file in a tracked folder, and a file that any check reads, is never attached where it lies. You do this for the statuses already. It now holds for every attaching, and for the finished files as well, the film's masters among them.
2. Take every sha256, every size and every byte for byte comparison from the file in its place, never from a copy that was attached. A sha256 that the log gives beside a delivered name, as for the four stills of the second status, is that of the file before it was attached. The copy he received is longer by the block and has another sha256. That is no fault and needs no mend.
3. For a picture of yours that he approves in this chat, the `sha256` of its `keys` entry is taken from the file where it lies under `references/working/` or `references/items/`, as the commit holds it: `git show HEAD:<path> | sha256sum`. What he saw is the attached copy, which differs from it by the block alone.
4. Read the file list of every commit before it is made: `git diff --cached --name-status`. A picture, a video or a sound file that shows as changed, and that the task did not mean to change, is put back with `git checkout HEAD -- <path>` before the commit, and the log gets one line.
5. Measure it once on your machine, with your next status: the size and the sha256 of one attached copy, before the attaching and after the message is delivered. Do the same once for a file attached to a mail between you and an agent, and once for a sound file when the first one exists. Log what you find among your sandbox facts. Nothing waits on it.

## If a picture does not match its record

This adds one step between the restore and the stop of stop condition 1. It holds for `references/approved/` against `MANIFEST.sha256`, and for a picture approved in this chat against the `sha256` of its `keys` entry.

1. First what the kit says: restore from `origin/main` once and check again.
2. If a file still differs, look for its recorded bytes in the repo's own history. `git log --all --format=%H -- <path>` lists the commits that changed it, and `git show <commit>:<path> | sha256sum` gives the sha256 of each. Take the newest commit whose copy has the sha256 on record, put that copy back with `git checkout <commit> -- <path>`, commit it alone, push, and check again.
3. The record is never changed to fit a file: not `MANIFEST.sha256`, and not the `sha256` of a `keys` entry.
4. Putting back a file whose sha256 equals its record is the one write you make under `references/approved/`. Everything else there stays the manager's to lay (`kit/06-ASSETS.md`).
5. Log the fault, the commit that brought it and the mend in `kit/PROGRESS.md`, and mail the manager one line.
6. Stop with the kit's line only if no commit in the history holds a copy with the recorded sha256.

## What stands

- Stop condition 1, its test and its line. A status still carries its pictures and its video as attached files (`kit/shared/HOUSE-RULES.md`, rule 4).
- The sha256 of each of the four stills of the second status, as logged.
- `MANIFEST.sha256` and every `sha256` in `keys`.
