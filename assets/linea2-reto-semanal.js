(function () {
  'use strict';
  const root = document.querySelector('[data-weekly-challenge]');
  if (!root) return;
  const questions = [
    { q: '¿Qué significa que un remate tenga 0,25 xG?', a: ['Que el gol es seguro si se repite cuatro veces', 'Que el modelo estima un 25 % de probabilidad para ese remate', 'Que el equipo marcará un gol cada cuatro partidos'], c: 1, why: 'Es una probabilidad estimada por un modelo; no es una garantía para una acción individual.', href: '../conceptos/', link: 'Repasar qué mide el xG' },
    { q: 'Si faltan los tiros de una jornada, ¿qué valor debe entrar en la media?', a: ['Cero tiros', 'El promedio del rival', 'Dato ausente, indicando cuántos partidos sí tienen información'], c: 2, why: 'La falta de registro no equivale a cero. La cobertura forma parte del resultado.', href: '../zaragoza/', link: 'Explorar la temporada' },
    { q: 'Un equipo tuvo más posesión. ¿Sabemos que creó más peligro?', a: ['Sí, la posesión mide el peligro', 'No: hacen falta datos de ocasiones y su calidad', 'Sí, si terminó ganando'], c: 1, why: 'La posesión describe el control del balón, pero no la calidad ni el volumen de ocasiones.', href: '../datalab/', link: 'Entrar en DataLab' },
    { q: 'Dos equipos suman 1,4 xG. ¿Qué afirmación es segura?', a: ['Cada uno marcó exactamente 1,4 goles', 'Sus ocasiones suman el mismo valor esperado según el modelo', 'El partido acabó empatado'], c: 1, why: 'El total esperado puede diferir del marcador observado, especialmente en un solo encuentro.', href: '../datalab/', link: 'Experimentar con la variación' },
    { q: '¿Por qué conviene reservar partidos para evaluar un modelo?', a: ['Para comprobar cómo funciona con datos no usados al ajustarlo', 'Para garantizar que no tenga errores', 'Para escoger solo sus mejores aciertos'], c: 0, why: 'Una evaluación separada ayuda a detectar sobreajuste; para anticipar el futuro también debe respetarse el orden temporal.', href: '../pro/', link: 'Ver el método de análisis' },
    { q: 'Dos proveedores muestran valores xG distintos. ¿Qué mirar primero?', a: ['Cuál tiene el número más alto', 'Definición, modelo, fuente y cobertura de cada proveedor', 'El color de sus gráficos'], c: 1, why: 'Modelos distintos pueden asignar probabilidades distintas. Hay que revisar cómo se obtuvo cada cifra.', href: '../pro/', link: 'Revisar el método' },
    { q: 'Un jugador marca cuatro goles en cuatro partidos. ¿Qué prueba?', a: ['Que mantendrá esa media toda la temporada', 'Que fue eficaz en esa muestra; hace falta más contexto para una tendencia', 'Que sus ocasiones tenían cuatro xG'], c: 1, why: 'Una muestra pequeña mezcla habilidad y variación. Amplía el periodo y revisa minutos y ocasiones.', href: '../zaragoza/', link: 'Poner una muestra en contexto' },
    { q: 'Un cambio precede a un gol. ¿Podemos atribuirle el gol?', a: ['Sí, ocurrió antes', 'No solo por la secuencia: hay que contrastar otras explicaciones', 'Sí, si el equipo ganó'], c: 1, why: 'La sucesión temporal no demuestra causalidad: también influyen el rival, el marcador y otras acciones.', href: '../pro/', link: 'Investigar con cautela' },
    { q: '¿Qué aporta mostrar el tamaño de muestra junto a una media?', a: ['Permite entender cuántas observaciones la sostienen', 'Hace que la media sea siempre representativa', 'Sustituye a la fuente'], c: 0, why: 'La cobertura ayuda a valorar cuánta evidencia hay detrás del resumen, aunque no resuelve por sí sola el sesgo.', href: '../datalab/', link: 'Explorar muestras e incertidumbre' },
    { q: '¿Qué describe una red de pases de un partido?', a: ['Todos los movimientos de cada jugador', 'Las conexiones observadas según la definición y el filtro usados', 'La calidad total de cada futbolista'], c: 1, why: 'Una red resume pases registrados bajo unas reglas. No incluye por sí sola todos los movimientos ni mide calidad global.', href: '../museo/', link: 'Ver una red y su metodología' },
    { q: 'En una serie de remates con probabilidad constante, ¿qué representa n × p?', a: ['El número exacto de goles que ocurrirá', 'Los goles esperados en el modelo', 'La probabilidad de ganar'], c: 1, why: 'Es el valor esperado de la suma; una serie concreta puede quedar por encima o por debajo.', href: '../datalab/', link: 'Probar una simulación' },
    { q: '¿Qué hace más verificable una publicación de análisis?', a: ['Un titular más rotundo', 'Fuentes, método, cobertura e incertidumbre visibles', 'Ocultar las decisiones de limpieza'], c: 1, why: 'La trazabilidad permite entender de dónde sale el resultado, qué límites tiene y cómo se podría revisar.', href: '../studio/', link: 'Crear una pieza con fuentes' }
  ];
  function isoWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const first = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - first) / 86400000) + 1) / 7);
  }
  const week = isoWeek(new Date());
  const item = questions[(week - 1) % questions.length];
  const label = document.getElementById('reto-semanal-fecha');
  const title = document.getElementById('reto-semanal-pregunta');
  const options = document.getElementById('reto-semanal-opciones');
  const feedback = document.getElementById('reto-semanal-feedback');
  const summary = document.getElementById('reto-semanal-resumen');
  label.textContent = 'Semana ISO ' + String(week).padStart(2, '0') + ' · pregunta de la semana';
  title.textContent = item.q;
  let answered = false;
  options.replaceChildren(...item.a.map((answer, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = answer;
    button.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const correct = i === item.c;
      [...options.children].forEach((choice, index) => {
        choice.disabled = true;
        choice.dataset.state = index === item.c ? 'correct' : index === i ? 'incorrect' : 'neutral';
        if (index === item.c) choice.textContent = '✓ ' + item.a[index];
      });
      feedback.textContent = (correct ? 'Acertaste. ' : 'La respuesta correcta es «' + item.a[item.c] + '». ') + item.why;
      summary.hidden = false;
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.link + ' →';
      summary.append(link);
      if (window.LDP2Share) window.LDP2Share.attach(summary, 'Reto semanal', correct ? 1 : 0, 1);
      label.textContent = correct ? 'Reto completado · 1 de 1' : 'Reto completado · 0 de 1';
    });
    return button;
  }));
})();
