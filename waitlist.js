// The email waitlist: one form near the bottom of each page, and a popup that phones see once.
// Sign-ups go to the Waitlist page of the Breezydot tracking sheet.
const URL_ = 'https://script.google.com/macros/s/AKfycbxlB9jVepMy61F93aCY6yXSj6T6vWUcJ5dFgEASbfflu6K3TxTB6r2UubEfLgEcrSyaRw/exec', KEY = 'breezydot-waitlist';
const store = { get: () => { try { return localStorage.getItem(KEY); } catch { return 'seen'; } }, set: v => { try { localStorage.setItem(KEY, v); } catch { /* private window */ } } };
const page = document.querySelector('[data-join]')?.dataset.join || 'Home page', phone = matchMedia('(max-width:860px)');
// The script only takes game names it knows. This one is always sent, and "from" says which page it really was.
async function send(email) {
  const o = { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ v: 1, join: { game: 'Spanworks', where: 'Website', email, from: page } }) };
  try { const r = await fetch(URL_, o); if (!r.ok) throw new Error('refused'); } catch (e) { if (e.message === 'refused') throw e; await fetch(URL_, { ...o, mode: 'no-cors' }); }
}
function wire(form, done) {
  const say = form.querySelector('[role=status]'), field = form.elements.email, button = form.querySelector('button');
  form.addEventListener('submit', async e => { e.preventDefault(); if (form.elements.site.value) return;
    const email = field.value.trim(); if (!/^[^\s@=+]+(\+[^\s@=]+)?@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say.textContent = 'That email address looks unfinished.'; field.focus(); return; }
    button.disabled = true; say.textContent = 'Sending.';
    try { await send(email); store.set('joined'); form.classList.add('sent'); say.textContent = 'You are on the list. Titi Carmen is also waiting.'; done?.(); }
    catch { button.disabled = false; say.textContent = 'That did not send. Check your connection and try again.'; } });
}
document.querySelectorAll('form.join').forEach(f => wire(f));
if (phone.matches && !store.get() && document.querySelector('form.join')) {
  const d = document.createElement('dialog'); d.className = 'pop'; d.setAttribute('aria-labelledby', 'popT');
  d.innerHTML = `<h2 id="popT">Want the apps too?</h2><p>You can play everything here. Leave your email and we will write when a game comes out on iPhone.</p>`;
  const f = document.querySelector('form.join').cloneNode(true); f.querySelectorAll('[id]').forEach(e => (e.id += '2')); f.querySelectorAll('[for]').forEach(e => (e.htmlFor += '2')); d.append(f);
  const no = document.createElement('button'); no.type = 'button'; no.className = 'no'; no.textContent = 'No thanks'; no.onclick = () => d.close(); d.append(no);
  wire(f, () => { no.textContent = 'Close'; });
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  let shown = false; const open = () => { if (shown || store.get() || document.hidden) return; shown = true; store.set('seen'); removeEventListener('scroll', far); document.body.append(d); d.showModal(); no.focus({ preventScroll: true }); };
  const far = () => { if (scrollY > innerHeight * .9) open(); }; addEventListener('scroll', far, { passive: true }); setTimeout(open, 12000);
}
