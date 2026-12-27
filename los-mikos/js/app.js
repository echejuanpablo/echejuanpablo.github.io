import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { GyroscopePlugin } from '@photo-sphere-viewer/gyroscope-plugin';
import { EquirectangularTilesAdapter } from '@photo-sphere-viewer/equirectangular-tiles-adapter';
import { $, json, icono, tiraCabanas, activarTira, formReserva, activarReserva } from './comun.js?v=5';

const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const Q = new URLSearchParams(location.search);
const PEDIDA = Q.get('vista') || location.hash.slice(1);
// dentro de una página de otro sitio: sin giro ni videos incrustados
const ENMARCADA = (() => { try { return top.location.origin !== location.origin; } catch { return true; } })();
const INCRUSTADO = window.name === 'tour' && parent !== self;   // va dentro de index.html, que lo carga escondido
const avisar = (m) => parent.postMessage({ tour: m }, '*');
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;

let H, T, viewer, pines, giro;         // hotel.json, escenas.json, visor y sus complementos
let actual = null, salto = 0, guia = 0;
const porId = {};

/* ------------------------------------------------------------ visor */
const pano = (id) => ({
  baseUrl: `panos/${id}/base.webp?${porId[id].v}`,
  // el celular no necesita el nivel más grande: ahorra datos y memoria
  levels: (porId[id].anchos || T.anchos).filter((w) => w < 8192 || innerWidth > 760 || devicePixelRatio > 2)
    .map((w) => ({ width: w, cols: T.cols, rows: T.filas })),
  tileUrl: (c, f, n) => `panos/${id}/${T.anchos[n]}/${c}_${f}.webp?${porId[id].v}`,
});
const ZOOM = () => (innerWidth < innerHeight ? 12 : 22);

function crearVisor(id) {
  viewer = new Viewer({
    container: $('#visor'),
    adapter: [EquirectangularTilesAdapter, { showErrorTile: false, baseBlur: true }],
    panorama: pano(id),
    navbar: false, minFov: 25, maxFov: 100,
    defaultYaw: porId[id].inicio.yaw, defaultPitch: porId[id].inicio.pitch, defaultZoomLvl: ZOOM(),
    mousewheelCtrlKey: false, touchmoveTwoFingers: false, loadingTxt: '',
    plugins: [MarkersPlugin, [GyroscopePlugin, { touchmove: true, moveMode: 'smooth' }]],
  });
  pines = viewer.getPlugin(MarkersPlugin);
  giro = viewer.getPlugin(GyroscopePlugin);
  pines.addEventListener('select-marker', ({ marker }) => { pararGuia(); irA(marker.data.escena); });
  let t = 0;
  for (const ev of ['position-updated', 'zoom-updated', 'size-updated']) {
    viewer.addEventListener(ev, () => { t ||= setTimeout(() => { t = 0; separarNombres(); }, 150); });
  }
  viewer.addEventListener('ready', () => {
    $('#intro').classList.add('fuera');
    pintar(id);
    if (INCRUSTADO) avisar('listo'); else pista();
    if (Q.has('cabana')) abrir('cabanas', Q.get('cabana'));
  }, { once: true });
  viewer.addEventListener('panorama-error', () => { if (!actual) fallo(); });
  $('#visor').addEventListener('pointerdown', pararGuia);
  activarGiro();
}

async function irA(id, { ms = 900 } = {}) {
  if (!porId[id] || id === actual) return;
  const mio = ++salto;
  pines.clearMarkers();
  const p = porId[id].inicio;
  try { await viewer.setPanorama(pano(id), { position: { yaw: p.yaw, pitch: p.pitch }, zoom: ZOOM(), transition: ms, showLoader: false }); } catch { /* llegó otro salto */ }
  if (mio === salto) pintar(id);
}

