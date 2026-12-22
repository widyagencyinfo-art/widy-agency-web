/* Widy — botones «Copiar» de los mensajes listos. */
(function () {
  'use strict';
  document.querySelectorAll('.msj-copiar').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.parentNode.querySelector('.msj-txt'), txt = p.textContent.trim();
      function ok() { b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = 'Copiar'; }, 1800); }
      function aMano() { var r = document.createRange(); r.selectNodeContents(p); var s = getSelection(); s.removeAllRanges(); s.addRange(r); if (document.execCommand('copy')) { ok(); } }
      if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(ok, aMano); } else { aMano(); }
    });
  });
})();
