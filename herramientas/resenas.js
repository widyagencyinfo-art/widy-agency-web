/* Generador de respuestas a reseñas de Google (widy.agency, 18-dic-2026).
   Todo se hace en el navegador con plantillas: no hay IA ni se envía nada. */
(function () {
  var f = document.getElementById('rsForm');
  if (!f) return;
  var out = document.getElementById('rsOut');
  var btnOtra = document.getElementById('rs-otra');
  var quejaBox = document.getElementById('rs-queja-box');
  var semilla = 0;

  function val(name) { var el = f.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function txt(id) { return (document.getElementById(id).value || '').trim(); }
  function elegir(arr, k) { return arr[(k + semilla) % arr.length]; }

  // Frases según tono: t = tú (cercano), u = usted (formal)
  var T = {
    t: {
      hola: ['Hola{N}', '¡Hola{N}!', 'Buenas{N}'],
      graciasPos: ['¡Muchísimas gracias por tu reseña!', 'Qué alegría leer esto, gracias por tomarte el tiempo de escribirlo.', 'Gracias de corazón por tus palabras.'],
      graciasNeg: ['Gracias por contarnos tu experiencia, aunque sentimos mucho que no fuera buena.', 'Gracias por escribirnos y por decirlo claro: así podemos mejorar.', 'Sentimos de verdad que tu experiencia no estuviera a la altura, y gracias por contárnoslo.'],
      graciasMix: ['Gracias por tu reseña y por contarnos lo bueno y lo que se puede mejorar.', 'Gracias por tomarte el tiempo de escribirnos con tanto detalle.', 'Nos alegra que te gustara, y gracias también por decirnos lo que no.'],
      volver: ['¡Te esperamos pronto!', 'Aquí nos tienes para la próxima.', 'Ojalá volver a verte pronto por aquí.'],
      contacto: ['¿Nos escribes{C} y lo hablamos con calma? Nos gustaría arreglarlo.', 'Si te parece, escríbenos{C} y lo vemos contigo directamente.', 'Nos encantaría hablarlo contigo: escríbenos{C} cuando puedas.'],
      otra: ['Nos gustaría tener la oportunidad de demostrártelo en tu próxima visita.', 'Esperamos que nos des otra oportunidad.', 'Ojalá podamos compensarte la próxima vez.']
    },
    u: {
      hola: ['Buenos días{N}', 'Hola{N}', 'Buenas tardes{N}'],
      graciasPos: ['Muchas gracias por su reseña.', 'Le agradecemos mucho que se haya tomado el tiempo de escribirla.', 'Gracias por sus amables palabras.'],
      graciasNeg: ['Gracias por compartir su experiencia; lamentamos sinceramente que no haya sido buena.', 'Le agradecemos que nos lo haga saber: nos ayuda a mejorar.', 'Lamentamos de verdad que su experiencia no haya estado a la altura, y le agradecemos que nos lo cuente.'],
      graciasMix: ['Gracias por su reseña y por contarnos tanto lo positivo como lo mejorable.', 'Le agradecemos que se haya tomado el tiempo de escribirnos con detalle.', 'Nos alegra que le gustara, y le agradecemos también sus comentarios.'],
      volver: ['Será un placer atenderle de nuevo.', 'Esperamos volver a verle pronto.', 'Quedamos a su disposición para la próxima ocasión.'],
      contacto: ['Le agradeceríamos que se pusiera en contacto con nosotros{C} para poder solucionarlo.', 'Si lo desea, puede escribirnos{C} y lo revisaremos personalmente.', 'Nos gustaría hablarlo con usted: puede contactarnos{C}.'],
      otra: ['Nos gustaría tener la oportunidad de atenderle como merece.', 'Esperamos poder demostrárselo en una próxima visita.', 'Confiamos en poder compensarle en otra ocasión.']
    }
  };

  // Qué decir según la queja (t / u)
  var Q = {
    espera: { t: ['Tienes razón en que tuviste que esperar más de la cuenta, y eso no debería pasar.', 'Esperar tanto no es lo que queremos para nadie, y lo sentimos.'],
              u: ['Tiene razón en que la espera fue más larga de lo razonable, y no debería ocurrir.', 'Lamentamos el tiempo de espera; no es el servicio que queremos dar.'],
              cambio: ['Ya estamos organizando mejor los turnos en las horas de más gente.', 'Lo hemos hablado con el equipo para que no se repita en las horas punta.'] },
    trato: { t: ['Lo que cuentas del trato no es como queremos atender a nadie.', 'Sentimos que no te sintieras bien atendido/a: para nosotros el trato es lo primero.'],
             u: ['Lo que describe sobre la atención no refleja cómo queremos tratar a nuestros clientes.', 'Lamentamos que no se sintiera bien atendido/a; el trato es lo primero para nosotros.'],
             cambio: ['Ya lo hemos hablado con el equipo.', 'Lo estamos revisando con el equipo para que no se repita.'] },
    precio: { t: ['Entendemos que el precio te pareciera alto.', 'Es normal fijarse en el precio, y te agradecemos que lo comentes.'],
              u: ['Entendemos que el precio le resultara elevado.', 'Comprendemos su comentario sobre el precio.'],
              cambio: ['Intentamos que cada precio esté justificado por lo que incluye, y siempre lo explicamos antes si nos preguntas.', 'Revisamos nuestros precios cada temporada y tendremos en cuenta tu comentario.'] },
    calidad: { t: ['Sentimos que el resultado no fuera el que esperabas.', 'No es la calidad que queremos dar, y lo sentimos.'],
               u: ['Lamentamos que el resultado no fuera el esperado.', 'No es la calidad que queremos ofrecer, y lo lamentamos.'],
               cambio: ['Ya estamos revisando qué pasó para que no vuelva a ocurrir.', 'Lo hemos revisado y estamos tomando medidas.'] },
    error: { t: ['Tienes toda la razón: nos equivocamos con tu pedido o tu cita, y lo sentimos.', 'Fue un error nuestro y te pedimos disculpas.'],
             u: ['Tiene toda la razón: hubo un error por nuestra parte con su pedido o cita, y le pedimos disculpas.', 'Fue un error nuestro y le pedimos disculpas.'],
             cambio: ['Ya hemos revisado cómo pasó para que no se repita.', 'Hemos cambiado cómo lo comprobamos para que no vuelva a ocurrir.'] },
    limpieza: { t: ['Lo que cuentas de la limpieza no es aceptable, y lo sentimos.', 'Tienes razón, y la limpieza es algo que no podemos descuidar.'],
                u: ['Lo que comenta sobre la limpieza no es aceptable, y lo lamentamos.', 'Tiene razón: la limpieza es algo que no podemos descuidar.'],
                cambio: ['Ya hemos reforzado las revisiones de limpieza.', 'Hemos cambiado los turnos de limpieza para que no vuelva a pasar.'] },
    otro: { t: ['Sentimos mucho lo que te pasó.', 'Lamentamos que la experiencia no fuera buena.'],
            u: ['Lamentamos mucho lo ocurrido.', 'Sentimos que su experiencia no fuera buena.'],
            cambio: ['Lo estamos revisando para mejorar.', 'Tomamos nota para que no se repita.'] }
  };

  var POS_EXTRA = {
    t: ['Nos alegra muchísimo que te sintieras a gusto.', 'Comentarios así son los que nos animan a seguir.', 'Se lo pasamos al equipo, que le va a hacer mucha ilusión.'],
    u: ['Nos alegra mucho que haya quedado satisfecho/a.', 'Comentarios como el suyo nos animan a seguir mejorando.', 'Lo compartiremos con todo el equipo.']
  };

  function construir(k) {
    var tipo = val('rs-tipo') || 'positiva';
    var tono = val('rs-tono') || 't';
    var queja = val('rs-queja') || 'otro';
    var negocio = txt('rs-negocio');
    var cliente = txt('rs-cliente');
    var firma = txt('rs-firma');
    var contacto = txt('rs-contacto');
    var L = T[tono];
    var N = cliente ? ' ' + cliente.split(' ')[0] : '';
    var C = contacto ? ' al ' + contacto : '';
    if (contacto && /@/.test(contacto)) C = ' a ' + contacto;
    var partes = [];
    var saludo = elegir(L.hola, k).replace('{N}', N);
    partes.push(/[!?]$/.test(saludo) ? saludo : saludo + ',');
    if (tipo === 'positiva') {
      partes.push(elegir(L.graciasPos, k));
      partes.push(elegir(POS_EXTRA[tono], k + 1));
      partes.push(elegir(L.volver, k));
    } else {
      var q = Q[queja] || Q.otro;
      partes.push(elegir(tipo === 'negativa' ? L.graciasNeg : L.graciasMix, k));
      partes.push(elegir(q[tono], k));
      partes.push(elegir(q.cambio, k + 1));
      if (tipo === 'negativa' || contacto) partes.push(elegir(L.contacto, k).replace('{C}', C));
      partes.push(elegir(tipo === 'negativa' ? L.otra : L.volver, k + 2));
    }
    var fin = firma ? firma + (negocio ? ', ' + negocio : '') : (negocio ? 'El equipo de ' + negocio : '');
    var texto = partes[0] + '\n\n' + partes.slice(1).join(' ');
    if (fin) texto += '\n\n' + fin;
    return texto;
  }

  function pintar() {
    var tipo = val('rs-tipo');
    quejaBox.hidden = (tipo === 'positiva');
    out.innerHTML = '';
    for (var k = 0; k < 3; k++) {
      var texto = construir(k);
      var card = document.createElement('div');
      card.className = 'rs-resp';
      var p = document.createElement('p'); p.className = 'rs-txt'; p.textContent = texto;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-outline rs-copiar'; b.textContent = 'Copiar respuesta ' + (k + 1);
      (function (t, btn) {
        btn.addEventListener('click', function () {
          var ok = function () { btn.textContent = '¡Copiada!'; setTimeout(function () { btn.textContent = 'Copiar otra vez'; }, 1600); };
          if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { seleccionar(p); });
          else seleccionar(p);
        });
      })(texto, b);
      card.appendChild(p); card.appendChild(b); out.appendChild(card);
    }
  }
  function seleccionar(el) { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }

  f.addEventListener('input', pintar);
  f.addEventListener('change', pintar);
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  btnOtra.addEventListener('click', function () { semilla += 1; pintar(); });
  pintar();
})();
