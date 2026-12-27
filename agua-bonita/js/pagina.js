/* Página de entrada: muestra el proyecto con los mismos datos del recorrido (data/proyecto.json y
   lotes.csv) y abre el recorrido 360 encima, sin salir de la página. */
const $ = (s, r = document) => r.querySelector(s);
const json = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
const miles = (n) => Math.round(n).toLocaleString('es-CO');
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------------------------------------------------------- recorrido 360
   Va en un marco a pantalla completa que se carga escondido apenas abre la página.
   La dirección #tour, #tour-lote-12 o #tour-<vista> lo muestra; así el botón de atrás del teléfono lo cierra. */
const tour = $('#tour');
let listo = false, pedida = null;
const pedir = () => { if (listo && pedida && (pedida.lote || pedida.vista)) tour.contentWindow.postMessage(pedida, '*'); };
const cargarTour = () => { if (!tour.src) tour.src = 'recorrido.html?en=pagina'; };
function mostrarTour(que) {
  cargarTour();
  pedida = que || {};
  tour.classList.add('ver');
  document.documentElement.classList.add('con-tour');
  pedir();
}
function cerrarTour() {
  pedida = null;
  tour.classList.remove('ver');
  document.documentElement.classList.remove('con-tour');
}
const deHash = () => {
  const m = /^#tour(?:-lote-(\d+)|-([a-z0-9_]+))?$/.exec(location.hash);
  return m ? (m[1] ? { lote: Number(m[1]) } : m[2] ? { vista: m[2] } : {}) : null;
};
const segunDireccion = () => { const q = deHash(); if (q) mostrarTour(q); else if (pedida) cerrarTour(); };
addEventListener('hashchange', segunDireccion);
addEventListener('message', (ev) => {
  if (ev.source !== tour.contentWindow) return;
  if (ev.data?.tour === 'listo') { listo = true; pedir(); }
  if (ev.data?.tour === 'volver') {
    cerrarTour();
    try { history.replaceState(null, '', location.pathname); } catch { /* sin permiso */ }
  }
});
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href^="recorrido.html"], a[href^="/recorrido"]');
  if (!a) return;
  ev.preventDefault();
  const p = new URL(a.href, location.href).searchParams;
  const h = p.get('lote') ? `tour-lote-${p.get('lote')}` : p.get('vista') ? `tour-${p.get('vista')}` : 'tour';
  if (location.hash === `#${h}`) segunDireccion(); else location.hash = h;
});
// enlaces viejos del recorrido (…/?lote=12 o ?vista=…) siguen sirviendo: abren el recorrido de una vez
const Q = new URLSearchParams(location.search);
if (!deHash() && (Q.get('lote') || Q.get('vista'))) {
  try { history.replaceState(null, '', location.pathname + (Q.get('lote') ? `#tour-lote-${parseInt(Q.get('lote'), 10)}` : `#tour-${Q.get('vista')}`)); } catch { /* sin permiso */ }
}
segunDireccion();
/* Portada: el dron sale del lote y vuela sobre la ladera hacia el embalse, sin parar (el video empata el final
   con el principio). La foto de abajo es su primer cuadro. No corre con ahorro de datos ni con movimiento reducido. */
function vuelo() {
  const v = $('#vuelo');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  v.addEventListener('playing', () => v.classList.add('ver'), { once: true });
  v.loop = true;
  v.src = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'video/portada_movil.mp4?v=3' : 'video/portada.mp4?v=3';
  const andar = () => v.play().catch(() => {});
  andar();
  // si el teléfono no lo deja arrancar solo (ahorro de batería), arranca con el primer toque
  addEventListener('pointerdown', () => { if (v.paused) andar(); }, { once: true, passive: true });
  // no gasta batería cuando la portada no se ve
  new IntersectionObserver(([e]) => { if (e.isIntersecting) andar(); else v.pause(); }).observe(v);
}
vuelo();
const alCargar = () => { if (!navigator.connection?.saveData) cargarTour(); };
if (document.readyState === 'complete') alCargar(); else addEventListener('load', alCargar);

