// Mark JS as available so reveal animations only run when scripts work
document.documentElement.classList.add('js');

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Footer year
$('#yr').textContent = new Date().getFullYear();

// Mobile menu toggle
const burger = $('#burger'), menu = $('#menu');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
$$('#menu a').forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}));
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.classList.remove('open'); });

// Scroll reveal
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => io.observe(el));

// Active nav link highlighting
const links = $$('#menu a');
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => spy.observe(s));

// Back-to-top button
const topBtn = $('#top');
window.addEventListener('scroll', () => topBtn.classList.toggle('show', window.scrollY > 500), { passive: true });
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Contact form: validation, then opens the visitor's email app (no backend needed)
const form = $('#form'), status = $('#status');
const rules = {
  name: v => v.trim().length >= 2 || 'Enter your name (at least 2 characters).',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
  subject: v => v.trim().length >= 3 || 'Enter a subject (at least 3 characters).',
  message: v => v.trim().length >= 10 || 'Write a message of at least 10 characters.'
};
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  for (const [id, check] of Object.entries(rules)) {
    const field = $('#' + id), res = check(field.value);
    $('#e-' + id).textContent = res === true ? '' : res;
    field.classList.toggle('bad', res !== true);
    if (res !== true) ok = false;
  }
  if (!ok) { status.textContent = 'Please fix the highlighted fields.'; return; }
  const body = `${$('#message').value}\n\nFrom: ${$('#name').value} (${$('#email').value})`;
  window.location.href = `mailto:dhanushc1005@gmail.com?subject=${encodeURIComponent($('#subject').value)}&body=${encodeURIComponent(body)}`;
  status.textContent = 'Opening your email app…';
});


/* ===================== EXTRA EFFECTS ===================== */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1) Scroll progress bar at the top of the page
const bar = document.createElement('div');
bar.className = 'progress';
document.body.append(bar);
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
}, { passive: true });

// 2) Typing effect on the hero role (edit the words below)
const roleEl = $('.hero h2');
const roles = ['Data Analyst', 'Python Backend Developer', 'Power BI Dashboard Builder'];
if (roleEl && !reduce) {
  roleEl.textContent = '';
  const text = document.createElement('span');
  const caret = document.createElement('span');
  caret.className = 'cursor';
  caret.setAttribute('aria-hidden', 'true');
  roleEl.append(text, caret);
  let r = 0, i = 0, deleting = false;
  (function type() {
    const word = roles[r];
    i += deleting ? -1 : 1;
    text.textContent = word.slice(0, i);
    let delay = deleting ? 40 : 85;
    if (!deleting && i === word.length) { deleting = true; delay = 1600; }
    else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 400; }
    setTimeout(type, delay);
  })();
}

// 3) Cursor spotlight + 3D tilt on project cards (mouse devices only)
if (matchMedia('(hover: hover)').matches && !reduce) {
  const glow = document.createElement('div');
  glow.className = 'glow';
  document.body.append(glow);
  window.addEventListener('mousemove', e => {
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  }, { passive: true });

  $$('.project').forEach(card => {
    card.addEventListener('mousemove', e => {
      const b = card.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

// 4) Color theme picker (remembers the choice in the browser)
const themes = {
  Sunset:  ['#ff6b4a', '#ff3d8b', '#ffc857'],
  Ocean:   ['#0ea5e9', '#6366f1', '#f472b6'],
  Emerald: ['#10b981', '#22d3ee', '#fbbf24'],
  Violet:  ['#8b5cf6', '#ec4899', '#38e0c8']
};
const picker = document.createElement('div');
picker.className = 'themes';
picker.setAttribute('role', 'group');
picker.setAttribute('aria-label', 'Color theme');
function applyTheme(name) {
  const [a, b, c] = themes[name];
  const root = document.documentElement.style;
  root.setProperty('--accent', a); root.setProperty('--accent2', b); root.setProperty('--accent3', c);
  $$('button', picker).forEach(btn => btn.setAttribute('aria-pressed', btn.title === name));
  try { localStorage.setItem('theme', name); } catch (e) { /* storage blocked: ignore */ }
}
Object.entries(themes).forEach(([name, [a, b]]) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.title = name;
  btn.setAttribute('aria-label', name + ' theme');
  btn.style.background = `linear-gradient(135deg, ${a}, ${b})`;
  btn.addEventListener('click', () => applyTheme(name));
  picker.append(btn);
});
document.body.append(picker);
let saved = 'Sunset';
try { saved = localStorage.getItem('theme') || 'Sunset'; } catch (e) { /* ignore */ }
applyTheme(themes[saved] ? saved : 'Sunset');
