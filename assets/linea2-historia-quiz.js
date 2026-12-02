(function () {
  'use strict';
  const panel = document.getElementById('museo-quiz');
  if (!panel) return;
  const questions = [
    { q: '¿En qué año nació el Zaragoza Foot-Ball Club, origen del Real Zaragoza actual?', a: ['1923', '1932', '1945'], c: 1, why: 'El 18 de marzo de 1932 se acordó la unión de Zaragoza C. D. e Iberia S. C.', src: 'https://www.realzaragoza.com/noticias/90-aniversario-del-real-zaragoza', label: 'Historia oficial de la fundación' },
    { q: '¿A qué equipo se enfrentó el Zaragoza en la inauguración de La Romareda?', a: ['Osasuna', 'Athletic Club', 'Valencia'], c: 0, why: 'La Romareda se inauguró el 8 de septiembre de 1957 con un amistoso ante Osasuna.', src: 'https://www.realzaragoza.com/la-romareda', label: 'Historia oficial de La Romareda' },
    { q: '¿Qué título europeo ganó el Zaragoza por primera vez en 1964?', a: ['Copa de Ferias', 'Recopa de Europa', 'Copa de la UEFA'], c: 0, why: 'El equipo venció al Valencia en la final de la Copa de Ferias de 1964.', src: 'https://www.realzaragoza.com/noticias/58-anos-del-primer-titulo-del-real-zaragoza-la-copa-de-ferias', label: 'Crónica oficial de la Copa de Ferias' },
    { q: '¿Contra qué equipo ganó el Zaragoza la Recopa de Europa de 1995?', a: ['Arsenal', 'Chelsea', 'Paris Saint-Germain'], c: 0, why: 'El Zaragoza ganó 2–1 al Arsenal en la final disputada en París.', src: 'https://www.realzaragoza.com/noticias/92-anos-de-nobleza-y-valor', label: 'Recuerdo oficial de la final' },
    { q: '¿Quién marcó el gol decisivo de la Copa del Rey de 2004?', a: ['David Villa', 'Galletti', 'Cani'], c: 1, why: 'Luciano Galletti marcó el 3–2 ante el Real Madrid en el minuto 111.', src: 'https://www.realzaragoza.com/noticias/16-anos-del-galacticazo-la-penultima-gran-gesta-del-real-zaragoza', label: 'Crónica oficial de la final de 2004' }
  ];
  const progress = document.getElementById('museo-quiz-progreso');
  const title = document.getElementById('museo-quiz-pregunta');
  const options = document.getElementById('museo-quiz-opciones');
  const feedback = document.getElementById('museo-quiz-feedback');
  const next = document.getElementById('museo-quiz-siguiente');
  const result = document.getElementById('museo-quiz-resumen');
  const history = [];
  let index = 0;
  let score = 0;
  let answered = false;
  function render() {
    const item = questions[index];
    title.textContent = item.q;
    progress.textContent = 'Pregunta ' + (index + 1) + ' de ' + questions.length + ' · Aciertos: ' + score;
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
    progress.textContent = 'Pregunta ' + (index + 1) + ' de ' + questions.length + ' · Aciertos: ' + score;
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
  render();
})();
