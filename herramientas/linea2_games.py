"""Contenido de Juegos para la vista continua y las páginas por área."""


def historical_trivia():
    return '''
  <section class="game-module game-historical-trivia" id="trivial-historico" aria-labelledby="titulo-trivial-historico">
    <header class="game-module-head">
      <p class="eyebrow">JUEGO 05 · 60 PREGUNTAS / TRES NIVELES</p>
      <h3 id="titulo-trivial-historico">Trivial histórico del Real Zaragoza</h3>
      <p>Elige época y nivel. Cada ronda plantea cinco preguntas, explica la respuesta y enlaza su fuente oficial.</p>
    </header>
    <div class="game-console" id="museo-quiz">
      <label for="museo-quiz-epoca">Elige una época</label>
      <select id="museo-quiz-epoca" aria-describedby="museo-quiz-ayuda">
        <option value="fundacion">Orígenes, Torrero y La Romareda · 1923–1957</option>
        <option value="magnificos">Los Magníficos y los Zaraguayos · 1960–1970</option>
        <option value="copas">Copas y noches europeas · 1980–1990</option>
        <option value="nuevo-milenio">El cambio de siglo · 2000–2004</option>
      </select>
      <label for="museo-quiz-nivel">Elige la dificultad</label>
      <select id="museo-quiz-nivel" aria-describedby="museo-quiz-ayuda">
        <option value="inicio">Inicio · repaso de los hitos</option>
        <option value="medio">Medio · detalles de cada época</option>
        <option value="experto">Experto · fechas y contexto</option>
      </select>
      <p id="museo-quiz-ayuda">Cuatro épocas × tres niveles × cinco preguntas. Cambiar época o nivel inicia otra ronda; cada respuesta conserva su fuente oficial.</p>
      <p id="museo-quiz-progreso" class="game-progress" role="status" tabindex="-1"></p>
      <h4 id="museo-quiz-pregunta" tabindex="-1"></h4>
      <div id="museo-quiz-opciones" class="answers" role="group" aria-label="Respuestas del trivial histórico"></div>
      <p id="museo-quiz-feedback" class="game-feedback" aria-live="polite"></p>
      <ol id="museo-quiz-historial" class="game-score-list" aria-label="Preguntas respondidas"></ol>
      <div class="game-actions"><button id="museo-quiz-siguiente" class="cta" type="button" disabled>Siguiente pregunta histórica</button><button id="museo-quiz-reiniciar" class="quiet-button" type="button">Volver a empezar</button></div>
      <div id="museo-quiz-resumen" class="game-result" hidden></div>
      <noscript><p>Activa JavaScript para responder. El club se fundó en 1932.</p></noscript>
    </div>
  </section>'''


