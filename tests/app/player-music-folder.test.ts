import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { createSoundDoor } from '../../src/app/sound-door';
import { cueDrop } from '../../tools/local-play/player-cues.mjs';
import { musicFile } from '../../tools/local-play/player-music.mjs';

// Exercise the launcher's actual request handler without opening a port,
// starting a browser or using a media file.
function launcher(dir: string, keep = false) {
  const script = readFileSync('tools/local-play/play.command', 'utf8');
  const handler = script.slice(script.indexOf('my $update_notice'), script.indexOf('# A browser may open'));
  return execFileSync('perl', ['-e', String.raw`
    use strict; use warnings;
    $FindBin::Bin = shift;
    my $root = "$FindBin::Bin/Game";
    my $launch = 'mock';
    my ($host, $copy, %mime) = ('127.0.0.1:41739', 'mock', html => 'text/html');
    ${handler}
    sub get { response("GET $_[0] HTTP/1.1\r\nHost: $host\r\n$_[1]\r\n\r\n") }
    my $header = 'X-Dusk-Music: 1';
    die if get('/music/', $header) || get('/music/S027', '');
    die unless !!get('/music/S001', $header) == !!shift;
    my $index = get('/', '');
    if (my $track = get('/music/S027', $header)) {
      die unless $track->{file} && $track->{pending} =~ /Cache-Control: no-store/;
      die if $track->{pending} =~ /Access-Control-Allow-Origin/;
    } else { die if $index->{pending} =~ /dusk-music/ }
    print $index->{pending};
  `, dir, keep ? '1' : '0'], { encoding: 'utf8' });
}

it('routes exact handover names like the picker, favoring explicit IDs and never listing filenames', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dusk-music-'));
  const folder = join(dir, 'Dusk Music');
  const plan = (place: string) => 'Dusk Knight - Music - ' + place + '.M4A';
  try {
    mkdirSync(join(dir, 'Game'));
    writeFileSync(join(dir, 'Game/index.html'), '<html><head></head></html>');
    mkdirSync(folder);
    const places = ['Menu', 'Land 1 Borderland Keep', 'Blackwood Weald', 'Blighted Mire',
      'Scorched Wastes', 'Frostpeak Pass', 'Ashen Citadel', 'Gloaming Glade', 'Highdawn Terrace',
      'Boss', 'Lord', 'Dawn Archon', 'Win', 'Loss', 'World Map', 'Store', 'Ending', 'Credits'];
    for (const place of places) writeFileSync(join(folder, plan(place)), '');
    const ids = places.map(place => musicFile(new File([], plan(place))).name.slice(0, 4)).sort();
    const page = launcher(dir, true);
    expect(page).toContain('content="' + ids.map(id => id + '.m4a').join(' ') + '"');
    expect(page).not.toContain('Dusk Knight - Music');
    writeFileSync(join(folder, 's001.WAV'), '');
    expect(launcher(dir, true)).toContain('content="S001.wav S002.m4a');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it('rejoins the Mac folder on reload, reading only the requested track after a gesture', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dusk-music-'));
  const folder = join(dir, 'Dusk Music');
  const fetch = vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) }));
  vi.stubGlobal('fetch', fetch);
  try {
    mkdirSync(join(dir, 'Game'));
    writeFileSync(join(dir, 'Game/index.html'), '<html><head></head></html>');
    expect(launcher(dir)).not.toContain('dusk-music');
    mkdirSync(folder);
    for (const name of ['s027.MP3', 'S002.wav', 'S009.wav', 'private.mp3']) writeFileSync(join(folder, name), '');
    symlinkSync(join(folder, 'S002.wav'), join(folder, 'S001.wav'));
    symlinkSync(join(folder, 'S002.wav'), join(folder, 'Dusk Knight - Music - Borderland Keep.mp3'));
    for (const name of ['Dusk Knight - Music - Land 1 Ashen Citadel.mp3', 'Dusk Knight - Music - Boss draft.wav',
      'Dusk Knight - Music - Win.wav.txt', 'Land 1 Borderland Keep.mp3']) writeFileSync(join(folder, name), '');
    mkdirSync(join(folder, 'Dusk Knight - Music - Credits.mp3'));
    for (let page = 1; page <= 2; page++) {
      const content = launcher(dir).match(/name="dusk-music" content="([^"]+)"/)?.[1];
      expect(content).toBe('S002.wav S027.mp3');
      const canvas = Object.assign(new EventTarget(), { ownerDocument: {
        location: { host: '127.0.0.1:41739' }, querySelector: () => ({ content }),
      } });
      const start = vi.fn();
      const context = {
        decodeAudioData: async () => ({}), state: 'running', destination: {}, resume: async () => {},
        createGain: () => ({ gain: { value: 0 }, connect() {} }),
        createBufferSource: () => ({ buffer: null, loop: false, connect() {}, start, stop() {} }),
      };
      const door = createSoundDoor({ suppliedCues: {}, setting: () => 100, makeContext: () => context });
      const stop = cueDrop(canvas, door.localCues!.addFiles);
      door.hear({ fire: ['S027'], end: [], cut: [], low: [] });
      expect(fetch).toHaveBeenCalledTimes(page - 1);
      door.tap();
      await vi.waitFor(() => expect(start).toHaveBeenCalledOnce());
      expect(fetch).toHaveBeenCalledTimes(page);
      expect(fetch).toHaveBeenLastCalledWith('/music/S027', {
        mode: 'same-origin', credentials: 'omit', cache: 'no-store', redirect: 'error', headers: { 'X-Dusk-Music': '1' },
      });
      stop();
    }
  } finally {
    vi.unstubAllGlobals();
    rmSync(dir, { recursive: true, force: true });
  }
});
