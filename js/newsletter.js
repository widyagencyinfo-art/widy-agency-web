/* Newsletter de Widy (15-oct-2026): ventana emergente al entrar en la web.
   - 16-oct (Darío): «a los 2 segundos» y «en el medio, ventana emergente y que tengas que quitarla».
     Sale a los 2 s centrada, con el fondo oscurecido y la página bloqueada: solo se quita con la X
     (o con Esc). Clic fuera NO la cierra.
   - Si la cierras no vuelve en 14 días; si te apuntas, no vuelve nunca (se guarda en este navegador).
   - 17-dic: en el MÓVIL ya no sale la ventana que tapa la página (Google penaliza esas ventanas en móvil
     y en un mes no se apuntó nadie). Sale una barrita abajo, encima de los botones fijos, que no
     bloquea nada; si tocan «Apuntarme», entonces se abre la ventana con el formulario.
   - El correo va a /api/newsletter (tabla `suscriptores` del Widy Panel, tienda «widy»). */
(function () {
  var CLAVE = 'widy-newsletter';
  var DIAS = 14;
  function lee() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guarda(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }

  var estado = lee();
  if (estado === 'dentro') return;
  if (estado && /^\d+$/.test(estado) && Date.now() - Number(estado) < DIAS * 864e5) return;
  if (/[?&]nonl\b/.test(location.search)) return;

  var abierta = false;
  var flecha = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';

  function abre() {
    if (abierta || document.querySelector('dialog[open], .drawer:not([hidden])')) return;
    abierta = true;
    quitaDisparadores();
    if (!document.querySelector('link[href="/css/newsletter.css"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/newsletter.css';
      l.onload = primero; document.head.appendChild(l);
    } else { primero(); }
  }

  function primero() { (matchMedia('(max-width: 640px)').matches ? barra : monta)(); }

  // Móvil: barrita que no tapa la página ni la bloquea
  function barra() {
    var b = document.createElement('div');
    b.className = 'nl-bar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Newsletter de Widy');
    b.innerHTML =
      '<button type="button" class="nl-bar-go"><span class="nl-bar-t">Ideas para <em>vender más</em><small>Un correo al mes · gratis</small></span>' +
        '<span class="nl-bar-b">Apuntarme</span></button>' +
      '<button type="button" class="nl-bar-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
    // se coloca justo encima de la barra fija de abajo («Boceto gratis» / WhatsApp), sin taparla
    var tapa = 0;
    document.querySelectorAll('.cta-bar, .tp-dock, .fab, #waFabWeb').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.height && r.bottom > innerHeight - 160 && r.top < innerHeight) tapa = Math.max(tapa, innerHeight - r.top);
    });
    b.style.bottom = (tapa + 10) + 'px';
    document.body.appendChild(b);
    requestAnimationFrame(function () { b.classList.add('on'); });
    function quita() { b.classList.remove('on'); setTimeout(function () { b.remove(); }, 300); }
    b.querySelector('.nl-bar-x').addEventListener('click', function () { guarda(String(Date.now())); quita(); });
    b.querySelector('.nl-bar-go').addEventListener('click', function () { quita(); monta(); });
  }

  function monta() {
    var ov = document.createElement('div');
    ov.className = 'nl-ov';
    ov.innerHTML =
      '<div class="nl" role="dialog" aria-modal="true" aria-labelledby="nl-t" tabindex="-1">' +
        '<div class="nl-top">' +
          '<button type="button" class="nl-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<p class="nl-k">la newsletter de Widy</p>' +
          '<h2 class="nl-t" id="nl-t">Ideas para que tu negocio <em>venda más</em> <span class="nl-m">en internet.</span></h2>' +
        '</div>' +
        '<div class="nl-b">' +
          '<p class="nl-p">Un correo al mes con lo que nos funciona en webs, Google, Instagram e IA. Gratis y sin spam.</p>' +
          '<form class="nl-f" novalidate>' +
            '<label class="nl-hp" aria-hidden="true">Web <input type="text" name="web" tabindex="-1" autocomplete="off"></label>' +
            '<input class="nl-in" type="email" name="email" placeholder="tu@correo.com" autocomplete="email" inputmode="email" required aria-label="Tu correo electrónico">' +
            '<label class="nl-ok"><input type="checkbox" name="acepto" required><span>Acepto la <a href="/privacidad" target="_blank" rel="noopener">política de privacidad</a>.</span></label>' +
            '<p class="nl-err" role="alert" aria-live="polite"></p>' +
            '<button type="submit" class="nl-go">Apuntarme ' + flecha + '</button>' +
          '</form>' +
          '<div class="nl-done" aria-live="polite">' +
            '<span class="nl-done-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>' +
            '<strong>¡Ya estás dentro!</strong>' +
            '<p>Te llegará el próximo correo de Widy. Mientras, ¿te enseñamos gratis cómo quedaría tu web?</p>' +
            '<a href="/#boceto" class="nl-cta">Pedir mi boceto gratis ' + flecha + '</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    var caja = ov.querySelector('.nl'), form = ov.querySelector('form'), err = ov.querySelector('.nl-err');
    var correo = form.elements.email, boton = form.querySelector('.nl-go');

    var antes = document.activeElement;
    var html = document.documentElement, overflowAntes = html.style.overflow;
    html.style.overflow = 'hidden';   // la página de detrás no se mueve hasta que se quite
    function cierra(apuntado) {
      if (!apuntado) guarda(String(Date.now()));
      ov.classList.remove('on');
      document.body.classList.remove('nl-abierta');
      document.removeEventListener('keydown', teclas);
      html.style.overflow = overflowAntes;
      setTimeout(function () { ov.remove(); if (antes && antes.focus) antes.focus({ preventScroll: true }); }, 300);
    }
    function teclas(ev) {
      if (ev.key === 'Escape') { cierra(caja.classList.contains('is-done')); return; }
      if (ev.key === 'Tab') {   // el foco no se sale de la ventana
        var f = Array.prototype.filter.call(caja.querySelectorAll('button, input:not([tabindex="-1"]), a[href]'), function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
      }
    }
    document.addEventListener('keydown', teclas);
    ov.querySelector('.nl-x').addEventListener('click', function () { cierra(caja.classList.contains('is-done')); });
    ov.querySelector('.nl-cta').addEventListener('click', function () { cierra(true); });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      err.textContent = '';
      var email = correo.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Escribe un correo válido.'; correo.focus(); return; }
      if (!form.elements.acepto.checked) { err.textContent = 'Marca la casilla de la política de privacidad.'; return; }
      boton.disabled = true;
      fetch('https://widy-puerta.netlify.app/api/newsletter', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, acepto: true, pagina: location.pathname, web: form.elements.web.value })
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok && d.ok, d: d }; }); })
        .then(function (x) {
          if (!x.ok) throw new Error(x.d.error || 'No hemos podido apuntarte. Inténtalo de nuevo.');
          guarda('dentro');
          caja.classList.add('is-done');
          setTimeout(function () { if (document.body.contains(ov)) cierra(true); }, 9000);
        })
        .catch(function (e) { err.textContent = e.message || 'No hemos podido apuntarte. Inténtalo de nuevo.'; })
        .then(function () { boton.disabled = false; });
    });

    requestAnimationFrame(function () {
      ov.classList.add('on'); document.body.classList.add('nl-abierta');
      // en el móvil no se enfoca el campo: si no, sale el teclado nada más abrir
      (matchMedia('(min-width: 641px)').matches ? correo : caja).focus({ preventScroll: true });
    });
  }

  // Borrador 26-nov: ya no salta a los 2 s. Sale cuando han leído más de media página o a los 45 s.
  var abierto = false;
  // Nunca encima de las opciones de contacto: ahí el cliente está a punto de escribir (2-ene-2027)
  function enContacto() {
    return Array.prototype.some.call(document.querySelectorAll('.wa-card, .tp-opts'), function (el) {
      var c = el.getBoundingClientRect(); return c.height > 0 && c.top < innerHeight && c.bottom > 0;
    });
  }
  function abreUnaVez() {
    if (abierto) return;
    if (enContacto()) { clearTimeout(reloj); reloj = setTimeout(abreUnaVez, 20000); return; }
    abierto = true; quitaDisparadores(); abre();
  }
  function alBajar() {
    var max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY / max > 0.55) abreUnaVez();
  }
  var reloj = setTimeout(abreUnaVez, 45000);
  addEventListener('scroll', alBajar, { passive: true });
  function quitaDisparadores() { clearTimeout(reloj); removeEventListener('scroll', alBajar); }
})();
