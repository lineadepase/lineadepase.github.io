/* Temporada narrativa del Atlético Ribera (ficticio) y giros de cada día de la semana.
   Cada semana (de lunes a domingo) tiene un hilo: un titular por día y un desenlace el domingo
   que depende de cuántos casos de esa semana ha resuelto, también desde el archivo.
   Los arcos se repiten en ciclo; se pueden añadir más sin tocar el código del juego. */
window.FOOTBOKU_TEMPORADA = {
  objetivo: 3, // se limita al número de casos existentes; cada caso cuenta una vez
  giros: {
    1: { nombre: 'Vuelve la pizarra', icono: '⚽', texto: 'Todos los recursos disponibles; resuelve a tu ritmo.' },
    2: { nombre: 'El segundo entrenador ayuda', icono: '💡', texto: 'Pide ayuda si te atascas: también es aprender a investigar.' },
    3: { nombre: 'Charla de vestuario', icono: '✉️', texto: 'Todas las declaraciones están abiertas.' },
    4: { nombre: 'Día de entrenamiento', icono: '✏️', texto: 'Descarta, mueve y deshaz sin perder tu intento registrado.' },
    5: { nombre: 'Viernes de investigación', icono: '🔎', texto: 'Sin apuestas ni sanciones para mañana.' },
    6: { nombre: 'Sábado de derbi', icono: '🔥', texto: 'El rival cambia; las herramientas siguen disponibles.' },
    0: { nombre: 'Cierre del episodio', icono: '📋', texto: 'También puedes recuperar casos del archivo. El tiempo es opcional.' }
  },
  arcos: [
    {
      titulo: 'El míster, en el alambre',
      dias: [
        'La directiva da una semana al míster: o se aclaran los errores o se acaba él.',
        'El míster pide calma. El vestuario pide que nadie mire la pizarra.',
        'Se filtra que el presidente ya tiene el teléfono de otro entrenador.',
        'Entrenamiento a puerta cerrada. Se oyen gritos y, al fondo, una pizarra cayéndose.',
        'El capitán defiende al míster en la radio. Nadie le ha preguntado.',
        'Si hoy hay otro gol absurdo, el míster duerme en el autobús.',
        'Reunión de la directiva a las 20:00. El míster ha planchado la camisa.'
      ],
      exito: 'El míster sigue. Dice que fue gracias a «una persona que lee muy bien las declaraciones».',
      fracaso: 'El míster sobrevive por los pelos: la directiva no encontró sustituto. La próxima semana no habrá tanta suerte.'
    },
    {
      titulo: 'La fuga del canterano',
      dias: [
        'Un club rico pregunta por Ibarra. Ibarra pregunta dónde está la cafetería.',
        'El agente de Ibarra aparece en el entrenamiento con gafas de sol. En diciembre.',
        'Los veteranos aseguran que el canterano «aún tiene que aprender a defender». Ellos también.',
        'Ibarra publica una foto con la camiseta del Ribera. El agente borra la foto.',
        'La afición prepara una pancarta: «Ibarra, quédate (y vuelve a tu sitio)».',
        'El club rico manda un ojeador a la grada.',
        'Hoy se decide: ¿firma Ibarra la renovación?'
      ],
      exito: 'Ibarra renueva. Dice que quiere seguir aprendiendo de «quien resuelve los casos».',
      fracaso: 'Ibarra duda y pide una semana más. El agente vuelve a ponerse las gafas de sol.'
    },
    {
      titulo: 'El césped nuevo',
      dias: [
        'El club estrena césped. El jardinero pide que nadie se tire al suelo.',
        'Primer resbalón. El jardinero toma nota en una libreta.',
        'Los jugadores culpan al césped de todo, incluido el café frío.',
        'El jardinero amenaza con hablar con la prensa.',
        'Rueda de prensa del jardinero: «El césped está perfecto. Los de encima, no tanto».',
        'Césped nuevo y rival de siempre. El jardinero, en la grada con prismáticos.',
        'Hoy se vota si el césped se queda o vuelve el antiguo.'
      ],
      exito: 'El césped se queda. El jardinero te dedica una maceta.',
      fracaso: 'El césped se queda, pero con un cartel: «Prohibido culparme».'
    },
    {
      titulo: 'Objetivo: pizarra aclarada',
      dias: [
        'El presidente promete una cena si se aclaran las jugadas del archivo de la semana.',
        'El portero Ochoa ya ha elegido restaurante.',
        'La defensa pide un mapa del campo. Se lo dan. Lo ponen al revés.',
        'Ochoa reserva mesa para doce. Por si acaso.',
        'El presidente pregunta si la cena incluye postre. Nadie contesta.',
        'Ochoa entrena con el menú en el bolsillo.',
        'Hoy se decide si hay cena o bocadillo en el autobús.'
      ],
      exito: 'Hay cena. Ochoa pide dos postres y brinda por ti.',
      fracaso: 'Bocadillo en el autobús. Ochoa lo llama «cena de equipo» igualmente.'
    }
  ]
};

