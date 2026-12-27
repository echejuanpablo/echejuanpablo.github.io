import { $, json, tiraCabanas, activarTira, formReserva, activarReserva } from './comun.js?v=5';

const ver = (escena) => `recorrido.html#${escena}`;

/* Recorrido 360: va en un marco a pantalla completa que se carga escondido apenas abre la página.
   La dirección #tour-VISTA lo muestra; así el botón de atrás del celular también lo cierra. */
const tour = $('#tour');
let listo = false, pedida = '';
const pedir = () => { if (listo && pedida) tour.contentWindow.postMessage({ ver: pedida }, '*'); };
const cargarTour = () => { if (!tour.src) tour.src = 'recorrido.html?v=6'; };
function mostrarTour(vista) {
  cargarTour();
  pedida = vista || 'general';
  tour.classList.add('ver');
  document.documentElement.classList.add('con-tour');
  pedir();
}
function cerrarTour() {
  pedida = '';
  tour.classList.remove('ver');
  document.documentElement.classList.remove('con-tour');
}
const segunDireccion = () => {
  const m = /^#tour-([a-z]+)$/.exec(location.hash);
  if (m) mostrarTour(m[1]); else if (pedida) cerrarTour();
};
addEventListener('hashchange', segunDireccion);
addEventListener('message', (ev) => {
  if (ev.source !== tour.contentWindow) return;
  if (ev.data?.tour === 'listo') { listo = true; pedir(); }
  if (ev.data?.tour === 'volver') {
    cerrarTour();
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* sin permiso */ }
  }
});
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href^="recorrido.html"], a[href^="/recorrido"]');   // Netlify deja /recorrido
  if (!a) return;
  ev.preventDefault();
  const vista = a.getAttribute('href').split('#')[1] || 'general';
  mostrarTour(vista);
  location.hash = `tour-${vista}`;
});
segunDireccion();
/* Portada: primero el dron llega volando desde el Embalse y al final queda la foto. Sin datos ahorrados ni movimiento reducido. */
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
function vuelo() {
  const v = $('#vuelo');
  if (QUIETO || navigator.connection?.saveData) return;
  v.addEventListener('playing', () => v.classList.add('ver'), { once: true });
  v.addEventListener('ended', () => v.classList.remove('ver'), { once: true });   // al terminar el vuelo vuelve la foto de portada
  v.src = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'video/portada_movil.mp4' : 'video/portada.mp4';
  v.play().catch(() => {});
}
const alCargar = () => { cargarTour(); vuelo(); };
if (document.readyState === 'complete') alCargar(); else addEventListener('load', alCargar);

/* franja panorámica: arranca mirando la piscina y se mueve con el dedo o arrastrando */
const pan = $('.panorama'), caja = $('div', pan), foto = $('img', pan);
const centrar = () => { caja.scrollLeft = (caja.scrollWidth - caja.clientWidth) / 2; };
if (foto.complete) centrar(); else foto.addEventListener('load', centrar, { once: true });
const movido = () => pan.classList.add('movido');
caja.addEventListener('touchmove', movido, { passive: true, once: true });
caja.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') return;
  const x0 = e.clientX, s0 = caja.scrollLeft;
  movido();
  const mueve = (ev) => { caja.scrollLeft = s0 - (ev.clientX - x0); };
  addEventListener('pointermove', mueve);
  addEventListener('pointerup', () => removeEventListener('pointermove', mueve), { once: true });
});

const [H, T] = await Promise.all([json('data/hotel.json'), json('data/escenas.json')]);

$('#lista-cabanas').innerHTML = tiraCabanas(H, (c) => `<a class="boton claro" href="${ver(T.lugares[c.lugar].escena)}">Verla en 360°</a>`);
activarTira($('#lista-cabanas'));

$('.planes').innerHTML = H.atractivos.map((a) => (a.foto
  ? `<a href="${ver(a.escena)}"><img src="${a.foto}" alt="" loading="lazy"><span><b>${a.nombre}</b>${a.texto}<em>Ver en 360°</em></span></a>`
  : `<div><span><b>${a.nombre}</b>${a.texto}</span></div>`)).join('');

$('.rutas').innerHTML = H.llegar.map((r) => `<div><h3>${r.titulo}</h3><span class="dato">${r.detalle}</span><ol>${r.pasos.map((p) => `<li>${p}</li>`).join('')}</ol>${r.video ? `<video src="${r.video}" poster="${r.poster}" muted loop playsinline preload="none" controls aria-label="${r.video_alt}"></video>` : ''}<a class="en360" href="${ver(r.escena)}">Ver esta llegada en 360°</a></div>`).join('');
if (!QUIETO) {
  const alVer = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.6 });
  document.querySelectorAll('.rutas video').forEach((v) => alVer.observe(v));
}
$('#mapa').href = H.mapa;

const res = $('#form-reserva');
res.innerHTML = formReserva(H);
activarReserva(res, H);
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-interesa]');
  if (!b) return;
  const r = $(`input[value="${b.dataset.interesa}"]`, res);
  r.checked = true;
  r.dispatchEvent(new Event('change', { bubbles: true }));
  $('#reserva').scrollIntoView();
});
if (location.hash && !pedida) document.querySelector(location.hash)?.scrollIntoView();
