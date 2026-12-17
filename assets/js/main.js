(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PHONE = '+639954797677';
  const EMAIL = 'almariodentalph@gmail.com';
  const MESSENGER = 'https://m.me/100065106747033';
// 
  /* Navigation */
  const header = $('.top'), burger = $('.burger'), body = document.body;
  const menu = open => {
    burger.setAttribute('aria-expanded', open);
    body.classList.toggle('menu-open', open);
  };
  burger.onclick = () => menu(burger.getAttribute('aria-expanded') !== 'true');
  $$('#nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) { menu(false); burger.focus(); }
  });
  document.addEventListener('click', e => {
    if (body.classList.contains('menu-open') && !e.target.closest('.top')) menu(false);
  });
  matchMedia('(min-width: 1041px)').addEventListener('change', () => menu(false));

  const links = $$('#nav a:not(.btn)'), marks = links.map(a => $(a.hash));
  let queued = false;
  const onScroll = () => {
    queued = false;
    header.classList.toggle('solid', scrollY > 24);
    let on = 0;
    marks.forEach((m, i) => { if (m.getBoundingClientRect().top < innerHeight * .4) on = i; });
    links.forEach((a, i) => i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const b = $('#book').getBoundingClientRect();
    body.classList.toggle('dock-on', scrollY > 500 && !(b.top < innerHeight * .7 && b.bottom > 120));
  };
  addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* Everyday care list: one open at a time, closable on small screens */
  const items = $$('.item'), wide = matchMedia('(min-width: 861px)');
  const show = (n, toggle) => items.forEach((it, i) => {
    const open = i === n && !(toggle && !wide.matches && it.classList.contains('open'));
    it.classList.toggle('open', open);
    $('button', it).setAttribute('aria-expanded', open);
    $('.body', it).inert = !open;
  });
  items.forEach((it, i) => { $('button', it).onclick = () => show(i, true); });
  show(0);
  wide.addEventListener('change', () => { if (!$('.item.open')) show(0); });

  /* Before and after */
  const compare = $('.compare');
  $('input', compare).addEventListener('input', e => compare.style.setProperty('--p', e.target.value + '%'));

  /* Gallery viewer */
  const box = $('#box'), shots = $$('.gallery a');
  let at = 0;
  const view = n => {
    at = (n + shots.length) % shots.length;
    const alt = $('img', shots[at]).alt;
    $('img', box).src = shots[at].href;
    $('img', box).alt = alt;
    $('p', box).textContent = alt;
  };
  shots.forEach((a, n) => a.addEventListener('click', e => {
    if (!box.showModal) return;
    e.preventDefault();
    view(n);
    box.showModal();
  }));
  $('.x', box).onclick = () => box.close();
  $$('[data-d]', box).forEach(b => { b.onclick = () => view(at + Number(b.dataset.d)); });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') view(at + 1);
    if (e.key === 'ArrowLeft') view(at - 1);
  });

  /* Appointment request. There is no server: the visitor sends the message from their own app. */
  const form = $('#form'), done = $('#done'), f = form.elements;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  f.date.min = iso(new Date());
  const rules = {
    name: v => v.trim().length > 1 ? '' : 'Please enter your name.',
    phone: v => /^((\+?63|0)9\d{9}|\+\d{8,15})$/.test(v.replace(/[\s().-]/g, '')) ? '' : 'Please enter a valid mobile number.',
    service: v => v ? '' : 'Please choose a service, or “I am not sure yet”.',
    date: v => !v ? 'Please choose a date.' : v < iso(new Date()) ? 'Please choose today or a later date.' : ''
  };
  const check = el => {
    const problem = rules[el.name](el.value);
    $('#e-' + el.name).textContent = problem;
    el.setAttribute('aria-invalid', Boolean(problem));
    return !problem;
  };
  const fields = Object.keys(rules).map(k => f[k]);
  fields.forEach(el => {
    el.addEventListener('change', () => check(el));
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });
  const edit = () => { done.hidden = true; form.hidden = false; };

  /* Service links choose the matching option in the form */
  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    edit();
    f.service.value = a.dataset.service;
    check(f.service);
  }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const [y, m, d] = f.date.value.split('-').map(Number);
    const day = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const note = f.note.value.trim();
    const text = [
      'Hello Almario Dental, I would like to book an appointment.',
      '',
      'Name: ' + f.name.value.trim(),
      'Mobile: ' + f.phone.value.trim(),
      'Service: ' + f.service.value,
      'Preferred date: ' + day,
      'Preferred time: ' + f.time.value,
      ...(note ? ['Note: ' + note] : [])
    ].join('\n');
    $('#msg').textContent = text;
    $('#s-sms').href = `sms:${PHONE}?body=${encodeURIComponent(text)}`;
    $('#s-mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Appointment request: ' + f.name.value.trim())}&body=${encodeURIComponent(text)}`;
    $('#status').textContent = '';
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ block: 'center' });
  });
  const say = t => { $('#status').textContent = t; };
  $('#s-sms').onclick = () => say('Your messaging app should open. Press send there to finish.');
  $('#s-mail').onclick = () => say('Your email app should open. Press send there to finish.');
  $('#s-fb').onclick = async () => {
    let ok = true;
    const copying = navigator.clipboard ? navigator.clipboard.writeText($('#msg').textContent) : Promise.reject();
    window.open(MESSENGER, '_blank', 'noopener');
    try { await copying; } catch { ok = false; }
    say(ok ? 'Copied. Paste it into the Messenger chat and press send.' : 'Please copy the message above, then paste it into Messenger.');
  };
  $('#edit').onclick = () => { edit(); f.name.focus(); };

  $('#year').textContent = new Date().getFullYear();

  /* Gentle entrance. Content is always visible, it only settles into place. */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    $$('.about-photo,.about-text,.compare,.duo article,.gallery a,.lead-quote,.quotes blockquote,.form-side').forEach(el => {
      el.classList.add('rise');
      io.observe(el);
    });
  }
})();
