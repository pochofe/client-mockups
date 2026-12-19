(() => {
'use strict';
const CFG = window.LAV_CONFIG;
const KEY = 'lavanderia-managua-demo-v1';
const STATUSES = ['recibido', 'proceso', 'listo', 'entregado'];
const STATUS_LABEL = { recibido: 'Recibido', proceso: 'En proceso', listo: 'Listo', entregado: 'Entregado' };
const NEXT_LABEL = { recibido: 'Pasar a “En proceso”', proceso: 'Pasar a “Listo”', listo: 'Marcar entregado' };
const MODES = { entrega: 'Entrega a domicilio', recoleccion: 'Recolección', tienda: 'En tienda' };
const MODE_SHORT = { entrega: 'Entrega', recoleccion: 'Recolección', tienda: 'En tienda' };

/* ---------------- utils ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MON_S = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const longDate = d => DAYS[d.getDay()] + ' ' + d.getDate() + ' de ' + MONTHS[d.getMonth()];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function relDate(s) {
  const t = today();
  if (s === t) return 'Hoy';
  if (s === iso(addDays(new Date(), 1))) return 'Mañana';
  if (s === iso(addDays(new Date(), -1))) return 'Ayer';
  const d = fromIso(s);
  return cap(DAYS[d.getDay()].slice(0, 3)) + ' ' + d.getDate() + ' ' + MON_S[d.getMonth()];
}
const money = n => CFG.currency + Math.round(n).toLocaleString('en-US');
const digits = p => String(p || '').replace(/\D/g, '');
function fmtPhone(p) {
  const d = digits(p); const local = d.startsWith(CFG.countryCode) && d.length > 8 ? d.slice(CFG.countryCode.length) : d;
  return '+' + CFG.countryCode + ' ' + (local.length === 8 ? local.slice(0, 4) + ' ' + local.slice(4) : local);
}
const waNumber = p => { const d = digits(p); return d.length === 8 ? CFG.countryCode + d : d; };
const haptic = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const I = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 19.5l1.1-4A8 8 0 1 1 20 11.5z"/><path d="M9 8.5c0 3 3.5 6.5 6.5 6.5l1-1.5-2-1-1 1a5 5 0 0 1-2.5-2.5l1-1-1-2z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
  receipt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  nav: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3L3 10.5l7.5 3L13.5 21z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 12v8h14v-8"/></svg>',
  print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="9" rx="1.5"/><path d="M7 14h10v7H7z"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

/* ---------------- sample data ---------------- */
function seed() {
  const t = new Date();
  const d = n => iso(addDays(t, n));
  const clients = [
    { id: 'c1', name: 'Carmen Gutiérrez (muestra)', phone: '+505 8000 0101', zone: 'Vistas de Momotombo', address: 'Etapa II, casa 15', notes: 'Prefiere entrega después de las 5 pm.' },
    { id: 'c2', name: 'José Ramón Vega (muestra)', phone: '+505 8000 0102', zone: 'Villa Sandino', address: 'Frente a la pulpería La Esquina', notes: '' },
    { id: 'c3', name: 'María Fernanda López (muestra)', phone: '+505 8000 0103', zone: 'Bello Horizonte', address: 'Rotonda, 2 cuadras al lago, casa K-14', notes: 'Paga por transferencia.' },
    { id: 'c4', name: 'Carlos Alberto Ruiz (muestra)', phone: '+505 8000 0104', zone: 'Altamira', address: 'De la Vicky, 1 cuadra al sur', notes: 'Trajes de oficina cada semana.' },
    { id: 'c5', name: 'Ana Lucía Morales (muestra)', phone: '+505 8000 0105', zone: 'Los Robles', address: 'Casa 27, portón verde', notes: '' },
    { id: 'c6', name: 'Pedro Joaquín (muestra)', phone: '+505 8000 0106', zone: 'Ciudad Sandino', address: 'Zona 3, del mercado 3 c. abajo', notes: 'Llamar antes de llegar.' }
  ];
  const P = id => CFG.prices.find(p => p.id === id);
  const it = (id, qty) => ({ priceId: id, name: P(id).name, unit: P(id).unit, price: P(id).price, qty });
  const mk = (n, clientId, items, mode, status, paid, created, due, notes = '') =>
    ({ id: 'o' + n, num: n, clientId, items, mode, status, paid, created, due, notes, routeDone: false });
  const orders = [
    mk(101, 'c1', [it('seco-edredon', 1)], 'entrega', 'proceso', false, d(0), d(1)),
    mk(102, 'c2', [it('planchado', 1)], 'tienda', 'recibido', false, d(0), d(0)),
    mk(103, 'c3', [it('ciclo', 2), it('planchado', 1)], 'recoleccion', 'recibido', false, d(0), d(0), 'Recoger en la mañana.'),
    mk(104, 'c4', [it('seco-saco', 2), it('seco-pantalon', 2)], 'entrega', 'listo', true, d(-1), d(0)),
    mk(105, 'c5', [it('docena', 2)], 'entrega', 'listo', false, d(-1), d(0)),
    mk(106, 'c6', [it('ciclo', 1)], 'recoleccion', 'proceso', false, d(0), d(1)),
    mk(107, 'c4', [it('seco-camisa', 3)], 'tienda', 'entregado', true, d(-2), d(-1)),
    mk(108, 'c3', [it('seco-vestido', 1), it('planchado', 1)], 'entrega', 'entregado', true, d(-4), d(-3)),
    mk(109, 'c5', [it('ciclo', 1), it('docena', 1)], 'tienda', 'entregado', true, d(-5), d(-5))
  ];
  return { v: 1, clients, orders, prices: CFG.prices.map(p => ({ ...p })), nextNum: 110 };
}

let state;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) return s; } } catch (e) {}
  return seed();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
state = load();

/* ---------------- model helpers ---------------- */
const client = id => state.clients.find(c => c.id === id);
const order = id => state.orders.find(o => o.id === id);
const total = o => o.items.reduce((s, i) => s + i.price * i.qty, 0);
const shortName = c => (c ? c.name.replace(/\s*\(muestra\)\s*/i, '') : 'Cliente');
const initials = c => shortName(c).split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const itemsText = o => o.items.map(i => i.qty + ' × ' + i.name).join(' · ');
const statusIdx = s => STATUSES.indexOf(s);