// Ocho episodios nuevos, además de los cuatro originales.
window.FOOTBOKU_TEMPORADA.arcos.push(...[
  {
    "titulo": "El autobús prestado",
    "dias": [
      "El autocar habitual no arranca. El presidente ofrece el de su cuñado.",
      "El cuñado pregunta si los balones cuentan como equipaje.",
      "El conductor ha recibido tres direcciones del campo. Ninguna coincide.",
      "Toral nombra una comisión para elegir asiento.",
      "Han encontrado el estadio. Ahora falta encontrar al delegado.",
      "El delegado aparece con una bolsa de hielo y ningún argumento.",
      "La vuelta empieza cuando alguien encuentre la llave del maletero."
    ],
    "exito": "El conductor acepta llevarnos otra semana. Pide sentarse lejos del míster.",
    "fracaso": "La excursión termina sin extravíos. La carpeta de jugadas sigue abierta."
  },
  {
    "titulo": "La visita del patrocinador",
    "dias": [
      "Una fábrica de persianas quiere patrocinar al Ribera.",
      "El anuncio dice «cerramos todos los huecos». El vestuario guarda silencio.",
      "El comercial pide grabar un entrenamiento sin goles en contra.",
      "La cámara aguanta cuatro minutos. El comercial, tres.",
      "Cuesta propone llamar a los goles «aperturas comerciales».",
      "Las nuevas camisetas traen una persiana dibujada en el pecho.",
      "La empresa pide un informe. El delegado busca una grapadora."
    ],
    "exito": "El patrocinador firma. El lema final dice «siempre hay margen de mejora».",
    "fracaso": "El comercial pide más vídeos. El club los tiene clasificados como comedia."
  },
  {
    "titulo": "El trofeo sin peana",
    "dias": [
      "Aparece una copa en el almacén. Nadie recuerda haberla ganado.",
      "Ochoa cree reconocerla de un torneo de pádel.",
      "El presidente exige inaugurar la vitrina esta semana.",
      "La inscripción está tapada con una pegatina del bar.",
      "El delegado limpia la copa. Debajo pone «tercer premio».",
      "Toral insiste en que también subir al tercer escalón tiene mérito.",
      "Falta decidir qué contará la placa de la vitrina."
    ],
    "exito": "La copa entra en la vitrina con una placa honesta. Es la primera.",
    "fracaso": "La vitrina queda preparada. La copa espera un poco más en el almacén."
  },
  {
    "titulo": "La radio de la comarca",
    "dias": [
      "La radio quiere una entrevista sin hablar de goles encajados.",
      "El míster prepara respuestas sobre el aparcamiento.",
      "El periodista pregunta por la defensa. El míster describe la valla.",
      "Requena ofrece un solo de guitarra para llenar el silencio.",
      "La emisora anuncia un especial del Ribera. Dura dos horas.",
      "El delegado manda una fe de erratas antes de la entrevista.",
      "Hay que elegir el titular del programa del domingo."
    ],
    "exito": "La radio te dedica el minuto de análisis. El vestuario pide el derecho a réplica.",
    "fracaso": "La radio prepara una segunda parte. El archivo todavía da para otra temporada."
  },
  {
    "titulo": "El mapa del vestuario",
    "dias": [
      "El míster dibuja un plano para que nadie se pierda en el campo.",
      "Quintana pregunta dónde está la salida de emergencia.",
      "Han colgado el mapa junto a la máquina del café.",
      "Un jugador ha marcado la cafetería con una estrella.",
      "El delegado plastifica el plano. También plastifica la servilleta.",
      "El míster descubre que lleva la semana explicando el aparcamiento.",
      "Se entrega la nueva versión con una flecha que dice «portería»."
    ],
    "exito": "El mapa corregido queda en el vestuario. Tu nombre figura como revisor.",
    "fracaso": "El plano queda pendiente de una última revisión. El café ya tiene su coordenada."
  },
  {
    "titulo": "El aniversario del club",
    "dias": [
      "Se prepara una foto de aniversario. Todos piden salir en el centro.",
      "Ochoa necesita un cajón para verse detrás de la pancarta.",
      "La pancarta tiene una falta y dos patrocinadores de más.",
      "El fotógrafo pide que formen una fila. La defensa pide aclaraciones.",
      "Se han hecho once fotos. En cada una falta una persona distinta.",
      "El presidente propone resolverlo con tijeras y pegamento.",
      "Esta tarde se elige la imagen que irá en la pared."
    ],
    "exito": "La foto sale completa. El delegado guarda las once anteriores como material de estudio.",
    "fracaso": "La foto oficial sigue pendiente. Nadie ha perdido su sitio en el álbum."
  },
  {
    "titulo": "Las botas del almacén",
    "dias": [
      "Han llegado botas nuevas y ninguna caja tiene nombre.",
      "Brito asegura que el número correcto es una cuestión de actitud.",
      "El utillero decide etiquetar las cajas con coordenadas.",
      "Lozano se prueba dos botas izquierdas y pide una segunda opinión.",
      "El vestuario redacta una lista. La lista se queda dentro de una bota.",
      "El utillero organiza una inspección antes del entrenamiento.",
      "Por fin se emparejan las botas. Falta emparejarlas con sus dueños."
    ],
    "exito": "El utillero recupera el orden. Reserva para ti el rotulador que sí escribe.",
    "fracaso": "El almacén cierra a su hora. Las etiquetas esperan otra sesión de investigación."
  },
  {
    "titulo": "La cena del delegado",
    "dias": [
      "El delegado organiza una cena para celebrar que quedan carpetas vacías.",
      "El míster pregunta si se puede reservar mesa por zonas.",
      "Cuesta quiere que la cuenta se reparta según posesión.",
      "Toral propone responsabilidad colectiva. Requena pide postre individual.",
      "El restaurante manda la carta. El delegado la confunde con una alineación.",
      "El camarero recomienda no discutir el fuera de juego junto al salero.",
      "La mesa está lista y las excusas también."
    ],
    "exito": "La cena termina con un brindis por tu pizarra. La cuenta la sigue investigando Cuesta.",
    "fracaso": "La cena se celebra igualmente. Los casos pendientes no se van a comer el postre."
  }
]);
