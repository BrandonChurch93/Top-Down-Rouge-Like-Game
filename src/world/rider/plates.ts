import { textureImage } from '../../core/texture-image';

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

interface Plate {
  image: HTMLImageElement;
  fit: readonly [number, number];
  hood: boolean;
  marshal: boolean;
  paladin: boolean;
  ready: Promise<void> | null;
}

// The ride and the painter must share the same Image. Even a browser cache
// hit on a second Image can leave the stock plume in the first picture.
const plates = new Map<string, Plate>();

export function loadPlate(id?: string): Plate | undefined {
  if (!id || typeof Image === 'undefined') return;
  const cached = plates.get(id);
  if (cached) return cached;
  if (!Object.hasOwn(fittings, id)) return;
  const image = textureImage('assets/outfit/loadout/' + id + '-helm.webp');
  const plate: Plate = { image, fit: fittings[id]!, hood: id === 'armour_gravewarden',
    marshal: id === 'armour_crowned_marshal', paladin: id === 'armour_sunward_paladin', ready: null };
  plates.set(id, plate);
  if (!image.complete) {
    plate.ready = new Promise<void>(resolve => {
      const release = () => {
        clearTimeout(limit);
        image.onload = image.onerror = null;
        plate.ready = null;
        resolve();
      };
      // A missing cosmetic must not stop play. A slow one can still arrive
      // during the ride; the painter notices when its pixels become usable.
      const limit = setTimeout(release, 1200);
      image.onload = image.onerror = release;
    });
  }
  return plate;
}

export function preparePlate(id?: string): Promise<void> | null {
  if (!id) return null;
  const prior = plates.get(id);
  // Retry a failed or stalled file once on a new ride, never per draw.
  if (prior && !prior.ready && !(prior.image.complete && prior.image.naturalWidth)) plates.delete(id);
  return loadPlate(id)?.ready ?? null;
}

export function seatPlate(ctx: CanvasRenderingContext2D, name: string, plate: Plate): void {
  const [visor, top] = plate.fit;
  ctx.save();
  // These crests replace the plume. The grounded plume
  // touches the cape, so follow their seam instead of clearing a box.
  if ((plate.hood || plate.marshal || plate.paladin) && name.includes('fall-')) {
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
    if (plate.paladin) {
      // CO10-2: the whole seven-ray fan sits above the gorget. Tilt
      // the grounded visor inward so the high rays stay inside the cut.
      ctx.translate(grounded ? 42 : 52, grounded ? 17 : 78);
      ctx.rotate(grounded ? -.76 : -.63);
      const scale = grounded ? .31 : .38;
      ctx.scale(scale, scale);
      ctx.translate(-visor, -144);
      ctx.beginPath();
      ctx.moveTo(91, top);
      ctx.lineTo(197, top);
      ctx.lineTo(197, 148);
      ctx.lineTo(163, 148);
      ctx.lineTo(166, 171);
      ctx.lineTo(137, 167);
      ctx.lineTo(129, 149);
      ctx.lineTo(91, 149);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(plate.image, 0, 0);
      ctx.restore();
      return;
    }
    ctx.translate(grounded ? 45 : 53, grounded ? 11 : 80);
    if (plate.marshal) {
      // CO2-3: keep the coronet above the visor and lay the feathers
      // along the ground inside the shallow second cut. Stop at the fur.
      ctx.rotate(grounded ? -1.54 : -.63);
      ctx.scale(grounded ? .34 : .38, .36);
      ctx.translate(-visor, -139);
      ctx.beginPath();
      ctx.moveTo(37, top);
      ctx.lineTo(178, top);
      ctx.lineTo(178, 120);
      ctx.lineTo(165, 129);
      ctx.lineTo(164, 164);
      ctx.lineTo(135, 159);
      ctx.lineTo(118, 123);
      ctx.lineTo(37, 113);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(plate.image, 0, 0);
      ctx.restore();
      return;
    }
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
  const jaw = plate.fit === fittings.armour_dragonslayer;
  if (jaw) {
    // CO10-1: the lowest tooth reaches row 205. Follow the jaw back to
    // the collar and leave the gap between the curled plume and moving cape.
    ctx.lineTo(240, 4);
    ctx.lineTo(106, 4);
    ctx.lineTo(106, -10);
    ctx.lineTo(90, -8);
    ctx.lineTo(103, -22);
    ctx.lineTo(0, -22);
  } else if (plate.fit === fittings.armour_winged_lancer) {
    // CO9-2: the silver pinions extend past the normal shoulder cut.
    // Follow their stepped tips without pinning the red cape to the arm.
    ctx.lineTo(240, 0);
    ctx.lineTo(111, 0);
    ctx.lineTo(94, -9);
    ctx.lineTo(81, -8);
    ctx.lineTo(71, -13);
    ctx.lineTo(60, -19);
    ctx.lineTo(60, -29);
    ctx.lineTo(0, -29);
  } else {
    ctx.lineTo(240, 0);
    // Stop at the pauldron: the live rider already has a moving cape.
    ctx.lineTo(visor-46, 0);
    ctx.lineTo(visor-59, -10);
    ctx.lineTo(visor-52, -17);
    if (plate.hood) {
      // CO10-3: the box lantern ends at row 137, below the usual crest
      // cut at 120 but above the first red folds of the moving cape.
      ctx.lineTo(97, -22);
      ctx.lineTo(0, -22);
    } else {
      ctx.lineTo(visor-70, -23);
      ctx.lineTo(visor-60, -29);
      ctx.lineTo(0, -29);
    }
  }
  ctx.clip();
  const crest = Math.min(24, (120-top)*.41);
  if (crest > 0) ctx.drawImage(plate.image, 0, top, 240, 120-top, 0, -29-crest, 240, crest);
  const rows = jaw ? 86 : 76;
  ctx.drawImage(plate.image, 0, 120, 240, rows, 0, -29, 240, rows * 29 / 76);
  ctx.restore();
}
