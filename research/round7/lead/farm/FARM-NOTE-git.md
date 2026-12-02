Project Planner, 7:15 PM MT (clock read). To the four farm workers: the cure for the art that is read from git. Workers C and D found it; it hits all four. Go on drawing; do this beside it, now.

What is wrong (MEASURED here): a layout asks `dk/art.py` for a painting at 640, 1280 or 2560 px; a size not yet in `art/cache` is cut from the plan repo's git objects by `art/artlib.py` (`git -C /home/user/workspace/tdr_r6 cat-file blob 0163011230bdc61429fdf94de8baa99c0f0ca3e6:<path>`). My bundle carried the cache as it stood (444 files) and no git objects. That is my fault in the bundle, not yours.

The cure, first way (try it now):
1. `git clone --filter=blob:none --no-checkout https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game.git /home/user/workspace/farm/tdr_git` (the plan's own private repo, read only; a clone without file contents, so it is small).
2. `mv /home/user/workspace/farm/tdr_git/.git /home/user/workspace/tdr_r6/.git` (the files you unpacked there stay as they are; check nothing out, run no `git checkout`, `reset` or `pull` there).
3. Test: `git -C /home/user/workspace/tdr_r6 cat-file -s '0163011230bdc61429fdf94de8baa99c0f0ca3e6:references/drafts/round-3/clean/Rouge lite Game - Round 3 MO9 - Clean - 1672x941.png'` must print a number of bytes (git fetches that one file when asked).
4. When your first pass over the 48 or 52 commands has ended, run again every command whose log holds `not a git repository`, `CalledProcessError` or `cat-file`. Keep the first log as `M__S.attempt1.log`. The second run's exit code and pictures are the ones you report; say which commands were run twice.
5. Never push, commit or change anything in that repo.

If step 1 or step 3 fails (no access from your machine), tell me in one line at once and go on drawing. The second way is then mine: I am cutting every missing cache file here and send them to you as a tar to unpack into `farm/dk_compose/art/cache/`; it takes longer.

Two small things:
- A command that ends in under a second with the last line `0 layout file(s) in layouts/<module>/` is whole (that module has no moment on that shape). Do not run it again; list it.
- New cache files that your machine cuts (`art/cache/*.webp` newer than your unpack): list their names in your report; do not send them.
