/* script.js - menu, scroll reveal, form, back-to-top, project card tilt */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.add('js');

  /* Footer year */
  $('#yr').textContent = new Date().getFullYear();

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Scroll reveal, with a fallback so content never stays hidden */
  const reveals = $$('.reveal');
  const showAll = () => reveals.forEach(el => el.classList.add('in'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: .12 });
    reveals.forEach(el => io.observe(el));
    setTimeout(showAll, 4000);
  } else showAll();

  /* Highlight the nav link of the section in view */
  const links = $$('#menu a');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  }

  /* Back-to-top button */
  const top = $('#top');
  addEventListener('scroll', () => top.classList.toggle('show', scrollY > 500), { passive: true });
  top.addEventListener('click', () => scrollTo({ top: 0 }));

  /* Tilt on project cards (other cards are handled in 3d.js) */
  if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.card.project').forEach(el => {
      el.addEventListener('pointermove', e => {
        const b = el.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        el.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* Contact form: validate, then open the visitor's email app */
  const form = $('#form'), status = $('#status');
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
    subject: v => v.trim().length >= 3 || 'Enter a subject.',
    message: v => v.trim().length >= 10 || 'Write at least 10 characters.'
  };
  const check = id => {
    const input = $('#' + id), res = rules[id](input.value);
    $('#e-' + id).textContent = res === true ? '' : res;
    input.classList.toggle('bad', res !== true);
    input.setAttribute('aria-invalid', res !== true);
    return res === true;
  };
  Object.keys(rules).forEach(id => $('#' + id).addEventListener('blur', () => check(id)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { status.textContent = 'Fix the highlighted fields and send again.'; return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `${d.message}\n\n- ${d.name} (${d.email})`;
    location.href = `mailto:dhanushc1005@gmail.com?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Opening your email app. Send the message from there.';
    form.reset();
  });
})();