'use strict';
/* ==========================================================
   Zafiro · Finanzas privadas
   Todo se guarda SOLO en este dispositivo (localStorage).
   No hay servidor, cuentas, login ni envío de datos.
   ========================================================== */

const KEY = 'zafiro.v1';
const APP_VERSION = '1.18.0';

/* ---------------- Utilidades ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const num = (v) => {
  if (v === '' || v == null) return null;
  let s = String(v).trim().replace(/\s/g, '').replace(/^(s\/|us\$|\$)/i, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else s = s.replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
};
const fmt = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt0 = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });
const sym = (cur) => (cur === 'USD' ? 'US$' : 'S/');
const money = (n, cur = 'PEN') => (n == null || Number.isNaN(n) ? '—' : `${n < 0 ? '−' : ''}${sym(cur)} ${fmt.format(Math.abs(n))}`);
const money0 = (n, cur = 'PEN') => (n == null || Number.isNaN(n) ? '—' : `${n < 0 ? '−' : ''}${sym(cur)} ${fmt0.format(Math.abs(n))}`);
const pct = (x) => `${Math.round((x || 0) * 100)}%`;
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* ---------------- Fechas ---------------- */
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoyISO = () => iso(new Date());
const fromISO = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const hoyDate = () => fromISO(hoyISO());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diasEntre = (a, b) => Math.round((fromISO(iso(b)) - fromISO(iso(a))) / 864e5);
const finDeMes = (y, m) => new Date(y, m + 1, 0).getDate();
const fechaDia = (y, m, dia) => { const b = new Date(y, m, 1); return new Date(b.getFullYear(), b.getMonth(), Math.min(dia, finDeMes(b.getFullYear(), b.getMonth()))); };
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const toD = (d) => (typeof d === 'string' ? fromISO(d) : d);
const fCorta = (d) => { d = toD(d); return `${d.getDate()} ${MESES_C[d.getMonth()]}`; };
const fMedia = (d) => { d = toD(d); return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };
const fLarga = (d) => { d = toD(d); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const mesKey = (d) => (typeof d === 'string' ? d.slice(0, 7) : `${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
const mesNombre = (mk) => { const [y, m] = mk.split('-').map(Number); return `${MESES[m - 1]} ${y}`; };
const mesCorto = (mk) => MESES_C[Number(mk.slice(5, 7)) - 1];
const mesMover = (mk, n) => mesKey(new Date(Number(mk.slice(0, 4)), Number(mk.slice(5, 7)) - 1 + n, 1));
const enDias = (d) => { const n = diasEntre(hoyDate(), toD(d)); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n < 0 ? `hace ${-n} d` : `en ${n} días`; };

/* ---------------- Íconos ---------------- */
const svg = (d, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
  list: svg('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>'),
  chart: svg('<path d="M3 21h18"/><rect x="5" y="11" width="3" height="7" rx="1"/><rect x="10.5" y="5" width="3" height="13" rx="1"/><rect x="16" y="8" width="3" height="10" rx="1"/>'),
  target: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
  refresh: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
  sliders: svg('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 30),
  x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 16),
  spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>', 15),
  card: svg('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>'),
  bank: svg('<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
  cash: svg('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>'),
  phone: svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18h2"/>'),
  down: svg('<path d="M12 4v13M6 11l6 6 6-6M5 20h14"/>'),
  swap: svg('<path d="M4 8h14l-3-3M20 16H6l3 3"/>'),
  arrowIn: svg('<path d="M12 20V7M6 13l6-6 6 6"/>'),
  upload: svg('<path d="M12 16V4M6 9l6-6 6 6M5 20h14"/>'),
  left: svg('<path d="m15 18-6-6 6-6"/>'),
  right: svg('<path d="m9 18 6-6-6-6"/>'),
  chevron: svg('<path d="m9 18 6-6-6-6"/>', 18),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 18),
  shield: svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  alert: svg('<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
  ant: svg('<circle cx="12" cy="7" r="2.2"/><ellipse cx="12" cy="12.5" rx="2.4" ry="2.6"/><ellipse cx="12" cy="18.5" rx="3" ry="3"/><path d="M9.8 11 6 9M14.2 11 18 9M9.6 13.5 5.5 14M14.4 13.5l4.1.5M10 16.5 6.5 19M14 16.5l3.5 2.5"/>'),
  building: svg('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>'),
  tag: svg('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.2"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
};

/* ---------------- Datos base ---------------- */
const CUENTAS_BASE = [
  { id: 'bbva-platinum', nombre: 'BBVA Platinum', tipo: 'credito', moneda: 'PEN' },
  { id: 'plin', nombre: 'Plin', tipo: 'billetera', moneda: 'PEN', asociadaA: null, asociadaTexto: 'BBVA', nota: 'Asociada a BBVA por ahora; puede pasar a Banbif.' },
  { id: 'yape', nombre: 'Yape', tipo: 'billetera', moneda: 'PEN', asociadaA: 'bcp', asociadaTexto: 'BCP' },
  { id: 'bcp', nombre: 'BCP', tipo: 'debito', moneda: 'PEN' },
  { id: 'cmr', nombre: 'CMR Falabella', tipo: 'credito', moneda: 'PEN' },
  { id: 'ripley', nombre: 'Ripley Silver', tipo: 'credito', moneda: 'PEN' },
  { id: 'diners-titanium', nombre: 'Diners Titanium Signature', tipo: 'credito', moneda: 'USD', compraPEN: true },
  { id: 'diners-sphera', nombre: 'Diners Sphera', tipo: 'credito', moneda: 'USD', compraPEN: true, lineaDe: 'diners-titanium' },
  { id: 'pichincha', nombre: 'Tarjeta Joven Pichincha', tipo: 'credito', moneda: 'USD' },
  { id: 'pacificard', nombre: 'Pacificard', tipo: 'credito', moneda: 'USD' },
  { id: 'efectivo', nombre: 'Efectivo', tipo: 'efectivo', moneda: 'PEN' },
];
const ALIAS = {
  yape: ['yape', 'llape', 'yapee', 'yapeo', 'llapee', 'ya pe', 'lla pe', 'iape'],
  plin: ['plin', 'plim', 'plinee', 'plineo', 'pling', 'clin', 'clean', 'blin', 'plean'],
  bcp: ['bcp', 'b c p', 'be ce pe'],
  'bbva-platinum': ['bbva platinum', 'bbva', 'platinum', 'b b v a', 'continental'],
  cmr: ['cmr falabella', 'cmr', 'falabella', 'c m r'],
  ripley: ['ripley silver', 'ripley', 'riple'],
  'diners-titanium': ['diners titanium signature', 'diners titanium', 'titanium signature', 'titanium', 'titanio', 'signature'],
  'diners-sphera': ['diners sphera', 'diners esfera', 'sphera', 'esfera'],
  pichincha: ['tarjeta joven pichincha', 'tarjeta joven', 'pichincha'],
  pacificard: ['pacificard', 'pacifi card', 'pacific card'],
  efectivo: ['en efectivo', 'efectivo', 'cash'],
};
const TIPOS_CUENTA = { credito: 'Crédito', debito: 'Débito / cuenta', efectivo: 'Efectivo', billetera: 'Billetera' };

const CATS_BASE = [
  { id: 'super', nombre: 'Supermercado y mercado', nivel: 'necesario' },
  { id: 'vivienda', nombre: 'Vivienda y servicios', nivel: 'necesario' },
  { id: 'transporte', nombre: 'Transporte', nivel: 'necesario' },
  { id: 'salud', nombre: 'Salud y farmacia', nivel: 'necesario' },
  { id: 'telefonia', nombre: 'Celular e internet', nivel: 'necesario' },
  { id: 'educacion', nombre: 'Educación', nivel: 'necesario' },
  { id: 'comida-fuera', nombre: 'Comida fuera y delivery', nivel: 'moderado' },
  { id: 'ropa', nombre: 'Ropa y calzado', nivel: 'moderado' },
  { id: 'cuidado', nombre: 'Cuidado personal', nivel: 'moderado' },
  { id: 'hogar', nombre: 'Hogar', nivel: 'moderado' },
  { id: 'regalos', nombre: 'Regalos', nivel: 'moderado' },
  { id: 'comisiones', nombre: 'Intereses y comisiones', nivel: 'prescindible' },
  { id: 'antojos', nombre: 'Antojos y snacks', nivel: 'prescindible' },
  { id: 'entretenimiento', nombre: 'Salidas y entretenimiento', nivel: 'prescindible' },
  { id: 'suscripciones', nombre: 'Suscripciones', nivel: 'prescindible' },
  { id: 'impulso', nombre: 'Compras por impulso', nivel: 'prescindible' },
  // v2: más categorías de finanzas personales
  { id: 'alquiler', nombre: 'Alquiler o hipoteca', nivel: 'necesario' },
  { id: 'auto', nombre: 'Auto: gasolina, mantenimiento, SOAT', nivel: 'necesario' },
  { id: 'seguros', nombre: 'Seguros', nivel: 'necesario' },
  { id: 'deudas', nombre: 'Préstamos y deudas', nivel: 'necesario' },
  { id: 'impuestos', nombre: 'Impuestos y trámites', nivel: 'necesario' },
  { id: 'hijos', nombre: 'Hijos y guardería', nivel: 'necesario' },
  { id: 'familia', nombre: 'Apoyo a la familia', nivel: 'moderado' },
  { id: 'mascotas', nombre: 'Mascotas', nivel: 'moderado' },
  { id: 'deporte', nombre: 'Gimnasio y deporte', nivel: 'moderado' },
  { id: 'tecnologia', nombre: 'Tecnología y gadgets', nivel: 'moderado' },
  { id: 'donaciones', nombre: 'Donaciones e iglesia', nivel: 'moderado' },
  { id: 'cursos', nombre: 'Cursos y libros', nivel: 'moderado' },
  { id: 'viajes', nombre: 'Viajes y vacaciones', nivel: 'prescindible' },
  { id: 'bares', nombre: 'Bares y tragos', nivel: 'prescindible' },
  { id: 'apuestas', nombre: 'Apuestas y juegos', nivel: 'prescindible' },
  { id: 'otros', nombre: 'Otros', nivel: 'moderado' },
];
const CATS_VERSION = 2;
const NIVELES = {
  necesario: { nombre: 'Necesario', color: '#0ca30c' },
  moderado: { nombre: 'Moderado', color: '#fab219' },
  prescindible: { nombre: 'Prescindible', color: '#d03b3b' },
  sin: { nombre: 'Sin detalle', color: '#d03b3b' },
};
const ICONOS_PLAN = ['🏠', '✈️', '🚗', '🛡️', '🎓', '💍', '💻', '🏖️', '👶', '🐶', '🎁', '📈'];

function cuentaBase(c) {
  return Object.assign({
    saldo: null, saldoTs: null, limite: null, diaCorte: null, diaPago: null, minimo: null, ec: null,
    ultimos4: '', asociadaA: null, asociadaTexto: '', nota: '', compraPEN: false, activa: true, custom: false, lineaDe: null,
    ahorro: false, ecAnt: null, pagadoHasta: null, isd: null,
    pagador: null, // quién paga la tarjeta: null = tú, 'empresa' = tu empresa, 'ambos' = una parte cada uno (ec.empresa es lo que pone ella)
  }, c);
}
function planBase(p) {
  return Object.assign({ id: uid(), nombre: 'Mi plan', motivo: '', icono: '🎯', meta: null, modo: 'manual', ahorrado: 0, aporte: null, fechaObjetivo: null, demo: false }, p);
}
// Gasto fijo: algo que pagas cada mes (alquiler, internet, streaming…)
function fijoBase(f) {
  const x = Object.assign({ id: uid(), descripcion: '', monto: null, moneda: 'PEN', cuentaId: null, categoriaId: null, dia: 1, activo: true, empresa: false, demo: false }, f);
  x.dia = Math.min(31, Math.max(1, parseInt(x.dia, 10) || 1));
  x.moneda = x.moneda === 'USD' ? 'USD' : 'PEN';
  return x;
}
function planDepto() {
  return planBase({ id: 'departamento', nombre: 'Departamento', motivo: 'Cuota inicial de mi depa', icono: '🏠', meta: 15500, modo: 'neto' });
}
function estadoInicial() {
  return {
    version: 1,
    cuentas: CUENTAS_BASE.map((c) => cuentaBase({ ...c })),
    categorias: CATS_BASE.map((c) => ({ ...c })),
    movimientos: [],
    planes: [planDepto()],
    fijos: [],
    sinGasto: [],
    ajustes: { tc: null, ahorroMensual: null, umbralHormiga: 20, presupuesto: null, ultimaExportacion: null, proyFecha: null, abrirEnGasto: false, tema: 'zafiro', catsVersion: 2 },
    ejemplo: null,
  };
}
// Parte que pone tu empresa directo en tu ahorro (ej. US$ 700 al cambio del día): { monto, moneda, tc }
function aporteBase(a) {
  if (!a || typeof a !== 'object' || !(a.monto > 0)) return null;
  return { monto: a.monto, moneda: a.moneda === 'USD' ? 'USD' : 'PEN', tc: a.tc > 0 ? a.tc : null };
}
function normalizar(raw) {
  const base = estadoInicial();
  if (!raw || typeof raw !== 'object') return base;
  const s = base;
  if (Array.isArray(raw.cuentas) && raw.cuentas.length) {
    s.cuentas = raw.cuentas.filter((c) => c && c.id && c.nombre).map((c) => {
      const x = cuentaBase({ ...c });
      x.ultimos4 = String(x.ultimos4 || '').replace(/\D/g, '').slice(-4); // nunca más de 4 dígitos
      if (x.id === 'diners-sphera' && !('lineaDe' in c)) x.lineaDe = 'diners-titanium'; // Diners comparten línea
      if (x.pagador !== 'empresa' && x.pagador !== 'ambos') x.pagador = null;
      delete x.numero;
      return x;
    });
  }
  if (Array.isArray(raw.categorias) && raw.categorias.length) {
    s.categorias = raw.categorias.filter((c) => c && c.nombre).map((c) => ({ id: c.id || uid(), nombre: String(c.nombre), nivel: ['necesario', 'moderado', 'prescindible'].includes(c.nivel) ? c.nivel : 'moderado', presupuesto: Number(c.presupuesto) > 0 ? Number(c.presupuesto) : null }));
  }
  if (Array.isArray(raw.movimientos)) {
    s.movimientos = raw.movimientos.filter((m) => m && typeof m.monto === 'number' && m.fecha).map((m) => ({
      id: m.id || uid(), tipo: ['gasto', 'ingreso', 'pago', 'transferencia'].includes(m.tipo) ? m.tipo : 'gasto', monto: m.monto,
      moneda: m.moneda === 'USD' ? 'USD' : 'PEN', montoCargo: typeof m.montoCargo === 'number' ? m.montoCargo : null,
      descripcion: String(m.descripcion || ''), cuentaId: m.cuentaId || null, destinoId: m.destinoId || null,
      categoriaId: m.categoriaId || null, fecha: String(m.fecha).slice(0, 10), empresa: !!m.empresa,
      nota: String(m.nota || ''), creado: Number(m.creado) || Date.now(), demo: !!m.demo, yaEnSaldo: !!m.yaEnSaldo, fijoId: m.fijoId || null,
      cuotas: parseInt(m.cuotas, 10) > 1 ? parseInt(m.cuotas, 10) : null, cuotaMonto: typeof m.cuotaMonto === 'number' ? m.cuotaMonto : null,
      tc: typeof m.tc === 'number' ? m.tc : null, yaEnSaldoIds: Array.isArray(m.yaEnSaldoIds) ? m.yaEnSaldoIds : null, enEcuador: !!m.enEcuador, aporteEmpresa: aporteBase(m.aporteEmpresa),
      tea: typeof m.tea === 'number' ? m.tea : null, cuotaModo: ['tea', 'cuota', 'sin'].includes(m.cuotaModo) ? m.cuotaModo : null,
    }));
  }
  if (Array.isArray(raw.planes)) s.planes = raw.planes.map((p) => planBase({ ...p }));
  if (Array.isArray(raw.fijos)) s.fijos = raw.fijos.filter((f) => f && typeof f === 'object').map((f) => fijoBase({ ...f }));
  s.sinGasto = Array.isArray(raw.sinGasto) ? raw.sinGasto.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) : [];
  s.ajustes = { ...base.ajustes, ...(raw.ajustes || {}) };
  // Agregar una sola vez las categorías nuevas (sin tocar las que ya tienes ni revivir las que borraste antes)
  if ((Number(raw.ajustes && raw.ajustes.catsVersion) || 1) < CATS_VERSION) {
    const nuevas = ['alquiler', 'auto', 'seguros', 'deudas', 'impuestos', 'hijos', 'familia', 'mascotas', 'deporte', 'tecnologia', 'donaciones', 'cursos', 'viajes', 'bares', 'apuestas', 'otros'];
    for (const id of nuevas) if (!s.categorias.some((c) => c.id === id)) { const b = CATS_BASE.find((c) => c.id === id); if (b) s.categorias.push({ ...b, presupuesto: null }); }
    s.ajustes.catsVersion = CATS_VERSION;
  }
  s.ejemplo = raw.ejemplo || null;
  return s;
}

/* ---------------- Estado ---------------- */
let S = cargar();
const hoyMk = () => mesKey(new Date());
const ui = { tab: 'inicio', filtro: 'todos', mesMov: hoyMk(), q: '', mesAn: hoyMk(), trendSel: null, animar: true };

function cargar() {
  try { const raw = localStorage.getItem(KEY); return raw ? normalizar(JSON.parse(raw)) : estadoInicial(); } catch { return estadoInicial(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('No se pudo guardar: memoria llena. Exporta tu respaldo.'); }
}

/* ---------------- Consultas ---------------- */
const getCuenta = (id) => S.cuentas.find((c) => c.id === id) || null;
const getCat = (id) => S.categorias.find((c) => c.id === id) || null;
const getPlan = (id) => S.planes.find((p) => p.id === id) || null;
// Línea compartida: una tarjeta que usa el saldo y límite de otra (ej. Diners Sphera → Diners Titanium)
const lineaPrincipal = (c) => { if (!c || c.tipo !== 'credito' || !c.lineaDe || c.lineaDe === c.id) return null; const p = getCuenta(c.lineaDe); return p && p.tipo === 'credito' && !p.lineaDe ? p : null; };
const compartenCon = (c) => S.cuentas.filter((x) => x.activa && x.id !== c.id && lineaPrincipal(x)?.id === c.id);
// Cada tarjeta tiene su propia deuda; si comparte línea, solo usa el límite de la principal.
const miembrosLinea = (c) => { const p = lineaPrincipal(c) || c; return [p, ...compartenCon(p)]; };
const pagaEmpresa = (c) => !!c && c.tipo === 'credito' && c.pagador === 'empresa'; // no es deuda tuya: no entra en tus totales ni en tus pagos
const tarjetas = () => S.cuentas.filter((c) => c.activa && c.tipo === 'credito' && !pagaEmpresa(c));
const resolveCuenta = (id) => { const c = getCuenta(id); if (!c) return null; if (c.tipo === 'billetera') return c.asociadaA ? getCuenta(c.asociadaA) : null; return c; };
const nombreCuenta = (id) => { const c = getCuenta(id); return c ? c.nombre : null; };

// Pago de tarjeta o transferencia entre tus cuentas: el dinero cambia de lugar, no es gasto ni ingreso
const esInterno = (tipo) => tipo === 'pago' || tipo === 'transferencia';
// Cada movimiento conserva el tipo de cambio que tenía cuando lo cambiaste en Ajustes; si no, usa el actual
const tcDe = (m) => m.tc || S.ajustes.tc;
// Guarda el tipo de cambio anterior en lo ya registrado. Si lo corriges el mismo día, no toca nada.
function cambiarTC(nuevo) {
  const a = S.ajustes;
  if (nuevo === a.tc) return;
  if (a.tc && nuevo && a.tcFecha !== hoyISO()) for (const m of S.movimientos) if (!m.tc) m.tc = a.tc;
  a.tc = nuevo;
  a.tcFecha = hoyISO();
}
function montoEn(m, cuenta) {
  if (m.moneda === cuenta.moneda) return m.monto;
  if (cuenta.moneda === 'USD' && m.montoCargo != null) return m.montoCargo;
  const tc = tcDe(m);
  if (!tc) return null;
  return cuenta.moneda === 'USD' ? m.monto / tc : m.monto * tc;
}
// Lo que pone la empresa, en la moneda de la cuenta que lo recibe (0 si no puso nada, null si falta el tipo de cambio)
function aporteEn(m, moneda) {
  const a = m.tipo === 'transferencia' ? m.aporteEmpresa : null;
  if (!a) return 0;
  if (a.moneda === moneda) return a.monto;
  const tc = a.tc || S.ajustes.tc;
  if (!tc) return null;
  return round2(moneda === 'USD' ? a.monto / tc : a.monto * tc);
}
function toPEN(m) {
  if (m.moneda === 'PEN') return m.monto;
  const tc = tcDe(m);
  return tc ? m.monto * tc : null;
}
// Efecto de un movimiento sobre el saldo de una cuenta (en tarjetas: sobre la deuda)
function efectoEn(m, c) {
  const orig = resolveCuenta(m.cuentaId);
  const dest = m.destinoId ? resolveCuenta(m.destinoId) : null;
  const cred = c.tipo === 'credito';
  let d = 0, rel = false;
  if (orig && orig.id === c.id) {
    rel = true;
    const a = montoEn(m, c);
    if (a == null) return null;
    if (m.tipo === 'gasto') { const t = nCuotas(m) > 1 ? (a * cuotaDe(m) * nCuotas(m)) / m.monto : a; d += cred ? t : -t; }
    else if (m.tipo === 'ingreso') d += cred ? -a : a;
    else if (esInterno(m.tipo)) d += cred ? a : -a;
  }
  if (dest && dest.id === c.id && esInterno(m.tipo) && (!orig || orig.id !== c.id)) {
    rel = true;
    const a = montoEn(m, c);
    const ap = aporteEn(m, c.moneda);
    if (a == null || ap == null) return null;
    d += cred ? -a : a + ap;
  }
  return rel ? d : undefined;
}
// ¿El saldo que cargaste ya incluía este movimiento? En un pago puede ser cierto para una cuenta y no para la otra.
const yaEnSaldoDe = (m, c) => !!m.yaEnSaldo && (!m.yaEnSaldoIds || m.yaEnSaldoIds.includes(c.id));
// Ahorro: cuentas que marcaste como ahorro o que miden una meta. No se cuentan como dinero para pagar tarjetas.
const esAhorro = (c) => !!c && c.tipo !== 'credito' && c.tipo !== 'billetera' && (c.ahorro || S.planes.some((p) => p.modo === 'cuenta' && p.cuentaId === c.id));
function saldoActual(c) {
  if (!c || c.tipo === 'billetera' || c.saldo == null) return null;
  let s = c.saldo;
  for (const m of S.movimientos) {
    if (m.empresa || yaEnSaldoDe(m, c) || !(m.creado > (c.saldoTs || 0))) continue;
    const e = efectoEn(m, c);
    if (e == null) continue;
    s += e;
  }
  return round2(s);
}
function patrimonio() {
  const r = { ahorro: 0, liqPEN: 0, liqUSD: 0, debPEN: 0, debUSD: 0, sinSaldo: 0, conSaldo: 0 };
  for (const c of S.cuentas) {
    if (!c.activa || c.tipo === 'billetera' || pagaEmpresa(c)) continue;
    const s = saldoActual(c);
    if (s == null) { r.sinSaldo++; continue; }
    r.conSaldo++;
    if (c.tipo === 'credito') { if (c.moneda === 'USD') r.debUSD += s; else r.debPEN += s; }
    else if (c.moneda === 'USD') r.liqUSD += s; else r.liqPEN += s;
    if (esAhorro(c)) r.ahorro += c.moneda === 'USD' ? s * (S.ajustes.tc || 0) : s;
  }
  const tc = S.ajustes.tc;
  r.liq = r.liqPEN + (tc ? r.liqUSD * tc : 0);
  r.deu = r.debPEN + (tc ? r.debUSD * tc : 0);
  r.neto = round2(r.liq - r.deu);
  r.disponible = round2(r.liq - r.ahorro);
  r.usdSinConv = !tc && (r.liqUSD !== 0 || r.debUSD !== 0);
  return r;
}

/* ----- Ciclo de facturación de tarjetas ----- */
function ciclo(c) {
  if (!c.diaCorte || !c.diaPago) return null;
  const t = hoyDate();
  let corte = fechaDia(t.getFullYear(), t.getMonth(), c.diaCorte);
  if (corte > t) corte = fechaDia(t.getFullYear(), t.getMonth() - 1, c.diaCorte);
  const corteAnt = fechaDia(corte.getFullYear(), corte.getMonth() - 1, c.diaCorte);
  const corteSig = fechaDia(corte.getFullYear(), corte.getMonth() + 1, c.diaCorte);
  const pagoDe = (ct) => fechaDia(ct.getFullYear(), ct.getMonth() + (c.diaPago > c.diaCorte ? 0 : 1), c.diaPago);
  const corteAnt2 = fechaDia(corte.getFullYear(), corte.getMonth() - 2, c.diaCorte);
  return { corte, corteAnt, corteAnt2, corteSig, pagoAnt: pagoDe(corteAnt), pagoUlt: pagoDe(corte), pagoSig: pagoDe(corteSig) };
}
/* ----- Compras en cuotas ----- */
const nCuotas = (m) => (m.tipo === 'gasto' && m.cuotas > 1 ? m.cuotas : 1);
const fechaCuota = (m, k) => { const d = fromISO(m.fecha); return fechaDia(d.getFullYear(), d.getMonth() + k, d.getDate()); };
const cuotaDe = (m) => (m.cuotaMonto != null ? m.cuotaMonto : m.monto / nCuotas(m)); // en la moneda de la compra
// Cuota fija como la calcula el banco: tasa efectiva anual → mensual, sistema francés
function calcCuota(P, n, teaPct) {
  const tem = Math.pow(1 + teaPct / 100, 1 / 12) - 1;
  if (!(tem > 0)) return P / n;
  return (P * tem) / (1 - Math.pow(1 + tem, -n));
}
// Cada movimiento como "partes" con su fecha: una compra en cuotas aparece como una cuota en cada mes
function partes(desde, hasta, filtro = () => true) {
  const out = [];
  for (const m of S.movimientos) {
    if (!filtro(m)) continue;
    const n = nCuotas(m);
    if (n > 1) {
      const c = cuotaDe(m);
      for (let k = 0; k < n; k++) { const f = iso(fechaCuota(m, k)); if (f >= desde && f <= hasta) out.push({ m, fecha: f, monto: c, k: k + 1, n }); }
    } else if (m.fecha >= desde && m.fecha <= hasta) out.push({ m, fecha: m.fecha, monto: m.monto, k: 0, n: 1 });
  }
  return out;
}
const partesMes = (mk) => partes(`${mk}-01`, `${mk}-31`);
function cuotasActivas() {
  const hoy = hoyISO();
  const out = [];
  for (const m of S.movimientos) {
    const n = nCuotas(m);
    if (n < 2 || m.empresa || (m.demo && !S.ejemplo)) continue;
    let pagadas = 0;
    for (let k = 0; k < n; k++) if (iso(fechaCuota(m, k)) <= hoy) pagadas++;
    if (pagadas >= n) continue;
    out.push({ m, n, pagadas, restantes: n - pagadas, cuota: round2(cuotaDe(m)), falta: round2(cuotaDe(m) * (n - pagadas)), fin: fechaCuota(m, n - 1), prox: fechaCuota(m, pagadas) });
  }
  return out.sort((x, y) => x.fin - y.fin);
}
function cargosEntre(c, a, b, empresa = false) { // empresa = true: solo lo que marcaste como pagado por la empresa
  const aI = iso(a), bI = iso(b);
  let total = 0, n = 0;
  for (const m of S.movimientos) {
    if (!!m.empresa !== empresa || (m.tipo !== 'gasto' && m.tipo !== 'ingreso')) continue;
    const o = resolveCuenta(m.cuentaId);
    if (!o || o.id !== c.id) continue;
    const v = montoEn(m, c);
    if (v == null) continue;
    const nc = nCuotas(m);
    if (nc > 1) {
      // en cuotas: cada mes se cobra solo una cuota
      const cuotaV = v * (cuotaDe(m) / m.monto);
      for (let k = 0; k < nc; k++) { const f = iso(fechaCuota(m, k)); if (f > aI && f <= bI) { total += cuotaV; n++; } }
      continue;
    }
    if (!(m.fecha > aI && m.fecha <= bI)) continue;
    total += m.tipo === 'gasto' ? v : -v; n++;
  }
  return { total: round2(total), n };
}
function pagosEntre(c, a, b) {
  const aI = iso(a), bI = iso(b);
  let total = 0;
  for (const m of S.movimientos) {
    if (m.tipo !== 'pago' || m.empresa) continue;
    const d = resolveCuenta(m.destinoId);
    if (!d || d.id !== c.id || !(m.fecha > aI && m.fecha <= bI)) continue;
    const v = montoEn(m, c);
    if (v != null) total += v;
  }
  return round2(total);
}
// Estado de cuenta guardado para esa fecha de pago (se conserva también el anterior)
const ecDe = (c, fecha) => [c.ec, c.ecAnt].find((x) => x && x.pagoFecha === iso(fecha)) || null;
function ponerEC(c, ec) {
  if (c.ec && ec && c.ec.pagoFecha !== ec.pagoFecha) c.ecAnt = c.ec;
  c.ec = ec;
}
// Monto de un estado de cuenta: el que escribiste o, si no está, tus consumos de ese periodo
function facturado(c, desde, hasta, vence) {
  const ec = ecDe(c, vence);
  const minimoEC = ec && ec.minimo != null ? ec.minimo : null;
  if (ec && ec.monto != null) {
    // Tarjeta a medias: del total del banco te toca solo tu parte
    const emp = c.pagador === 'ambos' ? round2(Math.min(ec.monto, ec.empresa ?? Math.max(0, cargosEntre(c, desde, hasta, true).total))) : 0;
    const monto = round2(ec.monto - emp);
    return { monto, exacto: true, minimoEC: minimoEC == null ? null : Math.min(minimoEC, monto), ec, empresa: emp };
  }
  const f = cargosEntre(c, desde, hasta);
  return { monto: f.n ? Math.max(0, f.total) : null, exacto: false, minimoEC, ec };
}
function estadoTarjeta(c) {
  const deuda = saldoActual(c);
  // Límite: el propio o el de la línea compartida. El cupo se descuenta con la deuda de todas las tarjetas de la línea.
  const miembros = miembrosLinea(c);
  const compartida = miembros.length > 1;
  const limite = (lineaPrincipal(c) || c).limite;
  let deudaLinea = 0;
  for (const m of miembros) { const s = m.id === c.id ? deuda : saldoActual(m); if (s != null) deudaLinea += s; }
  deudaLinea = round2(deudaLinea);
  const hayDeuda = miembros.some((m) => saldoActual(m) != null);
  const e = {
    c, deuda, moneda: c.moneda, limite, compartida, miembros, deudaLinea,
    cupo: limite != null && hayDeuda ? round2(limite - deudaLinea) : null,
    uso: limite ? Math.max(0, deudaLinea) / limite : null, cy: ciclo(c), proximoPago: null, aPagar: null,
    fuente: '', minimo: c.minimo, cicloActual: null, pagado: 0, estimado: false, vencido: null,
  };
  const cy = e.cy;
  if (!cy) return e;
  const t = hoyDate();
  e.cicloActual = cargosEntre(c, cy.corte, t);
  // Lo que quedó del último estado de cuenta cuya fecha de pago ya pasó
  const enCurso = t > cy.pagoUlt; // ya pasó la fecha de pago y todavía no cierra el siguiente corte
  const ant = enCurso
    ? { ...facturado(c, cy.corteAnt, cy.corte, cy.pagoUlt), desde: cy.corte, vence: cy.pagoUlt }
    : { ...facturado(c, cy.corteAnt2, cy.corteAnt, cy.pagoAnt), desde: cy.corteAnt, vence: cy.pagoAnt };
  const hastaAnt = enCurso ? t : cy.corte;
  const pagAnt = pagosEntre(c, ant.desde, hastaAnt);
  const tarde = pagosEntre(c, ant.vence, hastaAnt); // pagos hechos después del vencimiento
  const saldado = c.pagadoHasta && c.pagadoHasta >= iso(ant.vence);
  const debido = ant.monto ?? ant.minimoEC; // si solo se conoce el mínimo, al menos eso
  let pend = debido == null || saldado ? 0 : Math.max(0, debido - pagAnt);
  // Lo pagado de más adelanta el siguiente. Si el monto era estimado, solo cuentan los pagos posteriores al vencimiento.
  let sobra = debido == null || saldado ? tarde : Math.max(0, pagAnt - debido);
  if (!ant.exacto) sobra = Math.min(sobra, tarde);

  // Lo que toca pagar ahora
  const act = enCurso ? facturado(c, cy.corte, t, cy.pagoSig) : facturado(c, cy.corteAnt, cy.corte, cy.pagoUlt);
  e.proximoPago = enCurso ? cy.pagoSig : cy.pagoUlt;
  e.minimo = act.minimoEC ?? c.minimo;
  e.estimado = !act.exacto;
  e.empresa = act.empresa || 0;
  let pagado = enCurso ? 0 : pagosEntre(c, cy.corte, t);
  if (!enCurso && !act.ec) { const x = Math.min(pend, pagado); pend -= x; pagado -= x; } // un pago atrasado cubre primero lo vencido
  const faltaMin = (ant.minimoEC ?? c.minimo) != null ? (ant.minimoEC ?? c.minimo) - pagAnt - (enCurso ? 0 : pagosEntre(c, cy.corte, t)) : pend;
  // Si ya tienes el estado de cuenta nuevo, el banco ya sumó ahí lo que faltaba
  if (ant.vence < t && !(act.ec && !enCurso) && pend > 0.5 && faltaMin > 0.5) {
    const monto = round2(deuda != null ? Math.min(pend, Math.max(0, deuda)) : pend);
    if (monto > 0.5) e.vencido = { fecha: ant.vence, monto, minimo: Math.min(monto, round2(faltaMin)), estimado: !ant.exacto };
  }
  const arrastre = e.vencido || act.exacto ? 0 : pend;
  if (act.exacto) e.fuente = 'Según tu estado de cuenta';
  else if (enCurso) e.fuente = act.monto != null ? `Va sumando: consumos desde el ${fCorta(addDays(cy.corte, 1))} (cierra el ${fCorta(cy.corteSig)})` : `Ciclo en curso: cierra el ${fCorta(cy.corteSig)}`;
  else e.fuente = act.monto != null ? `Estimado con tus consumos del ${fCorta(addDays(cy.corteAnt, 1))} al ${fCorta(cy.corte)}` : 'Sin consumos registrados en ese periodo';
  e.pagado = round2(pagado + (act.exacto && !enCurso ? 0 : sobra));
  if (act.monto != null || arrastre > 0) {
    e.total = round2((act.monto || 0) + arrastre);
    e.aPagar = Math.max(0, round2(e.total - e.pagado));
    if (deuda != null) e.aPagar = Math.min(e.aPagar, Math.max(0, round2(deuda - (e.vencido ? e.vencido.monto : 0))));
  }
  return e;
}

/* ----- Resumen del mes ----- */
const umbralHormiga = () => Number(S.ajustes.umbralHormiga) || 20;
function resumenMes(mk) {
  const r = {
    total: 0, usdSinConv: 0, n: 0, ingresos: 0, porCat: new Map(), porNivel: { necesario: 0, moderado: 0, prescindible: 0, sin: 0 },
    porCuenta: new Map(), hormiga: { total: 0, n: 0, items: new Map() }, empresa: { total: 0, n: 0 }, mayor: null, porConfirmar: 0, dias: new Map(),
  };
  for (const pt of partesMes(mk)) {
    const m = pt.m;
    const v = toPEN({ monto: pt.monto, moneda: m.moneda, tc: m.tc });
    if (m.empresa) { if (m.tipo === 'gasto') { r.empresa.n++; if (v != null) r.empresa.total += v; } continue; }
    if (m.tipo === 'ingreso') { if (v != null) r.ingresos += v; continue; }
    if (m.tipo !== 'gasto') continue;
    if ((!m.cuentaId || !m.categoriaId) && pt.k <= 1) r.porConfirmar++;
    if (v == null) { r.usdSinConv += pt.monto; continue; }
    r.total += v; r.n++;
    const cat = getCat(m.categoriaId);
    const key = cat ? cat.id : '_pc';
    const nivel = cat ? cat.nivel : 'sin';
    const pc = r.porCat.get(key) || { id: key, nombre: cat ? cat.nombre : 'Por confirmar', nivel, total: 0, n: 0 };
    pc.total += v; pc.n++; r.porCat.set(key, pc);
    r.porNivel[nivel] += v;
    const cu = getCuenta(m.cuentaId);
    const ck = cu ? cu.id : '_pc';
    const pcu = r.porCuenta.get(ck) || { nombre: cu ? cu.nombre : 'Por confirmar', total: 0, n: 0 };
    pcu.total += v; pcu.n++; r.porCuenta.set(ck, pcu);
    if (!pt.k && v > 0 && v <= umbralHormiga()) {
      r.hormiga.total += v; r.hormiga.n++;
      const k = norm(m.descripcion) || '(sin descripción)';
      const it = r.hormiga.items.get(k) || { nombre: m.descripcion || '(sin descripción)', total: 0, n: 0 };
      it.total += v; it.n++; r.hormiga.items.set(k, it);
    }
    if (!r.mayor || v > r.mayor.v) r.mayor = { m, v };
    r.dias.set(pt.fecha, (r.dias.get(pt.fecha) || 0) + v);
  }
  return r;
}
function gastoHasta(mk, dia) {
  let t = 0;
  for (const pt of partesMes(mk)) {
    const m = pt.m;
    if (m.tipo !== 'gasto' || m.empresa || Number(pt.fecha.slice(8, 10)) > dia) continue;
    const v = toPEN({ monto: pt.monto, moneda: m.moneda, tc: m.tc }); if (v != null) t += v;
  }
  return t;
}

/* ----- Gastos fijos ----- */
const getFijo = (id) => S.fijos.find((f) => f.id === id) || null;
function pagoDeFijo(f, mk) {
  const dn = norm(f.descripcion);
  return S.movimientos.find((m) => m.tipo === 'gasto' && mesKey(m.fecha) === mk &&
    (m.fijoId === f.id || (!m.fijoId && dn && norm(m.descripcion) === dn && (m.cuentaId || null) === (f.cuentaId || null)))) || null;
}
const fijoEmpresa = (f) => !!f.empresa || pagaEmpresa(getCuenta(f.cuentaId));
function fijosMes(mk = hoyMk()) {
  const t = hoyDate();
  const [y, mo] = mk.split('-').map(Number);
  const lst = S.fijos.filter((f) => f.activo).map((f) => {
    const fecha = fechaDia(y, mo - 1, f.dia);
    const pago = pagoDeFijo(f, mk);
    const empresa = fijoEmpresa(f); // los de la empresa se listan, pero no suman ni te reclaman el pago
    return { f, fecha, pago, empresa, vencido: !pago && !empresa && fecha < t, dias: diasEntre(t, fecha) };
  }).sort((a, b) => a.fecha - b.fecha);
  const pen = (monto, moneda) => toPEN({ monto: monto || 0, moneda });
  let total = 0, pagado = 0, pendiente = 0;
  for (const x of lst) {
    if (x.empresa) continue;
    const v = pen(x.f.monto, x.f.moneda) || 0;
    total += v;
    if (x.pago) pagado += toPEN(x.pago) || 0; else pendiente += v;
  }
  return { lst, total: round2(total), pagado: round2(pagado), pendiente: round2(pendiente) };
}

/* ----- Planes ----- */
function ahorradoPlan(p) {
  if (p.modo === 'neto') { const pt = patrimonio(); return pt.conSaldo ? Math.max(0, pt.neto) : 0; }
  if (p.modo === 'cuenta') { // lo que hay hoy en la cuenta elegida (ej. tu cuenta de ahorro vivienda)
    const c = getCuenta(p.cuentaId); const sa = c ? saldoActual(c) : null;
    if (sa == null) return 0;
    return Math.max(0, c.moneda === 'USD' ? (S.ajustes.tc ? sa * S.ajustes.tc : 0) : sa);
  }
  return Number(p.ahorrado) || 0;
}
// Ahorro mensual: se cuenta como un aporte en el día del mes que eliges (por defecto, el 30)
const diaAhorro = () => Math.min(31, Math.max(1, parseInt(S.ajustes.ahorroDia, 10) || 30));
function fechasAporte(hasta) {
  const t = hoyDate();
  const fin = toD(hasta);
  const out = [];
  for (let i = 0; i < 600; i++) {
    const d = fechaDia(t.getFullYear(), t.getMonth() + i, diaAhorro());
    if (d <= t) continue;
    if (d > fin) break;
    out.push(d);
  }
  return out;
}
function fechaAporteN(n) {
  const t = hoyDate();
  let c = 0;
  for (let i = 0; i < 1200; i++) {
    const d = fechaDia(t.getFullYear(), t.getMonth() + i, diaAhorro());
    if (d <= t) continue;
    if (++c === n) return d;
  }
  return null;
}
// De dónde parte la proyección: tu saldo neto si cargaste saldos; si no, lo que llevas en el plan del depa
function baseProyeccion(p) {
  if (p.conSaldo) return { monto: p.neto, txt: 'Saldo neto hoy' };
  const depto = getPlan('departamento');
  if (depto && depto.modo === 'manual' && Number(depto.ahorrado) > 0) return { monto: Number(depto.ahorrado), txt: 'Ya ahorrado (plan Departamento)' };
  return { monto: 0, txt: 'Sin saldos cargados: parte de' };
}
const faltaPlan = (p) => Math.max(0, (Number(p.meta) || 0) - ahorradoPlan(p));
const planesVivos = () => S.planes.filter((p) => faltaPlan(p) > 0);
const asignadoPlanes = () => round2(planesVivos().reduce((t, p) => t + (p.aporte ?? 0), 0));
// Parte del ahorro mensual que va a este plan: la que asignaste o, si no, lo que sobra en partes iguales
function aportePlan(p) {
  if (p.aporte != null) return p.aporte;
  const am = S.ajustes.ahorroMensual;
  if (am == null) return null;
  const libres = planesVivos().filter((x) => x.aporte == null).length;
  return round2(Math.max(0, am - asignadoPlanes()) / Math.max(1, libres));
}
function infoPlan(p) {
  const ah = ahorradoPlan(p);
  const meta = Number(p.meta) || 0;
  const falta = Math.max(0, meta - ah);
  const prog = meta ? Math.min(1, ah / meta) : 0;
  const am = aportePlan(p);
  let llegada = null, necesario = null, aportesObj = null, nAportes = null, totalLlegada = null, previo = null, sugerido = null;
  if (falta > 0 && am > 0) {
    nAportes = Math.ceil(falta / am);
    llegada = fechaAporteN(nAportes);
    totalLlegada = round2(ah + am * nAportes);
    if (nAportes > 1) {
      // el aporte anterior: cuánto tendrías y cuánto faltaría (para que se entienda por qué llegas en ese mes)
      previo = { fecha: fechaAporteN(nAportes - 1), total: round2(ah + am * (nAportes - 1)) };
      previo.falta = round2(meta - previo.total);
      sugerido = round2(falta / (nAportes - 1));
    }
  }
  if (falta > 0 && p.fechaObjetivo) { aportesObj = fechasAporte(p.fechaObjetivo).length; necesario = falta / Math.max(1, aportesObj); }
  return { aporte: am, ah, meta, falta, prog, llegada, necesario, aportesObj, nAportes, totalLlegada, previo, sugerido };
}

/* ----- Consejos automáticos (solo con tus números) ----- */
/* ---------------- ISD: impuesto de Ecuador a la salida de divisas ----------------
   Consumos y retiros fuera de Ecuador con tarjetas ecuatorianas: hay un monto anual sin impuesto, sumando
   todas las tarjetas del titular, y se paga la tarifa solo por lo que lo pasa (SRI, monto para 2025–2027). */
const ISD = { exento: 5188.26, tasa: 0.05, hasta: 2027 };
const CUENTAS_EC = ['diners-titanium', 'diners-sphera', 'pichincha', 'pacificard'];
const esEcuador = (c) => !!c && (c.tipo === 'credito' || c.tipo === 'debito') && (c.isd ?? CUENTAS_EC.includes(c.id));
// Tarjeta de Ecuador con la que se hizo el consumo o retiro; null si el movimiento no cuenta para el ISD
function cuentaISD(m) {
  if (m.empresa || m.enEcuador) return null;
  const c = resolveCuenta(m.cuentaId);
  if (!esEcuador(c)) return null;
  if (m.tipo === 'gasto') return c;
  return m.tipo === 'transferencia' && resolveCuenta(m.destinoId)?.tipo === 'efectivo' ? c : null; // retiro en cajero
}
function isdAnio(anio) {
  const r = { anio: Number(anio), previo: Number(S.ajustes.isdPrevio?.[anio]) || 0, registrado: 0, estimado: false, sinConvertir: 0, porCuenta: new Map() };
  for (const m of S.movimientos) {
    if (m.fecha.slice(0, 4) !== String(anio)) continue;
    const c = cuentaISD(m);
    if (!c) continue;
    const v = montoEn(m, { moneda: 'USD' });
    if (v == null) { r.sinConvertir++; continue; }
    if (m.moneda !== 'USD' && m.montoCargo == null) r.estimado = true;
    r.registrado += v;
    r.porCuenta.set(c.id, (r.porCuenta.get(c.id) || 0) + v);
  }
  r.total = round2(r.registrado + r.previo);
  r.resta = round2(Math.max(0, ISD.exento - r.total));
  r.exceso = round2(Math.max(0, r.total - ISD.exento));
  r.impuesto = round2(r.exceso * ISD.tasa);
  r.uso = r.total / ISD.exento;
  return r;
}
const anioHoy = () => hoyDate().getFullYear();

function consejos() {
  const out = [];
  const t = hoyDate();
  const mk = mesKey(t);
  const r = resumenMes(mk);
  const p = patrimonio();
  const tc = S.ajustes.tc;
  for (const c of tarjetas()) {
    const e = estadoTarjeta(c);
    if (e.vencido) out.push({ enInicio: true, tono: 'alerta', icono: '🚨', texto: `No veo registrado el pago de ${c.nombre} que vencía el ${fCorta(e.vencido.fecha)} (${money(e.vencido.monto, c.moneda)}). Si no lo pagaste, hazlo cuanto antes para no sumar mora.` });
    if (e.proximoPago && e.aPagar > 0) {
      const d = diasEntre(t, e.proximoPago);
      if (d >= 0 && d <= 5) out.push({ enInicio: true, tono: 'alerta', icono: '⏰', texto: `Pago de ${c.nombre} ${enDias(e.proximoPago)} (${fCorta(e.proximoPago)}): aprox. ${money(e.aPagar, c.moneda)}. Deja el dinero listo en tu cuenta antes de esa fecha.` });
    }
    if (lineaPrincipal(c)) continue; // el uso de una línea compartida se avisa una sola vez
    const quien = e.compartida ? `La línea de ${e.miembros.map((m) => m.nombre).join(' + ')}` : c.nombre;
    if (e.uso != null && e.uso >= 0.7) out.push({ tono: 'alerta', icono: '💳', texto: `${quien} está al ${pct(e.uso)} de su límite. Usar más del 30% del límite puede afectar tu historial crediticio.` });
    else if (e.uso != null && e.uso >= 0.3) out.push({ tono: 'info', icono: '💳', texto: `${quien} está al ${pct(e.uso)} de su límite. Lo ideal es mantenerla por debajo del 30%.` });
  }
  const isd = isdAnio(t.getFullYear());
  const verISD = (anio) => ({ label: 'Ver detalle', action: 'isd', anio });
  if (isd.exceso > 0) out.push({ tono: 'alerta', icono: '🇪🇨', texto: `Pasaste el monto anual sin ISD de tus tarjetas de Ecuador por ${money(isd.exceso, 'USD')}. Lo que sigas comprando con ellas cuesta ${pct(ISD.tasa)} más: usa una tarjeta peruana si puedes.`, accion: verISD(isd.anio) });
  else if (isd.uso >= 0.8) out.push({ tono: 'alerta', icono: '🇪🇨', texto: `Te quedan ${money(isd.resta, 'USD')} de compras con tus tarjetas de Ecuador este año antes de pagar ISD (${pct(ISD.tasa)}).`, accion: verISD(isd.anio) });
  const isdAntes = isdAnio(t.getFullYear() - 1);
  if (t.getMonth() <= 3 && isdAntes.exceso > 0) out.push({ tono: 'alerta', icono: '🇪🇨', texto: `En ${isdAntes.anio} pasaste el monto sin ISD por ${money(isdAntes.exceso, 'USD')}: serían unos ${money(isdAntes.impuesto, 'USD')}. Revisa si tu banco ya lo cobró; si no, se declara en abril.`, accion: verISD(isdAntes.anio) });
  if (p.conSaldo && p.neto < 0) out.push({ tono: 'alerta', icono: '⚖️', texto: `Tus deudas superan tu dinero disponible por ${money(-p.neto)}. Prioriza pagar primero la tarjeta con mayor interés.` });
  if (r.hormiga.total > 0 && r.total > 0) {
    const share = r.hormiga.total / r.total;
    const anual = (r.hormiga.total / t.getDate()) * 365;
    out.push({ tono: share >= 0.1 ? 'alerta' : 'info', icono: '🐜', texto: `Tus gastos hormiga (hasta ${money0(umbralHormiga())}) suman ${money(r.hormiga.total)} este mes, el ${pct(share)} de tu gasto. A este ritmo serían unos ${money0(anual)} al año.`, accion: { label: 'Ver gastos hormiga', action: 'tab', tab: 'analisis' } });
  }
  const presc = r.porNivel.prescindible + r.porNivel.sin;
  if (r.total > 0 && presc / r.total >= 0.25) out.push({ tono: 'alerta', icono: '✂️', texto: `El ${pct(presc / r.total)} de tu gasto del mes es prescindible o sin detalle (${money(presc)}). Recortar la mitad te daría ${money(presc / 2)} más de ahorro.` });
  const pend = S.movimientos.filter((m) => !m.empresa && m.tipo === 'gasto' && (!m.cuentaId || !m.categoriaId)).length;
  if (pend) out.push({ tono: 'info', icono: '📝', texto: `Tienes ${plural(pend, 'gasto', 'gastos')} por confirmar (sin cuenta o categoría). Complétalos para que tus números sean exactos.`, accion: { label: 'Revisar', action: 'ver-porconfirmar' } });
  const prevMk = mesMover(mk, -1);
  const prev = gastoHasta(prevMk, t.getDate());
  if (prev > 0 && r.total > 0) {
    if (r.total > prev * 1.2) out.push({ tono: 'alerta', icono: '📈', texto: `Vas ${pct(r.total / prev - 1)} por encima de lo que llevabas a esta fecha el mes pasado (${money(prev)}).` });
    else if (r.total < prev * 0.85) out.push({ tono: 'bien', icono: '👏', texto: `Vas ${pct(1 - r.total / prev)} por debajo de lo que llevabas a esta fecha el mes pasado. ¡Buen ritmo!` });
  }
  const pres = Number(S.ajustes.presupuesto);
  if (pres > 0 && r.total > 0) {
    const usado = r.total / pres;
    const fd = finDeMes(t.getFullYear(), t.getMonth());
    const quedan = fd - t.getDate() + 1;
    const resto = pres - r.total;
    if (resto < 0) out.push({ tono: 'alerta', icono: '🚨', texto: `Pasaste tu presupuesto del mes por ${money(-resto)}.` });
    else if (usado > t.getDate() / fd + 0.1) out.push({ tono: 'alerta', icono: '🧭', texto: `Llevas el ${pct(usado)} de tu presupuesto y va el ${pct(t.getDate() / fd)} del mes. Te quedan ${money(resto)} para ${quedan} días (${money(resto / quedan)} por día).` });
    else out.push({ tono: 'bien', icono: '🧭', texto: `Vas bien con tu presupuesto: te quedan ${money(resto)} para ${quedan} días (${money(resto / quedan)} por día).` });
  }
  if (r.ingresos > 0 && r.total > r.ingresos) out.push({ tono: 'alerta', icono: '⚠️', texto: `Este mes gastaste ${money(r.total - r.ingresos)} más de lo que registraste como ingresos.` });
  for (const pl of S.planes) {
    const ip = infoPlan(pl);
    const am = ip.aporte;
    if (ip.necesario != null && am != null && pl.fechaObjetivo) {
      if (ip.necesario > am) out.push({ tono: 'alerta', icono: pl.icono, texto: `Para "${pl.nombre}" al ${fMedia(pl.fechaObjetivo)} necesitas ahorrar ${money(ip.necesario)} al mes; hoy le destinas ${money(am)}.` });
      else out.push({ tono: 'bien', icono: pl.icono, texto: `Con ${money(am)} al mes llegas a "${pl.nombre}" antes de tu fecha objetivo.` });
    }
  }
  for (const x of presupuestosMes()) {
    if (x.uso > 1) out.push({ tono: 'alerta', icono: '🎯', texto: `Te pasaste del presupuesto de ${x.c.nombre} por ${money(-x.resta)}.` });
    else if (x.uso >= 0.8) out.push({ tono: 'alerta', icono: '🎯', texto: `${x.c.nombre}: llevas el ${pct(x.uso)} de tu presupuesto. Te quedan ${money(x.resta)}${x.porDia != null ? ` (${money(x.porDia)} por día)` : ''}.` });
  }
  const cuo = cuotasActivas();
  if (cuo.length) {
    let mesPEN = 0; cuo.forEach((x) => { mesPEN += toPEN({ monto: x.cuota, moneda: x.m.moneda, tc: x.m.tc }) || 0; });
    out.push({ tono: 'info', icono: '💳', texto: `Tienes ${plural(cuo.length, 'compra', 'compras')} en cuotas: ${money(mesPEN)} al mes comprometidos. Evita sumar nuevas cuotas hasta terminar alguna.` });
  }
  const top = [...r.porCat.values()].sort((a, b) => b.total - a.total)[0];
  if (top && r.total > 0) out.push({ tono: 'info', icono: '🔎', texto: `Tu mayor gasto del mes es ${top.nombre}: ${money(top.total)} (${pct(top.total / r.total)} del total).` });
  if (!tc && S.movimientos.some((m) => m.moneda === 'USD') ) out.push({ tono: 'info', icono: '💱', texto: 'Tienes montos en dólares. Ingresa tu tipo de cambio para sumarlos a tus totales.', accion: { label: 'Ingresar tipo de cambio', action: 'sheet-param' } });
  if (S.fijos.some((f) => f.activo)) {
    const fm = fijosMes();
    const venc = fm.lst.filter((x) => x.vencido);
    const pronto = fm.lst.filter((x) => !x.pago && !x.empresa && x.dias >= 0 && x.dias <= 3);
    if (venc.length) out.push({ enInicio: true, tono: 'alerta', icono: '📌', texto: `Tienes ${plural(venc.length, 'gasto fijo vencido', 'gastos fijos vencidos')} sin registrar: ${venc.map((x) => x.f.descripcion).join(', ')}. Si ya los pagaste, regístralos para que tus números cuadren.` });
    if (pronto.length) out.push({ enInicio: true, tono: 'info', icono: '📅', texto: `Pronto vence: ${pronto.map((x) => `${x.f.descripcion} (${fCorta(x.fecha)}, ${money(x.f.monto, x.f.moneda)})`).join(', ')}.` });
  }
  if (!out.length) out.push({ tono: 'bien', icono: '✨', texto: 'Registra tus gastos unos días y aquí aparecerán consejos basados en tus propios números.' });
  const orden = { alerta: 0, info: 1, bien: 2 };
  return out.sort((a, b) => orden[a.tono] - orden[b.tono]);
}

/* ---------------- Dictado: "almuerzo 12 soles Yape" ---------------- */
const NUM_PAL = {
  cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
  once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiun: 21, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26,
  veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70,
  ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500,
  seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900, mil: 1000,
};
const MONEDA_PAL = { soles: 'PEN', sol: 'PEN', lucas: 'PEN', luca: 'PEN', pen: 'PEN', dolares: 'USD', dolar: 'USD', usd: 'USD', dollars: 'USD' };
const RELLENO = new Set(['con', 'en', 'por', 'de', 'del', 'el', 'la', 'los', 'las', 'un', 'una', 'a', 'al', 'y', 'para', 'pague', 'gaste', 'compre', 'me', 'mi', 'mis', 'tarjeta', 'cuenta', 'usando', 'desde', 'que', 'fue', 'mediante']);
const CAT_STOP = new Set(['compras', 'fuera', 'personal', 'cuidado', 'salidas', 'servicios', 'por', 'con']);

function parseDictado(texto) {
  const out = { monto: null, moneda: null, cuentaId: null, ambigua: null, descripcion: '', categoriaId: null, catFuente: '', fecha: null, empresa: false };
  if (!texto || !texto.trim()) return out;
  let pre = ` ${texto} `
    .replace(/u\.?\s?s\.?\s?\$/gi, ' dólares ')
    .replace(/\$/g, ' dólares ')
    .replace(/s\/\.?/gi, ' soles ')
    .replace(/\b(\d{1,3}):(\d{2})\b/g, '$1.$2') // «doce cincuenta» a veces sale como hora
    .replace(/(\d)(soles|sol|lucas|d[oó]lares)\b/gi, '$1 $2');
  let toks = pre.split(/\s+/)
    .map((o) => o.replace(/^[¿¡"'(\[]+|[?!"')\],;:.]+$/g, ''))
    .filter(Boolean)
    .map((o) => ({ o, n: norm(o) }));

  // Palabras numéricas → dígitos ("doce soles" → 12)
  const res = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.n in NUM_PAL) {
      let j = i, total = 0, cur = 0, words = 0;
      while (j < toks.length) {
        const w = toks[j].n;
        if (w in NUM_PAL) { const v = NUM_PAL[w]; if (v === 1000) { total += (cur || 1) * 1000; cur = 0; } else cur += v; words++; j++; }
        else if (w === 'y' && words && j + 1 < toks.length && toks[j + 1].n in NUM_PAL) j++;
        else break;
      }
      const solo = words === 1 && ['un', 'una', 'uno'].includes(t.n);
      if (solo && !MONEDA_PAL[toks[j]?.n]) { res.push(t); continue; }
      const val = String(total + cur);
      res.push({ o: val, n: val });
      i = j - 1;
    } else res.push(t);
  }
  toks = res;
  // "12 con 50" → 12.50
  for (let i = 0; i + 2 < toks.length; i++) {
    if (/^\d+$/.test(toks[i].n) && toks[i + 1].n === 'con' && /^\d{1,2}$/.test(toks[i + 2].n)) {
      const v = `${toks[i].n}.${toks[i + 2].n.padEnd(2, '0')}`;
      toks.splice(i, 3, { o: v, n: v });
    }
  }
  // "12 soles con 50 (céntimos)" → 12.50
  for (let i = 0; i + 2 < toks.length; i++) {
    if (!/^\d+$/.test(toks[i].n) || !MONEDA_PAL[toks[i + 1].n]) continue;
    const j = toks[i + 2].n === 'con' ? i + 3 : i + 2;
    const c = toks[j]?.n || '', cent = /^(centimos?|cts)$/.test(toks[j + 1]?.n || '');
    if (!/^\d{1,2}$/.test(c) || !(cent || (j === i + 3 && c.length === 2))) continue;
    const v = `${toks[i].n}.${c.padStart(2, '0')}`;
    toks.splice(i, j + (cent ? 2 : 1) - i, { o: v, n: v }, toks[i + 1]);
  }
  const used = new Array(toks.length).fill(false);

  // Monto: preferimos el número que va junto a "soles"/"dólares"
  let best = -1, bestScore = -1;
  toks.forEach((t, i) => {
    if (!/^\d+([.,]\d+)*$/.test(t.n)) return;
    let sc = 1;
    if (MONEDA_PAL[toks[i + 1]?.n]) sc += 3;
    if (MONEDA_PAL[toks[i - 1]?.n]) sc += 2;
    if (sc > bestScore) { best = i; bestScore = sc; }
  });
  if (best >= 0) {
    out.monto = num(toks[best].n);
    used[best] = true;
    const cn = MONEDA_PAL[toks[best + 1]?.n] || MONEDA_PAL[toks[best - 1]?.n];
    if (cn) out.moneda = cn;
  }
  toks.forEach((t, i) => { if (MONEDA_PAL[t.n]) { used[i] = true; if (!out.moneda) out.moneda = MONEDA_PAL[t.n]; } });

  // Cuenta
  const alias = [];
  for (const c of S.cuentas) {
    if (!c.activa) continue;
    new Set([...(ALIAS[c.id] || []), norm(c.nombre)]).forEach((a) => alias.push({ id: c.id, parts: norm(a).split(/\s+/) }));
  }
  alias.sort((a, b) => b.parts.length - a.parts.length);
  const calza = (a, i) => i >= 0 && i + a.parts.length <= toks.length && a.parts.every((p, k) => toks[i + k].n === p && !used[i + k]);
  const buscar = (lista) => { for (const a of lista) for (let i = 0; i < toks.length; i++) if (calza(a, i)) return { a, i }; return null; };
  const marcar = (desde, hasta) => { for (let k = desde; k < hasta; k++) used[k] = true; };
  const esBilletera = (a) => getCuenta(a.id).tipo === 'billetera';
  // Yape y Plin mandan: en «plin del BBVA», BBVA solo dice de qué banco es (no es la tarjeta BBVA)
  const billetera = buscar(alias.filter(esBilletera));
  const hallado = billetera || buscar(alias);
  if (hallado) {
    const { a, i } = hallado;
    const fin = i + a.parts.length;
    out.cuentaId = a.id;
    marcar(i, fin);
    if (toks[i - 1]?.n === 'diners') used[i - 1] = true;
    if (billetera) {
      const bancos = alias.filter((x) => !esBilletera(x) && getCuenta(x.id).tipo !== 'efectivo');
      const nexo = (k) => ['de', 'del', 'el', 'la', 'mi', 'con'].includes(toks[k]?.n);
      let d = fin; while (nexo(d)) d++;
      const der = bancos.find((x) => calza(x, d));
      if (der) marcar(fin, d + der.parts.length);
      else { const izq = bancos.find((x) => calza(x, i - x.parts.length)); if (izq) marcar(i - izq.parts.length, i); }
    }
  }
  toks.forEach((t, i) => { if (t.n === 'diners' && !used[i]) { used[i] = true; if (!out.cuentaId) out.ambigua = 'Diners'; } });

  // Fecha
  toks.forEach((t, i) => {
    if (used[i]) return;
    if (t.n === 'hoy') { used[i] = true; out.fecha = hoyISO(); }
    else if (t.n === 'ayer') { used[i] = true; out.fecha = iso(addDays(hoyDate(), -1)); }
    else if (t.n === 'anteayer' || t.n === 'antier') { used[i] = true; out.fecha = iso(addDays(hoyDate(), -2)); }
  });
  // Pagado por la empresa
  toks.forEach((t, i) => {
    if (t.n !== 'empresa') return;
    out.empresa = true; used[i] = true;
    for (let k = i - 1; k >= 0 && ['la', 'por', 'de', 'pagado', 'pagada', 'lo', 'paga', 'pago'].includes(toks[k].n); k--) used[k] = true;
  });

  // Descripción: lo que queda, sin palabras de relleno en los extremos
  const rest = toks.filter((t, i) => !used[i]);
  while (rest.length && RELLENO.has(rest[0].n)) rest.shift();
  while (rest.length && RELLENO.has(rest[rest.length - 1].n)) rest.pop();
  out.descripcion = rest.map((t) => t.o).join(' ');

  // Categoría: solo si la usaste antes con la misma descripción o la nombraste
  const dn = norm(out.descripcion);
  if (dn) {
    const prev = [...S.movimientos].reverse().find((m) => m.categoriaId && norm(m.descripcion) === dn && getCat(m.categoriaId));
    if (prev) { out.categoriaId = prev.categoriaId; out.catFuente = 'como la última vez'; }
  }
  if (!out.categoriaId) {
    const raiz = (w) => w.replace(/(es|s)$/, '');
    const words = new Set(toks.map((t) => raiz(t.n)));
    for (const c of S.categorias) {
      const cw = norm(c.nombre).split(/\s+/).filter((w) => w.length >= 4 && !CAT_STOP.has(w));
      if (cw.some((w) => words.has(raiz(w)))) { out.categoriaId = c.id; out.catFuente = 'porque la nombraste'; break; }
    }
  }
  return out;
}

/* ---------------- Render general ---------------- */
const TEMAS = [['zafiro', 'Zafiro'], ['esmeralda', 'Esmeralda'], ['rubi', 'Rubí'], ['amatista', 'Amatista'], ['diamante', 'Diamante']];
function aplicarTema() {
  const t = TEMAS.some(([k]) => k === S.ajustes.tema) ? S.ajustes.tema : 'zafiro';
  if (t === 'zafiro') delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = t;
}
// Números que "cuentan" de 0 a su valor (al abrir la app o volver a Inicio)
function animarNumeros() {
  const els = $$('[data-num]');
  if (!els.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const espera = $('#splash') ? 1500 : 0;
  els.forEach((el) => { el.textContent = money(0, el.dataset.cur || 'PEN'); });
  setTimeout(() => {
    const t0 = performance.now(), dur = 750;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      els.forEach((el) => { if (el.isConnected) el.textContent = money(Number(el.dataset.num) * e, el.dataset.cur || 'PEN'); });
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }, espera);
}
function render() {
  aplicarTema();
  const v = $('#view');
  v.innerHTML = (VIEWS[ui.tab] || vInicio)();
  if (ui.animar) { ui.animar = false; animarNumeros(); }
  $$('.tabbar .tab[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === ui.tab));
  $('#fecha-hoy').textContent = cap(fLarga(new Date()));
}
function initChrome() {
  $('#btn-ajustes').innerHTML = ICON.sliders;
  $('#btn-actualizar').innerHTML = ICON.refresh;
  const tabs = { inicio: [ICON.home, 'Inicio'], movimientos: [ICON.list, 'Movimientos'], analisis: [ICON.chart, 'Análisis'], planes: [ICON.target, 'Planes'] };
  for (const [k, [i, l]] of Object.entries(tabs)) $(`#tab-${k}`).innerHTML = `${i}<span>${l}</span>`;
  $('#tab-add').innerHTML = `<span class="add-circle">${ICON.plus}</span><span class="add-lbl">Gasto</span>`;
}

const sec = (title, body, extra = '', id = '') => `<section class="card"${id ? ` id="${id}"` : ''}><div class="card-head"><h3 class="card-title">${title}</h3>${extra}</div>${body}</section>`;

/* ---------------- INICIO ---------------- */
// Inicio muestra solo lo del día; el detalle se abre al tocar o está en Análisis y Planes
function vInicio() {
  const p = patrimonio();
  const inicial = onboardingHTML(p);
  return [
    bannersHTML(),
    heroHTML(p),
    `<button class="btn btn-primary btn-xl cta-gasto" data-action="nuevo-mov" data-tipo="gasto"><span class="plus">+</span> Gasto <small>${ICON.mic} dicta o escribe</small></button>`,
    ...(inicial ? [inicial] : [pagosResumenHTML(p), tarjetasResumenHTML(), gastoMesHTML(resumenMes(hoyMk())), rachaHTML(), consejosHTML(1)]),
  ].join('');
}
// Explica por qué falta menos que el monto del estado de cuenta: ya se restaron pagos registrados
function yaPagadoHTML(e) {
  if (!(e.pagado > 0) || !(e.aPagar > 0) || e.aPagar !== round2(e.total - e.pagado)) return '';
  return `<div class="row-sub ya-pagado">Ya pagaste <span>${money(e.pagado, e.moneda)}</span> <span>de ${money(e.total, e.moneda)}${e.estimado ? ' aprox.' : ''}</span></div>`;
}
const tuParteHTML = (e) => (e.empresa > 0 ? `<div class="row-sub ya-pagado">Tu empresa paga <span>${money(e.empresa, e.moneda)}</span></div>` : '');
function pagosResumenHTML(p) {
  const c = calcPagos(p);
  const fm = fijosMes();
  const items = [
    ...c.items.filter((e) => e.aPagar !== 0).map((e) => ({ fecha: e.proximoPago, nombre: e.c.nombre, sub: '', monto: e.aPagar == null ? '<span class="muted">Sin monto</span>' : money(e.aPagar, e.moneda), action: 'edit-cuenta', id: e.c.id, c: e.c, extra: tuParteHTML(e) + yaPagadoHTML(e) })),
    ...fm.lst.filter((x) => !x.pago && !x.empresa).map((x) => ({ fecha: x.fecha, nombre: x.f.descripcion || 'Gasto fijo', sub: 'Gasto fijo · ', monto: money(x.f.monto, x.f.moneda), action: 'registrar-fijo', id: x.f.id, c: getCuenta(x.f.cuentaId) })),
  ].sort((a, b) => a.fecha - b.fecha);
  if (!items.length && !c.items.length && !fm.lst.length && !c.vencidos.length) return '';
  const t = hoyDate();
  const filas = items.slice(0, 3).map((x) => {
    const d = diasEntre(t, x.fecha);
    return `<button class="pago" data-action="${x.action}" data-id="${x.id}">
      <div class="fecha-pill"${x.c ? ` style="--tono:${pastel(x.c)}"` : ''}><b>${x.fecha.getDate()}</b><span>${MESES_C[x.fecha.getMonth()]}</span></div>
      <div class="row-main"><div class="row-title">${esc(x.nombre)}</div><div class="row-sub">${x.sub}${d < 0 ? `<span class="txt-bad">venció hace ${plural(-d, 'día', 'días')}</span>` : `<span${d <= 5 ? ' class="pronto"' : ''}>${x.sub ? enDias(x.fecha) : cap(enDias(x.fecha))}</span>`}</div>${x.extra || ''}</div>
      <div class="row-end">${x.monto}</div></button>`;
  }).join('');
  const veredicto = !c.items.length && !c.vencidos.length || c.falta == null ? ''
    : c.falta > 0 ? `<div class="pagos-ver txt-bad">Para tus tarjetas te ${c.incompleto ? 'faltan al menos' : 'faltan'} <b>${money(c.falta)}</b></div>`
      : c.incompleto ? '' : `<div class="pagos-ver">Te alcanza para tus tarjetas. Te quedarían <b>${money(-c.falta)}</b></div>`;
  return sec('Próximos pagos', `${filas || '<div class="card-note" style="margin-top:0">No tienes pagos pendientes. 👌</div>'}${veredicto}`,
    `<button class="link-btn" data-action="ver-pagos">Ver todos</button>`);
}
function tarjetasResumenHTML() {
  if (!tarjetas().some((c) => miembrosLinea(c).some((m) => m.saldo != null || m.limite != null))) return '';
  const uso = usoTarjetas();
  const mejor = mejorTarjetaHoy();
  const linea = mejor.length > 1 ? `Hoy te conviene <b>${esc(nomCorto(mejor[0].c))}</b>: ${plural(mejor[0].dias, 'día', 'días')} para pagar` : 'Deudas, cupos y fechas de pago';
  return `<button class="card resumen" data-action="ver-tarjetas"><div class="card-head"><h3 class="card-title">Tus tarjetas</h3><span class="chev">${ICON.chevron}</span></div>
    <div class="resumen-txt${mejor.length > 1 ? ' con-mini' : ''}">${mejor.length > 1 ? mini(mejor[0].c) : ''}<span>${linea}</span></div>
    ${uso == null ? '' : `<div class="usage partes">${usoTarjetas.partes.map((x) => `<i style="--tono:${pastel(x.c)};width:${(x.parte * 100).toFixed(1)}%"></i>`).join('')}</div><div class="usage-lbl${uso >= 0.7 ? ' txt-bad' : uso >= 0.3 ? ' pronto' : ''}">Usas ${pct(uso)} de tu límite total</div>`}</button>`;
}
function gastoMesHTML(r) {
  const titulo = `Gasto de ${MESES[Number(hoyMk().slice(5, 7)) - 1]}`;
  const top = [...r.porCat.values()].sort((a, b) => b.total - a.total)[0];
  const pres = Number(S.ajustes.presupuesto);
  const txt = !r.n && !r.usdSinConv ? 'Aún no registras gastos este mes.' : top ? `En lo que más: <b>${esc(top.nombre)}</b> ${money(top.total)}` : '';
  return `<button class="card resumen" data-action="ver-mes"><div class="card-head"><h3 class="card-title">${titulo}</h3><span class="chev">${ICON.chevron}</span></div>
    <div class="goal-nums"><span class="big" data-num="${r.total}">${money(r.total)}</span><span class="of">${pres > 0 ? `de ${money(pres)}` : plural(r.n, 'gasto', 'gastos')}${r.usdSinConv ? `<br>+ ${money(r.usdSinConv, 'USD')} sin convertir` : ''}</span></div>
    ${pres > 0 ? `<div class="progress ${r.total > pres ? 'isd-mal' : r.total >= pres * 0.8 ? 'isd-ojo' : ''}"><i style="width:${Math.min(100, (r.total / pres) * 100).toFixed(1)}%"></i></div>` : ''}
    <div class="resumen-txt">${txt}</div></button>`;
}
function rachaHTML() {
  const q = quilates();
  const r = q.r;
  return `<section class="card habitos"><div class="hab-top">
      <div class="hab-racha"><span class="fuego ${r.hoy ? 'on' : ''}">🔥</span><div><b>${plural(r.n, 'día', 'días')}</b><small>${r.hoy ? '¡Hoy ya registraste! 🙌' : 'Registra algo hoy'}</small></div></div>
      <button class="link-btn" data-action="resumen">Ver tu semana</button></div>${r.hoy ? '' : '<button class="btn btn-block" data-action="sin-gasto">Hoy no gasté</button>'}</section>`;
}
function sheetPagos() {
  openSheet(`<div class="form">${head('Tus pagos')}${vencidosHTML()}${pagosHTML(patrimonio())}${avisosHTML()}${fijosHTML() || fijosVacioHTML()}</div>`);
}
/* ----- Avisos de pago en el Calendario del iPhone ----- */
const DIAS_AVISO = 2;
const conDiaPago = () => tarjetas().filter((c) => c.diaPago >= 1 && c.diaPago <= 31);
function avisosHTML() {
  const con = conDiaPago(), sin = tarjetas().filter((c) => !con.includes(c) && saldoActual(c) > 0);
  if (!con.length) return '';
  return `<div class="banner"><div class="b-ico">🔔</div><div><b>Avisos en tu Calendario</b>Cada mes, ${DIAS_AVISO} días antes de pagar ${con.length === 1 ? esc(nomCorto(con[0])) : `tus ${con.length} tarjetas`}. Solo se guarda el nombre de la tarjeta, sin montos.${sin.length ? ` Falta el día de pago de ${esc(sin.map(nomCorto).join(', '))}.` : ''}<div class="b-actions"><button class="btn btn-white" data-action="avisos-calendario">Avisarme ${DIAS_AVISO} días antes</button></div></div></div>`;
}
function proximoDiaPago(dia) {
  const t = hoyDate();
  const f = fechaDia(t.getFullYear(), t.getMonth(), dia);
  return f >= t ? f : fechaDia(t.getFullYear(), t.getMonth() + 1, dia);
}
// Archivo de calendario: un evento de todo el día por tarjeta, que se repite cada mes y avisa a las 9:00
function icsPagos(lista) {
  const txt = (v) => String(v).replace(/[\\;,]/g, (x) => `\\${x}`).replace(/\s+/g, ' ').trim();
  const f8 = (d) => iso(d).replace(/-/g, '');
  const doblar = (l) => { // el formato pide líneas cortas (75 bytes)
    const out = []; let act = '', n = 0;
    for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out.push(act); act = ' '; n = 1; } act += ch; n += b; }
    return [...out, act].join('\r\n');
  };
  const sello = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zafiro//Avisos de pago//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const c of lista) {
    const d = proximoDiaPago(c.diaPago);
    // El día va en el UID: repetir no duplica, y si cambia tu día de pago el iPhone lo acepta como evento nuevo
    // Día 29, 30 o 31: en los meses cortos vale el último día, igual que en Zafiro
    const dias = c.diaPago > 28 ? `${[28, 29, 30, 31].filter((x) => x <= c.diaPago).join(',')};BYSETPOS=-1` : c.diaPago;
    L.push('BEGIN:VEVENT', `UID:zafiro-pago-${txt(c.id)}-${c.diaPago}@zafiro`, `DTSTAMP:${sello}`,
      `DTSTART;VALUE=DATE:${f8(d)}`, `DTEND;VALUE=DATE:${f8(addDays(d, 1))}`, `RRULE:FREQ=MONTHLY;BYMONTHDAY=${dias}`,
      `SUMMARY:Pagar ${txt(c.nombre)}`, 'DESCRIPTION:Revisa el monto en Zafiro.', 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:Pagar ${txt(c.nombre)}`, `TRIGGER:-P${DIAS_AVISO - 1}DT15H`, 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return `${L.map(doblar).join('\r\n')}\r\n`;
}
function avisosCalendario() {
  const lista = conDiaPago();
  if (!lista.length) { toast('Agrega el día de pago de tus tarjetas'); return; }
  const file = new File([icsPagos(lista)], 'avisos-zafiro.ics', { type: 'text/calendar' });
  const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!esIOS) { descargar([file]); toast('Abre el archivo para agregarlo a tu calendario'); return; }
  const url = URL.createObjectURL(file); // en iPhone, abrirlo sin descargar muestra los eventos para agregarlos
  const a = document.createElement('a');
  a.href = url; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function sheetTarjetas() {
  openSheet(`<div class="form">${head('Tus tarjetas')}${mejorTarjetaHTML()}${tarjetasHTML()}${cuotasHTML()}</div>`);
}
const fijosVacioHTML = () => `<div class="banner"><div class="b-ico">📌</div><div><b>¿Pagas cosas fijas cada mes?</b>Alquiler, internet, celular, streaming… Agrégalas una vez y cada mes te recuerdo cuáles faltan.<div class="b-actions"><button class="btn btn-white" data-action="nuevo-fijo">+ Agregar gasto fijo</button></div></div></div>`;
function fijosHTML() {
  if (!S.fijos.some((f) => f.activo)) return '';
  const mk = hoyMk();
  const fm = fijosMes(mk);
  const filas = fm.lst.map((x) => {
    const f = x.f;
    const cu = nombreCuenta(f.cuentaId);
    let estado;
    if (x.pago) estado = `<span class="badge badge-ok">${x.empresa ? 'Registrado' : 'Pagado'} ${fCorta(x.pago.fecha)}</span>`;
    else if (x.vencido) estado = `<span class="badge badge-bad">Vencido hace ${plural(-x.dias, 'día', 'días')}</span>`;
    else if (x.dias <= 3) estado = `<span class="badge badge-warn">Vence ${enDias(x.fecha)}</span>`;
    else estado = `<span class="badge badge-gray">Día ${f.dia}</span>`;
    return `<div class="row">
      <div class="row-main"><div class="row-title">${esc(f.descripcion || 'Gasto fijo')}</div><div class="row-sub">${esc(cu || 'Cuenta por confirmar')}</div><div class="tags">${estado}${x.empresa ? '<span class="badge">Empresa</span>' : ''}</div></div>
      <div class="row-end">${money(x.pago ? x.pago.monto : f.monto, x.pago ? x.pago.moneda : f.moneda)}${x.pago ? '' : `<button class="btn btn-mini" data-action="registrar-fijo" data-id="${f.id}">Registrar</button>`}</div></div>`;
  }).join('');
  const prog = fm.total ? Math.min(1, fm.pagado / fm.total) : 0;
  return sec(`📌 Gastos fijos de ${MESES[Number(mk.slice(5, 7)) - 1]}`, `
    <div class="goal-nums"><span class="big">${money(fm.pendiente)}</span><span class="of">por pagar<br>de ${money(fm.total)} al mes</span></div>
    <div class="progress"><i style="width:${(prog * 100).toFixed(1)}%"></i></div>
    <div class="list">${filas}</div>
    <div class="card-note">Toca «Registrar» cuando lo pagues: revisas el monto y guardas. <button class="link-btn" data-action="tab" data-tab="ajustes" data-scroll="sec-fijos">Administrar</button></div>`);
}
function habitosHTML() {
  const q = quilates();
  const r = q.r;
  const t = hoyDate();
  const act = diasActivos();
  const lunes = lunesDe(t);
  const dias = [];
  for (let k = 0; k < 7; k++) {
    const d = addDays(lunes, k);
    const cls = act.has(iso(d)) ? 'on' : iso(d) === iso(t) ? 'hoy' : d > t ? 'futuro' : '';
    dias.push(`<span class="h-dia ${cls}">${'LMMJVSD'[k]}</span>`);
  }
  const msg = r.hoy ? '¡Hoy ya registraste! 🙌' : r.n ? 'Registra algo hoy para no perder tu racha' : 'Registra hoy y empieza tu racha';
  return `<section class="card habitos">
    <div class="hab-top">
      <div class="hab-racha"><span class="fuego ${r.hoy ? 'on' : ''}">🔥</span><div><b>${plural(r.n, 'día', 'días')}</b><small>${msg}</small></div></div>
      <div class="hab-nivel"><span class="gema-dot gema-${q.nivel.clase}"></span><small>${q.nivel.nombre}</small></div>
    </div>
    <div class="h-dias">${dias.join('')}</div>
    <div class="hab-q"><span>💎 <b>${q.total}</b> quilates</span><span class="muted">${q.sig ? `faltan ${q.sig.min - q.total} para ${q.sig.nombre}` : 'Nivel máximo'}</span></div>
    <div class="progress" style="margin:6px 0 4px"><i style="width:${(q.prog * 100).toFixed(1)}%"></i></div>
    <div class="hab-acc">${r.hoy ? '' : '<button class="btn btn-mini" data-action="sin-gasto">Hoy no gasté</button>'}<button class="link-btn" data-action="resumen">📖 Ver tu semana</button><span class="muted hab-best">Mejor racha: ${r.best}</span></div>
  </section>`;
}
function saludHTML() {
  const s = saludFinanciera();
  if (!s.suficiente) {
    if (!hayDatosReales()) return '';
    return `<button class="card salud-card" data-action="salud"><div class="salud-top">${anilloSalud(null, 'warn', 72)}<div><b>Salud financiera</b><p class="muted" style="margin:2px 0 0">Carga tus saldos, límites e ingresos para calcular tu puntaje.</p></div></div></button>`;
  }
  return `<button class="card salud-card" data-action="salud"><div class="salud-top">${anilloSalud(s.score, s.banda.cls, 76)}
    <div class="salud-txt"><span class="eyebrow">Salud financiera</span><b class="salud-banda salud-${s.banda.cls}">${s.banda.txt}</b><small>${esc(s.mejora ? s.mejora.txt : '')}</small></div><span class="chev">${ICON.chevron}</span></div></button>`;
}
function presupuestosHTML() {
  const lst = presupuestosMes();
  if (!lst.length) return '';
  const totP = lst.reduce((a, x) => a + x.c.presupuesto, 0), totG = lst.reduce((a, x) => a + x.g, 0);
  const filas = lst.map((x) => {
    const cls = x.uso > 1 ? 'prescindible' : x.uso >= 0.8 ? 'moderado' : 'azul';
    const sub = x.resta < 0 ? `<span class="txt-bad">Te pasaste por ${money(-x.resta)}</span>` : x.porDia != null ? `Te quedan ${money(x.resta)} · ${money(x.porDia)} por día` : `Te quedan ${money(x.resta)}`;
    return `<button class="cat-row presu" data-action="edit-cat" data-id="${x.c.id}"><div class="cat-top"><span class="dot dot-${x.c.nivel}"></span><span class="name">${esc(x.c.nombre)}</span><span class="val">${money0(x.g)} <small class="muted">/ ${money0(x.c.presupuesto)}</small></span></div>
      <div class="bar"><i class="${cls}" style="width:${Math.min(100, Math.max(2, x.uso * 100)).toFixed(1)}%"></i></div><div class="presu-sub">${sub}</div></button>`;
  }).join('');
  return sec('🎯 Presupuestos del mes', `${filas}<div class="card-note">Total: ${money(totG)} de ${money(totP)} presupuestados.</div>`, `<span class="badge ${totG > totP ? 'badge-bad' : 'badge-gray'}">${pct(totP ? totG / totP : 0)}</span>`);
}
function mejorTarjetaHoy() {
  const t = hoyDate();
  const out = [];
  for (const c of tarjetas()) {
    if (!c.diaCorte || !c.diaPago) continue;
    let corte = fechaDia(t.getFullYear(), t.getMonth(), c.diaCorte);
    if (corte < t) corte = fechaDia(t.getFullYear(), t.getMonth() + 1, c.diaCorte);
    const pago = fechaDia(corte.getFullYear(), corte.getMonth() + (c.diaPago > c.diaCorte ? 0 : 1), c.diaPago);
    const e = estadoTarjeta(c);
    if (e.cupo != null && e.cupo <= 0) continue;
    out.push({ c, corte, pago, dias: diasEntre(t, pago), cupo: e.cupo });
  }
  // Si ya pasaste el monto anual sin ISD, las de Ecuador cuestan 5% más: van al final
  const conISD = isdAnio(t.getFullYear()).exceso > 0;
  out.forEach((x) => { x.isd = conISD && esEcuador(x.c); });
  return out.sort((a, b) => a.isd - b.isd || b.dias - a.dias);
}
function mejorTarjetaHTML() {
  const lst = mejorTarjetaHoy();
  if (lst.length < 2) return '';
  const isd = isdAnio(anioHoy());
  const avisoISD = (x) => (x.isd ? ` · <span class="txt-bad">+${pct(ISD.tasa)} de ISD</span>` : esEcuador(x.c) && isd.uso >= 0.8 ? ` · te quedan ${money0(isd.resta, 'USD')} sin ISD` : '');
  const filas = lst.slice(0, 3).map((x, i) => `<div class="row"><div class="ico">${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</div>
    <div class="row-main"><div class="row-title">${esc(x.c.nombre)}</div><div class="row-sub">Pagas el ${fCorta(x.pago)}${x.cupo != null ? ` · cupo ${money0(x.cupo, x.c.moneda)}` : ''}${avisoISD(x)}</div></div>
    <div class="row-end">${x.dias}<small>días</small></div></div>`).join('');
  return sec('💡 ¿Con qué tarjeta compras hoy?', `${filas}<div class="card-note">Te da más días para pagar sin intereses (si pagas el total del estado de cuenta). Comprar justo después del corte es lo que más tiempo te da.${lst.some((x) => x.isd) ? ' Tus tarjetas de Ecuador van al final porque ya pasaste el monto anual sin ISD.' : ''}</div>`);
}
function cuotasHTML() {
  const lst = cuotasActivas();
  if (!lst.length) return '';
  let mesPEN = 0;
  lst.forEach((x) => { mesPEN += toPEN({ monto: x.cuota, moneda: x.m.moneda, tc: x.m.tc }) || 0; });
  const fin = lst.reduce((a, x) => (x.fin > a ? x.fin : a), lst[0].fin);
  const filas = lst.map((x) => `<button class="row" data-action="edit-mov" data-id="${x.m.id}"><div class="row-main"><div class="row-title">${esc(x.m.descripcion || 'Compra en cuotas')}</div>
    <div class="row-sub">${esc(nombreCuenta(x.m.cuentaId) || '')} · cuota ${Math.min(x.n, x.pagadas + 1)} de ${x.n} · termina ${MESES_C[x.fin.getMonth()]} ${x.fin.getFullYear()}${x.cuota * x.n - x.m.monto > 0.5 ? ` · intereses ${money(x.cuota * x.n - x.m.monto, x.m.moneda)}` : ''}</div>
    <div class="bar" style="margin-left:0"><i class="azul" style="width:${((x.pagadas / x.n) * 100).toFixed(1)}%"></i></div></div>
    <div class="row-end">${money(x.cuota, x.m.moneda)}<small>al mes</small></div></button>`).join('');
  return sec('💳 Compras en cuotas', `${filas}<div class="card-note">Pagas <b>${money(mesPEN)}</b> al mes en cuotas · libre de cuotas en ${MESES[fin.getMonth()]} ${fin.getFullYear()}.</div>`, `<span class="badge badge-gray">${lst.length}</span>`);
}
function hayDatosReales() { return S.movimientos.some((m) => !m.demo) || (!S.ejemplo && S.cuentas.some((c) => c.saldo != null)); }
function diasSinExportar() { const u = S.ajustes.ultimaExportacion; return u ? Math.floor((Date.now() - u) / 864e5) : null; }
function bannersHTML() {
  let h = '';
  if (S.ejemplo) {
    h += `<div class="banner banner-demo"><div class="b-ico">${ICON.info}</div><div><b>Estás viendo datos de ejemplo ficticios</b>Sirven solo para probar. No cargues tus datos reales hasta borrarlos.<div class="b-actions"><button class="btn btn-white" data-action="borrar-ejemplo">Borrar ejemplo</button></div></div></div>`;
  }
  const aviso = (cls, txt, boton, action) => `<button class="aviso ${cls}" data-action="${action}">${ICON.alert}<span>${txt}</span><b>${boton}</b></button>`;
  const venc = tarjetas().filter((c) => estadoTarjeta(c).vencido);
  if (venc.length) h += aviso('aviso-bad', venc.length === 1 ? `${esc(nomCorto(venc[0]))}: no veo tu pago` : `No veo el pago de ${venc.length} tarjetas`, 'Revisar', 'ver-pagos');
  h += sinVincularHTML();
  const d = diasSinExportar();
  if (hayDatosReales() && (d == null || d > 7)) h += aviso('', d == null ? 'Aún no guardas un respaldo' : `${d} días sin guardar respaldo`, 'Guardar', 'exportar');
  return h;
}
function vencidosHTML() {
  const lst = tarjetas().map((c) => estadoTarjeta(c)).filter((e) => e.vencido);
  if (!lst.length) return '';
  return `<div class="banner banner-bad"><div class="b-ico">${ICON.alert}</div><div style="flex:1;min-width:0"><b>No veo registrado el pago de ${plural(lst.length, 'tarjeta', 'tarjetas')}</b>Revisa en tu banco si ya pagaste.
    ${lst.map((e) => `<div class="venc"><div><strong>${esc(e.c.nombre)}</strong> · ${e.vencido.estimado ? (e.vencido.minimo === e.vencido.monto ? 'al menos ' : 'aprox. ') : ''}${money(e.vencido.monto, e.moneda)}<small>Venció el ${fCorta(e.vencido.fecha)}${e.vencido.minimo < e.vencido.monto ? ` · mínimo ${money(e.vencido.minimo, e.moneda)}` : ''}</small></div>
      <div class="b-actions"><button class="btn btn-white" data-action="registrar-pago" data-id="${e.c.id}">Registrar pago</button><button class="btn" data-action="ya-pague" data-id="${e.c.id}">Ya está en mi saldo</button></div></div>`).join('')}</div></div>`;
}
// Yape o Plin sin cuenta: el gasto se anota, pero no descuenta saldo. Se elige aquí con un toque.
function sinVincularHTML() {
  if (S.ejemplo || !hayDatosReales()) return '';
  const opciones = S.cuentas.filter((c) => c.activa && c.tipo === 'debito' && c.moneda === 'PEN' && !esAhorro(c));
  return S.cuentas.filter((c) => c.activa && c.tipo === 'billetera' && !resolveCuenta(c.id)).map((b) => {
    const banco = norm(b.asociadaTexto);
    const lst = [...opciones].sort((x, y) => (banco && norm(y.nombre).includes(banco) ? 1 : 0) - (banco && norm(x.nombre).includes(banco) ? 1 : 0)).slice(0, 4);
    return `<div class="banner banner-warn"><div class="b-ico">${ICON.phone}</div><div><b>¿De qué cuenta sale tu ${esc(b.nombre)}?</b>Mientras no la elijas, lo que pagas con ${esc(b.nombre)} no descuenta saldo.
      <div class="b-actions">${lst.map((c) => `<button class="btn btn-white" data-action="vincular" data-id="${b.id}" data-cuenta="${c.id}">${esc(c.nombre)}</button>`).join('')}<button class="btn" data-action="edit-cuenta" data-id="${b.id}">Otra o no lo uso</button></div></div></div>`;
  }).join('');
}
function heroHTML(p) {
  const ok = p.conSaldo > 0;
  const tc = S.ajustes.tc;
  let notas = '';
  if (p.usdSinConv) notas += `<div class="hero-note">⚠︎ ${p.liqUSD ? `Tienes ${money(p.liqUSD, 'USD')} que no se suman` : 'Tu deuda en dólares no se resta'} hasta que ingreses tu tipo de cambio. <button class="link-btn" data-action="sheet-param">Ingresar</button></div>`;
  const nota = [tc && (p.liqUSD || p.debUSD) ? `Dólar a S/ ${fmt.format(tc)}` : '', ok && p.sinSaldo ? plural(p.sinSaldo, 'cuenta sin saldo', 'cuentas sin saldo') : ''].filter(Boolean).join(' · ');
  if (nota) notas += `<div class="hero-note">${nota}</div>`;
  return `<section class="hero">
    <div class="hero-top"><span class="eyebrow">Puedes usar</span><button class="link-btn" data-action="tab" data-tab="ajustes" data-scroll="sec-cuentas">Mis saldos</button></div>
    <div class="hero-amount ${ok && p.disponible < 0 ? 'neg' : ''}">${ok ? `<span data-num="${p.disponible}">${money(p.disponible)}</span>` : 'S/ —'}</div>
    <div class="hero-sub">${ok ? `En tus cuentas y efectivo${p.ahorro > 0 ? ', sin tocar tu ahorro' : ''}` : 'Carga tus saldos para calcularlo'}</div>
    <div class="hero-split">
      <div class="h-ahorro"><span>Ahorro aparte</span><strong data-num="${p.ahorro}">${money(p.ahorro)}</strong></div>
      <div class="h-deuda"><span>Deudas</span><strong data-num="${p.debPEN}">${money(p.debPEN)}</strong>${p.debUSD ? `<em>+ ${money(p.debUSD, 'USD')}</em>` : ''}</div>
    </div>${ok ? `<div class="hero-neto"><span>Todo tu dinero menos deudas</span><b>${money(p.neto)}</b></div>` : ''}${notas}
  </section>`;
}
function onboardingHTML(p) {
  if (p.conSaldo || S.ejemplo || S.movimientos.length) return '';
  const paso = (n, t, s) => `<div class="row"><div class="ico">${n}</div><div class="row-main"><div class="row-title">${t}</div><div class="row-sub">${s}</div></div></div>`;
  return sec(`${ICON.spark} Primeros pasos`, `<div class="list">
    ${paso(1, 'Carga tus saldos', 'BCP y efectivo: cuánto tienes hoy')}
    ${paso(2, 'Completa tus tarjetas', 'Deuda, límite, día de corte y de pago')}
    ${paso(3, 'Tipo de cambio y ahorro mensual', 'Para sumar dólares y proyectar')}
    ${paso(4, 'Registra tu primer gasto', 'Toca + Gasto y díctalo')}
  </div>
  <div class="btn-row" style="margin-top:12px"><button class="btn btn-primary" data-action="tab" data-tab="ajustes" data-scroll="sec-cuentas">Empezar</button><button class="btn" data-action="cargar-ejemplo">Ver ejemplo</button></div>`);
}
// Pagos de tarjetas del periodo: lo usan el resumen de Inicio y la lista completa
function calcPagos(p) {
  const est = tarjetas().map((c) => estadoTarjeta(c));
  const items = est.filter((e) => e.proximoPago && ((e.aPagar || 0) > 0 || (e.deuda || 0) > 0)).sort((a, b) => a.proximoPago - b.proximoPago);
  const vencidos = est.filter((e) => e.vencido);
  const tc = S.ajustes.tc;
  let tPEN = 0, tUSD = 0, sinMonto = 0;
  vencidos.forEach((e) => { if (e.moneda === 'USD') tUSD += e.vencido.monto; else tPEN += e.vencido.monto; });
  items.forEach((e) => { if (e.aPagar == null) sinMonto++; else if (e.moneda === 'USD') tUSD += e.aPagar; else tPEN += e.aPagar; });
  const totalPEN = tPEN + (tc ? tUSD * tc : 0);
  return { items, vencidos, tPEN, tUSD, sinMonto, totalPEN, falta: p.conSaldo ? round2(totalPEN - p.disponible) : null, incompleto: sinMonto > 0 || (tUSD > 0 && !tc) };
}
function pagosHTML(p) {
  const { items, vencidos, tPEN, tUSD, sinMonto, totalPEN, falta, incompleto } = calcPagos(p);
  if (!items.length) return '';
  const tc = S.ajustes.tc;
  const rows = items.map((e) => {
    const d = diasEntre(hoyDate(), e.proximoPago);
    const monto = e.aPagar == null ? '<span class="muted">Sin monto</span>' : e.aPagar === 0 ? `<span class="badge badge-ok">${e.empresa > 0 && !e.total ? 'Paga tu empresa' : 'Pagado'}</span>` : money(e.aPagar, e.moneda);
    return `<button class="pago" data-action="edit-cuenta" data-id="${e.c.id}">
      <div class="fecha-pill" style="--tono:${pastel(e.c)}"><b>${e.proximoPago.getDate()}</b><span>${MESES_C[e.proximoPago.getMonth()]}</span></div>
      <div class="row-main"><div class="row-title">${esc(e.c.nombre)}</div><div class="row-sub"><span${d <= 5 ? ' class="pronto"' : ''}>${cap(enDias(e.proximoPago))}</span>${e.minimo ? ` · mínimo ${money(e.minimo, e.moneda)}` : ''}${e.estimado ? ' · estimado' : ''}</div>${tuParteHTML(e)}${yaPagadoHTML(e)}</div>
      <div class="row-end">${monto}</div></button>`;
  }).join('');
  const veredicto = falta == null ? '' : falta > 0
    ? `<div class="t-line"><span>${incompleto ? 'Te faltan al menos' : 'Te faltan en tus cuentas'}</span><b>${money(falta)}</b></div>`
    : incompleto ? `<div class="t-line"><span>Aún no sé si te alcanza: ${sinMonto ? `falta el monto de ${plural(sinMonto, 'tarjeta', 'tarjetas')}` : 'falta tu tipo de cambio'}</span></div>`
      : `<div class="t-line"><span>Tu dinero disponible alcanza</span><b>sobran ${money(-falta)}</b></div>`;
  return sec('Próximos pagos de tarjetas', `${rows}
    <div class="total-box">
      <div class="t-line t-big"><span>Total a pagar en el periodo</span><b>${money(tc ? totalPEN : tPEN)}</b></div>
      ${tUSD && !tc ? `<div class="t-line"><span>Más en dólares</span><b>${money(tUSD, 'USD')}</b></div>` : ''}
      ${tUSD && tc ? `<div class="t-line"><span>Incluye en dólares</span><b>${money(tUSD, 'USD')}</b></div>` : ''}
      ${vencidos.length ? `<div class="t-line"><span class="txt-bad">Incluye ${plural(vencidos.length, 'pago vencido', 'pagos vencidos')}</span></div>` : ''}
      ${veredicto}
      ${falta != null && p.ahorro > 0 ? `<div class="t-line"><span>Sin tocar tu ahorro</span><b>${money(p.ahorro)}</b></div>` : ''}
    </div>
    <div class="card-note">Aproximado con lo que registras y tus estados de cuenta. ${sinMonto ? `${plural(sinMonto, 'tarjeta', 'tarjetas')} sin monto: toca para ingresar el estado de cuenta.` : 'Toca una tarjeta para ingresar el monto exacto del estado de cuenta.'}</div>`,
    '<span class="badge">Estimación</span>');
}
function tarjetaHTML(e) {
  const c = e.c;
  const nivel = e.uso >= 0.7 ? 'critico' : e.uso >= 0.3 ? 'alto' : '';
  const foot = [];
  if (e.proximoPago) foot.push(`<span>Próximo pago: <b>${fCorta(e.proximoPago)}</b> (${enDias(e.proximoPago)})</span>`);
  if (e.aPagar != null) foot.push(`<span>A pagar ${e.estimado ? 'aprox.' : ''}: <b>${money(e.aPagar, c.moneda)}</b>${e.minimo ? ` · mínimo <b>${money(e.minimo, c.moneda)}</b>` : ''}</span>`);
  if (e.empresa > 0) foot.push(`<span>Tu empresa paga: <b>${money(e.empresa, c.moneda)}</b></span>`);
  if (e.aPagar == null && e.minimo) foot.push(`<span>Pago mínimo: <b>${money(e.minimo, c.moneda)}</b></span>`);
  if (e.cy && e.cicloActual && e.cicloActual.n) foot.push(`<span>Consumos desde el corte del ${fCorta(e.cy.corte)}: <b>${money(e.cicloActual.total, c.moneda)}</b></span>`);
  if (e.vencido) foot.unshift(`<span class="txt-bad">Venció el ${fCorta(e.vencido.fecha)}: ${money(e.vencido.monto, c.moneda)} sin pago registrado</span>`);
  if (!e.cy) foot.push('<span class="muted">Agrega día de corte y de pago para ver tus fechas</span>');
  return `<button class="tcard wallet" style="${estiloTarjeta(c)}" data-action="edit-cuenta" data-id="${c.id}">
    <div class="tcard-head"><span class="tcard-id"><span class="chip-oro"></span><span class="tcard-name">${esc(c.nombre)}</span></span><span class="badge badge-gray">${c.moneda}${c.compraPEN ? ' · compras en S/' : ''}</span></div>
    ${c.ultimos4 ? `<div class="wallet-num">•••• •••• •••• ${esc(c.ultimos4)}</div>` : ''}
    ${e.compartida ? `<div class="usage-lbl">Comparte límite con ${e.miembros.filter((m) => m.id !== c.id).map((x) => esc(x.nombre)).join(', ')} · deuda propia</div>` : ''}
    <div class="tcard-grid">
      <div><span>Deuda total</span><strong>${money(e.deuda, c.moneda)}</strong></div>
      <div><span>Cupo disponible</span><strong>${e.cupo == null ? '—' : money(e.cupo, c.moneda)}</strong></div>
    </div>
    ${e.uso != null ? `<div class="usage"><i class="${nivel}" style="width:${Math.min(100, e.uso * 100).toFixed(1)}%"></i></div><div class="usage-lbl">${e.compartida ? `Entre ambas usan ${pct(e.uso)} del límite compartido de ${money0(e.limite, c.moneda)} (deuda conjunta ${money(e.deudaLinea, c.moneda)})` : `Usas ${pct(e.uso)} de ${money0(e.limite, c.moneda)}`}</div>` : ''}
    <div class="tcard-foot">${foot.join('')}</div>
  </button>`;
}
// Línea compartida (ej. Diners): un solo bloque con el cupo común y la deuda de cada tarjeta
function lineaHTML(p) {
  const miembros = miembrosLinea(p).filter((m) => m.activa);
  const e0 = estadoTarjeta(p);
  const cur = p.moneda;
  const nivel = e0.uso >= 0.7 ? 'critico' : e0.uso >= 0.3 ? 'alto' : '';
  const filas = miembros.map((m) => {
    const e = estadoTarjeta(m);
    const det = [];
    if (e.vencido) det.push(`<span class="txt-bad">Venció el ${fCorta(e.vencido.fecha)}: ${money(e.vencido.monto, cur)}</span>`);
    if (e.proximoPago) det.push(`Pago ${fCorta(e.proximoPago)} (${enDias(e.proximoPago)})`);
    if (e.aPagar != null) det.push(`a pagar ${e.estimado ? 'aprox. ' : ''}<b>${money(e.aPagar, cur)}</b>`);
    if (e.minimo) det.push(`mín. ${money(e.minimo, cur)}`);
    if (e.empresa > 0) det.push(`tu empresa paga ${money(e.empresa, cur)}`);
    if (!e.cy) det.push('falta día de corte y pago');
    return `<button class="linea-item" style="${estiloTarjeta(m)}" data-action="edit-cuenta" data-id="${m.id}">
      <div class="li-top"><span class="li-name">${esc(m.nombre)}${m.ultimos4 ? ` <small>•••• ${esc(m.ultimos4)}</small>` : ''}</span><span class="li-deuda">${e.deuda == null ? '<span class="muted">sin deuda cargada</span>' : money(e.deuda, cur)}</span></div>
      <div class="li-sub">${det.join(' · ')}</div></button>`;
  }).join('');
  return `<div class="tcard tcard-linea wallet" style="${estiloTarjeta(p)}">
    <div class="tcard-head"><span class="eyebrow">Línea compartida</span><span class="badge badge-gray">${cur}${p.compraPEN ? ' · compras en S/' : ''}</span></div>
    <div class="tcard-name" style="margin-top:4px">${miembros.map((m) => esc(m.nombre)).join(' + ')}</div>
    <div class="tcard-grid">
      <div><span>Cupo disponible (ambas)</span><strong>${e0.cupo == null ? '—' : money(e0.cupo, cur)}</strong></div>
      <div><span>Deuda de ambas</span><strong>${money(e0.deudaLinea, cur)}</strong></div>
    </div>
    ${e0.uso != null ? `<div class="usage"><i class="${nivel}" style="width:${Math.min(100, e0.uso * 100).toFixed(1)}%"></i></div><div class="usage-lbl">Usan ${pct(e0.uso)} del límite de ${money0(e0.limite, cur)}</div>` : `<div class="usage-lbl">Toca ${esc(p.nombre)} para poner el cupo disponible o el límite</div>`}
    <div class="linea-list">${filas}</div>
  </div>`;
}
// Colores genéricos inspirados en cada tarjeta (sin logos: son marcas registradas)
const COLORES_TARJETA = {
  'bbva-platinum': ['#5b6f8f', '#1b2434'], cmr: ['#2f6b3f', '#0d2215'], ripley: ['#64307a', '#1f0d29'],
  'diners-titanium': ['#70757f', '#1f2227'], 'diners-sphera': ['#24476f', '#0a1524'],
  pichincha: ['#7a6620', '#2a220a'], pacificard: ['#22668f', '#0a2333'],
};
// Tonos pastel para reconocer cada cuenta de un vistazo; se buscan por el nombre porque también hay cuentas creadas a mano
// Todos con la misma claridad e intensidad: solo cambia el tono, así ninguno grita más que otro
const PASTELES = [
  [/yape/, '#d1bee3'], [/plin/, '#9ed3cf'], [/sphera/, '#bec5ec'], [/diners/, '#c3c7d1'], [/falabella|cmr/, '#bacfab'],
  [/ripley/, '#e5b9cb'], [/pichincha/, '#d2c89f'], [/pacific/, '#a1d0e1'], [/bcp/, '#e4bfa6'], [/bbva/, '#adcbea'],
  [/interbank/, '#afd2b5'], [/scotia/, '#e9bab7'], [/banbif/, '#a5cee6'],
];
const PASTELES_OTROS = ['#e8bcad', '#a7d3be', '#c9c1e8', '#dac49f', '#9ed2d8', '#e8b9c0'];
function pastel(c) {
  if (c.tipo === 'efectivo') return '#d0c7ae';
  if (esAhorro(c)) return '#a7d3be';
  const n = norm(c.nombre);
  const p = PASTELES.find(([re]) => re.test(n));
  return p ? p[1] : PASTELES_OTROS[[...n].reduce((t, l) => t + l.charCodeAt(0), 0) % PASTELES_OTROS.length];
}
// Miniatura con forma de lo que es: tarjeta, celular, billete o libreta
function mini(c) {
  const forma = c.tipo === 'credito' ? 'tarjeta' : c.tipo === 'billetera' ? 'celular' : c.tipo === 'efectivo' ? 'billete' : 'cuenta';
  return `<div class="mini"><i class="mini-${forma}" style="--tono:${pastel(c)}">${(forma === 'tarjeta' || forma === 'cuenta') && c.ultimos4 ? `<b aria-label="termina en ${esc(c.ultimos4)}">${esc(c.ultimos4)}</b>` : ''}</i></div>`;
}
const estiloTarjeta = (c) => { const k = COLORES_TARJETA[c.id]; return k ? `--card-a:${k[0]};--card-b:${k[1]}` : ''; };
function tarjetasHTML() {
  const all = tarjetas();
  const tieneDatos = (c) => miembrosLinea(c).some((m) => m.saldo != null || m.limite != null);
  const con = all.filter(tieneDatos);
  const sin = all.filter((c) => !tieneDatos(c));
  const vistos = new Set();
  const bloques = con.map((c) => {
    const p = lineaPrincipal(c) || c;
    if (miembrosLinea(p).length > 1) { if (vistos.has(p.id)) return ''; vistos.add(p.id); return lineaHTML(p); }
    return tarjetaHTML(estadoTarjeta(c));
  }).join('');
  const body = `<div class="tcards">${bloques}</div>
    ${sin.length ? `<div class="card-note">Sin datos: ${sin.map((c) => `<button class="link-btn" data-action="edit-cuenta" data-id="${c.id}">${esc(c.nombre)}</button>`).join(' · ')}</div>` : ''}`;
  return sec('Tarjetas', body, `<span class="badge badge-gray">${all.length}</span>`);
}
function catRowsHTML(r, limit = 99) {
  const cats = [...r.porCat.values()].sort((a, b) => b.total - a.total).slice(0, limit);
  const max = cats[0]?.total || 1;
  return cats.map((c) => `<div class="cat-row">
    <div class="cat-top"><span class="dot dot-${c.nivel}" title="${NIVELES[c.nivel].nombre}"></span><span class="name">${esc(c.nombre)}</span><span class="val">${money(c.total)}</span><span class="pc">${pct(c.total / r.total)}</span></div>
    <div class="bar"><i class="${c.nivel}" style="width:${Math.max(2, (c.total / max) * 100).toFixed(1)}%"></i></div></div>`).join('');
}
const leyendaNiveles = () => `<div class="legend">${['necesario', 'moderado', 'prescindible', 'sin'].map((k) => `<span><i class="dot dot-${k}"></i>${NIVELES[k].nombre}</span>`).join('')}</div>`;
function planCardHTML(pl) {
  const ip = infoPlan(pl);
  const facts = [];
  if (ip.falta > 0) facts.push(`<span>Te faltan <b>${money(ip.falta)}</b></span>`);
  else if (ip.meta) facts.push('<span><b>¡Meta alcanzada!</b> 🎉</span>');
  if (pl.modo === 'neto') facts.push('<span>Usa tu saldo de ahorro neto (líquido − deudas)</span>');
  if (pl.modo === 'cuenta') facts.push(`<span>Usa el saldo de <b>${esc(nombreCuenta(pl.cuentaId) || 'una cuenta que ya no existe')}</b></span>`);
  if (pl.modo === 'cuenta') {
    const ce = getCuenta(pl.cuentaId);
    const emp = ce ? S.movimientos.filter((m) => m.destinoId === ce.id).reduce((t, m) => t + (aporteEn(m, ce.moneda) || 0), 0) : 0;
    if (emp > 0) facts.push(`<span>Tu empresa ha puesto <b>${money(emp, ce.moneda)}</b></span>`);
  }
  if (ip.llegada) {
    const fl = (d) => `${d.getDate()} ${MESES_C[d.getMonth()]} ${d.getFullYear()}`;
    facts.push(`<span>A tu ritmo (${money(ip.aporte)}/mes, el día ${diaAhorro()}) llegas el <b>${fl(ip.llegada)}</b>, con tu aporte n.º ${ip.nAportes}: tendrías <b>${money(ip.totalLlegada)}</b>${ip.totalLlegada > ip.meta ? ` (${money(ip.totalLlegada - ip.meta)} más que la meta)` : ''} · estimado</span>`);
    if (ip.previo) {
      facts.push(`<span>Un mes antes, el ${fl(ip.previo.fecha)}, tendrías ${money(ip.previo.total)}: te faltarían <b>${money(ip.previo.falta)}</b>.</span>`);
      facts.push(`<span>💡 Si ahorras <b>${money(ip.sugerido)}</b> al mes, llegas un mes antes (${fl(ip.previo.fecha)}).</span>`);
    }
  }
  if (ip.falta > 0 && ip.aporte === 0) facts.push('<span>No le queda ahorro mensual: ya lo asignaste a tus otras metas.</span>');
  if (ip.necesario != null) facts.push(`<span>Para el ${fMedia(pl.fechaObjetivo)} necesitas <b>${money(ip.necesario)}</b> al mes</span>`);
  return `<section class="card">
    <div class="plan-head"><div class="plan-ico">${esc(pl.icono)}</div><div class="row-main"><h3>${esc(pl.nombre)}</h3>${pl.motivo ? `<p>${esc(pl.motivo)}</p>` : ''}</div>
    <button class="link-btn" data-action="edit-plan" data-id="${pl.id}">Editar</button></div>
    <div class="progress"><i style="width:${(ip.prog * 100).toFixed(1)}%"></i></div>
    <div class="goal-nums"><span class="big">${money(ip.ah)}</span><span class="of">de ${money(ip.meta)}<br>${pct(ip.prog)}</span></div>
    <div class="facts">${facts.join('')}</div>
    ${pl.modo === 'cuenta' && getCuenta(pl.cuentaId) ? `<button class="btn btn-block" style="margin-top:12px" data-action="transferir-plan" data-id="${pl.id}">+ Pasar dinero a esta cuenta</button>` : ''}
    ${pl.modo === 'manual' ? `<div class="btn-row" style="margin-top:12px"><button class="btn" data-action="aporte-plan" data-id="${pl.id}" data-signo="1">+ Aportar</button><button class="btn" data-action="aporte-plan" data-id="${pl.id}" data-signo="-1">− Retirar</button></div>` : ''}
  </section>`;
}
function proyeccionHTML(p) {
  const a = S.ajustes;
  const fecha = a.proyFecha;
  const am = a.ahorroMensual;
  let res = '<div class="card-note">Elige una fecha y completa arriba cuánto ahorras al mes.</div>';
  if (fecha && am != null) {
    const aportes = fechasAporte(fecha);
    const b = baseProyeccion(p);
    const total = b.monto + am * aportes.length;
    const depto = getPlan('departamento');
    let extra = '';
    if (depto) {
      // Se muestra la cuenta completa del depa, para que se vea de dónde sale la fecha
      const ip = infoPlan(depto);
      const base = depto.modo === 'cuenta' ? `el saldo de ${esc(nombreCuenta(depto.cuentaId) || 'tu cuenta')}` : depto.modo === 'neto' ? 'tu saldo neto' : 'tus aportes registrados';
      const fl = (d) => `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
      if (ip.meta && ip.falta <= 0) extra = `<p><b>Depa:</b> ya tienes ${money(ip.ah)} (${base}) y tu meta es ${money(ip.meta)}. ¡Meta alcanzada! 🎉</p>`;
      else if (ip.llegada) extra = `<p><b>Depa:</b> llevas ${money(ip.ah)} (${base}) de tu meta de ${money(ip.meta)}. Te faltan ${money(ip.falta)}: con ${plural(ip.nAportes, 'aporte', 'aportes')} de ${money(ip.aporte)} llegas el <b>${fl(ip.llegada)}</b>.</p>`;
    }
    const rango = aportes.length ? ` (del ${fCorta(aportes[0])} al ${fCorta(aportes[aportes.length - 1])})` : '';
    res = `<div class="proy-result"><span class="eyebrow">Al ${fMedia(fecha)} tendrías aprox.</span><div class="big">${money(total)}</div>
      <p>${b.txt} ${money(b.monto)} + ${money(am)} × ${plural(aportes.length, 'aporte', 'aportes')}${rango}.</p>${extra}
      <p><b>Es una estimación:</b> no considera intereses, imprevistos ni cambios en tus gastos.</p></div>`;
  }
  return sec('Proyección', `<label class="field"><span>¿Cuánto tendrás en esta fecha?</span><input type="date" data-bind="proyFecha" min="${hoyISO()}" value="${esc(fecha || '')}"></label>
    ${res}`, '<span class="badge badge-warn">Estimación</span>');
}
function consejosHTML(n) {
  const all = consejos();
  const list = n ? all.filter((t) => !t.enInicio).slice(0, n) : all; // en Inicio no repito lo que ya se ve en avisos y pagos
  if (!list.length) return '';
  const body = list.map((t) => `<div class="tip ${t.tono}"><div class="t-ico">${esc(t.icono)}</div><div>${esc(t.texto)}${t.accion ? `<button class="link-btn" data-action="${t.accion.action}" ${t.accion.tab ? `data-tab="${t.accion.tab}"` : ''} ${t.accion.anio ? `data-anio="${t.accion.anio}"` : ''}>${esc(t.accion.label)} →</button>` : ''}</div></div>`).join('');
  const more = n && all.length > n ? `<button class="link-btn" data-action="tab" data-tab="planes" data-scroll="sec-consejos">Ver los ${all.length} consejos</button>` : '';
  return sec(`${ICON.spark} ${n === 1 ? 'Consejo de hoy' : 'Consejos para ti'}`, body + more, '', n ? '' : 'sec-consejos');
}