function waMessage(o) {
  const c = client(o.clientId); const n = shortName(c).split(' ')[0];
  const tk = CFG.ticketPrefix + '-' + o.num; const biz = CFG.businessName;
  const due = o.paid ? 'Ya está pagado, ¡gracias!' : 'Total: ' + money(total(o)) + ' (pendiente de pago).';
  switch (o.status) {
    case 'recibido': return 'Hola ' + n + ', recibimos su pedido ' + tk + ' en ' + biz + '. Le avisamos por aquí cuando esté listo. ¡Gracias!';
    case 'proceso': return 'Hola ' + n + ', su pedido ' + tk + ' está en proceso en ' + biz + '. Le avisamos apenas esté listo.';
    case 'listo': return 'Hola ' + n + ', su ropa está lista (' + tk + '). ' + (o.mode === 'entrega' ? 'Se la llevamos a ' + c.zone + '.' : o.mode === 'recoleccion' ? 'Se la llevamos a ' + c.zone + '.' : 'Puede pasar a recogerla en tienda.') + ' ' + due;
    default: return 'Hola ' + n + ', gracias por confiar en ' + biz + '. Su pedido ' + tk + ' fue entregado. ¡Que tenga buen día!';
  }
}
const waLink = (o) => 'https://wa.me/' + waNumber(client(o.clientId).phone) + '?text=' + encodeURIComponent(waMessage(o));
const waClientLink = c => 'https://wa.me/' + waNumber(c.phone) + '?text=' + encodeURIComponent('Hola ' + shortName(c).split(' ')[0] + ', le saludamos de ' + CFG.businessName + '.');
const telLink = c => 'tel:+' + waNumber(c.phone);
const mapsLink = c => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([c.address, c.zone, CFG.city, 'Nicaragua'].filter(Boolean).join(', '));

/* ---------------- navigation ---------------- */
const main = $('#main');
let view = 'pedidos';
let filter = 'activos';
let clientQuery = '';
let openClientId = null;
let ticketOrderId = null;
let prevView = 'pedidos';

function go(v, opts = {}) {
  if (v !== 'ticket') prevView = view === 'ticket' ? prevView : view;
  view = v;
  if (history.replaceState) history.replaceState(null, '', '#' + v);
  render(opts);
  if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}
$$('.tab').forEach(b => b.addEventListener('click', () => {
  haptic(6);
  if (b.dataset.tab === 'nuevo') { openNewOrder(); return; }
  if (b.dataset.tab === 'clientes') openClientId = null;
  go(b.dataset.tab);
}));

function render(opts = {}) {
  $$('.tab').forEach(b => {
    const on = b.dataset.tab === view || (view === 'ticket' && b.dataset.tab === 'pedidos') || (view === 'precios' && b.dataset.tab === 'resumen');
    b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false');
  });
  $('#brandName').textContent = CFG.businessName;
  $('#brandSub').textContent = CFG.city;
  
  document.title = CFG.businessName + ' — ' + CFG.city + ' · App de operaciones (concepto)';
  const map = { pedidos: viewPedidos, ruta: viewRuta, clientes: viewClientes, resumen: viewResumen, precios: viewPrecios, ticket: viewTicket };
  main.innerHTML = (map[view] || viewPedidos)();
  main.classList.remove('enter'); void main.offsetWidth; if (!opts.noAnim) main.classList.add('enter');
  if (view === 'resumen') requestAnimationFrame(() => $$('.bar i').forEach(b => { b.style.height = b.dataset.h + '%'; }));
}

/* ---------------- shared bits ---------------- */
function stepper(status, big = false) {
  const idx = statusIdx(status);
  return '<div class="steps' + (big ? ' big' : '') + '" style="--p:' + (idx / 3) + '" role="img" aria-label="Estado: ' + STATUS_LABEL[status] + '">' +
    '<div class="steps-track"><i></i></div>' +
    STATUSES.map((s, i) => '<div class="step' + (i < idx ? ' done' : i === idx ? ' cur' : '') + '"><b>' + (i < idx ? I.check : '') + '</b><span>' + STATUS_LABEL[s] + '</span></div>').join('') +
    '</div>';
}
function payPill(o) { return '<span class="pay ' + (o.paid ? 'paid' : 'due') + '">' + (o.paid ? 'Pagado' : 'Pendiente') + '</span>'; }
function footer() {
  return '<footer class="app-foot"><span>Concepto de muestra por Connect Modo AI</span><button class="link" data-act="precios">Precios</button><button class="link" data-act="reset">Reiniciar demo</button></footer>';
}
function pageHead(eyebrow, title, right = '') {
  return '<div class="page-head"><div><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1></div>' + right + '</div>';
}

/* ---------------- Pedidos ---------------- */
function viewPedidos() {
  const now = new Date();
  const all = state.orders;
  const counts = Object.fromEntries(STATUSES.map(s => [s, all.filter(o => o.status === s).length]));
  const active = all.filter(o => o.status !== 'entregado').length;
  const collect = all.filter(o => !o.paid).reduce((s, o) => s + total(o), 0);
  let list = all.slice().sort((a, b) => b.num - a.num);
  if (filter === 'activos') list = list.filter(o => o.status !== 'entregado').sort((a, b) => statusIdx(b.status) - statusIdx(a.status) || b.num - a.num);
  else if (filter !== 'todos') list = list.filter(o => o.status === filter);
  const chips = [['activos', 'En curso', active], ['recibido', 'Recibido', counts.recibido], ['proceso', 'En proceso', counts.proceso], ['listo', 'Listo', counts.listo], ['entregado', 'Entregado', counts.entregado], ['todos', 'Todos', all.length]];

  return pageHead(cap(longDate(now)), 'Pedidos <em>del día</em>') +
    '<section class="hero-stat">' +
      '<div class="hs-main"><span class="hs-label">Por cobrar</span><span class="hs-value">' + money(collect) + '</span><span class="hs-sub">' + all.filter(o => !o.paid).length + ' con pago pendiente</span></div>' +
      '<div class="hs-side">' + STATUSES.map(s => '<button class="hs-row' + (filter === s ? ' on' : '') + '" data-filter="' + s + '"><span>' + STATUS_LABEL[s] + '</span><b>' + counts[s] + '</b></button>').join('') + '</div>' +
    '</section>' +
    '<div class="chips" role="tablist" aria-label="Filtrar por estado">' + chips.map(([k, l, n]) => '<button class="chip' + (filter === k ? ' on' : '') + '" data-filter="' + k + '" role="tab" aria-selected="' + (filter === k) + '">' + l + '<small>' + n + '</small></button>').join('') + '</div>' +
    '<div class="list" id="orderList">' + (list.length ? list.map(orderCard).join('') : '<div class="empty"><p>No hay pedidos en este filtro.</p><button class="btn primary" data-act="nuevo">' + I.plus + 'Nuevo pedido</button></div>') + '</div>' +
    footer();
}

