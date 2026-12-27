import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { EquirectangularTilesAdapter } from '@photo-sphere-viewer/equirectangular-tiles-adapter';
import { Relieve, rumboEscena } from './relieve.js';

const $ = (s, el = document) => el.querySelector(s);

/* Textos visibles de la interfaz. Se pueden cambiar desde data/proyecto.json -> "textos": { "clave": "valor" }
   (solo hay que poner las que cambian). Los {n} y {nombre} se reemplazan al usarlos. */
const TXT = {
  // menú
  menu_recorrido: 'Recorrido guiado', menu_info: 'Información', menu_ubicacion: 'Ubicación', menu_plano: 'Plano general',
  menu_etapas: 'Etapas y vistas', menu_lotes: 'Lotes disponibles', menu_galeria: 'Imágenes y videos',
  menu_atractivos: 'Atractivos cercanos', menu_brochure: 'Brochure', menu_contacto: 'Contacto', menu_sol: 'El sol en los lotes',
  // panel del sol
  sol_titulo: 'El sol en los lotes', sol_mes: 'Mes', sol_hora: 'Hora', sol_amanece: 'Amanece', sol_atardece: 'Atardece',
  sol_horas: '{h} h {m} min de sol', sol_ver: 'Mirar al sol', sol_dia: 'Ver el día',
  sol_ayuda: 'La línea dorada es el camino del sol ese día. Mueve la hora para ver la luz sobre los lotes.',
  sol_lote: 'Ver el sol',
  menu_medir: 'Medir distancias',
  // calculadora de cuotas
  cuotas_btn: 'Calcular cuotas', cuotas_valor: 'Valor del lote', cuotas_valor_ph: 'Escribe el valor del lote',
  cuotas_inicial: 'Cuota inicial', cuotas_plazo: 'Plazo', cuotas_meses: '{n} meses', cuotas_mensual: 'Cuota mensual',
  cuotas_saldo: 'Saldo a financiar', cuotas_enviar: 'Enviar esta simulación',
  cuotas_nota: 'Simulación de referencia. Las condiciones finales las confirma el asesor.',
  cuotas_interes: 'Interés {i} % mensual', cuotas_sin_interes: 'Cálculo sin incluir intereses',
  wa_cuotas: 'Hola, me interesa el lote {n} de {nombre}. Simulé: valor {valor}, cuota inicial {inicial} y {meses} cuotas de {cuota}.',
  // urgencia y comparación
  quedan: 'Quedan <b>{n}</b> de {total} lotes', quedan_pocos: 'Quedan <b>{n}</b> lotes',
  comparar: 'Comparar', comparar_quitar: 'Quitar', comparar_bandeja: 'Comparar {n} lotes', comparar_titulo: 'Comparar lotes',
  comparar_max: 'Puedes comparar hasta 3 lotes', comparar_agregado: 'Lote {n} agregado para comparar',
  precio_m2: 'Precio por m²', estado: 'Estado', ver: 'Ver',
  // medir
  medir_titulo: 'Medir distancias', medir_ayuda: 'Toca puntos sobre el terreno. Distancia horizontal aproximada; no reemplaza la topografía.',
  medir_total: 'Total', medir_deshacer: 'Deshacer', medir_borrar: 'Borrar', medir_cielo: 'Toca un punto del terreno',
  // estados de los lotes
  estado_disponible: 'Disponible', estado_reservado: 'Reservado', estado_vendido: 'Vendido', vendido_mayus: 'VENDIDO',
  // lotes y ficha
  lote: 'Lote', lotes: 'Lotes', etapa: 'Etapa', area: 'Área', precio: 'Precio', consultar: 'Consultar',
  ver_cerca: 'Ver de cerca', me_interesa: 'Me interesa', ver_disponibles: 'Ver disponibles', compartir: 'Compartir',
  enlace_copiado: 'Enlace copiado', copia_enlace: 'Copia este enlace:',
  // filtros y listas
  f_todos: 'Todos', f_disponible: 'Disponibles', f_reservado: 'Reservados', f_vendido: 'Vendidos',
  buscar_lote: 'Buscar lote por número…', sin_lotes: 'No hay lotes en esta categoría.', pronto: 'Pronto.',
  // plano, etapas, atractivos, ubicación, galería, contacto
  plano: 'Plano general', plano_ayuda: 'Toca un lote para verlo en el recorrido.',
  etapas_titulo: 'Etapas y vistas', vistas_grupo: 'Vistas', atractivos_titulo: 'Atractivos cercanos', que_hacer: 'Qué hacer en la zona',
  ubicacion: 'Ubicación', como_llegar: 'Cómo llegar', galeria: 'Imágenes y videos', brochure: 'Brochure', brochure_pag: 'Brochure página {n}',
  contacto: 'Contacto', whatsapp: 'WhatsApp', llamar: 'Llamar', telefono: 'Teléfono',
  ver_mapa: 'Ver en Google Maps', ver_instagram: 'Ver en Instagram', ver_youtube: 'Ver en YouTube', video: 'Video',
  abrir_brochure: 'Abrir el brochure', cerrar_foto: 'Cerrar la foto',
  // marcas sobre la esfera
  ir_a: 'Ir a {n}', clic_ver: 'Clic para ver',
  // mensajes de WhatsApp
  wa_lote: 'Hola, me interesa el lote {n} de {nombre}.', wa_agendar: 'Hola, quiero agendar un recorrido guiado virtual por {nombre}.',
  // visor y recorrido
  cargando: 'Cargando…', dos_dedos: 'Usa dos dedos para mover', ctrl_zoom: 'Ctrl + rueda para zoom',
  error_carga: 'No se pudo cargar el recorrido. Revisa la conexión.',
  hecho_por: 'Recorrido hecho por',
  en_preparacion: 'El recorrido virtual de {nombre} está en preparación. Escríbenos por WhatsApp.',
  vistas_btn_cerrar: 'Vistas ▸', vistas_btn_abrir: 'Vistas ▾',
  recorrido_cierre: 'Escríbenos por WhatsApp · precios y disponibilidad',
};
/** Textos de la interfaz con valor propio en proyecto.json "textos" que reemplazan HTML fijo de index.html. */
const TXT_DOM = { aviso_simulada: '#aviso-simulada', contactar: '#whatsapp span', agendar_banner: '#agendar span', atras: '#submenu .atras' };
const t = (k, v = {}) => String(TXT[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');

const ESTADOS = {
  disponible: { get txt() { return TXT.estado_disponible; }, var: '--disp', fill: 'rgba(63,174,106,.28)' },
  reservado:  { get txt() { return TXT.estado_reservado; },  var: '--resv', fill: 'rgba(240,190,60,.24)' },
  vendido:    { get txt() { return TXT.estado_vendido; },    var: '--vend', fill: 'rgba(225,75,60,.24)' },
};
const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const color = (estado) => getComputedStyle(document.documentElement).getPropertyValue(ESTADOS[estado]?.var || '--disp').trim();

const S = { proyecto: null, escenas: [], porId: {}, overlays: {}, pois: {}, lotes: {}, actual: null, marcasVisibles: true, resaltado: null, comparar: [] };

/* ---------------------------------------------------------------- datos */
// no-cache: siempre pregunta al servidor si hay versión nueva (si no la hay, responde 304 sin descargar)
async function json(url) { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url); return r.json(); }

function parseCSV(txt) {
  const filas = [];
  let fila = [], campo = '', comillas = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (comillas) {
      if (c === '"' && txt[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && txt[i + 1] === '\n') i++;
      fila.push(campo); filas.push(fila); fila = []; campo = '';
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  const cab = filas.shift().map((h) => h.trim().toLowerCase());
  return filas.filter((f) => f.some((x) => x.trim())).map((f) => Object.fromEntries(cab.map((h, i) => [h, (f[i] ?? '').trim()])));
}

async function cargarEstados(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  const filas = parseCSV(await r.text());
  S.lotes = {};
  for (const f of filas) {
    const n = parseInt(f.lote, 10);
    if (!n) continue;
    const est = (f.estado || 'disponible').toLowerCase();
    S.lotes[n] = { lote: n, etapa: f.etapa, area: +f.area_m2 || null, precio: +f.precio || null,
      estado: ESTADOS[est] ? est : 'disponible', notas: f.notas || '' };
  }
}

/* ---------------------------------------------------------------- visor */
let viewer, markers;
// Esferas en mosaicos (tools/optimizar_web.py): primero una base pequeña y luego solo los
// mosaicos visibles, en la resolución que pide la pantalla. Si falta alguna, se usa la imagen entera.
let usarMosaicos = false;
const imgDe = (esc) => {
  const t = esc.tiles;
  if (usarMosaicos) {
    return {
      baseUrl: `${t.dir}/base.${t.ext}`,
      levels: t.anchos.map((w) => ({ width: w, cols: w / t.tam, rows: w / t.tam / 2 })),
      tileUrl: (col, row, nivel) => `${t.dir}/${t.anchos[nivel]}/${col}_${row}.${t.ext}`,
    };
  }
  return (window.innerWidth <= 760 && esc.imagen_movil) ? esc.imagen_movil : esc.imagen;
};

/** Precarga en segundo plano la imagen base de las vistas enlazadas, para que el salto sea inmediato. */
function precargarVecinas(id) {
  const ir = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
  ir(() => (S.porId[id]?.enlaces || []).forEach((v) => {
    const e = S.porId[v]; if (!e) return;
    // la deja lista dentro del visor (decodificada); si no se puede, al menos en la caché del navegador
    const p = viewer.textureLoader?.preloadPanorama?.(imgDe(e));
    if (p) { p.catch(() => {}); return; }
    const img = new Image(); img.decoding = 'async';
    img.src = usarMosaicos ? `${e.tiles.dir}/base.${e.tiles.ext}` : imgDe(e);
  }));
}

function crearVisor(esc) {
  usarMosaicos = S.escenas.every((e) => e.tiles);
  viewer = new Viewer({
    container: $('#visor'),
    ...(usarMosaicos ? { adapter: [EquirectangularTilesAdapter, { showErrorTile: false, baseBlur: true }] } : {}),
    panorama: imgDe(esc),
    navbar: false,
    defaultYaw: esc.inicio?.yaw ?? 0,
    defaultPitch: -Math.PI / 2,
    defaultZoomLvl: 0,
    maxFov: 115,   // permite alejarse más (ver todo el loteo de una vez)
    fisheye: 2,
    mousewheelCtrlKey: false,
    touchmoveTwoFingers: false,
    loadingTxt: TXT.cargando,
    lang: { loading: TXT.cargando, twoFingers: TXT.dos_dedos, ctrlZoom: TXT.ctrl_zoom },
    plugins: [[MarkersPlugin, {}]],
  });
  markers = viewer.getPlugin(MarkersPlugin);
  markers.addEventListener('select-marker', ({ marker }) => alSeleccionar(marker));
  // Brújula: gira con la vista (yaw 0 = norte en las esferas, ya orientadas)
  const aguja = $('#brujula svg');
  viewer.addEventListener('position-updated', ({ position }) => { aguja.style.transform = `rotate(${-position.yaw}rad)`; });
  for (const ev of ['position-updated', 'zoom-updated', 'size-updated', 'render']) viewer.addEventListener(ev, pedirDespeje);
  viewer.addEventListener('ready', () => {
    $('#intro').classList.add('fuera');
    pintarMarcas(esc.id);
    introPlaneta(esc);
    // Enlace directo a un lote: al terminar la intro, mirar hacia él y abrir su ficha
    const n = parseInt(Q.get('lote'), 10);
    if (n) setTimeout(() => irALote(n), 3400);
    else if (Q.has('recorrido')) setTimeout(recorrido, 3600);
    if (EN_PAGINA) setTimeout(() => window.parent.postMessage({ tour: 'listo' }, '*'), 3400);   // al acabar la entrada
  }, { once: true });
}

/** Animación inicial "pequeño planeta" -> vista normal, como en los tours de referencia. */
function introPlaneta(esc) {
  const ini = esc.inicio || {};
  const dur = 3200, t0 = performance.now();
  const yaw1 = ini.yaw ?? 0, yaw0 = yaw1 - Math.PI * 0.9;
  const pitch1 = ini.pitch ?? -0.4, zoom1 = ini.zoom ?? 35;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const paso = (now) => {
    const t = Math.min(1, (now - t0) / dur), e = ease(t);
    viewer.setOption('fisheye', 2 * (1 - e));
    viewer.rotate({ yaw: yaw0 + (yaw1 - yaw0) * e, pitch: -Math.PI / 2 + (pitch1 + Math.PI / 2) * e });
    viewer.zoom(zoom1 * e);
    if (t < 1) requestAnimationFrame(paso); else viewer.setOption('fisheye', false);
  };
  requestAnimationFrame(paso);
}

/* ---------------------------------------------------------------- botón Volver
   Antes de cada salto (a un lote o a otra vista) se guarda dónde estaba el visitante. */
S.historial = [];
function guardarPosicion() {
  if (!viewer || !S.actual) return;
  const p = viewer.getPosition();
  const nuevo = { id: S.actual, yaw: p.yaw, pitch: p.pitch, zoom: viewer.getZoomLevel() };
  const ult = S.historial[S.historial.length - 1];
  if (ult && ult.id === nuevo.id && Math.abs(ult.yaw - nuevo.yaw) < 0.02 && Math.abs(ult.pitch - nuevo.pitch) < 0.02) return;
  S.historial.push(nuevo);
  if (S.historial.length > 30) S.historial.shift();
  actualizarVolver();
}
function actualizarVolver() { $('#volver').hidden = !S.historial.length; }
function volver() {
  const h = S.historial.pop();
  actualizarVolver();
  if (!h) return;
  cerrarFicha();
  const mirar = { yaw: h.yaw, pitch: h.pitch, zoom: h.zoom };
  if (h.id === S.actual) viewer.animate({ ...mirar, speed: '4rpm' });
  else irA(h.id, mirar, { sinHistorial: true });
}

async function irA(id, mirar, { sinHistorial = false, transicion = 1200 } = {}) {
  const esc = S.porId[id];
  if (!esc || id === S.actual) { if (mirar) viewer.animate({ ...mirar, speed: '3rpm' }); return; }
  if (!sinHistorial) guardarPosicion();
  cerrarFicha();
  markers.clearMarkers();
  const token = (S.nav = (S.nav || 0) + 1);   // si el usuario cambia de vista a mitad de transición, gana la última
  const pos = mirar ? { yaw: mirar.yaw, pitch: mirar.pitch } : { yaw: esc.inicio?.yaw ?? 0, pitch: esc.inicio?.pitch ?? -0.4 };
  try {
    await viewer.setPanorama(imgDe(esc), { position: pos, zoom: mirar?.zoom ?? esc.inicio?.zoom ?? 35, transition: transicion, showLoader: true });
  } catch { /* transición interrumpida */ }
  if (token !== S.nav) return;
  pintarMarcas(id);
}

/* ---------------------------------------------------------------- marcas */
function pintarMarcas(id) {
  S.actual = id;
  actualizarURL();
  precargarVecinas(id);
  const ov = S.overlays[id] || { lotes: [], zonas: [], enlaces: [], pois: [] };
  const lista = [];

  for (const l of ov.lotes) {
    const info = S.lotes[l.lote] || { estado: 'disponible' };
    const res = S.resaltado === l.lote;
    lista.push({
      id: `lote-${l.lote}`,
      polygon: l.poly,
      svgStyle: estiloPoligono(l.lote, res, l.dist_m),
      tooltip: { content: tooltipLote(l.lote), position: 'top center' },
      data: { tipo: 'lote', lote: l.lote },
      zIndex: 1,
    });
    lista.push({
      id: `etq-${l.lote}`,
      position: { yaw: l.label[0], pitch: l.label[1] },
      ...etiquetaLote(l.lote, l.dist_m, res),
      data: { tipo: 'lote', lote: l.lote },
      zIndex: res ? 7 : 2,
    });
  }

  for (const v of ov.vias || []) {
    const principal = v.tipo !== 'secundaria';
    lista.push({
      id: `via-${v.id}`,
      polyline: v.linea,
      svgStyle: { stroke: principal ? 'rgba(255,214,120,.95)' : 'rgba(255,255,255,.85)', strokeWidth: principal ? '2px' : '1.4px',
        strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' },
      tooltip: v.nombre ? { content: v.nombre, position: 'top center' } : undefined,
      data: { tipo: 'via' },
      zIndex: 3,
    });
  }

  for (const z of ov.zonas || []) {
    lista.push({ id: `zona-${z.id}`, polygon: z.poly, svgStyle: { fill: 'rgba(255,255,255,.12)', stroke: '#fff', strokeWidth: '2px', strokeDasharray: '8 6', cursor: 'pointer' },
      data: { tipo: 'zona', escena: z.escena }, tooltip: t('ir_a', { n: z.nombre }) });
    lista.push({ id: `zona-etq-${z.id}`, position: { yaw: z.label[0], pitch: z.label[1] + 0.03 },
      html: `<div class="etq-zona">${z.nombre}<small>${TXT.clic_ver}</small></div>`, anchor: 'bottom center', data: { tipo: 'zona', escena: z.escena }, zIndex: 5 });
  }

  for (const e of ov.enlaces) {
    const dest = S.porId[e.escena];
    if (!dest) continue;
    lista.push({ id: `enl-${e.escena}`, position: { yaw: e.yaw, pitch: e.pitch },
      // letrero pequeño que flota encima del punto (no tapa los números de los lotes)
      html: `<div class="enlace"><span>${dest.nombre}</span></div>`, anchor: 'bottom center',
      data: { tipo: 'enlace', escena: e.escena }, zIndex: 6 });
  }

  for (const p of ov.pois) {
    const poi = S.pois[p.id];
    if (!poi) continue;
    // letrero con el nombre y la distancia
    const km = p.dist_m / 1000;
    const dist = km < 10 ? `${km.toFixed(1).replace('.', ',')} km` : `${Math.round(km)} km`;
    lista.push({ id: `poi-${p.id}`, position: { yaw: p.yaw, pitch: Math.max(p.pitch, -1.5) },
      html: `<div class="pin-poi"><div><b>${poi.nombre}</b><span>${dist}</span></div></div>`,
      anchor: 'bottom center',
      tooltip: { content: poi.descripcion || poi.nombre, position: 'top center' },
      data: { tipo: 'poi', id: p.id }, zIndex: 4 });
  }

  markers.setMarkers(lista);
  if (SOL.activo) pintarSol();
  if (MED.activo) { MED.puntos = []; pintarMedida(); }   // las medidas son de cada vista
  $('#aviso-simulada').hidden = !S.porId[id]?.simulada;
  if (!S.marcasVisibles) markers.hideAllMarkers();
  document.querySelectorAll('.mini').forEach((m) => m.classList.toggle('activa', m.dataset.id === id));
  pedirDespeje();
}

/* Nada se monta encima de nada. A lo lejos los lotes se ven muy juntos: solo se muestran los números que
   caben con aire alrededor, con prioridad para el lote más cercano; los demás salen al acercarse. El color
   del lote sigue diciendo el estado, y tocándolo se abre su ficha aunque el número no se vea. */
let despejeEnEspera = 0, despejeFinal = 0;
function pedirDespeje() {
  clearTimeout(despejeFinal);
  despejeFinal = setTimeout(despejarLetreros, 450);   // repaso cuando la vista ya quedó quieta
  if (despejeEnEspera) return;
  despejeEnEspera = setTimeout(() => { despejeEnEspera = 0; despejarLetreros(); }, 180);
}
function despejarLetreros() {
  const AIRE_X = 9, AIRE_Y = 5;
  const puestos = [];
  const cabe = (a, ax, ay) => !puestos.some((b) => a.left < b.right + ax && a.right + ax > b.left && a.top < b.bottom + ay && a.bottom + ay > b.top);
  const caja = (e) => { const r = e.getBoundingClientRect(); return r.width ? r : null; };
  const todos = (sel) => [...document.querySelectorAll('#visor ' + sel)].map((e) => ({ e, r: caja(e) })).filter((x) => x.r);
  // 1) lo que siempre se ve: el lote abierto y los lugares cercanos
  todos('.pin-lote, .pin-poi div').forEach((x) => puestos.push(x.r));
  // 2) botones a otras vistas: si dos chocan queda el de más abajo en pantalla (el más cercano)
  todos('.enlace span').sort((a, b) => b.r.top - a.r.top).forEach(({ e, r }) => {
    const ok = cabe(r, 4, 3);
    e.parentElement.classList.toggle('tapado', !ok);
    if (ok) puestos.push(r);
  });
  // 3) números, del lote más cercano al más lejano
  const letreros = [];
  todos('.etq-lote').sort((a, b) => a.e.dataset.d - b.e.dataset.d).forEach(({ e, r }) => {
    const sm = e.querySelector('small'), s = sm && sm.getBoundingClientRect(), c = (r.left + r.right) / 2;
    // solo el número: centrado y con el ancho del texto, sin la línea de abajo
    const m = parseFloat(getComputedStyle(e).fontSize) * 0.65;
    const num = { left: c - m, right: c + m, top: r.top, bottom: s ? s.top - 1 : r.bottom };
    const ok = cabe(num, AIRE_X, AIRE_Y);
    e.classList.toggle('tapado', !ok);
    if (ok) puestos.push(num);
    if (sm) letreros.push({ sm, s, num, ok });
  });
  // 4) la palabra VENDIDO, solo donde sobra espacio
  for (const l of letreros) {
    const i = puestos.indexOf(l.num);
    if (i >= 0) puestos.splice(i, 1);          // su propio número no le estorba
    const ok = l.ok && cabe(l.s, 4, 1);
    l.sm.classList.toggle('tapado', !ok);
    if (i >= 0) puestos.push(l.num);
    if (ok) puestos.push(l.s);
  }
}

/* Lotes como en los tours de referencia: relleno verde cristal, que deja ver el terreno (dos tonos alternados para distinguir
   vecinos), borde blanco y número grande encima. Vendidos en rojo, reservados en amarillo. */
function estiloPoligono(n, activo, dist = 0) {
  const est = (S.lotes[n] || {}).estado || 'disponible';
  const fill = est === 'disponible' ? (n % 2 ? 'rgba(150,240,165,.19)' : 'rgba(60,200,115,.25)') : ESTADOS[est].fill;
  return { fill, stroke: activo ? '#ffe9a8' : (dist > 350 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.85)'), strokeWidth: activo ? '2.4px' : (dist > 350 ? '.5px' : dist > 220 ? '.8px' : '1.2px'), cursor: 'pointer' };
}

/** Número del lote. Los lotes muy cercanos (o el que se está viendo) llevan un pin con número y área. */
function etiquetaLote(n, dist, activo) {
  const info = S.lotes[n] || { estado: 'disponible' };
  const num = String(n).padStart(2, '0');
  const vendido = info.estado === 'vendido';
  // el pin con área sale solo en el lote que se abre; los demás llevan todos el mismo número parejo
  if (activo) {
    const abajo = vendido ? TXT.vendido_mayus : (info.area ? `${Math.round(info.area).toLocaleString('es-CO')} m²` : '');
    return { html: `<div class="pin-lote ${info.estado}"><b>${num}</b>${abajo ? `<span>${abajo}</span>` : ''}</div>`, anchor: 'bottom center' };
  }
  return { html: `<div class="etq-lote ${info.estado}" data-d="${dist || 0}">${num}${vendido ? `<small>${TXT.vendido_mayus}</small>` : ''}</div>`, anchor: 'center center' };
}

function tooltipLote(n) {
  const l = S.lotes[n] || {};
  return `<b>${TXT.lote} ${n}</b>${l.area ? ` · ${Math.round(l.area).toLocaleString('es-CO')} m²` : ''}<br>${ESTADOS[l.estado || 'disponible'].txt}`;
}

function alSeleccionar(marker) {
  const d = marker.data || {};
  if (MED.activo) return;   // midiendo: los toques son puntos, no abren fichas
  if (d.tipo === 'lote') abrirFicha(d.lote);
  else if (d.tipo === 'zona' || d.tipo === 'enlace') irA(d.escena);
  else if (d.tipo === 'poi') abrirPoi(d.id);
}

/* ---------------------------------------------------------------- ficha de lote */
function mejorEscenaPara(n) {
  let mejor = null;
  for (const [id, ov] of Object.entries(S.overlays)) {
    const l = ov.lotes.find((x) => x.lote === n);
    if (l && (!mejor || l.dist_m < mejor.l.dist_m)) mejor = { id, l };
  }
  return mejor;
}

function waLink(texto) { return `https://wa.me/${S.proyecto.whatsapp}?text=${encodeURIComponent(texto)}`; }

function abrirFicha(n) {
  const l = S.lotes[n] || { lote: n, estado: 'disponible' };
  const est = ESTADOS[l.estado];
  const mejor = mejorEscenaPara(n);
  const yaEstoy = mejor && mejor.id === S.actual;
  $('#ficha-contenido').innerHTML = `
    <div class="ficha-num">${TXT.lote} ${String(n).padStart(2, '0')}<small>${l.etapa ? `${TXT.etapa} ${l.etapa}` : ''}</small></div>
    <span class="estado" style="--c:${color(l.estado)}">${est.txt}</span>
    <div class="ficha-datos">
      <div>${TXT.area}<b>${l.area ? `${Math.round(l.area).toLocaleString('es-CO')} m²` : '—'}</b></div>
      <div>${TXT.precio}<b>${l.estado === 'vendido' ? '—' : (l.precio ? COP.format(l.precio) : TXT.consultar)}</b></div>
    </div>
    ${l.notas ? `<p style="margin:-4px 0 12px;font-size:13px">${l.notas}</p>` : ''}
    <div class="botones">
      ${mejor && !yaEstoy ? `<button class="btn btn-1" data-ver="${n}">${TXT.ver_cerca}</button>` : ''}
      ${l.estado !== 'vendido'
        ? `<a class="btn btn-2" target="_blank" rel="noopener" href="${waLink(t('wa_lote', { n, nombre: S.proyecto.nombre }))}">${TXT.me_interesa}</a>`
        : `<button class="btn btn-3" data-disponibles>${TXT.ver_disponibles}</button>`}
      ${puedeCalcular(l) ? `<button class="btn btn-1 btn-cuotas" data-cuotas>${TXT.cuotas_btn}</button>` : ''}
      <button class="btn btn-3" data-compartir>${TXT.compartir}</button>
      <button class="btn btn-3 btn-sol" data-sol>${TXT.sol_lote}</button>
      <button class="btn btn-3 btn-comparar" data-comparar>${S.comparar.includes(n) ? '✓ ' : ''}${TXT.comparar}</button>
    </div>
    <div class="cuotas" hidden></div>`;
  $('#ficha').hidden = false;
  resaltar(n);
  S.loteAbierto = n; actualizarURL();
  $('#ficha [data-compartir]').addEventListener('click', () => compartir(n));
  $('#ficha [data-sol]').addEventListener('click', () => abrirSol(n));
  $('#ficha [data-cuotas]')?.addEventListener('click', () => calculadora(n));
  $('#ficha [data-comparar]').addEventListener('click', (e) => {
    alternarComparar(n);
    e.currentTarget.textContent = (S.comparar.includes(n) ? '✓ ' : '') + TXT.comparar;
  });
  $('#ficha [data-ver]')?.addEventListener('click', () => {
    irA(mejor.id, { yaw: mejor.l.label[0], pitch: Math.min(mejor.l.label[1] + 0.12, 0), zoom: 40 }).then(() => resaltar(n));
  });
  $('#ficha [data-disponibles]')?.addEventListener('click', () => { cerrarFicha(); abrirLotes('disponible'); });
}

function estiloLote(k, activo) {
  const l = S.overlays[S.actual]?.lotes.find((x) => x.lote === k);
  if (!l) return;   // el lote no aparece en esta escena
  try {
    markers.updateMarker({ id: `lote-${k}`, svgStyle: estiloPoligono(k, activo, l.dist_m) });
    markers.updateMarker({ id: `etq-${k}`, ...etiquetaLote(k, l.dist_m, activo), zIndex: activo ? 7 : 2 });
    pedirDespeje();
  } catch { /* marcas aún no pintadas */ }
}

function resaltar(n) {
  if (S.resaltado != null && S.resaltado !== n) estiloLote(S.resaltado, false);
  S.resaltado = n;
  if (n != null) estiloLote(n, true);
}

function cerrarFicha() { $('#ficha').hidden = true; resaltar(null); S.loteAbierto = null; actualizarURL(); }

/* ---------------------------------------------------------------- enlaces para compartir: ?vista=<id>&lote=<n> */
const Q = new URLSearchParams(location.search);
/* Dentro de la página (index.html lo abre con ?en=pagina): avisa cuando está listo, recibe a qué lote
   o vista ir, y el botón Inicio cierra el recorrido en vez de cargar la página otra vez. */
const EN_PAGINA = Q.get('en') === 'pagina' && window.parent !== window;
$('#salir')?.addEventListener('click', (ev) => {
  if (!EN_PAGINA) return;
  ev.preventDefault();
  window.parent.postMessage({ tour: 'volver' }, '*');
});
addEventListener('message', (ev) => {
  if (!EN_PAGINA || ev.source !== window.parent || !viewer) return;
  const d = ev.data || {};
  if (d.lote) irALote(Number(d.lote));
  else if (d.vista && S.porId[d.vista] && d.vista !== S.actual) irA(d.vista);
});
function enlace({ vista = S.actual, lote = S.loteAbierto } = {}) {
  const u = new URL(location.href);
  u.search = ''; u.hash = '';
  if (lote) u.searchParams.set('lote', lote); else if (vista) u.searchParams.set('vista', vista);
  return u.toString();
}
function actualizarURL() { try { history.replaceState(null, '', enlace()); } catch { /* file:// */ } }
/* Enlace para enviar a otra persona. Dentro de la página, la dirección de este marco no le sirve a nadie:
   se arma con la dirección pública (data-enlace en <html>, o la de la página que lo contiene) y #tour-lote-N. */
function enlacePublico(lote) {
  let base = document.documentElement.dataset.enlace || '';
  if (!base && EN_PAGINA) { try { base = window.parent.location.origin + window.parent.location.pathname; } catch { /* otro sitio */ } }
  if (!base) return enlace({ lote });
  return base.replace(/#.*$/, '') + (lote ? `#tour-lote-${lote}` : S.actual ? `#tour-${S.actual}` : '#tour');
}
/* Se copia en el mismo clic, sin esperar nada antes. Si el navegador no deja, el enlace queda a la vista para copiarlo a mano. */
function compartir(lote) {
  const url = enlacePublico(lote);
  const aMano = () => {
    modal(`<h2>${TXT.copia_enlace}</h2><input class="enlace-copiar" readonly value="${url.replace(/"/g, '&quot;')}" aria-label="${TXT.copia_enlace}">`);
    const c = $('.enlace-copiar'); c.addEventListener('focus', () => c.select()); c.addEventListener('click', () => c.select());
  };
  if (!navigator.clipboard?.writeText) { aMano(); return; }
  navigator.clipboard.writeText(url).then(() => avisoBreve(TXT.enlace_copiado), aMano);
}
function avisoBreve(txt) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = txt;
  document.body.append(d); setTimeout(() => d.remove(), 2200);
}

function irALote(n) {
  const actual = S.overlays[S.actual]?.lotes.find((x) => x.lote === n);
  const mejor = mejorEscenaPara(n);
  if (window.innerWidth <= 760) togglePanel(false);
  if (actual && (!mejor || actual.dist_m <= mejor.l.dist_m * 1.5)) {
    guardarPosicion();
    viewer.animate({ yaw: actual.label[0], pitch: Math.min(actual.label[1] + 0.1, 0), zoom: 45, speed: '4rpm' });
    abrirFicha(n);
  } else if (mejor) {
    irA(mejor.id, { yaw: mejor.l.label[0], pitch: Math.min(mejor.l.label[1] + 0.12, 0), zoom: 40 }).then(() => abrirFicha(n));
  } else abrirFicha(n);
}

/* ---------------------------------------------------------------- recorrido guiado
   Paseo automático por las vistas con textos en pantalla (para mostrar el proyecto o grabar
   la pantalla). Se abre con ?recorrido=1 o desde el menú; se detiene al tocar la pantalla. */
const R = { activo: false, token: 0 };
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
function subtitulo(txt) {
  const d = $('#subtitulo');
  d.classList.remove('entra'); void d.offsetWidth;   // reinicia la animación de entrada
  d.textContent = txt || ''; d.hidden = !txt; if (txt) d.classList.add('entra');
}
/* Curvas de movimiento: suave = arranca y frena; entra = acelera (impulso hacia adelante);
   sale = frena al final (llegada); lineal = velocidad constante (paneo continuo de dron). */
const CURVAS = {
  suave: (t) => t * t * (3 - 2 * t),
  entra: (t) => t * t * t,
  sale: (t) => 1 - Math.pow(1 - t, 3),
  lineal: (t) => t,
};
const difAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));   // giro más corto de a hacia b

/** Movimiento de cámara como un dron: giro, inclinación y zoom a la vez. */
function girar(ms, dYaw, pitch = null, zoom = null, curva = 'suave') {
  return new Promise((ok) => {
    const p0 = viewer.getPosition(), z0 = viewer.getZoomLevel(), t0 = performance.now(), tok = R.token;
    const suave = CURVAS[curva] || CURVAS.suave;
    const paso = (now) => {
      if (tok !== R.token) return ok();
      const t = Math.min(1, (now - t0) / ms), e = suave(t);
      viewer.rotate({ yaw: p0.yaw + dYaw * e, pitch: pitch === null ? p0.pitch : p0.pitch + (pitch - p0.pitch) * e });
      if (zoom !== null) viewer.zoom(z0 + (zoom - z0) * e);
      if (t < 1) requestAnimationFrame(paso); else ok();
    };
    requestAnimationFrame(paso);
  });
}
async function recorrido() {
  if (R.activo) { pararRecorrido(); return; }
  R.activo = true;
  const tok = ++R.token;
  const sigue = () => R.activo && tok === R.token;
  document.body.classList.add('en-recorrido');
  $('#modal').hidden = true; cerrarFicha();
  if (window.innerWidth <= 760 || $('#panel').classList.contains('abierto')) togglePanel(false);
  // Hacia dónde queda algo desde la vista actual (ya calculado en overlays.json)
  const yawPoi = (id) => S.overlays[S.actual]?.pois.find((p) => p.id === id)?.yaw;
  const yawActual = () => viewer.getPosition().yaw;
  const mirarA = (yaw) => (yaw == null ? 0 : difAng(yawActual(), yaw));
  /** Dirección promedio de los lotes cercanos que se ven desde la vista actual (y su inclinación). */
  const centroLotes = (maxDist = 450, etapa = null) => {
    const ls = (S.overlays[S.actual]?.lotes || []).filter((l) => l.dist_m <= maxDist
      && (etapa == null || String(S.lotes[l.lote]?.etapa) === String(etapa)));
    if (!ls.length) return null;
    const s = ls.reduce((a, l) => [a[0] + Math.sin(l.label[0]), a[1] + Math.cos(l.label[0]), a[2] + l.label[1]], [0, 0, 0]);
    return { yaw: Math.atan2(s[0], s[1]), pitch: Math.max(-0.9, Math.min(-0.2, s[2] / ls.length + 0.08)) };
  };
  /** Paneo de dron sobre los lotes: pasa de un lado al otro del grupo de lotes a velocidad constante. */
  const paneo = async (ms, ancho = 1.1, etapa = null, zoom = 30) => {
    const c = centroLotes(450, etapa) || centroLotes(900);
    if (!sigue() || !c) return;
    const ini = c.yaw - ancho / 2, d0 = difAng(yawActual(), ini);
    await girar(Math.min(1400, 300 + Math.abs(d0) * 700), d0, c.pitch, zoom, 'suave');   // se ubica al inicio del grupo
    if (sigue()) await girar(ms, ancho, c.pitch, zoom + 4, 'lineal');
  };

  /** "Vuelo" de una vista a otra: apunta hacia ella, empuja hacia adelante y llega
      todavía con zoom, abriéndose al llegar (como un dron que avanza y frena). */
  const volar = async (vista, txt) => {
    if (!sigue() || !S.porId[vista]) return;
    const enl = S.overlays[S.actual]?.enlaces.find((e) => e.escena === vista);
    // carga la vista siguiente mientras la cámara apunta y avanza, para que el salto no se detenga
    const lista = Promise.resolve(viewer.textureLoader?.preloadPanorama?.(imgDe(S.porId[vista]))).catch(() => {});
    if (enl) {
      // apunta hacia la vista siguiente pero mirando al frente (un dron avanza hacia el horizonte, no hacia el suelo)
      await girar(900, mirarA(enl.yaw), Math.max(enl.pitch, -0.3), 34, 'suave');
      if (!sigue()) return;
      await girar(600, 0, null, 58, 'entra');
    }
    await Promise.race([lista, espera(2500)]);
    if (!sigue()) return;
    subtitulo(txt);
    const yaw = enl ? enl.yaw : yawActual();
    await irA(vista, { yaw, pitch: -0.25, zoom: 48 }, { sinHistorial: true, transicion: 550 });
    if (!sigue()) return;
    await girar(1100, 0.12, -0.32, 30, 'sale');
  };

  const { intro, pasos, cierre } = pasosRecorrido();
  const primera = S.escenas[0].id;
  subtitulo('');
  // 1. Despegue: mirando hacia abajo, se eleva y gira hasta encontrar el punto de interés (o el norte)
  if (S.actual !== primera) await irA(primera, null, { sinHistorial: true, transicion: 500 });
  if (!sigue()) return;
  const yIntro = yawPoi(intro.mirar_poi) ?? 0;
  viewer.rotate({ yaw: yIntro - 1.7, pitch: -1.45 }); viewer.zoom(42);
  subtitulo(intro.texto);
  await girar(5200, 1.7, -0.26, 18, 'suave');
  // 2. Se acerca despacio (con un segundo texto opcional)
  if (sigue()) { if (intro.texto2) subtitulo(intro.texto2); await girar(3200, 0.22, -0.2, 36, 'lineal'); }
  // 3. Cada paso: vuela a la vista, (opcional) mira un punto de interés y hace un paneo sobre los lotes
  for (const p of pasos) {
    if (!sigue()) break;
    if (!S.porId[p.vista]) continue;
    await volar(p.vista, p.texto);
    if (p.mirar_poi && sigue()) {
      const y = yawPoi(p.mirar_poi);
      if (y != null) await girar(2200, mirarA(y), -0.2, 30, 'suave');
    }
    if (p.paneo) {
      const o = typeof p.paneo === 'object' ? p.paneo : {};
      await paneo(o.ms ?? 3200, o.ancho ?? 1.1, o.etapa ?? p.etapa ?? null, o.zoom ?? 30);
    }
  }
  // 4. Cierre: se aleja mostrando todo el proyecto
  await volar(cierre.vista, cierre.texto);
  if (sigue()) {
    $('#whatsapp').classList.add('latido');
    await girar(4200, mirarA(yawPoi(cierre.mirar_poi ?? intro.mirar_poi)), -0.2, 8, 'suave');
    await espera(1800);
  }
  if (sigue()) pararRecorrido();
}
/** Pasos del recorrido. Si proyecto.json trae "recorrido" se usa; si no, se genera uno recorriendo las vistas en orden.
    Cada elemento: { vista, texto, mirar_poi?, paneo? (true | {ms, ancho, etapa, zoom}) }.
    Opcionales: { tipo: "intro", texto, texto2?, mirar_poi? } y { tipo: "cierre", texto?, vista?, mirar_poi? }. */
function pasosRecorrido() {
  const P = S.proyecto, primera = S.escenas[0].id;
  const cfg = Array.isArray(P.recorrido) && P.recorrido.length ? P.recorrido : null;
  const lista = cfg ? cfg.map((x) => ({ ...x })) : S.escenas.slice(1).map((e) => ({ vista: e.id, texto: e.nombre, paneo: true }));
  const poi0 = (S.overlays[primera]?.pois || []).find((p) => S.pois[p.id])?.id ?? null;
  const intro = lista.find((p) => p.tipo === 'intro') || { tipo: 'intro' };
  intro.texto ??= [P.nombre, P.subtitulo].filter(Boolean).join(' · ');
  intro.mirar_poi ??= poi0;
  const cierre = lista.find((p) => p.tipo === 'cierre') || { tipo: 'cierre' };
  cierre.texto ??= TXT.recorrido_cierre;
  cierre.vista ??= primera;
  return { intro, cierre, pasos: lista.filter((p) => !p.tipo) };
}
function pararRecorrido() {
  R.activo = false; R.token++;
  subtitulo('');
  document.body.classList.remove('en-recorrido');
  $('#whatsapp').classList.remove('latido');
}

/* ---------------------------------------------------------------- calculadora de cuotas
   proyecto.json "financiacion": { "inicial_min_pct": 30, "meses_max": 36, "interes_mensual_pct": 0 }.
   Sin "financiacion" no aparece. Si el lote no tiene precio, la persona escribe el valor. */
function puedeCalcular(l) { return !!S.proyecto.financiacion && l.estado !== 'vendido'; }
const numero = (txt) => +String(txt).replace(/\D/g, '') || 0;

function calculadora(n) {
  const caja = $('#ficha .cuotas');
  if (!caja.hidden) { caja.hidden = true; return; }
  const l = S.lotes[n] || {};
  const f = S.proyecto.financiacion;
  const minPct = f.inicial_min_pct ?? 30, maxMeses = f.meses_max ?? 36, i = (f.interes_mensual_pct ?? 0) / 100;
  caja.innerHTML = `
    <div class="cu-fila">${TXT.cuotas_valor}
      ${l.precio ? `<b>${COP.format(l.precio)}</b>` : `<input id="cu-valor" inputmode="numeric" placeholder="${TXT.cuotas_valor_ph}" autocomplete="off">`}</div>
    <label class="cu-fila">${TXT.cuotas_inicial} <b id="cu-ini-txt"></b>
      <input id="cu-ini" type="range" min="${minPct}" max="90" step="5" value="${minPct}"></label>
    <label class="cu-fila">${TXT.cuotas_plazo} <b id="cu-mes-txt"></b>
      <input id="cu-mes" type="range" min="1" max="${maxMeses}" step="1" value="${Math.min(24, maxMeses)}"></label>
    <div class="cu-resultado"><small>${TXT.cuotas_mensual}</small><b id="cu-cuota">—</b>
      <span id="cu-detalle"></span></div>
    <a class="btn btn-2" id="cu-wa" target="_blank" rel="noopener">${TXT.cuotas_enviar}</a>
    <p class="cu-nota">${TXT.cuotas_nota}</p>`;
  caja.hidden = false;
  const calc = () => {
    const valor = l.precio || numero($('#cu-valor')?.value);
    const pct = +$('#cu-ini').value, meses = +$('#cu-mes').value;
    const inicial = Math.round(valor * pct / 100), saldo = valor - inicial;
    const cuota = i > 0 ? saldo * i / (1 - Math.pow(1 + i, -meses)) : saldo / meses;
    $('#cu-ini-txt').textContent = `${pct} %${valor ? ' · ' + COP.format(inicial) : ''}`;
    $('#cu-mes-txt').textContent = t('cuotas_meses', { n: meses });
    $('#cu-cuota').textContent = valor ? COP.format(Math.round(cuota)) : '—';
    $('#cu-detalle').textContent = valor ? `${TXT.cuotas_saldo}: ${COP.format(saldo)} · ${i > 0 ? t('cuotas_interes', { i: f.interes_mensual_pct }) : TXT.cuotas_sin_interes}` : '';
    const wa = $('#cu-wa');
    wa.classList.toggle('inactivo', !valor);
    wa.href = valor ? waLink(t('wa_cuotas', { n, nombre: S.proyecto.nombre, valor: COP.format(valor), inicial: COP.format(inicial), meses, cuota: COP.format(Math.round(cuota)) })) : '#';
  };
  const v = $('#cu-valor');
  if (v) v.addEventListener('input', () => { const x = numero(v.value); v.value = x ? x.toLocaleString('es-CO') : ''; calc(); });
  $('#cu-ini').addEventListener('input', calc);
  $('#cu-mes').addEventListener('input', calc);
  calc();
  (v || $('#cu-ini')).focus({ preventScroll: true });
  caja.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* ---------------------------------------------------------------- "quedan X lotes" */
function construirQuedan() {
  if (S.proyecto.urgencia === false) return;
  const todos = Object.values(S.lotes);
  const disp = todos.filter((l) => l.estado === 'disponible').length;
  if (!todos.length || !disp) return;
  const d = document.createElement('button');
  d.id = 'quedan'; d.type = 'button';
  const pocos = disp <= Math.max(3, todos.length * 0.15);
  d.innerHTML = `<span>${t(pocos ? 'quedan_pocos' : 'quedan', { n: disp, total: todos.length })}</span>
    <i style="--p:${Math.round(100 * (todos.length - disp) / todos.length)}%"></i>`;
  d.classList.toggle('pocos', pocos);
  d.addEventListener('click', () => { togglePanel(true); abrirLotes('disponible'); });
  document.body.append(d);
}

/* ---------------------------------------------------------------- comparar lotes (hasta 3) */
function alternarComparar(n) {
  const k = S.comparar.indexOf(n);
  if (k >= 0) S.comparar.splice(k, 1);
  else if (S.comparar.length >= 3) { avisoBreve(TXT.comparar_max); return; }
  else { S.comparar.push(n); avisoBreve(t('comparar_agregado', { n })); }
  bandejaComparar();
}
function bandejaComparar() {
  let b = $('#bandeja-comparar');
  if (!b) {
    b = document.createElement('div'); b.id = 'bandeja-comparar';
    document.body.append(b);
  }
  b.hidden = !S.comparar.length;
  b.innerHTML = `<button type="button" data-abrir>⇄ ${t('comparar_bandeja', { n: S.comparar.length })}</button>
    <button type="button" data-vaciar aria-label="${TXT.comparar_quitar}">×</button>`;
  b.querySelector('[data-abrir]').addEventListener('click', abrirComparar);
  b.querySelector('[data-vaciar]').addEventListener('click', () => { S.comparar = []; bandejaComparar(); });
}
function abrirComparar() {
  const lotes = S.comparar.map((n) => S.lotes[n] || { lote: n, estado: 'disponible' });
  const fila = (titulo, f) => `<tr><th>${titulo}</th>${lotes.map((l) => `<td>${f(l)}</td>`).join('')}</tr>`;
  const area = (l) => (l.area ? `${Math.round(l.area).toLocaleString('es-CO')} m²` : '—');
  const precio = (l) => (l.estado === 'vendido' ? '—' : l.precio ? COP.format(l.precio) : TXT.consultar);
  const m2 = (l) => (l.precio && l.area && l.estado !== 'vendido' ? COP.format(Math.round(l.precio / l.area)) : '—');
  // resalta el mejor valor de cada fila (mayor área, menor precio por m²)
  const maxArea = Math.max(...lotes.map((l) => l.area || 0));
  modal(`<h2>${TXT.comparar_titulo}</h2>
    <div class="tabla-comparar"><table>
      <thead><tr><th></th>${lotes.map((l) => `<th>${TXT.lote} ${String(l.lote).padStart(2, '0')}</th>`).join('')}</tr></thead>
      <tbody>
        ${fila(TXT.estado, (l) => `<span class="estado" style="--c:${color(l.estado)}">${ESTADOS[l.estado].txt}</span>`)}
        ${fila(TXT.etapa, (l) => l.etapa || '—')}
        ${fila(TXT.area, (l) => (l.area && l.area === maxArea && lotes.length > 1 ? `<b class="mejor">${area(l)}</b>` : area(l)))}
        ${fila(TXT.precio, precio)}
        ${fila(TXT.precio_m2, m2)}
        ${fila('', (l) => `<button class="btn btn-3" data-ver-lote="${l.lote}">${TXT.ver}</button>
          <button class="btn-quitar" data-quitar="${l.lote}">${TXT.comparar_quitar}</button>`)}
      </tbody></table></div>
    <a class="btn btn-2 btn-ancho" target="_blank" rel="noopener"
       href="${waLink(t('wa_lote', { n: S.comparar.join(', '), nombre: S.proyecto.nombre }))}">${TXT.me_interesa}</a>`);
  document.querySelectorAll('[data-ver-lote]').forEach((b) => b.addEventListener('click', () => { cerrarModal(); irALote(+b.dataset.verLote); }));
  document.querySelectorAll('[data-quitar]').forEach((b) => b.addEventListener('click', () => {
    alternarComparar(+b.dataset.quitar);
    S.comparar.length ? abrirComparar() : cerrarModal();
  }));
}

/* ---------------------------------------------------------------- medir distancias
   Cada toque se lleva al punto real del terreno con el relieve (data/relieve.json, ver relieve.js).
   Sin ese archivo la opción no sale en el menú: suponer el suelo plano da medidas muy equivocadas. */
const MED = { activo: false, puntos: [], relieve: null };

const sueloDe = (yaw, pitch) => MED.relieve.punto(S.porId[S.actual], yaw, pitch);
const aEsfera = (p) => MED.relieve.direccion(S.porId[S.actual], p.e, p.n);
async function cargarRelieve() {
  try { MED.relieve = new Relieve(await json('data/relieve.json')); } catch { return; }   // proyecto sin relieve
  const b = $('#menu [data-clave="medir"]'); if (b) b.hidden = false;
}
const metrosTxt = (m) => (m >= 1000 ? `${(m / 1000).toFixed(2).replace('.', ',')} km` : `${Math.round(m)} m`);

function pintarMedida() {
  if (!markers) return;
  markers.getMarkers?.().filter((m) => String(m.id).startsWith('med-')).forEach((m) => markers.removeMarker(m.id));
  const P = MED.puntos;
  let total = 0;
  P.forEach((p, k) => {
    markers.addMarker({ id: `med-p${k}`, position: { yaw: aEsfera(p)[0], pitch: aEsfera(p)[1] }, anchor: 'center center', zIndex: 10,
      html: '<div class="med-punto"></div>', data: { tipo: 'medir' } });
    if (!k) return;
    const a = P[k - 1], tramo = Math.hypot(p.e - a.e, p.n - a.n);
    total += tramo;
    const linea = [];
    for (let s = 0; s <= 16; s++) linea.push(aEsfera({ e: a.e + (p.e - a.e) * s / 16, n: a.n + (p.n - a.n) * s / 16 }));
    for (let s = 1; s < linea.length; s++) {
      while (linea[s][0] - linea[s - 1][0] > Math.PI) linea[s][0] -= 2 * Math.PI;
      while (linea[s - 1][0] - linea[s][0] > Math.PI) linea[s][0] += 2 * Math.PI;
    }
    markers.addMarker({ id: `med-l${k}`, polyline: linea, zIndex: 9, data: { tipo: 'medir' },
      svgStyle: { stroke: '#fff', strokeWidth: '3px', strokeDasharray: '8 5', fill: 'none', filter: 'drop-shadow(0 0 2px #000)' } });
    const m = aEsfera({ e: (a.e + p.e) / 2, n: (a.n + p.n) / 2 });
    markers.addMarker({ id: `med-t${k}`, position: { yaw: m[0], pitch: m[1] }, anchor: 'bottom center', zIndex: 11,
      html: `<span class="med-tramo">${metrosTxt(tramo)}</span>`, data: { tipo: 'medir' } });
  });
  $('#medir-total').textContent = P.length > 1 ? metrosTxt(total) : '—';
}

function abrirMedir() {
  if (!viewer || !MED.relieve) return;
  if (SOL.activo) cerrarSol();
  cerrarFicha(); cerrarModal();
  if (window.innerWidth < 1100) togglePanel(false);
  let p = $('#medir');
  if (!p) {
    p = document.createElement('div'); p.id = 'medir';
    p.innerHTML = `<b class="med-titulo">${TXT.medir_titulo}</b>
      <span class="med-total">${TXT.medir_total}: <b id="medir-total">—</b></span>
      <button type="button" data-deshacer>${TXT.medir_deshacer}</button>
      <button type="button" data-borrar>${TXT.medir_borrar}</button>
      <button type="button" class="cerrar" aria-label="Cerrar">×</button>
      <small>${TXT.medir_ayuda}</small>`;
    document.body.append(p);
    p.querySelector('[data-deshacer]').addEventListener('click', () => { MED.puntos.pop(); pintarMedida(); });
    p.querySelector('[data-borrar]').addEventListener('click', () => { MED.puntos = []; pintarMedida(); });
    p.querySelector('.cerrar').addEventListener('click', cerrarMedir);
    // se escucha el toque directo sobre el visor (también encima de un lote) y se descarta si fue un arrastre
    const visor = $('#visor');
    let ini = null;
    visor.addEventListener('pointerdown', (e) => { ini = { x: e.clientX, y: e.clientY }; }, true);
    visor.addEventListener('click', (e) => {
      if (!MED.activo || !ini || Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 6) return;
      const r = visor.getBoundingClientRect();
      const c = viewer.dataHelper.viewerCoordsToSphericalCoords({ x: e.clientX - r.left, y: e.clientY - r.top });
      if (!c) return;
      const s = sueloDe(c.yaw, c.pitch);
      if (!s) { avisoBreve(TXT.medir_cielo); return; }
      MED.puntos.push(s); pintarMedida();
    }, true);
  }
  MED.activo = true; MED.puntos = [];
  p.hidden = false;
  document.body.classList.add('midiendo');
  pintarMedida();
}
function cerrarMedir() {
  MED.activo = false; MED.puntos = [];
  pintarMedida();
  $('#medir').hidden = true;
  document.body.classList.remove('midiendo');
}

/* ---------------------------------------------------------------- el sol en los lotes
   Calcula dónde está el sol (fórmulas astronómicas simplificadas, error < 1°) para la ubicación
   del proyecto, dibuja su camino del día sobre la esfera y tiñe la imagen según la hora:
   amanecer y atardecer dorados, noche azul. Las esferas están orientadas: yaw = azimut - heading. */
const SOL = { activo: false, mes: 0, min: 0, anim: 0 };
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const RAD = Math.PI / 180;

function posSol(ms, lat, lon) {
  const d = ms / 86400000 - 10957.5;                        // días desde J2000
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15;
  const H = (gmst + lon) * RAD - ra;
  const la = lat * RAD;
  const el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(dec), Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.sin(la) * Math.cos(H));
  return { az, el };   // radianes; az desde el norte, horario
}

function solCtx() {
  const u = S.proyecto.ubicacion || {};
  const esc = S.porId[S.actual] || {};
  const lat = esc.lat ?? u.lat, lon = esc.lon ?? u.lon;
  const tz = S.proyecto.zona_horaria ?? -5;
  const hoy = new Date();
  const dia = SOL.mes === hoy.getMonth() ? hoy.getDate() : 21;
  const base = Date.UTC(hoy.getFullYear(), SOL.mes, dia) - tz * 3600000;   // medianoche local en UTC
  return { lat, lon, base, heading: rumboEscena(esc) };
}
const solEn = (c, min) => posSol(c.base + min * 60000, c.lat, c.lon);
const yawSol = (c, p) => { let y = p.az - c.heading; y = ((y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return y; };

function horaTxt(min) {
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}

/** Minutos del amanecer y el atardecer (sol a -0,83°, como en las tablas oficiales). */
function salidaPuesta(c) {
  const lim = -0.833 * RAD; let sale = null, pone = null, antes = solEn(c, 180).el;
  for (let m = 182; m <= 1260; m += 2) {
    const el = solEn(c, m).el;
    if (antes < lim && el >= lim) sale = m;
    if (antes >= lim && el < lim) pone = m;
    antes = el;
  }
  return { sale, pone };
}

function pintarSol() {
  if (!markers || !S.actual) return;
  const c = solCtx(), { sale, pone } = salidaPuesta(c);
  ['sol-camino', 'sol-astro', ...[6, 9, 12, 15, 18].map((h) => `sol-h${h}`)].forEach((id) => { try { markers.removeMarker(id); } catch { /* no estaba */ } });
  if (sale != null && pone != null) {
    const linea = [];
    for (let m = sale - 10; m <= pone + 10; m += 8) { const p = solEn(c, m); linea.push([yawSol(c, p), p.el]); }
    // evitar que la línea cruce de -180° a 180° dando la vuelta completa
    for (let i = 1; i < linea.length; i++) while (linea[i][0] - linea[i - 1][0] > Math.PI) linea[i][0] -= 2 * Math.PI;
    for (let i = 1; i < linea.length; i++) while (linea[i - 1][0] - linea[i][0] > Math.PI) linea[i][0] += 2 * Math.PI;
    markers.addMarker({ id: 'sol-camino', polyline: linea, zIndex: 8, data: { tipo: 'sol' },
      svgStyle: { stroke: 'rgba(255,200,70,.95)', strokeWidth: '3px', strokeDasharray: '2 9', strokeLinecap: 'round', fill: 'none' } });
    for (const h of [6, 9, 12, 15, 18]) {
      const p = solEn(c, h * 60);
      if (p.el < -0.02) continue;
      markers.addMarker({ id: `sol-h${h}`, position: { yaw: yawSol(c, p), pitch: p.el }, anchor: 'center center', zIndex: 8,
        html: `<span class="sol-marca">${h <= 12 ? h : h - 12}${h < 12 ? ' am' : ' pm'}</span>`, data: { tipo: 'sol' } });
    }
  }
  const p = solEn(c, SOL.min);
  markers.addMarker({ id: 'sol-astro', position: { yaw: yawSol(c, p), pitch: Math.max(p.el, -0.3) }, anchor: 'center center', zIndex: 9,
    html: '<div class="astro-sol"></div>', visible: p.el > -0.03, data: { tipo: 'sol' } });
  luzSol(p.el / RAD);
  // textos del panel
  $('#sol-mes-txt').textContent = MESES[SOL.mes];
  $('#sol-hora-txt').textContent = horaTxt(SOL.min);
  const dur = sale != null && pone != null ? pone - sale : 0;
  $('#sol-datos').innerHTML = sale != null
    ? `<span>${TXT.sol_amanece} <b>${horaTxt(sale)}</b></span><span>${TXT.sol_atardece} <b>${horaTxt(pone)}</b></span>
       <span><b>${t('sol_horas', { h: Math.floor(dur / 60), m: dur % 60 })}</b></span>`
    : '';
}

/** Tinte de la imagen según la altura del sol (grados). */
function luzSol(el) {
  const lienzo = $('#visor .psv-canvas-container') || $('#visor canvas');
  if (!lienzo) return;
  if (!SOL.activo) { lienzo.style.filter = ''; return; }
  const cl = (x) => Math.max(0, Math.min(1, x));
  const noche = cl(-el / 8);                       // 0 de día, 1 con el sol 8° bajo el horizonte
  const oro = el > 0 ? cl(1 - el / 22) : 1 - noche; // dorado cerca del horizonte
  lienzo.style.filter = `brightness(${(1 - 0.12 * oro - 0.55 * noche).toFixed(3)}) sepia(${(0.45 * oro * (1 - noche) + 0.5 * noche).toFixed(3)})`
    + ` saturate(${(1 + 0.35 * oro - 0.1 * noche).toFixed(3)}) hue-rotate(${(-10 * oro * (1 - noche) + 185 * noche).toFixed(1)}deg)`;
}

function panelSol() {
  let p = $('#sol');
  if (p) return p;
  p = document.createElement('div');
  p.id = 'sol'; p.hidden = true;
  p.innerHTML = `
    <button class="cerrar" type="button" aria-label="Cerrar">×</button>
    <h3>${TXT.sol_titulo}</h3>
    <label class="sol-fila">${TXT.sol_mes} <b id="sol-mes-txt"></b><input id="sol-mes" type="range" min="0" max="11" step="1"></label>
    <label class="sol-fila">${TXT.sol_hora} <b id="sol-hora-txt"></b><input id="sol-hora" type="range" min="300" max="1170" step="5"></label>
    <p id="sol-datos"></p>
    <div class="botones"><button class="btn btn-1" type="button" data-dia>▶ ${TXT.sol_dia}</button>
      <button class="btn btn-3" type="button" data-mirar>${TXT.sol_ver}</button></div>
    <p class="sol-ayuda">${TXT.sol_ayuda}</p>`;
  document.body.appendChild(p);
  p.querySelector('.cerrar').addEventListener('click', cerrarSol);
  p.querySelector('#sol-mes').addEventListener('input', (e) => { SOL.mes = +e.target.value; pintarSol(); });
  p.querySelector('#sol-hora').addEventListener('input', (e) => { pararDiaSol(); SOL.min = +e.target.value; pintarSol(); });
  p.querySelector('[data-dia]').addEventListener('click', () => (SOL.anim ? pararDiaSol() : diaSol()));
  p.querySelector('[data-mirar]').addEventListener('click', () => {
    // el sol queda en la parte de arriba de la pantalla, encima del panel
    const c = solCtx(), s = solEn(c, SOL.min);
    const vf = (viewer.state?.vFov ?? 60) * RAD;
    viewer.animate({ yaw: yawSol(c, s), pitch: Math.max(-0.6, Math.min(s.el - vf * 0.3, 0.9)), zoom: 20, speed: '5rpm' });
  });
  return p;
}

/** Recorre el día completo: del amanecer al atardecer en unos 14 segundos. */
function diaSol() {
  const c = solCtx(), { sale, pone } = salidaPuesta(c);
  if (sale == null) return;
  const m0 = sale - 25, m1 = pone + 25, dur = 14000, t0 = performance.now();
  $('#sol [data-dia]').textContent = '❚❚ ' + TXT.sol_dia;
  const paso = (now) => {
    if (!SOL.anim) return;
    const k = Math.min(1, (now - t0) / dur);
    SOL.min = Math.round(m0 + (m1 - m0) * k);
    $('#sol-hora').value = SOL.min;
    pintarSol();
    if (k < 1) SOL.anim = requestAnimationFrame(paso); else pararDiaSol();
  };
  SOL.anim = requestAnimationFrame(paso);
}
function pararDiaSol() {
  if (SOL.anim) cancelAnimationFrame(SOL.anim);
  SOL.anim = 0;
  const b = $('#sol [data-dia]'); if (b) b.textContent = '▶ ' + TXT.sol_dia;
}

function abrirSol(lote) {
  if (!viewer) return;
  if (MED.activo) cerrarMedir();
  const p = panelSol();
  if (!SOL.activo) {
    const ahora = new Date();
    SOL.mes = ahora.getMonth();
    // hora inicial: la actual si es de día; si no, media tarde (la luz más bonita para mostrar)
    const tz = S.proyecto.zona_horaria ?? -5;
    const local = (ahora.getUTCHours() + tz + 24) % 24 * 60 + ahora.getUTCMinutes();
    SOL.min = local >= 360 && local <= 1050 ? local : 960;
  }
  SOL.activo = true;
  $('#sol-mes').value = SOL.mes; $('#sol-hora').value = SOL.min;
  p.hidden = false;
  document.body.classList.add('con-sol');
  $('#modal').hidden = true;
  if (window.innerWidth < 1100) togglePanel(false);   // dejar ver el paisaje
  if (lote) cerrarFicha();
  pintarSol();
  // sin lote: girar para que se vea el camino del sol sobre el loteo
  if (!lote) { const c = solCtx(), s = solEn(c, SOL.min); viewer.animate({ yaw: yawSol(c, s), pitch: -0.15, zoom: 10, speed: '5rpm' }); }
  else resaltar(lote);
}

function cerrarSol() {
  pararDiaSol();
  SOL.activo = false;
  $('#sol').hidden = true;
  document.body.classList.remove('con-sol');
  ['sol-camino', 'sol-astro', ...[6, 9, 12, 15, 18].map((h) => `sol-h${h}`)].forEach((id) => { try { markers.removeMarker(id); } catch { /* no estaba */ } });
  luzSol(0);
}

/* ---------------------------------------------------------------- menú */
const MENU = [
  ['recorrido', recorrido],
  ['info', abrirInfo],
  ['ubicacion', abrirUbicacion],
  ['plano', abrirPlano],
  ['sol', () => abrirSol()],
  ['medir', abrirMedir],
  ['etapas', abrirEtapas],
  ['lotes', () => abrirLotes('disponible')],
  ['galeria', abrirGaleria],
  ['atractivos', abrirAtractivos],
  ['brochure', abrirBrochure],
  ['contacto', abrirContacto],
];

function construirMenu() {
  const nav = $('#menu');
  nav.innerHTML = '';
  // proyecto.json "menu_ocultar": se puede poner la clave (p. ej. "brochure") o el texto visible ("Brochure")
  const ocultar = (S.proyecto.menu_ocultar || []).map((x) => String(x).toLowerCase());
  for (const [clave, fn] of MENU) {
    const txt = TXT['menu_' + clave];
    if (clave === 'brochure' && !S.proyecto.brochure) continue;
    if (ocultar.includes(clave) || ocultar.includes(String(txt).toLowerCase())) continue;
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = txt; b.dataset.clave = clave; b.addEventListener('click', fn);
    if (clave === 'medir') b.hidden = !MED.relieve;   // aparece cuando carga el relieve
    nav.append(b);
  }
  $('#submenu .atras').addEventListener('click', () => { $('#submenu').hidden = true; nav.hidden = false; });
}

function submenu(titulo, html) {
  $('#menu').hidden = true;
  $('#submenu').hidden = false;
  $('#submenu-titulo').textContent = titulo;
  $('#submenu-contenido').innerHTML = html;
  return $('#submenu-contenido');
}

function abrirLotes(filtro = 'todos') {
  const conteo = { todos: 0, disponible: 0, reservado: 0, vendido: 0 };
  Object.values(S.lotes).forEach((l) => { conteo.todos++; conteo[l.estado]++; });
  const chips = ['todos', 'disponible', 'reservado', 'vendido'].map((k) => [k, TXT['f_' + k]])
    .map(([k, t]) => `<button data-f="${k}" class="${k === filtro ? 'activo' : ''}">${t} (${conteo[k]})</button>`).join('');
  const lotes = Object.values(S.lotes).filter((l) => filtro === 'todos' || l.estado === filtro).sort((a, b) => a.lote - b.lote);
  let html = `<input id="buscar-lote" type="search" inputmode="numeric" placeholder="${TXT.buscar_lote}" aria-label="${TXT.buscar_lote}"><div class="filtros">${chips}</div>`, etapa = null;
  for (const l of lotes) {
    if (l.etapa !== etapa) { etapa = l.etapa; html += `<div class="grupo-titulo">${TXT.etapa} ${etapa}</div>`; }
    const der = l.estado === 'disponible' ? (l.area ? `${Math.round(l.area).toLocaleString('es-CO')} m²` : '') : ESTADOS[l.estado].txt.toUpperCase();
    html += `<button class="item-lista ${l.estado}" data-lote="${l.lote}">${TXT.lote} ${String(l.lote).padStart(2, '0')}<small>${der}</small></button>`;
  }
  if (!lotes.length) html += `<p class="vacio">${TXT.sin_lotes}</p>`;
  const c = submenu(TXT.lotes, html);
  c.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => abrirLotes(b.dataset.f)));
  c.querySelectorAll('[data-lote]').forEach((b) => b.addEventListener('click', () => { if (window.innerWidth <= 760) togglePanel(false); irALote(+b.dataset.lote); }));
  const bus = c.querySelector('#buscar-lote');
  bus.addEventListener('input', () => {
    const q = bus.value.replace(/\D/g, '');
    c.querySelectorAll('[data-lote]').forEach((b) => { b.hidden = !!q && !String(b.dataset.lote).startsWith(String(+q)); });
    c.querySelectorAll('.grupo-titulo').forEach((g) => { g.hidden = !!q; });
  });
  bus.addEventListener('keydown', (e) => {
    const n = +bus.value.replace(/\D/g, '');
    if (e.key === 'Enter' && S.lotes[n]) { if (window.innerWidth <= 760) togglePanel(false); irALote(n); }
  });
}

/* Plano general interactivo: todos los lotes sobre el satélite, pintados por estado; al tocar uno, el tour vuela a él. */
async function abrirPlano() {
  if (!S.plano) { try { S.plano = await json('data/plano.json'); } catch { modal(`<h2>${TXT.plano}</h2><p class="vacio">${TXT.pronto}</p>`); return; } }
  const P = S.plano;
  const pts = (a) => a.map((p) => p.join(',')).join(' ');
  const vias = (P.vias || []).map((v) => `<polyline points="${pts(v.puntos)}"/>`).join('');
  const lotes = P.lotes.map((l) => {
    const est = (S.lotes[l.lote] || {}).estado || 'disponible';
    return `<g class="pl-lote ${est}" data-lote="${l.lote}"><polygon points="${pts(l.puntos)}"/>`
      + `<text x="${l.centro[0]}" y="${l.centro[1]}">${String(l.lote).padStart(2, '0')}</text></g>`;
  }).join('');
  const c = { disponible: 0, reservado: 0, vendido: 0 };
  Object.values(S.lotes).forEach((l) => c[l.estado]++);
  modal(`<h2>${TXT.plano}</h2>
    <p class="plano-ayuda">${TXT.plano_ayuda} ${Object.entries(ESTADOS).map(([k, e]) => `<span class="pl-chip ${k}">${e.txt} ${c[k]}</span>`).join('')}</p>
    <div class="plano-caja"><svg viewBox="${(P.encuadre || [0, 0, P.ancho, P.alto]).join(' ')}" class="plano-svg">
      <image href="${P.imagen}" width="${P.ancho}" height="${P.alto}"/>
      <g class="pl-vias">${vias}</g>${lotes}</svg></div>`);
  $('#modal').classList.add('ancho');
  document.querySelectorAll('.pl-lote').forEach((g) => g.addEventListener('click', () => {
    cerrarModal();
    if (window.innerWidth <= 760) togglePanel(false);
    irALote(+g.dataset.lote);
  }));
}

function abrirEtapas() {
  const grupos = {};
  S.escenas.forEach((e) => (grupos[e.grupo || TXT.vistas_grupo] ||= []).push(e));
  let html = '';
  for (const [g, lista] of Object.entries(grupos)) {
    html += `<div class="grupo-titulo">${g}</div>`;
    html += lista.map((e) => `<button class="item-lista" data-esc="${e.id}">${e.nombre}</button>`).join('');
  }
  const c = submenu(TXT.etapas_titulo, html);
  c.querySelectorAll('[data-esc]').forEach((b) => b.addEventListener('click', () => { if (window.innerWidth <= 760) togglePanel(false); irA(b.dataset.esc); }));
}

function abrirAtractivos() {
  const act = S.proyecto.actividades || [];
  const html = (Object.values(S.pois).map((p) => `<button class="item-lista" data-poi="${p.id}">${p.nombre}</button>`).join('')
    || `<p class="vacio">${TXT.pronto}</p>`)
    + (act.length ? `<div class="grupo-titulo">${TXT.que_hacer}</div><ul class="actividades">${act.map((a) => `<li><b>${a[0]}</b> ${a[1]}</li>`).join('')}</ul>` : '');
  const c = submenu(TXT.atractivos_titulo, html);
  c.querySelectorAll('[data-poi]').forEach((b) => b.addEventListener('click', () => abrirPoi(b.dataset.poi, true)));
}

/* Mapas y videos de otros sitios: por defecto van como enlace, porque hay visores que no dejan meterlos
   dentro de la página. El sitio propio (data-incrustar en <html>) sí los muestra adentro. */
const INCRUSTAR = 'incrustar' in document.documentElement.dataset;
function mapaDe(lat, lon, z, conEnlace = true) {
  if (INCRUSTAR) return `<iframe class="mapa" loading="lazy" src="https://maps.google.com/maps?q=${lat},${lon}&z=${z}&output=embed"></iframe>`;
  return conEnlace ? `<p><a class="btn btn-1 enlace-fuera" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${lat},${lon}&z=${z}">${TXT.ver_mapa}</a></p>` : '';
}

function abrirPoi(id, mirar = false) {
  const p = S.pois[id];
  const enEscena = S.overlays[S.actual]?.pois.find((x) => x.id === id);
  if (mirar && enEscena) viewer.animate({ yaw: enEscena.yaw, pitch: Math.min(enEscena.pitch + 0.1, 0.1), zoom: 40, speed: '4rpm' });
  modal(`<h2>${p.nombre}</h2><p>${p.descripcion || ''}</p>
    ${mapaDe(p.lat, p.lon, 14)}`);
}

function abrirInfo() {
  const i = S.proyecto.info;
  modal(`<h2>${i.titulo}</h2>${i.parrafos.map((p) => `<p>${p}</p>`).join('')}
    <dl class="datos-lista">${i.datos.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
}

function abrirUbicacion() {
  const u = S.proyecto.ubicacion;
  modal(`<h2>${TXT.ubicacion}</h2><p>${u.texto}</p>
    ${mapaDe(u.lat, u.lon, 12, false)}
    <p><a class="btn btn-1" style="display:inline-block;margin-top:10px" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${u.lat},${u.lon}">${TXT.como_llegar}</a></p>`);
}

function abrirGaleria() {
  const g = S.proyecto.galeria || [], v = S.proyecto.videos || [];
  // videos de YouTube (horizontales) o reels de Instagram (verticales, se cargan solo al abrir la galería)
  const vids = INCRUSTAR ? v.map((x) => x.instagram
    ? `<div class="video reel"><iframe src="https://www.instagram.com/reel/${x.instagram}/embed/" loading="lazy" allowfullscreen title="${x.titulo || ''}"></iframe></div>`
    : `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${x.youtube}" loading="lazy" allowfullscreen title="${x.titulo || ''}"></iframe></div>`).join('')
    : v.map((x) => `<a class="video-enlace" target="_blank" rel="noopener" href="${x.instagram ? `https://www.instagram.com/reel/${x.instagram}/` : `https://www.youtube.com/watch?v=${x.youtube}`}"><b>${x.titulo || TXT.video}</b><span>${x.instagram ? TXT.ver_instagram : TXT.ver_youtube}</span></a>`).join('');
  const imgs = g.map((x) => `<figure><img src="${x.src}" alt="${x.titulo || ''}" loading="lazy"><figcaption>${x.titulo || ''}</figcaption></figure>`).join('');
  modal(`<h2>${TXT.galeria}</h2>${vids ? `<div class="videos${INCRUSTAR ? '' : ' lista'}">${vids}</div>` : ''}<div class="galeria">${imgs || `<p class="vacio">${TXT.pronto}</p>`}</div>`);
  document.querySelectorAll('.galeria img').forEach((im) => im.addEventListener('click', () => fotoGrande(im.src, im.alt)));
}

/* Foto ampliada encima de todo, sin salir de la página. Se cierra tocándola, con la X o con Escape. */
function fotoGrande(src, alt = '') {
  const d = document.createElement('div');
  d.id = 'foto-grande'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', alt || TXT.galeria);
  d.innerHTML = `<img alt=""><button type="button" class="cerrar" aria-label="${TXT.cerrar_foto}">&times;</button>`;
  d.querySelector('img').src = src; d.querySelector('img').alt = alt;
  const cerrar = () => { d.remove(); removeEventListener('keydown', tecla, true); };
  const tecla = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); cerrar(); } };
  d.addEventListener('click', cerrar);
  addEventListener('keydown', tecla, true);
  document.body.append(d);
  d.querySelector('button').focus({ preventScroll: true });
}

function abrirBrochure() {
  const b = S.proyecto.brochure;
  if (!Array.isArray(b)) {   // un PDF o enlace externo: enlace normal, que el visitante abre con su toque
    modal(`<h2>${TXT.brochure}</h2><p><a class="btn btn-1 enlace-fuera" target="_blank" rel="noopener" href="${b}">${TXT.abrir_brochure}</a></p>`);
    return;
  }
  modal(`<h2>${TXT.brochure}</h2><div class="brochure">${b.map((src, i) => `<img src="${src}" alt="${t('brochure_pag', { n: i + 1 })}" loading="lazy">`).join('')}</div>`);
}

function abrirContacto() {
  const p = S.proyecto;
  modal(`<h2>${TXT.contacto}</h2><div class="contacto">
    <a target="_blank" rel="noopener" href="${waLink(p.mensaje_whatsapp)}">${TXT.whatsapp}: ${p.telefono}</a>
    <span>${TXT.telefono}: <b>${p.telefono}</b></span>
    ${p.email ? `<a href="mailto:${p.email}">${p.email}</a>` : ''}
    ${p.instagram ? `<a target="_blank" rel="noopener" href="https://www.instagram.com/${p.instagram}/">Instagram: @${p.instagram}</a>` : ''}
    ${p.web ? `<a target="_blank" rel="noopener" href="${p.web}">${p.web.replace(/^https?:\/\//, '')}</a>` : ''}
    </div>`);
}

function modal(html) {
  $('#modal').classList.remove('ancho'); $('#modal-contenido').innerHTML = html; $('#modal').hidden = false;
  // para quien usa lector de pantalla o teclado: la ventana dice su título y el foco entra en ella
  $('.modal-caja').setAttribute('aria-label', $('#modal-contenido h2')?.textContent || '');
  $('.modal-caja').scrollTop = 0;
  $('#modal .cerrar').focus({ preventScroll: true });
}
function cerrarModal() { $('#modal').hidden = true; }

/* ---------------------------------------------------------------- UI general */
function togglePanel(abrir) {
  const p = $('#panel');
  const a = abrir ?? !p.classList.contains('abierto');
  p.classList.toggle('abierto', a);
  document.body.classList.toggle('panel-cerrado', !a);
}

function construirMiniaturas() {
  $('#escenas-lista').innerHTML = S.escenas.map((e) =>
    `<button class="mini" data-id="${e.id}" type="button"><img src="${e.miniatura}" alt="" loading="lazy">${e.nombre}</button>`).join('');
  document.querySelectorAll('.mini').forEach((m) => m.addEventListener('click', () => irA(m.dataset.id)));
  $('#escenas-toggle').addEventListener('click', () => {
    const o = $('#escenas').classList.toggle('oculto');
    document.body.classList.toggle('mini-oculto', o);
    $('#escenas-toggle').textContent = o ? TXT.vistas_btn_cerrar : TXT.vistas_btn_abrir;
  });
}

function construirLeyenda() {
  const c = { disponible: 0, reservado: 0, vendido: 0 };
  Object.values(S.lotes).forEach((l) => c[l.estado]++);
  $('#leyenda').innerHTML = Object.entries(ESTADOS).map(([k, e]) => `<span style="--c:var(${e.var})">${e.txt} ${c[k]}</span>`).join('');
}

let audio;
function conectarControles() {
  // donde el navegador no deja pantalla completa (dentro de otro sitio, iPhone), el botón no se muestra
  if (!document.fullscreenEnabled) { const b = $('[data-accion="pantalla"]'); if (b) b.hidden = true; }
  $('#controles').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    const a = b.dataset.accion;
    if (a === 'menu') togglePanel();
    if (a === 'pantalla') viewer.toggleFullscreen();
    if (a === 'norte') viewer.animate({ yaw: 0, speed: '6rpm' });
    if (a === 'acercar' || a === 'alejar') {
      const z = Math.max(0, Math.min(100, viewer.getZoomLevel() + (a === 'acercar' ? 20 : -20)));
      viewer.animate({ zoom: z, speed: '6rpm' });
    }
    if (a === 'marcas') { S.marcasVisibles = !S.marcasVisibles; S.marcasVisibles ? markers.showAllMarkers() : markers.hideAllMarkers(); b.classList.toggle('apagado', !S.marcasVisibles); }
    if (a === 'musica' && audio) {
      const sonar = audio.paused;
      musica(sonar);
      try { localStorage.setItem('musica_off', sonar ? '' : '1'); } catch { /* sin almacenamiento */ }
    }
  });
  $('#pestana').addEventListener('click', () => togglePanel());
  // Tocar la foto por fuera del menú lo cierra. En el teléfono lo recibe el velo; en el computador, un clic sin arrastrar.
  $('#velo').addEventListener('click', () => togglePanel(false));
  let abajo = null;
  $('#visor').addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY]; }, true);
  $('#visor').addEventListener('pointerup', (e) => {
    if (abajo && Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) < 6 && $('#panel').classList.contains('abierto')) togglePanel(false);
    abajo = null;
  }, true);
  $('#volver').addEventListener('click', volver);
  $('#ficha .cerrar').addEventListener('click', cerrarFicha);
  $('#modal .cerrar').addEventListener('click', () => { $('#modal').hidden = true; });
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') $('#modal').hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#modal').hidden = true; cerrarFicha(); if (R.activo) pararRecorrido(); if (MED.activo) cerrarMedir(); } });
  // el recorrido guiado se detiene apenas la persona toma el control
  $('#visor').addEventListener('pointerdown', () => { if (R.activo) pararRecorrido(); });
  $('#visor').addEventListener('wheel', () => { if (R.activo) pararRecorrido(); }, { passive: true });
  $('#parar-recorrido').addEventListener('click', pararRecorrido);
  if (S.proyecto.musica) {
    audio = new Audio(S.proyecto.musica); audio.preload = 'none'; audio.volume = 0;
    const bm = $('[data-accion="musica"]'); bm.hidden = false; bm.classList.add('apagado');
    // bucle sin corte: baja el volumen en los últimos segundos y vuelve a empezar subiendo
    audio.addEventListener('timeupdate', () => {
      if (audio.duration && audio.duration - audio.currentTime < FUNDIDO_S && !audio._saliendo) {
        audio._saliendo = true;
        fundir(0, FUNDIDO_S * 1000, () => { audio.currentTime = 0; audio._saliendo = false; audio.play().catch(() => {}); fundir(VOLUMEN, 2000); });
      }
    });
    // los navegadores no dejan sonar sin un toque: arranca con la primera interacción (si la persona no la apagó antes)
    let apagada = false;
    try { apagada = localStorage.getItem('musica_off') === '1'; } catch { /* sin almacenamiento */ }
    if (!apagada) {
      const primera = (e) => {
        if (!e.target.closest?.('[data-accion="musica"]')) musica(true);   // en el botón de música decide su propio clic
        ['pointerdown', 'keydown'].forEach((t) => window.removeEventListener(t, primera, true));
      };
      ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, primera, true));
    }
  }
}

/* ---------------------------------------------------------------- música de fondo */
const VOLUMEN = 0.32, FUNDIDO_S = 2.5;
let fundidoId = 0;
function fundir(destino, ms, alFinal) {
  const id = ++fundidoId, v0 = audio.volume, t0 = performance.now();
  const paso = (now) => {
    if (id !== fundidoId) return;
    const t = Math.min(1, (now - t0) / ms);
    audio.volume = Math.max(0, Math.min(1, v0 + (destino - v0) * t));
    if (t < 1) requestAnimationFrame(paso); else if (alFinal) alFinal();
  };
  requestAnimationFrame(paso);
}
function musica(sonar) {
  if (!audio) return;
  const bm = $('[data-accion="musica"]');
  if (sonar) {
    audio.play().then(() => { bm.classList.remove('apagado'); fundir(VOLUMEN, 2000); }).catch(() => bm.classList.add('apagado'));
  } else {
    bm.classList.add('apagado');
    fundir(0, 600, () => audio.pause());
  }
}

/* ---------------------------------------------------------------- inicio */
/** Aplica la marca del proyecto: colores (proyecto.json "colores") y textos (proyecto.json "textos"). */
function aplicarMarca(p) {
  // "marca_osc" -> variable CSS --marca-osc. Sin "colores" quedan los valores de estilos.css
  for (const [k, v] of Object.entries(p.colores || {})) document.documentElement.style.setProperty('--' + k.replace(/_/g, '-'), v);
  Object.assign(TXT, p.textos || {});
  for (const [k, sel] of Object.entries(TXT_DOM)) if (p.textos && p.textos[k] != null) { const el = $(sel); if (el) el.textContent = p.textos[k]; }
}

async function iniciar() {
  try {
    const [proyecto, esc, overlays, pois] = await Promise.all([
      json('data/proyecto.json'), json('data/escenas.json').catch(() => ({ escenas: [] })),
      json('data/overlays.json').catch(() => ({})),   // un proyecto recién creado aún no lo tiene
      json('data/pois.json').catch(() => ({ pois: [] })),
    ]);
    S.proyecto = proyecto; S.escenas = esc.escenas; S.overlays = overlays;
    aplicarMarca(proyecto);
    S.escenas.forEach((e) => { S.porId[e.id] = e; });
    pois.pois.forEach((p) => { S.pois[p.id] = p; });
    await cargarEstados(proyecto.estados_url);

    document.title = proyecto.titulo_pagina || proyecto.nombre;
    $('#logo').src = proyecto.logo; $('#logo').alt = proyecto.nombre;
    $('#credito').textContent = proyecto.credito || '';
    // firma de quien hizo el recorrido (proyecto.json "hecho_por"; sin eso no sale nada)
    const h = proyecto.hecho_por;
    if (h?.nombre) {
      const firma = document.createElement(h.enlace ? 'a' : 'span');
      firma.className = 'firma';
      if (h.enlace) { firma.href = h.enlace; firma.target = '_blank'; firma.rel = 'noopener'; }
      firma.append(`${TXT.hecho_por} `, Object.assign(document.createElement('b'), { textContent: h.nombre }));
      $('#credito').append(firma);
    }
    $('#whatsapp').href = waLink(proyecto.mensaje_whatsapp);
    $('#agendar').href = waLink(t('wa_agendar', { nombre: proyecto.nombre }));

    // proyecto recién creado, todavía sin vistas: pantalla de "en preparación" con el contacto, en vez de un error
    if (!S.escenas.length) {
      $('#intro').classList.add('preparando');
      $('#intro p').textContent = t('en_preparacion', { nombre: proyecto.nombre });
      return;
    }
    construirMenu(); construirMiniaturas(); construirLeyenda(); conectarControles(); construirQuedan(); cargarRelieve();
    if (window.innerWidth <= 760) togglePanel(false);
    const loteQ = parseInt(Q.get('lote'), 10);
    const escLote = loteQ ? mejorEscenaPara(loteQ)?.id : null;
    crearVisor(S.porId[Q.get('vista')] || S.porId[escLote] || S.porId[esc.inicio] || S.escenas[0]);
  } catch (err) {
    console.error(err);
    $('#intro p').textContent = TXT.error_carga;
    window.ofrecerReintento?.();
  }
}
iniciar();
