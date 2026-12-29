// The loadout painter already isolates the helm and both pauldrons.
// [visor centre, highest painted row] in its right-facing 240 x 380 cut.
const fittings: Record<string, readonly [number, number]> = {
  armour_ashen_citadel: [155, 39],
  armour_blackwood_weald: [153, 65],
  armour_blighted_mire: [148, 57],
  armour_borderland_keep: [178, 66],
  armour_crown_of_swords: [154, 68],
  armour_crowned_marshal: [147, 21],
  armour_dragonslayer: [160, 74],
  armour_fae_court: [151, 119],
  armour_frostpeak_pass: [164, 50],
  armour_gravewarden: [149, 78],
  armour_lion_knight: [158, 78],
  armour_old_legion: [149, 90],
  armour_raven_knight: [154, 123],
  armour_scorched_wastes: [157, 64],
  armour_sunward_paladin: [146, 101],
  armour_tourney_champion: [159, 98],
  armour_winged_helm: [164, 21],
  armour_winged_lancer: [156, 125],
};

export function mountedKnight(name: string): boolean {
  return name === 'rider/knight' || name.startsWith('rider/knight-');
}

export function loadPlate(id: string) {
  const fit = fittings[id];
  if (!fit || typeof Image === 'undefined') return;
  const image = new Image();
  image.src = 'assets/outfit/loadout/'+id+'-helm.webp';
  return { image, fit, hood: id === 'armour_gravewarden' };
}

export function seatPlate(ctx: CanvasRenderingContext2D, name: string, plate: NonNullable<ReturnType<typeof loadPlate>>): void {
  const [visor, top] = plate.fit;
  ctx.save();
  // The Gravewarden's lantern replaces the plume. The grounded plume
  // touches the cape, so follow their seam instead of clearing a box.
  if (plate.hood && name.includes('fall-')) {
    const grounded = name.endsWith('-2');
    const edge = name.startsWith('rider/edge-');
    if (edge) ctx.translate(1, 1);
    if (grounded) {
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.lineTo(34, -2);
      ctx.lineTo(34, 20);
      ctx.lineTo(25, 34);
      ctx.lineTo(-2, 41);
      ctx.closePath();
      ctx.clip();
      ctx.clearRect(-2, -2, 38, 45);
    } else ctx.clearRect(-2, 39, 51, 42);
    ctx.restore();
    if (edge) return;
    ctx.save();
    ctx.translate(grounded ? 45 : 53, grounded ? 11 : 80);
    ctx.rotate(grounded ? -1.07 : -.63);
    ctx.drawImage(plate.image, 66, 72, 120, 122, -29, -29, 43, 43);
    ctx.restore();
    return;
  }
  // The two fall paintings already carry the trailing plume, cape and raised
  // arms. Fit only the helm and gorget around the neck in each cut.
  if (name === 'rider/fall-1' || name === 'rider/fall-2') {
    const grounded = name === 'rider/fall-2';
    ctx.translate(grounded ? 45 : 53, grounded ? 11 : 80);
    ctx.rotate(grounded ? -1.07 : -.63);
    ctx.drawImage(plate.image, visor - 54, 118, 96, 76, -18, -13, 34, 27);
    ctx.restore();
    return;
  }
  // The bow has sixteen extra rows above the same 173 x 126 seat.
  if (name.endsWith('knight-longbow')) ctx.translate(0, 16);
  // Separate outline and rise-light cuts still trace the old plume.
  // Allow the two-pixel edge bleed, stopping short of the weapon.
  if (!mountedKnight(name)) {
    ctx.clearRect(0, -2, 66, 26);
    ctx.clearRect(0, 24, 70, 14);
    ctx.clearRect(43, 38, 28, 8);
    ctx.restore();
    return;
  }
  // Retire the stock plume and visor, but never the forearm, grip or shaft.
  ctx.clearRect(0, 0, 62, 22);
  ctx.clearRect(24, 22, 43, 14);
  ctx.clearRect(0, 22, 24, 11);
  ctx.clearRect(45, 36, 23, 7);
  // Land the gorget at the collar. Compress tall standards, not the face.
  ctx.translate(57, 54);
  ctx.scale(.41, 1);
  ctx.translate(-visor, 0);
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(240, -54);
  ctx.lineTo(240, 0);
  // Stop at the pauldron: the live rider already has a moving cape.
  ctx.lineTo(visor-46, 0);
  ctx.lineTo(visor-59, -10);
  ctx.lineTo(visor-52, -17);
  ctx.lineTo(visor-70, -23);
  ctx.lineTo(visor-60, -29);
  ctx.lineTo(0, -29);
  ctx.clip();
  const crest = Math.min(24, (120-top)*.41);
  if (crest > 0) ctx.drawImage(plate.image, 0, top, 240, 120-top, 0, -29-crest, 240, crest);
  ctx.drawImage(plate.image, 0, 120, 240, 76, 0, -29, 240, 29);
  ctx.restore();
}