function orderCard(o) {
  const c = client(o.clientId);
  const idx = statusIdx(o.status);
  return '<article class="card order st-' + o.status + '" data-id="' + o.id + '">' +
    '<div class="o-top"><span class="o-num">' + CFG.ticketPrefix + '-' + o.num + '</span><span class="o-date">' + relDate(o.created) + '</span>' + payPill(o) + '<span class="o-total">' + money(total(o)) + '</span></div>' +
    '<h3 class="o-name">' + esc(shortName(c)) + '</h3>' +
    '<p class="o-items">' + esc(itemsText(o)) + '</p>' +
    '<p class="o-where"><span class="mode m-' + o.mode + '">' + MODE_SHORT[o.mode] + '</span>' + (o.mode === 'tienda' ? esc(CFG.city) : esc(c.zone) + ' · ' + esc(c.address)) + '</p>' +
    stepper(o.status) +
    '<div class="o-actions">' +
      '<a class="btn ghost" href="' + telLink(c) + '">' + I.phone + 'Llamar</a>' +
      '<a class="btn wa" target="_blank" rel="noopener" href="' + waLink(o) + '">' + I.wa + 'WhatsApp</a>' +
      '<button class="btn icon ghost" data-act="ticket" data-id="' + o.id + '" aria-label="Ver ticket ' + CFG.ticketPrefix + '-' + o.num + '">' + I.receipt + '</button>' +
    '</div>' +
    '<div class="o-foot">' +
      (idx < 3 ? '<button class="btn primary advance" data-act="advance" data-id="' + o.id + '"><span>' + NEXT_LABEL[o.status] + '</span>' + (o.status === 'listo' ? '' : I.arrow) + '</button>'
               : '<span class="done-note">' + I.check + 'Entregado' + (o.paid ? '' : ' · falta cobrar') + '</span>') +
      (!o.paid ? '<button class="link" data-act="paid" data-id="' + o.id + '">Marcar pagado</button>' : '') +
      '<button class="link danger" data-act="delete" data-id="' + o.id + '" aria-label="Eliminar pedido">Eliminar</button>' +
    '</div>' +
  '</article>';
}

/* ---------------- status changes + undo ---------------- */
let undoTimer = null, undoFn = null;
function toast(msg, undo) {
  const t = $('#toast');
  clearTimeout(undoTimer);
  undoFn = undo || null;
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button data-act="undo">Deshacer</button>' : '');
  t.hidden = false; requestAnimationFrame(() => t.classList.add('show'));
  undoTimer = setTimeout(() => { t.classList.remove('show'); setTimeout(() => { t.hidden = true; }, 400); undoFn = null; }, undo ? 6000 : 2800);
}

function advance(id) {
  const o = order(id); if (!o) return;
  const i = statusIdx(o.status); if (i >= 3) return;
  const prev = o.status; const prevRoute = o.routeDone;
  o.status = STATUSES[i + 1];
  if (o.status === 'entregado') o.routeDone = true;
  save(); haptic([10, 30, 12]);
  const card = $('.order[data-id="' + id + '"]');
  if (card && !reduceMotion) card.classList.add('advancing');
  setTimeout(() => { render({ noAnim: true, keepScroll: true }); }, card && !reduceMotion ? 420 : 0);
  toast(CFG.ticketPrefix + '-' + o.num + ' → ' + STATUS_LABEL[o.status], () => {
    o.status = prev; o.routeDone = prevRoute; save(); render({ noAnim: true, keepScroll: true });
  });
}

/* ---------------- Ruta ---------------- */
function routeStops() {
  return state.orders.filter(o => o.mode !== 'tienda' && (
    (o.mode === 'recoleccion' && o.status === 'recibido') ||
    o.status === 'listo' ||
    (o.routeDone && o.status === 'entregado')
  )).map(o => ({ o, kind: (o.status === 'recibido' || (o.routeDone && o.routeKind === 'Recolección')) ? 'Recolección' : 'Entrega' }));
}
function viewRuta() {
  const stops = routeStops();
  const zones = [...CFG.zones, ...new Set(state.clients.map(c => c.zone))].filter((z, i, a) => a.indexOf(z) === i);
  const groups = zones.map(z => ({ z, items: stops.filter(s => client(s.o.clientId).zone === z) })).filter(g => g.items.length);
  const pending = stops.filter(s => !s.o.routeDone).length;
  let n = 0;
  const body = groups.map((g, gi) =>
    '<section class="zone"><header class="zone-head"><span class="zone-idx">' + pad(gi + 1) + '</span><h2>' + esc(g.z) + '</h2><small>' + g.items.length + (g.items.length === 1 ? ' parada' : ' paradas') + '</small></header>' +
    '<ol class="stops">' + g.items.map(s => {
      n++; const c = client(s.o.clientId); const done = s.o.routeDone;
      return '<li class="stop' + (done ? ' done' : '') + '">' +
        '<span class="stop-n">' + (done ? I.check : n) + '</span>' +
        '<div class="stop-body"><div class="stop-top"><span class="kind k-' + (s.kind === 'Entrega' ? 'e' : 'r') + '">' + s.kind + '</span><span class="o-num">' + CFG.ticketPrefix + '-' + s.o.num + '</span>' + (s.kind === 'Entrega' ? '<span class="stop-amt">' + (s.o.paid ? 'Pagado' : 'Cobrar ' + money(total(s.o))) + '</span>' : '') + '</div>' +
        '<h3>' + esc(shortName(c)) + '</h3><p class="stop-addr">' + esc(c.address) + '</p>' +
        (s.o.notes ? '<p class="stop-note">“' + esc(s.o.notes) + '”</p>' : '') +
        '<div class="stop-actions">' +
          '<a class="btn ghost" target="_blank" rel="noopener" href="' + mapsLink(c) + '">' + I.nav + 'Cómo llegar</a>' +
          '<a class="btn icon ghost" href="' + telLink(c) + '" aria-label="Llamar a ' + esc(shortName(c)) + '">' + I.phone + '</a>' +
          '<a class="btn icon wa" target="_blank" rel="noopener" href="' + waLink(s.o) + '" aria-label="WhatsApp a ' + esc(shortName(c)) + '">' + I.wa + '</a>' +
          '<button class="btn ' + (done ? 'ghost' : 'dark') + ' mark" data-act="stop" data-id="' + s.o.id + '">' + (done ? 'Hecha' : 'Marcar hecha') + '</button>' +
        '</div></div></li>';
    }).join('') + '</ol></section>').join('');
  const pct = stops.length ? Math.round((stops.length - pending) / stops.length * 100) : 100;
  return pageHead(cap(longDate(new Date())), 'Ruta <em>del día</em>') +
    '<section class="route-sum"><div><span class="hs-label">Paradas pendientes</span><span class="rs-big">' + pending + '<small> / ' + stops.length + '</small></span></div>' +
    '<div class="rs-prog"><div class="rs-bar"><i style="width:' + pct + '%"></i></div><span>' + groups.length + (groups.length === 1 ? ' zona' : ' zonas') + ' · orden sugerido por zona</span></div></section>' +
    (groups.length ? body : '<div class="empty"><p>No hay recolecciones ni entregas pendientes.</p></div>') +
    '<p class="hint">Aparecen los pedidos por recolectar (Recibido) y los listos para entregar (Listo). Al marcar una recolección como hecha, el pedido pasa a En proceso; una entrega, a Entregado.</p>' +
    footer();
}

