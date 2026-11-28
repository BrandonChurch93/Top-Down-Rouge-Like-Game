# AI-Assisted 3D Asset Production in Blender (Late 2026)

> Lead's notes, Nov 27, 2026: the animals named in this report (wolf, bear, stag, boar, drake) are the researcher's stand-ins. Brandon has not named the six animals. The enemy and boss counts per landscape are working numbers, not his. Where this report and `pipeline_research.md` differ on bosses, see `BLENDER-ANSWER.md`.

Brandon asked on Nov 27, 2026: "One thing I need you to look into if creating blender assets for this project makes sense?"

This report evaluates whether an AI agent working without a hired 3D artist can build, rig, animate, and render 3D assets in Blender well enough to beat AI-painted 2D sprite frames for a painterly, mature medieval top-down roguelite. The asset scope includes an armoured knight, a horse plus five unlockable mounts (wolf, bear, stag, boar, drake), about 10 regular enemies and 4 elites or bosses per landscape across 6 landscapes, 18 weapons with evolutions, elemental mount mutations, and around 20 cosmetic armour looks.

Plain-English terms defined once:

- Mesh: the 3D surface shell of a model, made of connected flat triangles or four-sided faces (quads).
- Topology: how those faces and edge loops are arranged across a mesh, especially around bending joints.
- PBR (physically based rendering) maps: texture images that control base colour, roughness (matte vs shiny), metalness, and surface bumps (normal map).
- Rigging: placing a digital skeleton (armature) of connected bones inside a 3D mesh so it can pose and move.
- Skinning (weight painting): assigning how strongly each bone pulls on nearby parts of the mesh when the bone bends.
- Headless: running Blender from the command line with no monitor, desktop window, or human clicking buttons.
- VRAM: the dedicated memory built into a graphics card (GPU), which limits which local AI models fit on a home PC.
- CC0: Creative Commons Zero, meaning public domain with commercial use allowed and no credit required.
- ControlNet: an add-on for 2D image generators that forces the painted picture to follow a guide image, such as a 3D depth map or pose render.

## Section 1: Findings

### Picture-to-3D and text-to-3D generators (as of November 2026)

Hardware baseline for local generation: STATED by [NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5080/), a desktop GeForce RTX 5080 has 16 GB of GDDR7 VRAM, 10,752 CUDA cores, and the Blackwell architecture. That 16 GB VRAM ceiling determines which open-weight 3D generators run locally on Brandon's Windows PC without slow offloading to system memory.

