/** Six-digit device codes, the same in every Breezy Dot game. The phone's progress is kept online under its own code.
 *  Storage: the page's own database on claude.ai, or window.BREEZY_CODES (same doc().get/set/delete calls) in an app or on your own site. */
export function deviceCodes(game, pack) {
  const KEY = 'breezydot.code.' + game; let mine = '', last = '', db = null, job = null; try { mine = localStorage.getItem(KEY) || ''; } catch { /* a new code each visit */ }
  const inTime = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('offline')), 12000))]);
  const doc = async c => { db ||= window.BREEZY_CODES || (await inTime(window.claude.use('db'))); if (!db) throw new Error('offline'); return db.doc('codes/' + c); };
  const read = async c => { const s = await inTime((await doc(c)).get()); if (!s.exists && s.metadata?.fromCache) throw new Error('offline'); return s.exists ? s.data() : null; };
  const send = async c => { const next = pack(); if (next === last) return; await inTime((await doc(c)).set({ game, save: next, at: Date.now() })); last = next; };
  const make = async () => {
    if (mine) { await send(mine); return mine; }
    for (let k = 0; k < 10; k++) { const c = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); if (await read(c)) continue; await send(c); mine = c; try { localStorage.setItem(KEY, c); } catch { /* still works this visit */ } return c; }
    throw new Error('offline');
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && mine) send(mine).catch(() => {}); });
  return {
    ready: () => !!(window.BREEZY_CODES || window.claude?.use),
    /** Fill the help text under the box with this phone's code. */
    async help(el) {
      el.textContent = 'Getting this phone’s code…';
      try { const c = await (job ||= make().finally(() => (job = null))), b = document.createElement('b'); b.textContent = c.slice(0, 3) + ' ' + c.slice(3); el.replaceChildren('This phone’s code is ', b, '. Enter it on your other phone.'); } catch { el.textContent = 'Connect to the internet to see this phone’s code.'; }
    },
    /** Progress saved under a code from another phone. Throws words the player can read. */
    async take(text) {
      const c = text.replace(/\D/g, ''); if (c.length !== 6) throw new Error('A code has 6 digits.'); if (c === mine) throw new Error('That is this phone’s own code.');
      let d; try { d = await read(c); } catch { throw new Error('No connection. Try again in a moment.'); } if (!d || d.game !== game || typeof d.save !== 'string') throw new Error('No progress found for that code.'); return d.save;
    },
    async forget() { const c = mine; mine = last = ''; try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } if (c && this.ready()) try { await (await doc(c)).delete(); } catch { /* offline */ } },
  };
}