/* ---------------- Clientes ---------------- */
function clientStats(c) {
  const os = state.orders.filter(o => o.clientId === c.id);
  return { count: os.length, spent: os.filter(o => o.paid).reduce((s, o) => s + total(o), 0), orders: os.sort((a, b) => b.num - a.num) };
}
function viewClientes() {
  if (openClientId && client(openClientId)) return viewClienteDetalle(client(openClientId));
  const q = clientQuery.trim().toLowerCase();
  const list = state.clients.filter(c => !q || [c.name, c.zone, c.phone, c.address].join(' ').toLowerCase().includes(q))
    .sort((a, b) => shortName(a).localeCompare(shortName(b), 'es'));
  return pageHead(state.clients.length + ' clientes registrados', '<em>Clientes</em>', '<button class="btn dark small" data-act="newclient">' + I.plus + 'Agregar</button>') +
    '<label class="search">' + I.search + '<input id="clientSearch" type="search" placeholder="Buscar por nombre, zona o teléfono" value="' + esc(clientQuery) + '" autocomplete="off"></label>' +
    '<div class="list clients" id="clientList">' + (list.length ? list.map(c => {
      const s = clientStats(c);
      return '<article class="card client" data-act="openclient" data-id="' + c.id + '" tabindex="0" role="button">' +
        '<span class="avatar">' + esc(initials(c)) + '</span>' +
        '<div class="cl-body"><div class="cl-head"><h3>' + esc(shortName(c)) + '</h3>' + '<div class="cl-actions"><a class="btn icon ghost" href="' + telLink(c) + '" aria-label="Llamar">' + I.phone + '</a><a class="btn icon wa" target="_blank" rel="noopener" href="' + waClientLink(c) + '" aria-label="WhatsApp">' + I.wa + '</a></div>' + '</div><p class="zp"><span>' + esc(c.zone) + '</span> · ' + '<span class="nw">' + esc(fmtPhone(c.phone)) + '</span></p><p class="cl-meta">' + s.count + (s.count === 1 ? ' pedido' : ' pedidos') + ' · ' + money(s.spent) + ' pagado</p></div>' +

      '</article>';
    }).join('') : '<div class="empty"><p>No encontramos clientes con “' + esc(clientQuery) + '”.</p></div>') + '</div>' +
    footer();
}
function viewClienteDetalle(c) {
  const s = clientStats(c);
  return '<button class="back" data-act="backclients">' + I.back + 'Clientes</button>' +
    '<section class="profile"><span class="avatar xl">' + esc(initials(c)) + '</span><h1>' + esc(shortName(c)) + '</h1><p class="eyebrow">Cliente de muestra · ' + esc(c.zone) + '</p>' +
    '<div class="o-actions center"><a class="btn ghost" href="' + telLink(c) + '">' + I.phone + 'Llamar</a><a class="btn wa" target="_blank" rel="noopener" href="' + waClientLink(c) + '">' + I.wa + 'WhatsApp</a><a class="btn ghost" target="_blank" rel="noopener" href="' + mapsLink(c) + '">' + I.nav + 'Mapa</a></div></section>' +
    '<dl class="facts"><div><dt>Teléfono</dt><dd>' + esc(fmtPhone(c.phone)) + '</dd></div><div><dt>Zona</dt><dd>' + esc(c.zone) + '</dd></div><div class="wide"><dt>Dirección</dt><dd>' + esc(c.address || '—') + '</dd></div><div class="wide"><dt>Notas</dt><dd>' + esc(c.notes || 'Sin notas') + '</dd></div></dl>' +
    '<div class="mini-stats"><div><span>Pedidos</span><b>' + s.count + '</b></div><div><span>Total pagado</span><b>' + money(s.spent) + '</b></div></div>' +
    '<div class="sec-head"><h2>Historial</h2><button class="link" data-act="nuevoFor" data-id="' + c.id + '">+ Nuevo pedido</button></div>' +
    '<div class="hist">' + (s.orders.length ? s.orders.map(o => '<button class="hist-row" data-act="ticket" data-id="' + o.id + '"><span class="o-num">' + CFG.ticketPrefix + '-' + o.num + '</span><span class="h-main"><b>' + esc(itemsText(o)) + '</b><small>' + relDate(o.created) + ' · ' + MODE_SHORT[o.mode] + '</small></span><span class="h-side"><b>' + money(total(o)) + '</b><small class="stt s-' + o.status + '">' + STATUS_LABEL[o.status] + '</small></span></button>').join('') : '<p class="hint">Todavía no tiene pedidos.</p>') + '</div>' +
    footer();
}

