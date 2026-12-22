/* ===================================================
   Widy — Cartel de reseñas de Google con QR
   Todo en el navegador. QR: qrcode-generator (MIT) desde cdnjs.
   =================================================== */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var link = $('ct-link'), nombre = $('ct-nombre'), frase = $('ct-frase');
  if (!link) { return; }
  var poster = $('ctPoster'), canvas = $('ct-qr'), help = $('ct-help'), AYUDA = help.innerHTML;
  var btnPrint = $('ct-print'), btnPng = $('ct-png'), btnSvg = $('ct-svg');
  var VALIDOS = /^https:\/\/([a-z0-9-]+\.)*(g\.page|goo\.gl|google\.[a-z.]+)\//i;

  function radio(name) { var el = document.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }

  function dibujar(cv, texto) {
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    if (!texto || typeof window.qrcode !== 'function') { return; }
    var qr = window.qrcode(0, 'M'); qr.addData(texto); qr.make();
    var n = qr.getModuleCount(), cel = Math.floor(cv.width / (n + 8)), off = Math.floor((cv.width - cel * n) / 2);
    ctx.fillStyle = '#0e0e10';
    for (var r = 0; r < n; r++) { for (var c = 0; c < n; c++) { if (qr.isDark(r, c)) { ctx.fillRect(off + c * cel, off + r * cel, cel, cel); } } }
  }

  function actualizar() {
    var url = (link.value || '').trim();
    var ok = VALIDOS.test(url);
    if (url && !ok) {
      help.innerHTML = 'Ese enlace no parece de Google. Tiene que empezar por https:// y ser de g.page, google.com o goo.gl. <a href="/guias/conseguir-resenas-en-google">Cómo sacarlo</a>.';
      help.classList.add('error');
    } else { help.innerHTML = AYUDA; help.classList.remove('error'); }
    $('ctNombre').textContent = (nombre.value || '').trim() || 'Tu negocio';
    $('ctFrase').textContent = (frase.value || '').trim() || '¿Te ha gustado? Cuéntalo en Google';
    poster.setAttribute('data-tema', radio('ct-tema') || 'claro');
    poster.setAttribute('data-tam', radio('ct-tam') || 'A5');
    dibujar(canvas, ok ? url : '');
    btnPrint.disabled = btnPng.disabled = btnSvg.disabled = !ok;
  }

  ['input', 'change'].forEach(function (ev) { $('cartelForm').addEventListener(ev, actualizar); });
  $('cartelForm').addEventListener('submit', function (e) { e.preventDefault(); });

  document.querySelectorAll('.ct-frases .chip').forEach(function (b) {
    b.addEventListener('click', function () { frase.value = b.textContent; actualizar(); });
  });

  function copia() {
    var big = document.createElement('canvas'); big.width = big.height = 1024;
    dibujar(big, link.value.trim());
    var p = poster.cloneNode(true), img = document.createElement('img');
    p.removeAttribute('id'); p.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });
    img.src = big.toDataURL('image/png'); img.alt = ''; p.querySelector('canvas').replaceWith(img);
    return p;
  }
  btnPrint.addEventListener('click', function () {
    var tam = radio('ct-tam') || 'A5', caja = document.createElement('div');
    caja.className = 'ct-hoja ct-hoja-' + tam;
    for (var i = 0; i < (tam === 'T8' ? 8 : 1); i++) { caja.appendChild(copia()); }
    var imgs = Array.prototype.map.call(caja.querySelectorAll('img'), function (im) { return im.decode().catch(function () {}); });
    Promise.all(imgs).then(function () {
      window.widyImprimir(caja, '@page { size: ' + { A6: '105mm 148mm', A5: '148mm 210mm', A4: '210mm 297mm', T8: '210mm 297mm' }[tam] + '; margin: 0; }');
    });
  });
  btnSvg.addEventListener('click', function () {
    var qr = window.qrcode(0, 'M'); qr.addData(link.value.trim()); qr.make();
    var n = qr.getModuleCount(), t = n + 8, d = '';
    for (var r = 0; r < n; r++) { for (var c = 0; c < n; c++) { if (qr.isDark(r, c)) { d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z'; } } }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + t + ' ' + t + '" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + t + 'v' + t + 'H0z"/><path fill="#0e0e10" d="' + d + '"/></svg>';
    var u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), a = document.createElement('a');
    a.download = 'qr-resenas-google.svg'; a.href = u; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
  });
  btnPng.addEventListener('click', function () {
    var big = document.createElement('canvas'); big.width = big.height = 1024;
    dibujar(big, (link.value || '').trim());
    var a = document.createElement('a'); a.download = 'qr-resenas-google.png'; a.href = big.toDataURL('image/png');
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  });

  if (typeof window.qrcode === 'function') { actualizar(); } else { window.addEventListener('load', actualizar); }
})();