| Tool | Inputs and role | Topology, PBR, and part splitting | Price (Nov 2026) | Licence and commercial use | Runs locally on RTX 5080 (16 GB) |
|---|---|---|---|---|---|
| Meshy (7.1 / 6) | Hosted text and image to 3D, plus auto-rig and animation ([Meshy Docs](https://docs.meshy.ai/en/webapp/pricing)) | Quad or triangle remesh, PBR up to 8K, optional Split (+10 credits) ([Meshy Docs](https://docs.meshy.ai/en/webapp/pricing)) | Free (100 cr/mo); Pro $20/mo regular (1,000 cr); Premium $40/mo; Ultra $100/mo; Studio $70/mo ([Meshy Pricing](https://www.meshy.ai/pricing)) | Free: CC BY 4.0 (commercial with credit). Paid: private, customer-owned, full commercial ([Meshy Docs](https://docs.meshy.ai/en/webapp/pricing)) | Hosted only |
| Tripo (H / P series) | Hosted text, image, and multiview to 3D, plus auto-rig ([Tripo Pricing](https://developers.tripo3d.ai/en/pricing)) | Triangle and quad retopology ($0.10 to $0.40 API), PBR textures, segmentation ($0.40 to $0.85 API) ([Tripo Pricing](https://developers.tripo3d.ai/en/pricing)) | API $0.01/cr: $0.20 text textured, $0.30 image textured; Studio Pro starts around $20/mo ([Tripo Pricing](https://developers.tripo3d.ai/en/pricing)) | Paid plans/API commercial; free tier is public and non-commercial ([PrintPal Guide](https://printpal.io/guides/best-ai-3d-model-generators)) | Hosted only |
| Rodin (Hyper3D) | Hosted text and multi-image to 3D ([Hyper3D Pricing](https://hyper3d.ai/pricing?lang=en)) | Smart Low-Poly, baked normals, HD textures; High-Poly Quads on Business ([Hyper3D Pricing](https://hyper3d.ai/pricing?lang=en)) | Free previews ($1.50/direct cr); Creator $30/mo ($24/mo yearly); Business $120/mo with full API ([Hyper3D Pricing](https://hyper3d.ai/pricing?lang=en)) | Paid plans give broader export and usage rights; ChatAvatar commercial licence requires Business ([Hyper3D Pricing](https://hyper3d.ai/pricing?lang=en)) | Hosted only |
| Hunyuan3D 2.1 | Open-weight image to 3D (3.3B shape, 2B paint) ([Hunyuan3D-2.1 GitHub](https://github.com/tencent-hunyuan/hunyuan3d-2.1)) | Full PBR texture synthesis including metallic and subsurface lighting ([Hunyuan3D-2.1 GitHub](https://github.com/tencent-hunyuan/hunyuan3d-2.1)) | Free open weights | STATED in [Hunyuan3D-2.1 Licence](https://huggingface.co/tencent/Hunyuan3D-2.1/raw/main/LICENSE): excludes EU, UK, and South Korea for both model and outputs; separate licence over 1M MAU | No for full pipeline: 10 GB shape, 21 GB texture, 29 GB total ([Hunyuan3D-2.1 GitHub](https://github.com/tencent-hunyuan/hunyuan3d-2.1)) |
| Hunyuan3D 2.0 | Open-weight image and multiview to 3D ([Hunyuan3D-2 GitHub](https://github.com/Tencent-Hunyuan/Hunyuan3D-2)) | Standard RGB textures without 2.1's PBR synthesis ([Hunyuan3D-2 GitHub](https://github.com/Tencent-Hunyuan/Hunyuan3D-2)) | Free open weights | Tencent Community Licence family ([PrintPal Guide](https://printpal.io/guides/best-ai-3d-model-generators)) | Tight fit: 6 GB shape, 16 GB shape plus texture ([Hunyuan3D-2 GitHub](https://github.com/Tencent-Hunyuan/Hunyuan3D-2)) |
| TRELLIS.2 (4B) | Open-weight image to 3D using O-Voxel sparse voxels ([TRELLIS.2 GitHub](https://github.com/microsoft/TRELLIS.2)) | Full PBR (base colour, roughness, metallic, opacity) ([TRELLIS.2 GitHub](https://github.com/microsoft/TRELLIS.2)) | Free open weights | MIT licence for model and code; nvdiffrast and nvdiffrec carry separate licences ([TRELLIS.2 GitHub](https://github.com/microsoft/TRELLIS.2)) | No: requires at least 24 GB VRAM and tested on Linux only ([TRELLIS.2 GitHub](https://github.com/microsoft/TRELLIS.2)) |
| TRELLIS (v1) | Open-weight image or text to 3D ([TRELLIS GitHub](https://github.com/microsoft/TRELLIS)) | Textured GLB mesh; image input recommended over text ([TRELLIS GitHub](https://github.com/microsoft/TRELLIS)) | Free open weights | MIT licence; CUDA renderer submodules carry separate licences ([TRELLIS GitHub](https://github.com/microsoft/TRELLIS)) | Borderline: needs at least 16 GB VRAM, Linux-tested, Windows not fully tested ([TRELLIS GitHub](https://github.com/microsoft/TRELLIS)) |
| Stable Fast 3D / SPAR3D | Open-weight and hosted single-image to 3D ([Stability Pricing](https://docs.stability.ai/pricing)) | UV-unwrapped textured GLB ([PrintPal Guide](https://printpal.io/guides/best-ai-3d-model-generators)) | API: $0.10 (SF3D), $0.04 (SPAR3D) ([Stability Pricing](https://docs.stability.ai/pricing)) | Stability Community Licence: free commercial use under $1M annual revenue ([Stability Licence](https://stability.ai/license)) | Yes for lower-VRAM single-image runs; exact GPU floor is not listed on the licence page |
| Sloyd | Hosted procedural templates plus AI generator ([PrintPal Guide](https://printpal.io/guides/best-ai-3d-model-generators)) | Watertight props and split parts ([PrintPal Guide](https://printpal.io/guides/best-ai-3d-model-generators)) | Free (1/day); Plus $15/mo ($12.50 yearly); Pro $50/mo ([PrintPal Guide](https://printpal.io/guides/best-ai-3d-model-generators)) | Free: personal only. Plus: commercial use; Pro: reselling files ([PrintPal Guide](https://printpal.io/guides/best-ai-3d-model-generators)) | Hosted only |

Key operational caveats on 3D generators as of November 2026:

- Discontinued tools: STATED by [PrintPal (Nov 2026)](https://printpal.io/guides/best-ai-3d-model-generators), Luma Genie shut down on January 1, 2026, and CSM (Common Sense Machines) went offline after Google acquired it. Older guides still list both.
- Territorial licence trap: STATED in the [Hunyuan3D-2.1 Licence](https://huggingface.co/tencent/Hunyuan3D-2.1/raw/main/LICENSE), the European Union, the United Kingdom, and South Korea are excluded from the licensed Territory, and using or distributing even generated outputs outside that Territory is unauthorized. That blocks worldwide Apple App Store and Google Play release for Hunyuan3D open-weight assets.
- Fast API churn: STATED in the [Meshy API Changelog](https://docs.meshy.ai/en/api/changelog), Meshy retired `meshy-4` (March 20, 2026), `meshy-5` (October 10, 2026), and `lowpoly` (October 30, 2026), retires `meshy-t1` on November 30, 2026, and retires `meshy-7` generation on December 31, 2026 in favour of `meshy-7.1`.
- Hosted credit math: STATED in [Meshy Docs](https://docs.meshy.ai/en/webapp/pricing), Image to 3D costs 25 credits by default on paid plans using Meshy 7.1 Ultra 2K, plus 10 credits for Texturing and 10 credits for Split, while web-app Rigging and Animate cost 0 credits (paid plans unlock clips beyond the free set).

### Automatic rigging and animation (humanoids, quadrupeds, and mounted riders)

| Tool or library | Body types supported | Built-in animations | Price (Nov 2026) | Commercial licence and key limit |
|---|---|---|---|---|
| Mixamo (Adobe) | Bipedal humanoids only ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Large free human motion library ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Free with Adobe ID | Royalty-free in games; no raw file resale; Additional Terms forbid using Mixamo to train or test AI systems ([Voyager](https://voyager.so/blog/mixamo-alternative)) |
| AccuRIG 2.1.1 | Bipedal humanoids in A-pose or T-pose ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Over 4,500 ActorCore clips searchable (mostly paid) ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Free (Windows only) | Free for commercial use; strips morph targets and has no facial bones ([Voyager](https://voyager.so/blog/mixamo-alternative)) |
| Meshy auto-rig | Humanoids and quadrupeds; quadruped API added Nov 18, 2026 ([Meshy Changelog](https://docs.meshy.ai/en/api/changelog)) | 127 quadruped presets across 11 species (includes horse, wolf, deer; not bear, boar, or drake) ([Meshy Quadrupeds](https://www.meshy.ai/animation-library/quadruped)) | 0 cr in web app; paid plans from $20/mo ([Meshy Docs](https://docs.meshy.ai/en/webapp/pricing)) | Paid plans grant private ownership; Text to Animation is humanoid-only ([Meshy Quadrupeds](https://www.meshy.ai/animation-library/quadruped)) |
| Tripo auto-rig | 7 types: biped, quadruped, hexapod, octopod, avian, serpentine, aquatic, plus `others` ([Tripo Rig Docs](https://developers.tripo3d.ai/en/models/rig)) | Retargeting API ($0.10/clip); standard bone naming applies to bipeds only ([Tripo Rig Docs](https://developers.tripo3d.ai/en/models/rig)) | $0.25 per API rig ([Tripo Pricing](https://developers.tripo3d.ai/en/pricing)) | Commercial on paid plans and API; quadruped clip breadth is UNKNOWN from official docs |
| Blender Rigify | Starter metarigs for Human, Cat, Wolf, Horse, Shark ([Voyager](https://voyager.so/blog/mixamo-alternative)) | None included ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Free inside Blender 5.2 | Open source; manual bone fitting and weight cleanup required ([Voyager](https://voyager.so/blog/mixamo-alternative)) |
| Auto-Rig Pro | Humanoids automatic; quadrupeds placed by hand ([Voyager](https://voyager.so/blog/mixamo-alternative)) | None, includes FBX/BVH retargeting (`Remap`) ([Voyager](https://voyager.so/blog/mixamo-alternative)) | $50 Full, $25 Lite ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Commercial use allowed; Blender add-on ([Voyager](https://voyager.so/blog/mixamo-alternative)) |
| Mesh2Motion | Humans, foxes, horses, birds, dragons, spiders, fish, snakes ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Over 170 CC0 animations ([Voyager](https://voyager.so/blog/mixamo-alternative)) | Free (MIT code, CC0 clips) | Browser and desktop app; single volunteer developer; manual skeleton fitting ([Voyager](https://voyager.so/blog/mixamo-alternative)) |
| Truebones Zoo | Over 75 animal species in FBX, BVH, iClone ([Truebones Gumroad](https://truebones.gumroad.com/l/skZMC)) | Full animal motion pack included ([Truebones Gumroad](https://truebones.gumroad.com/l/skZMC)) | $99+ ([Truebones Gumroad](https://truebones.gumroad.com/l/skZMC)) | 100% royalty-free commercial use; credit requested; no raw FBX/BVH resale ([Truebones Terms](https://truebones.gumroad.com/l/vlvPq)) |
| Rokoko Free Pack | Humanoids only; no quadrupeds listed ([Rokoko Free](https://www.rokoko.com/free-resources)) | 263 free human mocap clips (walks, fights, weapons, idles) ([Rokoko Free](https://www.rokoko.com/free-resources)) | Free | Commercial use allowed ([Rokoko Free](https://www.rokoko.com/free-resources)) |

Two specific animation bottlenecks apply directly to this game:

- Text-to-motion does not yet solve quadrupeds: STATED on [Meshy's Quadruped Library](https://www.meshy.ai/animation-library/quadruped), Meshy's Text to Animation and Video to Animation tools work on humanoids only ("Not yet" for quadrupeds), so four-legged mounts must rely on preset libraries or retargeted motion capture.
- Attaching a rider to a mount: STATED in the [Blender 5.2 Manual](https://docs.blender.org/manual/en/latest/animation/constraints/relationship/child_of.html), Blender's `Child Of` constraint locks a rider object or bone to a mount's saddle bone with an animatable `Influence` slider and `Set Inverse` offset. That moves the knight with the horse, but seated leg poses and upper-body weapon swings (sword, lance, flail, bow, spell) still require seated knight animations so legs and weapons do not clip through the mount.

### Driving Blender without a person

| Automation route | How it runs | Headless support | Key limitation |
|---|---|---|---|
| Official Blender CLI (`blender -b -P script.py`) | Runs Python scripts directly against `.blend` files with no UI ([Blender 5.2 Manual](https://docs.blender.org/manual/en/latest/advanced/command_line/render.html)) | Full headless on Linux, macOS, Windows | Requires installing a pinned Blender binary ([MakaMek Wiki](https://github.com/anton-makarevich/MakaMek/wiki/blender-render-driver)) |
| `pip install bpy` (PyPI module) | Imports Blender 5.2.3 LTS inside Python 3.13 ([blender-python-toolkit](https://github.com/AleBrito124356/blender-python-toolkit)) | Headless inside Python scripts | Omits Draco and meshoptimizer glTF libraries ([blender-python-toolkit](https://github.com/AleBrito124356/blender-python-toolkit)); known teardown exit crash after rendering ([MakaMek Wiki](https://github.com/anton-makarevich/MakaMek/wiki/blender-render-driver)) |
| Blender Lab MCP server (official) | Add-on plus `blender-mcp` process with 26 tools for Blender 5.1+ ([Blender.org](https://www.blender.org/lab/mcp-server/)) | Includes `_for_cli` tools that run headless ([Voyager MCP](https://voyager.so/blog/blender-mcp)) | Executes arbitrary LLM Python with no built-in sandbox; Blender advises a VM ([Blender.org](https://www.blender.org/lab/mcp-server/)) |
| `mcp-for-blender` (community) | Add-on plus `uvx` server for Blender 3.0+ with asset and AI 3D integrations ([Voyager MCP](https://voyager.so/blog/blender-mcp)) | Live GUI session only ([Voyager MCP](https://voyager.so/blog/blender-mcp)) | Cannot run in a screenless Linux cloud sandbox without a virtual display |

Render engine rules across Brandon's three environments:

| Environment | Cycles (CPU or GPU) | EEVEE (GPU only) | Best use |
|---|---|---|---|
| Cloud Linux sandbox (no screen, no GPU) | Cycles CPU works with no display server ([MakaMek Wiki](https://github.com/anton-makarevich/MakaMek/wiki/blender-render-driver)) | Falls back to slow software OpenGL via Mesa/llvmpipe; 5 to 10 s per material shader compile, up to ~40 s on first render ([blender-python-toolkit](https://github.com/AleBrito124356/blender-python-toolkit)) | Reproducible batch Cycles CPU renders and `bpy` geometry scripts |
| Windows desktop (RTX 5080, 16 GB VRAM) | Cycles GPU (CUDA/OptiX) works headless or with desktop ([iRender](https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/)) | Supported with a signed-in desktop session; headless Windows without a display session is not supported ([iRender](https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/)) | Fast GPU sprite rendering and local open-weight 3D models that fit in 16 GB VRAM |
| MacBook Pro (macOS) | Cycles GPU (Metal) works from command line ([blender-python-toolkit](https://github.com/AleBrito124356/blender-python-toolkit)) | Requires a macOS display session with `--gpu-backend metal` ([iRender](https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/)) | Local look development, interactive MCP inspection, and medium batch renders |

Sprite frame render speed:

- STATED by [MakaMek Wiki](https://github.com/anton-makarevich/MakaMek/wiki/blender-render-driver), Cycles on CPU at 32 to 64 samples with Open Image Denoise (OIDN) renders an animated small sprite frame in roughly 1.5 seconds at 1x resolution or 3 to 4 seconds at 4x supersampling.
- STATED by [iRender (Oct 2026)](https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/), headless Linux with a real GPU driver supports EEVEE via EGL (since Blender 3.4) or Vulkan (`--gpu-backend vulkan`).
- Actual render timings on Brandon's RTX 5080 and MacBook Pro with painterly shaders are UNKNOWN until measured.

### Known weak points of AI-generated 3D meshes and scripted Blender edits

STATED in [Tripo's Blender Cleanup Guide (Sep 2026)](https://www.tripo3d.ai/blog/ai-model-into-blender-workflow), raw AI meshes typically export as a single closed shell of 40,000 to 1.2 million directionless triangles ("triangle soup") with belts, straps, hair, and held weapons welded to the body. Because edge loops do not follow elbows, shoulders, or hips, joints pinch and shear during animation even with clean skin weights.

STATED in [Our Code World (Aug 2026)](https://ourcodeworld.com/articles/read/4353/ai-auto-rigging-vs-manual-rigging-deformation-cleanup-and-animation-readiness), auto-rigged AI characters fail in predictable zones:

| Body zone | Common AI auto-rig failure | Why scripted `bpy` struggles to fix it |
|---|---|---|
| Shoulders | Pivot lands inside chest; raising an arm drags the torso | Fixing requires hand-adjusting joint pivots and re-painting weights across poses |
| Hips and skirts | Pelvis pulls armour tassets, coats, or horse saddles | Welded geometry must be cut apart and cleanly re-weighted |
| Elbows and wrists | Forearm twists into a "candy-wrapper" pinch | Needs clean quad edge loops and twist bones, not just automatic decimation |
| Hands and hooves | Fingers fuse into mittens; animal hooves twist sideways | Scripts cannot reliably split fused fingers or fix anatomical bone rolls blind |
| Thin parts and rigid gear | Armour plates, capes, reins, antlers, and weapons bend like rubber | Must be generated separately or cut free and parented rigidly to single bones |

Style consistency across dozens of AI-generated models is also unproven: UNKNOWN from controlled benchmarks whether Meshy 7.1 or Tripo can keep 6 mounts, 20 armour looks, and 60+ enemies matching one unified art style without a shared Blender shader and texture pipeline.

### Ready-made rigged alternatives and style-match cost

| Source | Medieval / creature coverage | Rigged and animated | Licence | Style fit vs Brandon's target |
|---|---|---|---|---|
| Quaternius | 50+ characters (Animated Knight, Modular Outfits) plus animal packs ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Yes, shared rig ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Older packs CC0; new QAL v1.0 allows free commercial games, no raw resale ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Low-poly cartoon look; far below target |
| KayKit | Fantasy Adventurers, Skeletons, 25+ weapons ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Yes, shared rig ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | CC0 on free packs ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Chunky toy-like proportions; clashes with mature tone |
| Kenney | Animated Characters packs ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Yes ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | CC0 ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Flat blocky style; unusable for mature fantasy |
| Synty POLYGON | Large medieval and fantasy catalogue ([Synty FAQ](https://syntystore.com/community/faq)) | Most art packs exclude animations ([Synty FAQ](https://syntystore.com/community/faq)) | Paid commercial licence; editable in Blender, no reselling edits ([Synty FAQ](https://syntystore.com/community/faq)) | Faceted low-poly look; easily recognized |
| Sketchfab CC0 | Mixed individual medieval models and creatures ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Varies per file ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Mixed; must verify every file is CC0 and not CC BY-NC ([Cinevva](https://app.cinevva.com/guides/free-rigged-3d-character-models)) | Inconsistent styles across different authors |

Style-match cost: Quaternius, KayKit, Kenney, and Synty all look low-poly or faceted. That clashes directly with Brandon's target (Nov 27, 2026): "The graphics themselves have to look amazing much better than the typical games you see in this genre think like Diablo immortal and he look really good!" Using low-poly bases would demand heavy re-texturing or a 2D painterly pass.

### Combining 3D poses with AI image generation for a painterly look

Two hybrid routes exist to keep a painted style while using 3D motion:

- Route A (3D pose render plus per-frame 2D AI repaint via ControlNet): Rendering depth or pose passes in Blender and repainting each frame with a 2D diffusion model yields rich single-frame brushwork. However, STATED in [Synchronized Multi-Frame Diffusion (arXiv:2311.14343)](https://arxiv.org/html/2311.14343), applying a text-to-image model frame by frame causes severe flickering and jittering colour and texture details even when guided by ControlNet, because each frame is generated independently without shared appearance memory.
- Route B (paint the 3D texture once, render with a painterly shader in Blender): Painting stylized textures onto the 3D UV map (via AI texture tools or Blender shader nodes) locks brushstrokes to the 3D surface so animation frames never flicker. Whether an AI agent can match the richness of 2D painted sprites using Blender shaders alone is UNKNOWN until tested at actual game sprite size.

## Section 2: PROPOSALS with reasons

### PROPOSAL: Overall recommendation (hybrid, not all-3D)

PROPOSAL: Do not switch the whole game to Blender 3D characters yet. Instead, treat Blender as a strong candidate for rigid items (weapons, shields, modular armour plates, rigid mutation attachments) and run a short sequence of visual tests before committing hero mounts, bosses, or exotic creatures to 3D.

Reason for this PROPOSAL:
- Rigid assets have zero joint-deformation risk and already fit the studio's scripted `bpy` weapon workflow.
- Humanoid auto-rigging (Mixamo, Meshy, Tripo) is mature, whereas four-legged mounts (especially stag antlers, heavy bears and boars, and winged drakes) plus seated mounted combat remain the exact failure zones documented across late-2026 tools.
- Passing 3D renders through per-frame 2D AI repainting introduces flickering ([arXiv:2311.14343](https://arxiv.org/html/2311.14343)), so 3D only wins visually if painted UV textures and Blender shaders look rich enough on their own at sprite scale.

### PROPOSAL: Asset-by-asset viability in Blender today

| Asset kind | Likelihood of premium result via AI agent in Blender | Proposed route | Reason and what must be tested |
|---|---|---|---|
| Weapons (starting weapons, 18 weapons, evolutions) | Likely | Built by script (`bpy`) or generated mesh (Meshy/Rodin) with no rig | Weapons are rigid objects with no bending joints, and the studio already builds RPG weapons in Blender by script. Test painterly shader match against existing 2D art. |
| Armour looks (about 20 knight cosmetics) | Uncertain | Single proven rigged knight base plus scripted modular armour swaps (helm, pauldrons, shield, crest) | Re-rigging 20 separate AI-generated knights risks broken shoulders and uneven proportions. Parenting rigid armour pieces to one clean rig is far safer, though cape cloth bending must be tested. |
| Knight (mounted rider) | Uncertain | One clean generated or licensed humanoid base, rigged once (Mixamo/Meshy/Tripo), constrained to mount saddle via `Child Of` | Humanoid rigging is mature, but seated riding poses plus upper-body weapon swings (sword, lance, flail, bow, spell) are rarer than walk cycles and must not clip the mount. |
| Horse (first mount) | Uncertain | Image-to-3D (Meshy 7.1 or Tripo) plus quadruped auto-rig and Meshy horse gallop/trot/idle presets (or Truebones Zoo) | Meshy's Nov 2026 quadruped library includes Horse presets, making the horse the strongest test case. Shoulder, hock, and neck bending must be checked across a full gallop loop. |
| Other 5 mounts (wolf, bear, stag, boar, drake) | Unlikely (especially stag antlers and winged drake) | Generated mesh plus Meshy/Tripo quadruped rig for wolf/deer; Mesh2Motion or Truebones fallback for bear, boar, drake | Meshy lists wolf and deer but not bear, boar, or winged drake; thin stag antlers, heavy boar proportions, and drake wings are high-risk auto-rig failure zones. |
| Regular enemies (~10 per landscape, 60 total) | Uncertain (humanoids likely; odd beasts unlikely) | Image-to-3D plus Meshy/Tripo auto-rig for bipedal foes; keep 2D painted sprites for non-humanoids | At small top-down sprite scale, minor joint flaws hide well on bipeds, and 3D gives free 8-direction renders. Non-humanoid beasts hit the same rig and animation gap as exotic mounts. |
| Elites and bosses (4 per landscape) | Unlikely | Keep 2D painted sprites unless mounts and enemies pass cleanly first | Bosses are large on screen where AI mesh defects, fused details, and generic stock attacks stand out; custom boss telegraphs are poorly served by preset libraries. |
| Mutation attachments (elemental mount changes) | Likely (rigid parts and VFX) to Uncertain (organic growth) | Scripted `bpy` rigid attachments (ice spikes, bone plates, holy halos) parented to mount bones, plus engine particle effects | Rigid bone-parented attachments avoid re-rigging the whole mount and stack cleanly across elements, matching Brandon's stacking vision. |

### PROPOSAL: Ordered cheap test list (no hour or budget limit assumed)

Each test below is designed to produce pictures a person can judge directly, stopping early if a foundational step fails.

Test 1, headless render and painterly style match (one weapon plus one knight):

- Setup: Render one scripted weapon and one rigged knight in headless Blender (Cycles CPU in the cloud sandbox and Cycles GPU on the RTX 5080) at actual in-game sprite resolution using a painterly shader, placed beside the current 2D painted sprites.
- Pass condition: A human reviewer viewing a side-by-side contact sheet at 100% game zoom judges the 3D render as matching or beating the existing painterly medieval look, without plastic shine or low-poly blockiness.

Test 2, horse plus mounted knight gallop loop:

- Setup: Generate a medieval warhorse from concept art in Meshy or Tripo, apply quadruped auto-rig and a horse gallop preset, attach a rigged knight to the saddle bone with Blender's `Child Of` constraint, and render an 8-direction gallop strip.
- Pass condition: On the frame strip, all four horse legs bend naturally with no collapsing knees or tangled hooves, the knight stays seated without clipping the horse's neck or back, and all 8 facing angles read clearly.

Test 3, hard mount stress test (stag and winged drake):

- Setup: Run the same generation, rigging, and render loop on the two hardest mounts: a stag with branching antlers and a drake with wings.
- Pass condition: Stag antlers stay rigid and unbroken throughout the run cycle, drake wings flap without tearing the ribcage mesh, and both silhouettes read crisply from the top-down camera.

Test 4, modular armour swaps and stacked elemental mutations:

- Setup: Parent three separate helm, pauldron, and shield sets onto the single knight rig and attach two stacked elemental mutations (for example frost spikes plus a fire mane crest) onto the horse rig via Python script.
- Pass condition: Every swapped armour piece and mutation attachment follows the gallop animation with zero floating, detachment, or severe clipping across all frames.

Test 5, hybrid 3D-to-2D repaint check (run only if Test 1 looks too CG):

- Setup: Pass an 8-frame horse gallop render through depth-guided 2D image generation to add painterly brushwork.
- Pass condition: Playing the 8 frames as a looping animation shows no distracting brushstroke boiling, shifting armour colours, or melting silhouettes.

## Section 3: What is UNKNOWN

- Actual visual quality of Meshy 7.1, Tripo v3.0/P2.0, and Rodin Gen-2.5 on mature painterly medieval characters and mounts at this game's exact top-down camera angle and sprite resolution (not yet tested).
- Whether Meshy's November 18, 2026 quadruped auto-rigger handles heavy bodies (bear, boar), thin branching parts (stag antlers), or winged reptiles (drake) without manual weight painting in Blender.
- Whether Tripo's September 2026 text-to-motion supports quadrupeds reliably and which non-humanoid clips its library covers.
- Real-world render time per sprite sheet on Brandon's RTX 5080 (Windows) and MacBook Pro (Metal) with painterly Blender shaders and outlines.
- Whether a Blender shader and texture pipeline alone can hit Brandon's "Diablo immortal" visual bar without a human 3D texture artist, or whether 2D AI-painted sprites remain stronger for hero mounts and bosses.
- Whether Truebones Zoo's 75+ animal rigs retarget cleanly onto AI-generated mount meshes in headless Blender without manual bone-axis fixes.