/* ---------------- Resumen / Caja ---------------- */
function viewResumen() {
  const t = today();
  const now = new Date();
  const dow = (now.getDay() + 6) % 7; // lunes = 0
  const monday = iso(addDays(now, -dow));
  const sum = arr => arr.reduce((s, o) => s + total(o), 0);
  const todayOrders = state.orders.filter(o => o.created === t);
  const weekOrders = state.orders.filter(o => o.created >= monday && o.created <= t);
  const paid = state.orders.filter(o => o.paid), pend = state.orders.filter(o => !o.paid);
  const paidSum = sum(paid), pendSum = sum(pend), allSum = paidSum + pendSum;
  const days = Array.from({ length: 7 }, (_, i) => { const dd = addDays(now, i - 6); const k = iso(dd); return { k, label: DAYS[dd.getDay()].slice(0, 1).toUpperCase(), num: dd.getDate(), val: sum(state.orders.filter(o => o.created === k)), today: k === t }; });
  const max = Math.max(1, ...days.map(x => x.val));
  const counts = STATUSES.map(s => ({ s, n: state.orders.filter(o => o.status === s).length }));
  const maxC = Math.max(1, ...counts.map(c => c.n));
  const pctPaid = allSum ? Math.round(paidSum / allSum * 100) : 0;
  return pageHead(cap(longDate(now)), 'Resumen <em>y caja</em>', '<button class="btn ghost small" data-act="precios">Precios</button>') +
    '<section class="kpis">' +
      '<div class="kpi dark"><span>Pedidos de hoy</span><b>' + money(sum(todayOrders)) + '</b><small>' + todayOrders.length + (todayOrders.length === 1 ? ' pedido' : ' pedidos') + ' · valor total</small></div>' +
      '<div class="kpi accent"><span>Pedidos de la semana</span><b>' + money(sum(weekOrders)) + '</b><small>Desde el lunes · ' + weekOrders.length + ' pedidos</small></div>' +
      '<div class="kpi"><span>Cobrado</span><b>' + money(paidSum) + '</b><small>' + paid.length + ' pedidos pagados</small></div>' +
      '<div class="kpi"><span>Por cobrar</span><b>' + money(pendSum) + '</b><small>' + pend.length + ' pedidos pendientes</small></div>' +
    '</section>' +
    '<section class="panel"><div class="sec-head"><h2>Últimos 7 días</h2><span class="muted">Valor de pedidos</span></div>' +
      '<div class="chart" role="img" aria-label="Gráfico de valor de pedidos de los últimos 7 días">' + days.map(x => '<div class="bar' + (x.today ? ' today' : '') + '"><span class="bv">' + (x.val ? money(x.val).replace(CFG.currency, '') : '') + '</span><div class="bt"><i data-h="' + Math.max(x.val ? 6 : 2, Math.round(x.val / max * 100)) + '"></i></div><span class="bl">' + x.label + '</span><small>' + x.num + '</small></div>').join('') + '</div>' +
    '</section>' +
    '<section class="panel"><div class="sec-head"><h2>Pedidos por estado</h2><span class="muted">' + state.orders.length + ' en total</span></div>' +
      '<div class="hbars">' + counts.map(c => '<button class="hbar" data-act="filtergo" data-filter="' + c.s + '"><span>' + STATUS_LABEL[c.s] + '</span><div class="ht"><i class="s-' + c.s + '" style="width:' + (c.n / maxC * 100) + '%"></i></div><b>' + c.n + '</b></button>').join('') + '</div>' +
    '</section>' +
    '<section class="panel"><div class="sec-head"><h2>Pagado vs. pendiente</h2><span class="muted">' + pctPaid + '% cobrado</span></div>' +
      '<div class="split"><i style="width:' + pctPaid + '%"></i></div>' +
      '<div class="legend"><span><i class="lg-paid"></i>Pagado ' + money(paidSum) + '</span><span><i class="lg-due"></i>Pendiente ' + money(pendSum) + '</span></div>' +
    '</section>' +
    '<p class="hint">Montos calculados con los pedidos guardados en este celular. Datos de muestra.</p>' +
    footer();
}

/* ---------------- Precios ---------------- */
function viewPrecios() {
  const groups = [...new Set(state.prices.map(p => p.group))];
  return '<button class="back" data-act="back">' + I.back + 'Volver</button>' +
    pageHead('Lista editable', '<em>Precios</em>') +
    '<p class="sample-note"><span class="dot"></span>Precios de muestra, editables. Toque un precio para cambiarlo; los pedidos nuevos usan la lista actualizada.</p>' +
    groups.map(g => '<section class="panel price-group"><h2>' + esc(g) + '</h2>' + state.prices.filter(p => p.group === g).map(p =>
      '<label class="price-row"><span class="pr-name">' + esc(p.name) + '<small>por ' + esc(p.unit) + '</small></span><span class="pr-in"><i>' + CFG.currency + '</i><input type="number" inputmode="decimal" min="0" step="5" value="' + p.price + '" data-price="' + p.id + '" aria-label="Precio de ' + esc(p.name) + '"></span></label>').join('') + '</section>').join('') +
    '<button class="btn ghost full" data-act="resetprices">Volver a los precios de muestra</button>' +
    footer();
}

/* ---------------- Ticket ---------------- */
function viewTicket() {
  const o = order(ticketOrderId);
  if (!o) return '<button class="back" data-act="back">' + I.back + 'Volver</button><div class="empty"><p>Este pedido ya no existe.</p></div>';
  const c = client(o.clientId);
  return '<div class="ticket-bar noprint"><button class="back" data-act="back">' + I.back + 'Volver</button></div>' +
    '<article class="ticket" id="ticket">' +
      '<div class="tk-perf top" aria-hidden="true"></div>' +
      '<header class="tk-head"><span class="mark lg" aria-hidden="true">Lp</span><h1>' + esc(CFG.businessName) + '</h1><p>' + esc(CFG.tagline) + '</p><p class="tk-contact">' + esc(CFG.city) + ' · WhatsApp ' + esc(fmtPhone(CFG.whatsapp)) + '</p></header>' +
      '<div class="tk-meta"><div><span>Ticket</span><b>' + CFG.ticketPrefix + '-' + o.num + '</b></div><div><span>Recibido</span><b>' + relDate(o.created) + '</b></div><div><span>Entrega</span><b>' + relDate(o.due) + '</b></div></div>' +
      '<div class="tk-client"><span>Cliente</span><b>' + esc(shortName(c)) + '</b><small>' + esc(fmtPhone(c.phone)) + ' · ' + MODE_SHORT[o.mode] + (o.mode !== 'tienda' ? ' · ' + esc(c.zone) + ', ' + esc(c.address) : '') + '</small></div>' +
      '<table class="tk-items"><thead><tr><th>Servicio</th><th>Cant.</th><th>Precio</th><th>Importe</th></tr></thead><tbody>' +
        o.items.map(i => '<tr><td>' + esc(i.name) + '</td><td>' + i.qty + '</td><td>' + money(i.price) + '</td><td>' + money(i.price * i.qty) + '</td></tr>').join('') +
      '</tbody></table>' +
      '<div class="tk-total"><span>Total</span><b>' + money(total(o)) + '</b></div>' +
      '<div class="tk-status"><span class="stt s-' + o.status + '">' + STATUS_LABEL[o.status] + '</span>' + payPill(o) + '</div>' +
      (o.notes ? '<p class="tk-notes">Notas: ' + esc(o.notes) + '</p>' : '') +
      '<div class="tk-code" aria-hidden="true">' + Array.from({ length: 42 }, (_, i) => '<i style="width:' + (1 + ((o.num * 7 + i * 13) % 3)) + 'px"></i>').join('') + '</div>' +
      '<p class="tk-thanks">¡Gracias por su preferencia!</p>' +
      '<p class="tk-sample">Ticket de muestra · Datos ficticios</p>' +
      '<div class="tk-perf bot" aria-hidden="true"></div>' +
    '</article>' +
    '<div class="ticket-actions noprint">' +
      '<button class="btn primary" data-act="share" data-id="' + o.id + '">' + I.share + 'Compartir ticket</button>' +
      '<button class="btn ghost" data-act="print">' + I.print + 'Imprimir</button>' +
      '<a class="btn wa full" target="_blank" rel="noopener" href="' + waLink(o) + '">' + I.wa + 'Enviar estado por WhatsApp</a>' +
    '</div>' +
    '<footer class="app-foot noprint"><span>Concepto de muestra por Connect Modo AI</span></footer>';
}
function ticketText(o) {
  const c = client(o.clientId);
  return [CFG.businessName + ' — ' + CFG.city, 'Ticket ' + CFG.ticketPrefix + '-' + o.num, 'Cliente: ' + shortName(c), ...o.items.map(i => i.qty + ' × ' + i.name + ' — ' + money(i.price * i.qty)), 'Total: ' + money(total(o)) + (o.paid ? ' (Pagado)' : ' (Pendiente)'), 'Estado: ' + STATUS_LABEL[o.status], 'WhatsApp: ' + fmtPhone(CFG.whatsapp)].join('\n');
}

