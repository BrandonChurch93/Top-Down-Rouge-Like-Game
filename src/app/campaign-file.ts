import { decodeCode } from './save/export-code';
import { readSaveRules } from './save/numbers';

// Files carry the same account-only text as Copy. Never import on selection.
// An account with thousands of repeated rides can exceed a megabyte.
// Bound both directions alike so our downloads can always be reopened.
export const BACKUP_LIMIT = 4 * 1024 * 1024;

// Don't put unrelated clipboard or file contents into a save field. Continue
// still uses the game's own preview, including version and ownership checks.
export function campaignText(raw: string): string {
  if (!raw || raw.length > BACKUP_LIMIT) return '';
  const text = raw.replace(/\s+/g, '');
  const rules = readSaveRules();
  if (!text.startsWith(rules.codePrefix + rules.codeMark)) return '';
  try { return decodeCode(text, rules).ok ? text : ''; }
  catch { return ''; }
}

// A click can request a download but can't tell if the player kept the file.
export function downloadCampaign(code: string, parent: HTMLElement): boolean {
  const link = document.createElement('a');
  if (!('download' in link) || !code || code.length > BACKUP_LIMIT) return false;
  let url: string | undefined;
  try {
    url = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
    link.href = url;
    link.download = 'Dusk-Knight-campaign.txt';
    link.hidden = true;
    parent.append(link);
    link.click();
    return true;
  } catch {
    return false;
  } finally {
    link.remove();
    // Some browsers resolve the URL after the initiating click has returned.
    if (url) setTimeout(URL.revokeObjectURL.bind(URL), 30_000, url);
  }
}
