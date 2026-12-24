(() => {
  const C = window.SITE, { en, msg } = window.I18N;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const digits = s => String(s || '').replace(/\D/g, '');
  const waNum = digits(C.whatsapp), telNum = String(C.phone || '').replace(/[^\d+]/g, '');
  const waLink = text => `https://wa.me/${waNum}?text=${encodeURIComponent(text)}`;
  let lang = 'ar';
  const m = k => msg[lang][k];

  /* ---------- Tracking: feeds GTM / Meta / Snapchat when they are installed ---------- */
  const track = (event, data = {}) => {
    (window.dataLayer = window.dataLayer || []).push({ event, ...data });
    const lead = event === 'lead';
    if (window.fbq) fbq('track', lead ? 'Lead' : 'Contact');
    if (window.snaptr) snaptr('track', lead ? 'SIGN_UP' : 'CUSTOM_EVENT_1');
  };

  /* ---------- Toast ---------- */
  let toastT;
  const toast = text => { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3800); };

  /* ---------- Language ---------- */
  const texts = $$('[data-i18n]').map(el => ({ el, k: el.dataset.i18n, ar: el.textContent }));
  const attrs = $$('[data-i18n-attr]').map(el => { const [a, k] = el.dataset.i18nAttr.split(':'); return { el, a, k, ar: el.getAttribute(a) }; });
  const arTitle = document.title, metaD = $('meta[name=description]'), arDesc = metaD.content;

  const fill = (el, value, soon) => {
    el.replaceChildren();
    if (value) { el.textContent = value; return; }
    const s = document.createElement('span'); s.className = 'todo'; s.textContent = soon || m('soon'); el.append(s);
  };
  function details() {
    fill($('#cAddress'), C.address[lang] || C.address.ar);
    fill($('#cHours'), C.hours[lang] || C.hours.ar);
    fill($('#cPhone'));
    if (telNum) { const a = document.createElement('a'); a.href = 'tel:' + telNum; a.dir = 'ltr'; a.textContent = C.phone; $('#cPhone').replaceChildren(a); }
    const q = $('#quals');
    if (C.qualifications.length) {
      const ul = document.createElement('ul');
      C.qualifications.forEach(x => { const li = document.createElement('li'); li.textContent = x[lang] || x.ar; ul.append(li); });
      q.replaceChildren(ul);
    } else fill(q, '', m('soonQual'));
  }
  function setLang(l, save) {
    lang = l === 'en' ? 'en' : 'ar';
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    texts.forEach(t => { t.el.textContent = lang === 'en' ? (en[t.k] ?? t.ar) : t.ar; });
    attrs.forEach(t => t.el.setAttribute(t.a, lang === 'en' ? (en[t.k] ?? t.ar) : t.ar));
    document.title = lang === 'en' ? en.title : arTitle;
    metaD.content = lang === 'en' ? en.desc : arDesc;
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    $$('.err').forEach(e => { e.textContent = ''; }); $$('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
    $('#status').hidden = true;
    details();
    if (save) try { localStorage.setItem('lang', lang); } catch {}
  }
  let saved; try { saved = localStorage.getItem('lang'); } catch {}
  setLang(new URLSearchParams(location.search).get('lang') || saved || 'ar');
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));

  /* ---------- WhatsApp and call buttons ---------- */
  $$('[data-wa]').forEach(a => {
    if (waNum) { a.href = waLink(C.whatsappMessage); a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', e => { if (!waNum) { e.preventDefault(); toast(m('noWa')); } else track('whatsapp_click'); });
  });
  $$('[data-call]').forEach(a => {
    if (telNum) a.href = 'tel:' + telNum;
    a.addEventListener('click', e => { if (!telNum) { e.preventDefault(); toast(m('noPhone')); } else track('call_click'); });
  });

  /* ---------- Map, demo note, year ---------- */
  if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps\//.test(C.mapEmbed)) {
    const f = document.createElement('iframe'); f.src = C.mapEmbed; f.loading = 'lazy'; f.title = 'Google Maps'; f.referrerPolicy = 'no-referrer-when-downgrade';
    $('#map').replaceChildren(f); $('#map').classList.add('live');
  }
  if (!C.showDemoPhotoNote) $('#demoNote').remove();
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Structured data: only real, filled-in details ---------- */
  if (telNum && C.address.ar) {
    const s = document.createElement('script'); s.type = 'application/ld+json';
    s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Physician', name: 'د. أيوب', alternateName: 'Dr. Ayoub', medicalSpecialty: 'Ophthalmologic', telephone: telNum, address: C.address.ar, url: location.origin + location.pathname });
    document.head.append(s);
  }

  /* ---------- Navigation ---------- */
  const nav = $('#nav'), burger = $('.burger');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.top')) menu(false); });
  const links = $$('nav a:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => { const on = a.hash === '#' + e.target.id; a.classList.toggle('now', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  }), { rootMargin: '-45% 0px -50%' });
  links.forEach(a => { const s = $(a.hash); if (s) spy.observe(s); });

  /* ---------- Eye chart (tumbling E) ---------- */
  const E = 'M0 0H5V1H1V2H5V3H1V4H5V5H0Z', turns = [0, 90, 180, 270, 90, 0, 270, 180, 0, 270, 90, 180];
  $$('.chart').forEach(box => {
    const rows = [[3, 250], [5, 150], [8, 92], [12, 58], [18, 36]]; let y = 30, n = 0, out = '';
    for (const [count, size] of rows) {
      const gap = 1440 / count;
      for (let i = 0; i < count; i++) out += `<path d="${E}" transform="translate(${gap * (i + .5)} ${y + size / 2}) rotate(${turns[(n++ * 5 + i) % 12]}) scale(${size / 5}) translate(-2.5 -2.5)"/>`;
      y += size * 1.38;
    }
    box.innerHTML = `<svg viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" fill="currentColor">${out}</svg>`;
  });
  const hero = $('.hero'), sharp = $('.hero .sharp');
  if (matchMedia('(hover: hover)').matches && !calm) {
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); sharp.style.setProperty('--x', e.clientX - r.left + 'px'); sharp.style.setProperty('--y', e.clientY - r.top + 'px'); sharp.style.setProperty('--r', '120px'); });
    hero.addEventListener('pointerleave', () => sharp.style.setProperty('--r', '0px'));
  }

  /* ---------- Scroll: header line, dial rotation ---------- */
  const top = $('#top'), dial = $('.dial'); let queued = false;
  const onScroll = () => { queued = false; top.classList.toggle('on', scrollY > 8); if (!calm && scrollY < 1000) dial.style.setProperty('--turn', scrollY * .06); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* ---------- Reveal and counters ---------- */
  root.classList.add('js');
  const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { rootMargin: '0px 0px -8%' });
  $$('.rv').forEach(el => reveal.observe(el));
  if (!calm) {
    const count = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; count.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
      const step = t => { const p = Math.min(1, (t - t0) / 1300); el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .4 });
    $$('[data-count]').forEach(el => count.observe(el));
  }

  /* ---------- Gallery viewer ---------- */
  const box = $('#box'), shots = $$('.ph'); let at = 0;
  const show = i => { at = (i + shots.length) % shots.length; const cap = $('span', shots[at]).textContent; $('#boxImg').src = shots[at].dataset.full; $('#boxImg').alt = cap; $('#boxCap').textContent = cap; };
  shots.forEach((b, i) => b.addEventListener('click', () => { show(i); box.showModal(); }));
  /* left arrow = the photo to the left: next in Arabic, previous in English */
  const left = () => show(at + (root.dir === 'rtl' ? 1 : -1)), right = () => show(at + (root.dir === 'rtl' ? -1 : 1));
  $('.bx.x').addEventListener('click', () => box.close()); $('.bx.p').addEventListener('click', left); $('.bx.n').addEventListener('click', right);
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') left(); if (e.key === 'ArrowRight') right(); });

  /* ---------- Booking form ---------- */
  const form = $('#booking'), F = form.elements, status = $('#status');
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  F.date.min = today();
  $$('[data-service]').forEach(a => a.addEventListener('click', () => { F.service.value = a.dataset.service; }));

  const latin = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660);
  const rules = {
    name: v => v.trim().length >= 2 || 'eName',
    phone: v => /^\+?\d{8,15}$/.test(latin(v).replace(/[\s()-]/g, '')) || 'ePhone',
    service: v => !!v || 'eService',
    date: v => (!!v && v >= today()) || 'eDate'
  };
  const check = k => { const r = rules[k](F[k].value), bad = r !== true; F[k].toggleAttribute('aria-invalid', false); if (bad) F[k].setAttribute('aria-invalid', 'true'); $('#' + F[k].getAttribute('aria-describedby')).textContent = bad ? m(r) : ''; return !bad; };
  Object.keys(rules).forEach(k => F[k].addEventListener('input', () => { if (F[k].hasAttribute('aria-invalid')) check(k); }));

  const say = (kind, text, wa) => {
    status.className = 'status ' + kind; status.textContent = text; status.hidden = false;
    if (wa) { const a = document.createElement('a'); a.className = 'btn wa'; a.href = wa; a.target = '_blank'; a.rel = 'noopener'; a.textContent = m('waOpen'); status.append(document.createElement('br'), a); }
    status.focus({ preventScroll: true }); status.scrollIntoView({ block: 'nearest' });
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (F.website.value) return;                                  // spam trap
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) { F[bad[0]].focus(); return; }

    const d = { name: F.name.value.trim(), phone: latin(F.phone.value).trim(), service: F.service.selectedOptions[0].textContent, date: F.date.value, notes: F.notes.value.trim(), language: lang };
    const text = [m('waTitle'), ...['name', 'phone', 'service', 'date', 'notes'].filter(k => d[k]).map(k => `${m(k)}: ${d[k]}`)].join('\n');
    const wa = waNum && waLink(text);

    /* A) Endpoint set: success is shown only after the server confirms it */
    if (C.bookingEndpoint) {
      const btn = $('[type=submit]', form), label = $('span', btn), old = label.textContent;
      btn.setAttribute('aria-busy', 'true'); label.textContent = m('sending');
      try {
        const res = await fetch(C.bookingEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
        if (!res.ok) throw new Error(res.status);
        form.reset(); say('ok', m('ok')); track('lead', { service: d.service });
      } catch { say('bad', m('fail'), wa); }
      btn.removeAttribute('aria-busy'); label.textContent = old;
      return;
    }
    /* B) WhatsApp: the patient still has to press Send, and we say so */
    if (wa) { window.open(wa, '_blank', 'noopener'); say('info', m('wa'), wa); track('lead', { service: d.service }); return; }
    /* C) Nothing configured: never pretend it was sent */
    say('bad', m('none'));
  });
})();
