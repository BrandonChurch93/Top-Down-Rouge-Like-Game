// Only the offline data compiler and its tests need original source documents.
// Keep their logical names stable in the game data and in saved provenance.
export const ARCHIVE = 'archive/pre-mvp/';

/** @param {string} file */
export function sourcePath(file) {
  return /^(?:kit\/|game-plan\/(?:LEAD-|rulings\/))/.test(file)
    ? ARCHIVE + file
    : file;
}
