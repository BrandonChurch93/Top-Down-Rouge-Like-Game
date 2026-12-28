/** The land wait is the same message on Title and Loadout. Never round an incomplete load up to 100%. */
export const WAIT_WORDS = 'menu.wait.land';
export const pctOf = (share: number): number => Math.floor(Math.max(0, Math.min(1, share)) * 100);
