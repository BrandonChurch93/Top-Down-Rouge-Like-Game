# Blender test: shared contract (owner: /root)

> Kept as first written at the start of the test. Later changes (camera 25 degrees, smaller rider, shorter leggier horse, stirrup position) are in `bt/common.py` and the README.

Purpose: a throwaway test for the 2D top-down roguelike. A knight and a horse are built as 3D models in Blender 5.3.0 (headless,
Python only, Cycles on CPU, no GPU, nobody clicking), posed, and photographed into flat PNG frames in eight facing directions.
The 2D game (PixiJS) plays those frames beside the existing PAINTED knight (refs/knight_0..5.png, refs/ACE_knight_all_frames.png).
The Blender knight must look like it belongs with that painted art on the painted ground (refs/ground_bright.jpg) when shown
128 px tall on a 1280x720 screen (and smaller on a phone). It must not look like plastic 3D.

Everything is made by script. No hand work in a Blender window. No image generator repaints rendered frames.

## Layout (all paths relative to the kit folder)
- bt/common.py   constants (directions, canvas, saddle point, light). Do not edit; ask /root.
- bt/look.py     look.mat(role) is the ONLY source of materials. Stub now (two-tone flat shading). Look developer owns it.
- bt/render.py   fixed orthographic camera; ROOT empty turns to face each direction; writes <out>/<DIR>_<ff>.png + meta.json.
- bt/dummy.py    box horse and box knight that obey this contract. Use as stand-ins and as working code samples.
- bt/horse.py    (horse builder)   build(root, opts) -> H ; pose(H, anim, t) ; add_mutation(H, name, opts)
- bt/knight.py   (knight builder)  build(root, H, opts) -> K ; pose(K, H, anim, t)
- tools/install_blender.sh, tools/bl.sh (always run Blender through bl.sh: one Blender at a time per machine)
- tools/preview.py (inside Blender) and tools/sheet.py (system python3 with Pillow) make frames and contact sheets:
    bash tools/bl.sh tools/preview.py -- --horse real --knight dummy --anim gallop --dirs E,SE,S,SW,W,NW,N,NE --out out/h1
    python3 tools/sheet.py out/h1 out/h1_sheet.png --scale 0.5

## Space
- Metres. Z up. Ground is z = 0. Model faces +X ("E", screen right). Camera is at -Y, so the model's RIGHT side (-Y) faces the
  viewer in the E view. World origin (0,0,0) is the ground point under the saddle; it is the sprite's anchor.
- Directions: E, SE, S, SW, W, NW, N, NE. S means riding toward the viewer (down the screen). The render driver rotates ROOT.
  Parent everything (directly or through rigs) to the `root` empty passed to build(). Never move or rotate ROOT yourself.
- Frame: 704 x 704 px, orthographic, 6.16 m across (114.3 px per metre), aimed at (0,0,1.25). Everything, in every pose and
  direction, must stay inside a 2.9 m radius of the Z axis and between z = -0.1 and z = 3.2.
- Cameras: 20 degrees above horizontal (provisional match to the painted frames) and 65 degrees. Models must hold up from
  both, from all eight directions: no open backs, no missing far-side parts, no single-sided faces showing their back.
- Light: one fixed world direction, common.LIGHT_DIR (upper left, toward the viewer). Materials shade from surface normals,
  so smooth, clean, outward-facing normals matter. Every mesh closed (watertight) where practical; thin cloth gets real thickness.

## Size targets (rest pose; stylised "heroic" rider like the painting)
- Saddle seat top: common.SADDLE = (0, 0, 1.45). Horse half-width there: 0.31. Rider foot: (0.10, +-0.42, 0.78).
- Horse: withers about (0.40, 0, 1.58); croup about (-0.75, 0, 1.55); chest front x = 0.80; rump back x = -1.05;
  neck carried forward and up about 40 degrees; poll about (1.25, 0, 2.05); nose tip about (1.80, 0, 1.70). Hooves on z = 0.
  Sturdy war-horse build: deep chest, strong neck, full dark mane and long dark tail. Dark bay coat, black mane, tail, lower legs.
