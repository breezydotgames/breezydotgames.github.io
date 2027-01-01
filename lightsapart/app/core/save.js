// Automatic saving with a backup copy, versioned migrations and a portable backup code.
export function memoryStore() { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; }
export function browserStore() {
  try { const s = globalThis.localStorage; s.setItem('__t', '1'); s.removeItem('__t'); return s; } catch { return null; }
}
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
export function fill(value, defaults) { // add anything missing, and replace values of the wrong kind
  if (!isObj(defaults)) return value === undefined || value === null ? defaults : (defaults !== null && (typeof value !== typeof defaults || Array.isArray(value) !== Array.isArray(defaults))) ? defaults : value;
  const out = isObj(value) ? { ...value } : {};
  for (const k of Object.keys(defaults)) out[k] = fill(out[k], structuredClone(defaults[k]));
  return out;
}
export class Save {
  constructor({ key, version, defaults, migrations = {}, merge, store }) {
    Object.assign(this, { key, version, defaults, migrations, mergeFn: merge });
    const real = store === undefined ? browserStore() : store;
    this.lasting = !!real; this.store = real || memoryStore();
    this.watchers = new Set(); this.timer = 0; this.recovered = false;
    this.data = this.read();
  }
  read() {
    for (const k of [this.key, this.key + '.bak']) {
      try { const raw = this.store.getItem(k); if (raw) { const d = this.accept(JSON.parse(raw)); if (k !== this.key) this.recovered = true; return d; } } catch { /* try the backup */ }
    }
    return fill({ v: this.version }, this.defaults);
  }
  accept(d) {
    if (!isObj(d) || !Number.isInteger(d.v) || d.v > this.version) throw new Error('Unreadable save');
    while (d.v < this.version) { d = (this.migrations[d.v] || (x => x))(d); d.v++; }
    return fill(d, this.defaults);
  }
  touch() { this.data.at = Date.now(); if (!this.timer) this.timer = setTimeout(() => this.flush(), 120); }
  flush() {
    clearTimeout(this.timer); this.timer = 0;
    const next = JSON.stringify(this.data);
    try {
      const prev = this.store.getItem(this.key);
      if (prev === next) return true;
      if (prev && this.valid(prev)) this.store.setItem(this.key + '.bak', prev);
      this.store.setItem(this.key, next);
    } catch { this.lasting = false; return false; }
    this.watchers.forEach(f => f(this.data));
    return true;
  }
  valid(raw) { try { return isObj(JSON.parse(raw)); } catch { return false; } }
  /** Combine with a copy from elsewhere; nothing earned is ever lost. */
  absorb(other) { this.data = fill(this.mergeFn(this.data, this.accept(structuredClone(other))), this.defaults); this.flush(); }
  reset() { const epoch = (this.data.epoch || 0) + 1; this.data = fill({ v: this.version, epoch, at: Date.now() }, this.defaults); this.flush(); }
  exportCode() { const b = new TextEncoder().encode(JSON.stringify(this.data)); let s = ''; b.forEach(x => (s += String.fromCharCode(x))); return btoa(s); }
  importCode(code) { const s = atob(code.trim()); const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); if (!isObj(d)) throw new Error('Not a backup'); d.epoch = this.data.epoch; this.absorb(d); } // pasting a code is deliberate, so it works even after an erase
}
/** Private copy per signed-in person when the page runs on claude.ai. Silent everywhere else. */
export async function cloudCopy(save, id, onChange) {
  try {
    const c = globalThis.claude; if (!c?.use) return null;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    const me = db && user && (await user.id()); if (!me) return null;
    const doc = db.doc(`data/users/${me}/${id}`), snap = await doc.get();
    if (snap.metadata?.fromCache) return null; // never write over something not yet read
    if (snap.exists) { const before = JSON.stringify(save.data); try { save.absorb(JSON.parse(snap.data().save)); } catch { return null; } if (JSON.stringify(save.data) !== before) onChange?.(); }
    let last = snap.exists ? snap.data().save : '', busy = false, timer = 0;
    const push = async () => {
      timer = 0; if (busy) return later();
      const next = JSON.stringify(save.data); if (next === last) return;
      busy = true; try {
        const now = await doc.get(), theirs = now.exists && !now.metadata?.fromCache ? now.data().save : last;
        if (theirs && theirs !== last) { save.absorb(JSON.parse(theirs)); onChange?.(); } // another device saved meanwhile: combine, never overwrite
        const all = JSON.stringify(save.data); await doc.set({ save: all, at: Date.now() }); last = all;
      } catch { /* the device copy is safe */ } busy = false;
    };
    const later = () => { if (!timer) timer = setTimeout(push, 4000); };
    save.watchers.add(later); later();
    return { push };
  } catch { return null; }
}
