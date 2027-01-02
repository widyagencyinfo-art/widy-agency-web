/* Contador de clics de widy.agency (18-dic-2026).
   Cuenta cuántas veces se pulsa WhatsApp o llamar, por página y por origen de la visita
   (Google, otro buscador, directo u otra web). No guarda nada personal: ni IP ni datos. */
(function () {
  var API = 'https://widy-puerta.netlify.app/api/clic';   // puerta de Netlify: Cloudflare no carga en España con fútbol
  function origen() {
    var r = document.referrer || '';
    if (!r) return 'directo';
    try {
      var h = new URL(r).hostname;
      if (h === location.hostname) {
        var o = sessionStorage.getItem('widy_origen');
        return o || 'interno';
      }
      if (/(^|\.)google\./.test(h)) return 'google';
      if (/bing\.|duckduckgo\.|yahoo\.|ecosia\.|qwant\.|brave\./.test(h)) return 'buscador';
      return 'web';
    } catch (e) { return 'directo'; }
  }
  // Recordar el origen de la primera página de la visita (si navega dentro de la web)
  try { if (!sessionStorage.getItem('widy_origen')) { var o0 = origen(); if (o0 !== 'interno') sessionStorage.setItem('widy_origen', o0); } } catch (e) {}
  function enviar(t) {
    var datos = JSON.stringify({ t: t, p: location.pathname.replace(/\.html$/, '') || '/', o: origen() });
    try {
      var b = new Blob([datos], { type: 'text/plain' });
      if (navigator.sendBeacon && navigator.sendBeacon(API, b)) return;
    } catch (e) {}
    try { fetch(API, { method: 'POST', body: datos, keepalive: true, mode: 'no-cors' }); } catch (e) {}
  }
  window.widyClic = enviar;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me\/|api\.whatsapp\.com|web\.whatsapp\.com/.test(h)) enviar('whatsapp');
    else if (/^tel:/i.test(h)) enviar('llamar');
    else if (/^\/agenda\?s=web/.test(h)) enviar('agenda');
  }, true);
})();