- Knight: seat-to-helmet-top about 1.20 m (he is about 1.2x life size against the horse, as in the painting). Plume top <= 3.1.
- Lance about 3.4 m, couched under the right arm (model -Y side), pointing +X and slightly up, tip near x = 2.7.
- Cloak streams back from the shoulders to about x = -2.2, with ragged trailing edge. Plume streams back from the helmet.

## Horse rig (armature object named HorseRig, parented to root)
Required bones (more allowed): root; att_saddle (head at common.SADDLE, tail 0.2 m straight above it, parented to the back/spine so it carries the rider);
att_head (on the skull, between the eyes and ears, for face plate and crown); att_chest; att_mane; att_tail.
Legs must have real horse joints. Front: shoulder, elbow, knee (carpus, bends forward), fetlock, hoof. Hind: hip, stifle,
hock (bends backward), fetlock, hoof. Plus spine, neck (2+), head, tail (3+), ears optional.
H = {'rig': HorseRig object, 'root': root, ...anything else you need}.
pose(H, anim, t): anim 'gallop' (loop, t in [0,1), frame i of 8 is t = i/8; t=0 and t=1 identical) or 'rest'.
pose() must be stateless: it sets every animated bone every call, from t only. No keyframes needed.
att_saddle must move with the back in the gallop (rise, fall, pitch); the rider is bone-parented to it.

## Knight rig (armature object named KnightRig, bone-parented to HorseRig:att_saddle; see dummy.build_knight)
Required bones: pelvis, spine/chest, head, upper arm / forearm / hand L and R, thigh / shin / foot L and R, cloak chain (3+),
plume chain (2+), att_hand.R (lance), att_helmet, att_shoulder.L, att_shoulder.R.
pose(K, H, anim, t): 'gallop' (rider absorbs the horse's motion, cloak and plume ripple, loop) and
'attack' (8 frames, t = i/8: frames 0-3 wind-up drawing the lance back, 4-5 strike thrust forward, 6-7 recover; horse keeps galloping).
opts['armour'] = 'base' or 'alt': 'alt' swaps the helmet and both shoulder plates for clearly different SHAPES on the same
skeleton (not a colour change). opts['offsets'] = {object_name: [dx,dy,dz]} moves a named part (used for the timed edit test).

## Pieces and names
Separate mesh objects per part, each bone-parented (or skinned) to its rig so it can never drift:
K_helmet, K_visor, K_plume, K_pauldron.L/.R, K_breastplate, K_cloak, K_lance, ... ; H_body, H_head, H_mane, H_tail,
H_caparison, H_saddle, H_bridle, ... ; mutation parts M_faceplate, M_icecrown (on att_head).
Material roles (bt/look.py PALETTE): steel, steel_dark, gold, cloak, cloak_lining, plume, caparison, trim, horse_coat,
horse_dark, hoof, horse_white, eye, leather, lance_shaft, lance_tip, iron, ice. Ask /root if you need another role.
Gold trim is real geometry (raised bands, rivets, edge strips) with role gold/trim, not a texture.
Cloak and caparison side panels carry a gold sunburst emblem: give those meshes a UV map named "UVMap" where the square
0..1 covers the panel area the emblem sits on; the look developer draws the emblem once in that square.

## Budget
- Machines: 2 to 4 cores, 7 GB RAM, no GPU. One Blender at a time (tools/bl.sh). A frame should render in about 1 to 3 s.
- Whole figure under about 150k triangles after modifiers.

## Reporting back to /root
Send progress with message_agent to /root, attaching PNG contact sheets and, when a module works, ONE tar.gz of your changed
files (bt/*.py and any small data files). Say plainly what is weak. Label claims MEASURED / STATED / UNKNOWN. No emojis.
