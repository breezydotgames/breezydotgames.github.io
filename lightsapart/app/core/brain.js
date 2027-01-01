// Runs heavy thinking in a background worker, and falls back to the main thread if there is none.
export class Brain {
  constructor(url, load, idleMs = 20000) { Object.assign(this, { url, load, idleMs }); this.jobs = new Map(); this.n = 0; this.broken = false; }
  start() {
    if (this.worker || this.broken) return;
    try {
      this.worker = new Worker(this.url, { type: 'module' });
      this.worker.onmessage = ({ data }) => { const j = this.jobs.get(data.id); if (!j) return; this.jobs.delete(data.id); clearTimeout(j.timer); data.error ? j.fail(new Error(data.error)) : j.done(data.result); this.rest(); };
      this.worker.onerror = () => this.fallback();
    } catch { this.fallback(); }
  }
  fallback() { this.broken = true; this.worker?.terminate(); this.worker = null; for (const [id, j] of this.jobs) { this.jobs.delete(id); clearTimeout(j.timer); this.local(j.type, j.args).then(j.done, j.fail); } }
  async local(type, args) { const m = await this.load(); return m.handle(type, args); }
  rest() { clearTimeout(this.idle); if (!this.jobs.size) this.idle = setTimeout(() => { this.worker?.terminate(); this.worker = null; }, this.idleMs); }
  ask(type, args) {
    clearTimeout(this.idle); this.start();
    if (this.broken) return this.local(type, args);
    return new Promise((done, fail) => {
      const id = ++this.n, timer = setTimeout(() => { if (this.jobs.has(id)) this.fallback(); }, 5000);
      this.jobs.set(id, { type, args, done, fail, timer }); this.worker.postMessage({ id, type, args });
    });
  }
}
