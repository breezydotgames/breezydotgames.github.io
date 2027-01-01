// The bridge to the iPhone and iPad app. Everything here does nothing in a browser.
const cap = () => globalThis.Capacitor;
export const isNative = () => !!cap()?.isNativePlatform?.() && !!cap().nativePromise;
export const call = (plugin, method, options = {}) => (isNative() ? cap().nativePromise(plugin, method, options).catch(() => null) : Promise.resolve(null));
/** Progress is also kept in the app's own storage, because iOS may clear web storage when space is short. */
export async function restoreSave(key) {
  if (!isNative()) return;
  try { if (localStorage.getItem(key)) return; const r = await call('Preferences', 'get', { key }); if (r?.value) localStorage.setItem(key, r.value); } catch { /* start fresh */ }
}
export function mirrorSave(save) { if (isNative()) save.watchers.add(data => call('Preferences', 'set', { key: save.key, value: JSON.stringify(data) })); }
/** Clock and battery colours that stay readable on our background, whatever the phone's own theme. */
export const statusBar = dark => call('SystemBars', 'setStyle', { style: dark ? 'DARK' : 'LIGHT' });