/* ---------------- Sheets ---------------- */
const wrap = $('#sheetWrap'), sheet = $('#sheet');
let sheetKind = null;
function openSheet(html, kind) {
  sheetKind = kind;
  sheet.innerHTML = '<div class="sheet-grip" aria-hidden="true"></div>' + html;
  wrap.hidden = false; document.body.classList.add('locked');
  requestAnimationFrame(() => wrap.classList.add('show'));
  setTimeout(() => { const f = sheet.querySelector('input, select, button'); }, 50);
}
function closeSheet() {
  wrap.classList.remove('show'); document.body.classList.remove('locked'); sheetKind = null;
  setTimeout(() => { wrap.hidden = true; sheet.innerHTML = ''; }, reduceMotion ? 0 : 420);
}
wrap.addEventListener('click', e => { if (e.target.closest('[data-close-sheet]')) closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !wrap.hidden) closeSheet(); });

/* Nuevo pedido */
let draft = null;
function openNewOrder(clientId) {
  draft = { clientId: clientId || null, newClient: false, nc: { name: '', phone: '', zone: CFG.zones[0], address: '' }, qty: {}, mode: 'entrega', due: iso(addDays(new Date(), 1)), notes: '', paid: false };
  openSheet(newOrderHtml(), 'nuevo');
}
function draftTotal() { return state.prices.reduce((s, p) => s + (draft.qty[p.id] || 0) * p.price, 0); }
function newOrderHtml() {
  const groups = [...new Set(state.prices.map(p => p.group))];
  return '<header class="sheet-head"><div><p class="eyebrow">Nuevo pedido</p><h2 id="sheetTitle">Registrar <em>pedido</em></h2></div><button class="icon-btn" data-close-sheet aria-label="Cerrar">' + I.x + '</button></header>' +
  '<div class="sheet-body">' +
    '<div class="field"><span class="flabel">Cliente</span>' +
      '<div class="seg" role="tablist"><button class="' + (!draft.newClient ? 'on' : '') + '" data-nc="0">Cliente existente</button><button class="' + (draft.newClient ? 'on' : '') + '" data-nc="1">Cliente nuevo</button></div>' +
      '<div id="clientPick">' + clientPickHtml() + '</div>' +
    '</div>' +
    '<div class="field"><span class="flabel">Servicios</span>' +
      groups.map(g => '<p class="glabel">' + esc(g) + '</p>' + state.prices.filter(p => p.group === g).map(p =>
        '<div class="svc' + (draft.qty[p.id] ? ' has' : '') + '" data-svc="' + p.id + '"><div class="svc-n"><b>' + esc(p.name) + '</b><small>' + money(p.price) + ' / ' + esc(p.unit) + '</small></div>' +
        '<div class="qty"><button data-q="-1" data-id="' + p.id + '" aria-label="Quitar ' + esc(p.name) + '">' + I.minus + '</button><output data-out="' + p.id + '">' + (draft.qty[p.id] || 0) + '</output><button data-q="1" data-id="' + p.id + '" aria-label="Agregar ' + esc(p.name) + '">' + I.plus + '</button></div></div>').join('')).join('') +
    '</div>' +
    '<div class="field"><span class="flabel">Modalidad</span><div class="seg three">' + Object.keys(MODES).map(m => '<button class="' + (draft.mode === m ? 'on' : '') + '" data-mode="' + m + '">' + MODES[m] + '</button>').join('') + '</div></div>' +
    '<div class="field two"><label><span class="flabel">Fecha de entrega</span><input type="date" id="fDue" value="' + draft.due + '"></label>' +
      '<div><span class="flabel">Pago</span><div class="seg"><button class="' + (!draft.paid ? 'on' : '') + '" data-paid="0">Pendiente</button><button class="' + (draft.paid ? 'on' : '') + '" data-paid="1">Pagado</button></div></div></div>' +
    '<label class="field"><span class="flabel">Notas</span><textarea id="fNotes" rows="2" placeholder="Ej. manchas, horario de entrega, indicaciones">' + esc(draft.notes) + '</textarea></label>' +
  '</div>' +
  '<footer class="sheet-foot"><div class="sf-total"><span>Total</span><b id="draftTotal">' + money(draftTotal()) + '</b><small id="draftCount">' + draftCountText() + '</small></div><button class="btn primary" id="saveOrder" data-act="saveorder">Guardar pedido' + I.arrow + '</button></footer>';
}
function draftCountText() { const n = Object.values(draft.qty).reduce((a, b) => a + b, 0); return n ? n + (n === 1 ? ' servicio' : ' servicios') : 'Agregue servicios'; }
function clientPickHtml() {
  if (draft.newClient) {
    const n = draft.nc;
    return '<div class="nc-grid"><label><span>Nombre</span><input id="ncName" value="' + esc(n.name) + '" placeholder="Nombre y apellido" autocomplete="off"></label>' +
      '<label><span>Teléfono</span><div class="tel"><i>+' + CFG.countryCode + '</i><input id="ncPhone" inputmode="tel" value="' + esc(n.phone) + '" placeholder="8000 0000" autocomplete="off"></div></label>' +
      '<label><span>Zona</span><select id="ncZone">' + [...new Set([...CFG.zones, ...state.clients.map(c => c.zone)])].map(z => '<option' + (z === n.zone ? ' selected' : '') + '>' + esc(z) + '</option>').join('') + '</select></label>' +
      '<label><span>Dirección</span><input id="ncAddr" value="' + esc(n.address) + '" placeholder="Referencia de la casa" autocomplete="off"></label></div>';
  }
  return '<div class="pick-list">' + state.clients.map(c => '<button class="pick' + (draft.clientId === c.id ? ' on' : '') + '" data-pick="' + c.id + '"><span class="avatar sm">' + esc(initials(c)) + '</span><span><b>' + esc(shortName(c)) + '</b><small>' + esc(c.zone) + '</small></span><i class="radio">' + I.check + '</i></button>').join('') + '</div>';
}
function refreshDraftTotal() {
  const el = $('#draftTotal'); if (!el) return;
  el.textContent = money(draftTotal()); $('#draftCount').textContent = draftCountText();
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
}
function readDraftFields() {
  if (!draft) return;
  const g = id => $('#' + id, sheet);
  if (g('fDue')) draft.due = g('fDue').value || draft.due;
  if (g('fNotes')) draft.notes = g('fNotes').value;
  if (draft.newClient) {
    if (g('ncName')) draft.nc.name = g('ncName').value;
    if (g('ncPhone')) draft.nc.phone = g('ncPhone').value;
    if (g('ncZone')) draft.nc.zone = g('ncZone').value;
    if (g('ncAddr')) draft.nc.address = g('ncAddr').value;
  }
}
function saveOrder() {
  readDraftFields();
  let cid = draft.clientId;
  if (draft.newClient) {
    if (!draft.nc.name.trim()) { toast('Escriba el nombre del cliente'); $('#ncName', sheet)?.focus(); return; }
    if (digits(draft.nc.phone).length < 8) { toast('Escriba un teléfono de 8 dígitos'); $('#ncPhone', sheet)?.focus(); return; }
    const c = { id: uid('c'), name: draft.nc.name.trim(), phone: '+' + waNumber(draft.nc.phone), zone: draft.nc.zone, address: draft.nc.address.trim(), notes: '' };
    state.clients.push(c); cid = c.id;
  }
  if (!cid) { toast('Elija un cliente o agregue uno nuevo'); return; }
  const items = state.prices.filter(p => draft.qty[p.id]).map(p => ({ priceId: p.id, name: p.name, unit: p.unit, price: p.price, qty: draft.qty[p.id] }));
  if (!items.length) { toast('Agregue al menos un servicio'); return; }
  const o = { id: uid('o'), num: state.nextNum++, clientId: cid, items, mode: draft.mode, status: 'recibido', paid: draft.paid, created: today(), due: draft.due, notes: draft.notes.trim(), routeDone: false };
  state.orders.push(o); save(); haptic([10, 30, 12]);
  closeSheet(); filter = 'activos'; go('pedidos');
  toast('Pedido ' + CFG.ticketPrefix + '-' + o.num + ' guardado · ' + money(total(o)), () => { state.orders = state.orders.filter(x => x.id !== o.id); save(); render({ noAnim: true }); });
  setTimeout(() => { const card = $('.order[data-id="' + o.id + '"]'); if (card) { card.classList.add('fresh'); card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); } }, 500);
}

