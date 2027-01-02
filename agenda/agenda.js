/* widy.agency/agenda v3 — ?s=conce|gestoria &n=<empresa> &c=<correo en base64url> (lo pone el correo) */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  // moda y pelu: enlace que manda el respondedor de WhatsApp (19-nov-2026)
  var S = ['gestoria', 'moda', 'pelu', 'belleza', 'restaurante', 'web'].indexOf(q.get('s')) >= 0 ? q.get('s') : 'conce';
  var N = (q.get('n') || '').slice(0, 120);
  var C = (q.get('c') || '').slice(0, 400);
  var $ = function (id) { return document.getElementById(id); };
  var WA = 'https://wa.me/34624869847';
  // Primero la puerta de Netlify: con fútbol, en España no carga Cloudflare (bloqueo de LaLiga). Si falla, directo al worker.
  var APIS = ['https://widy-puerta.netlify.app', 'https://widy-api.widyagency-info.workers.dev'], API = APIS[0];
  // Página de la web desde la que llega («Prefiero que me llaméis»)
  var PAGINA = '';
  try { if (document.referrer && new URL(document.referrer).hostname === location.hostname) PAGINA = new URL(document.referrer).pathname.slice(0, 120); } catch (e) {}

  var T = {
    conce: {
      t1: 'Ningún comprador', t2: 'se queda <em>sin respuesta</em>.', para: 'Para compraventas de coches',
      paso1: 'Cómo os llegan los compradores y quién les contesta.',
      video: '/agenda/media/conce.mp4', poster: '/agenda/media/conce.jpg', regalo: true, trabajos: true,
    },
    gestoria: {
      t1: 'Las preguntas de siempre,', t2: 'contestadas <em>solas</em>.', para: 'Para gestorías y asesorías',
      paso1: 'Cómo os llegan las consultas de los clientes y quién las contesta.',
      video: '/agenda/media/gestoria.mp4', poster: '/agenda/media/gestoria.jpg', regalo: false, trabajos: false,
    },
    moda: {
      t1: 'Tu tienda,', t2: 'abierta <em>las 24 horas</em>.', para: 'Para tiendas de moda',
      paso1: 'Cómo te llegan hoy las clientas y cómo te compran.',
      // Vídeo de Darío hablando (Drive «Widy · Vídeos de venta por nicho», 19-nov): horizontal, con sonido y subtítulos
      video: '/agenda/media/moda.mp4', poster: '/agenda/media/moda.jpg', horizontal: true, regalo: false, trabajos: false,
      sub: 'Mira el vídeo (1 minuto y medio) y elige hora. <strong>20 minutos</strong> para enseñarte cómo quedaría tu tienda online, sin compromiso.',
      win: 'Darío · Widy · tiendas de moda',
    },
    pelu: {
      t1: 'Las citas,', t2: 'cogidas <em>solas</em>.', para: 'Para peluquerías, barberías y estética',
      paso1: 'Cómo te piden hoy las citas y quién contesta al WhatsApp.',
      video: '/agenda/media/pelu.mp4', poster: '/agenda/media/pelu.jpg', horizontal: true, regalo: false, trabajos: false,
      sub: 'Mira el vídeo (45 segundos) y elige hora. <strong>20 minutos</strong> para enseñarte cómo contestaría y daría citas por ti, sin compromiso.',
      win: 'Darío · Widy · peluquerías',
    },
    belleza: {
      t1: 'Tu agenda,', t2: 'llena <em>sin coger el teléfono</em>.', para: 'Para centros de belleza y estética',
      paso1: 'Cómo te piden hoy las citas y quién contesta al WhatsApp.',
      video: '/agenda/media/belleza.mp4', poster: '/agenda/media/belleza.jpg', horizontal: true, regalo: false, trabajos: false,
      sub: 'Mira el vídeo (50 segundos) y elige hora. <strong>20 minutos</strong> para enseñarte cómo contestaría y daría citas por ti, sin compromiso.',
      win: 'Darío · Widy · centros de belleza',
    },
    restaurante: {
      t1: 'Más mesas,', t2: 'sin <em>estar pendiente del móvil</em>.', para: 'Para restaurantes',
      paso1: 'Cómo os llegan hoy las reservas y quién las contesta.',
      video: '/agenda/media/restaurante.mp4', poster: '/agenda/media/restaurante.jpg', horizontal: true, regalo: false, trabajos: false,
      sub: 'Mira el vídeo (1 minuto y medio) y elige hora. <strong>20 minutos</strong> para enseñarte cómo quedaría lo vuestro, sin compromiso.',
      win: 'Darío · Widy · restaurantes',
    },
    // Visitas de la web que prefieren que las llamen (2-ene-2027). Sin vídeo.
    web: {
      t1: 'Te llamamos', t2: 'cuando <em>te venga bien</em>.', para: 'Llamada gratis de 10 minutos',
      paso1: 'Qué negocio tienes y qué te hace falta.',
      regalo: false, trabajos: false,
      sub: 'Elige día y hora. <strong>Te llama Darío, el fundador de Widy</strong>, y te dice claro qué haría en tu negocio y cuánto cuesta.',
    },
  }[S];
  // ?o=resumen → misma reserva que gestoría (s=gestoria), pero con la oferta del «resumen de las 8» (22-oct-2026)
  if (q.get('o') === 'resumen') {
    T = Object.assign({}, T, {
      t1: 'Cada mañana a las 8,', t2: 'lo <em>importante</em> del correo.',
      paso1: 'Cómo os llega el correo y quién lo revisa cada mañana.',
      video: '/agenda/media/resumen.mp4', poster: '/agenda/media/resumen.jpg',
      sub: 'Mira el vídeo (20 segundos) y elige hora. <strong>En una llamada de 10 minutos lo dejamos conectado</strong> y lo probáis gratis.',
      win: 'Demo · resumen de las 8',
    });
  }

  // ---- textos y vídeo ----
  $('titulo').innerHTML = '<span class="t1">' + T.t1 + '</span> <span class="t2">' + T.t2 + '</span>';
  $('para').textContent = N ? 'Para el equipo de ' + N : T.para;
  $('paso1').textContent = T.paso1;
  if (T.sub) $('sub').innerHTML = T.sub;
  if (T.win) $('win-t').textContent = T.win;
  if (!T.trabajos) $('trabajos').hidden = true;
  if (S !== 'conce' && S !== 'gestoria' && S !== 'web') {   // las llamadas del respondedor son de 20 minutos
    [].forEach.call(document.querySelectorAll('li'), function (el) {   // <li><svg …/>10 minutos por teléfono</li>
      [].forEach.call(el.childNodes, function (n) {
        if (n.nodeType === 3 && /10 minutos por teléfono/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace('10 minutos', '20 minutos');
      });
    });
    var comoT = $('como-t'); if (comoT) comoT.innerHTML = comoT.innerHTML.replace('10 minutos', '20 minutos');
  }
  if (T.regalo) $('regalo').hidden = false;
  var v = $('video');
  if (T.video) {
    if (T.horizontal) {   // vídeo de Darío hablando: 16:9 entero (sin recortar los titulares) y con controles para el sonido
      v.style.aspectRatio = '16 / 9'; v.style.objectFit = 'contain'; v.loop = false; v.controls = true;
      var w = v.closest('.win'); if (w) w.style.maxWidth = '640px';
      $('replay').hidden = true;
    }
    v.poster = T.poster; $('video-src').src = T.video; v.load();
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    $('replay').addEventListener('click', function () { v.currentTime = 0; v.play(); });
  } else {
    var win = v.closest('.win'); if (win) win.hidden = true;   // sin vídeo para este tipo
    try { v.pause(); v.removeAttribute('autoplay'); $('video-src').removeAttribute('src'); v.load(); } catch (e) {}
  }

  if (N) $('cita-empresa').value = N;
  var correoEnlace = '';
  try {
    if (C) {
      correoEnlace = decodeURIComponent(escape(atob(C.replace(/-/g, '+').replace(/_/g, '/'))));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correoEnlace)) correoEnlace = '';
    }
  } catch (e) { correoEnlace = ''; }
  if (correoEnlace) { $('cita-email').value = correoEnlace; $('regalo-email').value = correoEnlace; }

  // ---- aparecer al bajar + botón fijo ----
  var revelas = document.querySelectorAll('.pasos li, .persona, .trab');
  var flot = $('flotante');
  var reservado = false;
  if ('IntersectionObserver' in window) {
    revelas.forEach(function (el) { el.classList.add('revela'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revelas.forEach(function (el) { io.observe(el); });

    var vistos = { cta: true, agenda: false };
    var pintarFlot = function () { flot.classList.toggle('fuera', reservado || vistos.cta || vistos.agenda); };
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vistos[e.target.id === 'agenda' ? 'agenda' : 'cta'] = e.isIntersecting; });
      pintarFlot();
    }, { threshold: 0.05 });
    io2.observe(document.querySelector('.cta'));
    io2.observe($('agenda'));
    pintarFlot();
  } else {
    flot.classList.add('fuera');
  }

  function api(datos) {
    datos.s = S; datos.n = N; datos.c = C;
    if (S === 'web') datos.pagina = PAGINA;
    return fetch(API + '/api/agenda', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos),
    }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); });
  }

  // ---- visita (una vez por navegador y día) ----
  try {
    var k = 'widy-agenda-visita-' + C + '-' + new Date().toISOString().slice(0, 10);
    if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); api({ accion: 'visita' }); }
  } catch (e) { api({ accion: 'visita' }); }

  // ---- días y horas ----
  var libres = {};            // 'YYYY-MM-DD' → ['10:00', …]
  var orden = [];             // fechas que da el servidor, en orden
  var hoy = '';
  var MANANA = [], TARDE = [];
  var elegido = { fecha: null, hora: null };
  var D = function (f) { return new Date(f + 'T12:00:00Z'); };
  var ISO = function (d) { return d.toISOString().slice(0, 10); };
  var fmt = function (o) { return new Intl.DateTimeFormat('es-ES', Object.assign({ timeZone: 'UTC' }, o)); };
  var fLargo = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
  var fDiaSem = fmt({ weekday: 'long', day: 'numeric' });
  var fMes = fmt({ month: 'short' });
  var mayus = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var sumar = function (f, n) { var d = D(f); d.setUTCDate(d.getUTCDate() + n); return ISO(d); };

  function etiqueta(f) {
    if (f === hoy) return 'Hoy';
    if (f === sumar(hoy, 1)) return 'Mañana';
    return '';
  }

  function pintarDias() {
    var cont = $('dias'); cont.innerHTML = '';
    var hayLibre = orden.some(function (f) { return (libres[f] || []).length; });
    if (!hayLibre) {
      cont.innerHTML = '<p class="cargando">Ahora mismo no quedan huecos. Escribidnos al <a href="' + WA + '">WhatsApp 624 86 98 47</a>.</p>';
      return;
    }
    // desde el lunes de la semana de hoy hasta el último día que se ofrece
    var ini = D(hoy); ini.setUTCDate(ini.getUTCDate() - ((ini.getUTCDay() + 6) % 7));
    var fin = orden[orden.length - 1];
    for (var f = ISO(ini); f <= fin; f = sumar(f, 1)) {
      var dow = D(f).getUTCDay();
      if (dow === 0 || dow === 6) continue;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dia';
      var et = etiqueta(f);
      b.innerHTML = (et ? '<span class="etq">' + et + '</span>' : '') + '<b>' + Number(f.slice(8)) + '</b><small>' + fMes.format(D(f)).replace('.', '') + '</small>';
      if (f < hoy) { b.classList.add('pasado'); b.disabled = true; b.setAttribute('aria-hidden', 'true'); }
      else if ((libres[f] || []).length) {
        b.setAttribute('aria-pressed', String(elegido.fecha === f));
        b.setAttribute('aria-label', mayus(fLargo.format(D(f))) + ', ' + libres[f].length + ' huecos libres');
        b.addEventListener('click', (function (ff) { return function () { elegirDia(ff); }; })(f));
      } else {
        b.disabled = true;
        b.setAttribute('aria-label', mayus(fLargo.format(D(f))) + ', sin huecos');
      }
      cont.appendChild(b);
    }
  }

  function elegirDia(f) {
    elegido.fecha = f;
    if ((libres[f] || []).indexOf(elegido.hora) === -1) elegido.hora = null;
    pintarDias(); pintarHoras(); mostrarForm();
  }

  function grupo(nombre, horas) {
    var libresDia = libres[elegido.fecha] || [];
    var visibles = horas.filter(function (h) { return elegido.fecha !== hoy || libresDia.indexOf(h) !== -1; });
    if (!visibles.length) return null;
    var frag = document.createDocumentFragment();
    var t = document.createElement('p'); t.className = 'franja'; t.textContent = nombre; frag.appendChild(t);
    var g = document.createElement('div'); g.className = 'horas-g';
    visibles.forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hora'; b.textContent = h;
      b.setAttribute('aria-pressed', String(elegido.hora === h));
      b.disabled = libresDia.indexOf(h) === -1;
      if (b.disabled) b.setAttribute('aria-label', h + ', ocupado');
      b.addEventListener('click', function () { elegido.hora = h; pintarHoras(); mostrarForm(true); });
      g.appendChild(b);
    });
    frag.appendChild(g);
    return frag;
  }

  function pintarHoras() {
    var paso = $('paso-hora'), cont = $('horas');
    cont.innerHTML = '';
    paso.hidden = !elegido.fecha;
    if (!elegido.fecha) return;
    $('paso-dia-txt').textContent = '· ' + fDiaSem.format(D(elegido.fecha));
    [grupo('Por la mañana', MANANA), grupo('Por la tarde', TARDE)].forEach(function (x) { if (x) cont.appendChild(x); });
  }

  function cuandoTxt() { return mayus(fLargo.format(D(elegido.fecha))) + ' a las ' + elegido.hora; }

  function mostrarForm(bajar) {
    var f = $('form-cita');
    if (!elegido.fecha || !elegido.hora) { f.hidden = true; return; }
    f.hidden = false;
    $('elegido-txt').textContent = cuandoTxt();
    $('btn-reservar').textContent = 'Reservar · ' + fDiaSem.format(D(elegido.fecha)) + ', ' + elegido.hora;
    if (bajar) setTimeout(function () { f.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }
  $('cambiar').addEventListener('click', function () {
    elegido.hora = null; pintarHoras(); mostrarForm();
    $('paso-dia').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function pedirHuecos() {
    var op = { cache: 'no-store' };
    if (window.AbortSignal && AbortSignal.timeout) op.signal = AbortSignal.timeout(7000);
    return fetch(API + '/api/agenda', op).then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.ok) throw new Error('api');
      return r;
    });
  }

  function cargarHuecos() {
    pedirHuecos().catch(function (e) {
      if (API !== APIS[0]) throw e;
      API = APIS[1]; return pedirHuecos();
    }).then(function (r) {
      libres = {}; orden = [];
      hoy = r.hoy || ISO(new Date());
      MANANA = r.manana || []; TARDE = r.tarde || [];
      (r.dias || []).forEach(function (x) { libres[x.fecha] = x.horas; orden.push(x.fecha); });
      if (!elegido.fecha || !(libres[elegido.fecha] || []).length) {
        elegido.fecha = null;
        for (var i = 0; i < orden.length; i++) if (libres[orden[i]].length) { elegido.fecha = orden[i]; break; }
      }
      if (elegido.hora && (libres[elegido.fecha] || []).indexOf(elegido.hora) === -1) elegido.hora = null;
      pintarDias(); pintarHoras(); mostrarForm();
    }).catch(function () {
      $('dias').innerHTML = '<p class="cargando">No se han podido cargar los huecos. Escribidnos al <a href="' + WA + '">WhatsApp 624 86 98 47</a>.</p>';
    });
  }
  cargarHuecos();

  // ---- archivo de calendario (.ics) ----
  function ics(fecha, hora, tel) {
    var a = fecha.replace(/-/g, ''), h = hora.replace(':', '');
    var finMin = Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3)) + 15;
    var hf = String(Math.floor(finMin / 60)).padStart(2, '0') + String(finMin % 60).padStart(2, '0');
    var txt = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Widy//Agenda//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + a + h + '-' + Date.now() + '@widy.agency',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART;TZID=Europe/Madrid:' + a + 'T' + h + '00',
      'DTEND;TZID=Europe/Madrid:' + a + 'T' + hf + '00',
      'SUMMARY:Llamada con Widy (10 min)',
      'DESCRIPTION:Os llama Darío\\, de Widy\\, al ' + tel + '. Si os surge algo: WhatsApp 624 86 98 47.',
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Llamada con Widy', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    return URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' }));
  }

  // ---- reservar ----
  var fc = $('form-cita');
  fc.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var aviso = fc.querySelector('.aviso'), btn = $('btn-reservar');
    aviso.textContent = '';
    if (!fc.nombre.value.trim()) { aviso.textContent = 'Dinos tu nombre.'; fc.nombre.focus(); return; }
    if (fc.telefono.value.replace(/\D/g, '').length < 9) { aviso.textContent = 'Pon un teléfono para llamarte.'; fc.telefono.focus(); return; }
    if (!fc.acepto.checked) { aviso.textContent = 'Marca la casilla de privacidad.'; return; }
    var txtBtn = btn.textContent;
    btn.disabled = true; btn.textContent = 'Reservando…';
    api({
      accion: 'reservar', nombre: fc.nombre.value, empresa: fc.empresa.value, telefono: fc.telefono.value,
      email: fc.email.value, fecha: elegido.fecha, hora: elegido.hora, acepto: true,
      newsletter: fc.newsletter.checked, web: fc.web.value,
    }).then(function (r) {
      btn.disabled = false; btn.textContent = txtBtn;
      if (!r.ok) {
        aviso.textContent = r.error || 'No se ha podido reservar. Prueba otra vez.';
        if (/ocupado/.test(r.error || '')) { elegido.hora = null; cargarHuecos(); }
        return;
      }
      reservado = true; flot.classList.add('fuera');
      ['paso-dia', 'paso-hora', 'form-cita'].forEach(function (id) { $(id).hidden = true; });
      $('cita-ok').hidden = false;
      $('cita-ok-cuando').textContent = cuandoTxt();
      $('cita-ok-texto').textContent = 'Os llamamos al ' + fc.telefono.value.trim() + '. El día antes os escribimos para confirmar.';
      try { $('ics').href = ics(elegido.fecha, elegido.hora, fc.telefono.value.trim()); } catch (e) { $('ics').hidden = true; }
      $('book').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function () {
      btn.disabled = false; btn.textContent = txtBtn;
      aviso.textContent = 'Sin conexión. Prueba otra vez o escríbenos al WhatsApp 624 86 98 47.';
    });
  });

  // ---- regalo ----
  var fr = $('form-regalo');
  fr.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var aviso = fr.querySelector('.aviso'), btn = fr.querySelector('button');
    aviso.textContent = '';
    if (!fr.acepto.checked) { aviso.textContent = 'Marca la casilla de privacidad para recibir la guía.'; return; }
    btn.disabled = true;
    api({ accion: 'regalo', email: fr.email.value, acepto: true, web: fr.web.value }).then(function (r) {
      btn.disabled = false;
      if (!r.ok) { aviso.textContent = r.error || 'No se ha podido. Prueba otra vez.'; return; }
      fr.hidden = true;
      document.querySelector('.regalo-ok').hidden = false;
      if (r.regalo) { $('regalo-link').href = r.regalo; window.open(r.regalo, '_blank', 'noopener'); }
    });
  });
})();
