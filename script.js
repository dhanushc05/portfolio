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
