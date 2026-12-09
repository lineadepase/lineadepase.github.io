(function () {
  'use strict';
  const duel = document.getElementById('cronologia-duelo');
  if (!duel) return;
  const rounds = [
    [{year:1932,name:'Fundación del Zaragoza Foot-Ball Club'},{year:1941,name:'Campeonato de España de aficionados'}],
    [{year:1951,name:'El club adopta el nombre Real Zaragoza C.D.'},{year:1957,name:'Inauguración de La Romareda'}],
    [{year:1964,name:'Primera Copa y Copa de Ferias'},{year:1975,name:'Mejor puesto liguero: segundo'}],
    [{year:1986,name:'Copa ante el Barcelona'},{year:1994,name:'Copa ante el Celta'}],
    [{year:1995,name:'La Recopa en París'},{year:2004,name:'La Copa del “Galacticazo”'}]
  ];
  const options = document.getElementById('cronologia-opciones'),feedback = document.getElementById('cronologia-feedback'),record = document.getElementById('cronologia-record'),next = document.getElementById('cronologia-siguiente'),source = document.getElementById('cronologia-fuente');
  const key = 'ldp2.museo.cronologia.v1';
  const readBest = () => { try { const n = Number(localStorage.getItem(key)); return Number.isInteger(n) && n >= 0 && n <= rounds.length ? n : 0; } catch (_) { return 0; } };
  let best = readBest(), index = 0, score = 0, done = false;
  function show() {
    done = false; feedback.textContent = ''; if (source) source.hidden = true; next.disabled = true;
    next.textContent = index === rounds.length - 1 ? 'Ver resultado' : 'Siguiente duelo';
    document.getElementById('cronologia-duelo').textContent = 'Duelo ' + (index + 1) + ' de ' + rounds.length + ' · Aciertos: ' + score;
    options.replaceChildren(...rounds[index].map((event, choice) => {const button = document.createElement('button'); button.type = 'button'; button.textContent = event.name; button.addEventListener('click', () => answer(choice)); return button;}));
  }
  function answer(choice) {
    if (done) return; done = true;
    const events = rounds[index], earlier = events[0].year < events[1].year ? 0 : 1, later = 1-earlier;
    if (choice === earlier) score++;
    [...options.children].forEach((button, i) => { button.disabled = true; if (i === earlier) button.dataset.state = 'correct'; else if (i === choice) button.dataset.state = 'incorrect'; });
    feedback.textContent = (choice === earlier ? 'Correcto. ' : 'Ocurrió antes «' + events[earlier].name + '» (' + events[earlier].year + '). ') + '«' + events[earlier].name + '» (' + events[earlier].year + ') precedió a «' + events[later].name + '» (' + events[later].year + ').';
    if (source) source.hidden = false; next.disabled = false;
  }
  function complete() {
    document.getElementById('cronologia-duelo').textContent = 'Recorrido completado · ' + score + ' de ' + rounds.length + ' aciertos.';
    if (score > best) { best = score; try { localStorage.setItem(key, String(best)); } catch (_) {} }
    record.textContent = 'Mejor puntuación en este navegador: ' + best + ' de ' + rounds.length + '. No se envía a ningún sitio.';
    feedback.textContent = 'Has completado el reto. Puedes repetirlo para mejorar tu marca.';
    if (source) source.hidden = false; options.replaceChildren(); next.disabled = true;
  }
  next.addEventListener('click', () => { if (!done) return; if (index < rounds.length - 1) { index++; show(); } else complete(); });
  document.getElementById('cronologia-reiniciar').addEventListener('click', () => { index = 0; score = 0; show(); });
  record.textContent = 'Mejor puntuación en este navegador: ' + best + ' de ' + rounds.length + '. No se envía a ningún sitio.'; show();
})();
