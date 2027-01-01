// Analytics, ads and purchases. Games talk to these; providers are swapped in per store or site.
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shiftDay = (key, n) => { const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + n); return localDay(d); };

/** Events must be declared up front as { name: [allowed fields] }. Anything else is dropped. */
export class Analytics {
  constructor({ schema, allowed = () => false, provider = null, limit = 200 }) { Object.assign(this, { schema, allowed, provider, limit }); this.queue = []; this.recent = []; this.sending = false; }
  track(name, props = {}) {
    const fields = this.schema[name]; if (!fields) return false;
    const clean = {};
    for (const f of fields) if (['string', 'number', 'boolean'].includes(typeof props[f])) clean[f] = typeof props[f] === 'string' ? props[f].slice(0, 40) : props[f];
    const e = { name, ...clean };
    this.recent.unshift(e); this.recent.length = Math.min(this.recent.length, 30);
    if (!this.allowed() || !this.provider) return false;
    this.queue.push(e); if (this.queue.length > this.limit) this.queue.shift();
    return true;
  }
  async flush() { // batched, so the radio wakes once instead of once per event
    if (this.sending || !this.provider || !this.queue.length) return;
    if (!this.allowed()) { this.queue.length = 0; return; }
    this.sending = true; const batch = this.queue.splice(0);
    try { await this.provider.send(batch); } catch { this.queue = batch.concat(this.queue).slice(-this.limit); }
    this.sending = false;
  }
}

export const AD_RULES = { graceMatches: 5, everyMatches: 4, gapMs: 4 * 60e3, perDay: 6 };
/** Decides when an ad may appear. Ads are only ever offered at 'break' (after a result is closed). */
export class Ads {
  constructor({ state, adFree = () => false, provider = null, rules = AD_RULES, now = Date.now }) { Object.assign(this, { state, adFree, provider, rules, now }); }
  matchEnded() { const s = this.state(); s.played++; s.since++; }
  canShow(place) {
    const s = this.state(), r = this.rules, day = localDay(new Date(this.now()));
    if (!this.provider || this.adFree() || place !== 'break') return false;
    if (s.played < r.graceMatches || s.since < r.everyMatches) return false;
    if (this.now() - s.last < r.gapMs) return false;
    return !(s.day === day && s.today >= r.perDay);
  }
  async show(place) {
    if (!this.canShow(place)) return false;
    let ok = false; try { ok = await this.provider.show(place); } catch { ok = false; }
    if (!ok) return false; // a missing ad never blocks play
    const s = this.state(), day = localDay(new Date(this.now()));
    s.today = s.day === day ? s.today + 1 : 1; s.day = day; s.last = this.now(); s.since = 0;
    return true;
  }
}
/** One-time purchases. The entitlement is stored locally so it works offline. */
export class Billing {
  constructor({ owned, products, provider = null, onChange = () => {} }) { Object.assign(this, { owned, products, provider, onChange }); }
  get available() { return !!this.provider; }
  has(id) { return !!this.owned()[id]; }
  async buy(id) {
    if (!this.products[id]) throw new Error('Unknown product');
    if (this.has(id)) return 'owned'; if (!this.provider) return 'unavailable';
    let r; try { r = await this.provider.buy(id); } catch { return 'failed'; }
    if (r !== 'bought') return r || 'failed';
    this.owned()[id] = true; this.onChange(); return 'bought';
  }
  async restore() {
    if (!this.provider) return 0; let n = 0;
    for (const id of await this.provider.restore()) if (this.products[id] && !this.has(id)) { this.owned()[id] = true; n++; }
    if (n) this.onChange(); return n;
  }
}
/** Achievements are plain rules: { id, title, how, test(facts), goal?, now?(facts) }. */
export class Achievements {
  constructor({ list, earned }) { this.list = list; this.earned = earned; }
  check(facts) { const e = this.earned(), fresh = this.list.filter(a => !e[a.id] && a.test(facts)); fresh.forEach(a => (e[a.id] = localDay())); return fresh; }
}
/** done: { 'YYYY-MM-DD': { onDay: true } }. A streak stays alive until the end of the next day. */
export function streaks(done, today = localDay()) {
  const on = k => !!done[k]?.onDay;
  let current = 0, k = on(today) ? today : shiftDay(today, -1);
  while (on(k)) { current++; k = shiftDay(k, -1); }
  let best = 0, run = 0, prev = null;
  for (const d of Object.keys(done).filter(on).sort()) { run = prev && shiftDay(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { current, best, today: on(today) };
}
