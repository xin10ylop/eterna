/* Eterna landing — vanilla JS, no dependencies.
 * Data mirrors src/data/seed.ts and the logic mirrors src/services/logic.ts,
 * so every number on this page is computed the same way the app computes it. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reduceMQ.matches;
  const buzz = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };

  /* ───────── Dates & money ───────── */
  const DAY = 86400000;
  const today = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const diffDays = (a, b) => Math.round((b - a) / DAY);
  const sameMonth = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
  const monthStart = (d, off = 0) => new Date(d.getFullYear(), d.getMonth() + off, 1);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmtDay = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const fmtMonD = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const fmtMonthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
  const fmtMonth = new Intl.DateTimeFormat('en-US', { month: 'long' });
  const fmtMonShort = new Intl.DateTimeFormat('en-US', { month: 'short' });
  const eur = (n) => '€' + Math.round(n).toLocaleString('en-US');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  function humanizeDue(due) {
    const days = diffDays(today, due);
    if (days < -1) return `${-days} days overdue`;
    if (days === -1) return '1 day overdue';
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    if (days < 14) return `Due in ${days} days`;
    return `Due in ${Math.round(days / 7)} weeks`;
  }

  /* ───────── Seed (from src/data/seed.ts) ───────── */
  const ZONES = [
    { id: 'hair', label: 'Hair', x: 61, y: 3.5 },
    { id: 'face', label: 'Face', x: 44.5, y: 10.8 },
    { id: 'lips', label: 'Lips', x: 50, y: 11.7 },
    { id: 'torso', label: 'Body', x: 50, y: 36 },
    { id: 'hands', label: 'Hands', x: 9, y: 50 },
    { id: 'hips', label: 'Hips', x: 66, y: 44 },
    { id: 'legs', label: 'Legs', x: 44, y: 72 },
  ];
  const CLINICS = {
    c1: 'Maison Cheveu', c2: 'Atelier Peau', c3: 'Blink Beauty Bar', c4: 'Velvet Nails Studio',
    c5: 'Lumière Aesthetics', c6: 'The Brow Room', c7: 'Onsen Spa & Body',
  };
  const TREATMENTS = [
    { id: 't-roots', name: 'Roots touch-up', zone: 'hair', weeks: 6, clinic: 'c1', price: 95, lastW: 7 },
    { id: 't-cut', name: 'Cut & style', zone: 'hair', weeks: 8, clinic: 'c1', price: 70, lastW: 5 },
    { id: 't-botox', name: 'Botox', zone: 'face', weeks: 16, clinic: 'c2', price: 240, lastW: 11 },
    { id: 't-facial', name: 'Hydrafacial', zone: 'face', weeks: 4, clinic: 'c5', price: 110, lastW: 3 },
    { id: 't-brows', name: 'Brow shaping', zone: 'face', weeks: 3, clinic: 'c6', price: 35, lastW: 2 },
    { id: 't-lipfiller', name: 'Lip filler', zone: 'lips', weeks: 12, clinic: 'c2', price: 280, lastW: 12 },
    { id: 't-massage', name: 'Deep tissue massage', zone: 'torso', weeks: 4, clinic: 'c7', price: 85, lastW: 2 },
    { id: 't-mani', name: 'Gel manicure', zone: 'hands', weeks: 3, clinic: 'c4', price: 45, lastW: 3 },
    { id: 't-laserbody', name: 'Laser hair removal', zone: 'hips', weeks: 6, clinic: 'c5', price: 120, lastW: 4 },
    { id: 't-pedi', name: 'Pedicure', zone: 'legs', weeks: 4, clinic: 'c4', price: 55, lastW: 2 },
    { id: 't-waxlegs', name: 'Leg wax', zone: 'legs', weeks: 4, clinic: 'c2', price: 55, lastW: 5 },
  ].map((t) => ({ ...t, last: addDays(today, -7 * t.lastW) }));
  const T = Object.fromEntries(TREATMENTS.map((t) => [t.id, t]));
  const nextDue = (t) => addDays(t.last, 7 * t.weeks);

  const SESSIONS = [
    ['t-lipfiller', 12, 280], ['t-lipfiller', 25, 280], ['t-lipfiller', 38, 300],
    ['t-botox', 11, 240], ['t-botox', 28, 220], ['t-roots', 7, 95], ['t-roots', 13, 95],
    ['t-cut', 5, 70], ['t-facial', 3, 110], ['t-brows', 2, 35], ['t-massage', 2, 85],
    ['t-mani', 3, 45], ['t-mani', 6, 45], ['t-laserbody', 4, 120], ['t-pedi', 2, 55], ['t-waxlegs', 5, 55],
  ].map(([id, w, price]) => ({ id, date: addDays(today, -7 * w), price }));

  const LIP_HISTORY = [
    {
      weeksAgo: 12, clinic: 'c2', who: 'Sofia Marchetti', role: 'Nurse injector', price: 280,
      detail: '0.5 ml Restylane Kysse — mid-lip volume + border definition',
      products: ['Restylane Kysse 0.5 ml', 'Topical lidocaine 4%'],
      notes: 'Slight asymmetry on the left corrected from last time. Review at 2 weeks; client happy with shape. Next time consider 0.3 ml top-up only.',
    },
    {
      weeksAgo: 25, clinic: 'c2', who: 'Sofia Marchetti', role: 'Nurse injector', price: 280,
      detail: '0.5 ml Restylane Kysse — full lip refresh',
      products: ['Restylane Kysse 0.5 ml'],
      notes: 'Mild bruising expected 3–4 days. Arnica advised.',
    },
    {
      weeksAgo: 38, clinic: 'c5', who: 'Dr. Amira Khoury', role: 'Aesthetic doctor', price: 300,
      detail: '0.55 ml Juvéderm Volbella — first session, conservative volume',
      products: ['Juvéderm Volbella 0.55 ml'],
    },
  ];

  /* Shared, live state: booking in the hero phone updates the map, calendar and budget. */
  const state = {
    appts: [
      { id: 'a1', t: 't-lipfiller', date: addDays(today, 3), time: '15:30', clinic: 'c2', price: 280 },
      { id: 'a2', t: 't-mani', date: addDays(today, 6), time: '10:30', clinic: 'c4', price: 45 },
      { id: 'a3', t: 't-laserbody', date: addDays(today, 12), time: '17:15', clinic: 'c5', price: 120 },
      { id: 'a4', t: 't-botox', date: addDays(today, 33), time: '11:00', clinic: 'c2', price: 240 },
      { id: 'a5', t: 't-roots', date: addDays(today, 24), time: '14:30', clinic: 'c1', price: 95 },
    ],
  };
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  /* ───────── Logic (from src/services/logic.ts) ───────── */
  function status(t) {
    if (state.appts.some((a) => a.t === t.id)) return 'scheduled';
    const days = diffDays(today, nextDue(t));
    if (days < 0) return 'overdue';
    if (days <= 7) return 'dueSoon';
    return 'onTrack';
  }
  const needsAttention = (s) => s === 'overdue' || s === 'dueSoon';
  const zoneCount = (z) => TREATMENTS.filter((t) => t.zone === z && needsAttention(status(t))).length;
  const apptFor = (id) => state.appts.find((a) => a.t === id);

  function statusPill(t) {
    const s = status(t);
    if (s === 'scheduled') return `<span class="pill pill-booked">Booked · ${fmtMonD.format(apptFor(t.id).date)}</span>`;
    if (s === 'overdue' || s === 'dueSoon') return `<span class="pill pill-due">${humanizeDue(nextDue(t))}</span>`;
    return `<span class="pill pill-ok">On track</span>`;
  }

  /* ───────── Rolling numbers ───────── */
  const STRIP = Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join('');
  function fmtRoll(el, v) { return el.dataset.roll === 'int' ? Math.round(v).toLocaleString('en-US') : eur(v); }

  function setRoll(el, value, { animate = true } = {}) {
    const text = fmtRoll(el, value);
    el.dataset.value = value;
    const shape = text.replace(/\d/g, '0');
    const instant = !animate || reduced();
    if (el._shape !== shape) {
      el.innerHTML = `<span class="sr-only">${text}</span>` + Array.from(text).map((c) => (/\d/.test(c)
        ? `<span class="rd" aria-hidden="true"><span class="rs">${STRIP}</span></span>`
        : `<span class="rc" aria-hidden="true">${c}</span>`)).join('');
      el._shape = shape;
    } else {
      el.firstChild.textContent = text;
      if (!instant) void el.offsetWidth; // start from 0 so it visibly rolls
    }
    const strips = $$('.rs', el);
    const digits = text.replace(/\D/g, '');
    strips.forEach((s, i) => {
      s.style.transition = instant ? 'none' : '';
      s.style.setProperty('--rd-delay', `${(strips.length - 1 - i) * 35}ms`);
      s.style.transform = `translateY(${-Number(digits[i]) * 1.15}em)`;
    });
  }

  /* Roll once: on first view the number rolls up; after that it simply updates
   * (and still rolls when the value actually changes). */
  const rollIO = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      rollIO.unobserve(e.target);
      e.target._seen = true;
      setRoll(e.target, Number(e.target.dataset.value || 0));
    });
  }, { threshold: 0.6 }) : null;

  function primeRoll(el, value) {
    el.dataset.value = value;
    if (el._seen || !rollIO) { setRoll(el, value, { animate: !!el._seen }); return; }
    // Build at final width with digits at zero: no layout shift when it rolls.
    const text = fmtRoll(el, value);
    el.innerHTML = `<span class="sr-only">${text}</span>` + Array.from(text).map((c) => (/\d/.test(c)
      ? `<span class="rd" aria-hidden="true"><span class="rs" style="transition:none">${STRIP}</span></span>`
      : `<span class="rc" aria-hidden="true">${c}</span>`)).join('');
    el._shape = text.replace(/\d/g, '0');
    if (reduced()) { el._seen = true; setRoll(el, value, { animate: false }); return; }
    rollIO.observe(el);
  }

  /* ───────── Ambient background: alive, but considerate ───────── */
  (function ambient() {
    const amb = $('.ambient');
    let lowBattery = false;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const motionEl = $('[data-motion-state]');
    function update() {
      const paused = document.hidden || lowBattery || saveData || reduced();
      amb.classList.toggle('is-paused', paused);
      if (motionEl) {
        let msg = 'Motion is on · background drifting';
        if (reduced()) msg = 'Reduced motion · background still';
        else if (lowBattery) msg = 'Low battery · background paused';
        else if (saveData) msg = 'Data saver · background paused';
        motionEl.textContent = msg;
        motionEl.classList.toggle('is-still', paused && !document.hidden);
      }
    }
    document.addEventListener('visibilitychange', update);
    reduceMQ.addEventListener ? reduceMQ.addEventListener('change', update) : reduceMQ.addListener(update);
    if (navigator.getBattery) {
      navigator.getBattery().then((b) => {
        const upd = () => { lowBattery = !b.charging && b.level <= 0.2; update(); };
        b.addEventListener('levelchange', upd);
        b.addEventListener('chargingchange', upd);
        upd();
      }).catch(() => {});
    }
    update();
  })();

  /* ───────── Nav + reveal + images ───────── */
  const nav = $('[data-nav]');
  const onScroll = () => nav.classList.toggle('is-stuck', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  // Blur images in: soft placeholder first, never a blank box.
  $$('img.blur-in').forEach((img) => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  });

  /* ───────── Markers (shared renderer) ───────── */
  // Only points that matter are drawn: zones that need you, plus the one you selected.
  // Calm zones stay off the body, so the figure never reads as a constellation.
  function renderMarkers(container, { active = null, onPick } = {}) {
    const prev = container._counts || {};
    const shown = container._shown || new Set();
    const next = new Set();
    container.innerHTML = '';
    const counts = {};
    ZONES.forEach((z) => {
      const n = zoneCount(z.id);
      counts[z.id] = n;
      const calming = !n && prev[z.id] > 0;
      if (!n && active !== z.id && !calming) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'marker' + (n || calming ? ' is-due' : '') + (active === z.id ? ' is-active' : '') + (shown.has(z.id) ? '' : ' is-new');
      b.style.left = z.x + '%';
      b.style.top = z.y + '%';
      b.dataset.zone = z.id;
      b.setAttribute('aria-label', `${z.label}${n ? `, ${plural(n, 'thing', 'things')} due` : ', on track'}`);
      b.innerHTML = '<span class="ripple"></span><span class="dot"></span>';
      // A zone that just became calm fades its point out instead of snapping off.
      if (calming) {
        b.classList.add('is-calming');
        const keep = active === z.id;
        setTimeout(() => { if (keep) b.classList.remove('is-due', 'is-calming'); else b.remove(); }, reduced() ? 0 : 500);
      }
      if (!calming || active === z.id) next.add(z.id);
      b.addEventListener('click', () => onPick && onPick(z.id, b));
      container.appendChild(b);
    });
    container._counts = counts;
    container._shown = next;
  }

  /* ───────── HERO PHONE ───────── */
  (function hero() {
    const h = new Date().getHours();
    $('[data-daypart]').textContent = `Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}`;

    const markers = $('[data-markers="hero"]');
    const rail = $('[data-rail]');
    const countEl = $('[data-attn-count]');
    const countLabel = $('[data-attn-label]');
    const sheet = $('[data-sheet]');
    const scrim = $('[data-scrim]');
    const toast = $('[data-toast]');
    let lastTrigger = null;
    let toastTimer = null;
    let undo = null;
    let firstPaint = true;

    function attention() {
      return TREATMENTS.map((t) => ({ t, s: status(t) }))
        .filter((x) => needsAttention(x.s))
        .sort((a, b) => (a.s === 'overdue' ? -1 : 1) - (b.s === 'overdue' ? -1 : 1));
    }

    function renderCount() {
      const n = attention().length;
      setRoll(countEl, n, { animate: !firstPaint });
      countLabel.textContent = n === 0 ? 'All caught up' : n === 1 ? 'thing needs attention' : 'things need attention';
      countEl.hidden = n === 0;
    }

    function renderRail() {
      const items = attention();
      rail.innerHTML = '';
      if (!items.length) {
        rail.innerHTML = '<div class="att-empty" role="listitem"><i></i>All caught up. Nothing due right now.</div>';
        return;
      }
      items.forEach(({ t }) => {
        const card = document.createElement('div');
        card.className = 'att';
        card.setAttribute('role', 'listitem');
        card.innerHTML = `<span class="dot"></span><div class="meta"><div class="name">${t.name}</div><div class="when">${humanizeDue(nextDue(t))} · ${CLINICS[t.clinic]}</div></div><button class="book" type="button" aria-label="Book ${t.name}">Book</button>`;
        $('.book', card).addEventListener('click', (e) => book(t, card, e.currentTarget));
        rail.appendChild(card);
      });
    }

    // Optimistic booking: it's done the moment you tap. The "server" catches up.
    function book(t, card, btn) {
      if (btn.classList.contains('is-done')) return;
      buzz(10);
      btn.classList.add('is-done');
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>Booked';
      const date = addDays(today, 2);
      const appt = { id: 'u' + Date.now(), t: t.id, date, time: '11:00', clinic: t.clinic, price: t.price };
      setTimeout(() => {
        card.classList.add('is-leaving');
        setTimeout(() => {
          state.appts.push(appt);
          emit();
          showToast(`${t.name} booked for ${fmtDay.format(date)}, 11:00`, () => {
            state.appts = state.appts.filter((a) => a !== appt);
            emit();
          });
        }, reduced() ? 0 : 200);
      }, reduced() ? 0 : 520);
    }

    function showToast(text, onUndo) {
      $('[data-toast-text]', toast).textContent = text;
      undo = onUndo;
      toast.hidden = false;
      requestAnimationFrame(() => toast.classList.add('is-open'));
      clearTimeout(toastTimer);
      toastTimer = setTimeout(hideToast, 4200);
    }
    function hideToast() {
      toast.classList.remove('is-open');
      setTimeout(() => { if (!toast.classList.contains('is-open')) toast.hidden = true; }, 220);
    }
    $('[data-toast-undo]').addEventListener('click', () => { buzz(6); if (undo) undo(); undo = null; hideToast(); });

    function openSheet(zoneId, trigger) {
      buzz(6);
      clearTimeout(toastTimer);
      hideToast();
      lastTrigger = trigger;
      const z = ZONES.find((x) => x.id === zoneId);
      $('[data-sheet-title]').textContent = z.label;
      const list = $('[data-sheet-list]');
      list.innerHTML = TREATMENTS.filter((t) => t.zone === zoneId).map((t) => `
        <li><div class="grow"><div class="s-name">${t.name}</div><div class="s-sub">Every ${t.weeks} weeks · ${CLINICS[t.clinic]}</div></div>${statusPill(t)}</li>`).join('');
      sheet.hidden = false; scrim.hidden = false;
      requestAnimationFrame(() => { sheet.classList.add('is-open'); scrim.classList.add('is-open'); });
      $('[data-sheet-close]').focus({ preventScroll: true });
    }
    function closeSheet() {
      if (sheet.hidden) return;
      sheet.classList.remove('is-open'); scrim.classList.remove('is-open');
      setTimeout(() => { sheet.hidden = true; scrim.hidden = true; }, reduced() ? 0 : 280);
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    }
    $('[data-sheet-close]').addEventListener('click', closeSheet);
    scrim.addEventListener('click', closeSheet);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

    /* ── Tab bar: every tab opens its own screen, like the app ── */
    const phoneEl = $('[data-phone]');
    const tabBar = $('[data-ph-tabs]');
    const tabBtns = $$('.tab', tabBar);
    let view = 'home';
    const monthOf = monthStart(today);
    const spentIn = (m) => SESSIONS.filter((x) => sameMonth(x.date, m)).reduce((a, x) => a + x.price, 0);
    const bookedIn = (m) => state.appts.filter((a) => sameMonth(a.date, m)).reduce((x, a) => x + a.price, 0);
    const upcoming = (n) => state.appts.filter((a) => a.date >= today).sort((a, b) => a.date - b.date).slice(0, n);
    const apptRow = (a) => `<li><span class="pp-date"><small>${fmtMonShort.format(a.date)}</small>${a.date.getDate()}</span><div class="grow"><div class="s-name">${T[a.t].name}</div><div class="s-sub">${a.time} · ${CLINICS[a.clinic]}</div></div><b class="pp-price">${eur(a.price)}</b></li>`;

    function renderPlanning() {
      $('[data-pp-month]').textContent = fmtMonthYear.format(monthOf);
      const lead = (monthOf.getDay() + 6) % 7;
      const daysIn = new Date(monthOf.getFullYear(), monthOf.getMonth() + 1, 0).getDate();
      const booked = new Set(state.appts.map((a) => iso(a.date)));
      let html = '<span></span>'.repeat(lead);
      for (let d = 1; d <= daysIn; d++) {
        const date = new Date(monthOf.getFullYear(), monthOf.getMonth(), d);
        const cls = [iso(date) === iso(today) && 'is-today', booked.has(iso(date)) && 'has-appt', date < today && 'is-past'].filter(Boolean).join(' ');
        html += `<span class="${cls}">${d}</span>`;
      }
      $('[data-pp-grid]').innerHTML = html;
      const up = upcoming(4);
      $('[data-pp-upcoming]').innerHTML = up.length ? up.map(apptRow).join('') : '<li class="pp-empty">Nothing booked yet. Book from Home when something is due.</li>';
    }
    function renderDiscover() {
      const byClinic = {};
      TREATMENTS.forEach((t) => { (byClinic[t.clinic] = byClinic[t.clinic] || []).push(t); });
      $('[data-pp-clinics]').innerHTML = Object.entries(byClinic).map(([c, ts]) => {
        const next = state.appts.filter((a) => a.clinic === c && a.date >= today).sort((a, b) => a.date - b.date)[0];
        return `<li><span class="pp-mono" aria-hidden="true">${CLINICS[c].charAt(0)}</span><div class="grow"><div class="s-name">${CLINICS[c]}</div><div class="s-sub">${ts.map((t) => t.name).join(', ')}</div></div>${next ? `<span class="pill pill-booked">${fmtMonD.format(next.date)}</span>` : ''}</li>`;
      }).join('');
    }
    function renderBudget() {
      const spent = spentIn(monthOf);
      const booked = bookedIn(monthOf);
      const nextM = monthStart(today, 1);
      const next = bookedIn(nextM) + TREATMENTS.filter((t) => !apptFor(t.id) && sameMonth(nextDue(t), nextM)).reduce((x, t) => x + t.price, 0);
      $('[data-pb-spent]').textContent = eur(spent);
      $('[data-pb-planned]').textContent = `of ${eur(spent + booked)} planned`;
      $('[data-pb-booked]').textContent = eur(booked);
      $('[data-pb-next-label]').textContent = `Expected in ${fmtMonShort.format(nextM)}`;
      $('[data-pb-next]').textContent = eur(next);
      $('[data-pb-upcoming]').innerHTML = upcoming(3).map(apptRow).join('') || '<li class="pp-empty">Nothing booked yet.</li>';
    }
    function renderView() {
      if (view === 'planning') renderPlanning();
      else if (view === 'discover') renderDiscover();
      else if (view === 'budget') renderBudget();
    }
    function showView(next, focus) {
      if (next !== view) {
        buzz(5);
        closeSheet();
        hideToast();
        view = next;
        renderView();
        $$('.ph-view', phoneEl).forEach((v) => {
          const on = v.dataset.view === next;
          v.hidden = !on;
          v.classList.toggle('is-on', on);
          if (on) v.scrollTop = 0;
        });
      }
      tabBtns.forEach((b) => {
        const on = b.dataset.tab === next;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
    }
    tabBtns.forEach((b) => b.addEventListener('click', () => showView(b.dataset.tab)));
    tabBar.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step || !e.target.classList.contains('tab')) return;
      e.preventDefault();
      const i = tabBtns.findIndex((b) => b.dataset.tab === view);
      showView(tabBtns[(i + step + tabBtns.length) % tabBtns.length].dataset.tab, true);
    });

    /* ── The + button: what you can add, each leading somewhere real ── */
    const ADD = [
      { id: 'book', name: "Book what's due", sub: () => { const n = attention().length; return n ? `${plural(n, 'ritual needs', 'rituals need')} you right now` : 'Everything is on track'; } },
      { id: 'plan', name: 'Plan your year', sub: () => 'Three questions, then your rituals and their cost' },
      { id: 'log', name: 'Log a past session', sub: () => 'See how every detail is remembered' },
    ];
    $('[data-ph-add]').addEventListener('click', (e) => {
      buzz(6);
      clearTimeout(toastTimer);
      hideToast();
      lastTrigger = e.currentTarget;
      $('[data-sheet-title]').textContent = 'Add';
      $('[data-sheet-list]').innerHTML = ADD.map((a) => `<li><button type="button" class="add-row" data-add="${a.id}"><span class="grow"><span class="s-name">${a.name}</span><span class="s-sub">${a.sub()}</span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></li>`).join('');
      sheet.hidden = false; scrim.hidden = false;
      requestAnimationFrame(() => { sheet.classList.add('is-open'); scrim.classList.add('is-open'); });
      $('[data-sheet-close]').focus({ preventScroll: true });
    });
    $('[data-sheet-list]').addEventListener('click', (e) => {
      const row = e.target.closest('[data-add]');
      if (!row) return;
      const what = row.dataset.add;
      lastTrigger = null;
      closeSheet();
      if (what === 'book') {
        showView('home');
        const first = $('.att .book', rail);
        if (first) {
          rail.scrollTo({ left: 0, behavior: reduced() ? 'auto' : 'smooth' });
          first.focus({ preventScroll: true });
        }
      } else {
        $(what === 'plan' ? '#plan' : '#history').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
      }
    });

    function render() {
      renderMarkers(markers, { onPick: openSheet });
      renderRail();
      renderCount();
      renderView();
      firstPaint = false;
    }
    listeners.add(render);
    render();
  })();

  /* ───────── THE MAP ───────── */
  (function map() {
    const tabs = $('[data-zone-tabs]');
    const panel = $('[data-zone-panel]');
    const markers = $('[data-markers="map"]');
    let active = 'face';

    function renderTabs() {
      tabs.innerHTML = '';
      ZONES.forEach((z) => {
        const n = zoneCount(z.id);
        const total = TREATMENTS.filter((t) => t.zone === z.id).length;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'zone-tab' + (n ? ' is-due' : '');
        b.id = 'zt-' + z.id;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(active === z.id));
        b.setAttribute('aria-controls', 'zone-panel');
        b.tabIndex = active === z.id ? 0 : -1;
        b.innerHTML = `<span class="zt-dot" aria-hidden="true"></span><span class="zt-name">${z.label}</span><span class="zt-count">${n ? `${n} due` : `${total} on track`}</span>`;
        b.addEventListener('click', () => select(z.id));
        tabs.appendChild(b);
      });
    }
    function renderPanel(animate) {
      const z = ZONES.find((x) => x.id === active);
      const items = TREATMENTS.filter((t) => t.zone === active);
      const n = zoneCount(active);
      panel.id = 'zone-panel';
      panel.setAttribute('aria-labelledby', 'zt-' + active);
      panel.innerHTML = `<div class="${animate ? 'zd-anim' : ''}">
        <h3>${z.label}</h3>
        <p class="zd-sub">${n ? `${plural(n, 'ritual needs', 'rituals need')} you` : 'Everything here is on track'} · ${plural(items.length, 'ritual', 'rituals')} tracked</p>
        <ul>${items.map((t) => `<li><div class="grow"><div class="t-name">${t.name}</div><div class="t-sub">Every ${t.weeks} weeks · ${eur(t.price)}</div></div>${statusPill(t)}</li>`).join('')}</ul>
      </div>`;
    }
    function select(id, focus) {
      if (id === active) return;
      buzz(5);
      active = id;
      renderTabs(); renderPanel(true);
      renderMarkers(markers, { active, onPick: (zid) => select(zid) });
      if (focus) $('#zt-' + id).focus();
    }
    tabs.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        select(e.key === 'Home' ? ZONES[0].id : ZONES[ZONES.length - 1].id, true);
        return;
      }
      if (!(e.key in keys)) return;
      e.preventDefault();
      const i = ZONES.findIndex((z) => z.id === active);
      select(ZONES[(i + keys[e.key] + ZONES.length) % ZONES.length].id, true);
    });
    function render() {
      renderTabs(); renderPanel(false);
      renderMarkers(markers, { active, onPick: (zid) => select(zid) });
    }
    listeners.add(render);
    render();
  })();

  /* ───────── HISTORY ───────── */
  (function history() {
    const tl = $('[data-timeline]');
    tl.innerHTML = LIP_HISTORY.map((s) => {
      const d = addDays(today, -7 * s.weeksAgo);
      return `<li>
        <div class="tl-date"><strong>${fmtMonD.format(d)}</strong>${d.getFullYear()}</div>
        <div>
          <p class="tl-detail">${s.detail}</p>
          <p class="tl-who"><b>${s.who}</b> · ${s.role} · ${CLINICS[s.clinic]} · <span class="tl-price">${eur(s.price)}</span></p>
          ${s.products ? `<div class="tl-chips">${s.products.map((p) => `<span>${p}</span>`).join('')}</div>` : ''}
          ${s.notes ? `<p class="tl-note">${s.notes}</p>` : ''}
        </div>
      </li>`;
    }).join('');
    const pill = $('[data-lip-next]');
    const render = () => {
      const a = apptFor('t-lipfiller');
      pill.textContent = a ? `Booked · ${fmtDay.format(a.date)}` : humanizeDue(nextDue(T['t-lipfiller']));
    };
    listeners.add(render);
    render();
  })();

  /* ───────── CALENDAR ───────── */
  (function calendar() {
    const grid = $('[data-cal-grid]');
    const title = $('[data-cal-title]');
    const agenda = $('[data-cal-agenda]');
    let offset = 0;
    let selected = today;

    const apptsOn = (d) => state.appts.filter((a) => iso(a.date) === iso(d)).sort((a, b) => a.time.localeCompare(b.time));

    function render(dir) {
      const first = monthStart(today, offset);
      title.textContent = fmtMonthYear.format(first);
      const lead = (first.getDay() + 6) % 7; // Monday-first
      const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      let html = '';
      for (let i = 0; i < lead; i++) html += '<span class="day empty" aria-hidden="true"></span>';
      for (let d = 1; d <= days; d++) {
        const date = new Date(first.getFullYear(), first.getMonth(), d);
        const has = apptsOn(date).length > 0;
        const cls = ['day', has && 'has-appt', iso(date) === iso(today) && 'is-today', date < today && 'is-past'].filter(Boolean).join(' ');
        const label = `${fmtDay.format(date)}${has ? `, ${plural(apptsOn(date).length, 'booking', 'bookings')}` : ''}`;
        html += `<button type="button" class="${cls}" data-date="${iso(date)}" aria-pressed="${iso(date) === iso(selected)}" aria-label="${label}"><span>${d}</span></button>`;
      }
      grid.innerHTML = html;
      if (dir) {
        grid.classList.remove('slide-l', 'slide-r');
        void grid.offsetWidth;
        grid.classList.add(dir > 0 ? 'slide-l' : 'slide-r');
      }
      renderAgenda();
    }

    function renderAgenda() {
      const items = apptsOn(selected);
      const head = `<span class="label">${iso(selected) === iso(today) ? 'Today · ' : ''}${fmtDay.format(selected)}</span>`;
      if (items.length) {
        agenda.innerHTML = head + items.map((a) => `
          <div class="appt">
            <div class="appt-date"><small>${fmtMonShort.format(a.date)}</small><b>${a.date.getDate()}</b></div>
            <div class="grow"><div class="appt-name">${T[a.t].name}</div><div class="appt-sub">${a.time} · ${CLINICS[a.clinic]}</div></div>
            <div class="appt-price">${eur(a.price)}</div>
          </div>`).join('');
        return;
      }
      // Never a dead end: an empty day always offers the way to the next booking.
      const next = state.appts.filter((a) => a.date >= selected).sort((a, b) => a.date - b.date)[0];
      agenda.innerHTML = head + `<div class="empty-day"><span>Nothing booked this day.</span>${next ? `<button type="button" data-jump="${iso(next.date)}">Next: ${T[next.t].name}, ${fmtMonD.format(next.date)} <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>` : ''}</div>`;
      const jump = $('[data-jump]', agenda);
      if (jump) jump.addEventListener('click', () => {
        const d = next.date;
        const newOffset = (d.getFullYear() - today.getFullYear()) * 12 + d.getMonth() - today.getMonth();
        const dir = newOffset - offset;
        offset = newOffset; selected = d;
        render(dir || 0);
        const btn = $(`[data-date="${iso(d)}"]`, grid);
        if (btn) btn.focus({ preventScroll: true });
      });
    }

    grid.addEventListener('click', (e) => {
      const b = e.target.closest('[data-date]');
      if (!b) return;
      buzz(4);
      const [y, m, d] = b.dataset.date.split('-').map(Number);
      selected = new Date(y, m - 1, d);
      $$('[aria-pressed="true"]', grid).forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      renderAgenda();
    });
    $('[data-cal-prev]').addEventListener('click', () => { offset--; render(-1); });
    $('[data-cal-next]').addEventListener('click', () => { offset++; render(1); });
    listeners.add(() => render());
    render();
  })();

  /* ───────── BUDGET ───────── */
  (function budget() {
    const thisMonth = monthStart(today);
    const nextMonth = monthStart(today, 1);
    const totalEl = $('[data-budget-total]');
    const spentEl = $('[data-budget-spent]');
    const bookedEl = $('[data-budget-booked]');
    const nextEl = $('[data-budget-next]');
    const ring = $('[data-ring]');
    const bars = $('[data-bars]');
    $('[data-budget-month]').textContent = fmtMonth.format(thisMonth);
    $('[data-budget-next-label]').textContent = `Expected in ${fmtMonShort.format(nextMonth)}`;

    const spentIn = (m) => SESSIONS.filter((s) => sameMonth(s.date, m)).reduce((x, s) => x + s.price, 0);
    const bookedIn = (m) => state.appts.filter((a) => sameMonth(a.date, m)).reduce((x, a) => x + a.price, 0);
    const expectedNext = () => bookedIn(nextMonth) + TREATMENTS
      .filter((t) => !apptFor(t.id) && sameMonth(nextDue(t), nextMonth))
      .reduce((x, t) => x + t.price, 0);

    const LEN = 2 * Math.PI * 44;
    let ringShown = false;

    function render() {
      const spent = spentIn(thisMonth);
      const booked = bookedIn(thisMonth);
      const total = spent + booked;
      const next = expectedNext();
      primeRoll(totalEl, total);
      primeRoll(spentEl, spent);
      primeRoll(bookedEl, booked);
      primeRoll(nextEl, next);

      // Ring: visits done out of everything planned this month.
      const doneN = SESSIONS.filter((x) => sameMonth(x.date, thisMonth)).length;
      const totalN = doneN + state.appts.filter((a) => sameMonth(a.date, thisMonth)).length;
      $('[data-ring-done]').textContent = doneN;
      $('[data-ring-of]').textContent = `of ${plural(totalN, 'visit', 'visits')} done`;
      ring.style.strokeDasharray = `${LEN}`;
      ring.dataset.offset = String(LEN * (1 - (totalN ? doneN / totalN : 0)));
      if (ringShown) ring.style.strokeDashoffset = ring.dataset.offset;

      const months = [];
      for (let off = -5; off <= 1; off++) {
        const m = monthStart(today, off);
        const v = off < 1 ? spentIn(m) + (off === 0 ? booked : 0) : next;
        months.push({ m, v, off });
      }
      const max = Math.max(1, ...months.map((x) => x.v));
      bars.innerHTML = months.map((x, i) => `<div class="bar ${x.off === 0 ? 'is-now' : ''} ${x.off > 0 ? 'is-future' : ''}" title="${fmtMonth.format(x.m)}: ${eur(x.v)}"><i style="--h:${Math.max(4, (x.v / max) * 100)}%;--bd:${i * 50}ms"></i><span>${fmtMonShort.format(x.m)}</span></div>`).join('');
      bars.setAttribute('aria-label', 'Spending by month: ' + months.map((x) => `${fmtMonth.format(x.m)} ${eur(x.v)}`).join(', '));
      if (bars._in) bars.classList.add('in');

      // Hero float card stays truthful whatever day it is.
      const fcNum = $('.fc-budget .fc-num');
      const fcSub = $('.fc-budget .fc-sub');
      if (fcNum) {
        fcNum.textContent = eur(next);
        const names = state.appts.filter((a) => sameMonth(a.date, nextMonth)).map((a) => T[a.t].name);
        fcSub.textContent = names.length ? `${names.slice(0, 2).join(' + ')}${names.length > 2 ? ' + more' : ''}, booked` : 'Booked + due treatments';
        $('.fc-budget .fc-label').textContent = `Expected in ${fmtMonth.format(nextMonth)}`;
      }
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        bars._in = true; bars.classList.add('in');
        ringShown = true; ring.style.strokeDashoffset = ring.dataset.offset;
      }, { threshold: 0.4 });
      io.observe($('.budget'));
    } else { bars._in = true; ringShown = true; }

    listeners.add(render);
    render();
  })();

  /* ───────── Privacy toggles ───────── */
  $$('[data-privacy-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      buzz(6);
      const scope = btn.closest('[data-privacy-scope]');
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      scope.classList.toggle('is-private', on);
    });
  });

  /* ───────── PLAN DEMO ───────── */
  (function plan() {
    const RITUALS = [
      { id: 'roots', name: 'Roots touch-up', zone: 'Hair', weeks: 6, price: 95 },
      { id: 'cut', name: 'Cut & style', zone: 'Hair', weeks: 8, price: 70 },
      { id: 'facial', name: 'Hydrafacial', zone: 'Face', weeks: 4, price: 110 },
      { id: 'brows', name: 'Brow shaping', zone: 'Face', weeks: 3, price: 35 },
      { id: 'botox', name: 'Botox', zone: 'Face', weeks: 16, price: 240 },
      { id: 'lips', name: 'Lip filler', zone: 'Lips', weeks: 12, price: 280 },
      { id: 'mani', name: 'Gel manicure', zone: 'Hands', weeks: 3, price: 45 },
      { id: 'massage', name: 'Massage', zone: 'Body', weeks: 4, price: 85 },
      { id: 'laser', name: 'Laser hair removal', zone: 'Hips', weeks: 6, price: 120 },
      { id: 'pedi', name: 'Pedicure', zone: 'Legs', weeks: 4, price: 55 },
      { id: 'wax', name: 'Leg wax', zone: 'Legs', weeks: 4, price: 55 },
    ];
    const REASONS = [
      { id: 'forget', title: 'I lose track of when I’m due', sub: 'Counting weeks in my head isn’t working',
        say: (n) => `You said you lose track of when you’re due. Eterna will nudge you <b>3 days before</b> each of your ${n}, so you never have to count weeks again.` },
      { id: 'money', title: 'I want to know what it all costs', sub: 'No more surprise months',
        say: () => `You said you want to know what it all costs. Here’s <b>your whole year, already forecast</b>, month by month.` },
      { id: 'notes', title: 'I want my history in one place', sub: 'Products, amounts, who did what',
        say: (n) => `You said you want your history in one place. Every session of your ${n} will keep <b>the product, the amount and the practitioner’s notes</b>.` },
      { id: 'easy', title: 'I just want to feel put-together', sub: 'Without thinking about it',
        say: () => `You said you just want to feel put-together. Eterna <b>does the remembering</b>. You just show up.` },
    ];
    const KEY = 'eterna.plan.v1';
    const root = $('[data-plan]');
    const bar = $('[data-plan-bar]');
    const meta = $('[data-plan-meta]');
    const steps = $$('.plan-step', root);
    const input = $('[data-budget-input]');
    const moneyField = $('.money-field', root);

    let st = { step: 1, selected: ['roots', 'mani'], reason: 'forget', budget: '' };
    try { const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (saved) st = { ...st, ...saved }; } catch (_) {}
    if (st.step === 4) st.step = 3; // never resume mid-build
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (_) {} };

    /* Step 1 — chips (easiest question first, defaults preselected) */
    const chipsEl = $('[data-rituals]');
    chipsEl.innerHTML = RITUALS.map((r) => `
      <button type="button" class="chip" data-id="${r.id}" aria-pressed="${st.selected.includes(r.id)}">
        <span class="check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></span>
        ${r.name}<span class="zone">${r.zone}</span>
      </button>`).join('');
    chipsEl.addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c) return;
      buzz(5);
      const id = c.dataset.id;
      const on = !st.selected.includes(id);
      st.selected = on ? [...st.selected, id] : st.selected.filter((x) => x !== id);
      c.setAttribute('aria-pressed', String(on));
      if (st.selected.length) hideError(1);
      save();
    });

    /* Step 2 — one reason (radio group, default preselected) */
    const reasonsEl = $('[data-reasons]');
    reasonsEl.innerHTML = REASONS.map((r) => `
      <button type="button" class="option" role="radio" data-id="${r.id}" aria-checked="${st.reason === r.id}" tabindex="${st.reason === r.id ? 0 : -1}">
        <span class="radio" aria-hidden="true"></span><span>${r.title}<small>${r.sub}</small></span>
      </button>`).join('');
    function pickReason(id, focus) {
      st.reason = id; save();
      $$('.option', reasonsEl).forEach((o) => {
        const on = o.dataset.id === id;
        o.setAttribute('aria-checked', String(on));
        o.tabIndex = on ? 0 : -1;
        if (on && focus) o.focus();
      });
    }
    reasonsEl.addEventListener('click', (e) => { const o = e.target.closest('.option'); if (o) { buzz(5); pickReason(o.dataset.id); } });
    reasonsEl.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const i = REASONS.findIndex((r) => r.id === st.reason);
      pickReason(REASONS[(i + d + REASONS.length) % REASONS.length].id, true);
    });

    /* Step 3 — amount (decimal keypad, kind errors, input always kept) */
    input.value = st.budget || '';
    input.addEventListener('input', () => {
      st.budget = input.value; save();
      if (!$('[data-error="3"]').hidden && validateBudget(input.value).ok) hideError(3);
    });
    $$('[data-quick]').forEach((b) => b.addEventListener('click', () => {
      buzz(5);
      input.value = b.dataset.quick;
      st.budget = input.value; save();
      hideError(3);
      input.focus({ preventScroll: true });
    }));

    function parseAmount(raw) {
      let s = String(raw).trim().replace(/[€\s]/g, '').replace(/eur$/i, '');
      if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
      else if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(',', '.');
      return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
    }
    const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // Every message: what happened, why it matters, one next step. Never blames.
    function validateBudget(raw) {
      if (!String(raw).trim()) return { ok: false, msg: '<b>There’s no amount yet.</b> Your plan needs one to compare against. Type a rough guess, like 150.' };
      const n = parseAmount(raw);
      const shown = esc(String(raw).trim().slice(0, 16));
      if (Number.isNaN(n)) return { ok: false, msg: `<b>We couldn’t read “${shown}” as an amount.</b> The forecast only understands numbers. Type it in digits, like 150.` };
      if (n <= 0) return { ok: false, msg: '<b>€0 leaves nothing to compare against.</b> Even a small amount makes the forecast useful. Type a rough guess, like 50.' };
      if (n > 50000) return { ok: false, msg: '<b>That’s more than this forecast can chart.</b> It tops out at €50,000 a month. Type a monthly amount below that.' };
      return { ok: true, value: n };
    }

    function showError(n, html) {
      const el = $(`[data-error="${n}"]`);
      el.innerHTML = `<span>${html}</span>`;
      el.hidden = false;
      if (n === 3) { moneyField.classList.add('is-invalid'); input.setAttribute('aria-invalid', 'true'); }
      buzz([8, 40, 8]);
    }
    function hideError(n) {
      const el = $(`[data-error="${n}"]`);
      el.hidden = true;
      if (n === 3) { moneyField.classList.remove('is-invalid'); input.removeAttribute('aria-invalid'); }
    }

    const PROGRESS = { 1: 18, 2: 50, 3: 80, 4: 80, 5: 100 };
    const META = { 1: 'Question 1 of 3', 2: 'Question 2 of 3', 3: 'Last question · almost done', 4: 'Almost there', 5: '' };

    function go(n, { back = false, focus = true } = {}) {
      st.step = n; if (n !== 4) save();
      steps.forEach((s) => {
        const on = Number(s.dataset.step) === n;
        s.hidden = !on;
        s.classList.toggle('is-back', on && back);
        if (on) { s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
      });
      bar.style.width = PROGRESS[n] + '%';
      meta.textContent = META[n];
      meta.hidden = !META[n];
      if (focus) {
        const q = $(`.plan-step[data-step="${n}"] .plan-q`, root);
        q.focus({ preventScroll: true });
        const r = root.getBoundingClientRect();
        if (r.top < 60 || r.top > window.innerHeight * 0.5) {
          root.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
        }
      }
    }

    $('[data-step="1"]', root).addEventListener('submit', (e) => {
      e.preventDefault();
      if (!st.selected.length) return showError(1, '<b>Nothing is selected yet.</b> Your plan needs at least one ritual to build around. Tap anything you keep up with.');
      hideError(1); buzz(8); go(2);
    });
    $('[data-step="2"]', root).addEventListener('submit', (e) => { e.preventDefault(); buzz(8); go(3); });
    $('[data-step="3"]', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const v = validateBudget(input.value);
      if (!v.ok) { showError(3, v.msg); input.focus({ preventScroll: true }); return; }
      hideError(3); buzz(10);
      build(v.value);
    });
    $$('[data-back]', root).forEach((b) => b.addEventListener('click', () => go(st.step - 1, { back: true })));
    $('[data-restart]', root).addEventListener('click', () => go(1, { back: true }));

    /* Labor illusion: tell them what's happening; progress speeds up at the end, never stalls. */
    function build(budget) {
      go(4);
      const items = $$('[data-build-list] li', root);
      items.forEach((li) => li.classList.remove('is-active', 'is-done'));
      const total = reduced() ? 900 : 2600;
      const start = performance.now();
      const from = PROGRESS[3];
      bar.style.transition = 'none';
      function frame(now) {
        const t = Math.min(1, (now - start) / total);
        const eased = t * t * (0.6 + 0.4 * t); // gentle start, accelerating finish
        bar.style.width = (from + (100 - from) * eased) + '%';
        const idx = Math.min(items.length - 1, Math.floor(t * items.length));
        items.forEach((li, i) => {
          li.classList.toggle('is-done', i < idx || t === 1);
          li.classList.toggle('is-active', i === idx && t < 1);
        });
        if (t < 1) requestAnimationFrame(frame);
        else {
          bar.style.transition = '';
          setTimeout(() => showPlan(budget, true), reduced() ? 0 : 260);
        }
      }
      requestAnimationFrame(frame);
    }

    function computePlan() {
      const chosen = RITUALS.filter((r) => st.selected.includes(r.id));
      const months = Array(12).fill(0);
      const rows = chosen.map((r, idx) => {
        const offset = (idx * 2 + 1) % r.weeks; // stagger first visits
        const hits = [];
        for (let w = offset; w < 52; w += r.weeks) hits.push(w);
        hits.forEach((w) => { months[Math.min(11, Math.floor((w / 52) * 12))] += r.price; });
        return { ...r, hits, yearly: hits.length * r.price };
      });
      const yearly = rows.reduce((x, r) => x + r.yearly, 0);
      const visits = rows.reduce((x, r) => x + r.hits.length, 0);
      const zones = new Set(rows.map((r) => r.zone)).size;
      const busiest = months.indexOf(Math.max(...months));
      return { rows, yearly, monthly: yearly / 12, visits, zones, months, busiest };
    }

    function showPlan(budget, celebrate) {
      const p = computePlan();
      go(5, { focus: celebrate });
      const reason = REASONS.find((r) => r.id === st.reason) || REASONS[0];
      $('[data-sayback]', root).innerHTML = reason.say(plural(p.rows.length, 'ritual', 'rituals'));

      ['[data-stat-month]', '[data-stat-visits]', '[data-stat-zones]'].forEach((s) => { const el = $(s, root); el._shape = null; });
      setRoll($('[data-stat-month]', root), 0, { animate: false });
      setRoll($('[data-stat-visits]', root), 0, { animate: false });
      setRoll($('[data-stat-zones]', root), 0, { animate: false });
      $('[data-stat-zones-label]', root).textContent = p.zones === 1 ? 'zone cared for' : 'zones cared for';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setRoll($('[data-stat-month]', root), p.monthly);
        setRoll($('[data-stat-visits]', root), p.visits);
        setRoll($('[data-stat-zones]', root), p.zones);
      }));

      // Year at a glance
      const year = $('[data-year]', root);
      const labels = Array.from({ length: 12 }, (_, i) => fmtMonShort.format(monthStart(today, i)).charAt(0));
      year.innerHTML = p.rows.map((r, ri) => `
        <div class="year-row"><span class="yn">${r.name}</span><div class="year-track">${r.hits.map((w, wi) =>
          `<i style="left:${(w / 52) * 100}%;--dd:${celebrate && !reduced() ? 300 + ri * 90 + wi * 22 : 0}ms"></i>`).join('')}</div></div>`).join('') +
        `<div class="year-months" aria-hidden="true"><span></span><div>${labels.map((l) => `<span>${l}</span>`).join('')}</div></div>`;
      year.setAttribute('aria-label', `Your next 12 months: ${p.rows.map((r) => `${r.name} ${plural(r.hits.length, 'time', 'times')}`).join(', ')}.`);

      const avg = Math.round(p.monthly);
      const diff = Math.round(budget - avg);
      const busy = fmtMonth.format(monthStart(today, p.busiest));
      const busyAmt = eur(p.months[p.busiest]);
      let cmp;
      if (Math.abs(diff) <= Math.max(5, budget * 0.05)) cmp = `That’s <b>right around the ${eur(budget)}</b> you usually spend. Your busiest month is ${busy}, at ${busyAmt}.`;
      else if (diff > 0) cmp = `That’s <b>${eur(diff)} a month under</b> the ${eur(budget)} you set, with room for a treat. Your busiest month is ${busy}, at ${busyAmt}.`;
      else cmp = `That’s ${eur(-diff)} a month more than the ${eur(budget)} you usually spend. Your busiest month is <b>${busy}, at ${busyAmt}</b>. Eterna shows it to you early, so it never catches you off guard.`;
      $('[data-compare]', root).innerHTML = cmp;

      $('[data-ritual-list]', root).innerHTML = p.rows.map((r) => `
        <li><div><div>${r.name}</div><div class="rl-sub">Every ${r.weeks} weeks · ${plural(r.hits.length, 'visit', 'visits')} a year</div></div><div class="rl-cost">${eur(r.yearly)} / yr</div></li>`).join('');

      if (celebrate) { buzz([12, 60, 18]); confetti(); }
    }

    /* The biggest animation, saved for the biggest moment. */
    function confetti() {
      if (reduced() || !Element.prototype.animate) return;
      const host = $('[data-confetti]', root);
      host.innerHTML = '';
      const colors = ['#94472F', '#A94A63', '#E5B5A2', '#D9A441', '#F3E2DA', '#C0694A'];
      const W = root.clientWidth;
      for (let i = 0; i < 70; i++) {
        const el = document.createElement('i');
        const size = 6 + Math.random() * 8;
        el.style.width = size + 'px';
        el.style.height = size * (0.5 + Math.random() * 0.6) + 'px';
        el.style.background = colors[i % colors.length];
        host.appendChild(el);
        const angle = (Math.random() * Math.PI) - Math.PI; // upward fan
        const speed = 180 + Math.random() * 260;
        const dx = Math.cos(angle) * speed * (W / 700);
        const dy = Math.sin(angle) * speed;
        const rot = (Math.random() - 0.5) * 720;
        el.animate([
          { transform: 'translate(-50%, 0) rotate(0deg) scale(.4)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx * 0.7}px), ${dy * 0.8}px) rotate(${rot * 0.6}deg) scale(1)`, opacity: 1, offset: 0.45 },
          { transform: `translate(calc(-50% + ${dx}px), ${dy * 0.4 + 340}px) rotate(${rot}deg) scale(.9)`, opacity: 0 },
        ], { duration: 1400 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)', delay: Math.random() * 120, fill: 'forwards' })
          .onfinish = () => el.remove();
      }
    }

    // Resume where they left off — nothing they typed is lost on reload.
    if (st.step === 5) {
      const v = validateBudget(st.budget);
      if (v.ok) showPlan(v.value, false); else go(3, { focus: false });
    } else {
      go(st.step, { focus: false });
    }
  })();

  /* ───────── CRAFT demos ───────── */
  (function craft() {
    const roll = $('[data-craft-roll]');
    let v = 1195;
    primeRoll(roll, v);
    $('[data-craft-reroll]').addEventListener('click', () => { buzz(6); v += 45; roll._seen = true; setRoll(roll, v); });

    const press = $('[data-press-demo]');
    const down = () => { press.classList.add('is-held'); press.textContent = 'Feels good'; buzz(8); };
    const up = () => { press.classList.remove('is-held'); press.textContent = 'Hold me'; };
    press.addEventListener('pointerdown', down);
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((ev) => press.addEventListener(ev, up));
    press.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(); });
    press.addEventListener('keyup', up);
  })();
})();
