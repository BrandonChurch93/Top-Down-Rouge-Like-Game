// Sent to the page by value: no references to the checker's scope.
/** @param {{listed: string[], seen: string[]} | null} control */
export const nextFile = (_own, files, wide, control = null) => {
  const entries = performance.getEntriesByType('resource');
  if (entries.length <= files) return false;
  if (control === null) return (document.querySelector('#boot i')?.getBoundingClientRect().width ?? 0) >= wide + 1;
  return document.querySelector('#boot') === null && entries.some((e) =>
    control.listed.includes(e.name) && !control.seen.includes(e.name) && e.responseStatus === 200 && e.decodedBodySize > 0);
};
