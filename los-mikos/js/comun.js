// Lo que comparten la página y el recorrido: tarjetas de cabañas y reserva por WhatsApp.
export const $ = (s, el = document) => el.querySelector(s);
export const json = (u) => fetch(u, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });

// íconos de línea, del mismo trazo que los de la barra
const TRAZOS = {
  cabana: 'M3 11.5 12 4l9 7.5M5.5 9.600V20h13V9.600M10 20v-5.500h4V20',
  triangular: 'M12 3.500 3 20h18L12 3.500M12 3.500V2M9.500 20l2.500-6 2.500 6',
  piscina: 'M8 15V5.500a2 2 0 0 1 4 0M16 15V5.500a2 2 0 0 1 4 0M8 8.500h8M8 12h8M3 18.500c1.500 1.300 3 1.300 4.500 0s3-1.300 4.500 0 3 1.300 4.500 0 3-1.300 4.500 0',
  fogata: 'M12 3c.5 3 4.500 4.800 4.500 8.800a4.500 4.500 0 0 1-9 0c0-2 1-3 1.800-4.300.5 1.200 1 1.700 1.700 2C11.500 7.500 11 5 12 3M5 21l14-3.500M5 17.500 19 21',
  lancha: 'M3 13h18l-2.500 4.500h-12L3 13M7 13l2-4.500h5l2.500 4.500M3 21c1.500 1 3 1 4.500 0s3-1 4.500 0 3 1 4.500 0 3-1 4.500 0',
  sendero: 'M8 21c0-3 7-3.500 7-7s-6-3-6-6.500c0-2 1.500-3 3-4.500M18.500 21v-4M18.500 17l-2.500 0 2.500-5 2.500 5h-2.500M5 13V9.500M5 9.500H2.800L5 5l2.200 4.500H5',
  carro: 'M3 16.500V12l2-1 2-4.500h8l3 4.500 3 1v4.500h-2M9 16.500h6M3 16.500h2M5 11h13M11 6.500V11M5 16.500a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 16.500a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  rio: 'M3 7c1.500 1.300 3 1.300 4.500 0s3-1.300 4.500 0 3 1.300 4.500 0 3-1.300 4.500 0M3 12.500c1.500 1.300 3 1.300 4.500 0s3-1.300 4.500 0 3 1.300 4.500 0 3-1.300 4.500 0M3 18c1.500 1.300 3 1.300 4.500 0s3-1.300 4.500 0 3 1.300 4.500 0 3-1.300 4.500 0',
  cascada: 'M3 5h5c1.500 0 2 1 2 2.500V16M21 5h-3c-1.500 0-2 1-2 2.500V16M13 8v8M3 20c1.500 1.300 3 1.300 4.500 0s3-1.300 4.500 0 3 1.300 4.500 0 3-1.300 4.500 0',
  kayak: 'M2.500 14.500c5 3.500 14 3.500 19 0-5-2-14-2-19 0M6 20 18 4M16.500 3l3 2.200M4.500 18.800l3 2.200',
  ave: 'M3 18c6 1.500 12 0 13-6.500L21 9l-4-1.500C16 5 12 5 11 8c-1 3-3 6-8 10M9 19v2.500M12 18v3.500M14.500 8.500v.01',
};
export const icono = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;

const medio = (m, alt) => (m.video
  ? `<video src="${m.video}" ${m.poster ? `poster="${m.poster}"` : ''} muted loop playsinline preload="none" controls aria-label="${alt}"></video>`
  : `<img src="${m.foto}" alt="${alt}" loading="lazy">`);

/** boton360(cabaña) devuelve el botón o enlace que lleva a su vista 360°. */
export const tiraCabanas = (H, boton360) => `
  <div class="carril"><div class="tira">${H.cabanas.map((c) => `
    <article class="cabana" data-cabana="${c.id}">
      <div class="marco"><div class="medios">${c.media.map((m) => medio(m, c.pendiente ? 'Vista del hotel' : c.nombre)).join('')}</div>
        ${c.pendiente ? '<small>Vista del hotel · fotos de la cabaña muy pronto</small>' : c.media.length > 1 ? '<small>Desliza para ver más</small>' : ''}</div>
      <div class="datos"><h3>${c.nombre}</h3><span class="para">${c.para}</span><p>${c.texto}</p>
        <ul>${c.incluye.map((x) => `<li>${x}</li>`).join('')}</ul>
        <button type="button" class="boton principal" data-interesa="${c.id}">Me interesa</button>
        ${c.lugar ? boton360(c) : ''}</div>
    </article>`).join('')}</div></div>
  <p class="nota">${H.nota_tarifas}</p>`;