/* ---------------- MOVIMIENTOS ---------------- */
function filtrarMovs() {
  const q = norm(ui.q);
  const ok = S.movimientos.filter((m) => {
    if (ui.filtro === 'empresa') { if (!m.empresa) return false; }
    else {
      if (m.empresa) return false;
      if (ui.filtro === 'gasto' && m.tipo !== 'gasto') return false;
      if (ui.filtro === 'ingreso' && m.tipo !== 'ingreso') return false;
      if (ui.filtro === 'pago' && m.tipo !== 'pago') return false;
      if (ui.filtro === 'transferencia' && m.tipo !== 'transferencia') return false;
      if (ui.filtro === 'porconfirmar' && !(m.tipo === 'gasto' && (!m.cuentaId || !m.categoriaId))) return false;
    }
    if (q) {
      const hay = norm(`${m.descripcion} ${nombreCuenta(m.cuentaId) || ''} ${getCat(m.categoriaId)?.nombre || ''} ${m.nota} ${m.monto}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const items = [];
  for (const m of ok) {
    const n = nCuotas(m);
    if (n > 1) {
      for (let k = 0; k < n; k++) { const f = iso(fechaCuota(m, k)); if (q || mesKey(f) === ui.mesMov) items.push({ m, fecha: f, monto: cuotaDe(m), k: k + 1, n }); }
    } else if (q || mesKey(m.fecha) === ui.mesMov) items.push({ m, fecha: m.fecha, monto: m.monto, k: 0, n: 1 });
  }
  return items.sort((a, b) => (a.fecha === b.fecha ? b.m.creado - a.m.creado : a.fecha < b.fecha ? 1 : -1));
}
function movItemHTML(it) {
  const m = it.m || it;
  const k = it.k || 0;
  const montoVer = it.m ? it.monto : m.monto;
  const cu = getCuenta(m.cuentaId);
  const cat = getCat(m.categoriaId);
  const tags = [];
  let sub = '';
  if (m.tipo === 'gasto') {
    sub = `${cu ? esc(cu.nombre) : 'Cuenta por confirmar'} · ${cat ? esc(cat.nombre) : 'Categoría por confirmar'}`;
    if (!cu || !cat) tags.push('<span class="badge badge-warn">Por confirmar</span>');
    const v = toPEN({ monto: montoVer, moneda: m.moneda, tc: m.tc });
    if (!k && v != null && v > 0 && v <= umbralHormiga() && !m.empresa) tags.push('<span class="badge badge-gray">🐜 Hormiga</span>');
  } else if (m.tipo === 'ingreso') sub = `Ingreso a ${cu ? esc(cu.nombre) : 'cuenta por confirmar'}`;
  else sub = `${cu ? esc(cu.nombre) : 'Origen por confirmar'} → ${esc(nombreCuenta(m.destinoId) || (m.tipo === 'pago' ? 'tarjeta' : 'cuenta por confirmar'))}`;
  if (m.empresa) tags.push('<span class="badge">Empresa</span>');
  if (m.tipo === 'transferencia' && m.aporteEmpresa) tags.push(`<span class="badge">Empresa +${money(m.aporteEmpresa.monto, m.aporteEmpresa.moneda)}</span>`);
  if (m.montoCargo != null) tags.push(`<span class="badge badge-gray">Cargo ${money(m.montoCargo, 'USD')}</span>`);
  if (m.yaEnSaldo) tags.push('<span class="badge badge-gray">Ya en saldo</span>');
  if (k) {
    tags.push(`<span class="badge">💳 Cuota ${k} de ${it.n}</span>`);
    if (it.fecha > hoyISO()) tags.push('<span class="badge badge-gray">Programada</span>');
    if (k === 1) tags.push(`<span class="badge badge-gray">Compra de ${money(m.monto, m.moneda)}</span>`);
  }
  if (m.demo) tags.push('<span class="badge badge-gray">Ejemplo</span>');
  const ico = m.tipo === 'ingreso' ? ICON.arrowIn : esInterno(m.tipo) ? ICON.swap : cu?.tipo === 'credito' ? ICON.card : cu?.tipo === 'billetera' ? ICON.phone : cu?.tipo === 'efectivo' ? ICON.cash : ICON.tag;
  const sign = m.tipo === 'ingreso' ? '+' : m.tipo === 'gasto' ? '−' : '';
  const cls = m.tipo === 'ingreso' ? 'amt-ingreso' : esInterno(m.tipo) ? 'amt-pago' : '';
  return `<button class="row" data-action="edit-mov" data-id="${m.id}">
    <div class="ico">${ico}</div>
    <div class="row-main"><div class="row-title">${esc(m.descripcion || ({ pago: 'Pago de tarjeta', transferencia: 'Transferencia' }[m.tipo] || '(sin descripción)'))}${k ? ` · cuota ${k}/${it.n}` : ''}</div><div class="row-sub">${sub}</div>${tags.length ? `<div class="tags">${tags.join('')}</div>` : ''}</div>
    <div class="row-end ${cls}">${sign}${money(montoVer, m.moneda)}</div></button>`;
}
function listaMovsHTML() {
  const movs = filtrarMovs();
  if (!movs.length) return `<div class="empty"><div class="e-ico">${ICON.list}</div>${ui.q ? 'No encontré movimientos con esa búsqueda.' : 'No hay movimientos aquí.'}<br><br><button class="btn btn-primary" data-action="nuevo-mov" data-tipo="gasto">+ Registrar gasto</button></div>`;
  const grupos = new Map();
  movs.forEach((it) => { if (!grupos.has(it.fecha)) grupos.set(it.fecha, []); grupos.get(it.fecha).push(it); });
  return [...grupos.entries()].map(([f, ms]) => {
    const tot = ms.filter((it) => it.m.tipo === 'gasto').reduce((s, it) => s + (toPEN({ monto: it.monto, moneda: it.m.moneda, tc: it.m.tc }) || 0), 0);
    return `<div class="day-head"><span>${cap(fLarga(f))}${f.slice(0, 4) !== String(new Date().getFullYear()) ? ` ${f.slice(0, 4)}` : ''}</span>${tot ? `<b>${money(tot)}</b>` : ''}</div><div class="day-group">${ms.map(movItemHTML).join('')}</div>`;
  }).join('');
}
function vMovimientos() {
  const enMes = partesMes(ui.mesMov).map((pt) => pt.m);
  const cnt = {
    todos: enMes.filter((m) => !m.empresa).length,
    gasto: enMes.filter((m) => !m.empresa && m.tipo === 'gasto').length,
    ingreso: enMes.filter((m) => !m.empresa && m.tipo === 'ingreso').length,
    pago: enMes.filter((m) => !m.empresa && m.tipo === 'pago').length,
    transferencia: enMes.filter((m) => m.tipo === 'transferencia').length,
    porconfirmar: enMes.filter((m) => !m.empresa && m.tipo === 'gasto' && (!m.cuentaId || !m.categoriaId)).length,
    empresa: enMes.filter((m) => m.empresa).length,
  };
  const labels = { todos: 'Todos', gasto: 'Gastos', ingreso: 'Ingresos', pago: 'Pagos', transferencia: 'Transferencias', porconfirmar: 'Por confirmar', empresa: 'Empresa' };
  const r = resumenMes(ui.mesMov);
  const resumen = ui.filtro === 'empresa'
    ? `<div class="banner"><div class="b-ico">${ICON.building}</div><div><b>Pagado por la empresa: ${money(r.empresa.total)}</b>Lista aparte. Estos gastos no entran en tu ahorro ni en tus totales.</div></div>`
    : `<div class="tiles"><div class="tile"><span>Gastado</span><strong>${money(r.total)}</strong></div><div class="tile"><span>Ingresos</span><strong>${money(r.ingresos)}</strong></div></div>`;
  return `<h1 class="view-title">Movimientos</h1>
    ${monthNavHTML(ui.mesMov, 'mes-mov')}
    <label class="field search">${ICON.search}<input type="search" id="buscar" placeholder="Buscar en todos los meses" value="${esc(ui.q)}" autocomplete="off"></label>
    <div class="chips">${Object.keys(labels).filter((k) => cnt[k] || k === 'todos' || k === ui.filtro).map((k) => `<button class="chip ${ui.filtro === k ? 'on' : ''}" data-action="filtro" data-v="${k}">${labels[k]} <span class="n">${cnt[k]}</span></button>`).join('')}</div>
    ${resumen}
    <div id="mov-lista">${listaMovsHTML()}</div>`;
}
function monthNavHTML(mk, action) {
  const next = mesMover(mk, 1);
  return `<div class="month-nav"><button data-action="${action}" data-d="-1" aria-label="Mes anterior">${ICON.left}</button><b>${mesNombre(mk)}</b><button data-action="${action}" data-d="1" aria-label="Mes siguiente" ${next > hoyMk() ? 'disabled' : ''}>${ICON.right}</button></div>`;
}

/* ---------------- ANÁLISIS ---------------- */
function donutHTML(r) {
  const orden = ['necesario', 'moderado', 'prescindible', 'sin'];
  const segs = orden.map((k) => ({ k, v: r.porNivel[k] })).filter((s) => s.v > 0);
  const R = 52, C = 2 * Math.PI * R, gap = segs.length > 1 ? 2.5 : 0;
  let off = 0;
  const arcs = segs.map((s) => {
    const len = (s.v / r.total) * C;
    const dash = Math.max(0.5, len - gap);
    const stroke = s.k === 'sin' ? 'url(#hatch)' : NIVELES[s.k].color;
    const el = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${stroke}" stroke-width="18" stroke-dasharray="${dash.toFixed(2)} ${(C - dash).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"><title>${NIVELES[s.k].nombre}: ${money(s.v)}</title></circle>`;
    off += len;
    return el;
  }).join('');
  const legend = orden.map((k) => `<div class="dl-row"><i class="dot dot-${k}"></i><span class="name">${NIVELES[k].nombre}</span><span class="val">${money0(r.porNivel[k])}<small>${pct(r.total ? r.porNivel[k] / r.total : 0)}</small></span></div>`).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 140 140" role="img" aria-label="Gasto por nivel de necesidad">
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#5a1d1d"/><rect width="3" height="6" fill="#d03b3b"/></pattern></defs>
    <circle r="${R}" cx="70" cy="70" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="18"/>
    <g transform="rotate(-90 70 70)">${arcs}</g>
    <text x="70" y="66" text-anchor="middle" fill="#a9b4cc" font-size="10" font-family="-apple-system,system-ui">Total</text>
    <text x="70" y="83" text-anchor="middle" fill="#f3f6ff" font-size="15" font-weight="700" font-family="-apple-system,system-ui">${money0(r.total)}</text>
  </svg><div class="donut-legend">${legend}</div></div>`;
}
function trendHTML(mkFin) {
  const meses = [];
  for (let i = 5; i >= 0; i--) meses.push(mesMover(mkFin, -i));
  const vals = meses.map((mk) => resumenMes(mk).total);
  const max = Math.max(...vals, 1);
  const prom = vals.filter((v) => v > 0);
  const avg = prom.length ? prom.reduce((a, b) => a + b, 0) / prom.length : 0;
  const sel = ui.trendSel != null && ui.trendSel < 6 ? ui.trendSel : 5;
  const W = 320, H = 150, top = 12, base = 122, bw = 30, step = W / 6;
  const y = (v) => base - (v / max) * (base - top);
  const barPath = (x, yTop, w) => {
    const h = base - yTop;
    if (h <= 0.5) return '';
    const r = Math.min(4, h / 2, w / 2);
    return `M${x},${base} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + w - r} Q${x + w},${yTop} ${x + w},${yTop + r} V${base} Z`;
  };
  const bars = meses.map((mk, i) => {
    const x = i * step + (step - bw) / 2;
    const on = i === sel;
    return `<path d="${barPath(x, y(vals[i]), bw)}" fill="#3987e5" opacity="${on ? 1 : 0.45}"/>
      <text x="${x + bw / 2}" y="${base + 16}" text-anchor="middle" ${on ? 'fill="#f3f6ff" font-weight="700"' : ''}>${mesCorto(mk)}</text>
      <rect class="hit" x="${i * step}" y="0" width="${step}" height="${H}" data-action="trend-sel" data-i="${i}"><title>${mesNombre(mk)}: ${money(vals[i])}</title></rect>`;
  }).join('');
  const avgLine = avg ? `<line class="avg" x1="0" x2="${W}" y1="${y(avg)}" y2="${y(avg)}"/>` : '';
  return `<div class="chart-readout"><span>${mesNombre(meses[sel])}</span><b>${money(vals[sel])}</b></div>
    ${avg ? `<div class="card-note" style="margin:0 0 6px">Línea punteada = promedio de los meses con gastos: ${money0(avg)}</div>` : ''}
    <svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gasto de los últimos 6 meses">
      <line class="base" x1="0" x2="${W}" y1="${base}" y2="${base}"/>${avgLine}${bars}</svg>
    <div class="card-note">Toca una barra para ver el monto de ese mes.</div>`;
}
const isdBarra = (r) => `<div class="progress ${r.exceso > 0 ? 'isd-mal' : r.uso >= 0.8 ? 'isd-ojo' : ''}"><i style="width:${Math.min(100, r.uso * 100).toFixed(1)}%"></i></div>`;
const isdEstado = (r) => (r.exceso > 0 ? `<span class="txt-bad">Te pasaste por ${money(r.exceso, 'USD')}</span> · ISD aprox. <b>${money(r.impuesto, 'USD')}</b>` : `Te quedan <b>${money(r.resta, 'USD')}</b> sin impuesto`);
// Tarjeta corta en Análisis: lo esencial. El detalle se abre al tocarla.
function isdHTML(anio) {
  const r = isdAnio(anio);
  if (!r.total && !r.sinConvertir && !S.cuentas.some((c) => c.activa && esEcuador(c))) return '';
  return `<button class="card isd-card" data-action="isd" data-anio="${r.anio}"><div class="card-head"><h3 class="card-title">Tarjetas de Ecuador · ${r.anio}</h3><span class="chev">${ICON.chevron}</span></div>
    <div class="goal-nums"><span class="big">${money(r.total, 'USD')}</span><span class="of">de ${money0(ISD.exento, 'USD')}</span></div>${isdBarra(r)}<div class="isd-estado">${isdEstado(r)}</div></button>`;
}
function vAnalisis() {
  const mk = ui.mesAn;
  const r = resumenMes(mk);
  const t = hoyDate();
  const diasMes = mk === hoyMk() ? t.getDate() : finDeMes(Number(mk.slice(0, 4)), Number(mk.slice(5, 7)) - 1);
  const balance = r.ingresos - r.total;
  const esMesActual = mk === hoyMk();
  const tiles = `<div class="tiles">
    <div class="tile"><span>Gastado</span><strong>${money(r.total)}</strong><small>${plural(r.n, 'gasto', 'gastos')}</small></div>
    <div class="tile"><span>Ingresos</span><strong>${money(r.ingresos)}</strong><small>registrados</small></div>
    <div class="tile"><span>Balance del mes</span><strong>${r.ingresos ? money(balance) : '—'}</strong><small>${r.ingresos ? (balance >= 0 ? 'ingresos − gastos' : 'gastaste de más') : 'registra tus ingresos'}</small></div>
    <div class="tile"><span>Promedio diario</span><strong>${money(r.total / Math.max(1, diasMes))}</strong><small>en ${diasMes} días</small></div>
    <div class="tile"><span>Gasto mayor</span><strong>${r.mayor ? money(r.mayor.v) : '—'}</strong><small>${r.mayor ? esc(r.mayor.m.descripcion || '(sin descripción)') : 'sin gastos'}</small></div>
    <div class="tile"><span>Por confirmar</span><strong>${r.porConfirmar}</strong><small>sin cuenta o categoría</small></div>
  </div>`;
  if (!r.n) {
    return `<h1 class="view-title">Análisis</h1>${monthNavHTML(mk, 'mes-an')}${tiles}
      ${sec('Tendencia de 6 meses', trendHTML(mk))}
      ${isdHTML(mk.slice(0, 4))}
      <div class="card"><div class="empty"><div class="e-ico">${ICON.chart}</div>No hay gastos en ${mesNombre(mk)}.</div></div>
      ${esMesActual ? presupuestosHTML() + saludHTML() + habitosHTML() : ''}`;
  }
  const hItems = [...r.hormiga.items.values()].sort((a, b) => b.total - a.total).slice(0, 5);
  const anual = esMesActual ? (r.hormiga.total / t.getDate()) * 365 : r.hormiga.total * 12;
  const hormiga = r.hormiga.n
    ? `<div class="goal-nums"><span class="ant-big">${money(r.hormiga.total)}</span><span class="of">${plural(r.hormiga.n, 'gasto', 'gastos')}<br>${pct(r.hormiga.total / r.total)} del total</span></div>
       <div class="facts" style="margin-bottom:8px"><span>Promedio por gasto: <b>${money(r.hormiga.total / r.hormiga.n)}</b></span><span>A este ritmo al año: <b>${money0(anual)}</b> · estimado</span></div>
       <div class="list">${hItems.map((h) => `<div class="row"><div class="row-main"><div class="row-title">${esc(h.nombre)}</div><div class="row-sub">${plural(h.n, 'vez', 'veces')}</div></div><div class="row-end">${money(h.total)}</div></div>`).join('')}</div>`
    : '<div class="card-note">Sin gastos hormiga este mes. 👌</div>';
  const cuentas = [...r.porCuenta.values()].sort((a, b) => b.total - a.total);
  const maxC = cuentas[0]?.total || 1;
  const porCuenta = cuentas.map((c) => `<div class="cat-row"><div class="cat-top"><span class="name">${esc(c.nombre)}</span><span class="val">${money(c.total)}</span><span class="pc">${pct(c.total / r.total)}</span></div><div class="bar" style="margin-left:0"><i class="azul" style="width:${Math.max(2, (c.total / maxC) * 100).toFixed(1)}%"></i></div></div>`).join('');
  return `<h1 class="view-title">Análisis</h1>${monthNavHTML(mk, 'mes-an')}${tiles}
    ${sec('¿Qué tan necesario fue tu gasto?', donutHTML(r) + (r.usdSinConv ? `<div class="card-note">+ ${money(r.usdSinConv, 'USD')} sin convertir (falta tipo de cambio).</div>` : ''))}
    ${sec('Gasto por categoría', catRowsHTML(r) + leyendaNiveles())}
    ${esMesActual ? presupuestosHTML() : ''}
    ${sec('Tendencia de 6 meses', trendHTML(mk))}
    ${isdHTML(mk.slice(0, 4))}
    ${sec(`${ICON.ant} Gastos hormiga`, hormiga, `<span class="badge badge-gray">hasta ${money0(umbralHormiga())}</span>`)}
    ${sec('Por cuenta o tarjeta', porCuenta)}
    ${sec(`${ICON.building} Pagado por la empresa`, `<div class="goal-nums"><span class="big">${money(r.empresa.total)}</span><span class="of">${plural(r.empresa.n, 'gasto', 'gastos')}</span></div><div class="card-note">Lista aparte: no entra en tu ahorro ni en los totales de arriba. <button class="link-btn" data-action="ver-empresa">Ver lista</button></div>`)}
    ${esMesActual ? saludHTML() + habitosHTML() : ''}`;
}

/* ---------------- PLANES ---------------- */
function vPlanes() {
  const am = S.ajustes.ahorroMensual;
  const vivos = planesVivos().length, asig = asignadoPlanes();
  const reparto = am > 0 && asig > am ? `<div class="card-note txt-bad">Asignaste ${money(asig)} al mes entre tus metas, más que tu ahorro de ${money(am)}. Ajusta el aporte de alguna.</div>`
    : am > 0 && vivos > 1 ? '<div class="card-note">Se reparte entre tus metas. Para darle más a una, toca «Editar».</div>' : '';
  return `<h1 class="view-title">Planes de ahorro</h1>
    <p class="view-sub">Tus metas con su motivo. Todo editable.</p>
    ${sec('Tu ahorro mensual', `<label class="field"><span>¿Cuánto ahorras al mes? (lo escribes tú)</span><input inputmode="decimal" data-bind="ahorroMensual" placeholder="0.00" value="${am ?? ''}"></label>
    <label class="field" style="margin-top:10px"><span>¿Qué día del mes ahorras? (ej. tu día de pago)</span><input inputmode="numeric" data-bind="ahorroDia" placeholder="30" value="${S.ajustes.ahorroDia ?? ''}"><small>Si lo dejas vacío, uso el 30.</small></label>${reparto}`)}
    ${S.planes.map((p) => planCardHTML(p)).join('')}
    <button class="btn btn-block" data-action="nuevo-plan">+ Nuevo plan de ahorro</button>
    ${proyeccionHTML(patrimonio())}
    ${consejosHTML(0)}`;
}

/* ---------------- AJUSTES ---------------- */
function vAjustes() {
  const d = diasSinExportar();
  const a = S.ajustes;
  const cuentaRow = (c) => {
    const s = saldoActual(c);
    const credito = c.tipo === 'credito';
    const datos = []; // solo lo que ayuda: la moneda ya se ve en el monto
    if (c.tipo === 'billetera') datos.push(c.asociadaA ? `Sale de ${esc(nombreCuenta(c.asociadaA))}` : 'Elige de qué cuenta sale');
    else if (s == null && c.moneda === 'USD') datos.push('En dólares');
    const deEmpresa = pagaEmpresa(c);
    if (deEmpresa) datos.push('La paga tu empresa');
    else if (credito && c.diaPago) datos.push(`Se paga el ${c.diaPago}`);
    else if (credito && (lineaPrincipal(c) || compartenCon(c).length)) datos.push('Límite compartido');
    if (credito && c.pagador === 'ambos') datos.push('una parte, tu empresa');
    const sub = datos.join(' · ');
    const end = c.tipo === 'billetera' || deEmpresa ? '' : s == null ? `<span class="falta">Agregar ${credito ? 'deuda' : 'saldo'}</span>`
      : !credito && s < 0 ? `<span class="negativo">${money(s, c.moneda)}<small>en negativo</small></span>` : money(s, c.moneda);
    return `<button class="set-row fila-cuenta${c.tipo === 'billetera' && diarias.some((x) => x.id === c.asociadaA) ? ' de-otra' : ''}" data-action="edit-cuenta" data-id="${c.id}">${mini(c)}<div class="row-main"><div class="row-title">${esc(c.nombre)}</div>${sub ? `<div class="row-sub">${sub}</div>` : ''}</div>${end ? `<div class="row-end">${end}</div>` : ''}</button>`;
  };
  const grupoCuentas = (titulo, lista, antes = '') => {
    if (!lista.length) return '';
    const t = { PEN: null, USD: null };
    lista.forEach((c) => { const s = c.tipo === 'billetera' || pagaEmpresa(c) ? null : saldoActual(c); if (s != null) t[c.moneda] = (t[c.moneda] || 0) + s; });
    const total = ['PEN', 'USD'].filter((m) => t[m] != null).map((m) => `<b>${money(t[m], m)}</b>`).join(' · ');
    return `<div class="grupo"><h4>${titulo}</h4>${total ? `<span>${antes}${total}</span>` : ''}</div><div class="list">${lista.map(cuentaRow).join('')}</div>`;
  };
  const vivas = S.cuentas.filter((c) => c.activa);
  const billeteras = vivas.filter((c) => c.tipo === 'billetera');
  const diarias = vivas.filter((c) => (c.tipo === 'debito' || c.tipo === 'efectivo') && !esAhorro(c));
  // Yape y Plin van justo debajo de la cuenta de donde sale el dinero
  const delDia = diarias.flatMap((c) => [c, ...billeteras.filter((b) => b.asociadaA === c.id)]);
  delDia.push(...billeteras.filter((b) => !delDia.includes(b)));
  const quitadas = S.cuentas.filter((c) => !c.activa); // plegadas: solo están para recuperarlas
  const instalada = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  return `<h1 class="view-title">Ajustes</h1>
    ${instalada ? '' : `<div class="banner"><div class="b-ico">${ICON.phone}</div><div><b>Instálala en tu iPhone</b>En Safari toca Compartir → «Agregar a inicio». Así abre a pantalla completa, sin internet, y tus datos quedan protegidos.</div></div>`}
    ${sec(`${ICON.shield} Respaldo`, `<div class="facts" style="margin-top:0"><span>Datos en esta app: <b>${resumenDatos(S).texto}</b></span><span>Último respaldo: <b>${d == null ? 'nunca' : d === 0 ? 'hoy' : `hace ${plural(d, 'día', 'días')}`}</b></span></div>
      <div class="btn-row" style="margin-top:12px"><button class="btn btn-primary" data-action="exportar">${ICON.down} Exportar</button><button class="btn" data-action="importar">${ICON.upload} Importar</button></div>
      <div class="card-note">Al exportar, elige «Guardar en Archivos» → iCloud Drive. Importar restaura un respaldo o agrega movimientos; antes te muestra la lista.</div>`, '', 'sec-respaldo')}
    ${sec('Cuentas y tarjetas', `${grupoCuentas('Día a día', delDia)}${grupoCuentas('Ahorro', vivas.filter(esAhorro))}${grupoCuentas('Tarjetas', vivas.filter((c) => c.tipo === 'credito'), 'Debes ')}<button class="btn btn-block" style="margin-top:14px" data-action="nueva-cuenta">+ Agregar cuenta</button>
      <div class="card-note">Solo guardamos el nombre y, si quieres, los últimos 4 dígitos. Nunca el número completo.</div>${quitadas.length ? `<details class="mas mas-lista"><summary>Recuperar una que quitaste (${quitadas.length})</summary><div class="list">${quitadas.map(cuentaRow).join('')}</div></details>` : ''}`, '', 'sec-cuentas')}
    ${sec('📌 Gastos fijos', `${S.fijos.length ? `<div class="list">${S.fijos.map((f) => `<button class="set-row" data-action="edit-fijo" data-id="${f.id}"><div class="row-main"><div class="row-title">${esc(f.descripcion || 'Gasto fijo')}${f.activo ? '' : ' <span class="badge badge-gray">pausado</span>'}${fijoEmpresa(f) ? ' <span class="badge">Empresa</span>' : ''}</div><div class="row-sub">Día ${f.dia} · ${esc(nombreCuenta(f.cuentaId) || 'Cuenta por confirmar')} · ${esc(getCat(f.categoriaId)?.nombre || 'Por confirmar')}</div></div><div class="row-end">${money(f.monto, f.moneda)}</div><span class="chev">${ICON.chevron}</span></button>`).join('')}</div>
      <div class="facts"><span>Total al mes: <b>${money(fijosMes().total)}</b></span></div>` : '<div class="card-note" style="margin-top:0">Lo que pagas todos los meses: alquiler, internet, celular, streaming, gimnasio…</div>'}
      <button class="btn btn-block" style="margin-top:10px" data-action="nuevo-fijo">+ Agregar gasto fijo</button>
      <div class="card-note">También puedes activar «Repetir cada mes» al registrar un gasto.</div>`, '', 'sec-fijos')}
    ${sec('💎 Tema de gema', `<div class="temas">${TEMAS.map(([k, l]) => `<button class="tema-op ${(S.ajustes.tema || 'zafiro') === k ? 'on' : ''}" data-action="tema" data-v="${k}"><span class="gema-dot gema-${k}"></span>${l}</button>`).join('')}</div>
      <div class="card-note">Cambia los colores de toda la app y de tu gema. En la versión de tiendas será parte de Premium.</div>`, '', 'sec-tema')}
    ${sec(`${ICON.mic} Registro rápido y Siri`, `<label class="switch"><input type="checkbox" data-bind-check="abrirEnGasto" ${S.ajustes.abrirEnGasto ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Al abrir, ir directo a «+ Gasto»</b><small>Tocas el ícono y ya puedes dictar.</small></span></label>
      <button class="btn btn-block" style="margin-top:10px" data-action="pasos-siri">Ver pasos para usar Siri</button>`, '', 'sec-siri')}
    ${sec('Parámetros', `<div class="facts" style="margin-top:0">
        <span>Tipo de cambio: <b>${a.tc ? `S/ ${fmt.format(a.tc)} por US$ 1` : 'sin ingresar'}</b></span>
        <span>Ahorro mensual: <b>${a.ahorroMensual != null ? money(a.ahorroMensual) : 'sin ingresar'}</b></span>
        <span>Presupuesto mensual: <b>${a.presupuesto ? money(a.presupuesto) : 'sin ingresar'}</b></span>
        <span>Gasto hormiga: <b>hasta ${money(umbralHormiga())}</b></span></div>
      <button class="btn btn-block" style="margin-top:12px" data-action="sheet-param">Editar parámetros</button>`)}
    ${sec('Categorías', `<details class="mas mas-lista"><summary>Ver las ${S.categorias.length} categorías</summary><div class="list">${S.categorias.map((c) => `<button class="set-row" data-action="edit-cat" data-id="${c.id}"><span class="dot dot-${c.nivel}"></span><div class="row-main"><div class="row-title">${esc(c.nombre)}</div><div class="row-sub">${NIVELES[c.nivel].nombre}${c.presupuesto ? ` · 🎯 ${money0(c.presupuesto)} al mes` : ''}</div></div><span class="chev">${ICON.chevron}</span></button>`).join('')}</div>
      <div class="card-note">Toca una categoría para ponerle un presupuesto mensual 🎯.</div>
      <button class="btn btn-block" style="margin-top:10px" data-action="nueva-cat">+ Agregar categoría</button>${leyendaNiveles()}</details>`)}
    ${sec('Datos de ejemplo', `<div class="card-note" style="margin-top:0">Datos ficticios para probar la app. Al borrarlos, tus cuentas vuelven a como estaban.</div>
      <div class="btn-row" style="margin-top:12px"><button class="btn" data-action="cargar-ejemplo" ${S.ejemplo ? 'disabled' : ''}>Cargar ejemplo</button><button class="btn btn-danger" data-action="borrar-ejemplo" ${S.ejemplo ? '' : 'disabled'}>Borrar ejemplo</button></div>`)}
    ${sec('Privacidad', `<ul class="privacy"><li>Tus datos se guardan solo en este iPhone.</li><li>No hay cuentas, login ni servidor. La app no puede enviar datos a ningún sitio.</li><li>Si dictas con el micrófono, tu iPhone convierte la voz en texto y Apple puede procesarla en sus servidores. Zafiro no guarda el audio.</li><li>Si borras Safari/la app sin exportar, pierdes los datos: exporta cada semana.</li></ul>
      <button class="btn btn-danger btn-block" style="margin-top:8px" data-action="borrar-todo">Borrar todos mis datos</button>`)}
    <img class="foot-logo" src="splash.jpg" alt="Zafiro · El valor de tener el control" loading="lazy">
    <div class="foot">Versión ${APP_VERSION} · Finanzas privadas</div>`;
}

const VIEWS = { inicio: vInicio, movimientos: vMovimientos, analisis: vAnalisis, planes: vPlanes, ajustes: vAjustes };

/* ---------------- Hoja inferior ---------------- */
let sheetDirty = false;
// En iPhone el teclado tapa la parte de abajo: la hoja se ajusta al espacio visible para que Guardar no quede escondido
function ajustarHoja() {
  const vv = window.visualViewport, sh = $('#sheet');
  if (!vv || !sh) return;
  const teclado = !sh.hidden && vv.scale < 1.05 && document.documentElement.clientHeight - vv.height > 120;
  const cambio = teclado !== sh.classList.contains('con-teclado');
  sh.classList.toggle('con-teclado', teclado);
  sh.style.top = teclado ? `${vv.offsetTop}px` : '';
  sh.style.height = teclado ? `${vv.height}px` : '';
  const a = document.activeElement;
  if (teclado && cambio && a && sh.contains(a)) a.scrollIntoView({ block: 'center' });
}
if (window.visualViewport) ['resize', 'scroll'].forEach((ev) => window.visualViewport.addEventListener(ev, ajustarHoja));
function openSheet(html, onMount) {
  $('#sheet-body').innerHTML = html;
  $('#sheet').hidden = false;
  document.body.classList.add('locked');
  sheetDirty = false;
  $('.sheet-panel').scrollTop = 0;
  if (onMount) onMount($('#sheet-body'));
}
function closeSheet(force = false) {
  if (!force && sheetDirty && !confirm('¿Descartar lo que escribiste? No se guardará.')) return;
  soltarVoz();
  $('#sheet').hidden = true;
  $('#sheet-body').innerHTML = '';
  document.body.classList.remove('locked');
  sheetDirty = false;
  ajustarHoja();
}
const head = (t) => `<div class="sheet-head"><h2>${t}</h2><button type="button" class="icon-btn" data-action="close-sheet" aria-label="Cerrar">${ICON.x}</button></div>`;

/* ----- Movimiento ----- */
function opcionesCuenta(sel, tipo) {
  const act = S.cuentas.filter((c) => c.activa || c.id === sel);
  const op = (c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}${c.tipo === 'billetera' ? ` (${esc(c.asociadaA ? nombreCuenta(c.asociadaA) : c.asociadaTexto || 'sin vincular')})` : ''}${c.moneda === 'USD' ? ' · USD' : ''}</option>`;
  const liq = act.filter((c) => c.tipo !== 'credito');
  const cred = act.filter((c) => c.tipo === 'credito');
  let h = `<option value="" ${!sel ? 'selected' : ''}>Por confirmar</option>`;
  if (esInterno(tipo)) return h + liq.map(op).join('');
  if (cred.length) h += `<optgroup label="Tarjetas de crédito">${cred.map(op).join('')}</optgroup>`;
  h += `<optgroup label="Cuentas, billeteras y efectivo">${liq.map(op).join('')}</optgroup>`;
  return h;
}
// Botones para elegir cuenta con un toque: en un gasto, Yape y Plin primero y luego lo que más usas (últimos 90 días)
const MAX_RAPIDAS = 5; // más el botón «Otra», que abre la lista completa
function cuentasRapidas(tipo) {
  const desde = iso(new Date(Date.now() - 90 * 864e5));
  const usos = {};
  for (const m of S.movimientos) if (m.tipo === tipo && m.cuentaId && m.fecha >= desde) usos[m.cuentaId] = (usos[m.cuentaId] || 0) + 1;
  const masUsadas = (l) => l.slice().sort((a, b) => (usos[b.id] || 0) - (usos[a.id] || 0));
  const act = S.cuentas.filter((c) => c.activa);
  const bill = act.filter((c) => c.tipo === 'billetera');
  const cred = act.filter((c) => c.tipo === 'credito');
  const liq = act.filter((c) => c.tipo !== 'credito' && c.tipo !== 'billetera');
  const orden = tipo === 'gasto' ? [...masUsadas(bill), ...masUsadas([...cred, ...liq])] : masUsadas([...liq, ...bill]);
  return orden.slice(0, MAX_RAPIDAS);
}
const nomCorto = (c) => c.nombre.replace(/^Tarjeta /, '');
const rapidasHTML = (tipo) => cuentasRapidas(tipo).map((c) => `<button type="button" class="rapida" style="--tono:${pastel(c)}" data-action="mov-cuenta" data-id="${c.id}" aria-pressed="false">${mini(c)}<span class="r-nom">${esc(nomCorto(c))}</span></button>`).join('');
function opcionesDestino(sel, tipo) {
  if (tipo === 'transferencia') return `<option value="">Elige la cuenta</option>` + S.cuentas.filter((c) => (c.tipo === 'debito' || c.tipo === 'efectivo') && (c.activa || c.id === sel)).map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)} · ${c.moneda}</option>`).join('');
  return `<option value="">Elige la tarjeta</option>` + S.cuentas.filter((c) => c.tipo === 'credito' && (c.activa || c.id === sel)).map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)} · ${c.moneda}</option>`).join('');
}
function opcionesCategoria(sel) {
  let h = `<option value="" ${!sel ? 'selected' : ''}>Por confirmar</option>`;
  for (const nv of ['necesario', 'moderado', 'prescindible']) {
    const cs = S.categorias.filter((c) => c.nivel === nv);
    if (cs.length) h += `<optgroup label="${NIVELES[nv].nombre}">${cs.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</optgroup>`;
  }
  return h;
}
/* ----- Dictar con el micrófono, dentro de Zafiro ----- */
const GUIA_CORTA = 'Toca el micrófono y di <b>qué fue, cuánto y con qué pagaste</b>.';
const GUIA_PASOS = `<ol><li>En el teclado, toca el <b>micrófono</b> ${ICON.mic} de abajo a la derecha.</li><li>Di: <b>«almuerzo 12 soles Yape»</b>.</li><li>Revisa lo que se llenó y toca <b>Guardar</b>.</li></ol><small>¿No sale el micrófono? En tu iPhone: Ajustes → General → Teclado → Activar dictado.</small>`;
const Voz = window.SpeechRecognition || window.webkitSpeechRecognition;
const CLAVE_VOZ = 'zafiro.voz'; // 'teclado': en este iPhone la voz no llegó y se usa el micrófono del teclado
let vozFallos = 0;
const porTeclado = () => { if (!Voz) return true; try { return localStorage.getItem(CLAVE_VOZ) === 'teclado'; } catch { return false; } };
function usarTeclado(si) { vozFallos = 0; try { if (si) localStorage.setItem(CLAVE_VOZ, 'teclado'); else localStorage.removeItem(CLAVE_VOZ); } catch { /* sin espacio: vale solo por esta vez */ } }
const guiaTeclado = () => GUIA_PASOS + (Voz ? '<button type="button" class="link-btn" data-action="voz-reintentar">Volver a probar la voz aquí</button>' : '');
let oyendo = null; // { r, f, reloj, texto }
const guiaHTML = (f, html) => { const g = $('#dic-guia', f); if (g) { delete g.dataset.pasos; g.innerHTML = html; g.hidden = false; } };
function pintarMic(f, on) {
  const b = $('[data-action=dictar]', f);
  if (!b) return;
  b.classList.toggle('oyendo', on);
  b.innerHTML = on ? '<i class="parar"></i>' : ICON.mic;
  b.setAttribute('aria-label', on ? 'Terminar de dictar' : 'Dictar el gasto');
}
function soltarVoz(aviso) { // deja de escuchar y vuelve al estado normal
  if (!oyendo) return;
  const { r, f, reloj } = oyendo;
  oyendo = null;
  clearTimeout(reloj);
  try { r.abort(); } catch { /* ya estaba detenido */ }
  if (!f.isConnected) return;
  pintarMic(f, false);
  f.elements.dictado.placeholder = 'Dicta: almuerzo 12 soles Yape';
  if (aviso) guiaHTML(f, aviso);
  else { guiaHTML(f, GUIA_CORTA); syncGuia(f); }
}
function vozFallo(motivo) { // al segundo fallo seguido pasa al teclado, para no hacerte insistir
  vozFallos++;
  if (vozFallos < 2) { soltarVoz(`${motivo} Toca el micrófono para probar otra vez.`); return; }
  usarTeclado(true);
  soltarVoz(`<p>Aquí no me llega tu voz. Toca el micrófono azul para abrir el teclado y dictar desde ahí:</p>${guiaTeclado()}`);
}
function dictar(f) {
  if (oyendo) { try { oyendo.r.stop(); } catch { /* ya terminó */ } oyendo.esperar(1200); return; } // deja llegar la última palabra
  const campo = f.elements.dictado;
  if (porTeclado()) { campo.focus(); syncGuia(f, true); return; }
  const r = new Voz();
  const yo = { r, f, reloj: 0, texto: '' };
  const fin = () => { if (yo.texto) soltarVoz(); else vozFallo('No te escuché.'); };
  const esperar = (ms) => { clearTimeout(yo.reloj); yo.reloj = setTimeout(() => { if (oyendo === yo) fin(); }, ms); };
  yo.esperar = esperar;
  r.lang = 'es-PE'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onstart = () => {
    if (oyendo !== yo) return;
    pintarMic(f, true);
    campo.value = ''; campo.placeholder = 'Te escucho…';
    aplicarDictado(f); syncMovForm(f);
    guiaHTML(f, 'Di, por ejemplo: <b>«almuerzo 12 soles Yape»</b>. Al terminar, espera un momento o toca el cuadrado.');
    esperar(9000);
  };
  r.onresult = (e) => {
    if (oyendo !== yo || !f.isConnected) return;
    const t = [...e.results].map((x) => x[0].transcript.trim()).filter(Boolean).join(' ');
    if (!t) return;
    yo.texto = t; vozFallos = 0; campo.value = t; sheetDirty = true;
    aplicarDictado(f); syncMovForm(f);
    esperar(2500); // tras una pausa, termina solo
  };
  r.onend = () => { if (oyendo === yo) fin(); };
  r.onerror = (e) => {
    if (oyendo !== yo) return;
    if (yo.texto) { soltarVoz(); return; }
    if (e.error === 'not-allowed') soltarVoz('Zafiro necesita permiso para escucharte. Toca otra vez el micrófono y elige <b>Permitir</b>. También puedes tocar el texto y usar el micrófono del teclado.');
    else if (e.error === 'no-speech' || e.error === 'aborted') vozFallo('No te escuché.');
    else if (e.error === 'network') soltarVoz('Para dictar aquí necesitas internet. Sin conexión, escríbelo o usa el micrófono del teclado.');
    else if (e.error === 'audio-capture') vozFallo('No pude encender el micrófono.');
    else vozFallo('El iPhone no pudo pasar tu voz a texto.');
  };
  if (document.activeElement) document.activeElement.blur(); // guarda el teclado
  oyendo = yo;
  guiaHTML(f, 'Preparando el micrófono…');
  try { r.start(); } catch { vozFallo('No pude encender el micrófono.'); }
}
function syncGuia(f, pasos) {
  const g = $('#dic-guia', f);
  if (!g) return;
  g.hidden = !!f.elements.dictado.value.trim();
  if (pasos && !g.dataset.pasos) { g.dataset.pasos = '1'; g.innerHTML = guiaTeclado(); }
}
function sheetMov(m, tipoInicial = 'gasto', preset = null) {
  const edit = !!m;
  m = m || { tipo: tipoInicial, monto: null, moneda: 'PEN', montoCargo: null, descripcion: '', cuentaId: '', destinoId: '', categoriaId: '', fecha: hoyISO(), empresa: false, nota: '', fijoId: '', ...(preset || {}) };
  const fijo = getFijo(m.fijoId);
  const html = `<form data-form="mov" class="form" autocomplete="off" novalidate ${edit ? '' : 'data-nuevo="1"'} ${m.yaEnSaldo ? 'data-ensaldo="1"' : ''}>
    <input type="hidden" name="id" value="${esc(m.id || '')}">
    <input type="hidden" name="tipo" value="${m.tipo}">
    <input type="hidden" name="fijoId" value="${esc(m.fijoId || '')}">
    <input type="hidden" name="moneda" value="${m.moneda}">
    ${head(edit ? 'Editar movimiento' : 'Nuevo movimiento')}
    <div class="seg seg-tipo">${[['gasto', 'Gasto'], ['ingreso', 'Ingreso'], ['pago', 'Pagar tarjeta'], ['transferencia', 'Transferir']].map(([k, l]) => `<button type="button" data-action="mov-tipo" data-v="${k}" class="${m.tipo === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${fijo ? `<div class="banner"><div class="b-ico">📌</div><div><b>Gasto fijo: ${esc(fijo.descripcion)}</b>Revisa el monto (si este mes fue distinto, cámbialo) y guarda.</div></div>` : ''}
    ${edit || fijo ? '' : `<div class="dictado"><div class="dic-fila"><button type="button" class="mic" data-action="dictar" aria-label="Dictar el gasto">${ICON.mic}</button>
      <input id="f-dictado" name="dictado" type="text" placeholder="Dicta: almuerzo 12 soles Yape" aria-label="Dicta o escribe el gasto en una línea" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
      <button type="button" class="btn btn-mini" data-action="pegar-dictado" aria-label="Pegar lo que dictaste con Siri">📋 Pegar</button></div>
      <div class="dic-guia" id="dic-guia" aria-live="polite">${GUIA_CORTA}</div>
      <div class="sugerencia" id="sugerencia" hidden></div></div>`}
    <div class="lbl-monto" id="lbl-monto" hidden>Tu parte: lo que sale de tu cuenta</div>
    <div class="monto-box"><span class="monto-cur" id="monto-cur">${sym(m.moneda)}</span>
      <input name="monto" class="monto-input" inputmode="decimal" placeholder="0.00" value="${m.monto ?? ''}" aria-label="Monto">
      <div class="seg seg-mini">${['PEN', 'USD'].map((c) => `<button type="button" data-action="mov-moneda" data-v="${c}" class="${m.moneda === c ? 'on' : ''}">${c}</button>`).join('')}</div></div>
    <div class="field"><span id="lbl-cuenta">Pagado con</span>
      <div class="rapidas" role="group" aria-labelledby="lbl-cuenta"><div id="rapidas">${rapidasHTML(m.tipo)}</div>
        <div class="rapida rapida-otra" id="otra"><span class="r-ico">${ICON.list}</span><span class="r-nom" id="otra-nom">Otra</span><select name="cuentaId" aria-label="Otra cuenta o tarjeta">${opcionesCuenta(m.cuentaId, m.tipo)}</select></div></div>
      <small id="hint-cuenta"></small></div>
    <label class="switch" data-show="cuotas"><input type="checkbox" name="enCuotas" ${m.cuotas > 1 ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Compra en cuotas</b><small>Tu deuda sube por el total; cada mes se cobra una cuota.</small></span></label>
    <div class="form cuotas-box" data-show="cuotas2">
      <div class="grid2">
        <label class="field"><span>N.º de cuotas</span><input name="cuotas" inputmode="numeric" placeholder="Ej: 6" value="${m.cuotas > 1 ? m.cuotas : ''}"></label>
        <label class="field"><span>¿Con intereses?</span><select name="cuotaModo">${[['tea', 'Sí, con la tasa'], ['cuota', 'Sí, sé la cuota'], ['sin', 'Sin intereses']].map(([k, l]) => `<option value="${k}" ${(m.cuotaModo || (m.cuotaMonto != null ? 'cuota' : 'tea')) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <label class="field" data-cm="tea"><span>Tasa de interés anual (TEA %)</span><input name="tea" inputmode="decimal" placeholder="Ej: 59.9" value="${m.tea ?? ''}"><small>Sale en tu estado de cuenta o en la app del banco. Calculo la cuota igual que el banco.</small></label>
      <label class="field" data-cm="cuota"><span>Cuota que te cobran al mes</span><input name="cuotaMonto" inputmode="decimal" placeholder="Ej: 224.50" value="${m.cuotaMonto ?? ''}"></label>
      <div class="cuota-prev" id="cuota-prev"></div>
    </div>
    <label class="field" data-show="cargo"><span id="lbl-cargo">Monto cargado en dólares (opcional)</span><input name="montoCargo" inputmode="decimal" placeholder="US$ 0.00" value="${m.montoCargo ?? ''}">
      <small id="hint-cargo"></small></label>
    <label class="field"><span>Descripción</span><input name="descripcion" value="${esc(m.descripcion)}" placeholder="¿En qué fue?" autocapitalize="sentences"></label>
    <label class="field" data-show="destino"><span id="lbl-destino">Tarjeta que pagas</span><select name="destinoId">${opcionesDestino(m.destinoId, m.tipo)}</select></label>
    <label class="switch" data-show="aporte"><input type="checkbox" name="conAporte" ${m.aporteEmpresa ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Mi empresa pone otra parte</b><small>La deposita directo en esa cuenta. No sale de tu dinero.</small></span></label>
    <div class="form cuotas-box" data-show="aporte2">
      <div class="grid2">
        <label class="field"><span>¿Cuánto pone?</span><input name="apMonto" inputmode="decimal" placeholder="0.00" value="${m.aporteEmpresa?.monto ?? ''}"></label>
        <label class="field"><span>Moneda</span><select name="apMoneda">${[['USD', 'Dólares'], ['PEN', 'Soles']].map(([k, l]) => `<option value="${k}" ${(m.aporteEmpresa?.moneda || 'USD') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <label class="field" data-show="aporteTc"><span>Tipo de cambio de ese día</span><input name="apTc" inputmode="decimal" placeholder="Ej: 3.75" value="${m.aporteEmpresa?.tc ?? ''}"></label>
      <div class="cuota-prev" id="aporte-prev"></div>
    </div>
    <label class="field" data-show="categoria"><span>Categoría</span><select name="categoriaId">${opcionesCategoria(m.categoriaId)}</select></label>
    <label class="field"><span>Fecha</span><input type="date" name="fecha" value="${m.fecha}"></label>
    <label class="switch" data-show="ensaldo"><input type="checkbox" name="yaEnSaldo" ${m.yaEnSaldo ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Ya está incluido en el saldo que cargaste</b><small><span id="ensaldo-txt"></span> Se guarda para tus análisis sin descontarlo otra vez.</small></span></label>
    <label class="switch" data-show="empresa"><input type="checkbox" name="empresa" ${m.empresa ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Pagado por la empresa</b><small>Va a una lista aparte y no entra en tu ahorro.</small></span></label>
    <label class="switch" data-show="isd"><input type="checkbox" name="enEcuador" ${m.enEcuador ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Compra hecha en Ecuador</b><small>Actívalo solo si compraste dentro de Ecuador: no suma para el ISD.</small></span></label>
    <label class="field"><span>Nota (opcional)</span><input name="nota" value="${esc(m.nota)}"></label>
    ${edit || fijo ? '' : `<label class="switch" data-show="categoria"><input type="checkbox" name="repetir"><span class="switch-ui"></span><span class="switch-txt"><b>Repetir cada mes (gasto fijo)</b><small>Lo guardo como gasto fijo y cada mes te recuerdo registrarlo.</small></span></label>`}
    ${edit ? `<button type="button" class="btn btn-danger" data-action="mov-borrar" data-id="${m.id}">Borrar movimiento</button>` : ''}
    <div class="guardar-fijo"><button type="submit" class="btn btn-primary btn-xl" id="btn-guardar">Guardar</button></div>
  </form>`;
  openSheet(html, (root) => {
    const f = $('form', root);
    syncMovForm(f);
    f.addEventListener('input', onMovInput);
    f.addEventListener('change', onMovInput);
    const dic = f.elements.dictado;
    if (dic) dic.addEventListener('focus', () => { soltarVoz(); syncGuia(f, porTeclado()); });
    if (dic) dic.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); dic.blur(); } });
  });
}
function onMovInput(e) {
  const f = e.currentTarget;
  const t = e.target;
  sheetDirty = true;
  if (t.name === 'dictado') aplicarDictado(f);
  else if (t.name) t.dataset.touched = '1';
  syncMovForm(f);
}
// Cuentas del movimiento cuyo saldo se cargó después de esa fecha (en un pago puede ser solo una de las dos)
function cuentasQueYaLoIncluyen(tipo, cuentaId, destinoId, fecha) {
  if (!fecha) return [];
  return [resolveCuenta(cuentaId), esInterno(tipo) ? resolveCuenta(destinoId) : null].filter((c) => c && c.saldoTs && fecha < iso(new Date(c.saldoTs)));
}
function syncMovForm(f) {
  const tipo = f.elements.tipo.value;
  const moneda = f.elements.moneda.value;
  $$('[data-action="mov-tipo"]', f).forEach((b) => b.classList.toggle('on', b.dataset.v === tipo));
  $$('[data-action="mov-moneda"]', f).forEach((b) => b.classList.toggle('on', b.dataset.v === moneda));
  $('#monto-cur', f).textContent = sym(moneda);
  const selCu = f.elements.cuentaId.value;
  const origen = resolveCuenta(selCu);
  const destino = esInterno(tipo) ? resolveCuenta(f.elements.destinoId.value) : null;
  const cargo = tipo !== 'ingreso' && moneda === 'PEN' && [origen, destino].some((c) => c && c.moneda === 'USD');
  $('#lbl-cargo', f).textContent = destino ? '¿Cuántos dólares fueron? (opcional)' : 'Monto cargado en dólares (opcional)';
  $('#hint-cargo', f).textContent = destino
    ? 'Una de las cuentas está en dólares: anota los US$ exactos. Si lo dejas vacío, uso tu tipo de cambio.'
    : 'Compras en soles pero te cobran en dólares: anota aquí lo que te cargan en US$. Se guardan los dos montos.';
  // ¿Es un movimiento anterior al día en que cargaste el saldo de esa cuenta? Entonces ya está dentro de ese saldo.
  const incluidas = cuentasQueYaLoIncluyen(tipo, selCu, f.elements.destinoId.value, f.elements.fecha.value);
  const ensaldo = incluidas.length > 0 || !!f.dataset.ensaldo;
  const chk = f.elements.yaEnSaldo;
  if (incluidas.length && f.dataset.nuevo && !chk.dataset.touched) chk.checked = true;
  // Tarjeta que paga la empresa: el gasto se marca solo (y se desmarca si cambias de tarjeta)
  const emp = f.elements.empresa;
  if (f.dataset.nuevo && !emp.dataset.touched) {
    if (tipo === 'gasto' && pagaEmpresa(origen)) { if (!emp.checked) { emp.checked = true; f.dataset.empTarjeta = '1'; } }
    else if (f.dataset.empTarjeta) { emp.checked = false; delete f.dataset.empTarjeta; }
  }
  $('#ensaldo-txt', f).textContent = incluidas.length
    ? `Es anterior al saldo que pusiste en ${incluidas.map((c) => `${c.nombre} (${fCorta(new Date(c.saldoTs))})`).join(' y ')}.`
    : 'Lo marcaste como incluido en tu saldo.';
  const esCredito = tipo === 'gasto' && resolveCuenta(selCu)?.tipo === 'credito';
  // Aporte entre dos: tu parte sale de tu cuenta y la de la empresa entra directo
  const conAporte = tipo === 'transferencia' && destino?.tipo === 'debito';
  const E = f.elements, aporte2 = conAporte && E.conAporte.checked;
  if (aporte2 && !E.apMonto.value && !E.apMonto.dataset.touched) { // recuerda lo que puso la última vez
    const ult = S.movimientos.filter((x) => x.aporteEmpresa && x.destinoId === destino.id).sort((x, y) => (x.fecha < y.fecha ? 1 : -1))[0];
    if (ult) { E.apMonto.value = ult.aporteEmpresa.monto; if (!E.apMoneda.dataset.touched) E.apMoneda.value = ult.aporteEmpresa.moneda; }
  }
  const aporteTc = aporte2 && E.apMoneda.value !== destino.moneda;
  if (aporteTc && !E.apTc.value && !E.apTc.dataset.touched && S.ajustes.tc) E.apTc.value = S.ajustes.tc;
  if (aporte2) {
    const mio = montoEn({ monto: num(E.monto.value) || 0, moneda, montoCargo: moneda === 'PEN' ? num(E.montoCargo.value) : null }, destino);
    const suyo = aporteEn({ tipo, aporteEmpresa: { monto: num(E.apMonto.value) || 0, moneda: E.apMoneda.value, tc: num(E.apTc.value) } }, destino.moneda);
    const prev = $('#aporte-prev', f), html = mio == null || suyo == null ? '<small class="muted">Escribe el tipo de cambio para ver el total.</small>'
      : [['Tu parte', mio], ['Empresa', suyo], ['Total', mio + suyo]].map(([k, v]) => `<div><span>${k}</span><b>${money(v, destino.moneda)}</b></div>`).join('');
    if (prev.dataset.v !== html) { prev.dataset.v = html; prev.innerHTML = html; } // solo si cambia, para no perder el toque en Guardar
  }
  const show = { aporte: conAporte, aporte2, aporteTc, cargo, destino: esInterno(tipo), categoria: tipo === 'gasto', empresa: tipo === 'gasto', ensaldo, isd: tipo === 'gasto' && esEcuador(origen), cuotas: esCredito, cuotas2: esCredito && f.elements.enCuotas.checked };
  $$('[data-show]', f).forEach((el) => { el.hidden = !show[el.dataset.show]; });
  if (show.cuotas2) {
    const modo = f.elements.cuotaModo.value;
    $$('[data-cm]', f).forEach((el) => { el.hidden = el.dataset.cm !== modo; });
    const P = num(f.elements.monto.value), n = parseInt(f.elements.cuotas.value, 10);
    let cuota = null;
    if (P > 0 && n >= 2) {
      if (modo === 'sin') cuota = P / n;
      else if (modo === 'tea') { const tea = num(f.elements.tea.value); if (tea > 0) cuota = calcCuota(P, n, tea); }
      else { const cm = num(f.elements.cuotaMonto.value); if (cm > 0) cuota = cm; }
    }
    $('#cuota-prev', f).innerHTML = cuota
      ? `<div><span>Cuota al mes</span><b>${money(cuota, moneda)}</b></div><div><span>Total a pagar</span><b>${money(cuota * n, moneda)}</b></div><div><span>Intereses</span><b class="${cuota * n - P > 0.5 ? 'txt-bad' : ''}">${money(Math.max(0, cuota * n - P), moneda)}</b></div>`
      : '<small class="muted">Completa el monto, el número de cuotas y la tasa o la cuota.</small>';
  }
  $('#lbl-cuenta', f).textContent = { gasto: 'Pagado con', ingreso: 'Entra a', pago: 'Pagas desde', transferencia: 'Sale de' }[tipo];
  $('#lbl-monto', f).hidden = !aporte2;
  $('#lbl-destino', f).textContent = tipo === 'transferencia' ? 'Entra a' : 'Tarjeta que pagas';
  $$('.rapida[data-id]', f).forEach((b) => { const on = b.dataset.id === selCu; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const cu = getCuenta(selCu);
  const otra = !!cu && !$(`.rapida[data-id="${CSS.escape(selCu)}"]`, f);
  $('#otra', f).classList.toggle('on', otra);
  $('#otra-nom', f).textContent = otra ? nomCorto(cu) : 'Otra';
  $('#hint-cuenta', f).textContent = cu && cu.tipo === 'billetera' && !cu.asociadaA ? `${cu.nombre} aún no está vinculada a una cuenta: el gasto se registra, pero no descuenta saldo. Vincúlala en Ajustes.` : '';
  const monto = num(f.elements.monto.value);
  const lbl = { gasto: 'gasto', ingreso: 'ingreso', pago: 'pago', transferencia: 'transferencia' }[tipo];
  // Solo si cambia: en iPhone, reescribir el botón justo cuando lo tocas (al cerrarse el teclado) hace que se pierda el toque
  const btn = $('#btn-guardar', f), txt = monto ? `Guardar ${lbl} · ${money(monto, moneda)}` : `Guardar ${lbl}`;
  if (btn.textContent !== txt) btn.textContent = txt;
}
function aplicarDictado(f) {
  syncGuia(f);
  const r = parseDictado(f.elements.dictado.value);
  const libre = (el) => el && !el.dataset.touched;
  const E = f.elements;
  if (libre(E.monto)) E.monto.value = r.monto ?? '';
  if (libre(E.moneda)) E.moneda.value = r.moneda || 'PEN';
  if (libre(E.cuentaId)) E.cuentaId.value = r.cuentaId && [...E.cuentaId.options].some((o) => o.value === r.cuentaId) ? r.cuentaId : '';
  if (libre(E.descripcion)) E.descripcion.value = r.descripcion;
  if (libre(E.categoriaId)) E.categoriaId.value = r.categoriaId || '';
  if (libre(E.fecha)) E.fecha.value = r.fecha || hoyISO();
  if (libre(E.empresa)) E.empresa.checked = r.empresa;
  const box = $('#sugerencia', f);
  if (!f.elements.dictado.value.trim()) { box.hidden = true; return; }
  const cu = getCuenta(E.cuentaId.value), cat = getCat(r.categoriaId);
  const chips = [
    ['Monto', r.monto != null ? money(r.monto, r.moneda || 'PEN') : 'no lo encontré', r.monto != null],
    ['Cuenta', cu ? cu.nombre : r.ambigua ? `¿Cuál ${r.ambigua}?` : 'Por confirmar', !!cu],
    ['Descripción', r.descripcion || '—', !!r.descripcion],
    ['Categoría', cat ? `${cat.nombre} (${r.catFuente})` : 'Por confirmar', !!cat],
  ];
  if (r.fecha && r.fecha !== hoyISO()) chips.push(['Fecha', fCorta(r.fecha), true]);
  if (r.empresa) chips.push(['Empresa', 'Sí, va aparte', true]);
  box.innerHTML = `<div class="sug-title">${ICON.spark} Entendí esto. Revisa y corrige si hace falta</div><div class="sug-chips">${chips.map(([k, v, ok]) => `<span class="sug ${ok ? '' : 'sug-pend'}"><b>${k}:</b>${esc(v)}</span>`).join('')}</div>`;
  box.hidden = false;
}
function guardarMov(f) {
  soltarVoz();
  const E = f.elements;
  const monto = num(E.monto.value);
  if (!monto || monto <= 0) { toast('Escribe un monto mayor a 0'); E.monto.focus(); return; }
  const tipo = E.tipo.value;
  const m = {
    id: E.id.value || uid(), tipo, monto: round2(monto), moneda: E.moneda.value === 'USD' ? 'USD' : 'PEN', montoCargo: null,
    descripcion: E.descripcion.value.trim(), cuentaId: E.cuentaId.value || null,
    destinoId: esInterno(tipo) ? E.destinoId.value || null : null,
    categoriaId: tipo === 'gasto' ? E.categoriaId.value || null : null,
    fecha: E.fecha.value || hoyISO(), empresa: tipo === 'gasto' && E.empresa.checked, nota: E.nota.value.trim(),
  };
  m.aporteEmpresa = null;
  m.enEcuador = !E.enEcuador.closest('[data-show]').hidden && E.enEcuador.checked;
  const mc = num(E.montoCargo.value);
  if (mc && !E.montoCargo.closest('[data-show]').hidden) m.montoCargo = round2(mc);
  m.yaEnSaldo = !E.yaEnSaldo.closest('[data-show]').hidden && E.yaEnSaldo.checked;
  const incluidas = m.yaEnSaldo ? cuentasQueYaLoIncluyen(tipo, m.cuentaId, m.destinoId, m.fecha) : [];
  m.yaEnSaldoIds = incluidas.length ? incluidas.map((c) => c.id) : null;
  m.cuotas = null; m.cuotaMonto = null; m.tea = null; m.cuotaModo = null;
  if (!E.cuotas.closest('[data-show]').hidden) {
    const nc = parseInt(E.cuotas.value, 10);
    if (!(nc >= 2 && nc <= 60)) { toast('Escribe el número de cuotas (2 a 60)'); E.cuotas.focus(); return; }
    m.cuotas = nc;
    m.cuotaModo = E.cuotaModo.value;
    if (m.cuotaModo === 'tea') {
      const tea = num(E.tea.value);
      if (!(tea > 0 && tea < 500)) { toast('Escribe la tasa anual (TEA %)'); E.tea.focus(); return; }
      m.tea = tea; m.cuotaMonto = round2(calcCuota(m.monto, nc, tea));
    } else if (m.cuotaModo === 'cuota') {
      const cm = num(E.cuotaMonto.value);
      if (!(cm > 0)) { toast('Escribe la cuota que te cobran al mes'); E.cuotaMonto.focus(); return; }
      m.cuotaMonto = round2(cm);
    }
  }
  m.fijoId = E.fijoId.value || null;
  if (tipo === 'gasto' && E.repetir && E.repetir.checked) {
    const nf = fijoBase({ descripcion: m.descripcion || getCat(m.categoriaId)?.nombre || 'Gasto fijo', monto: m.monto, moneda: m.moneda, cuentaId: m.cuentaId, categoriaId: m.categoriaId, dia: Number(m.fecha.slice(8, 10)), empresa: m.empresa });
    S.fijos.push(nf);
    m.fijoId = nf.id;
  }
  if (tipo === 'pago' && !m.destinoId) { toast('Elige la tarjeta que pagas'); return; }
  if (tipo === 'transferencia') {
    if (!m.cuentaId || !m.destinoId) { toast(m.cuentaId ? 'Elige a qué cuenta entra' : 'Elige de qué cuenta sale'); return; }
    if ((resolveCuenta(m.cuentaId) || {}).id === m.destinoId) { toast('Elige dos cuentas distintas'); return; }
    if (!E.apMonto.closest('[data-show]').hidden) {
      const am = num(E.apMonto.value), usaTc = !E.apTc.closest('[data-show]').hidden, tc = usaTc ? num(E.apTc.value) : null;
      if (!(am > 0)) { toast('Escribe cuánto pone tu empresa'); E.apMonto.focus(); return; }
      if (usaTc && !(tc > 0)) { toast('Escribe el tipo de cambio de ese día'); E.apTc.focus(); return; }
      m.aporteEmpresa = aporteBase({ monto: round2(am), moneda: E.apMoneda.value, tc });
    }
  }
  const prev = S.movimientos.find((x) => x.id === m.id);
  const antesH = estadoHabitos();
  if (prev) Object.assign(prev, m);
  else S.movimientos.push({ ...m, creado: Date.now(), demo: false });
  save();
  closeSheet(true);
  render();
  if (prev) toast('Cambios guardados');
  else if (!celebrarHabitos(antesH)) celebrar(`${m.tipo === 'ingreso' ? '+' : ''}${money(m.monto, m.moneda)}`, m.empresa ? 'Guardado en la lista de empresa' : { gasto: 'Gasto guardado', ingreso: 'Ingreso guardado', pago: 'Pago registrado', transferencia: `${nombreCuenta(m.cuentaId)} → ${nombreCuenta(m.destinoId)}` }[m.tipo]);
}

/* ----- Cuenta / tarjeta ----- */
function sheetCuenta(c) {
  const nueva = !c;
  c = c || cuentaBase({ id: '', nombre: '', tipo: 'debito', moneda: 'PEN', custom: true });
  const actual = saldoActual(c);
  const e = c.tipo === 'credito' ? estadoTarjeta(c) : null;
  const hijas = nueva ? [] : compartenCon(c);
  const principales = S.cuentas.filter((x) => (x.activa || x.id === c.lineaDe) && x.tipo === 'credito' && x.id !== c.id && !x.lineaDe);
  const ecVig = e && c.ec && e.proximoPago && c.ec.pagoFecha === iso(e.proximoPago);
  const vinculables = S.cuentas.filter((x) => (x.activa || x.id === c.asociadaA) && x.tipo !== 'billetera' && x.id !== c.id);
  const html = `<form data-form="cuenta" class="form" autocomplete="off" novalidate>
    <input type="hidden" name="id" value="${esc(c.id)}">
    ${head(nueva ? 'Nueva cuenta' : esc(c.nombre))}
    <label class="field"><span>Nombre</span><input name="nombre" value="${esc(c.nombre)}" required></label>
    <div class="grid2">
      <label class="field"><span>Tipo</span><select name="tipo">${Object.entries(TIPOS_CUENTA).map(([k, l]) => `<option value="${k}" ${c.tipo === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field"><span>Moneda</span><select name="moneda"><option value="PEN" ${c.moneda === 'PEN' ? 'selected' : ''}>Soles (PEN)</option><option value="USD" ${c.moneda === 'USD' ? 'selected' : ''}>Dólares (USD)</option></select></label>
    </div>
    <div data-tipo="credito"><label class="field"><span>¿Quién paga esta tarjeta?</span><select name="pagador"><option value="yo">Yo</option><option value="empresa" ${c.pagador === 'empresa' ? 'selected' : ''}>Mi empresa</option><option value="ambos" ${c.pagador === 'ambos' ? 'selected' : ''}>Una parte yo y otra mi empresa</option></select>
      <small id="pagador-txt"></small></label></div>
    <div data-tipo="credito" data-mia>${hijas.length
      ? `<div class="banner"><div class="b-ico">${ICON.card}</div><div><b>Límite compartido</b>${hijas.map((x) => esc(x.nombre)).join(', ')} usa el límite de esta tarjeta. Cada una tiene su propia deuda y estado de cuenta; el cupo disponible se calcula con la deuda de ambas.</div></div>`
      : `<label class="field"><span>Límite de crédito</span><select name="lineaDe"><option value="">Propio de esta tarjeta</option>${principales.map((x) => `<option value="${x.id}" ${c.lineaDe === x.id ? 'selected' : ''}>Comparte límite con ${esc(x.nombre)}</option>`).join('')}</select>
        <small>Si dos tarjetas comparten la línea de crédito (como tus Diners), elige con cuál. Cada una sigue con su propia deuda; solo el límite es común.</small></label>`}</div>
    <div data-tipo="credito,debito,efectivo" data-mia><label class="field"><span data-lbl-saldo>${c.tipo === 'credito' ? 'Deuda total actual' : 'Saldo actual'}</span><input name="saldo" inputmode="decimal" placeholder="Sin cargar" value="${actual ?? ''}">
      <small>Lo que escribas queda como punto de partida. Lo que registres después se suma o resta solo.</small></label></div>
    <div data-tipo="debito,efectivo"><label class="switch"><input type="checkbox" name="ahorro" ${esAhorro(c) ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Es una cuenta de ahorro</b><small>No la cuento como dinero disponible para pagar tarjetas.${S.planes.some((p) => p.modo === 'cuenta' && p.cuentaId === c.id) ? ' Mide una de tus metas, así que siempre es ahorro.' : ''}</small></span></label></div>
    <div data-tipo="credito,debito"><label class="switch"><input type="checkbox" name="isd" ${esEcuador(c) ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Es de un banco de Ecuador</b><small>Sumo lo que compras con ella para avisarte del ISD.</small></span></label></div>
    <div data-tipo="credito" class="form">
      <div class="form" data-mia>
      <div class="grid2">
        <label class="field" data-limite-propio><span>Límite${hijas.length ? ' (compartido)' : ''}</span><input name="limite" inputmode="decimal" value="${c.limite ?? ''}"></label>
        <label class="field"><span>Pago mínimo habitual</span><input name="minimo" inputmode="decimal" value="${c.minimo ?? ''}"></label>
        <label class="field"><span>Día de corte</span><input name="diaCorte" inputmode="numeric" placeholder="1–31" value="${c.diaCorte ?? ''}"></label>
        <label class="field"><span>Día de pago</span><input name="diaPago" inputmode="numeric" placeholder="1–31" value="${c.diaPago ?? ''}"></label>
      </div>
      <label class="field" data-limite-propio><span>…o escribe el cupo disponible de hoy${hijas.length ? ' (de ambas tarjetas)' : ''}</span><input name="cupoHoy" inputmode="decimal" placeholder="Lo que te dice el banco"><small>Si no sabes el límite, escribe el cupo que te muestra el banco y yo calculo el límite.${hijas.length ? ` Carga antes la deuda de ${hijas.map((x) => esc(x.nombre)).join(', ')}.` : ''}</small></label>
      <label class="switch"><input type="checkbox" name="compraPEN" ${c.compraPEN ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Compro en soles, me cargan en dólares</b><small>Como en Diners: podrás guardar los dos montos.</small></span></label>
      <div class="form-section">Estado de cuenta ${e && e.proximoPago ? `· pago del ${fCorta(e.proximoPago)}` : ''}</div>
      <div class="grid2">
        <label class="field"><span data-lbl-ec>Monto a pagar</span><input name="ecMonto" inputmode="decimal" placeholder="Opcional" value="${ecVig && c.ec.monto != null ? c.ec.monto : ''}"></label>
        <label class="field"><span>Pago mínimo</span><input name="ecMinimo" inputmode="decimal" placeholder="Opcional" value="${ecVig && c.ec.minimo != null ? c.ec.minimo : ''}"></label>
      </div>
      <label class="field" data-ambos><span>De ese total, paga tu empresa</span><input name="ecEmpresa" inputmode="decimal" placeholder="Opcional" value="${ecVig && c.ec.empresa != null ? c.ec.empresa : ''}"><small>Si lo dejas vacío, resto los gastos de esta tarjeta que marcaste como pagados por la empresa.</small></label>
      <small class="hint">Si dejas vacío el ${c.pagador === 'ambos' ? 'total' : 'monto'}, la app estima tu pago con los consumos que registras.</small>
      </div>
    </div>
    <div data-tipo="billetera" class="form">
      <label class="field"><span>¿De qué cuenta sale el dinero?</span><select name="asociadaA"><option value="">Sin vincular</option>${vinculables.map((x) => `<option value="${x.id}" ${c.asociadaA === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select>
        <small>Si cambias de banco (por ejemplo, de BBVA a Banbif), agrega esa cuenta y elígela aquí.</small></label>
      <label class="field"><span>Banco asociado (texto)</span><input name="asociadaTexto" value="${esc(c.asociadaTexto)}" placeholder="BBVA, BCP, Banbif…"></label>
    </div>
    <label class="field"><span>Últimos 4 dígitos (opcional)</span><input name="ultimos4" inputmode="numeric" maxlength="4" pattern="\\d{4}" value="${esc(c.ultimos4)}" placeholder="1234"><small>Nunca escribas el número completo de la tarjeta.</small></label>
    <label class="field"><span>Nota</span><input name="nota" value="${esc(c.nota)}"></label>
    ${c.activa ? '' : '<label class="switch"><input type="checkbox" name="activa"><span class="switch-ui"></span><span class="switch-txt"><b>Volver a mostrarla en la app</b><small>La quitaste. Actívalo y guarda para usarla otra vez.</small></span></label>'}
    <div class="sheet-actions"><button class="btn btn-primary btn-xl" type="submit">Guardar</button>
    ${!nueva && c.activa ? `<button type="button" class="btn btn-danger" data-action="borrar-cuenta" data-id="${c.id}">Quitar esta ${c.tipo === 'credito' ? 'tarjeta' : 'cuenta'}</button>` : ''}</div>
  </form>`;
  openSheet(html, (root) => {
    const f = $('form', root);
    const sync = () => {
      const t = f.elements.tipo.value;
      const hija = t === 'credito' && f.elements.lineaDe && f.elements.lineaDe.value;
      $$('[data-tipo]', f).forEach((el) => { el.hidden = !el.dataset.tipo.split(',').includes(t); });
      $$('[data-limite-propio]', f).forEach((el) => { el.hidden = !!hija; });
      const paga = t === 'credito' ? f.elements.pagador.value : 'yo';
      if (paga === 'empresa') $$('[data-mia]', f).forEach((el) => { el.hidden = true; });
      else $$('[data-mia]:not([data-tipo])', f).forEach((el) => { el.hidden = false; });
      $$('[data-ambos]', f).forEach((el) => { el.hidden = paga !== 'ambos'; });
      $('#pagador-txt', f).textContent = { yo: 'Toda la deuda de esta tarjeta es tuya.', empresa: 'Sus gastos van a la lista de empresa. No cuenta en tus deudas ni en tus próximos pagos.', ambos: 'Escribe abajo el total del banco y cuánto pone tu empresa. Yo te muestro solo tu parte.' }[paga];
      $('[data-lbl-ec]', f).textContent = paga === 'ambos' ? 'Total del banco' : 'Monto a pagar';
      $('[data-lbl-saldo]', f).textContent = t !== 'credito' ? 'Saldo actual' : paga === 'ambos' ? 'Tu deuda actual (sin la parte de tu empresa)' : 'Deuda total actual';
    };
    sync();
    f.addEventListener('change', sync);
    f.addEventListener('input', () => { sheetDirty = true; });
  });
}
let avisoCuenta = '';
function guardarCuenta(f) {
  const E = f.elements;
  const nombre = E.nombre.value.trim();
  if (!nombre) { toast('Escribe un nombre'); return; }
  const pagador = E.tipo.value === 'credito' && E.pagador.value !== 'yo' ? E.pagador.value : null;
  const ecEmp = pagador === 'ambos' ? num(E.ecEmpresa.value) : null;
  if (ecEmp != null) {
    const tot = num(E.ecMonto.value);
    if (tot == null) { toast('Escribe también el total del banco'); E.ecMonto.focus(); return; }
    if (ecEmp < 0 || ecEmp > tot) { toast('Lo de tu empresa no puede pasar del total del banco'); E.ecEmpresa.focus(); return; }
  }
  let c = getCuenta(E.id.value);
  const nueva = !c;
  if (nueva) { c = cuentaBase({ id: `${norm(nombre).replace(/[^a-z0-9]+/g, '-').slice(0, 20)}-${uid().slice(-4)}`, nombre, custom: true }); }
  const antes = saldoActual(c);
  c.nombre = nombre;
  c.tipo = E.tipo.value;
  c.moneda = E.moneda.value === 'USD' ? 'USD' : 'PEN';
  c.pagador = pagador;
  const dia = (v) => { const n = parseInt(v, 10); return n >= 1 && n <= 31 ? n : null; };
  c.lineaDe = c.tipo === 'credito' && E.lineaDe && E.lineaDe.value && E.lineaDe.value !== c.id ? E.lineaDe.value : null;
  const hija = !!c.lineaDe;
  if (c.tipo === 'credito') {
    if (!hija) c.limite = num(E.limite.value);
    c.minimo = num(E.minimo.value);
    c.diaCorte = dia(E.diaCorte.value);
    c.diaPago = dia(E.diaPago.value);
    c.compraPEN = E.compraPEN.checked;
  }
  c.ahorro = (c.tipo === 'debito' || c.tipo === 'efectivo') && E.ahorro.checked;
  c.isd = c.tipo === 'credito' || c.tipo === 'debito' ? E.isd.checked : null;
  if (c.tipo === 'billetera') { c.asociadaA = E.asociadaA.value || null; c.asociadaTexto = E.asociadaTexto.value.trim(); c.saldo = null; c.saldoTs = null; }
  else {
    const s = num(E.saldo.value);
    if (s == null) { c.saldo = null; c.saldoTs = null; }
    else if (antes == null || round2(s) !== round2(antes)) { c.saldo = round2(s); c.saldoTs = Date.now(); }
  }
  const u4 = E.ultimos4.value.replace(/\D/g, '');
  if (u4 && u4.length !== 4) { toast('Solo los últimos 4 dígitos'); return; }
  c.ultimos4 = u4;
  c.nota = E.nota.value.trim();
  if (E.activa) c.activa = E.activa.checked;
  if (c.tipo === 'credito' && !hija) {
    const cupoHoy = num(E.cupoHoy.value);
    if (cupoHoy != null) {
      const sinDeuda = [c, ...compartenCon(c)].filter((m) => saldoActual(m) == null);
      const deudaLinea = [c, ...compartenCon(c)].reduce((t, m) => t + (saldoActual(m) || 0), 0);
      c.limite = round2(cupoHoy + deudaLinea);
      if (sinDeuda.length) avisoCuenta = `Guardado. Falta la deuda de ${sinDeuda.map((m) => m.nombre).join(', ')}: escribe el cupo otra vez después`;
    }
  }
  if (c.tipo === 'credito') {
    const ecM = num(E.ecMonto.value), ecMin = num(E.ecMinimo.value);
    const prox = estadoTarjeta(c).proximoPago;
    if (ecM != null || ecMin != null) {
      if (prox) ponerEC(c, { monto: ecM != null ? round2(ecM) : null, minimo: ecMin != null ? round2(ecMin) : null, empresa: ecEmp != null ? round2(ecEmp) : null, pagoFecha: iso(prox) });
      else avisoCuenta = 'Agrega día de corte y de pago para usar el estado de cuenta';
    } else if (c.ec && prox && c.ec.pagoFecha === iso(prox)) c.ec = null; // lo borraste; el de un mes anterior se conserva
  }
  if (nueva) S.cuentas.push(c);
  save(); closeSheet(true); render(); toast(avisoCuenta || 'Cuenta guardada'); avisoCuenta = '';
}

/* ----- Categoría ----- */
function sheetCat(c) {
  const nueva = !c;
  c = c || { id: '', nombre: '', nivel: 'moderado', presupuesto: null };
  openSheet(`<form data-form="cat" class="form" novalidate><input type="hidden" name="id" value="${esc(c.id)}">
    ${head(nueva ? 'Nueva categoría' : 'Editar categoría')}
    <label class="field"><span>Nombre</span><input name="nombre" value="${esc(c.nombre)}"></label>
    <div class="field"><span>¿Qué tan necesaria es?</span><div class="choices">${['necesario', 'moderado', 'prescindible'].map((k) => `<label class="choice choice-txt ${c.nivel === k ? 'on' : ''}"><input type="radio" name="nivel" value="${k}" ${c.nivel === k ? 'checked' : ''} hidden><i class="dot dot-${k}"></i>&nbsp;${NIVELES[k].nombre}</label>`).join('')}</div>
      <small>Verde = necesario · Amarillo = moderado · Rojo = prescindible</small></div>
    <label class="field"><span>🎯 Presupuesto al mes (opcional)</span><input name="presupuesto" inputmode="decimal" placeholder="Ej: 300" value="${c.presupuesto ?? ''}"><small>Te aviso cuando llegues al 80 % y te digo cuánto te queda por día.</small></label>
    <div class="sheet-actions"><button class="btn btn-primary btn-xl" type="submit">Guardar</button>${nueva ? '' : `<button type="button" class="btn btn-danger" data-action="borrar-cat" data-id="${c.id}">Borrar categoría</button>`}</div></form>`,
  (root) => { const f = $('form', root); f.addEventListener('change', () => $$('.choice', f).forEach((l) => l.classList.toggle('on', $('input', l).checked))); });
}
function guardarCat(f) {
  const E = f.elements;
  const nombre = E.nombre.value.trim();
  if (!nombre) { toast('Escribe un nombre'); return; }
  const nivel = (f.querySelector('input[name=nivel]:checked') || {}).value || 'moderado';
  const c = getCat(E.id.value);
  const pr = num(E.presupuesto.value);
  const presupuesto = pr && pr > 0 ? round2(pr) : null;
  if (c) Object.assign(c, { nombre, nivel, presupuesto }); else S.categorias.push({ id: uid(), nombre, nivel, presupuesto });
  save(); closeSheet(true); render(); toast('Categoría guardada');
}

/* ----- ISD ----- */
function sheetISD(anio) {
  const r = isdAnio(anio);
  const cards = S.cuentas.filter((c) => c.activa && esEcuador(c)).map((c) => esc(c.nombre)).join(', ');
  const filas = [...r.porCuenta].sort((a, b) => b[1] - a[1]).map(([id, v]) => `<div class="row"><div class="row-main"><div class="row-title">${esc(nombreCuenta(id))}</div></div><div class="row-end">${money(v, 'USD')}</div></div>`).join('');
  const notas = [
    r.estimado ? 'Aproximado: las compras en soles sin monto en dólares usan tu tipo de cambio.' : '',
    r.sinConvertir ? `Falta tu tipo de cambio: ${plural(r.sinConvertir, 'compra en soles no se suma', 'compras en soles no se suman')}.` : '',
    r.anio > ISD.hasta ? `Uso el monto de ${ISD.hasta}: confirma en el SRI el de ${r.anio}.` : '',
  ].filter(Boolean).join(' ');
  openSheet(`<form data-form="isd" class="form" autocomplete="off" novalidate><input type="hidden" name="anio" value="${r.anio}">
    ${head(`Tarjetas de Ecuador · ${r.anio}`)}
    <div><div class="goal-nums"><span class="big">${money(r.total, 'USD')}</span><span class="of">de ${money(ISD.exento, 'USD')}</span></div>${isdBarra(r)}<div class="isd-estado">${isdEstado(r)}</div></div>
    ${filas ? `<div class="list">${filas}</div>` : ''}
    <label class="field"><span>¿Compraste algo que no está en Zafiro? (US$)</span><input name="previo" inputmode="decimal" placeholder="0.00" value="${S.ajustes.isdPrevio?.[r.anio] ?? ''}">
      <small>Por ejemplo, lo de ${r.anio} antes de usar la app. Está en tus estados de cuenta.</small></label>
    ${notas ? `<small class="hint">${notas}</small>` : ''}
    <details class="mas"><summary>¿Qué es este impuesto (ISD)?</summary>
      <p>Ecuador cobra ${pct(ISD.tasa)} por lo que gastas o retiras fuera del país con tus tarjetas ecuatorianas, pero solo por lo que pase de ${money(ISD.exento, 'USD')} al año entre todas.</p>
      <p>Si te pasas y tu banco no lo cobró, se declara en abril de ${r.anio + 1}.</p>
      <p>Sumo: ${cards || 'ninguna tarjeta todavía'}. Para cambiarlo, abre la tarjeta y usa «Es de un banco de Ecuador».</p>
      <p>Es un estimado; el valor oficial lo dan tu banco y el SRI.</p></details>
    <div class="guardar-fijo"><button class="btn btn-primary btn-xl" type="submit">Guardar</button></div></form>`, (root) => {
    $('form', root).addEventListener('input', () => { sheetDirty = true; });
  });
}
function guardarISD(f) {
  const v = num(f.elements.previo.value);
  if (v != null && v < 0) { toast('Escribe un monto mayor o igual a 0'); return; }
  const previo = { ...(S.ajustes.isdPrevio || {}) };
  if (v) previo[f.elements.anio.value] = round2(v); else delete previo[f.elements.anio.value];
  S.ajustes.isdPrevio = previo;
  save(); closeSheet(true); render(); toast('Guardado');
}

/* ----- Planes ----- */
function sheetPlan(p) {
  const nuevo = !p;
  p = p || planBase({ id: '', nombre: '', icono: '🎯', modo: 'manual' });
  openSheet(`<form data-form="plan" class="form" novalidate><input type="hidden" name="id" value="${esc(p.id)}"><input type="hidden" name="icono" value="${esc(p.icono)}">
    ${head(nuevo ? 'Nuevo plan de ahorro' : 'Editar plan')}
    <div class="field"><span>Ícono</span><div class="choices">${[...new Set([p.icono, ...ICONOS_PLAN])].map((i) => `<button type="button" class="choice ${i === p.icono ? 'on' : ''}" data-action="plan-icono" data-v="${esc(i)}">${esc(i)}</button>`).join('')}</div></div>
    <label class="field"><span>Nombre</span><input name="nombre" value="${esc(p.nombre)}" placeholder="Ej: Viaje, Auto, Fondo de emergencia"></label>
    <label class="field"><span>Motivo (¿para qué?)</span><textarea name="motivo" placeholder="Escribe tu motivo">${esc(p.motivo)}</textarea></label>
    <label class="field"><span>Meta (S/)</span><input name="meta" inputmode="decimal" value="${p.meta ?? ''}"></label>
    <div class="field"><span>¿Cómo se mide lo ahorrado?</span>
      <select name="modo"><option value="manual" ${p.modo === 'manual' ? 'selected' : ''}>Con mis aportes manuales</option><option value="neto" ${p.modo === 'neto' ? 'selected' : ''}>Con mi saldo de ahorro neto</option><option value="cuenta" ${p.modo === 'cuenta' ? 'selected' : ''}>Con el saldo de una cuenta</option></select></div>
    <label class="field" data-modo="cuenta"><span>¿Qué cuenta?</span><select name="cuentaId"><option value="">Elige la cuenta</option>${S.cuentas.filter((c) => c.activa && (c.tipo === 'debito' || c.tipo === 'efectivo')).map((c) => `<option value="${c.id}" ${p.cuentaId === c.id ? 'selected' : ''}>${esc(c.nombre)}${c.ultimos4 ? ` •${esc(c.ultimos4)}` : ''}</option>`).join('')}</select><small>Lo que depositas ahí es ahorro, no gasto. La meta avanza sola con el saldo de esa cuenta.</small></label>
    <label class="field" data-modo="manual"><span>Ya ahorrado (S/)</span><input name="ahorrado" inputmode="decimal" value="${p.ahorrado ?? 0}"></label>
    <label class="field"><span>¿Cuánto de tu ahorro va aquí al mes? (S/, opcional)</span><input name="aporte" inputmode="decimal" placeholder="Reparto automático" value="${p.aporte ?? ''}"><small>Si lo dejas vacío, reparto tu ahorro mensual en partes iguales entre tus metas pendientes.</small></label>
    <label class="field"><span>Fecha objetivo (opcional)</span><input type="date" name="fechaObjetivo" min="${hoyISO()}" value="${esc(p.fechaObjetivo || '')}"></label>
    <div class="sheet-actions"><button class="btn btn-primary btn-xl" type="submit">Guardar plan</button>${nuevo ? '' : `<button type="button" class="btn btn-danger" data-action="borrar-plan" data-id="${p.id}">Borrar plan</button>`}</div></form>`,
  (root) => {
    const f = $('form', root);
    const sync = () => { $$('[data-modo]', f).forEach((el) => { el.hidden = el.dataset.modo !== f.elements.modo.value; }); };
    sync(); f.addEventListener('change', sync); f.addEventListener('input', () => { sheetDirty = true; });
  });
}
function guardarPlan(f) {
  const E = f.elements;
  const nombre = E.nombre.value.trim();
  const meta = num(E.meta.value);
  if (!nombre) { toast('Escribe un nombre'); return; }
  if (!meta || meta <= 0) { toast('Escribe la meta'); return; }
  if (E.modo.value === 'cuenta' && !E.cuentaId.value) { toast('Elige la cuenta'); return; }
  const datos = { cuentaId: E.modo.value === 'cuenta' ? E.cuentaId.value : null, nombre, motivo: E.motivo.value.trim(), icono: E.icono.value, meta: round2(meta), modo: E.modo.value, ahorrado: round2(num(E.ahorrado.value) || 0), aporte: num(E.aporte.value) != null ? Math.max(0, round2(num(E.aporte.value))) : null, fechaObjetivo: E.fechaObjetivo.value || null };
  const p = getPlan(E.id.value);
  const antes = p ? metaCumplida(p) : false;
  if (p) Object.assign(p, datos); else S.planes.push(planBase(datos));
  save(); closeSheet(true); render();
  const ahora = metaCumplida(p || S.planes[S.planes.length - 1]);
  if (ahora && !antes) { lluviaGemas(); celebrar('¡Meta cumplida!', datos.nombre); } else toast('Plan guardado');
}
function sheetAporte(p, signo) {
  openSheet(`<form data-form="aporte" class="form" novalidate><input type="hidden" name="id" value="${p.id}"><input type="hidden" name="signo" value="${signo}">
    ${head(`${signo > 0 ? 'Aportar a' : 'Retirar de'} ${esc(p.nombre)}`)}
    <div class="monto-box"><span class="monto-cur">S/</span><input name="monto" class="monto-input" inputmode="decimal" placeholder="0.00"></div>
    <div class="sheet-actions"><button class="btn btn-primary btn-xl" type="submit">${signo > 0 ? 'Aportar' : 'Retirar'}</button></div></form>`);
}
function guardarAporte(f) {
  const p = getPlan(f.elements.id.value);
  const v = num(f.elements.monto.value);
  if (!p || !v || v <= 0) { toast('Escribe un monto'); return; }
  const antes = metaCumplida(p);
  p.ahorrado = Math.max(0, round2((Number(p.ahorrado) || 0) + v * Number(f.elements.signo.value)));
  save(); closeSheet(true); render();
  if (metaCumplida(p) && !antes) { lluviaGemas(); celebrar('¡Meta cumplida!', p.nombre); }
  else celebrar(`${Number(f.elements.signo.value) > 0 ? '+' : '−'}${money(v)}`, `${p.nombre}: ${pct(infoPlan(p).prog)} de la meta`);
}

/* ----- Gasto fijo ----- */
function sheetFijo(f) {
  const nuevo = !f;
  f = f || fijoBase({ id: '' });
  openSheet(`<form data-form="fijo" class="form" novalidate><input type="hidden" name="id" value="${esc(f.id)}">
    ${head(nuevo ? 'Nuevo gasto fijo' : 'Editar gasto fijo')}
    <label class="field"><span>¿Qué pagas?</span><input name="descripcion" value="${esc(f.descripcion)}" placeholder="Ej: alquiler, internet, Netflix"></label>
    <div class="grid2">
      <label class="field"><span>Monto al mes</span><input name="monto" inputmode="decimal" placeholder="0.00" value="${f.monto ?? ''}"></label>
      <label class="field"><span>Moneda</span><select name="moneda"><option value="PEN" ${f.moneda === 'PEN' ? 'selected' : ''}>Soles</option><option value="USD" ${f.moneda === 'USD' ? 'selected' : ''}>Dólares</option></select></label>
    </div>
    <label class="field"><span>Día del mes en que lo pagas</span><input name="dia" inputmode="numeric" placeholder="1–31" value="${f.dia ?? ''}"><small>Si el mes tiene menos días, uso el último.</small></label>
    <label class="field"><span>Se paga con</span><select name="cuentaId">${opcionesCuenta(f.cuentaId, 'gasto')}</select></label>
    <label class="field"><span>Categoría</span><select name="categoriaId">${opcionesCategoria(f.categoriaId)}</select></label>
    <label class="switch"><input type="checkbox" name="activo" ${f.activo ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Activo</b><small>Apágalo para pausarlo sin borrarlo.</small></span></label>
    <label class="switch"><input type="checkbox" name="empresa" ${f.empresa ? 'checked' : ''}><span class="switch-ui"></span><span class="switch-txt"><b>Lo paga mi empresa</b><small>No suma a tus gastos fijos ni a tus próximos pagos.</small></span></label>
    <div class="sheet-actions"><button class="btn btn-primary btn-xl" type="submit">Guardar</button>${nuevo ? '' : `<button type="button" class="btn btn-danger" data-action="borrar-fijo" data-id="${f.id}">Borrar gasto fijo</button>`}</div></form>`,
  (root) => { $('form', root).addEventListener('input', () => { sheetDirty = true; }); });
}
function guardarFijo(fm) {
  const E = fm.elements;
  const descripcion = E.descripcion.value.trim();
  const monto = num(E.monto.value);
  const dia = parseInt(E.dia.value, 10);
  if (!descripcion) { toast('Escribe qué pagas'); return; }
  if (!monto || monto <= 0) { toast('Escribe el monto'); return; }
  if (!(dia >= 1 && dia <= 31)) { toast('El día debe estar entre 1 y 31'); return; }
  const datos = { descripcion, monto: round2(monto), moneda: E.moneda.value, dia, cuentaId: E.cuentaId.value || null, categoriaId: E.categoriaId.value || null, activo: E.activo.checked, empresa: E.empresa.checked };
  const f = getFijo(E.id.value);
  if (f) Object.assign(f, datos); else S.fijos.push(fijoBase(datos));
  save(); closeSheet(true); render(); toast('Gasto fijo guardado');
}

/* ----- Siri ----- */
function urlApp() { return location.origin + location.pathname.replace(/index\.html$/, ''); }
function sheetSiri() {
  const base = urlApp().replace(/^https?:\/\//, '');
  const paso = (n, t) => `<div class="row"><div class="ico">${n}</div><div class="row-main" style="white-space:normal"><div class="row-sub" style="white-space:normal;color:var(--text)">${t}</div></div></div>`;
  openSheet(`<div class="form">${head('Registrar gastos con Siri')}
    <div class="banner"><div class="b-ico">${ICON.mic}</div><div><b>Así funciona</b>Dices «Oye Siri, Gasto», dictas «almuerzo 12 soles Yape» y Zafiro se abre con todo lleno. Tú revisas y guardas.</div></div>
    <div class="form-section">Crear el atajo (una sola vez)</div>
    <div class="list">
      ${paso(1, 'Abre la app <b>Atajos</b> y toca <b>+</b>.')}
      ${paso(2, 'Agrega la acción <b>Dictar texto</b> (idioma: Español).')}
      ${paso(3, 'Agrega <b>Codificar URL</b> (usa el texto dictado).')}
      ${paso(4, `Agrega <b>URL</b> y escribe:<br><code class="code">webapp://${esc(base)}?gasto=</code> y al final inserta la variable <b>Texto codificado</b>.`)}
      ${paso(5, 'Agrega <b>Abrir URLs</b>.')}
      ${paso(6, 'Ponle de nombre <b>Gasto</b>. Listo: di «Oye Siri, Gasto».')}
    </div>
    <button type="button" class="btn btn-block" data-action="copiar-texto" data-texto="webapp://${esc(base)}?gasto=">📋 Copiar la dirección del paso 4</button>
    <div class="form-section">Si se abre Safari en vez de Zafiro</div>
    <div class="card-note" style="margin-top:0">Apple no garantiza que un atajo abra apps web. Si te pasa, usa este plan B (también es rápido):</div>
    <div class="list">
      ${paso('B1', 'En el atajo, cambia los pasos 3, 4 y 5 por <b>Copiar al portapapeles</b>.')}
      ${paso('B2', 'Activa arriba en Ajustes <b>«Al abrir, ir directo a + Gasto»</b>.')}
      ${paso('B3', 'Di «Oye Siri, Gasto», dicta, abre Zafiro y toca <b>📋 Pegar</b>.')}
    </div>
    <div class="card-note">Si un atajo abre Safari, Zafiro no guarda nada ahí: te avisa y te deja copiar el texto, porque tus datos viven en la app instalada.</div>
  </div>`);
}

/* ----- Parámetros ----- */
function sheetParam() {
  const a = S.ajustes;
  openSheet(`<form data-form="param" class="form" novalidate>${head('Parámetros')}
    <label class="field"><span>Tipo de cambio (S/ por US$ 1)</span><input name="tc" inputmode="decimal" placeholder="Ej: el de tu banco hoy" value="${a.tc ?? ''}"><small>Lo escribes tú. Se usa para sumar lo que está en dólares (estimado). Si lo cambias, lo que ya registraste conserva el tipo de cambio anterior.</small></label>
    <label class="field"><span>Ahorro mensual (S/)</span><input name="ahorroMensual" inputmode="decimal" value="${a.ahorroMensual ?? ''}"></label>
    <label class="field"><span>Presupuesto de gasto mensual (S/, opcional)</span><input name="presupuesto" inputmode="decimal" value="${a.presupuesto ?? ''}"></label>
    <label class="field"><span>Gasto hormiga: hasta (S/)</span><input name="umbralHormiga" inputmode="decimal" value="${a.umbralHormiga ?? 20}"><small>Los gastos de este monto o menos se cuentan como “hormiga”.</small></label>
    <div class="sheet-actions"><button class="btn btn-primary btn-xl" type="submit">Guardar</button></div></form>`);
}
function guardarParam(f) {
  const E = f.elements;
  const tc = num(E.tc.value);
  if (tc != null && (tc < 1 || tc > 20)) { toast('Revisa el tipo de cambio'); return; }
  cambiarTC(tc);
  S.ajustes.ahorroMensual = num(E.ahorroMensual.value);
  S.ajustes.presupuesto = num(E.presupuesto.value);
  S.ajustes.umbralHormiga = num(E.umbralHormiga.value) || 20;
  save(); closeSheet(true); render(); toast('Parámetros guardados');
}

/* ---------------- Respaldo ---------------- */
function csvMovs() {
  const q = (v) => { const s = v == null ? '' : String(v); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const cols = ['fecha', 'tipo', 'descripcion', 'monto', 'moneda', 'monto_cargo_usd', 'cuenta', 'cuenta_destino', 'categoria', 'nivel', 'pagado_por_empresa', 'nota', 'aporte_empresa', 'aporte_moneda', 'aporte_tc'];
  const rows = [...S.movimientos].sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).map((m) => {
    const cat = getCat(m.categoriaId);
    return [m.fecha, m.tipo, m.descripcion, m.monto.toFixed(2), m.moneda, m.montoCargo != null ? m.montoCargo.toFixed(2) : '', nombreCuenta(m.cuentaId) || 'Por confirmar', nombreCuenta(m.destinoId) || '', m.tipo === 'gasto' ? (cat ? cat.nombre : 'Por confirmar') : '', cat ? NIVELES[cat.nivel].nombre : '', m.empresa ? 'si' : 'no', m.nota, m.aporteEmpresa ? m.aporteEmpresa.monto.toFixed(2) : '', m.aporteEmpresa?.moneda || '', m.aporteEmpresa?.tc || ''].map(q).join(',');
  });
  return [cols.join(','), ...rows].join('\n');
}
function descargar(files) {
  files.forEach((file, i) => setTimeout(() => {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, i * 600));
}
function marcarExport() { S.ajustes.ultimaExportacion = Date.now(); save(); render(); toast('Respaldo listo ✓'); }
async function exportar() {
  if (resumenDatos(S).vacio) {
    alert('Aquí no hay datos para respaldar: no hay saldos, movimientos ni gastos fijos.\n\nSi tus datos están en otro ícono de Zafiro (o en Safari), abre ese y exporta desde ahí.');
    return;
  }
  const fecha = hoyISO();
  const data = { app: 'zafiro', version: 1, exportado: new Date().toISOString(), ...S };
  const files = [
    new File([JSON.stringify(data, null, 2)], `zafiro-respaldo-${fecha}.json`, { type: 'application/json' }),
    new File([`﻿${csvMovs()}`], `zafiro-movimientos-${fecha}.csv`, { type: 'text/csv' }),
  ];
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, title: 'Respaldo Zafiro' }); marcarExport(); }
    catch (e) { if (e && e.name === 'AbortError') toast('Respaldo cancelado'); else { descargar(files); marcarExport(); } }
  } else { descargar(files); marcarExport(); }
}
function importarArchivo(file) {
  const rd = new FileReader();
  rd.onload = () => {
    let data;
    try { data = JSON.parse(rd.result); } catch { toast('Ese archivo no es un respaldo válido'); return; }
    if (data && data.app === 'zafiro-movimientos' && (Array.isArray(data.movimientos) || (data.cuentas && typeof data.cuentas === 'object'))) { sheetAgregar(data); return; }
    if (!data || data.app !== 'zafiro' || !Array.isArray(data.cuentas)) { toast('Ese archivo no es un respaldo de Zafiro'); return; }
    const r = resumenDatos(data);
    const cuando = data.exportado ? `${fMedia(new Date(data.exportado))}, ${new Date(data.exportado).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}` : 'sin fecha';
    if (r.vacio) {
      alert(`Este respaldo está VACÍO (exportado el ${cuando}).\n\nNo tiene saldos, movimientos ni gastos fijos, así que no lo importé.\n\nSuele pasar cuando se exporta desde Safari o desde un ícono nuevo, y no desde el ícono donde cargaste tus datos. Abre la app donde ves tus datos, exporta de nuevo y vuelve a importar.`);
      return;
    }
    if (!confirm(`Respaldo del ${cuando}:\n• ${r.texto}\n\nEsto REEMPLAZA los datos actuales de esta app. ¿Continuar?`)) return;
    S = normalizar(data);
    save(); ui.tab = 'inicio'; render(); window.scrollTo(0, 0);
    toast(`Restaurado ✓ ${resumenDatos(S).texto}`);
  };
  rd.readAsText(file);
}

// Cuántos datos tiene un estado (la app o un respaldo): sirve para ver dónde viven tus datos
function resumenDatos(d) {
  const cuentas = (d.cuentas || []).filter((c) => c && c.saldo != null).length;
  const movs = (d.movimientos || []).filter((m) => m && !m.demo).length;
  const fijos = (d.fijos || []).filter((f) => f && !f.demo).length;
  const planes = (d.planes || []).filter((p) => p && !p.demo && p.id !== 'departamento').length;
  return {
    cuentas, movs, fijos, planes,
    vacio: !cuentas && !movs && !fijos && !planes,
    texto: `${plural(cuentas, 'cuenta con saldo', 'cuentas con saldo')} · ${plural(movs, 'movimiento', 'movimientos')} · ${plural(fijos, 'gasto fijo', 'gastos fijos')}${planes ? ` · ${plural(planes, 'plan', 'planes')}` : ''}`,
  };
}

/* ----- Agregar movimientos desde un archivo (ej. armado desde capturas del banco) ----- */
let porAgregar = [];
let cuentasPorAgregar = [];
// Datos de tarjetas y cuentas que trae el archivo (saldo/deuda de hoy, línea, corte, pago, estado de cuenta)
function leerCuentasArchivo(data) {
  const out = [];
  for (const [id, v] of Object.entries(data.cuentas || {})) {
    if (!v || typeof v !== 'object') continue;
    const c = getCuenta(id);
    const nueva = !c && v.nueva && String(v.nombre || '').trim();
    if (!c && !nueva) continue;
    const x = {};
    for (const k of ['saldo', 'limite']) if (num(v[k]) != null) x[k] = round2(num(v[k]));
    for (const k of ['diaCorte', 'diaPago']) { const d = Math.round(num(v[k]) || 0); if (d >= 1 && d <= 31) x[k] = d; }
    if (v.ultimos4 != null) { const u = String(v.ultimos4).replace(/\D/g, '').slice(-4); if (u) x.ultimos4 = u; }
    if (v.ec && /^\d{4}-\d{2}-\d{2}$/.test(String(v.ec.pagoFecha))) x.ec = { monto: num(v.ec.monto) != null ? round2(num(v.ec.monto)) : null, minimo: num(v.ec.minimo) != null ? round2(num(v.ec.minimo)) : null, pagoFecha: String(v.ec.pagoFecha) };
    if (v.nota) x.nota = String(v.nota).slice(0, 200);
    const base = c || { nombre: String(v.nombre).trim().slice(0, 40), tipo: ['debito', 'credito', 'efectivo'].includes(v.tipo) ? v.tipo : 'debito', moneda: v.moneda === 'USD' ? 'USD' : 'PEN' };
    const cur = base.moneda;
    const det = [];
    if (x.saldo != null) det.push(`${base.tipo === 'credito' ? 'Deuda' : 'Saldo'} ${money(x.saldo, cur)}${c && c.saldo != null ? ` (antes ${money(saldoActual(c), cur)})` : ''}`);
    if (x.limite != null) det.push(`Línea ${money(x.limite, cur)}`);
    if (x.diaCorte) det.push(`corta el ${x.diaCorte}`);
    if (x.diaPago) det.push(`pagas el ${x.diaPago}`);
    if (x.ec) det.push(`${x.ec.monto != null ? `a pagar ${money(x.ec.monto, cur)} · ` : ''}${x.ec.minimo != null ? `mínimo ${money(x.ec.minimo, cur)} · ` : ''}hasta el ${fCorta(x.ec.pagoFecha)}`);
    out.push({ id, nueva: !c, base, vals: x, det: det.join(' · ') || `${TIPOS_CUENTA[base.tipo] || 'Cuenta'} en ${base.moneda === 'USD' ? 'dólares' : 'soles'} · sin saldo (lo pones después)` });
  }
  return out;
}
function sheetAgregar(data) {
  const cats = (desc) => { const dn = norm(desc); if (!dn) return null; const prev = [...S.movimientos].reverse().find((m) => m.categoriaId && norm(m.descripcion) === dn && getCat(m.categoriaId)); return prev ? prev.categoriaId : null; };
  cuentasPorAgregar = leerCuentasArchivo(data);
  // Un movimiento puede usar una cuenta nueva que viene en el mismo archivo
  const nuevas = new Map(cuentasPorAgregar.filter((k) => k.nueva).map((k) => [k.id, k.base.nombre]));
  const idOk = (id) => (getCuenta(id) || nuevas.has(id) ? id : null);
  const nombreDe = (id) => nombreCuenta(id) || nuevas.get(id) || null;
  porAgregar = (data.movimientos || []).map((x) => {
    const m = {
      tipo: ['gasto', 'ingreso', 'pago', 'transferencia'].includes(x.tipo) ? x.tipo : 'gasto',
      monto: round2(num(x.monto) || 0), moneda: x.moneda === 'USD' ? 'USD' : 'PEN',
      montoCargo: num(x.montoCargo) != null ? round2(num(x.montoCargo)) : null,
      descripcion: String(x.descripcion || '').trim().slice(0, 120),
      cuentaId: idOk(x.cuenta), destinoId: idOk(x.destino),
      categoriaId: getCat(x.categoria) ? x.categoria : null,
      fecha: /^\d{4}-\d{2}-\d{2}$/.test(String(x.fecha)) ? String(x.fecha) : null,
      empresa: x.empresa != null ? !!x.empresa : (!x.tipo || x.tipo === 'gasto') && pagaEmpresa(getCuenta(x.cuenta)), nota: String(x.nota || '').slice(0, 200),
    };
    if (!m.categoriaId && m.tipo === 'gasto') m.categoriaId = cats(m.descripcion);
    // Ya registrado: mismo día, monto y descripción (si antes faltaba la cuenta, se completa en vez de duplicar)
    const prev = S.movimientos.find((o) => o.fecha === m.fecha && o.monto === m.monto && o.tipo === m.tipo && norm(o.descripcion) === norm(m.descripcion)
      && (o.cuentaId === m.cuentaId || !o.cuentaId) && (o.destinoId || null) === (m.destinoId || null));
    m.dup = !!prev;
    m.dupDe = prev ? prev.id : null;
    m.completa = !!(prev && ((!prev.cuentaId && m.cuentaId) || (!prev.categoriaId && m.categoriaId)));
    return m;
  }).filter((m) => m.monto > 0 && m.fecha).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  if (!porAgregar.length && !cuentasPorAgregar.length) { toast('El archivo no tiene movimientos válidos'); return; }
  const filasC = cuentasPorAgregar.map((k, i) => `<label class="row">
      <input type="checkbox" name="selc" value="${i}" checked style="width:22px;height:22px;accent-color:#2f6bff;flex:none">
      <div class="row-main"><div class="row-title">${esc(k.base.nombre)}${k.vals.ultimos4 ? ` <span class="muted">•••• ${esc(k.vals.ultimos4)}</span>` : ''}</div>
        <div class="row-sub">${esc(k.det)}</div>
        ${k.nueva ? '<div class="tags"><span class="badge badge-blue">Cuenta nueva</span></div>' : ''}${k.vals.nota ? `<div class="row-sub">${esc(k.vals.nota)}</div>` : ''}</div></label>`).join('');
  const filas = porAgregar.map((m, i) => `<label class="row">
      <input type="checkbox" name="sel" value="${i}" ${m.dup ? '' : 'checked'} style="width:22px;height:22px;accent-color:#2f6bff;flex:none">
      <div class="row-main"><div class="row-title">${esc(m.descripcion || '(sin descripción)')}</div>
        <div class="row-sub">${fCorta(m.fecha)} · ${esInterno(m.tipo) ? `${esc(nombreDe(m.cuentaId) || 'Cuenta por confirmar')} → ${esc(nombreDe(m.destinoId) || (m.tipo === 'pago' ? 'tarjeta por confirmar' : 'cuenta por confirmar'))}` : `${esc(nombreDe(m.cuentaId) || 'Cuenta por confirmar')} · ${esc(getCat(m.categoriaId)?.nombre || 'Por confirmar')}`}</div>
        ${m.dup ? `<div class="tags"><span class="badge badge-warn">Ya lo tienes registrado</span>${m.completa ? '<span class="badge badge-blue">Se completa la cuenta o categoría</span>' : ''}</div>` : ''}</div>
      <div class="row-end">${m.tipo === 'ingreso' ? '+' : ''}${money(m.monto, m.moneda)}${m.montoCargo != null ? `<small>cargo ${money(m.montoCargo, 'USD')}</small>` : ''}</div></label>`).join('');
  openSheet(`<form data-form="agregar" class="form" novalidate>${head(cuentasPorAgregar.length ? 'Agregar a tu app' : 'Agregar movimientos')}
    <div class="banner"><div class="b-ico">${ICON.list}</div><div><b>${[cuentasPorAgregar.length ? plural(cuentasPorAgregar.length, 'tarjeta o cuenta', 'tarjetas o cuentas') : '', porAgregar.length ? plural(porAgregar.length, 'movimiento', 'movimientos') : ''].filter(Boolean).join(' y ')} en el archivo</b>${data.nota ? esc(data.nota) : 'Revisa la lista. Desmarca lo que no quieras agregar.'}</div></div>
    ${filasC ? `<div class="sec-title" style="margin:14px 2px 6px">Datos de tus tarjetas y cuentas</div><div class="card-note" style="margin:0 2px 8px">Se actualizan con lo que dice tu banco hoy. Desmarca lo que no quieras cambiar.</div><div class="day-group">${filasC}</div>` : ''}
    ${porAgregar.length ? `${filasC ? `<div class="sec-title" style="margin:14px 2px 6px">Movimientos (${porAgregar.length})</div>` : ''}
    <label class="switch"><input type="checkbox" name="yaEnSaldo" checked><span class="switch-ui"></span><span class="switch-txt"><b>Ya están incluidos en mis saldos actuales</b><small>Déjalo activado si ya cargaste la deuda y los saldos de hoy: así se guardan para tus análisis sin descontarlos dos veces.</small></span></label>
    <div class="day-group">${filas}</div>` : ''}
    <div class="sheet-actions"><button class="btn btn-primary btn-xl" type="submit">Agregar seleccionados</button></div>
    <div class="card-note" style="text-align:center">Se suma a lo que ya tienes. No borra nada.</div></form>`);
}
function guardarAgregar(f) {
  const sel = $$('input[name=sel]:checked', f).map((el) => porAgregar[Number(el.value)]).filter(Boolean);
  const selC = $$('input[name=selc]:checked', f).map((el) => cuentasPorAgregar[Number(el.value)]).filter(Boolean);
  if (!sel.length && !selC.length && !porAgregar.some((m) => m.completa)) { toast('No marcaste nada'); return; }
  const ya = f.elements.yaEnSaldo ? f.elements.yaEnSaldo.checked : true;
  const ts = Date.now();
  // El saldo de hoy ya incluye estos movimientos: su fecha de carga queda después de ellos
  const tsSaldo = ts + sel.length + 1;
  for (const k of selC) {
    let c = getCuenta(k.id);
    if (!c) { c = cuentaBase({ id: k.id, ...k.base, custom: true }); S.cuentas.push(c); }
    const { ec, ...vals } = k.vals;
    Object.assign(c, vals);
    if (ec) ponerEC(c, ec);
    if ('saldo' in k.vals) c.saldoTs = tsSaldo;
  }
  const okId = (id) => (getCuenta(id) ? id : null); // si desmarcaste una cuenta nueva, queda por confirmar
  sel.forEach((m, i) => { const { dup, dupDe, completa, ...x } = m; S.movimientos.push({ ...x, cuentaId: okId(x.cuentaId), destinoId: okId(x.destinoId), id: uid(), creado: ts + i, demo: false, yaEnSaldo: ya }); });
  let completados = 0;
  for (const m of porAgregar) {
    if (!m.completa || sel.includes(m)) continue;
    const o = S.movimientos.find((z) => z.id === m.dupDe);
    if (!o) continue;
    let cambio = false;
    if (!o.cuentaId && okId(m.cuentaId)) { o.cuentaId = m.cuentaId; cambio = true; }
    if (!o.categoriaId && m.categoriaId) { o.categoriaId = m.categoriaId; cambio = true; }
    if (cambio) completados++;
  }
  porAgregar = []; cuentasPorAgregar = [];
  save(); closeSheet(true); ui.tab = sel.length ? 'movimientos' : 'inicio'; render(); window.scrollTo(0, 0);
  toast([selC.length ? plural(selC.length, 'tarjeta o cuenta actualizada', 'tarjetas o cuentas actualizadas') : '', sel.length ? plural(sel.length, 'movimiento agregado', 'movimientos agregados') : '', completados ? plural(completados, 'movimiento completado', 'movimientos completados') : ''].filter(Boolean).join(' · ') + ' ✓');
}

/* ---------------- Datos de ejemplo ---------------- */
async function cargarEjemplo() {
  if (S.ejemplo) { toast('El ejemplo ya está cargado'); return; }
  if (!confirm('Se cargarán datos FICTICIOS para probar la app.\n\nTus cuentas y parámetros actuales se guardan y vuelven al borrar el ejemplo. ¿Continuar?')) return;
  let ej;
  try { ej = await (await fetch('ejemplo.json', { cache: 'no-cache' })).json(); } catch { toast('No se pudo abrir el archivo de ejemplo'); return; }
  const ts = Date.now();
  S.ejemplo = { categorias: JSON.parse(JSON.stringify(S.categorias)), cuentas: JSON.parse(JSON.stringify(S.cuentas)), ajustes: { tc: S.ajustes.tc, ahorroMensual: S.ajustes.ahorroMensual, presupuesto: S.ajustes.presupuesto, proyFecha: S.ajustes.proyFecha }, cargado: ts };
  for (const [id, vals] of Object.entries(ej.cuentas || {})) {
    const c = getCuenta(id);
    if (!c) continue;
    Object.assign(c, vals);
    if ('saldo' in vals) c.saldoTs = ts;
  }
  Object.assign(S.ajustes, ej.ajustes || {});
  const t = hoyDate();
  if (ej.ajustes && ej.ajustes.proyMeses) { S.ajustes.proyFecha = iso(new Date(t.getFullYear(), t.getMonth() + ej.ajustes.proyMeses, t.getDate())); delete S.ajustes.proyMeses; }
  for (const x of ej.movimientos || []) {
    S.movimientos.push({
      id: uid(), tipo: x.tipo || 'gasto', monto: x.monto, moneda: x.moneda || 'PEN', montoCargo: x.montoCargo ?? null,
      descripcion: x.descripcion || '', cuentaId: x.cuenta || null, destinoId: x.destino || null, categoriaId: x.categoria || null,
      fecha: iso(addDays(t, x.dias || 0)), empresa: !!x.empresa, nota: '', creado: ts - 1000, demo: true, cuotas: x.cuotas || null, cuotaMonto: x.cuotaMonto ?? (x.tea && x.cuotas ? round2(calcCuota(x.monto, x.cuotas, x.tea)) : null), tea: x.tea || null, cuotaModo: x.cuotaModo || null,
    });
  }
  for (const [id, monto] of Object.entries(ej.presupuestos || {})) { const c = getCat(id); if (c) c.presupuesto = monto; }
  for (const f of ej.fijos || []) S.fijos.push(fijoBase({ ...f, cuentaId: f.cuenta || null, categoriaId: f.categoria || null, demo: true }));
  for (const p of ej.planes || []) {
    S.planes.push(planBase({ ...p, id: uid(), demo: true, fechaObjetivo: p.mesesObjetivo ? iso(new Date(t.getFullYear(), t.getMonth() + p.mesesObjetivo, 1)) : null }));
  }
  save(); ui.tab = 'inicio'; render(); window.scrollTo(0, 0); toast('Datos de ejemplo cargados');
}
function borrarEjemplo() {
  if (!S.ejemplo) return;
  if (!confirm('¿Borrar los datos de ejemplo? Lo que registraste tú se mantiene.')) return;
  const snap = S.ejemplo;
  S.movimientos = S.movimientos.filter((m) => !m.demo);
  S.planes = S.planes.filter((p) => !p.demo);
  S.fijos = S.fijos.filter((f) => !f.demo);
  if (snap.categorias) S.categorias = snap.categorias;
  for (const c of S.cuentas) { const o = snap.cuentas.find((x) => x.id === c.id); if (o) Object.assign(c, o); }
  Object.assign(S.ajustes, snap.ajustes);
  S.ejemplo = null;
  save(); render(); toast('Ejemplo borrado');
}

/* ---------------- Eventos ---------------- */
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
}
function irTab(tab, scrollId) {
  if (tab === 'inicio' && ui.tab !== 'inicio') ui.animar = true;
  ui.tab = tab;
  render();
  if (scrollId) requestAnimationFrame(() => { const el = document.getElementById(scrollId); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  else window.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const a = el.dataset.action;
  const id = el.dataset.id;
  switch (a) {
    case 'tab': if (!$('#sheet').hidden) closeSheet(true); irTab(el.dataset.tab, el.dataset.scroll); break;
    case 'nuevo-mov': sheetMov(null, el.dataset.tipo || 'gasto'); break;
    case 'edit-mov': { const m = S.movimientos.find((x) => x.id === id); if (m) sheetMov(m); break; }
    case 'close-sheet': closeSheet(); break;
    case 'mov-tipo': {
      const f = el.closest('form');
      f.elements.tipo.value = el.dataset.v;
      const sel = f.elements.cuentaId.value;
      f.elements.cuentaId.innerHTML = opcionesCuenta(sel, el.dataset.v);
      if (![...f.elements.cuentaId.options].some((o) => o.value === sel)) f.elements.cuentaId.value = '';
      f.elements.destinoId.innerHTML = opcionesDestino(f.elements.destinoId.value, el.dataset.v);
      $('#rapidas', f).innerHTML = rapidasHTML(el.dataset.v);
      syncMovForm(f); break;
    }
    case 'mov-cuenta': {
      const f = el.closest('form'), sel = f.elements.cuentaId;
      sel.value = sel.value === id ? '' : id; // un segundo toque la quita
      sel.dataset.touched = '1'; sheetDirty = true;
      if (f.elements.dictado?.value.trim()) aplicarDictado(f); // el resumen del dictado muestra la cuenta elegida
      syncMovForm(f); break;
    }
    case 'mov-moneda': { const f = el.closest('form'); f.elements.moneda.value = el.dataset.v; f.elements.moneda.dataset.touched = '1'; syncMovForm(f); break; }
    case 'mov-borrar':
      if (confirm('¿Borrar este movimiento? No se puede deshacer.')) { S.movimientos = S.movimientos.filter((m) => m.id !== id); save(); closeSheet(true); render(); toast('Movimiento borrado'); }
      break;
    case 'edit-cuenta': sheetCuenta(getCuenta(id)); break;
    case 'registrar-pago': {
      const e = estadoTarjeta(getCuenta(id));
      sheetMov(null, 'pago', { monto: e.vencido ? e.vencido.monto : e.aPagar, moneda: e.moneda, destinoId: id, descripcion: `Pago ${e.c.nombre}` });
      break;
    }
    case 'ya-pague': {
      const c = getCuenta(id), e = estadoTarjeta(c);
      if (!e.vencido) break;
      c.pagadoHasta = iso(e.vencido.fecha);
      save(); render(); if (!$('#sheet').hidden) sheetPagos(); toast(`Listo. Revisa que la deuda de ${c.nombre} esté al día`);
      break;
    }
    case 'vincular': { const b = getCuenta(id); b.asociadaA = el.dataset.cuenta; save(); render(); toast(`${b.nombre} ahora sale de ${nombreCuenta(b.asociadaA)} ✓`); break; }
    case 'transferir-plan': { const p = getPlan(id); if (p) sheetMov(null, 'transferencia', { destinoId: p.cuentaId }); break; }
    case 'nueva-cuenta': sheetCuenta(null); break;
    case 'borrar-cuenta': {
      const c = getCuenta(id);
      if (!c) break;
      // Si algo la usa, no se borra: se quita de la vista y el historial queda completo
      const n = S.movimientos.filter((m) => m.cuentaId === id || m.destinoId === id).length;
      const enUso = n || S.fijos.some((x) => x.cuentaId === id) || S.planes.some((x) => x.cuentaId === id) || S.cuentas.some((x) => x.lineaDe === id || x.asociadaA === id);
      const sa = saldoActual(c);
      const aviso = sa ? `\n\n${c.tipo === 'credito' ? 'Su deuda' : 'Su saldo'} de ${money(sa, c.moneda)} dejará de contar en tus totales.` : '';
      const queda = n ? `\n\nLo que ya registraste con ella se conserva (${plural(n, 'movimiento', 'movimientos')}).` : '';
      if (!confirm(`¿Quitar ${c.nombre} de la app?${aviso}${queda}${enUso ? '\n\nSi la necesitas otra vez, la recuperas al final de Ajustes → Cuentas y tarjetas.' : ''}`)) break;
      if (enUso) c.activa = false; else S.cuentas = S.cuentas.filter((x) => x.id !== id);
      save(); closeSheet(true); render(); toast(`${c.nombre} ya no aparece en la app`);
      break;
    }
    case 'edit-cat': sheetCat(getCat(id)); break;
    case 'nueva-cat': sheetCat(null); break;
    case 'borrar-cat': {
      const n = S.movimientos.filter((m) => m.categoriaId === id).length;
      if (confirm(n ? `${plural(n, 'gasto usa', 'gastos usan')} esta categoría y quedarán «Por confirmar». ¿Borrarla?` : '¿Borrar esta categoría?')) {
        S.movimientos.forEach((m) => { if (m.categoriaId === id) m.categoriaId = null; });
        S.categorias = S.categorias.filter((c) => c.id !== id); save(); closeSheet(true); render();
      }
      break;
    }
    case 'nuevo-plan': sheetPlan(null); break;
    case 'nuevo-fijo': sheetFijo(null); break;
    case 'edit-fijo': sheetFijo(getFijo(id)); break;
    case 'borrar-fijo': if (confirm('¿Borrar este gasto fijo? Los gastos ya registrados se mantienen.')) { S.fijos = S.fijos.filter((f) => f.id !== id); save(); closeSheet(true); render(); toast('Gasto fijo borrado'); } break;
    case 'registrar-fijo': {
      const f = getFijo(id);
      if (!f) break;
      const t = hoyDate();
      const fd = fechaDia(t.getFullYear(), t.getMonth(), f.dia);
      sheetMov(null, 'gasto', { monto: f.monto, moneda: f.moneda, descripcion: f.descripcion, cuentaId: f.cuentaId || '', categoriaId: f.categoriaId || '', fecha: iso(fd <= t ? fd : t), fijoId: f.id, empresa: fijoEmpresa(f) });
      break;
    }
    case 'pasos-siri': sheetSiri(); break;
    case 'resumen': abrirResumen(true); break;
    case 'salud': sheetSalud(); break;
    case 'isd': sheetISD(el.dataset.anio || anioHoy()); break;
    case 'sin-gasto': {
      const h = hoyISO();
      if (diasActivos().has(h)) { toast('Hoy ya está registrado'); break; }
      const antes = estadoHabitos();
      S.sinGasto = [...(S.sinGasto || []), h];
      save(); render();
      if (!celebrarHabitos(antes)) celebrar('Día registrado 🔥', '¡Un día sin gastos!');
      break;
    }
    case 'actualizar': actualizarApp(el); break;
    case 'tema': S.ajustes.tema = el.dataset.v; save(); render(); toast(`Tema ${TEMAS.find(([k]) => k === el.dataset.v)[1]} 💎`); break;
    case 'copiar-texto': navigator.clipboard?.writeText(el.dataset.texto || '').then(() => toast('Copiado ✓')).catch(() => toast('No se pudo copiar')); break;
    case 'dictar': dictar(el.closest('form')); break;
    case 'voz-reintentar': usarTeclado(false); dictar(el.closest('form')); break;
    case 'pegar-dictado': {
      const f = el.closest('form');
      if (!navigator.clipboard || !navigator.clipboard.readText) { toast('Mantén presionado el campo y elige «Pegar»'); break; }
      navigator.clipboard.readText().then((txt) => {
        if (!txt || !txt.trim()) { toast('No hay texto copiado'); return; }
        f.elements.dictado.value = txt.trim(); sheetDirty = true; aplicarDictado(f); syncMovForm(f);
      }).catch(() => toast('Mantén presionado el campo y elige «Pegar»'));
      break;
    }
    case 'edit-plan': sheetPlan(getPlan(id)); break;
    case 'plan-icono': { const f = el.closest('form'); f.elements.icono.value = el.dataset.v; $$('.choice', f).forEach((b) => b.classList.toggle('on', b === el)); break; }
    case 'borrar-plan': if (confirm('¿Borrar este plan?')) { S.planes = S.planes.filter((p) => p.id !== id); save(); closeSheet(true); render(); } break;
    case 'aporte-plan': sheetAporte(getPlan(id), Number(el.dataset.signo)); break;
    case 'sheet-param': sheetParam(); break;
    case 'filtro': ui.filtro = el.dataset.v; render(); break;
    case 'ver-porconfirmar': ui.filtro = 'porconfirmar'; ui.q = ''; irTab('movimientos'); break;
    case 'ver-pagos': sheetPagos(); break;
    case 'avisos-calendario': avisosCalendario(); break;
    case 'ver-tarjetas': sheetTarjetas(); break;
    case 'ver-mes': ui.mesAn = hoyMk(); irTab('analisis'); break;
    case 'ver-empresa': ui.filtro = 'empresa'; ui.mesMov = ui.mesAn; irTab('movimientos'); break;
    case 'mes-mov': ui.mesMov = mesMover(ui.mesMov, Number(el.dataset.d)); render(); break;
    case 'mes-an': ui.mesAn = mesMover(ui.mesAn, Number(el.dataset.d)); ui.trendSel = null; render(); break;
    case 'trend-sel': ui.trendSel = Number(el.dataset.i); render(); break;
    case 'exportar': exportar(); break;
    case 'importar': $('#file-import').click(); break;
    case 'cargar-ejemplo': cargarEjemplo(); break;
    case 'borrar-ejemplo': borrarEjemplo(); break;
    case 'borrar-todo':
      if (confirm('¿Borrar TODOS tus datos de este iPhone? Exporta antes si quieres conservarlos.') && confirm('Última confirmación: esto no se puede deshacer.')) {
        localStorage.removeItem(KEY); S = estadoInicial(); save(); irTab('inicio'); toast('Datos borrados');
      }
      break;
    default: break;
  }
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const h = { mov: guardarMov, cuenta: guardarCuenta, cat: guardarCat, plan: guardarPlan, aporte: guardarAporte, param: guardarParam, agregar: guardarAgregar, fijo: guardarFijo, isd: guardarISD }[f.dataset.form];
  if (h) h(f);
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset && el.dataset.bind) {
    const k = el.dataset.bind;
    S.ajustes[k] = k === 'proyFecha' ? el.value || null : num(el.value);
    save(); render();
  }
  if (el.dataset && el.dataset.bindCheck) { S.ajustes[el.dataset.bindCheck] = el.checked; save(); toast(el.checked ? 'Activado' : 'Desactivado'); }
  if (el.id === 'file-import' && el.files && el.files[0]) { importarArchivo(el.files[0]); el.value = ''; }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'buscar') { ui.q = e.target.value; $('#mov-lista').innerHTML = listaMovsHTML(); }
});

/* ---------------- Celebraciones ---------------- */
function celebrar(texto, sub = '') {
  const o = document.createElement('div');
  o.className = 'ok-overlay';
  o.innerHTML = `<div class="ok-card"><div class="ok-check"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><div class="ok-txt">${esc(texto)}</div>${sub ? `<div class="ok-sub">${esc(sub)}</div>` : ''}</div>`;
  document.body.appendChild(o);
  if (navigator.vibrate) navigator.vibrate(12);
  setTimeout(() => { o.firstChild.classList.add('fuera'); setTimeout(() => o.remove(), 320); }, 1050);
}
function lluviaGemas(n = 34) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) {
    const g = document.createElement('i');
    g.className = 'gemita';
    g.style.left = `${Math.random() * 100}vw`;
    g.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    g.style.setProperty('--rot', `${360 + Math.random() * 540}deg`);
    g.style.setProperty('--dur', `${1.4 + Math.random() * 1.2}s`);
    g.style.animationDelay = `${Math.random() * 0.5}s`;
    const t = 8 + Math.random() * 8; g.style.width = g.style.height = `${t}px`;
    document.body.appendChild(g);
    setTimeout(() => g.remove(), 3400);
  }
}
const metaCumplida = (p) => { const ip = infoPlan(p); return ip.meta > 0 && ip.prog >= 1; };

/* ---------------- Hábitos: racha, quilates y niveles ---------------- */
const NIVELES_GEMA = [
  { nombre: 'Cuarzo', min: 0, clase: 'cuarzo' }, { nombre: 'Amatista', min: 200, clase: 'amatista' },
  { nombre: 'Zafiro', min: 500, clase: 'zafiro' }, { nombre: 'Esmeralda', min: 1000, clase: 'esmeralda' },
  { nombre: 'Rubí', min: 2000, clase: 'rubi' }, { nombre: 'Diamante', min: 4000, clase: 'diamante' },
];
const HITOS_RACHA = [3, 7, 14, 21, 30, 60, 90, 180, 365];
const cuentaDemo = (x) => !x.demo || !!S.ejemplo;
// Días con actividad: algún movimiento registrado o marcado «Hoy no gasté»
function diasActivos() {
  const hoy = hoyISO();
  const set = new Set((S.sinGasto || []).filter((d) => d <= hoy));
  for (const m of S.movimientos) if (cuentaDemo(m) && m.fecha <= hoy) set.add(m.fecha);
  return set;
}
function racha() {
  const d = diasActivos();
  const t = hoyDate();
  const hoy = d.has(iso(t));
  let n = 0;
  for (let cur = hoy ? t : addDays(t, -1); d.has(iso(cur)); cur = addDays(cur, -1)) n++;
  const dias = [...d].sort();
  let best = 0, run = 0, prev = null, semanas = 0;
  const cerrar = () => { semanas += Math.floor(run / 7); };
  for (const x of dias) {
    if (prev && diasEntre(fromISO(prev), fromISO(x)) === 1) run++; else { cerrar(); run = 1; }
    best = Math.max(best, run); prev = x;
  }
  cerrar();
  return { n, hoy, best, total: dias.length, semanas };
}
function quilates() {
  const r = racha();
  const metas = S.planes.filter(cuentaDemo).filter(metaCumplida).length;
  const total = r.total * 10 + r.semanas * 25 + metas * 100;
  let i = 0;
  NIVELES_GEMA.forEach((nv, k) => { if (total >= nv.min) i = k; });
  const sig = NIVELES_GEMA[i + 1] || null;
  const base = NIVELES_GEMA[i].min;
  return { total, nivel: NIVELES_GEMA[i], idx: i, sig, prog: sig ? (total - base) / (sig.min - base) : 1, metas, r };
}
const estadoHabitos = () => { const q = quilates(); return { racha: q.r.n, idx: q.idx, q }; };
// Celebra una racha especial o una subida de nivel. Devuelve true si celebró.
function celebrarHabitos(antes) {
  const d = estadoHabitos();
  if (d.idx > antes.idx) { lluviaGemas(); celebrar(`Nivel ${d.q.nivel.nombre}`, `Llegaste a ${d.q.total} quilates 💎`); return true; }
  if (d.racha > antes.racha && HITOS_RACHA.includes(d.racha)) { lluviaGemas(26); celebrar(`🔥 ${d.racha} días seguidos`, '¡Tu racha sigue creciendo!'); return true; }
  return false;
}

/* ---------------- Resumen semanal (historias) ---------------- */
/* ---------------- Presupuestos por categoría ---------------- */
function presupuestosMes(mk = hoyMk()) {
  const r = resumenMes(mk);
  const t = hoyDate();
  const fd = finDeMes(t.getFullYear(), t.getMonth());
  const quedanDias = mk === hoyMk() ? fd - t.getDate() + 1 : 0;
  return S.categorias.filter((c) => c.presupuesto > 0).map((c) => {
    const g = round2(r.porCat.get(c.id)?.total || 0);
    const uso = g / c.presupuesto;
    const resta = round2(c.presupuesto - g);
    return { c, g, uso, resta, porDia: quedanDias && resta > 0 ? resta / quedanDias : null };
  }).sort((a, b) => b.uso - a.uso);
}

/* ---------------- Salud financiera (0–100) ---------------- */
// Parte del límite de todas tus tarjetas que estás usando (null si falta cargar límites)
function usoTarjetas() { // en .partes queda cuánto del límite ocupa cada tarjeta
  let deu = 0, lim = 0;
  const partes = [];
  for (const c of tarjetas()) {
    if (lineaPrincipal(c)) continue;
    const e = estadoTarjeta(c);
    if (!e.limite) continue;
    const k = c.moneda === 'USD' ? (S.ajustes.tc || 0) : 1;
    if (!k) continue;
    const d = Math.max(0, e.deudaLinea) * k;
    deu += d; lim += e.limite * k;
    if (d) partes.push({ c, d });
  }
  usoTarjetas.partes = partes.sort((a, b) => b.d - a.d).map((x) => ({ c: x.c, parte: x.d / Math.max(deu, lim) }));
  return lim > 0 ? deu / lim : null;
}
function saludFinanciera() {
  const f = [];
  const p = patrimonio();
  const mk = hoyMk();
  const r = resumenMes(mk);
  // 1) Uso de tarjetas (cuánto del límite usas)
  const u = usoTarjetas();
  if (u != null) {
    const pts = u <= 0.1 ? 25 : u <= 0.3 ? 20 : u <= 0.5 ? 12 : u <= 0.75 ? 6 : 0;
    f.push({ nombre: 'Uso de tus tarjetas', pts, max: 25, txt: `Usas el ${pct(u)} de tus límites. Lo ideal: menos del 30 %.` });
  }
  // 2) Colchón: cuántos meses de gastos cubre tu dinero líquido
  const meses = [mesMover(mk, -1), mesMover(mk, -2), mesMover(mk, -3)].map((x) => resumenMes(x).total).filter((v) => v > 0);
  const prom = meses.length ? meses.reduce((a, b) => a + b, 0) / meses.length : (r.total > 0 ? (r.total / hoyDate().getDate()) * 30 : 0);
  if (p.conSaldo && prom > 0) {
    const col = p.neto <= 0 ? 0 : p.liq / prom;
    const pts = p.neto <= 0 ? 0 : col >= 3 ? 20 : col >= 1 ? 14 : col >= 0.5 ? 8 : 3;
    f.push({ nombre: 'Colchón de emergencia', pts, max: 20, txt: p.neto <= 0 ? 'Tus deudas superan tu dinero líquido.' : `Tu dinero cubre ${col.toLocaleString('es-PE', { maximumFractionDigits: 1 })} meses de gastos. Meta: 3 meses.` });
  }
  // 3) Gasto prescindible del mes
  if (r.total > 0) {
    const sh = (r.porNivel.prescindible + r.porNivel.sin) / r.total;
    const pts = sh <= 0.1 ? 15 : sh <= 0.2 ? 11 : sh <= 0.3 ? 7 : sh <= 0.45 ? 3 : 0;
    f.push({ nombre: 'Gasto prescindible', pts, max: 15, txt: `El ${pct(sh)} de tu gasto del mes es prescindible o sin detalle. Meta: menos del 20 %.` });
  }
  // 4) Balance: ingresos vs gastos del mes (o del mes pasado)
  const rb = r.ingresos > 0 ? r : resumenMes(mesMover(mk, -1));
  if (rb.ingresos > 0) {
    const ah = (rb.ingresos - rb.total) / rb.ingresos;
    const pts = ah >= 0.2 ? 15 : ah >= 0.1 ? 11 : ah >= 0 ? 7 : 0;
    f.push({ nombre: 'Ahorro del mes', pts, max: 15, txt: ah >= 0 ? `Ahorras el ${pct(ah)} de lo que ganas. Meta: 20 % o más.` : `Gastaste ${pct(-ah)} más de lo que ganaste.` });
  }
  // 5) Pagos al día (gastos fijos registrados a tiempo)
  const tVenc = tarjetas().filter((c) => estadoTarjeta(c).vencido).length;
  if (tVenc || S.fijos.some((x) => x.activo)) {
    const fVenc = fijosMes().lst.filter((x) => x.vencido).length;
    const venc = tVenc + fVenc;
    const det = [tVenc ? plural(tVenc, 'tarjeta vencida', 'tarjetas vencidas') : '', fVenc ? plural(fVenc, 'gasto fijo vencido', 'gastos fijos vencidos') : ''].filter(Boolean).join(' y ');
    f.push({ nombre: 'Pagos al día', pts: tVenc || venc > 1 ? 0 : venc === 1 ? 8 : 15, max: 15, txt: venc ? `Tienes ${det} sin registrar el pago.` : 'Tus gastos fijos están al día.' });
  }
  // 6) Constancia: días con registro en las últimas 2 semanas
  const act = diasActivos();
  let d14 = 0;
  for (let k = 0; k < 14; k++) if (act.has(iso(addDays(hoyDate(), -k)))) d14++;
  f.push({ nombre: 'Constancia', pts: d14 >= 12 ? 10 : d14 >= 8 ? 7 : d14 >= 4 ? 4 : 1, max: 10, txt: `Registraste ${d14} de los últimos 14 días.` });
  const suficiente = f.length >= 3;
  const tot = f.reduce((a, x) => a + x.pts, 0), max = f.reduce((a, x) => a + x.max, 0);
  const score = suficiente ? Math.round((tot / max) * 100) : null;
  const banda = score == null ? null : score >= 80 ? { txt: 'Excelente', cls: 'ok' } : score >= 60 ? { txt: 'Bien', cls: 'bien' } : score >= 40 ? { txt: 'Regular', cls: 'warn' } : { txt: 'En riesgo', cls: 'bad' };
  const mejora = [...f].sort((a, b) => (b.max - b.pts) - (a.max - a.pts))[0];
  return { score, banda, factores: f, suficiente, mejora };
}
function anilloSalud(score, cls, size = 92) {
  const R = 38, C = 2 * Math.PI * R, len = ((score || 0) / 100) * C;
  return `<svg class="anillo anillo-${cls}" viewBox="0 0 92 92" width="${size}" height="${size}" role="img" aria-label="Salud financiera ${score ?? 'sin datos'} de 100">
    <circle cx="46" cy="46" r="${R}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="8"/>
    <circle class="arco" cx="46" cy="46" r="${R}" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="${len.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 46 46)"/>
    <text x="46" y="52" text-anchor="middle" class="anillo-num">${score ?? '—'}</text></svg>`;
}
function sheetSalud() {
  const s = saludFinanciera();
  const filas = s.factores.map((x) => `<div class="cat-row"><div class="cat-top"><span class="name"><b>${esc(x.nombre)}</b></span><span class="val">${x.pts}/${x.max}</span></div>
    <div class="bar" style="margin-left:0"><i class="${x.pts / x.max >= 0.7 ? 'necesario' : x.pts / x.max >= 0.4 ? 'moderado' : 'prescindible'}" style="width:${Math.max(3, (x.pts / x.max) * 100).toFixed(1)}%"></i></div>
    <div class="row-sub" style="white-space:normal;margin-top:6px">${esc(x.txt)}</div></div>`).join('');
  openSheet(`<div class="form">${head('Salud financiera')}
    <div class="salud-top">${anilloSalud(s.score, s.banda?.cls || 'warn', 110)}<div><b class="salud-banda salud-${s.banda?.cls || 'warn'}">${s.banda ? s.banda.txt : 'Faltan datos'}</b><p class="muted" style="margin:4px 0 0">Un número de 0 a 100 hecho solo con tus datos. Sirve para ver tu avance mes a mes.</p></div></div>
    <div class="list">${filas}</div>
    ${s.mejora ? `<div class="banner"><div class="b-ico">💡</div><div><b>Lo que más te sube el puntaje</b>${esc(s.mejora.txt)}</div></div>` : ''}
    <div class="card-note">Solo cuento lo que tienes cargado. Mientras más datos (saldos, límites, ingresos, fijos), más preciso es.</div></div>`);
}

function lunesDe(d) { return addDays(d, -((d.getDay() + 6) % 7)); }
// Automático: el domingo muestra la semana en curso; otro día, la semana pasada completa
function semanaAuto() {
  const t = hoyDate();
  if (t.getDay() === 0) return { ini: lunesDe(t), fin: t };
  const l = addDays(lunesDe(t), -7);
  return { ini: l, fin: addDays(l, 6) };
}
function datosSemana(ini, fin) {
  const a = iso(ini), b = iso(fin);
  const pa = iso(addDays(ini, -7)), pb = iso(addDays(fin, -7));
  let total = 0, previa = 0, n = 0, hormiga = 0, nh = 0;
  const cats = new Map(), dias = new Map();
  for (const pt of partes(pa, b, (m) => m.tipo === 'gasto' && !m.empresa && cuentaDemo(m))) {
    const m = pt.m;
    const v = toPEN({ monto: pt.monto, moneda: m.moneda, tc: m.tc });
    if (v == null) continue;
    if (pt.fecha >= pa && pt.fecha <= pb) previa += v;
    if (pt.fecha < a || pt.fecha > b) continue;
    total += v; n++;
    dias.set(pt.fecha, (dias.get(pt.fecha) || 0) + v);
    const cat = getCat(m.categoriaId);
    const k = cat ? cat.id : '_pc';
    const c = cats.get(k) || { nombre: cat ? cat.nombre : 'Por confirmar', nivel: cat ? cat.nivel : 'sin', total: 0 };
    c.total += v; cats.set(k, c);
    if (!pt.k && v <= umbralHormiga()) { hormiga += v; nh++; }
  }
  const act = diasActivos();
  let activos = 0;
  for (let d = new Date(ini); d <= fin; d = addDays(d, 1)) if (act.has(iso(d))) activos++;
  const ndias = diasEntre(ini, fin) + 1;
  const top = [...cats.values()].sort((x, y) => y.total - x.total);
  const mayorDia = [...dias.entries()].sort((x, y) => y[1] - x[1])[0] || null;
  return { ini, fin, total: round2(total), previa: round2(previa), n, hormiga: round2(hormiga), nh, top, activos, ndias, mayorDia };
}
let historia = null;
function abrirResumen(manual = false) {
  let rango = semanaAuto();
  if (manual) {
    const t = hoyDate();
    rango = { ini: lunesDe(t), fin: t };
    if (!datosSemana(rango.ini, rango.fin).n) rango = { ini: addDays(lunesDe(t), -7), fin: addDays(lunesDe(t), -1) };
  }
  const w = datosSemana(rango.ini, rango.fin);
  if (!w.n && !manual) return false;
  const q = quilates();
  const rangoTxt = `${fCorta(w.ini)} – ${fCorta(w.fin)}`;
  let comp = '';
  if (w.previa > 0) {
    const dif = (w.total - w.previa) / w.previa;
    comp = dif <= 0 ? `<p class="h-ok">↓ ${pct(-dif)} menos que la semana anterior 👏</p>` : `<p class="h-warn">↑ ${pct(dif)} más que la semana anterior</p>`;
  }
  const maxCat = w.top[0]?.total || 1;
  const tops = w.top.slice(0, 3).map((c) => `<div class="h-cat"><div class="h-cat-top"><span><i class="dot dot-${c.nivel}"></i> ${esc(c.nombre)}</span><b>${money(c.total)}</b></div><div class="bar" style="margin-left:0"><i class="${c.nivel}" style="width:${Math.max(4, (c.total / maxCat) * 100).toFixed(1)}%"></i></div></div>`).join('');
  const puntos = [];
  for (let d = new Date(w.ini); d <= w.fin; d = addDays(d, 1)) puntos.push(`<span class="h-dia ${diasActivos().has(iso(d)) ? 'on' : ''}">${'DLMMJVS'[d.getDay()]}</span>`);
  const top1 = w.top[0];
  let consejo = '¡Sigue registrando! Con más días de datos, tus consejos serán más precisos.';
  if (top1 && (top1.nivel === 'prescindible' || top1.nivel === 'sin')) consejo = `Tu mayor gasto fue «${top1.nombre}». Si lo bajas a la mitad esta semana, ahorras ${money(top1.total / 2)}.`;
  else if (w.nh >= 5) consejo = `Tuviste ${w.nh} gastos hormiga. Elige uno para pausar esta semana y mira la diferencia.`;
  else if (w.previa > 0 && w.total <= w.previa) consejo = 'Gastaste menos que la semana pasada. Mueve esa diferencia a tu meta del depa 🏠.';
  const slides = [
    `<span class="h-eyebrow">Tu semana · ${rangoTxt}</span><h2 class="h-big">${money(w.total)}</h2><p>gastados en ${plural(w.n, 'movimiento', 'movimientos')}</p>${comp}${w.mayorDia ? `<p class="h-sub">Tu día de más gasto: ${cap(fLarga(w.mayorDia[0]))} (${money(w.mayorDia[1])})</p>` : ''}`,
    `<span class="h-eyebrow">En qué se fue</span><h2 class="h-mid">${top1 ? esc(top1.nombre) : '—'}</h2><p>fue tu categoría número 1</p><div class="h-cats">${tops}</div>`,
    `<span class="h-eyebrow">Gastos hormiga 🐜</span><h2 class="h-big">${money(w.hormiga)}</h2><p>en ${plural(w.nh, 'gastito', 'gastitos')} de hasta ${money0(umbralHormiga())}</p><p class="h-sub">A este ritmo serían unos <b>${money0(w.hormiga * 52)}</b> al año.</p>`,
    `<span class="h-eyebrow">Tu constancia</span><h2 class="h-big">🔥 ${q.r.n}</h2><p>${q.r.n === 1 ? 'día seguido' : 'días seguidos'} · tu mejor racha: ${q.r.best}</p><div class="h-dias">${puntos.join('')}</div><p class="h-sub">Registraste ${w.activos} de ${w.ndias} días · 💎 ${q.total} quilates · Nivel ${q.nivel.nombre}</p>`,
    `<span class="h-eyebrow">Para esta semana</span><h2 class="h-mid">💡</h2><p class="h-consejo">${esc(consejo)}</p><button class="btn btn-primary btn-xl" data-h="cerrar">Listo ✨</button>`,
  ];
  mostrarHistorias(slides);
  return true;
}
function mostrarHistorias(slides) {
  cerrarHistorias();
  const el = document.createElement('div');
  el.className = 'historias';
  el.innerHTML = `<div class="h-barras">${slides.map(() => '<i><b></b></i>').join('')}</div>
    <button class="h-x" data-h="cerrar" aria-label="Cerrar">${ICON.x}</button>
    <div class="h-slide"></div>
    <div class="h-tap h-prev" data-h="prev"></div><div class="h-tap h-next" data-h="next"></div>`;
  document.body.appendChild(el);
  document.body.classList.add('locked');
  historia = { el, slides, i: 0, timer: null };
  el.addEventListener('click', (e) => {
    const a = e.target.closest('[data-h]');
    if (!a) return;
    if (a.dataset.h === 'cerrar') cerrarHistorias();
    else irHistoria(historia.i + (a.dataset.h === 'next' ? 1 : -1));
  });
  irHistoria(0);
}
function irHistoria(i) {
  const h = historia;
  if (!h) return;
  if (i >= h.slides.length) { cerrarHistorias(); return; }
  h.i = Math.max(0, i);
  clearTimeout(h.timer);
  const sl = $('.h-slide', h.el);
  sl.innerHTML = h.slides[h.i];
  sl.classList.remove('entra'); void sl.offsetWidth; sl.classList.add('entra');
  $$('.h-barras i', h.el).forEach((b, k) => { b.className = k < h.i ? 'hecho' : k === h.i ? 'activo' : ''; });
  // en la última no avanza sola; en las demás, cada 6 s
  if (h.i < h.slides.length - 1) h.timer = setTimeout(() => irHistoria(h.i + 1), 6000);
  $('.h-next', h.el).hidden = h.i === h.slides.length - 1;
}
function cerrarHistorias() {
  if (!historia) return;
  clearTimeout(historia.timer);
  historia.el.remove();
  historia = null;
  if ($('#sheet').hidden) document.body.classList.remove('locked');
}

/* ---------------- Actualizar a mano ---------------- */
async function actualizarApp(btn) {
  if (btn) btn.classList.add('girando');
  toast('Buscando actualización…');
  try { if (swReg) await swReg.update(); } catch { /* sin internet: se recarga igual */ }
  // Si hay versión nueva, el service worker toma el control y la app se recarga sola; si no, recargamos igual.
  setTimeout(() => { sessionStorage.setItem('zafiro.recarga', '1'); location.reload(); }, 1800);
}

/* ---------------- Inicio ---------------- */
initChrome();
render();
(function avisoVersion() {
  const k = 'zafiro.version';
  const antes = localStorage.getItem(k);
  if (antes && antes !== APP_VERSION) setTimeout(() => toast(`Zafiro actualizado a la versión ${APP_VERSION} ✓`), 1900);
  else if (antes === APP_VERSION && sessionStorage.getItem('zafiro.recarga')) setTimeout(() => toast(`Ya tienes la última versión (${APP_VERSION})`), 1900);
  sessionStorage.removeItem('zafiro.recarga');
  localStorage.setItem(k, APP_VERSION);
})();
// Entrada rápida: ?gasto=texto (atajo de Siri) o «ir directo a + Gasto»
(function entradaRapida() {
  const q = new URLSearchParams(location.search);
  const texto = q.get('gasto');
  const pidio = texto != null || q.has('nuevo');
  if (pidio) history.replaceState(null, '', location.pathname);
  const instalada = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  const tieneDatos = S.movimientos.length > 0 || S.cuentas.some((c) => c.saldo != null);
  setTimeout(() => {
    if (pidio && !instalada && !tieneDatos) {
      // Se abrió en Safari, no en la app: aquí no hay datos. No guardamos nada en el lugar equivocado.
      openSheet(`<div class="form">${head('Se abrió en Safari')}
        <div class="banner banner-warn"><div class="b-ico">${ICON.alert}</div><div><b>Tus datos están en la app Zafiro, no aquí</b>Copia lo que dictaste, abre Zafiro desde su ícono y toca «📋 Pegar».</div></div>
        ${texto ? `<div class="dictado"><b>${esc(texto)}</b></div><button class="btn btn-primary btn-xl" data-action="copiar-texto" data-texto="${esc(texto)}">📋 Copiar texto</button>` : ''}</div>`);
      return;
    }
    if (pidio || S.ajustes.abrirEnGasto) {
      sheetMov(null, 'gasto');
      if (texto) { const f = $('form[data-form=mov]'); if (f && f.elements.dictado) { f.elements.dictado.value = texto; sheetDirty = true; aplicarDictado(f); syncMovForm(f); } }
    }
  }, 900);
})();
// Resumen de la semana: aparece solo una vez por semana, al abrir la app
setTimeout(() => {
  if (!$('#sheet').hidden || historia) return;
  const k = iso(semanaAuto().ini);
  if (S.ajustes.resumenVisto === k) return;
  if (abrirResumen(false)) { S.ajustes.resumenVisto = k; save(); }
}, 2300);
// Logo de bienvenida: se ve ~1.6 s al abrir (o hasta que lo toques)
(function splash() {
  const el = $('#splash');
  if (!el) return;
  const quitar = () => { el.classList.add('fuera'); setTimeout(() => el.remove(), 600); };
  el.addEventListener('click', quitar, { once: true });
  setTimeout(quitar, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 600 : 1600);
})();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// Actualización automática: si hay versión nueva, se instala y la app se recarga sola (nunca con un formulario abierto)
let swReg = null;
let recargaPendiente = false;
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const habiaVersion = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habiaVersion) return;
    if ($('#sheet').hidden) location.reload(); else recargaPendiente = true;
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then((r) => { swReg = r; }).catch(() => {}));
}
// Al volver a la app: busca actualización y refresca la fecha si pasó la medianoche
document.addEventListener('visibilitychange', () => {
  if (document.hidden) soltarVoz();
  if (document.hidden) return;
  if (swReg) swReg.update().catch(() => {});
  if ($('#sheet').hidden) { if (recargaPendiente) location.reload(); else render(); }
});
