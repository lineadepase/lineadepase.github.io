(function () {
  'use strict';
  const panel = document.getElementById('museo-quiz');
  if (!panel) return;
  const rounds = {
    'fundacion': [
    { q: '¿En qué año se fundó el Real Zaragoza actual?', a: ['1921', '1932', '1945'], c: 1, why: 'El Real Zaragoza actual nació en 1932, tras el acuerdo entre Zaragoza C. D. e Iberia S. C. El Zaragoza Foot-Ball Club de Ricardo Arribas pertenece a una etapa anterior.', src: 'https://www.realzaragoza.com/noticias/90-aniversario-del-real-zaragoza', label: 'Historia oficial de la fundación' },
    { q: '¿A qué equipo se enfrentó el Zaragoza en la inauguración de La Romareda?', a: ['Osasuna', 'Athletic Club', 'Valencia'], c: 0, why: 'La Romareda se inauguró el 8 de septiembre de 1957 con un amistoso ante Osasuna.', src: 'https://www.realzaragoza.com/la-romareda', label: 'Historia oficial de La Romareda' },
    { q: '¿Qué dos clubes se unieron para fundar el Real Zaragoza actual en 1932?', a: ['Zaragoza C. D. e Iberia S. C.', 'Stadium y Atlético Zaragoza', 'Iberia S. C. y Huesca F. C.'], c: 0, why: 'La unión de Zaragoza Club Deportivo e Iberia Sport Club se acordó el 18 de marzo de 1932.', src: 'https://www.realzaragoza.com/noticias/90-aniversario-del-real-zaragoza', label: 'Historia oficial de la fundación' },
    { q: '¿En qué año se inauguró La Romareda?', a: ['1949', '1957', '1964'], c: 1, why: 'El estadio abrió sus puertas el 8 de septiembre de 1957.', src: 'https://www.realzaragoza.com/la-romareda', label: 'Historia oficial de La Romareda' },
    { q: '¿Quién marcó el primer gol en La Romareda?', a: ['Ramón Vila', 'Marcelino', 'Canario'], c: 0, why: 'Ramón Vila anotó el primer tanto del estadio en el amistoso inaugural ante Osasuna.', src: 'https://www.realzaragoza.com/la-romareda', label: 'Historia oficial de La Romareda' }
    ],
    'magnificos': [
      { q: '¿Qué equipo perdió ante el Zaragoza en la final de Copa de 1964?', a: ['Valencia', 'Atlético de Madrid', 'Athletic Club'], c: 1, why: 'El Zaragoza ganó la Copa de España al Atlético de Madrid por 2–1.', src: 'https://www.realzaragoza.com/noticias/92-anos-de-nobleza-y-valor', label: 'Palmarés histórico oficial' },
      { q: '¿Qué equipo fue el rival en la final europea de 1964?', a: ['Valencia', 'Roma', 'Leeds United'], c: 0, why: 'El Zaragoza conquistó la Copa de Ferias al vencer al Valencia.', src: 'https://www.realzaragoza.com/noticias/58-anos-del-primer-titulo-del-real-zaragoza-la-copa-de-ferias', label: 'Crónica oficial de la Copa de Ferias' },
      { q: '¿A quién venció el Zaragoza en la final de Copa de 1966?', a: ['Barcelona', 'Athletic Club', 'Real Madrid'], c: 1, why: 'El equipo ganó 2–0 al Athletic Club.', src: 'https://www.realzaragoza.com/los-magnificos', label: 'Historia oficial de Los Magníficos' },
      { q: '¿Cuál de estos jugadores formó parte de los Cinco Magníficos?', a: ['Lapetra', 'Nayim', 'Galletti'], c: 0, why: 'Canario, Santos, Marcelino, Villa y Lapetra integraron aquella delantera.', src: 'https://www.realzaragoza.com/los-magnificos', label: 'Historia oficial de Los Magníficos' },
      { q: '¿Cuál fue el mejor puesto liguero histórico de los Zaraguayos?', a: ['Primero', 'Segundo', 'Tercero'], c: 1, why: 'El equipo terminó segundo en la temporada 1974–75.', src: 'https://www.realzaragoza.com/los-zaraguayos', label: 'Historia oficial de Los Zaraguayos' }
    ],
    'copas': [
      { q: '¿A quién derrotó el Zaragoza en la final de Copa de 1986?', a: ['Barcelona', 'Atlético de Madrid', 'Real Madrid'], c: 0, why: 'El Real Zaragoza venció 1–0 al Barcelona en el Vicente Calderón.', src: 'https://www.realzaragoza.com/campeones-copa-1986', label: 'Crónica oficial de la Copa de 1986' },
      { q: '¿Quién marcó el gol de la final de Copa de 1986?', a: ['Juan Señor', 'Rubén Sosa', 'Pardeza'], c: 1, why: 'Rubén Sosa marcó de falta el único gol de la final.', src: 'https://www.realzaragoza.com/campeones-copa-1986', label: 'Crónica oficial de la Copa de 1986' },
      { q: '¿Qué equipo fue el rival del Zaragoza en la final de Copa de 1994?', a: ['Celta', 'Deportivo', 'Sevilla'], c: 0, why: 'El club recuerda la cuarta Copa de 1994 como la final ante el Celta.', src: 'https://www.realzaragoza.com/heroes-recopa', label: 'Recorrido oficial desde la Copa de 1994' },
      { q: '¿A qué equipo venció el Zaragoza en la final de la Recopa de 1995?', a: ['Arsenal', 'Chelsea', 'Parma'], c: 0, why: 'El Zaragoza ganó 2–1 al Arsenal en París.', src: 'https://www.realzaragoza.com/heroes-recopa', label: 'Crónica oficial de la Recopa' },
      { q: '¿Quién anotó el gol decisivo de la Recopa?', a: ['Esnáider', 'Nayim', 'Pardeza'], c: 1, why: 'Nayim marcó en la prórroga, en los últimos instantes de la final.', src: 'https://www.realzaragoza.com/heroes-recopa', label: 'Crónica oficial de la Recopa' }
    ],
    'nuevo-milenio': [
      { q: '¿A quién venció el Zaragoza en la final de Copa de 2001?', a: ['Celta', 'Barcelona', 'Espanyol'], c: 0, why: 'El Real Zaragoza remontó y ganó 3–1 al Celta en Sevilla.', src: 'https://www.realzaragoza.com/noticias/una-nueva-cita-con-una-final-copera-el-titulo-de-2001-en-sevilla', label: 'Crónica oficial de la final de 2001' },
      { q: '¿Cuál fue el marcador de la final de Copa de 2001?', a: ['2–1', '3–1', '3–2'], c: 1, why: 'El Celta se adelantó y el Zaragoza cerró el encuentro con un 3–1.', src: 'https://www.realzaragoza.com/noticias/una-nueva-cita-con-una-final-copera-el-titulo-de-2001-en-sevilla', label: 'Crónica oficial de la final de 2001' },
      { q: '¿Qué equipo perdió la final de Copa frente al Zaragoza en 2004?', a: ['Real Madrid', 'Barcelona', 'Valencia'], c: 0, why: 'El Zaragoza venció 3–2 al Real Madrid tras la prórroga.', src: 'https://www.realzaragoza.com/noticias/16-anos-del-galacticazo-la-penultima-gran-gesta-del-real-zaragoza', label: 'Crónica oficial de la final de 2004' },
      { q: '¿Quién marcó el gol decisivo en el minuto 111 de la final de 2004?', a: ['David Villa', 'Galletti', 'Milito'], c: 1, why: 'Luciano Galletti firmó el 3–2 en la prórroga.', src: 'https://www.realzaragoza.com/noticias/16-anos-del-galacticazo-la-penultima-gran-gesta-del-real-zaragoza', label: 'Crónica oficial de la final de 2004' },
      { q: '¿Cuántas Copas del Rey había ganado el Zaragoza tras la final de 2004?', a: ['Cuatro', 'Cinco', 'Seis'], c: 2, why: 'La final de 2004 fue el sexto título copero del club.', src: 'https://www.realzaragoza.com/noticias/escarapela-con-el-numero-de-copas-ganadas-en-la-manga', label: 'Palmarés y seis títulos coperos' }
    ]
  };
  const extraRounds = window.LDP2HistoriaQuiz || {};
  const progress = document.getElementById('museo-quiz-progreso');
  const title = document.getElementById('museo-quiz-pregunta');
  const options = document.getElementById('museo-quiz-opciones');
  const feedback = document.getElementById('museo-quiz-feedback');
  const next = document.getElementById('museo-quiz-siguiente');
  const result = document.getElementById('museo-quiz-resumen');
  const era = document.getElementById('museo-quiz-epoca');
  const level = document.getElementById('museo-quiz-nivel');
  const levelNames = { inicio: 'Inicio', medio: 'Medio', experto: 'Experto' };
  function questionsForSelection() {
    if (level.value === 'inicio') return rounds[era.value] || rounds.fundacion;
    return extraRounds[era.value]?.[level.value] || rounds.fundacion;
  }
  let questions = questionsForSelection();
  const history = [];
  let index = 0;
  let score = 0;
  let answered = false;
  function render() {
    const item = questions[index];
    title.textContent = item.q;
    progress.textContent = 'Pregunta ' + (index + 1) + ' de ' + questions.length + ' · Nivel ' + levelNames[level.value] + ' · Aciertos: ' + score;
    feedback.replaceChildren();
    result.hidden = true;
    next.disabled = true;
    next.textContent = index === questions.length - 1 ? 'Ver resultado' : 'Siguiente pregunta histórica';
    answered = false;
    options.replaceChildren(...item.a.map((answer, choice) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = answer;
      button.addEventListener('click', () => select(choice));
      return button;
    }));
  }
  function select(choice) {
    if (answered) return;
    answered = true;
    const item = questions[index];
    const correct = choice === item.c;
    if (correct) score++;
    history.push(correct);
    [...options.children].forEach((button, i) => {
      button.disabled = true;
      button.dataset.state = i === item.c ? 'correct' : i === choice ? 'incorrect' : 'neutral';
      if (i === item.c) button.textContent = '✓ ' + item.a[i];
    });
    feedback.append(document.createTextNode((correct ? 'Correcto. ' : 'La respuesta correcta es «' + item.a[item.c] + '». ') + item.why + ' '));
    const source = document.createElement('a');
    source.href = item.src;
    source.textContent = 'Fuente: ' + item.label;
    source.rel = 'external';
    feedback.append(source);
    document.getElementById('museo-quiz-historial').replaceChildren(...history.map((hit, i) => {
      const li = document.createElement('li');
      li.textContent = 'Pregunta ' + (i + 1) + ' · ' + (hit ? 'Acierto' : 'Para revisar');
      return li;
    }));
    progress.textContent = 'Pregunta ' + (index + 1) + ' de ' + questions.length + ' · Nivel ' + levelNames[level.value] + ' · Aciertos: ' + score;
    next.disabled = false;
  }
  next.addEventListener('click', () => {
    if (!answered) return;
    if (index < questions.length - 1) { index++; render(); title.focus(); return; }
    progress.textContent = 'Visita completada · ' + score + ' de ' + questions.length + ' aciertos.';
    next.disabled = true;
    result.replaceChildren();
    result.hidden = false;
    const heading = document.createElement('h4');
    heading.textContent = score === questions.length ? 'Archivo impecable' : 'La historia invita a volver';
    const text = document.createElement('p');
    text.textContent = 'Has acertado ' + score + ' de ' + questions.length + '. Recorre la cronología y abre las fuentes para conocer más.';
    result.append(heading, text);
    const link = document.createElement('a');
    link.href = '#historia-cronologia';
    link.textContent = 'Volver a la cronología →';
    result.append(link);
    if (window.LDP2Share) window.LDP2Share.attach(result, 'Trivial histórico del Real Zaragoza', score, questions.length);
    progress.focus();
  });
  document.getElementById('museo-quiz-reiniciar').addEventListener('click', () => {
    index = 0; score = 0; history.length = 0;
    document.getElementById('museo-quiz-historial').replaceChildren();
    render(); title.focus();
  });
  function resetRound() {
    questions = questionsForSelection();
    index = 0; score = 0; history.length = 0;
    document.getElementById('museo-quiz-historial').replaceChildren();
    render(); title.focus();
  }
  era.addEventListener('change', resetRound);
  level.addEventListener('change', resetRound);
  render();
})();
