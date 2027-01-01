// iPhone app only: keeps a copy of the save in the player's own iCloud, so a new phone or an iPad picks up where they left off.
// No account, no server. Does nothing in a browser, or if the player is signed out of iCloud. The native half is native/ICloudPlugin.swift.
import { isNative, call } from './native.js';
export function iCloudCopy(save, onChange, waits = [0, 3000, 12000]) {
  if (!isNative()) return null;
  let last = '', timer = 0;
  const pull = async () => {
    const r = await call('ICloud', 'get', { key: save.key }); if (!r?.value || r.value === last) return;
    const before = JSON.stringify(save.data); try { save.absorb(JSON.parse(r.value)); } catch { return; } // combines both copies; the furthest progress wins
    last = r.value; if (JSON.stringify(save.data) !== before) onChange?.();
  };
  const push = async () => { clearTimeout(timer); timer = 0; await pull(); const next = JSON.stringify(save.data); if (next === last) return; if (await call('ICloud', 'set', { key: save.key, value: next })) last = next; };
  save.watchers.add(() => { if (!timer) timer = setTimeout(push, 2000); });
  document.addEventListener('visibilitychange', () => (document.hidden ? push() : pull()));
  waits.forEach(ms => setTimeout(pull, ms)); // on a new phone iCloud can take a few seconds to deliver
  return { push, pull };
}
