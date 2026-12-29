// CO13-3: visor and vambrace in gold, teal pauldrons and greave, emerald
// tassets and knee. Leave the cuirass, glove and sabaton in sapphire.
function jewel(x: number, y: number): number {
  if (y < 49 && x >= 50) return x + y > 91 ? 0xffb40b : 0x007483;
  if (y < 56 && x < 50) return 0x00ac99;
  if (y < 68 && x < 51) return x < 37 ? 0x008f97 : 0xffb40b;
  if (y >= 73 && y < 100) return y > 88 && x > 49 ? 0x00964d : 0x00b67b;
  if (y >= 100 && y < 116) return 0x00a9a0;
  return 0;
}

export function prism({ data, width, height }: ImageData): void {
  // The taller bow cut centres the same 126-row rider.
  const top = (height - 126) / 2;
  for (let y = 24; y < 116; y++) {
    for (let x = 28; x < 68; x++) {
      const i = ((top + y) * width + x) * 4;
      if (!data[i + 3]) continue;
      const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!;
      // finishMetal mixes #244ad1 with black or white. Recover the sapphire
      // share from its channel spread, excluding enamel and equipped armour.
      const share = (b - r) / 173;
      if (share <= 0 || Math.abs(g - r - 38 * share) > 1) continue;
      const colour = jewel(x, y);
      if (!colour) continue;
      const shine = r - 36 * share;
      data[i] = (colour >> 16) * share + shine;
      data[i + 1] = ((colour >> 8) & 255) * share + shine;
      data[i + 2] = (colour & 255) * share + shine;
    }
  }
}
