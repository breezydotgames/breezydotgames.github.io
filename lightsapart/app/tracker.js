// Anonymous play data for the breezydot tracking sheet. Does nothing at all until data-url is filled in on its script tag.
(() => {
  const tag = document.currentScript, D = tag?.dataset || {}, URL_ = /claude/.test(location.hostname) ? '' : D.url || '', none = () => {};
  if (!URL_) { window.Track = { on: false, agreed: false, agree: none, start: none, win: none, fail: none, hint: none, share: none, join: none }; return; }
  const KEY = 'breezydot-track:' + D.game, HALF = 30 * 60e3, rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const day = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const app = !!window.Capacitor?.isNativePlatform?.() || location.protocol === 'capacitor:';
  let zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* unknown */ }
  const ask = /^(Europe\/|Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)|Asia\/Nicosia|Asia\/Famagusta)/.test(zone); // there, off until the player turns it on
  let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* first time, or storage is blocked */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* counted for this visit only */ } };
  if (!Array.isArray(S.wait)) S.wait = []; if (S.yes === undefined) S.yes = !ask;
  let V, seen = Date.now(), lastSent = '';
  const clean = s => String(s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  function from() {
    if (app) return 'App';
    const q = clean(new URLSearchParams(location.search).get('from')); if (q) return q;
    let r = ''; try { r = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch { /* typed in or opened from an app */ }
    return r && r !== location.hostname ? r.slice(0, 40) : 'Direct';
  }
  function visit() {
    const now = Date.now(); if (!S.yes) { V = { visit: '', at: now, last: now, day: 0, ms: 0, hints: 0, shares: 0, errors: 0, error: '', stop: '', levels: {} }; return; } if (!S.id) S.id = rid(); if (!S.first) S.first = now; if (!S.from) S.from = from();
    if (S.v && now - S.v.last < HALF) { V = S.v; return; }
    if (S.v) queue(S.v);
    V = S.v = { visit: rid(), at: now, last: now, day: Math.max(0, day(now) - day(S.first)), ms: 0, hints: 0, shares: 0, errors: 0, error: '', stop: '', levels: {} }; keep();
  }
  // Time counts while someone is really playing: a gap longer than a minute without a touch adds one minute at most.
  function touch() { const now = Date.now(); if (now - V.last >= HALF) visit(); const add = Math.min(6e4, Math.max(0, now - seen)); if (!document.hidden) { V.ms += add; const l = V.levels[V.now]; if (l?.open) l.ms += add; } seen = V.last = now; }
  const min = ms => Math.round(ms / 6e3) / 10;
  function pack(v) {
    const L = Object.entries(v.levels);
    return { game: D.game, where: app ? 'App' : 'Website', player: S.id, visit: v.visit, at: v.at, day: v.day, from: S.from, version: D.version || '', language: (navigator.language || '').slice(0, 10),
      device: /iPad|Tablet/i.test(navigator.userAgent) ? 'Tablet' : /iPhone|Android|Mobi/i.test(navigator.userAgent) ? 'Phone' : 'Computer', minutes: min(v.ms), hints: v.hints, shares: v.shares, errors: v.errors, error: v.error, stop: v.stop,
      levels: L.slice(-60).map(([name, l]) => ({ name, order: l.order, tries: l.tries, won: l.won, fails: l.fails, hints: l.hints, minutes: min(l.ms), stars: l.stars })) };
  }
  function queue(v) { S.wait = S.wait.filter(x => x.visit !== v.visit).concat(pack(v)).slice(-20); }
  let busy = false;
  async function send() {
    if (!S.yes || busy) return; touch(); const now = JSON.stringify(pack(V)); if (now !== lastSent) queue(V); keep(); if (!S.wait.length || navigator.onLine === false) return;
    busy = true; const batch = S.wait.slice(), body = JSON.stringify({ v: 1, visits: batch });
    try { await fetch(URL_, { method: 'POST', mode: 'no-cors', keepalive: body.length < 6e4, headers: { 'Content-Type': 'text/plain' }, body }); const ids = new Set(batch.map(x => JSON.stringify(x))); S.wait = S.wait.filter(x => !ids.has(JSON.stringify(x))); lastSent = now; keep(); } catch { /* offline: tried again next time */ }
    busy = false;
  }
  const lev = (name, order) => (V.levels[name] ||= { order: order ?? 999, tries: 0, won: 0, fails: 0, hints: 0, ms: 0, stars: 0, open: 0 });
  const safe = f => (...a) => { try { if (S.yes) { touch(); f(...a); keep(); } } catch { /* tracking never breaks a game */ } };
  window.Track = {
    on: true, get agreed() { return S.yes; },
    agree(yes) { S.yes = !!yes; if (!yes) { S.wait = []; delete S.v; delete S.id; delete S.first; delete S.from; } visit(); keep(); paint(); if (yes) send(); },
    start: safe((name, order) => { name = String(name).slice(0, 40); const l = lev(name, order); V.now = name; V.stop = name; if (!l.open) { l.open = 1; l.tries++; } }), // going back to a level you are still on is not a new try
    win: safe(o => { const l = V.levels[V.now]; if (!l) return; if (!l.open) l.tries++; l.open = 0; l.won = 1; l.stars = Math.max(l.stars, o?.stars || 0); V.stop = ''; }),
    fail: safe(() => { const l = V.levels[V.now]; if (!l) return; if (!l.open) l.tries++; l.open = 0; l.fails++; V.stop = V.now; }),
    hint: safe(() => { V.hints++; const l = V.levels[V.now]; if (l) l.hints++; }),
    share: safe(() => { V.shares++; }),
    join(email) { return fetch(URL_, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ v: 1, join: { game: D.game, where: app ? 'App' : 'Website', email: String(email).slice(0, 200), from: S.from } }) }); },
  };
  function paint() {
    document.querySelectorAll('[data-track]').forEach(e => (e.hidden = false)); document.querySelectorAll('[data-untrack]').forEach(e => (e.hidden = true));
    document.querySelectorAll('[data-track-switch]').forEach(b => { b.hidden = false; b.setAttribute('aria-checked', S.yes); b.onclick = () => window.Track.agree(!S.yes); });
  }
  const oops = m => { if (!S.yes || !m || /^Script error/.test(m) || /ResizeObserver/.test(m)) return; V.errors++; V.error = String(m).slice(0, 140); keep(); };
  addEventListener('error', e => { if (e.message) oops(`${e.message} (${String(e.filename || '').split('/').pop().split('?')[0]}:${e.lineno || 0})`); });
  addEventListener('unhandledrejection', e => { if (e.reason?.name !== 'AbortError') oops(e.reason?.message || e.reason); });
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { if (S.yes) touch(); }, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { const now = Date.now(); if (S.yes) { const add = Math.min(6e4, now - seen); V.ms += add; const l = V.levels[V.now]; if (l?.open) l.ms += add; } seen = now; send(); } else { seen = Date.now(); if (S.yes && seen - V.last >= HALF) visit(); } });
  addEventListener('pagehide', () => send()); addEventListener('online', () => send()); setInterval(() => { if (!document.hidden) send(); }, 5 * 60e3);
  visit(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  setTimeout(send, 4000);
})();