def game_content():
    return '''
<div class="game-deck" aria-label="Juegos de fútbol y análisis">
  <section class="game-module game-trivia" aria-labelledby="titulo-trivial">
    <header class="game-module-head">
      <p class="eyebrow">JUEGO 01 · TRES RONDAS</p>
      <h3 id="titulo-trivial">Trivial de fútbol y datos</h3>
      <p>Elige un tema, responde cinco preguntas y revisa la explicación de cada jugada. La puntuación solo vive en esta partida; no se guarda ni se envía.</p>
    </header>
    <div class="game-console">
      <label for="reto-tema">Elige tu ronda</label>
      <select id="reto-tema">
        <option value="intuicion">Intuición y goles esperados</option>
        <option value="lectura">Leer el partido</option>
        <option value="metodo">Investigar con criterio</option>
      </select>
      <p id="reto-progreso" class="game-progress" role="status" tabindex="-1"></p>
      <h4 id="reto-pregunta" tabindex="-1">Con dos disparos independientes al 50 %, ¿cuál es la probabilidad de marcar al menos una vez?</h4>
      <div class="answers" role="group" aria-label="Respuestas posibles">
        <button data-answer="0" type="button">50 %</button>
        <button data-answer="1" type="button">75 %</button>
        <button data-answer="2" type="button">100 %</button>
      </div>
      <p id="respuesta" class="game-feedback" aria-live="polite"></p>
      <ol id="reto-historial" class="game-score-list" aria-label="Resultados de tus respuestas"></ol>
      <div class="game-actions">
        <button id="reto-siguiente" class="cta" type="button" disabled>Siguiente pregunta</button>
        <button id="reto-reiniciar" class="quiet-button" type="button">Reiniciar ronda</button>
      </div>
      <div id="reto-resumen" class="game-result" hidden></div>
      <noscript><p>Activa JavaScript para jugar. Solución de la primera pregunta: 75 %; fallar ambos disparos tiene una probabilidad del 25 %.</p></noscript>
    </div>
  </section>

  <section class="game-module game-detective" aria-labelledby="titulo-detective">
    <header class="game-module-head">
      <p class="eyebrow">JUEGO 02 · CINCO CASOS</p>
      <h3 id="titulo-detective">Detective de datos</h3>
      <p>Te damos una situación de partido. Escoge qué comprobarías antes de sacar una conclusión.</p>
    </header>
    <div class="game-console">
      <p id="detective-progreso" class="game-progress" role="status" tabindex="-1">Caso 1 de 5 · Aciertos: 0</p>
      <h4 id="detective-pregunta" tabindex="-1">Un equipo tiene más posesión, pero menos xG. ¿Qué mirarías después?</h4>
      <div id="detective-opciones" class="answers" role="group" aria-label="Qué comprobarías"></div>
      <p id="detective-respuesta" class="game-feedback" aria-live="polite"></p>
      <ol id="detective-historial" class="game-score-list" aria-label="Resultados de los casos"></ol>
      <div class="game-actions">
        <button id="detective-siguiente" class="cta" type="button" disabled>Siguiente caso</button>
        <button id="detective-reiniciar" class="quiet-button" type="button">Reiniciar casos</button>
      </div>
      <div id="detective-resumen" class="game-result" hidden></div>
      <noscript><p>Activa JavaScript para resolver los casos. En el primero, compara las ocasiones y su calidad: la posesión por sí sola no mide el peligro.</p></noscript>
    </div>
  </section>
  <section class="game-module game-probability" aria-labelledby="titulo-probabilidad">
    <header class="game-module-head">
      <p class="eyebrow">JUEGO 03 · CINCO OCASIONES</p>
      <h3 id="titulo-probabilidad">¿Gol o no gol?</h3>
      <p>Lee la probabilidad, elige un desenlace y comprueba cuánto puede variar una tanda corta.</p>
      <p class="game-disclaimer">Probabilidades y resultados simulados con fines didácticos. No son datos de un partido ni valores de un proveedor.</p>
    </header>
    <div class="game-console">
      <p id="probability-progress" class="game-progress" role="status" tabindex="-1">Ocasión 1 de 5</p>
      <h4 id="probability-question" tabindex="-1">Remate lejano · ¿Habrá gol?</h4>
      <p class="probability-readout">Probabilidad ilustrativa: <strong id="probability-value">12 %</strong></p>
      <div id="probability-answers" class="answers" role="group" aria-label="Elige el desenlace">
        <button id="probability-yes" type="button">Habrá gol</button>
        <button id="probability-no" type="button">No habrá gol</button>
      </div>
      <p id="probability-feedback" class="game-feedback" aria-live="polite"></p>
      <ol id="probability-history" class="game-score-list" aria-label="Resultados de tus predicciones"></ol>
      <div class="game-actions">
        <button id="probability-next" class="cta" type="button" disabled>Siguiente ocasión</button>
        <button id="probability-reset" class="quiet-button" type="button">Reiniciar tanda</button>
      </div>
      <div id="probability-summary" class="game-result" hidden></div>
      <noscript><p>Activa JavaScript para jugar. La probabilidad indica una frecuencia esperada en muchos remates comparables; no garantiza el desenlace de uno concreto.</p></noscript>
    </div>
  </section>
  <section class="game-module game-weekly" aria-labelledby="titulo-reto-semanal">
    <header class="game-module-head">
      <p class="eyebrow">JUEGO 04 · RETO SEMANAL</p>
      <h3 id="titulo-reto-semanal">Una pregunta, una semana</h3>
      <p>Un reto breve de lectura del juego y cultura de datos. Cambia cada semana; la respuesta se queda en esta página.</p>
    </header>
    <div class="game-console" id="reto-semanal" data-weekly-challenge>
      <p id="reto-semanal-fecha" class="game-progress" role="status" tabindex="-1"></p>
      <h4 id="reto-semanal-pregunta" tabindex="-1"></h4>
      <div id="reto-semanal-opciones" class="answers" role="group" aria-label="Opciones del reto semanal"></div>
      <p id="reto-semanal-feedback" class="game-feedback" aria-live="polite"></p>
      <div id="reto-semanal-resumen" class="game-result" hidden></div>
      <noscript><p>Activa JavaScript para ver el reto de esta semana.</p></noscript>
    </div>
  </section>''' + historical_trivia() + '''
</div>
<section class="game-module game-timeline" id="cronologia-a-ciegas" aria-labelledby="titulo-cronologia-a-ciegas">
  <header class="game-module-head"><p class="eyebrow">JUEGO 06 · ARCHIVO EN ORDEN</p><h3 id="titulo-cronologia-a-ciegas">¿Qué ocurrió antes?</h3><p>Elige cuál de dos hitos del Real Zaragoza sucedió primero. Son cinco duelos tomados de la cronología del Museo; la mejor puntuación se guarda solo en este navegador.</p></header>
  <div class="game-console"><p id="cronologia-record" class="game-progress" role="status" aria-live="polite"></p><p id="cronologia-duelo" class="game-progress"></p><div id="cronologia-opciones" class="answers" role="group" aria-label="Elige el acontecimiento anterior"></div><p id="cronologia-feedback" class="game-feedback" aria-live="polite"></p><button id="cronologia-siguiente" class="cta" type="button" disabled>Siguiente duelo</button><button id="cronologia-reiniciar" class="quiet-button" type="button">Volver a empezar</button></div>
</section>
<section class="game-library" aria-labelledby="titulo-mas-juegos">
  <div class="section-head"><p class="eyebrow">MÁS ACTIVIDADES · EXPLORA EL PARTIDO</p><h3 id="titulo-mas-juegos">Más formas de jugar con el fútbol</h3><p>Retos y exploradores conectados con partidos y datos existentes. Cada actividad explica qué usa y qué no permite concluir.</p></div>
</section>'''