/* ---------------------------------------------------------------- franja panorámica
   Arranca mirando hacia donde abre el recorrido y se mueve con el dedo o arrastrando. */
const pan = $('.panorama'), caja = $('div', pan), foto = $('img', pan);
const centrar = () => { caja.scrollLeft = (caja.scrollWidth - caja.clientWidth) / 2; };
if (foto.complete) centrar(); else foto.addEventListener('load', centrar, { once: true });
const movido = () => pan.classList.add('movido');
caja.addEventListener('touchmove', movido, { passive: true, once: true });
caja.addEventListener('scroll', () => { if (pan.dataset.listo) movido(); else pan.dataset.listo = 1; }, { passive: true });
caja.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') return;
  const x0 = e.clientX, s0 = caja.scrollLeft;
  movido();
  const mueve = (ev) => { caja.scrollLeft = s0 - (ev.clientX - x0); };
  addEventListener('pointermove', mueve);
  addEventListener('pointerup', () => removeEventListener('pointermove', mueve), { once: true });
});

/* ---------------------------------------------------------------- datos del proyecto */
const P = await json('data/proyecto.json');
const wa = (texto) => `https://wa.me/${P.whatsapp}?text=${encodeURIComponent(texto)}`;

async function leerLotes() {
  const txt = await fetch(P.estados_url || 'data/lotes.csv').then((r) => r.text());
  const [cab, ...filas] = txt.trim().split(/\r?\n/).map((l) => l.split(','));
  const i = Object.fromEntries(cab.map((c, k) => [c.trim(), k]));
  return filas.map((f) => ({ lote: Number(f[i.lote]), etapa: f[i.etapa], area: Number(f[i.area_m2]) || 0, precio: Number(f[i.precio]) || 0, estado: (f[i.estado] || '').trim().toLowerCase() }))
    .filter((l) => l.lote);
}
const lotes = await leerLotes().catch(() => []);
const libres = lotes.filter((l) => l.estado === 'disponible');
if (lotes.length) $('#resumen').textContent = `Quedan ${libres.length} de ${lotes.length} lotes${P.info?.datos?.[0]?.[0] === 'Lotes desde' ? `, desde ${P.info.datos[0][1]}` : ''}.`;

/* Lotes disponibles por tamaño. Se dejan fuera los globos de terreno (más de 2 hectáreas), que no son un lote corriente. */
const TAMANOS = [['Todos', 0, Infinity], ['Hasta 2.000 m²', 0, 2000], ['2.000 a 4.000 m²', 2000, 4000], ['Más de 4.000 m²', 4000, Infinity]];
const enLista = libres.filter((l) => l.area > 0 && l.area < 20000).sort((a, b) => a.lote - b.lote);
const CORTE = 8;
let tam = 0, todos = false;
function pintarLotes() {
  const [, min, max] = TAMANOS[tam];
  const sel = enLista.filter((l) => l.area > min && l.area <= max);
  const ver = todos ? sel : sel.slice(0, CORTE);
  $('#lista-lotes').innerHTML = ver.map((l) => `<a href="recorrido.html?lote=${l.lote}"><b>Lote ${l.lote}</b><span class="area">${miles(l.area)} m²</span><small>Etapa ${esc(l.etapa)} · ${l.precio ? `$${miles(l.precio)}` : 'precio por WhatsApp'}</small><em>Ver en 360°</em></a>`).join('')
    || '<p>No hay lotes disponibles de este tamaño.</p>';
  const b = $('#mas-lotes');
  b.hidden = todos || sel.length <= CORTE;
  b.textContent = `Ver los ${sel.length} lotes`;
  document.querySelectorAll('#tamanos button').forEach((x, k) => x.setAttribute('aria-pressed', k === tam));
}
if (enLista.length) {
  $('#tamanos').innerHTML = TAMANOS.map(([n], k) => `<button type="button" data-k="${k}">${n}</button>`).join('');
  $('#tamanos').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; tam = Number(b.dataset.k); todos = false; pintarLotes(); });
  $('#mas-lotes').addEventListener('click', () => { todos = true; pintarLotes(); });
  pintarLotes();
} else $('#lotes').hidden = true;

