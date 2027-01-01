// Small DOM helpers shared by every game.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // only ever used with artwork from our own code
    else if (k in el && !['list', 'role'].includes(k) && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter(k => k !== null && k !== undefined && k !== false));
  return el;
}
let live;
export function announce(text) { live ||= document.getElementById('live'); if (live) { live.textContent = ''; requestAnimationFrame(() => (live.textContent = text)); } }
export function toast(...content) {
  const box = document.getElementById('toasts'), t = h('div', { class: 'toast' }, content);
  box.replaceChildren(t); // one at a time
  setTimeout(() => t.remove(), 3200);
}
/** A bottom sheet built on <dialog>, which handles focus and the Escape key. */
export function sheet(title, build, { onclose, closable = true } = {}) {
  const d = h('dialog', { class: 'sheet', 'aria-label': title });
  let result;
  const close = r => { result = r; d.close(); };
  d.append(h('div', { class: 'sheet-in' },
    h('header', {}, h('h2', { tabindex: '-1', autofocus: true }, title), closable && h('button', { class: 'round', 'aria-label': 'Close', onclick: () => close() }, icon('close'))),
    build(close)));
  d.addEventListener('close', () => { d.remove(); onclose?.(result); });
  d.addEventListener('cancel', e => { if (!closable) e.preventDefault(); });
  d.addEventListener('click', e => { if (e.target === d && closable) close(); });
  document.body.append(d); d.showModal();
  return close;
}
const P = {
  close: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 010 10h-2', hint: 'M9 18h6M10 21h4M8.5 14.5a6 6 0 117 0c-.6.6-1 1.3-1 2.5h-5c0-1.2-.4-1.9-1-2.5z',
  again: 'M19 12a7 7 0 11-2.2-5.1M19 4v4h-4', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', check: 'M5 12.5l4.5 4.5L19 7.5', lock: 'M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z',
  pause: 'M9 5v14M15 5v14', home: 'M4 11.5L12 4.5l8 7M6.5 10v9.5h11V10',
  stats: 'M5 20V11M12 20V4M19 20v-6',
  next: 'M9 5l7 7-7 7', play: 'M8 5l11 7-11 7z', puzzle: 'M5 5h14v14H5zM5 12h14M12 5v14', day: 'M5 6h14v14H5zM5 10.5h14M9 3.5V8M15 3.5V8', you: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6',
};
export function icon(name) { const s = document.createElement('span'); s.className = 'icon'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[name]}"/></svg>`; return s; }
