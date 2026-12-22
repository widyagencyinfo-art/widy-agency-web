/* Widy — imprime solo una pieza de la página, sin hojas en blanco detrás. */
window.widyImprimir = function (nodo, pagina) {
  'use strict';
  var viejo = document.getElementById('widyHoja'); if (viejo) { viejo.remove(); }
  var hoja = document.createElement('div'); hoja.id = 'widyHoja'; hoja.appendChild(nodo);
  var st = document.getElementById('widyPagina') || document.createElement('style');
  st.id = 'widyPagina'; st.textContent = pagina;
  document.head.appendChild(st); document.body.appendChild(hoja);
  document.body.classList.add('imprimiendo-hoja');
  function fin() { document.body.classList.remove('imprimiendo-hoja'); hoja.remove(); st.remove(); window.removeEventListener('afterprint', fin); }
  window.addEventListener('afterprint', fin);
  window.print();
};
