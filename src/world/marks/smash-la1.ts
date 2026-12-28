import type { WorldSink } from '../../contracts/world';

// B2, club contact only. The steel sheet's broken facets take the warm
// limestone of Keep paving; two opposing grit fans break up the dust.
export function smashLA1(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const throwOut = t * (2 - t);
  const fade = 1 - t * t;
  const dust = r * (.53 + .62 * throwOut);
  // Centre every cut explicitly: the grit sheet's stock pivot sits near
  // one corner. Even the corners of the expanded cuts stay inside .78r.
  sink.picture('fx-steel/dust-1', x, y, dust, dust * .63, -.18, 0xc2af96, .76 * fade, .5, .5);
  sink.picture('fx-steel/dust-2', x, y, dust * .85, dust * .56, .31, 0xffebc6, .67 * fade, .5, .5);
  const fan = r * (.25 + .45 * throwOut);
  for (const side of [-1, 1]) {
    sink.picture('fx-steel/grit', x + side * fan * .32, y - fan * .15,
      side * fan, fan * .79, side * .27, 0xead7b7, .92 * fade, .5, .5);
  }
  const chips = r * (.35 + .76 * throwOut);
  const lift = r * .22 * t * (1 - t);
  sink.picture('fx-steel/shards', x, y - lift, chips, chips * .78, -.24 + .34 * t,
    0xe9c393, fade, .5, .5);
}
