# Opening prompt: Blender test, knight and horse

Written by Project Planner on Nov 27, 2026 (Mountain Time) for Brandon to paste into a chat. Kept here for the record. Brandon's go, about 6:57 PM MT: "Sure, you wanna give me a prompt to pass this to the agent for them to do this blender test?"

```text
BLENDER TEST: knight and horse
Project: the roguelike (name not picked). This chat's title, without its stage tag, is the name. If this chat has no project title, use Rougelite-Game, the prefix the motion test's files already carry.
Mode: Multi-agent
Repo: https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game (branch main)
ElevenLabs budget: 0 (no calls; this test has no sound)

This is a throwaway test, like the motion test. It is not the game, not a build, and not approved art. It answers one question from Brandon (Nov 27, 2026): "One thing I need you to look into if creating blender assets for this project makes sense?" Brandon's go, Nov 27, 2026, in answer to Project Planner's proposal of this test: "Sure, you wanna give me a prompt to pass this to the agent for them to do this blender test?" Both sentences are recorded in the project repo's PLAN.md.

This is a test, not a build: no quality clock and no 0 to 10 scores are set for it (Project Planner's reading; Brandon can change it).

Read first:
- In the private repo BrandonChurch93/studio-workflow: HOUSE-RULES.md, PERPLEXITY-FACTS.md and shared/status.md. Statuses, file names, labels (MEASURED, STATED, UNKNOWN) and Mountain Time follow them.
- In the project repo: PLAN.md, research/blender/BLENDER-ANSWER.md (the answer this test checks, with three reports beside it), research/motion-test/README.md (the scene, art and tools you will reuse), and the section "Mutations in the base" of research/base/BASE-PLAN.md.
If a repo cannot be read, keep retrying while you start the Blender setup, which needs neither (GitHub sign-in on a build machine has dropped for more than 15 minutes before; MEASURED in PERPLEXITY-FACTS.md). If it still fails, say so in one line to Brandon and to Partner, and keep working on what does not need it.

The question to answer, for Brandon's eye: can a knight and a horse made as 3D models in Blender, photographed into flat frames, sit in the existing motion test beside the painted knight and look as good or better, while giving what painted frames give badly: more facing directions, parts that stay attached, and quick changes?

What the game does not change: it stays 2D in PixiJS. Blender is only where the frames come from. The look to match is the ACE knight and horse in research/motion-test/art/ACE (the same figures in ACE1 and ACE2). Brandon's words on that look (Nov 27, 2026): "it's looking really good. I'm happy where it is." The Blender version has to belong on that painted ground, not replace the look.

What to make (the route to each is yours):
1. A model of the knight and a separate model of the horse, matching the ACE design: steel plate with gold trim, crimson cloak and plume, lance; dark brown horse with a crimson-and-gold caparison.
2. Skeletons for both, the knight seated in the saddle, and a gallop loop. One attack wind-up and strike with the lance if the gallop holds.
3. Frames photographed in eight facing directions, with a painted surface and an ink outline. Size: the painted knight is drawn 128 px tall at 1280x720, about 236 px wide (MEASURED: src/styles.js sizes, scaled by height in src/game.js), from frames of about 622x337. Render at about that frame size and let the game scale it down, as it does the painted frames. Camera: match the angle of the existing ACE knight frames, which is close to side-on and only slightly from above (MEASURED by eye; measure it from art/ACE/knight_0.png). The prompts that made them asked for about 65 degrees and did not get it, so also render one set at about 65 degrees for comparison (Project Planner's suggestion). The surface look is put on the model once. Do not repaint rendered frames one by one with an image generator: STATED, that flickers in motion (source in BLENDER-ANSWER.md).
4. One change of armour shape on the same skeleton (a different helmet or shoulder plates, not just a colour), and two mutation parts on the horse at the same time, taken from the base plan's table (for example the iron face plate and the ice crystal crown). That table is Project Planner's proposal, not settled designs.
5. The result placed in a copy of the motion test, same ground, same 300 enemies, switchable between the painted knight and the Blender knight, so both are seen at game size in the same scene.

How it is judged (these are the four questions the final message answers, each with pictures):
- The look: at phone size on the painted ground, does it belong, or does it look like plastic?
- The gallop: do the legs bend like a horse's, and does the knight stay in the saddle, from every direction?
- The parts: do the armour change and both mutation parts stay on through every frame and direction?
- A second edit: change one colour and move one part after everything is done. Was it quick, or did frames need fixing one by one? Record the clock time from start to finish for the first pass and for the edit, and list every step that needed a person or a frame-by-frame fix.
Brandon judges the result. Your reviewers' opinions are reported as theirs. If the look in step 3 clearly does not belong, deliver that picture in a status and say so plainly, then put the next effort into the look (other surface and outline tries) rather than into steps 4 and 5, because nothing after step 3 rescues a look that fails. Do not wait for a reply.

What is already known, so you do not relearn it (MEASURED in our repos unless marked; details in research/blender/inhouse_evidence.md):
- Headless Blender 5.3.0 runs on the cloud machines by script, Cycles on CPU, no graphics card. download.blender.org refuses command-line downloads; a mirror works. An unpacked copy may still sit at /tmp/blender-5.3.0-linux-x64 on some machines. The repo BrandonChurch93/Weapon-Asset-Pack1-Blender shows a working setup (tools/blender.sh, tools/install_blender.sh, research/pipeline-test.md). Its scripts read that repo's own config file, so copy and adapt them rather than run them as they are. Read it only; its build is running, so change nothing there.
- Cloud machines have 7 to 8 GB of memory; run one Blender at a time per machine. A 1280x720 Cycles probe frame at 32 samples took 9.2 s on four cores. A weapon look frame at 96 samples, 720x1280, took 27.7 s on two cores. Sprite frames are smaller; their time is UNKNOWN.
- The free picture-to-3D tool TripoSR, run on CPU in 73 s, gave the right outline with soft, blobby detail: usable as a guide for proportions, not as a final asset. Paid services have never been run by us.
- Only side-on gallop frames of the knight exist, plus the game-view pictures in references/drafts/round-2. There is no front, back or top view. You may generate front, side and back pictures of the same knight and horse with this workspace's own image tool to feed a 3D tool. They are working inputs, not references, and are named as such.
- STATED, not tried by us: Meshy's change log says its automated route rigs four-legged animals since Nov 18, 2026 with a walk and a run; its rigging page still describes people only. Tripo lists a four-legged rig type. Models made from a picture come out as one fused shell, so capes, reins, plates and held weapons bend like rubber unless they are separate pieces. Blender's own Rigify has a horse skeleton to fit by script.

The picture-to-3D service (the one thing that needs Brandon):
- None is connected and no account exists. If your route needs one, ask Brandon once, early, in a delivered message: which service, why, and what the test would cost by that service's own price page. He creates the account and gives you the key through the secure credential form, never pasted into the chat. Send Partner one line as well (house rule 22): https://www.perplexity.ai/computer/tasks/bdbb2938-8540-483e-906c-8485c8c301e1
- STATED by their pages on Nov 27, 2026: Tripo is pay-as-you-go from $1, a textured model from a picture $0.30, a rig $0.25, each added motion $0.10 (https://developers.tripo3d.ai/en/pricing). Meshy needs a paid plan to make a key, Pro listed at $20 a month (https://docs.meshy.ai/en/api/quick-start, https://www.meshy.ai/pricing).
- Project Planner told Brandon the test "would need an account with a picture-to-3D service and your word that the pictures may be sent to it"; his "Sure" answered that message. Project Planner's reading: the key he gives you is his word for that one service. If Brandon says otherwise, his words win. Upload this project's pictures to no other outside service.
- Until the key arrives, keep working on everything that does not need it: Blender on the machine, the game's camera and the eight directions, the painted surface and outline tried on a stand-in shape, the copy of the motion test with its switch, the input pictures.
- Spend only what you quoted him and he has put on that account: no plan upgrades, automatic top-ups or paid extras beyond it. Do not regenerate the same model over and over, and report what was used.

Where things go:
- Everything in research/blender-test/ in the project repo, with a README like the motion test's: what was made, how to run it, what was MEASURED, what is UNKNOWN. Do not change research/motion-test/; copy what you need.
- Commit with Brandon as the author. Keep files under GitHub's 100 MiB limit; large Blender files and clips are delivered in the chat instead and the README says so.
- File names: <this chat's title without its stage tag> - Blender Test <number> - <what it is> - <resolution>. No two files share a name.

Statuses: delivered messages with the newest pictures attached, as house rules 2 to 7 say. A status is not a pause. At least: one when the first model exists (a plain picture of it), one with the step 3 side-by-side at game size, and the final one. If the copy of the motion test can be hosted, give its live address with the screenshots (house rule 5a).

The final message carries, attached: the side-by-side in the same scene (painted knight and Blender knight) at 1280x720 and at phone size (the motion test's tools/shot.mjs takes --size=844x390); a grid of all eight directions by every gallop frame, once plain and once with the armour change and both mutation parts on; a short clip of the knight galloping and turning through all eight directions in the scene; the comparison of the two camera angles; the second-edit before and after. In words: the four answers, the clock times, render time per frame, what was spent, what had to be fixed by hand, and what is still UNKNOWN. Do not recommend a production plan; Brandon decides with Project Planner what follows.

Limits: Brandon has stated no time limit, no round limit and no spending amount for this test. Put none in his name. Say in your first status how long you expect it to take and where you would stop and show him, so he can change that.

Not part of this test: the other mounts, the 20 rider looks, enemies, bosses, any change to the game's engine, any sound, anything for the stores.
```
