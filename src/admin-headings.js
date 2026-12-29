const texts = [
  ['Back to Website', 'back'],
  ['Admin Workspace', 'badge'],
  ['Trance Events Control Hub', 'title'],
  ['Manage services', 'desc'],
  ['Local Preview Mode', 'note-title'],
  ['Firebase is not configured', 'note-text'],
  ['Sign in to manage', 'signin'],
  ['Authorized team members', 'auth'],
];

const clean = (s) => s.replace(/\s+/g, '').toLowerCase();
const starts = (el, t) => clean(el.textContent).startsWith(clean(t));

function mark(el, name) {
  const root = document.getElementById('root');
  el.dataset.al = name;
  for (let p = el.parentElement; p && p !== root; p = p.parentElement) p.dataset.alWrap = '';
}

function run() {
  const root = document.getElementById('root');
  const pass = root && root.querySelector('input + button');
  const isLogin = !!pass && root.textContent.includes('Sign in to manage');
  document.documentElement.toggleAttribute('data-al-login', isLogin);
  if (!isLogin) return;

  let form = root.querySelector('form');
  if (!form) {
    form = pass.parentElement;
    while (form.parentElement !== root && !form.querySelector('input[type="email"]')) form = form.parentElement;
  }
  mark(form, 'form');

  const all = [...root.querySelectorAll('*')];
  texts.forEach(([text, name]) => {
    // deepest element that holds this text, even if it also holds an icon
    const el = all.find((e) => !e.closest('[data-al="form"]') && starts(e, text) && ![...e.children].some((c) => starts(c, text)));
    if (!el) return;
    const box = el.parentElement;
    const small = !box.querySelector('h1, h2, form, input');
    if (name === 'back') mark(el.closest('a, button') || el, name);
    else if (name === 'badge') mark(!el.querySelector('svg') && small && box.querySelector('svg') ? box : el, name);
    else if (name === 'note-title' && small) mark(box, 'note');
    else if (name === 'note-text' && el.closest('[data-al="note"]')) return;
    else mark(el, name);
    if (name === 'title' && !el.querySelector('[data-al-hl]')) el.innerHTML = 'Trance Events <span data-al-hl>Control Hub</span>';
  });
}

new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
run();
