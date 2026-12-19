(() => {
  const PHONE = '+19092014253';
  const PRICES = {
    full:     { car: 80, suv: 90, name: 'Full detail' },
    exterior: { car: 45, suv: 50, name: 'Exterior wash' },
    interior: { car: 50, suv: 55, name: 'Interior detail' },
  };
  const VEH = { car: 'Car', suv: 'SUV / Truck' };
  const SCREENS = ['home', 'prices', 'quote', 'contact'];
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
    if (s.date) lines.push('Preferred date: ' + fmtDate(s.date));
    if (s.time) lines.push('Time window: ' + s.time);
    if (s.address) lines.push('Address/area: ' + s.address);
    if (s.notes) lines.push('Notes: ' + s.notes);
    lines.push('Please confirm availability and final price. Thank you!');
    return lines.join('\n');
  }

  // iOS uses "&body=", Android uses "?body=". "?&body=" works on both.
  const smsHref = body => 'sms:' + PHONE + '?&body=' + encodeURIComponent(body);

  form.addEventListener('change', () => { refreshPackagePrices(); estimate(); });
  form.addEventListener('input', estimate);

  const today = new Date();
  $('#date').min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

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

  refreshPackagePrices();
  estimate();
  routeFromHash();
})();
