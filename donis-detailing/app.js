(() => {
  const PHONE = '+19092014253';
  const PRICES = {
    full:     { car: 80, suv: 90, name: 'Full detail' },
    exterior: { car: 45, suv: 50, name: 'Exterior wash' },
    interior: { car: 50, suv: 55, name: 'Interior detail' },
  };
  const VEH = { car: 'Car', suv: 'SUV / Truck' };
  const SCREENS = ['home', 'prices', 'quote', 'contact', 'dashboard'];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- routing ---------- */
  function show(name, scroll = true) {
    if (!SCREENS.includes(name)) name = 'home';
    $$('.screen').forEach(s => {
      const on = s.dataset.screen === name;
      s.hidden = !on;
      s.classList.toggle('is-active', on);
    });
    $$('.tabbar a').forEach(a => {
      if (a.dataset.tab === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.body.dataset.screen = name;
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  const routeFromHash = () => show((location.hash || '#home').slice(1));
  window.addEventListener('hashchange', routeFromHash);

  /* links that preselect a package */
  let pendingPick = null;
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => { pendingPick = a.dataset.pick; }));

  /* ---------- prices screen toggle ---------- */
  let priceVeh = 'car';
  const priceSeg = $('#priceSeg');
  priceSeg.addEventListener('click', e => {
    const b = e.target.closest('button[data-veh]');
    if (!b || b.dataset.veh === priceVeh) return;
    priceVeh = b.dataset.veh;
    $$('button', priceSeg).forEach(x => x.setAttribute('aria-selected', String(x === b)));
    $$('.pc-price').forEach(p => {
      p.classList.add('swap');
      setTimeout(() => { p.textContent = '$' + p.dataset[priceVeh]; p.classList.remove('swap'); }, 220);
    });
  });

  /* ---------- quote form ---------- */
  const form = $('#quoteForm');
  const state = () => ({
    vehicle: (form.querySelector('input[name=vehicle]:checked') || {}).value || '',
    pkg: (form.querySelector('input[name=package]:checked') || {}).value || '',
    addons: $$('input[name=addon]:checked', form).map(i => i.value),
    date: $('#date').value,
    time: $('#time').value,
    address: $('#address').value.trim(),
    name: $('#name').value.trim(),
    notes: $('#notes').value.trim(),
  });

  function refreshPackagePrices() {
    const v = state().vehicle || 'car';
    $$('[data-p]').forEach(em => { em.textContent = '$' + PRICES[em.dataset.p][v]; });
  }

  function estimate() {
    const s = state();
    const nameEl = $('#estName'), priceEl = $('#estPrice');
    if (s.vehicle && s.pkg) {
      nameEl.textContent = PRICES[s.pkg].name + ' · ' + VEH[s.vehicle];
      priceEl.textContent = '$' + PRICES[s.pkg][s.vehicle];
    } else if (s.pkg) {
      nameEl.textContent = PRICES[s.pkg].name + ' · choose a vehicle';
      priceEl.textContent = 'from $' + PRICES[s.pkg].car;
    } else {
      nameEl.textContent = 'Choose a vehicle and package';
      priceEl.textContent = '—';
    }
    $('#estAddonsRow').hidden = s.addons.length === 0;
    $('#previewText').textContent = buildMessage(s);
  }

  function fmtDate(v) {
    if (!v) return '';
    const [y, m, d] = v.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function buildMessage(s) {
    const lines = ['Hi Donis! I would like to request a detailing appointment.'];
    if (s.name) lines.push('Name: ' + s.name);
    if (s.vehicle) lines.push('Vehicle: ' + VEH[s.vehicle]);
    if (s.pkg) {
      const price = s.vehicle ? '$' + PRICES[s.pkg][s.vehicle] : 'from $' + PRICES[s.pkg].car;
      lines.push('Package: ' + PRICES[s.pkg].name + ' (' + price + ')');
    }
    if (s.addons.length) lines.push('Add-ons (quoted on request): ' + s.addons.join(', '));
    if (s.date && s.time) lines.push('Preferred slot (sample availability): ' + fmtDate(s.date) + ', ' + s.time);
    else if (s.date) lines.push('Preferred date: ' + fmtDate(s.date));
    if (s.address) lines.push('Address/area: ' + s.address);
    if (s.notes) lines.push('Notes: ' + s.notes);
    lines.push('Please confirm availability and final price. Thank you!');
    return lines.join('\n');
  }

  // iOS uses "&body=", Android uses "?body=". "?&body=" works on both.
  const smsHref = body => 'sms:' + PHONE + '?&body=' + encodeURIComponent(body);

  form.addEventListener('change', () => { refreshPackagePrices(); estimate(); });
  form.addEventListener('input', estimate);


  form.addEventListener('submit', e => {
    e.preventDefault();
    const s = state();
    const missing = [];
    if (!s.vehicle) missing.push('vehicle type');
    if (!s.pkg) missing.push('package');
    if (!s.address) missing.push('address or area');
    if (!s.name) missing.push('name');
    $('#address').closest('.field').classList.toggle('invalid', !s.address);
    $('#name').closest('.field').classList.toggle('invalid', !s.name);
    const err = $('#formError');
    if (missing.length) {
      err.textContent = 'Please add your ' + missing.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.';
      err.hidden = false;
      const first = !s.vehicle ? $('#vehChoice') : !s.pkg ? $('#pkgChoice') : !s.address ? $('#address') : $('#name');
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    err.hidden = true;
    saveRequest(s);
    window.location.href = smsHref(buildMessage(s));
  });

  $('#copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(buildMessage(state())); $('#copyBtn').textContent = 'Copied'; }
    catch { $('#copyBtn').textContent = 'Select the text to copy'; }
    setTimeout(() => { $('#copyBtn').textContent = 'Copy message'; }, 2200);
  });

  /* apply a package chosen from Home or Prices */
  window.addEventListener('hashchange', () => {
    if (location.hash === '#quote' && pendingPick) {
      const r = form.querySelector('input[name=package][value="' + pendingPick + '"]');
      if (r) r.checked = true;
      pendingPick = null;
      refreshPackagePrices(); estimate();
    }
  });

  /* ---------- install hint ---------- */
  let deferredPrompt = null;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) $$('.install').forEach(c => c.hidden = true);
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferredPrompt = e;
    $('#installBtn').hidden = false;
  });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null; $('#installBtn').hidden = true;
  });

  /* ---------- service worker ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }


  /* ---------- sample availability calendar ---------- */
  const SLOTS = ['8:00 AM', '10:30 AM', '1:00 PM', '3:30 PM'];
  const DAYS = 14;
  const pad2 = n => String(n).padStart(2, '0');
  const key = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const hash = str => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0); };

  /* deterministic per date: 0–2 "booked" slots, never all four */
  function sampleBooked(k) {
    const h = hash('donis-' + k);
    const count = h % 3;
    const order = [0, 1, 2, 3].sort((a, b) => ((h >> (a * 3 + 2)) % 7) - ((h >> (b * 3 + 2)) % 7) || a - b);
    return order.slice(0, count);
  }
  function isBooked(k, i) {
    if (sampleBooked(k).includes(i)) return true;
    return allAppts().some(a => a.date === k && a.time === SLOTS[i]);
  }

  let calDay = null;
  function renderCalendar() {
    const t = today0();
    const start = addDays(t, -t.getDay());
    const end = addDays(t, DAYS - 1);
    const grid = $('#calGrid');
    grid.innerHTML = '';
    $('#calRange').textContent = t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' – ' + end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    for (let d = new Date(start); d <= end || d.getDay() !== 0; d = addDays(d, 1)) {
      const inRange = d >= t && d <= end;
      if (!inRange) { const e = document.createElement('span'); e.className = 'cd empty'; grid.appendChild(e); continue; }
      const k = key(d);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cd'; b.dataset.day = k;
      b.setAttribute('aria-pressed', String(k === calDay));
      const open = SLOTS.filter((_, i) => !isBooked(k, i)).length;
      b.setAttribute('aria-label', d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + open + ' sample slots open');
      b.innerHTML = '<small>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b><i class="' + (open ? '' : 'none') + '"></i>';
      if (k === key(t)) b.classList.add('today');
      if (open === 0) b.classList.add('full');
      b.addEventListener('click', () => { calDay = k; if ($('#date').value !== k) { $('#date').value = ''; $('#time').value = ''; } renderCalendar(); estimate(); });
      grid.appendChild(b);
    }
    renderSlots();
  }
  function renderSlots() {
    const box = $('#slots'); box.innerHTML = '';
    if (!calDay) { $('#slotsTitle').textContent = 'Tap a day to see time slots'; $('#slots').hidden = true; }
    else {
      const d = fromKey(calDay);
      $('#slotsTitle').textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      box.hidden = false;
      SLOTS.forEach((slot, i) => {
        const booked = isBooked(calDay, i);
        const sel = $('#date').value === calDay && $('#time').value === slot;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'slot' + (booked ? ' booked' : '');
        b.disabled = booked;
        b.setAttribute('aria-pressed', String(sel));
        b.innerHTML = '<b>' + slot + '</b><small>' + (booked ? 'Booked' : sel ? 'Selected' : 'Available') + '</small>';
        b.addEventListener('click', () => {
          if (sel) { $('#date').value = ''; $('#time').value = ''; }
          else { $('#date').value = calDay; $('#time').value = slot; }
          renderSlots(); estimate();
        });
        box.appendChild(b);
      });
    }
    const dv = $('#date').value, tv = $('#time').value;
    $('#calPicked').innerHTML = dv && tv
      ? 'Selected: <b>' + fromKey(dv).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + tv + '</b>'
      : 'No time selected yet <small>optional</small>';
  }

  /* ---------- demo data (owner dashboard) ---------- */
  const STORE = 'donis-demo-requests-v1';
  const readReqs = () => { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; } };
  const writeReqs = a => { try { localStorage.setItem(STORE, JSON.stringify(a)); } catch {} };

  const CLIENTS = [
    { name: 'Maya R.',   veh: 'car', model: 'Honda Civic',     phone: '9095550101', notes: 'Gate code needed for entry.' },
    { name: 'Jordan K.', veh: 'suv', model: 'Ford F-150',      phone: '9095550102', notes: 'Usually books on weekends.' },
    { name: 'Elena P.',  veh: 'suv', model: 'Toyota RAV4',     phone: '9095550103', notes: 'Water and power available on site.' },
    { name: 'Chris M.',  veh: 'car', model: 'Tesla Model 3',   phone: '9095550104', notes: 'Asks for wax spray add-on.' },
    { name: 'Alicia T.', veh: 'suv', model: 'Chevy Tahoe',     phone: '9095550105', notes: 'Two vehicles, books together.' },
    { name: 'Sam L.',    veh: 'car', model: 'BMW 3 Series',    phone: '9095550106', notes: 'Prefers morning slots.' },
    { name: 'Noah B.',   veh: 'suv', model: 'Toyota Tacoma',   phone: '9095550107', notes: 'Work truck, heavy dust.' },
    { name: 'Priya S.',  veh: 'car', model: 'Hyundai Sonata',  phone: '9095550108', notes: 'Leather conditioner add-on.' },
  ];
  const AREAS = ['Rancho Cucamonga', 'Ontario', 'Fontana', 'Upland', 'Rialto', 'Chino', 'San Bernardino'];
  // [day offset from today, slot index, client index, package, status override]
  const SEED = [
    [-21, 1, 0, 'full'], [-16, 0, 2, 'interior'], [-12, 2, 1, 'full'], [-9, 3, 3, 'exterior'],
    [-7, 0, 5, 'interior'], [-5, 1, 4, 'full'], [-3, 2, 6, 'exterior'], [-2, 0, 7, 'full'], [-1, 3, 0, 'interior'],
    [0, 0, 1, 'full'], [0, 1, 3, 'exterior'], [0, 2, 4, 'interior'], [0, 3, 2, 'full'],
    [1, 0, 5, 'full'], [1, 2, 7, 'exterior'],
    [2, 1, 0, 'interior'], [2, 3, 6, 'full', 'Pending'],
    [3, 0, 4, 'full'], [4, 2, 1, 'interior'],
    [5, 1, 3, 'full', 'Pending'], [6, 3, 2, 'exterior'],
    [8, 0, 7, 'full'], [9, 2, 5, 'interior', 'Pending'], [11, 1, 0, 'full'], [13, 3, 6, 'exterior'],
  ];
  function sampleAppts() {
    const t = today0(), now = new Date();
    return SEED.map(([off, si, ci, pkg, st], n) => {
      const d = addDays(t, off), c = CLIENTS[ci];
      let status = st || 'Confirmed';
      if (off < 0) status = 'Done';
      if (off === 0) {
        const hr = [8, 10.5, 13, 15.5][si];
        status = (now.getHours() + now.getMinutes() / 60) > hr + 2 ? 'Done' : status;
      }
      return { id: 's' + n, date: key(d), time: SLOTS[si], client: c.name, veh: c.veh, model: c.model, pkg, price: PRICES[pkg][c.veh], area: AREAS[(ci + n) % AREAS.length], status, sample: true };
    });
  }
  function shortName(full) {
    const parts = full.trim().split(/\s+/);
    return parts.length > 1 ? parts[0] + ' ' + parts[parts.length - 1][0].toUpperCase() + '.' : parts[0];
  }
  function requestAppts() {
    return readReqs().map(r => ({ ...r, client: shortName(r.name), status: 'Pending', sample: false }));
  }
  const allAppts = () => sampleAppts().concat(requestAppts());

  function saveRequest(s) {
    const reqs = readReqs();
    const t = today0();
    reqs.push({
      id: 'r' + Date.now(), date: s.date || key(t), time: s.time || 'Time to confirm', unscheduled: !(s.date && s.time),
      name: s.name, veh: s.vehicle, model: VEH[s.vehicle], pkg: s.pkg, price: PRICES[s.pkg][s.vehicle],
      area: s.address, addons: s.addons, notes: s.notes, created: key(t),
    });
    writeReqs(reqs.slice(-20));
  }

  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + n.toLocaleString('en-US');
  const tIdx = tm => { const i = SLOTS.indexOf(tm); return i < 0 ? 9 : i; };
  const byWhen = (a, b) => a.date.localeCompare(b.date) || tIdx(a.time) - tIdx(b.time);

  function apptRow(a, showDate) {
    const d = fromKey(a.date);
    return '<div class="appt' + (a.sample ? '' : ' is-new') + '">' +
      '<div class="ap-time">' + (showDate ? '<small>' + d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + '</small>' : '') + '<b>' + esc(a.time) + '</b></div>' +
      '<div class="ap-main"><b>' + esc(a.client) + (a.sample ? '' : ' <em class="new-tag">New request</em>') + '</b>' +
      '<span>' + esc(a.model) + ' · ' + VEH[a.veh] + ' · ' + PRICES[a.pkg].name + '</span>' +
      '<span class="ap-area">' + esc(a.area) + '</span></div>' +
      '<div class="ap-side"><b>' + money(a.price) + '</b><span class="st st-' + a.status.toLowerCase() + '">' + a.status + '</span></div>' +
      '</div>';
  }
  const empty = msg => '<p class="empty">' + msg + '</p>';

  let agendaDay = null;
  function renderDashboard() {
    const t = today0(), tk = key(t), endK = key(addDays(t, DAYS - 1));
    const appts = allAppts();
    $('#dashDate').textContent = t.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    // week = Sunday to Saturday containing today
    const ws = key(addDays(t, -t.getDay())), we = key(addDays(t, 6 - t.getDay()));
    const week = appts.filter(a => a.date >= ws && a.date <= we);
    const revenue = week.reduce((n, a) => n + a.price, 0);
    const pending = appts.filter(a => a.status === 'Pending' && a.date >= tk).length;
    const upcomingN = appts.filter(a => a.date > tk && a.date <= endK).length;
    $('#dashStats').innerHTML = [
      ['Bookings this week', week.length, 'Sun – Sat'],
      ['Est. revenue this week', money(revenue), 'Flyer prices only'],
      ['Pending requests', pending, 'Awaiting confirmation'],
      ['Upcoming', upcomingN, 'Next 13 days'],
    ].map(([l, v, sub]) => '<div class="stat"><span>' + l + '</span><b>' + v + '</b><small>' + sub + '</small></div>').join('');

    // agenda strip
    if (!agendaDay || agendaDay < tk || agendaDay > endK) agendaDay = tk;
    const strip = $('#agendaStrip'); strip.innerHTML = '';
    for (let i = 0; i < DAYS; i++) {
      const d = addDays(t, i), k = key(d);
      const n = appts.filter(a => a.date === k).length;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ag-day' + (k === tk ? ' today' : '');
      b.setAttribute('aria-pressed', String(k === agendaDay));
      b.setAttribute('aria-label', d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + n + ' appointments');
      b.innerHTML = '<small>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b><i>' + (n ? n : '') + '</i>';
      b.addEventListener('click', () => { agendaDay = k; renderDashboard(); });
      strip.appendChild(b);
    }
    const dayAppts = appts.filter(a => a.date === agendaDay).sort(byWhen);
    $('#agendaList').innerHTML = dayAppts.length ? dayAppts.map(a => apptRow(a, false)).join('') : empty('No appointments on this day.');

    const todays = appts.filter(a => a.date === tk).sort(byWhen);
    $('#todayCount').textContent = todays.length + (todays.length === 1 ? ' appointment' : ' appointments');
    $('#todayList').innerHTML = todays.length ? todays.map(a => apptRow(a, false)).join('') : empty('No appointments today.');

    const up = appts.filter(a => a.date > tk && a.date <= endK).sort(byWhen);
    $('#upCount').textContent = up.length + ' scheduled';
    $('#upList').innerHTML = up.length ? up.map(a => apptRow(a, true)).join('') : empty('Nothing scheduled yet.');

    // clients (CRM)
    const reqs = readReqs();
    const clients = CLIENTS.map(c => {
      const mine = appts.filter(a => a.sample && a.client === c.name);
      const past = mine.filter(a => a.date <= tk).sort(byWhen);
      const next = mine.filter(a => a.date > tk).sort(byWhen)[0];
      const last = past[past.length - 1];
      return { ...c, visits: past.length, last: last ? fromKey(last.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + PRICES[last.pkg].name : '—', next: next ? fromKey(next.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '' };
    });
    const newOnes = reqs.map(r => ({ name: shortName(r.name), model: 'New request', veh: r.veh, phone: '', visits: 0, last: '—', next: r.unscheduled ? 'To confirm' : fromKey(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), notes: r.notes || 'Requested ' + PRICES[r.pkg].name + ' via the booking form.', isNew: true }));
    const all = newOnes.reverse().concat(clients);
    $('#clientCount').textContent = all.length + ' clients';
    $('#clientList').innerHTML = all.map(c => '<div class="client' + (c.isNew ? ' is-new' : '') + '">' +
      '<div class="cl-top"><span class="cl-av">' + esc(c.name[0]) + '</span><div class="cl-id"><b>' + esc(c.name) + (c.isNew ? ' <em class="new-tag">New</em>' : '') + '</b><span>' + esc(c.model) + ' · ' + VEH[c.veh] + '</span></div>' +
      (c.phone ? '<div class="cl-actions"><a href="tel:+1' + c.phone + '" aria-label="Call ' + esc(c.name) + ' (sample number)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4-1.8 1.3a11 11 0 0 0 6.4 6.4l1.3-1.8 4 1.4v2.6a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1z"/></svg></a>' +
      '<a href="sms:+1' + c.phone + '" aria-label="Text ' + esc(c.name) + ' (sample number)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg></a></div>' : '') + '</div>' +
      '<div class="cl-meta"><div><small>Last service</small><span>' + esc(c.last) + '</span></div><div><small>Total visits</small><span>' + c.visits + '</span></div><div><small>Next</small><span>' + (esc(c.next) || '—') + '</span></div></div>' +
      '<p class="cl-note">' + esc(c.notes) + '</p></div>').join('');
  }

  $('#resetDemo').addEventListener('click', () => {
    writeReqs([]);
    $('#date').value = ''; $('#time').value = ''; calDay = null; agendaDay = null;
    renderCalendar(); renderDashboard(); estimate();
    $('#resetDemo').textContent = 'Demo reset';
    setTimeout(() => { $('#resetDemo').textContent = 'Reset demo'; }, 1800);
  });

  window.addEventListener('hashchange', () => { if (location.hash === '#dashboard') renderDashboard(); });
  window.addEventListener('storage', e => { if (e.key === STORE) renderDashboard(); });

  refreshPackagePrices();
  estimate();
  renderCalendar();
  routeFromHash();
  if (location.hash === '#dashboard') renderDashboard();
})();