/* Con mouse no hay dedo para deslizar: flechas a los lados, que solo salen si hay más hacia ese lado. */
function flechas(caja, donde, que) {
  const paso = (s) => caja.scrollBy({ left: s * Math.max(caja.clientWidth * 0.8, 260), behavior: 'smooth' });
  const b = [-1, 1].map((s) => {
    const x = document.createElement('button');
    x.type = 'button'; x.className = `flecha ${s < 0 ? 'ant' : 'sig'}`; x.textContent = s < 0 ? '‹' : '›';
    x.setAttribute('aria-label', `${que} ${s < 0 ? 'anteriores' : 'siguientes'}`);
    x.onclick = () => paso(s);
    donde.append(x);
    return x;
  });
  const ver = () => { b[0].hidden = caja.scrollLeft < 8; b[1].hidden = caja.scrollLeft > caja.scrollWidth - caja.clientWidth - 8; };
  caja.addEventListener('scroll', ver, { passive: true });
  new ResizeObserver(ver).observe(caja);
  caja.querySelectorAll('img').forEach((i) => i.addEventListener('load', ver, { once: true }));
  ver();
}

export function activarTira(el, id) {
  const tira = $('.tira', el);
  flechas(tira, tira.parentElement, 'Cabañas');
  el.querySelectorAll('.medios').forEach((m) => { if (m.children.length > 1) flechas(m, m.parentElement, 'Fotos'); });
  // arrastrar con el mouse también mueve la fila
  tira.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button || e.target.closest('button, a, video')) return;
    const x0 = e.clientX, s0 = tira.scrollLeft;
    let movio = false;
    const mueve = (ev) => { if (Math.abs(ev.clientX - x0) > 5) movio = true; tira.scrollLeft = s0 - (ev.clientX - x0); };
    addEventListener('pointermove', mueve);
    addEventListener('pointerup', () => {
      removeEventListener('pointermove', mueve);
      if (movio) tira.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    }, { once: true });
  });
  tira.addEventListener('dragstart', (e) => e.preventDefault());
  const c = id && $(`[data-cabana="${CSS.escape(id)}"]`, el);
  if (c) $('.tira', el).scrollLeft = c.offsetLeft - 20;
  // cada video corre solo cuando se ve
  const ver = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.6 });
  el.querySelectorAll('video').forEach((v) => ver.observe(v));
}

export const formReserva = (H, id = '') => `
  <form>
    <fieldset><legend>¿Qué cabaña te gusta?</legend><div class="opciones">
      ${[...H.cabanas, { id: '', nombre: 'Aún no sé' }].map((c) => `<label><input type="radio" name="cabana" value="${c.id}" ${c.id === (id || '') ? 'checked' : ''}><span>${c.nombre}</span></label>`).join('')}</div></fieldset>
    <div class="fechas"><label><span>Llegada</span><input type="date" name="llega"></label><label><span>Salida</span><input type="date" name="sale"></label></div>
    <div class="cuantos"><b>Personas</b><div><button type="button" data-n="-1" aria-label="Una persona menos">−</button><output>2</output><button type="button" data-n="1" aria-label="Una persona más">+</button></div></div>
    <a class="boton principal" data-wa target="_blank" rel="noopener">Reservar por WhatsApp</a>
    <p class="nota" style="margin:0">Se abre WhatsApp con el mensaje escrito. El hotel te confirma precio y disponibilidad.</p>
  </form>`;

export function activarReserva(el, H) {
  const f = $('form', el), n = $('output', el);
  const iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  f.llega.min = iso(new Date());
  f.sale.min = iso(new Date(Date.now() + 864e5));
  f.llega.onchange = () => {
    if (!f.llega.value) return;
    const sig = new Date(`${f.llega.value}T12:00`); sig.setDate(sig.getDate() + 1);
    f.sale.min = iso(sig);
    if (!f.sale.value || f.sale.value < f.sale.min) f.sale.value = f.sale.min;
  };
  el.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { n.value = Math.min(30, Math.max(1, +n.value + +b.dataset.n)); enlazar(); }; });
  // enlace normal, siempre al día: funciona también donde no se permite abrir ventanas
  const enlazar = () => { $('[data-wa]', f).href = enlaceWa(H, f.cabana.value, f.llega.value, f.sale.value, +n.value); };
  f.addEventListener('input', enlazar);
  f.addEventListener('change', enlazar);
  f.onsubmit = (ev) => ev.preventDefault();
  enlazar();
}

function enlaceWa(H, id, llega, sale, personas) {
  const c = H.cabanas.find((x) => x.id === id);
  const dia = (s) => new Date(`${s}T12:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
  const txt = ['Hola, vi la página de EcoHotel Los Mikos y quiero reservar.',
    `Cabaña: ${c ? c.nombre : 'aún no sé, ¿cuál me recomiendan?'}`,
    llega && `Llegada: ${dia(llega)}`, sale && `Salida: ${dia(sale)}`, `Personas: ${personas}`,
    '¿Tienen disponibilidad y qué precio tiene?'].filter(Boolean).join('\n');
  return `https://wa.me/${H.whatsapp}?text=${encodeURIComponent(txt)}`;
}