function pintar(id) {
  actual = id;
  const e = porId[id];
  pines.setMarkers(e.pines
    .filter((p) => T.lugares[p.lugar].escena !== id)
    .map((p) => {
      const l = T.lugares[p.lugar];
      return { id: p.lugar, position: { yaw: p.yaw, pitch: p.pitch }, anchor: 'center center', data: { escena: l.escena },
        html: `<div class="pin" data-m="${p.m}"><i>${icono(l.icono)}</i><span>${l.nombre}</span></div>` };
    }));
  $('#letrero b').textContent = e.nombre;
  $('#letrero span').textContent = e.texto;
  document.querySelectorAll('#vistas button').forEach((b) => {
    const si = b.dataset.id === id;
    b.classList.toggle('activa', si);
    b.toggleAttribute('aria-current', si);
    if (si) { const v = $('#vistas'); v.scrollTo({ left: b.offsetLeft - v.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); }
  });
  try { history.replaceState(null, '', `#${id}`); } catch { /* sin servidor */ }
  for (const ms of [60, 600, 2000]) setTimeout(separarNombres, ms);   // se repite: la letra puede cargar después
}

/** Si dos nombres se montan, queda el del lugar más cercano; el círculo siempre se ve. */
function separarNombres() {
  const puestos = [];
  [...document.querySelectorAll('.pin')].sort((a, b) => a.dataset.m - b.dataset.m).forEach((p) => {
    const r = $('span', p).getBoundingClientRect();
    const choca = puestos.some((o) => r.left < o.right + 4 && r.right + 4 > o.left && r.top < o.bottom && r.bottom > o.top);
    p.classList.toggle('junto', choca);
    if (!choca) puestos.push(r);
    puestos.push($('i', p).getBoundingClientRect());
  });
}

function pista() {
  let vista = false;
  try { vista = sessionStorage.getItem('pista'); sessionStorage.setItem('pista', '1'); } catch { /* sin almacenamiento */ }
  if (vista) return;
  const el = $('#pista');
  el.classList.add('ver');
  const fuera = () => el.classList.remove('ver');
  addEventListener('pointerdown', fuera, { once: true });
  setTimeout(fuera, 5000);
}

/* Mover el celular para mirar (solo aparece si el teléfono lo permite y la página va por https) */
async function activarGiro() {
  if (ENMARCADA || !matchMedia('(pointer: coarse)').matches || !(await giro.isSupported().catch(() => false))) return;
  const b = $('#giro');
  b.hidden = false;
  b.onclick = () => { pararGuia(); giro.toggle(); };
  giro.addEventListener('gyroscope-updated', ({ gyroscopeEnabled }) => {
    b.setAttribute('aria-pressed', gyroscopeEnabled);
    b.textContent = gyroscopeEnabled ? 'Mover con el dedo' : 'Mover con el celular';
  });
}

/* ------------------------------------------------------------ recorrido guiado */
async function iniciarGuia() {
  cerrar();
  const mio = ++guia;
  $('#guiado').classList.add('activo');
  $('#guiado span').textContent = 'Detener';
  for (const [id, texto] of H.guion) {
    await irA(id);
    if (mio !== guia) return;
    $('#letrero b').textContent = texto;
    $('#letrero span').textContent = '';
    const { yaw, pitch } = porId[id].inicio;
    await espera(700);
    if (mio !== guia) return;
    if (!QUIETO) viewer.animate({ yaw: yaw + 0.7, pitch, speed: 4200 });
    await espera(4300);
    if (mio !== guia) return;
  }
  pararGuia();
  abrir('interesa');
}
function pararGuia() {
  if (!$('#guiado').classList.contains('activo')) return;
  guia++;
  viewer.stopAnimation();
  $('#guiado').classList.remove('activo');
  $('#guiado span').textContent = 'Recorrido';
}

/* ------------------------------------------------------------ hojas */
let volverFoco = null;
function abrir(cual, dato) {
  pararGuia();
  if ($('#hoja').hidden) volverFoco = document.activeElement;
  const [titulo, html, listo] = HOJAS[cual](dato);
  $('#hoja-titulo').textContent = titulo;
  $('#hoja-cuerpo').innerHTML = html;
  $('#hoja').hidden = $('#velo').hidden = false;
  $('#hoja-cuerpo').scrollTop = 0;
  $('#cerrar').focus({ preventScroll: true });
  listo?.($('#hoja-cuerpo'));
}
function cerrar() {
  if ($('#hoja').hidden) return;
  $('#hoja').hidden = $('#velo').hidden = true;
  $('#hoja-cuerpo').innerHTML = '';      // también detiene los videos
  volverFoco?.focus?.({ preventScroll: true });
}

const HOJAS = {
  cabanas: (id) => ['Cabañas', tiraCabanas(H, (c) => `<button type="button" class="boton claro" data-ir="${T.lugares[c.lugar].escena}">Verla en 360°</button>`), (el) => activarTira(el, id)],

  atractivos: () => ['Qué hacer', `
    <div class="lista">${H.atractivos.map((a) => {
      const dentro = `${a.foto ? `<img src="${a.foto}" alt="" loading="lazy">` : `<i>${icono(a.icono)}</i>`}<span><b>${a.nombre}</b>${a.texto}${a.escena ? ' <em>Ver en 360°</em>' : ''}</span>`;
      return a.escena ? `<button type="button" class="plan" data-ir="${a.escena}">${dentro}</button>` : `<div class="plan">${dentro}</div>`;
    }).join('')}</div>
    <h3 class="sub">Videos del hotel</h3>
    <button type="button" class="boton claro" id="reels">Ver videos de Instagram</button>`, (el) => {
    $('#reels', el).onclick = (ev) => {
      ev.currentTarget.outerHTML = H.reels.map((r, i) => (ENMARCADA ? `<a class="boton claro" style="margin-top:10px" href="https://www.instagram.com/reel/${r}/" target="_blank" rel="noopener">Video ${i + 1} en Instagram</a>` : `<iframe class="reel" src="https://www.instagram.com/reel/${r}/embed/" title="Video de ${H.nombre} en Instagram" loading="lazy" allowfullscreen></iframe>`)).join('');
    };
  }],

  llegar: () => ['Cómo llegar', `
    ${H.llegar.map((r) => `<div class="ruta"><h3>${r.titulo}</h3><span class="nota">${r.detalle}</span>
      <ol>${r.pasos.map((p) => `<li>${p}</li>`).join('')}</ol>
      <button type="button" class="boton claro" data-ir="${r.escena}">Ver en 360°</button></div>`).join('')}
    <p>${H.tener_en_cuenta}</p>
    <a class="boton principal" href="${H.mapa}" target="_blank" rel="noopener">Abrir en Google Maps</a>`],

  interesa: (id) => ['Me interesa', formReserva(H, id), (el) => activarReserva(el, H)],
};

/* ------------------------------------------------------------ inicio */
const fallo = () => { $('#intro span').textContent = 'No se pudo cargar. Revisa tu conexión y vuelve a intentar.'; };
if (INCRUSTADO) {
  addEventListener('message', (ev) => {
    if (ev.source !== parent || !ev.data?.ver || !actual) return;
    irA(ev.data.ver);
    pista();
  });
  $('.marca').addEventListener('click', (ev) => { ev.preventDefault(); cerrar(); pararGuia(); avisar('volver'); });
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-abrir],[data-interesa],[data-ir]');
  if (!b) return;
  if (b.dataset.abrir) abrir(b.dataset.abrir);
  else if ('interesa' in b.dataset) abrir('interesa', b.dataset.interesa);
  else { cerrar(); pararGuia(); irA(b.dataset.ir); }
});
$('#cerrar').onclick = $('#velo').onclick = cerrar;
addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrar(); });
$('#guiado').onclick = () => ($('#guiado').classList.contains('activo') ? pararGuia() : iniciarGuia());

try {
  [H, T] = await Promise.all([json('data/hotel.json'), json('data/escenas.json')]);
  T.escenas.forEach((e) => { porId[e.id] = e; });
  $('#vistas').innerHTML = T.escenas.map((e) => `<button type="button" data-ir="${e.id}" data-id="${e.id}"><img src="panos/${e.id}/mini.webp?${e.v}" alt="" loading="lazy"><span>${e.nombre}</span></button>`).join('');
  crearVisor(porId[PEDIDA] ? PEDIDA : T.inicio);
} catch (e) {
  console.error(e);
  fallo();
}
