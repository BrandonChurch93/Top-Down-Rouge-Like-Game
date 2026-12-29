/** The same play package can be served by the Mac launcher or a remote host. */
export function onLoopback(): boolean {
  if (typeof location === 'undefined') return false;
  const host = location.hostname;
  return host === 'localhost' || host === '[::1]' || /^127(?:\.\d{1,3}){3}$/.test(host);
}