/* el lugar */
const info = P.info || {};
if (info.titulo) $('#lugar-titulo').textContent = info.titulo;
$('#lugar-texto').innerHTML = (info.parrafos || []).map((t) => `<p>${esc(t)}</p>`).join('');
$('#datos').innerHTML = (info.datos || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');

/* qué hacer */
if (P.actividades?.length) $('#actividades').innerHTML = P.actividades.map(([k, v]) => `<li><b>${esc(k.replace(/:\s*$/, ''))}</b>${esc(v.charAt(0).toUpperCase() + v.slice(1))}</li>`).join('');
else $('#hacer').hidden = true;

/* fotos */
const fotos = (P.galeria || []).filter((g) => g.tipo === 'imagen');
if (fotos.length) $('#tira-fotos').innerHTML = fotos.map((g) => `<figure><img src="${esc(g.src)}" alt="" loading="lazy"><figcaption>${esc(g.titulo || '')}</figcaption></figure>`).join('');
else $('#fotos').hidden = true;
if (P.instagram) { const ig = $('#instagram'); ig.href = `https://www.instagram.com/${P.instagram}/`; ig.hidden = false; }

/* ubicación */
const u = P.ubicacion;
if (u) {
  $('#ubicacion-texto').textContent = u.texto || '';
  // Por defecto, una foto propia que abre Google Maps: hay visores que no dejan meter mapas de otro sitio.
  // El sitio propio (data-incrustar en <html>, lo pone tools/sitio_netlify.py) sí lleva el mapa vivo.
  if ('incrustar' in document.documentElement.dataset) {
    const m = Object.assign(document.createElement('iframe'), { id: 'mapa', title: 'Mapa de la ubicación', loading: 'lazy',
      src: `https://maps.google.com/maps?q=${u.lat},${u.lon}&z=12&output=embed` });
    $('#mapa').replaceWith(m);
  } else $('#mapa').href = `https://www.google.com/maps?q=${u.lat},${u.lon}`;
  $('#llegar').href = `https://www.google.com/maps/dir/?api=1&destination=${u.lat},${u.lon}`;
} else $('#ubicacion').hidden = true;

/* contacto: arma el mensaje de WhatsApp con lo que la persona eligió */
const f = $('#form-contacto');
f.lote.innerHTML = enLista.map((l) => `<option value="${l.lote}">Lote ${l.lote} · ${miles(l.area)} m²</option>`).join('');
function mensaje() {
  const tema = f.tema.value;
  $('#campo-lote').hidden = tema !== 'lote';
  const txt = tema === 'visita' ? `Hola, vi la página de ${P.nombre} y quiero agendar una visita a los lotes.`
    : tema === 'lote' && f.lote.value ? `Hola, vi la página de ${P.nombre} y me interesa el lote ${f.lote.value}. ¿Me envían precio y formas de pago?`
      : `Hola, vi la página de ${P.nombre} y quiero conocer los precios y las formas de pago de los lotes.`;
  $('#enviar').href = wa(txt);
}
f.addEventListener('change', mensaje);
mensaje();

/* pie */
const tel = (P.telefono || '').replace(/^\+57\s*/, '');
$('#pie-enlaces').innerHTML = `<a href="${wa(P.mensaje_whatsapp || '')}" target="_blank" rel="noopener">WhatsApp ${esc(tel)}</a>`
  + (P.instagram ? `<a href="https://www.instagram.com/${esc(P.instagram)}/" target="_blank" rel="noopener">Instagram</a>` : '');
if (P.hecho_por?.nombre) $('#firma').innerHTML = `Página y recorrido hechos por <a href="${esc(P.hecho_por.enlace || '#')}" target="_blank" rel="noopener">${esc(P.hecho_por.nombre)}</a>`;

if (location.hash && !pedida) { try { document.querySelector(location.hash)?.scrollIntoView(); } catch { /* no es una sección */ } }
