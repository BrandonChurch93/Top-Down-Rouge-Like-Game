# Play Dusk Knight on Mac

1. Extract the ZIP. Keep the Game folder and Play Dusk Knight.command together.
2. Double-click Play Dusk Knight.command. Leave its Terminal window open while you play.
3. Choose Ride to begin. To keep your place, pause and choose Leave, then Save and Leave.

If you close the game tab, double-click the same launcher again. Keep the original Terminal window open. If Terminal shows the game address but the browser doesn’t open, visit [Dusk Knight](http://127.0.0.1:41739/). Don’t open Game/index.html directly.

Use the same browser and profile each time. Saves live in that browser, not in the game folder.

When finished, return to Terminal and press Control-C. To play again, double-click the launcher.

## Back up campaign progress

1. If the browser can’t save, choose Export code on the warning, then Download before closing the tab. If copying fails under Settings → Save → Export Save Code, choose Download there instead.
2. Check Downloads for `Dusk-Knight-campaign-YYYY-MM-DD-HHMMSS.txt`. The date and time are local to your device. Keep the file private. It saves campaign progress only, not an unfinished ride.
3. To restore, choose the gear on the title screen → Save → Import Save Code. Click the paste box, choose Open File, select the backup, then choose Continue.
4. Check the preview. Choose Import only if you want to replace the current browser save with this backup.

## Optional local sound

1. Make a copy of a track and rename the copy to a cue ID below, keeping its real extension. For example, use `S001.mp3` for the first land or `S027.wav` for the menus. The player accepts MP3, WAV, M4A, OGG and FLAC if your browser can decode them.
2. In the Mac launcher's local game tab, drag the files from Finder onto the Title screen. Click or press a game control to enable sound. Choose Ride to hear the first land track. A file plays only when its cue comes up.
3. Adjust Music and Master in Settings. To silence the music without leaving the ride, turn Music down to zero. To clear or replace working files, save and leave the ride before reloading the tab. If a file fails to decode, drop a working copy with the same cue name without reloading.

Dragged files stay in this tab only. Nothing is uploaded or added to your save. Without supplied files the game stays silent.

### Keep music between launches

Before starting the Mac launcher, create a folder named `Dusk Music` next to `Game`, not inside it. Put one copy per music ID directly inside, for example `Dusk Music/S027.wav` and `Dusk Music/S001.mp3`. Use regular files, not links or subfolders. The launcher checks this folder at startup. Click or press a game control as usual; you don't need to drop the files again after a reload.

Folder music takes priority over drops with the same ID. To change or remove it, first **Save and Leave** any active ride, close the tab and stop the launcher with Control-C. Replace the files or move the folder away, then start the launcher again. When upgrading, move the folder beside the new `Game` folder yourself.

| Music cue | When it plays |
| --- | --- |
| `S001` through `S008` | Lands 1 through 8, in order |
| `S018` | Regular boss fights |
| `S020` | Lord fights, including the Dawn Archon if no `S021` is supplied |
| `S021` | Dawn Archon only |
| `S024` / `S026` | Victory / Defeat |
| `S027` / `S028` / `S029` | Title and menus / World Map / Store |
| `S032` / `S033` | Campaign ending (plays once) / Credits |

Short, one-time cues also use Music volume: `S019` boss beaten, `S022` lord beaten, `S023` victory, `S025` defeat, `S030` mount won and `S031` new land opened.

## If the game won’t open

- If Terminal can’t load Game/index.html or a script in Game/assets, extract the entire ZIP into a new folder. Don’t merge it with an older copy. Run Play Dusk Knight.command next to the newly extracted Game folder.
- If saving is blocked during an update, keep the old tab open. Choose Cancel if asked to discard progress, then Dismiss to return to the game. Finish your ride if possible. Choose Export progress on the update notice or Export code on the save warning. Verify you have the .txt file or full code before closing or reloading. Neither keeps an unfinished ride.
- If another copy is running, return to the old tab. If saving works, pause any active ride and choose Leave, then Save and Leave. Once your progress is safe, close that tab, press Control-C in the old launcher’s Terminal window, then double-click the new launcher.
- If you already switched launchers, Try Again may still ask for the old files. Once you’ve saved or backed up, close any duplicate game tab, keep the new launcher running, then press Command-R in the old tab. Choose Resume for a saved ride or restore your campaign backup as described above. Don’t clear browser data.
- If the address is busy, leave unrelated programs alone. Wait for the address to become available rather than changing the port, which would hide your saves.