/* Ajustes / cliente nuevo rápido */
function openSettings() {
  openSheet('<header class="sheet-head"><div><p class="eyebrow">Demo</p><h2 id="sheetTitle">Ajustes de <em>la demo</em></h2></div><button class="icon-btn" data-close-sheet aria-label="Cerrar">' + I.x + '</button></header>' +
    '<div class="sheet-body">' +
    '<div class="about"><span class="mark lg">Lp</span><b>' + esc(CFG.businessName) + '</b><small>' + esc(CFG.city) + ' · ' + esc(CFG.tagline) + '</small></div>' +
    '<button class="menu-row" data-act="precios" data-close-sheet><span>Lista de precios<small>Precios de muestra, editables</small></span>' + I.arrow + '</button>' +
    '<button class="menu-row" data-act="install"><span>Instalar en el celular<small>En Safari: Compartir → Agregar a inicio</small></span>' + I.arrow + '</button>' +
    '<button class="menu-row danger" data-act="reset"><span>Reiniciar demo<small>Vuelve a los datos de muestra originales</small></span>' + I.arrow + '</button>' +
    '<p class="hint">Nombre, WhatsApp, ciudad, zonas y precios se cambian en un solo archivo de configuración (config.js). Los datos se guardan solo en este celular.</p>' +
    '<p class="credit">Concepto de muestra por Connect Modo AI</p></div>', 'settings');
}
function openNewClient() {
  openSheet('<header class="sheet-head"><div><p class="eyebrow">Clientes</p><h2 id="sheetTitle">Nuevo <em>cliente</em></h2></div><button class="icon-btn" data-close-sheet aria-label="Cerrar">' + I.x + '</button></header>' +
    '<div class="sheet-body"><div class="nc-grid"><label><span>Nombre</span><input id="ccName" placeholder="Nombre y apellido" autocomplete="off"></label>' +
    '<label><span>Teléfono</span><div class="tel"><i>+' + CFG.countryCode + '</i><input id="ccPhone" inputmode="tel" placeholder="8000 0000" autocomplete="off"></div></label>' +
    '<label><span>Zona</span><select id="ccZone">' + CFG.zones.map(z => '<option>' + esc(z) + '</option>').join('') + '</select></label>' +
    '<label><span>Dirección</span><input id="ccAddr" placeholder="Referencia de la casa" autocomplete="off"></label>' +
    '<label><span>Notas</span><input id="ccNotes" placeholder="Preferencias, horario…" autocomplete="off"></label></div></div>' +
    '<footer class="sheet-foot end"><button class="btn primary" data-act="saveclient">Guardar cliente' + I.arrow + '</button></footer>', 'cliente');
}

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });

