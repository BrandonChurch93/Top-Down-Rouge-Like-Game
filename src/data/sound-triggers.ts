// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import soundTriggersJson from './sound-triggers.json';
import type { SoundCueId } from './sound';

// What fires each sound cue: for every cue of the plan's sound list (the music lines among them) its lines of
// trigger and key. A key's parts are joined by SOUND_KEY_JOIN; SOUND_KEY_ANY in a part stands for any.
export type SoundTriggerName =
  | "app.bestiaryReveal"
  | "app.chestShow"
  | "app.codex"
  | "app.destructiveConfirm"
  | "app.equip"
  | "app.evolveShow"
  | "app.focusMove"
  | "app.goldCount"
  | "app.landOpens"
  | "app.mountWon"
  | "app.newMark"
  | "app.notice"
  | "app.panelOpens"
  | "app.pause"
  | "app.press"
  | "app.purchase"
  | "app.readyMark"
  | "app.resultsLine"
  | "app.resume"
  | "app.saveFailed"
  | "app.screen"
  | "app.select"
  | "app.stablePick"
  | "app.taskDone"
  | "app.weaponRevealed"
  | "attackBeat"
  | "auraEnded"
  | "bossBeat"
  | "bossBeatEnded"
  | "bossEscaped"
  | "bossKilled"
  | "bossKilled.land"
  | "bossOpen"
  | "bossWarning"
  | "bossWarning.dread"
  | "bossWarning.land"
  | "bossWarning.lord"
  | "chestCollected"
  | "chestDropped"
  | "chestOpened"
  | "chestRedrawn"
  | "eliteArrived"
  | "eliteArrived.veteran"
  | "eliteReturned"
  | "eliteWithdrawn"
  | "enemyBeat"
  | "enemyHit.body"
  | "enemyHit.crit"
  | "enemyHit.form"
  | "enemyHit.guarded"
  | "enemyHit.smite"
  | "enemyHit.weapon"
  | "enemyKilled.body"
  | "enemyKilled.form"
  | "enemyKilled.weapon"
  | "enemySpawned.body"
  | "enemySpawned.form"
  | "evolved"
  | "fieldCleared"
  | "freezeEnded"
  | "fused"
  | "handOpened"
  | "handOpened.chain"
  | "handPicked"
  | "handSkipped"
  | "hazardEnded"
  | "hazardEnded.owner"
  | "itemDropped"
  | "lastGone.body"
  | "lastGone.form"
  | "levelGoesOn.land"
  | "lordKilled"
  | "lordPhase"
  | "lordRingLocked"
  | "lordWarning"
  | "mutationStage"
  | "pickupCollected"
  | "pickupCollected.size"
  | "propBroken"
  | "revivePrompt"
  | "revived"
  | "riderBumped"
  | "riderBumped.land"
  | "riderHealed"
  | "riderHit"
  | "riderMoved"
  | "riderMoved.mount"
  | "riderTurned"
  | "ringFell"
  | "ringLocked"
  | "ringLocked.land"
  | "ringLocked.lord"
  | "runBegins"
  | "runBegins.land"
  | "runEnded"
  | "runEnded.mount"
  | "runnerBeat"
  | "runnerEscaped"
  | "scene.propInView"
  | "scene.propOutOfView"
  | "statusLaid"
  | "toolUsed"
  | "weaponCarried"
  | "weaponFired"
  | "weaponFired.last"
  | "weaponLaidDown";
/** Who tells the trigger: the rules' events of today, the asks of CONTRACT 3, the app, the scene. */
export type SoundTriggerSource =
  | "app"
  | "contract3"
  | "rules"
  | "scene";
export interface SoundTrigger { name: SoundTriggerName; source: SoundTriggerSource; event?: string; key: string }
export interface SoundTriggerLine { trigger: SoundTriggerName; key: string }
export interface SoundTriggers {
  any: string; join: string; triggers: SoundTrigger[]; cues: Record<SoundCueId, SoundTriggerLine[]>; loose: SoundCueId[];
  counts: { cues: number; music: number; lines: number; loose: number; byTrigger: Record<string, number>; bySource: Record<string, number>; mapRows: number; mapMemberRows: number; mapRowsWithoutCue: number; unresolved: number };
}
export const soundTriggers = soundTriggersJson as unknown as SoundTriggers;
export const SOUND_KEY_ANY: string = /* @__PURE__ */ (() => soundTriggersJson.any)();
export const SOUND_KEY_JOIN: string = /* @__PURE__ */ (() => soundTriggersJson.join)();
/** The lines of one cue. Throws when the plan's sound list holds no such cue. */
export function soundTriggerLines(cue: string): SoundTriggerLine[] {
  const lines = (soundTriggers.cues as Record<string, SoundTriggerLine[]>)[cue];
  if (!lines) throw new Error('the sound triggers hold no cue ' + cue);
  return lines;
}
/** One trigger by its name. Throws when the list holds no such trigger. */
export function soundTrigger(name: string): SoundTrigger {
  const t = soundTriggers.triggers.find((x) => x.name === name);
  if (!t) throw new Error('the sound triggers hold no trigger ' + name);
  return t;
}
/** Whether a cue's moment is keyed by its own words (no beat of an attack, no event of the rules names it yet). */
export function soundCueIsLoose(cue: string): boolean { return (soundTriggers.loose as string[]).includes(cue); }