/* ---------------- events ---------------- */
document.addEventListener('click', async e => {
  const f = e.target.closest('[data-filter]');
  if (f && !e.target.closest('[data-act="filtergo"]')) { filter = f.dataset.filter; haptic(5); render({ noAnim: true, keepScroll: true }); return; }

  // nuevo pedido sheet controls
  const nc = e.target.closest('[data-nc]');
  if (nc) { readDraftFields(); draft.newClient = nc.dataset.nc === '1'; $$('[data-nc]', sheet).forEach(b => b.classList.toggle('on', b === nc)); $('#clientPick', sheet).innerHTML = clientPickHtml(); return; }
  const pk = e.target.closest('[data-pick]');
  if (pk) { draft.clientId = pk.dataset.pick; haptic(5); $$('[data-pick]', sheet).forEach(b => b.classList.toggle('on', b === pk)); return; }
  const q = e.target.closest('[data-q]');
  if (q) { const id = q.dataset.id; draft.qty[id] = Math.max(0, (draft.qty[id] || 0) + Number(q.dataset.q)); $('[data-out="' + id + '"]', sheet).textContent = draft.qty[id]; q.closest('.svc').classList.toggle('has', !!draft.qty[id]); haptic(5); refreshDraftTotal(); return; }
  const md = e.target.closest('[data-mode]');
  if (md) { draft.mode = md.dataset.mode; $$('[data-mode]', sheet).forEach(b => b.classList.toggle('on', b === md)); return; }
  const pd = e.target.closest('[data-paid]');
  if (pd) { draft.paid = pd.dataset.paid === '1'; $$('[data-paid]', sheet).forEach(b => b.classList.toggle('on', b === pd)); return; }

  const a = e.target.closest('[data-act]');
  if (!a) {
    const cl = e.target.closest('.client');
    if (cl && !e.target.closest('a')) { openClientId = cl.dataset.id; render(); window.scrollTo(0, 0); }
    return;
  }
  if (a.closest('a')) return;
  const act = a.dataset.act, id = a.dataset.id;
  switch (act) {
    case 'advance': advance(id); break;
    case 'undo': if (undoFn) { const fn = undoFn; undoFn = null; fn(); haptic(6); } $('#toast').classList.remove('show'); break;
    case 'paid': { const o = order(id); const prev = o.paid; o.paid = true; save(); render({ noAnim: true, keepScroll: true }); toast(CFG.ticketPrefix + '-' + o.num + ' marcado como pagado', () => { o.paid = prev; save(); render({ noAnim: true, keepScroll: true }); }); break; }
    case 'delete': { const o = order(id); const idx = state.orders.indexOf(o); state.orders.splice(idx, 1); save(); render({ noAnim: true, keepScroll: true }); toast('Pedido ' + CFG.ticketPrefix + '-' + o.num + ' eliminado', () => { state.orders.splice(idx, 0, o); save(); render({ noAnim: true, keepScroll: true }); }); break; }
    case 'ticket': ticketOrderId = id; go('ticket'); break;
    case 'nuevo': openNewOrder(); break;
    case 'nuevoFor': openNewOrder(id); break;
    case 'saveorder': saveOrder(); break;
    case 'stop': {
      const o = order(id); const prev = { r: o.routeDone, s: o.status, k: o.routeKind };
      o.routeDone = !o.routeDone;
      if (o.routeDone) {
        o.routeKind = o.status === 'recibido' ? 'Recolección' : 'Entrega';
        if (o.status === 'listo') o.status = 'entregado';
        else if (o.status === 'recibido') o.status = 'proceso';
      }
      save(); haptic(10); render({ noAnim: true, keepScroll: true });
      toast(o.routeDone ? 'Parada ' + CFG.ticketPrefix + '-' + o.num + ' hecha' + (o.status !== prev.s ? ' · ' + STATUS_LABEL[o.status] : '') : 'Parada reabierta', () => { o.routeDone = prev.r; o.status = prev.s; o.routeKind = prev.k; save(); render({ noAnim: true, keepScroll: true }); });
      break; }
    case 'newclient': openNewClient(); break;
    case 'saveclient': {
      const name = $('#ccName', sheet).value.trim(), ph = $('#ccPhone', sheet).value;
      if (!name) { toast('Escriba el nombre del cliente'); return; }
      if (digits(ph).length < 8) { toast('Escriba un teléfono de 8 dígitos'); return; }
      state.clients.push({ id: uid('c'), name, phone: '+' + waNumber(ph), zone: $('#ccZone', sheet).value, address: $('#ccAddr', sheet).value.trim(), notes: $('#ccNotes', sheet).value.trim() });
      save(); closeSheet(); clientQuery = ''; render({ noAnim: true }); toast('Cliente guardado'); break; }
    case 'openclient': openClientId = id; render(); window.scrollTo(0, 0); break;
    case 'backclients': openClientId = null; render(); break;
    case 'back': go(prevView === 'ticket' ? 'pedidos' : prevView); break;
    case 'precios': go('precios'); break;
    case 'filtergo': filter = a.dataset.filter; go('pedidos'); break;
    case 'resetprices': state.prices = CFG.prices.map(p => ({ ...p })); save(); render({ noAnim: true }); toast('Precios de muestra restaurados'); break;
    case 'reset': {
      if (!wrap.hidden) closeSheet();
      const prev = JSON.stringify(state);
      state = seed(); save(); filter = 'activos'; openClientId = null; clientQuery = ''; go('pedidos');
      toast('Demo reiniciada con datos de muestra', () => { state = JSON.parse(prev); save(); render({ noAnim: true }); });
      break; }
    case 'install': if (deferredInstall) { deferredInstall.prompt(); } else toast('En Safari: toque Compartir → “Agregar a inicio”'); break;
    case 'share': {
      const o = order(id); const text = ticketText(o);
      try {
        if (navigator.share) { await navigator.share({ title: 'Ticket ' + CFG.ticketPrefix + '-' + o.num, text }); }
        else { await navigator.clipboard.writeText(text); toast('Ticket copiado'); }
      } catch (err) { if (err && err.name !== 'AbortError') { try { await navigator.clipboard.writeText(text); toast('Ticket copiado'); } catch (e2) { toast('No se pudo compartir'); } } }
      break; }
    case 'print': window.print(); break;
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'clientSearch') {
    clientQuery = e.target.value;
    const tmp = document.createElement('div'); tmp.innerHTML = viewClientes();
    $('#clientList').innerHTML = $('#clientList', tmp).innerHTML;
  }
  if (e.target.matches('[data-price]')) {
    const p = state.prices.find(x => x.id === e.target.dataset.price); const v = parseFloat(e.target.value);
    if (p && !isNaN(v) && v >= 0) { p.price = v; save(); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('client')) { openClientId = e.target.dataset.id; render(); }
});
$('#btnSettings').addEventListener('click', () => { haptic(6); openSettings(); });

/* topbar shadow on scroll */
addEventListener('scroll', () => $('#topbar').classList.toggle('scrolled', scrollY > 8), { passive: true });

/* initial route */
const h = location.hash.replace('#', '');
if (['pedidos', 'ruta', 'clientes', 'resumen', 'precios'].includes(h)) view = h;
render();
if (h === 'nuevo') setTimeout(() => openNewOrder(), 300);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
})();
