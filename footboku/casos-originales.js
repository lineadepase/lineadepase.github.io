/* Footboku · casos publicados
   Cada caso se activa en su fecha (hora de Europe/Madrid). Antes de subir uno nuevo:
   node herramientas/verificar.js
   Jugadores: se identifican por dorsal (ver plantilla.js). En los textos, {4} = apellido del dorsal 4.
   Restricciones (j = quien declara, ref = jugador de referencia):
   zona / noZona {z}: area, areaRival, circulo, bandaDer, bandaIzq, campoPropio, campoRival
   filas {ref,d}: d<0 por delante, d>0 por detrás · izq / der {ref} · columnas {ref,d}: d<0 a la izquierda
   pegado / noPegado {ref}: casilla contigua, también en diagonal
   tipo: propia, marca, perdida, centro, fuera, salida. La zona clave va en contacto.
   mentiroso: true → el responsable miente y todos los demás dicen la verdad.
   rivales (opcional): [{ nombre, dorsal, casilla }] fichas rojas de referencia. */
window.FOOTBOKU_CASOS = [
  {
    numero: 1, fecha: '2026-12-12', tipo: 'propia', titulo: 'Gol en propia.',
    partido: { rival: 'CD Vallejo', minuto: 89, marcador: '1-1' },
    entradilla: 'Minuto 89. Córner del Vallejo, rechace, y el balón acaba en nuestra portería. La imagen no deja ver quién lo tocó, pero sí dónde: C5 o D5.',
    contacto: ['C5', 'D5'], fijo: { id: 11, casilla: 'A1' },
    pistaInicial: '{2}, {4} y {9} están encadenados por filas. ¿En qué fila puede estar {2} para que todos quepan y {1} siga en nuestro campo?',
    jugadores: [
      { id: 1, texto: '¡Yo estaba en nuestro campo, defendiendo con mi vida!', declaracion: [{ t: 'zona', j: 1, z: 'campoPropio' }] },
      { id: 2, texto: 'Acababa de volver… Estaba dos columnas a la derecha de {6}.', declaracion: [{ t: 'columnas', j: 2, ref: 6, d: 2 }] },
      { id: 4, texto: 'Que conste en acta: estaba dos filas por detrás de {2} y una columna a su izquierda.', declaracion: [{ t: 'filas', j: 4, ref: 2, d: 2 }, { t: 'columnas', j: 4, ref: 2, d: -1 }] },
      { id: 6, texto: 'Estaba en el círculo central. Exactamente dentro del círculo.', declaracion: [{ t: 'zona', j: 6, z: 'circulo' }] },
      { id: 9, texto: 'Bajé a defender, que no se repita: estaba una fila por detrás de {4}.', declaracion: [{ t: 'filas', j: 9, ref: 4, d: 1 }] },
      { id: 11, texto: 'Estaba en A1. Creo. Sí, en A1.' }
    ],
    cierre: 'El delantero bajó a ayudar y el rechace le pegó a él.',
    razonamiento: [
      '{2}, {4} y {9} forman una cadena: {4} dos filas por detrás de {2} y {9} una más. {2} no puede estar en la fila 1, que es de {11}. Si estuviera en la 3, {4} y {9} ocuparían las filas 5 y 6 y {1} no tendría sitio en nuestro campo. Por tanto: {2} en la fila 2, {4} en la 4 y {9} en la 5.',
      '{6}, en el círculo central, queda en la fila 3. {1}, en la 6.',
      'Si {6} estuviera en C3, {2} iría a E2 y {4} a D4. A {9} y {1} solo les quedarían las columnas B y F, y nadie estaría en la zona clave. Así que {6} está en D3, {2} en F2 y {4} en E4.',
      'Quedan las columnas B y C para {9} (fila 5) y {1} (fila 6). Alguien tiene que estar en C5 o D5: {9} en C5 y {1} en B6.'
    ]
  },
  {
    numero: 2, fecha: '2026-12-13', tipo: 'propia', titulo: 'La escalera.',
    partido: { rival: 'Real Almenar', minuto: 67, marcador: '0-1' },
    entradilla: 'Contraataque del Almenar, centro raso y el balón se cuela tras tocar en uno de los nuestros, en C5 o D5. Cuatro bajaban escalonados y cada uno se fijó en el de delante.',
    contacto: ['C5', 'D5'], fijo: { id: 1, casilla: 'B6' },
    pistaInicial: '{10}, {3}, {5} y {8} ocupan cuatro filas seguidas. Con {1} en la fila 6, ¿dónde puede empezar esa escalera?',
    jugadores: [
      { id: 1, texto: 'Bajo palos, en B6. Un muro.' },
      { id: 3, texto: 'Una fila por detrás de {10}.', declaracion: [{ t: 'filas', j: 3, ref: 10, d: 1 }] },
      { id: 5, texto: 'Íbamos escalonados, señores. Yo, una fila por detrás de {3}.', declaracion: [{ t: 'filas', j: 5, ref: 3, d: 1 }] },
      { id: 8, texto: '¡Bajaba contentísimo, una fila por detrás de {5}!', declaracion: [{ t: 'filas', j: 8, ref: 5, d: 1 }] },
      { id: 10, texto: 'Estaba una columna a la izquierda de {5}. Creando, como siempre.', declaracion: [{ t: 'columnas', j: 10, ref: 5, d: -1 }] },
      { id: 7, texto: '¡Una columna a la derecha de {5}, listo para salir a la contra!', declaracion: [{ t: 'columnas', j: 7, ref: 5, d: 1 }] }
    ],
    cierre: '{8} llegaba lanzado y no pudo apartarse.',
    razonamiento: [
      '{10}, {3}, {5} y {8} ocupan cuatro filas seguidas. {1} tiene la 6, así que la escalera empieza en la fila 1 o en la 2.',
      'Si empezara en la 1, {7} ocuparía la fila 5 y tendría que estar en la zona clave, en C o D. Entonces {5} estaría en B o C y {10}, en A o B. Con {1} en B, no hay combinación posible. La escalera empieza en la fila 2: {10} en la 2, {3} en la 3, {5} en la 4, {8} en la 5 y {7} en la 1.',
      '{8} es el único de la fila 5, así que está en C5 o D5. {10}, {5} y {7} ocupan tres columnas seguidas sin usar la B de {1} ni la de {8}. Solo es posible con {8} en C y el trío en D, E y F.',
      '{10} en D2, {5} en E4, {7} en F1, {3} en A3 y {8} en C5.'
    ]
  },
  {
    numero: 3, fecha: '2026-12-14', tipo: 'propia', titulo: 'La salida del portero.',
    partido: { rival: 'UD Cierzo', minuto: 23, marcador: '0-0' },
    entradilla: '{1} salió a por un balón largo y no llegó. El rebote acabó en nuestra portería después de tocar en alguien situado en C5 o D5.',
    contacto: ['C5', 'D5'], fijo: { id: 7, casilla: 'F2' },
    pistaInicial: '{6} y {9} están en las filas 1–3 y {7} ya ocupa la 2. Piensa dónde puede estar {4} si está pegado a {6}.',
    jugadores: [
      { id: 1, texto: '¡Salí como un león! No estaba en nuestra área, eso seguro.', declaracion: [{ t: 'noZona', j: 1, z: 'area' }] },
      { id: 2, texto: 'Volvía a toda pastilla. Estaba más a la izquierda que {6} y no estaba pegado a {4}.', declaracion: [{ t: 'izq', j: 2, ref: 6 }, { t: 'noPegado', j: 2, ref: 4 }] },
      { id: 4, texto: 'Estaba pegado a {6}. Cubriendo, como corresponde a mi puesto.', declaracion: [{ t: 'pegado', j: 4, ref: 6 }] },
      { id: 6, texto: 'No estaba en nuestro campo. Probabilidad: cero.', declaracion: [{ t: 'noZona', j: 6, z: 'campoPropio' }] },
      { id: 7, texto: '¡Arriba, en F2, preparado para la contra!' },
      { id: 9, texto: 'Estaba en el campo rival, que es donde se marcan los goles.', declaracion: [{ t: 'zona', j: 9, z: 'campoRival' }] }
    ],
    cierre: '{2} cerró hacia dentro para cubrir la portería vacía y el rebote le dio en la pierna.',
    razonamiento: [
      '{9} y {6} están en el campo rival (filas 1–3), pero la fila 2 es de {7}. {4} está pegado a {6} y no puede subir a la fila 2 ni a la 1, así que {6} está en la fila 3, {9} en la 1 y {4} en la 4.',
      '{2} y {1} se reparten las filas 5 y 6. {1} no está en nuestra área: tiene que estar en la columna A, porque la F es de {7}.',
      'Alguien debe estar en C5 o D5, y {1}, en la columna A, no puede. {2} está en la fila 5, dentro de la zona; {1}, en A6.',
      '{2} no está pegado a {4}, que está en la fila 4. Si {2} estuviera en D5, {6} tendría que estar en E y {4} no tendría columna válida. Por tanto: {2} en C5, {6} en D3, {4} en E4 y {9} en B1.'
    ]
  },
  {
    numero: 4, fecha: '2026-12-15', tipo: 'perdida', titulo: 'La salida de balón.',
    partido: { rival: 'Sporting Barrancas', minuto: 55, marcador: '2-2' },
    entradilla: 'Sacábamos el balón jugado desde atrás con la defensa adelantada. Alguien lo perdió en C3 o D3 y la contra acabó en gol.',
    contacto: ['C3', 'D3'], fijo: { id: 9, casilla: 'F1' },
    pistaInicial: '{6} está en nuestra área, y {3} y {4} se escalonan por delante de él. ¿Puede {6} estar en la fila 6 sin dejar a {1} fuera de nuestro campo?',
    jugadores: [
      { id: 1, texto: '¡Estaba en nuestro campo, dos columnas a la derecha de {6}, vigilándolo todo!', declaracion: [{ t: 'zona', j: 1, z: 'campoPropio' }, { t: 'columnas', j: 1, ref: 6, d: 2 }] },
      { id: 3, texto: 'Una fila por delante de {6}.', declaracion: [{ t: 'filas', j: 3, ref: 6, d: -1 }] },
      { id: 4, texto: 'Estaba una fila por delante de {3}. Y el pase me llegó mal, que conste.', declaracion: [{ t: 'filas', j: 4, ref: 3, d: -1 }] },
      { id: 6, texto: 'Me incrusté entre los centrales: estaba en nuestra área. Movimiento de manual.', declaracion: [{ t: 'zona', j: 6, z: 'area' }] },
      { id: 7, texto: '¡Más a la derecha que {6}, abierto y pidiéndola!', declaracion: [{ t: 'der', j: 7, ref: 6 }] },
      { id: 9, texto: 'Arriba, en F1, esperando el balón largo. Que nunca llegó.' }
    ],
    cierre: '{4} se animó a conducir y le robaron con toda la defensa por delante del balón.',
    razonamiento: [
      '{6} está en nuestra área, en la fila 5 o en la 6. Si estuviera en la 6, {3} ocuparía la 5 y {4} la 4, y {1} no tendría fila en nuestro campo. Por tanto: {6} en la fila 5, {3} en la 4, {4} en la 3, {1} en la 6 y {7} en la 2.',
      '{4} es el único de la fila 3, así que es quien está en la zona de la pérdida: C3 o D3.',
      'La columna A tiene que estar ocupada por alguien. {6} está en el área (B–E), {1} está a su derecha, {7} también y {4} está en C o D. Solo puede ser {3}: A4.',
      'Si {6} estuviera en C5, {1} iría a E6 y {4} a D3, y a {7} solo le quedaría la columna B, a la izquierda de {6}. Imposible. {6} en B5, {1} en D6, {4} en C3 y {7} en E2.'
    ]
  },
  {
    numero: 5, fecha: '2026-12-16', tipo: 'marca', titulo: 'El segundo palo.',
    partido: { rival: 'CF Peñaplata', minuto: 81, marcador: '1-1' },
    entradilla: 'Falta lateral. Su 9 se queda solo en D6 y remata a placer. Quien tenía que marcarlo estaba justo delante, en C5, D5 o E5.',
    contacto: ['C5', 'D5', 'E5'], fijo: { id: 9, casilla: 'B2' },
    rivales: [{ nombre: 'Rematador rival', dorsal: '9', casilla: 'D6' }],
    pistaInicial: '{11} es fácil de situar. Después, piensa en las parejas {7}–{5} y {2}–{8}: cada una ocupa dos filas separadas por otra.',
    jugadores: [
      { id: 2, texto: 'No estaba en la banda derecha. Raro en mí, lo sé.', declaracion: [{ t: 'noZona', j: 2, z: 'bandaDer' }] },
      { id: 5, texto: 'Salimos al corte: estaba dos filas por delante de {7} y más a la izquierda que {2}.', declaracion: [{ t: 'filas', j: 5, ref: 7, d: -2 }, { t: 'izq', j: 5, ref: 2 }] },
      { id: 8, texto: '¡No estaba en la banda derecha y estaba dos filas por delante de {2}! Qué buen día hace.', declaracion: [{ t: 'noZona', j: 8, z: 'bandaDer' }, { t: 'filas', j: 8, ref: 2, d: -2 }] },
      { id: 7, texto: '¡Bajé volando, pero no estaba pegado a {2}!', declaracion: [{ t: 'noPegado', j: 7, ref: 2 }] },
      { id: 9, texto: 'Estaba arriba, en B2, de vacaciones.' },
      { id: 11, texto: 'Estaba más a la izquierda que {9}. Eso lo tengo claro. Creo.', declaracion: [{ t: 'izq', j: 11, ref: 9 }] }
    ],
    cierre: 'El lateral se fue al balón y dejó libre al rematador a su espalda.',
    razonamiento: [
      '{11} está a la izquierda de {9} (columna B): columna A. {2} y {8} no están en la banda derecha y {5} está a la izquierda de {2}, así que la columna F es de {7}.',
      '{9} tiene la fila 2. Las parejas {7}–{5} y {2}–{8} necesitan dos filas separadas por otra. Las combinaciones posibles son 3–1 con 6–4, o 5–3 con 6–4. En la primera, {11} ocuparía A5 y nadie estaría en la zona clave. Por tanto: filas 5–3 y 6–4, y {11} en A1.',
      'Si {7} estuviera en la fila 5, sería F5, fuera de la zona, y {2} quedaría en la 6: nadie en la zona. {7} en F6, {5} en la fila 4, {2} en la 5 y {8} en la 3.',
      '{2} debe estar en la zona y no puede estar pegado a {7}, así que no está en E5: está en C5 o D5. {5}, a su izquierda y en una de las columnas libres (C, D o E), solo puede estar en C. {2} en D5 y {8} en E3.'
    ]
  },
  {
    numero: 6, fecha: '2026-12-17', tipo: 'centro', titulo: 'Centro desde la derecha.',
    partido: { rival: 'CD Monteagudo', minuto: 74, marcador: '0-0' },
    entradilla: 'Su lateral sube por nuestra banda derecha y centra sin oposición. Quien tenía que salir a presionarlo estaba en F4, F5 o F6.',
    contacto: ['F4', 'F5', 'F6'], fijo: { id: 9, casilla: 'A2' },
    rivales: [{ nombre: 'Lateral rival', dorsal: '3', casilla: 'F6' }],
    pistaInicial: '{10} está pegado a {9} y {6} está justo detrás de él. Empieza por ahí.',
    jugadores: [
      { id: 1, texto: '¡Dos columnas a la derecha de {9}, colocadísimo!', declaracion: [{ t: 'columnas', j: 1, ref: 9, d: 2 }] },
      { id: 15, texto: 'Perdón… Estaba dos filas por delante de {1}.', declaracion: [{ t: 'filas', j: 15, ref: 1, d: -2 }] },
      { id: 6, texto: 'Una fila por detrás de {9}. Exactamente una.', declaracion: [{ t: 'filas', j: 6, ref: 9, d: 1 }] },
      { id: 7, texto: '¡Volvía, volvía, volvía! Una columna a la derecha de {15}.', declaracion: [{ t: 'columnas', j: 7, ref: 15, d: 1 }] },
      { id: 9, texto: 'Arriba, en A2. Alguien tiene que esperar los goles.' },
      { id: 10, texto: 'Estaba pegado a {9}. Esperando que me la dieran, claro.', declaracion: [{ t: 'pegado', j: 10, ref: 9 }] }
    ],
    cierre: 'El extremo volvía tarde y no llegó a cerrar el centro.',
    razonamiento: [
      '{6} está una fila por detrás de {9}: fila 3. {1}, dos columnas a la derecha de {9}: columna C.',
      '{10} está pegado a {9} (A2). Sin usar la columna A ni las filas 2 y 3, solo le queda B1.',
      'Quedan las filas 4, 5 y 6 para {15}, {7} y {1}. {15} está dos filas por delante de {1}: {1} en la fila 6, {15} en la 4 y {7} en la 5. {1} en C6.',
      '{6}, {15} y {7} se reparten las columnas D, E y F. {7} está a la derecha de {15}, así que {15} no puede ocupar la F. Si la F fuera de {6} (F3), nadie estaría en la zona clave. {7} en F5, {15} en E4 y {6} en D3.'
    ]
  },
  {
    numero: 7, fecha: '2026-12-18', tipo: 'fuera', titulo: 'La línea rota.',
    partido: { rival: 'Racing Albarda', minuto: 38, marcador: '1-0' },
    entradilla: 'Tirábamos la línea del fuera de juego y su delantero se quedó solo ante {1}. Alguien se quedó atrás, en la línea B5–E5, y lo habilitó.',
    contacto: ['B5', 'C5', 'D5', 'E5'], fijo: { id: 9, casilla: 'B2' },
    rivales: [{ nombre: 'Delantero rival', dorsal: '11', casilla: 'D4' }],
    pistaInicial: '{10} y {5} se pueden situar a partir de {9}. Luego piensa en qué filas caben {1} y {3}.',
    jugadores: [
      { id: 1, texto: '¿En el círculo central? ¡Ni de broma! Estaba una columna a la derecha de {5}.', declaracion: [{ t: 'noZona', j: 1, z: 'circulo' }, { t: 'columnas', j: 1, ref: 5, d: 1 }] },
      { id: 3, texto: 'Una fila por delante de {5}.', declaracion: [{ t: 'filas', j: 3, ref: 5, d: -1 }] },
      { id: 5, texto: 'Estábamos en nuestra área, una columna a la derecha de {9}. Tirando la línea, como siempre.', declaracion: [{ t: 'zona', j: 5, z: 'area' }, { t: 'columnas', j: 5, ref: 9, d: 1 }] },
      { id: 7, texto: '¡En la banda derecha, pegado a la cal!', declaracion: [{ t: 'zona', j: 7, z: 'bandaDer' }] },
      { id: 9, texto: 'Yo estaba arriba, en B2. El fuera de juego es cosa de los de atrás.' },
      { id: 10, texto: 'Más a la derecha que {3} y una fila por delante de {9}. Arriba, donde vive el talento.', declaracion: [{ t: 'der', j: 10, ref: 3 }, { t: 'filas', j: 10, ref: 9, d: -1 }] }
    ],
    cierre: 'El capitán se quedó un paso por detrás de la línea y habilitó al delantero.',
    razonamiento: [
      '{10} está una fila por delante de {9}: fila 1. {5} está en nuestra área y una columna a la derecha de {9}: columna C, en la fila 5 o en la 6.',
      '{1} está una columna a la derecha de {5}: columna D. Las filas 1 y 2 están ocupadas y D3 y D4 son del círculo central, así que {1} está en D5 o D6.',
      'Si {5} estuviera en C6, {3} ocuparía la fila 5 y {1} se quedaría sin fila. Por tanto: {5} en C5, {3} en la fila 4 y {1} en D6.',
      '{7}, en la banda derecha, ocupa la única fila libre: F3. A {3} le quedan las columnas A y E. Si estuviera en E, {10}, que está a su derecha, necesitaría la F, que es de {7}. {3} en A4 y {10} en E1. {5} es el único en la línea B5–E5.'
    ]
  },
  {
    numero: 8, fecha: '2026-12-19', tipo: 'propia', mentiroso: true, titulo: 'Alguien miente.',
    partido: { rival: 'CD Vallejo', minuto: 90, marcador: '2-2' },
    entradilla: 'Último minuto de la vuelta contra el Vallejo, otro rechace y otro gol en propia en C5 o D5. Esta vez, el responsable no dice la verdad: su declaración es falsa. Todas las demás son ciertas.',
    contacto: ['C5', 'D5'], fijo: { id: 5, casilla: 'E4' },
    pistaInicial: 'Fíjate en {9} y {6}: los dos dicen estar pegados al otro. ¿Puede mentir alguno de ellos?',
    jugadores: [
      { id: 2, texto: '¿En el área rival? Esta vez no, lo prometo.', declaracion: [{ t: 'noZona', j: 2, z: 'areaRival' }] },
      { id: 5, texto: 'Estábamos en E4, como manda la pizarra.' },
      { id: 6, texto: 'Estaba pegado a {9} y dos columnas a la derecha de {10}. Datos verificables.', declaracion: [{ t: 'pegado', j: 6, ref: 9 }, { t: 'columnas', j: 6, ref: 10, d: 2 }] },
      { id: 9, texto: 'Estaba pegado a {6}. Palabra de delantero.', declaracion: [{ t: 'pegado', j: 9, ref: 6 }] },
      { id: 10, texto: 'Dos filas por delante de {6}, esperando para crear.', declaracion: [{ t: 'filas', j: 10, ref: 6, d: -2 }] },
      { id: 11, texto: 'Yo estaba dos columnas a la derecha de {6}, lejos de todo el lío.', declaracion: [{ t: 'columnas', j: 11, ref: 6, d: 2 }] }
    ],
    cierre: '{11} ni siquiera sabía dónde estaba, pero el balón sí lo encontró.',
    razonamiento: [
      '{9} y {6} dicen estar pegados el uno al otro. Si uno mintiera, la frase del otro, que es verdad, haría cierta también la suya. Ninguno de los dos es el mentiroso.',
      '{2} tampoco: el responsable está en la fila 5, y allí su frase («no estaba en el área rival») sería verdad.',
      'Si mintiera {10}, estaría en C5 o D5 y {6}, dos columnas a su derecha, caería en la columna E (la de {5}) o en la F, con {11} fuera del campo. Imposible.',
      'Si mintiera {6}, estaría en D5 (en C5, {11} caería en la E de {5}), {11} en la F, {9} en C6 y {10} en A3. A {2} solo le quedaría B1 o B2, dentro del área rival. Imposible.',
      'El mentiroso es {11}. Con los demás diciendo la verdad: {6} en la fila 3 y {10} en la 1, {9} pegado a {6} en la fila 2, {2} en la 6. La única combinación de columnas es {10} A1, {9} B2, {6} C3, {11} D5 y {2} F6.'
    ]
  },
  {
    numero: 9, fecha: '2026-12-20', tipo: 'salida', titulo: 'A destiempo.',
    partido: { rival: 'UD Cierzo', minuto: 61, marcador: '1-2' },
    entradilla: 'Uno de los nuestros salió a por el balón a destiempo y dejó un hueco a su espalda por el que entró el pase del gol. Salió desde C4 o D4.',
    contacto: ['C4', 'D4'], fijo: { id: 9, casilla: 'B1' },
    pistaInicial: 'Empieza por {6}. ¿Qué pasaría si estuviera en la fila 4?',
    jugadores: [
      { id: 2, texto: 'Estaba dos filas por detrás de {15}. ¡Por una vez, atrás!', declaracion: [{ t: 'filas', j: 2, ref: 15, d: 2 }] },
      { id: 4, texto: 'No estaba en el campo rival. Mi sitio es atrás, como debe ser.', declaracion: [{ t: 'noZona', j: 4, z: 'campoRival' }] },
      { id: 6, texto: 'Estaba en el círculo central. Ni un centímetro fuera.', declaracion: [{ t: 'zona', j: 6, z: 'circulo' }] },
      { id: 9, texto: 'Arriba, en B1. Hoy no me toca a mí.' },
      { id: 11, texto: 'Estaba una columna a la izquierda de {9}. Lo vi en la repetición.', declaracion: [{ t: 'columnas', j: 11, ref: 9, d: -1 }] },
      { id: 15, texto: 'Perdón, perdón… Estaba pegado a {4}.', declaracion: [{ t: 'pegado', j: 15, ref: 4 }] }
    ],
    cierre: 'El canterano salió a presionar sin que nadie le cubriera la espalda.',
    razonamiento: [
      '{11} está una columna a la izquierda de {9}: columna A. {6}, en el círculo central, está en la fila 3 o en la 4.',
      'Si {6} estuviera en la fila 4, {15} y {2} (dos filas por detrás) ocuparían la 3 y la 5, y {4}, pegado a {15} y en nuestro campo, necesitaría la fila 4, que estaría ocupada. Por tanto, {6} está en la fila 3.',
      'Con las filas 2, 4, 5 y 6 libres, {15} y {2} solo pueden ocupar la 4 y la 6 (si {15} estuviera en la 2, {4} no podría estar pegado a él en nuestro campo). {4} queda en la 5 y {11} en la 2.',
      '{15} es el único de la fila 4, así que es quien salió desde C4 o D4. {6} ocupa la otra de las columnas C y D. {4} está pegado a {15}, en una columna entre la C y la F. Solo funciona con {15} en D4 y {4} en E5. {6} en C3 y {2} en F6.'
    ]
  },
{
  "numero": 10,
  "fecha": "2026-12-21",
  "tipo": "propia",
  "titulo": "El rechace del córner",
  "contacto": [
    "C5",
    "D5"
  ],
  "entradilla": "Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 58,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 2,
    "casilla": "B6"
  },
  "jugadores": [
    {
      "id": 4,
      "texto": "estaba en el campo rival; además, estaba lejos de Arnáiz, sin tocar su casilla.",
      "declaracion": [
        {
          "t": "zona",
          "j": 4,
          "z": "campoRival"
        },
        {
          "t": "noPegado",
          "j": 4,
          "ref": 11
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba más a la izquierda que Cuesta.",
      "declaracion": [
        {
          "t": "izq",
          "j": 3,
          "ref": 4
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba en el campo rival; además, estaba una fila por detrás de Ochoa.",
      "declaracion": [
        {
          "t": "zona",
          "j": 9,
          "z": "campoRival"
        },
        {
          "t": "filas",
          "j": 9,
          "ref": 1,
          "d": 1
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba dos columnas a la derecha de Ochoa.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 11,
          "ref": 1,
          "d": 2
        }
      ]
    },
    {
      "id": 2,
      "texto": "Estaba en B6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 1,
      "texto": "estaba dos columnas a la derecha de Brito.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 1,
          "ref": 2,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 24680,
    "intento": 51,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 5 casillas. Declaración de Lozano; Declaración de Arnáiz; Declaración de Ochoa. Posibles: D1, D2, D3, D4, D5.",
    "Ronda 1: Quintana, de 36 a 20 casillas. Declaración de Quintana; Fila y columna reservadas para Brito. Posibles: A1, C1, D1, E1, A2, C2, D2, E2, A3, C3, D3, E3, A4, C4, D4, E4, A5, C5, D5, E5.",
    "Ronda 1: Cuesta, de 36 a 12 casillas. Declaración de Cuesta; Declaración de Quintana; Fila y columna reservadas para Brito. Posibles: C1, D1, E1, F1, C2, D2, E2, F2, C3, D3, E3, F3.",
    "Ronda 1: Lozano, de 36 a 10 casillas. Declaración de Lozano; Fila y columna reservadas para Brito. Posibles: A2, C2, D2, E2, F2, A3, C3, D3, E3, F3.",
    "Ronda 1: Arnáiz, de 36 a 20 casillas. Declaración de Arnáiz; Fila y columna reservadas para Brito. Posibles: C1, D1, E1, F1, C2, D2, E2, F2, C3, D3, E3, F3, C4, D4, E4, F4, C5, D5, E5, F5.",
    "Ronda 2: Ochoa, de 5 a 2 casillas. Declaración de Lozano. Posibles: D1, D2.",
    "Ronda 2: Quintana, de 20 a 15 casillas. Fila y columna reservadas para Ochoa. Posibles: A1, C1, E1, A2, C2, E2, A3, C3, E3, A4, C4, E4, A5, C5, E5.",
    "Ronda 2: Cuesta, de 12 a 9 casillas. Fila y columna reservadas para Ochoa. Posibles: C1, E1, F1, C2, E2, F2, C3, E3, F3.",
    "Ronda 2: Lozano, de 10 a 8 casillas. Declaración de Lozano. Posibles: A2, C2, E2, F2, A3, C3, E3, F3.",
    "Ronda 2: Arnáiz, de 20 a 5 casillas. Declaración de Arnáiz. Posibles: F1, F2, F3, F4, F5.",
    "Ronda 3: Quintana, de 15 a 1 casillas. Filas o columnas reservadas por otros compañeros; Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 3: Cuesta, de 9 a 6 casillas. Declaración de Cuesta. Posibles: C1, E1, C2, E2, C3, E3.",
    "Ronda 3: Lozano, de 8 a 6 casillas. Fila y columna reservadas para Arnáiz. Posibles: A2, C2, E2, A3, C3, E3.",
    "Ronda 3: Arnáiz, de 5 a 2 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F4, F5.",
    "Ronda 4: Cuesta, de 6 a 3 casillas. Declaración de Quintana. Posibles: E1, E2, E3.",
    "Ronda 4: Lozano, de 6 a 2 casillas. Fila y columna reservadas para Quintana; Filas o columnas reservadas por otros compañeros. Posibles: A2, A3.",
    "Ronda 4: Arnáiz, de 2 a 1 casillas. Fila y columna reservadas para Quintana. Posibles: F4.",
    "Ronda 5: Cuesta, de 3 a 2 casillas. Declaración de Cuesta. Posibles: E1, E2.",
    "Ronda 6: Lozano, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A3.",
    "Ronda 7: Ochoa, de 2 a 1 casillas. Declaración de Lozano. Posibles: D2.",
    "Ronda 8: Cuesta, de 2 a 1 casillas. Fila y columna reservadas para Ochoa. Posibles: E1."
  ]
},
{
  "numero": 11,
  "fecha": "2026-12-22",
  "tipo": "marca",
  "titulo": "Solo en el segundo palo",
  "contacto": [
    "D5",
    "E5"
  ],
  "entradilla": "El delantero remata solo. Su marca correspondía al compañero situado en D5 o E5.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 80,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 5,
    "casilla": "B2"
  },
  "jugadores": [
    {
      "id": 5,
      "texto": "Estaba en B2. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 8,
      "texto": "estaba una columna a la derecha de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 8,
          "ref": 5,
          "d": 1
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba dos filas por delante de Quintana.",
      "declaracion": [
        {
          "t": "filas",
          "j": 7,
          "ref": 3,
          "d": -2
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba en nuestra área.",
      "declaracion": [
        {
          "t": "zona",
          "j": 11,
          "z": "area"
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba una fila por delante de Brito.",
      "declaracion": [
        {
          "t": "filas",
          "j": 3,
          "ref": 2,
          "d": -1
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba dos columnas a la izquierda de Vidal.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 2,
          "ref": 7,
          "d": -2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 24680,
    "intento": 245,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 12 casillas. Declaración de Quintana; Declaración de Brito; Fila y columna reservadas para Toral. Posibles: A3, C3, D3, A4, C4, D4, A5, C5, D5, A6, C6, D6.",
    "Ronda 1: Quintana, de 36 a 15 casillas. Declaración de Vidal; Declaración de Quintana; Fila y columna reservadas para Toral. Posibles: A3, C3, D3, E3, F3, A4, C4, D4, E4, F4, A5, C5, D5, E5, F5.",
    "Ronda 1: Vidal, de 36 a 12 casillas. Declaración de Vidal; Declaración de Brito; Fila y columna reservadas para Toral. Posibles: C1, D1, E1, F1, C3, D3, E3, F3, C4, D4, E4, F4.",
    "Ronda 1: Salcedo, de 36 a 5 casillas. Declaración de Salcedo. Posibles: C1, C3, C4, C5, C6.",
    "Ronda 1: Arnáiz, de 36 a 6 casillas. Declaración de Arnáiz; Fila y columna reservadas para Toral. Posibles: C5, D5, E5, C6, D6, E6.",
    "Ronda 2: Brito, de 12 a 6 casillas. Declaración de Quintana; Fila y columna reservadas para Salcedo. Posibles: A4, D4, A5, D5, A6, D6.",
    "Ronda 2: Quintana, de 15 a 8 casillas. Declaración de Vidal; Fila y columna reservadas para Salcedo. Posibles: A3, D3, E3, F3, A5, D5, E5, F5.",
    "Ronda 2: Vidal, de 12 a 4 casillas. Declaración de Vidal; Declaración de Brito; Fila y columna reservadas para Salcedo. Posibles: E1, F1, E3, F3.",
    "Ronda 2: Arnáiz, de 6 a 4 casillas. Fila y columna reservadas para Salcedo. Posibles: D5, E5, D6, E6.",
    "Ronda 3: Brito, de 6 a 2 casillas. Declaración de Quintana; Declaración de Brito. Posibles: D4, D6.",
    "Ronda 3: Vidal, de 4 a 2 casillas. Declaración de Brito. Posibles: F1, F3.",
    "Ronda 4: Quintana, de 8 a 2 casillas. Declaración de Vidal; Declaración de Quintana; Filas o columnas reservadas por otros compañeros. Posibles: A3, A5.",
    "Ronda 4: Arnáiz, de 4 a 2 casillas. Fila y columna reservadas para Brito. Posibles: E5, E6.",
    "Ronda 5: Arnáiz, de 2 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: E5.",
    "Ronda 6: Quintana, de 2 a 1 casillas. Fila y columna reservadas para Arnáiz. Posibles: A3.",
    "Ronda 6: Vidal, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F1.",
    "Ronda 6: Salcedo, de 5 a 2 casillas. Fila y columna reservadas para Arnáiz; Filas o columnas reservadas por otros compañeros. Posibles: C4, C6.",
    "Ronda 7: Brito, de 2 a 1 casillas. Declaración de Quintana. Posibles: D4.",
    "Ronda 8: Salcedo, de 2 a 1 casillas. Fila y columna reservadas para Brito. Posibles: C6."
  ]
},
{
  "numero": 12,
  "fecha": "2026-12-23",
  "tipo": "perdida",
  "titulo": "Una salida demasiado alegre",
  "contacto": [
    "C3",
    "D4"
  ],
  "entradilla": "Nos roban el balón en C3 o D4 y nos sorprenden a la contra. Quien estaba allí lo perdió.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 48,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 8,
    "casilla": "F2"
  },
  "jugadores": [
    {
      "id": 4,
      "texto": "estaba en la banda izquierda.",
      "declaracion": [
        {
          "t": "zona",
          "j": 4,
          "z": "bandaIzq"
        }
      ]
    },
    {
      "id": 6,
      "texto": "estaba una fila por detrás de Cuesta.",
      "declaracion": [
        {
          "t": "filas",
          "j": 6,
          "ref": 4,
          "d": 1
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba más a la derecha que Mayoral; además, estaba una fila por detrás de Ibarra.",
      "declaracion": [
        {
          "t": "der",
          "j": 5,
          "ref": 6
        },
        {
          "t": "filas",
          "j": 5,
          "ref": 15,
          "d": 1
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba una columna a la derecha de Ibarra.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 9,
          "ref": 15,
          "d": 1
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba más a la izquierda que Mayoral.",
      "declaracion": [
        {
          "t": "izq",
          "j": 15,
          "ref": 6
        }
      ]
    },
    {
      "id": 8,
      "texto": "Estaba en F2. Se ve en la imagen.",
      "declaracion": []
    }
  ],
  "generacion": {
    "semilla": 24680,
    "intento": 562,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Cuesta, de 36 a 4 casillas. Declaración de Cuesta; Declaración de Mayoral; Fila y columna reservadas para Salcedo. Posibles: A1, A3, A4, A5.",
    "Ronda 1: Toral, de 36 a 16 casillas. Declaración de Toral; Fila y columna reservadas para Salcedo. Posibles: B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5, B6, C6, D6, E6.",
    "Ronda 1: Mayoral, de 36 a 16 casillas. Declaración de Mayoral; Declaración de Toral; Declaración de Ibarra; Fila y columna reservadas para Salcedo. Posibles: B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5, B6, C6, D6, E6.",
    "Ronda 1: Lozano, de 36 a 20 casillas. Declaración de Lozano; Fila y columna reservadas para Salcedo. Posibles: B1, C1, D1, E1, B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5, B6, C6, D6, E6.",
    "Ronda 1: Ibarra, de 36 a 20 casillas. Declaración de Toral; Declaración de Lozano; Fila y columna reservadas para Salcedo. Posibles: A1, B1, C1, D1, E1, A3, B3, C3, D3, E3, A4, B4, C4, D4, E4, A5, B5, C5, D5, E5.",
    "Ronda 2: Cuesta, de 4 a 3 casillas. Declaración de Mayoral. Posibles: A3, A4, A5.",
    "Ronda 2: Toral, de 16 a 9 casillas. Declaración de Toral. Posibles: C4, D4, E4, C5, D5, E5, C6, D6, E6.",
    "Ronda 2: Mayoral, de 16 a 9 casillas. Declaración de Mayoral; Declaración de Toral. Posibles: B4, C4, D4, B5, C5, D5, B6, C6, D6.",
    "Ronda 2: Ibarra, de 20 a 9 casillas. Declaración de Toral; Declaración de Lozano; Fila y columna reservadas para Cuesta. Posibles: B3, C3, D3, B4, C4, D4, B5, C5, D5.",
    "Ronda 3: Mayoral, de 9 a 6 casillas. Declaración de Ibarra. Posibles: C4, D4, C5, D5, C6, D6.",
    "Ronda 3: Lozano, de 20 a 3 casillas. Declaración de Lozano; Filas o columnas reservadas por otros compañeros. Posibles: C1, D1, E1.",
    "Ronda 3: Ibarra, de 9 a 6 casillas. Declaración de Ibarra. Posibles: B3, C3, B4, C4, B5, C5.",
    "Ronda 4: Toral, de 9 a 6 casillas. Declaración de Toral. Posibles: D4, E4, D5, E5, D6, E6.",
    "Ronda 4: Lozano, de 3 a 2 casillas. Declaración de Lozano. Posibles: C1, D1.",
    "Ronda 4: Ibarra, de 6 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B3, B4, B5.",
    "Ronda 5: Toral, de 6 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: E4, E5, E6.",
    "Ronda 5: Lozano, de 2 a 1 casillas. Declaración de Lozano. Posibles: C1.",
    "Ronda 6: Mayoral, de 6 a 1 casillas. Fila y columna reservadas para Lozano; Solo este jugador puede ocupar la zona clave. Posibles: D4.",
    "Ronda 7: Cuesta, de 3 a 1 casillas. Declaración de Mayoral. Posibles: A3.",
    "Ronda 7: Toral, de 3 a 1 casillas. Declaración de Toral; Filas o columnas reservadas por otros compañeros. Posibles: E6.",
    "Ronda 7: Ibarra, de 3 a 2 casillas. Declaración de Ibarra. Posibles: B3, B5.",
    "Ronda 8: Ibarra, de 2 a 1 casillas. Declaración de Toral. Posibles: B5."
  ]
},
{
  "numero": 13,
  "fecha": "2026-12-24",
  "tipo": "centro",
  "titulo": "El centro que nadie tapó",
  "contacto": [
    "F3",
    "F4"
  ],
  "entradilla": "El extremo centra desde F3 o F4. Quien estaba allí tenía que salir a presionarlo.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 58,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 5,
    "casilla": "D5"
  },
  "jugadores": [
    {
      "id": 5,
      "texto": "Estaba en D5. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 9,
      "texto": "estaba una columna a la derecha de Ochoa; además, estaba una fila por detrás de Quintana.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 9,
          "ref": 1,
          "d": 1
        },
        {
          "t": "filas",
          "j": 9,
          "ref": 3,
          "d": 1
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba más a la derecha que Quintana.",
      "declaracion": [
        {
          "t": "der",
          "j": 10,
          "ref": 3
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba una fila por detrás de Ochoa.",
      "declaracion": [
        {
          "t": "filas",
          "j": 3,
          "ref": 1,
          "d": 1
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba más a la izquierda que Lozano.",
      "declaracion": [
        {
          "t": "izq",
          "j": 4,
          "ref": 9
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba dos columnas a la izquierda de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 1,
          "ref": 5,
          "d": -2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 24680,
    "intento": 1231,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 4 casillas. Declaración de Lozano; Declaración de Quintana; Declaración de Ochoa. Posibles: B1, B2, B3, B4.",
    "Ronda 1: Quintana, de 36 a 12 casillas. Declaración de Lozano; Declaración de Requena; Declaración de Quintana; Fila y columna reservadas para Toral. Posibles: A2, B2, C2, E2, A3, B3, C3, E3, A4, B4, C4, E4.",
    "Ronda 1: Cuesta, de 36 a 20 casillas. Declaración de Cuesta; Fila y columna reservadas para Toral. Posibles: A1, B1, C1, E1, A2, B2, C2, E2, A3, B3, C3, E3, A4, B4, C4, E4, A6, B6, C6, E6.",
    "Ronda 1: Lozano, de 36 a 16 casillas. Declaración de Lozano; Fila y columna reservadas para Toral. Posibles: B2, C2, E2, F2, B3, C3, E3, F3, B4, C4, E4, F4, B6, C6, E6, F6.",
    "Ronda 1: Requena, de 36 a 20 casillas. Declaración de Requena; Fila y columna reservadas para Toral. Posibles: B1, C1, E1, F1, B2, C2, E2, F2, B3, C3, E3, F3, B4, C4, E4, F4, B6, C6, E6, F6.",
    "Ronda 2: Ochoa, de 4 a 3 casillas. Declaración de Quintana. Posibles: B1, B2, B3.",
    "Ronda 2: Quintana, de 12 a 6 casillas. Declaración de Lozano; Declaración de Quintana. Posibles: A2, C2, E2, A3, C3, E3.",
    "Ronda 2: Cuesta, de 20 a 15 casillas. Fila y columna reservadas para Ochoa. Posibles: A1, C1, E1, A2, C2, E2, A3, C3, E3, A4, C4, E4, A6, C6, E6.",
    "Ronda 2: Lozano, de 16 a 2 casillas. Declaración de Lozano. Posibles: C3, C4.",
    "Ronda 2: Requena, de 20 a 15 casillas. Fila y columna reservadas para Ochoa. Posibles: C1, E1, F1, C2, E2, F2, C3, E3, F3, C4, E4, F4, C6, E6, F6.",
    "Ronda 3: Ochoa, de 3 a 2 casillas. Declaración de Quintana. Posibles: B1, B2.",
    "Ronda 3: Quintana, de 6 a 4 casillas. Declaración de Lozano. Posibles: A2, E2, A3, E3.",
    "Ronda 3: Cuesta, de 15 a 5 casillas. Declaración de Cuesta. Posibles: A1, A2, A3, A4, A6.",
    "Ronda 3: Requena, de 15 a 2 casillas. Fila y columna reservadas para Lozano; Filas o columnas reservadas por otros compañeros; Solo este jugador puede ocupar la zona clave. Posibles: F3, F4.",
    "Ronda 4: Ochoa, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B1.",
    "Ronda 4: Quintana, de 4 a 1 casillas. Fila y columna reservadas para Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: E2.",
    "Ronda 4: Cuesta, de 5 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A6.",
    "Ronda 5: Lozano, de 2 a 1 casillas. Declaración de Lozano. Posibles: C3.",
    "Ronda 6: Requena, de 2 a 1 casillas. Fila y columna reservadas para Lozano. Posibles: F4."
  ]
},
{
  "numero": 14,
  "fecha": "2026-12-25",
  "tipo": "fuera",
  "titulo": "Un paso de más",
  "contacto": [
    "B5",
    "C5"
  ],
  "entradilla": "La cámara de la línea señala B5 o C5: allí quedó quien habilitó al delantero.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 66,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 7,
    "casilla": "D1"
  },
  "jugadores": [
    {
      "id": 7,
      "texto": "Estaba en D1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 2,
      "texto": "estaba dos filas por delante de Quintana.",
      "declaracion": [
        {
          "t": "filas",
          "j": 2,
          "ref": 3,
          "d": -2
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba una columna a la izquierda de Quintana.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 4,
          "ref": 3,
          "d": -1
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba más a la derecha que Brito.",
      "declaracion": [
        {
          "t": "der",
          "j": 3,
          "ref": 2
        }
      ]
    },
    {
      "id": 6,
      "texto": "estaba dos columnas a la derecha de Ochoa.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 6,
          "ref": 1,
          "d": 2
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba una fila por detrás de Vidal.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 7,
          "d": 1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 24680,
    "intento": 2476,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 3 casillas. Declaración de Mayoral; Declaración de Ochoa. Posibles: A2, B2, C2.",
    "Ronda 1: Brito, de 36 a 12 casillas. Declaración de Brito; Declaración de Quintana; Fila y columna reservadas para Vidal. Posibles: A2, B2, C2, E2, A3, B3, C3, E3, A4, B4, C4, E4.",
    "Ronda 1: Quintana, de 36 a 16 casillas. Declaración de Brito; Declaración de Cuesta; Fila y columna reservadas para Vidal. Posibles: B3, C3, E3, F3, B4, C4, E4, F4, B5, C5, E5, F5, B6, C6, E6, F6.",
    "Ronda 1: Cuesta, de 36 a 20 casillas. Declaración de Cuesta; Fila y columna reservadas para Vidal. Posibles: A2, B2, C2, E2, A3, B3, C3, E3, A4, B4, C4, E4, A5, B5, C5, E5, A6, B6, C6, E6.",
    "Ronda 1: Mayoral, de 36 a 15 casillas. Declaración de Mayoral; Fila y columna reservadas para Vidal. Posibles: C2, E2, F2, C3, E3, F3, C4, E4, F4, C5, E5, F5, C6, E6, F6.",
    "Ronda 2: Ochoa, de 3 a 2 casillas. Declaración de Mayoral. Posibles: A2, C2.",
    "Ronda 2: Brito, de 12 a 8 casillas. Fila y columna reservadas para Ochoa. Posibles: A3, B3, C3, E3, A4, B4, C4, E4.",
    "Ronda 2: Quintana, de 16 a 9 casillas. Declaración de Brito; Declaración de Cuesta. Posibles: B4, C4, F4, B5, C5, F5, B6, C6, F6.",
    "Ronda 2: Cuesta, de 20 a 12 casillas. Declaración de Cuesta; Fila y columna reservadas para Ochoa. Posibles: A3, B3, E3, A4, B4, E4, A5, B5, E5, A6, B6, E6.",
    "Ronda 2: Mayoral, de 15 a 8 casillas. Declaración de Mayoral. Posibles: C3, E3, C4, E4, C5, E5, C6, E6.",
    "Ronda 3: Quintana, de 9 a 2 casillas. Declaración de Brito; Filas o columnas reservadas por otros compañeros. Posibles: F5, F6.",
    "Ronda 4: Cuesta, de 12 a 4 casillas. Declaración de Cuesta. Posibles: E3, E4, E5, E6.",
    "Ronda 5: Ochoa, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A2.",
    "Ronda 5: Brito, de 8 a 2 casillas. Fila y columna reservadas para Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: B3, B4.",
    "Ronda 5: Mayoral, de 8 a 1 casillas. Fila y columna reservadas para Cuesta; Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 6: Quintana, de 2 a 1 casillas. Fila y columna reservadas para Mayoral. Posibles: F6.",
    "Ronda 6: Cuesta, de 4 a 2 casillas. Fila y columna reservadas para Mayoral; Filas o columnas reservadas por otros compañeros. Posibles: E3, E4.",
    "Ronda 7: Brito, de 2 a 1 casillas. Declaración de Brito. Posibles: B4.",
    "Ronda 8: Cuesta, de 2 a 1 casillas. Fila y columna reservadas para Brito. Posibles: E3."
  ]
},
{
  "numero": 15,
  "fecha": "2026-12-26",
  "tipo": "salida",
  "titulo": "El hueco a la espalda",
  "contacto": [
    "D4",
    "E4"
  ],
  "entradilla": "Una salida a destiempo desde D4 o E4 deja libre el camino del gol. Busca a quien estaba allí.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 77,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 3,
    "casilla": "B5"
  },
  "jugadores": [
    {
      "id": 3,
      "texto": "Estaba en B5. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 6,
      "texto": "estaba más a la izquierda que Brito.",
      "declaracion": [
        {
          "t": "izq",
          "j": 6,
          "ref": 2
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba una fila por detrás de Mayoral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 9,
          "ref": 6,
          "d": 1
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba dos columnas a la derecha de Lozano.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 9,
          "d": 2
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba una fila por detrás de Vidal.",
      "declaracion": [
        {
          "t": "filas",
          "j": 2,
          "ref": 7,
          "d": 1
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba dos columnas a la derecha de Brito; además, estaba en la banda derecha.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 11,
          "ref": 2,
          "d": 2
        },
        {
          "t": "zona",
          "j": 11,
          "z": "bandaDer"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 24680,
    "intento": 2625,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 8 casillas. Declaración de Mayoral; Declaración de Brito; Declaración de Arnáiz; Fila y columna reservadas para Quintana. Posibles: C2, D2, C3, D3, C4, D4, C6, D6.",
    "Ronda 1: Mayoral, de 36 a 16 casillas. Declaración de Mayoral; Declaración de Lozano; Fila y columna reservadas para Quintana. Posibles: A1, C1, D1, E1, A2, C2, D2, E2, A3, C3, D3, E3, A4, C4, D4, E4.",
    "Ronda 1: Vidal, de 36 a 16 casillas. Declaración de Vidal; Declaración de Brito; Fila y columna reservadas para Quintana. Posibles: C1, D1, E1, F1, C2, D2, E2, F2, C3, D3, E3, F3, C4, D4, E4, F4.",
    "Ronda 1: Lozano, de 36 a 12 casillas. Declaración de Lozano; Declaración de Vidal; Fila y columna reservadas para Quintana. Posibles: A2, C2, D2, A3, C3, D3, A4, C4, D4, A6, C6, D6.",
    "Ronda 1: Arnáiz, de 36 a 5 casillas. Declaración de Arnáiz; Fila y columna reservadas para Quintana. Posibles: F1, F2, F3, F4, F6.",
    "Ronda 2: Brito, de 8 a 3 casillas. Declaración de Brito; Declaración de Arnáiz. Posibles: D2, D3, D4.",
    "Ronda 2: Mayoral, de 16 a 6 casillas. Declaración de Mayoral; Declaración de Lozano. Posibles: A1, C1, A2, C2, A3, C3.",
    "Ronda 2: Vidal, de 16 a 6 casillas. Declaración de Vidal; Declaración de Brito; Fila y columna reservadas para Arnáiz. Posibles: C1, E1, C2, E2, C3, E3.",
    "Ronda 2: Lozano, de 12 a 9 casillas. Declaración de Lozano. Posibles: A2, C2, D2, A3, C3, D3, A4, C4, D4.",
    "Ronda 3: Vidal, de 6 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: E1, E2, E3.",
    "Ronda 3: Lozano, de 9 a 6 casillas. Declaración de Vidal. Posibles: A2, C2, A3, C3, A4, C4.",
    "Ronda 3: Arnáiz, de 5 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F6.",
    "Ronda 4: Brito, de 3 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: D4.",
    "Ronda 4: Lozano, de 6 a 3 casillas. Declaración de Vidal. Posibles: C2, C3, C4.",
    "Ronda 5: Mayoral, de 6 a 3 casillas. Declaración de Lozano. Posibles: A1, A2, A3.",
    "Ronda 5: Vidal, de 3 a 1 casillas. Declaración de Brito. Posibles: E3.",
    "Ronda 5: Lozano, de 3 a 2 casillas. Fila y columna reservadas para Brito. Posibles: C2, C3.",
    "Ronda 6: Mayoral, de 3 a 1 casillas. Declaración de Lozano; Filas o columnas reservadas por otros compañeros. Posibles: A1.",
    "Ronda 6: Lozano, de 2 a 1 casillas. Declaración de Vidal. Posibles: C2."
  ]
},
{
  "numero": 16,
  "fecha": "2026-12-27",
  "tipo": "propia",
  "titulo": "El rechace del córner",
  "contacto": [
    "C5",
    "D5"
  ],
  "entradilla": "Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 75,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 15,
    "casilla": "B4"
  },
  "jugadores": [
    {
      "id": 3,
      "texto": "estaba una columna a la derecha de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 3,
          "ref": 5,
          "d": 1
        }
      ]
    },
    {
      "id": 15,
      "texto": "Estaba en B4. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 6,
      "texto": "no estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 6,
          "z": "campoPropio"
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba una columna a la derecha de Mayoral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 6,
          "d": 1
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba más a la derecha que Vidal.",
      "declaracion": [
        {
          "t": "der",
          "j": 5,
          "ref": 7
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba dos filas por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 4,
          "ref": 5,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 24680,
    "intento": 3077,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Quintana, de 36 a 20 casillas. Declaración de Quintana; Fila y columna reservadas para Ibarra. Posibles: C1, D1, E1, F1, C2, D2, E2, F2, C3, D3, E3, F3, C5, D5, E5, F5, C6, D6, E6, F6.",
    "Ronda 1: Cuesta, de 36 a 15 casillas. Declaración de Cuesta; Fila y columna reservadas para Ibarra. Posibles: A3, C3, D3, E3, F3, A5, C5, D5, E5, F5, A6, C6, D6, E6, F6.",
    "Ronda 1: Toral, de 36 a 9 casillas. Declaración de Quintana; Declaración de Toral; Declaración de Cuesta; Fila y columna reservadas para Ibarra. Posibles: C1, D1, E1, C2, D2, E2, C3, D3, E3.",
    "Ronda 1: Mayoral, de 36 a 12 casillas. Declaración de Mayoral; Declaración de Vidal; Fila y columna reservadas para Ibarra. Posibles: A1, C1, D1, E1, A2, C2, D2, E2, A3, C3, D3, E3.",
    "Ronda 1: Vidal, de 36 a 15 casillas. Declaración de Vidal; Declaración de Toral; Fila y columna reservadas para Ibarra. Posibles: C1, D1, E1, C2, D2, E2, C3, D3, E3, C5, D5, E5, C6, D6, E6.",
    "Ronda 2: Quintana, de 20 a 15 casillas. Declaración de Quintana. Posibles: D1, E1, F1, D2, E2, F2, D3, E3, F3, D5, E5, F5, D6, E6, F6.",
    "Ronda 2: Cuesta, de 15 a 10 casillas. Declaración de Cuesta. Posibles: A3, C3, D3, E3, F3, A5, C5, D5, E5, F5.",
    "Ronda 2: Toral, de 9 a 4 casillas. Declaración de Toral; Declaración de Cuesta. Posibles: D1, E1, D3, E3.",
    "Ronda 2: Mayoral, de 12 a 6 casillas. Declaración de Vidal. Posibles: C1, D1, C2, D2, C3, D3.",
    "Ronda 2: Vidal, de 15 a 5 casillas. Declaración de Vidal; Declaración de Toral. Posibles: D1, D2, D3, D5, D6.",
    "Ronda 3: Quintana, de 15 a 5 casillas. Declaración de Quintana; Filas o columnas reservadas por otros compañeros. Posibles: F1, F2, F3, F5, F6.",
    "Ronda 3: Cuesta, de 10 a 2 casillas. Fila y columna reservadas para Vidal; Filas o columnas reservadas por otros compañeros. Posibles: A3, A5.",
    "Ronda 3: Toral, de 4 a 2 casillas. Declaración de Toral. Posibles: E1, E3.",
    "Ronda 3: Mayoral, de 6 a 3 casillas. Declaración de Vidal. Posibles: C1, C2, C3.",
    "Ronda 4: Vidal, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: D5.",
    "Ronda 5: Quintana, de 5 a 1 casillas. Fila y columna reservadas para Vidal; Filas o columnas reservadas por otros compañeros. Posibles: F6.",
    "Ronda 5: Cuesta, de 2 a 1 casillas. Fila y columna reservadas para Vidal. Posibles: A3.",
    "Ronda 5: Toral, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: E1.",
    "Ronda 5: Mayoral, de 3 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: C2."
  ]
},
{
  "numero": 17,
  "fecha": "2026-12-28",
  "tipo": "propia",
  "titulo": "El rechace del córner",
  "contacto": [
    "C5",
    "D5"
  ],
  "entradilla": "Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 81,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 7,
    "casilla": "F1"
  },
  "jugadores": [
    {
      "id": 15,
      "texto": "estaba dos filas por detrás de Mayoral; además, estaba más a la derecha que Lozano.",
      "declaracion": [
        {
          "t": "filas",
          "j": 15,
          "ref": 6,
          "d": 2
        },
        {
          "t": "der",
          "j": 15,
          "ref": 9
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba una columna a la derecha de Mayoral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 9,
          "ref": 6,
          "d": 1
        }
      ]
    },
    {
      "id": 1,
      "texto": "no estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 1,
          "z": "campoPropio"
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba en la banda izquierda.",
      "declaracion": [
        {
          "t": "zona",
          "j": 11,
          "z": "bandaIzq"
        }
      ]
    },
    {
      "id": 7,
      "texto": "Estaba en F1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 6,
      "texto": "estaba dos columnas a la izquierda de Ochoa; además, no estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 6,
          "ref": 1,
          "d": -2
        },
        {
          "t": "noZona",
          "j": 6,
          "z": "campoPropio"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 148,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 6 casillas. Declaración de Ochoa; Declaración de Mayoral; Fila y columna reservadas para Vidal. Posibles: C2, D2, E2, C3, D3, E3.",
    "Ronda 1: Mayoral, de 36 a 8 casillas. Declaración de Ibarra; Declaración de Lozano; Declaración de Mayoral; Fila y columna reservadas para Vidal. Posibles: A2, B2, C2, D2, A3, B3, C3, D3.",
    "Ronda 1: Lozano, de 36 a 20 casillas. Declaración de Ibarra; Declaración de Lozano; Fila y columna reservadas para Vidal. Posibles: B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5, B6, C6, D6, E6.",
    "Ronda 1: Arnáiz, de 36 a 5 casillas. Declaración de Arnáiz; Fila y columna reservadas para Vidal. Posibles: A2, A3, A4, A5, A6.",
    "Ronda 1: Ibarra, de 36 a 16 casillas. Declaración de Ibarra; Fila y columna reservadas para Vidal. Posibles: B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5, B6, C6, D6, E6.",
    "Ronda 2: Mayoral, de 8 a 4 casillas. Declaración de Mayoral; Fila y columna reservadas para Arnáiz. Posibles: B2, C2, B3, C3.",
    "Ronda 2: Lozano, de 20 a 9 casillas. Declaración de Ibarra; Filas o columnas reservadas por otros compañeros. Posibles: B4, C4, D4, B5, C5, D5, B6, C6, D6.",
    "Ronda 2: Arnáiz, de 5 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A4, A5, A6.",
    "Ronda 2: Ibarra, de 16 a 6 casillas. Declaración de Ibarra. Posibles: C4, D4, E4, C5, D5, E5.",
    "Ronda 3: Ochoa, de 6 a 4 casillas. Declaración de Mayoral. Posibles: D2, E2, D3, E3.",
    "Ronda 3: Lozano, de 9 a 6 casillas. Declaración de Lozano. Posibles: C4, D4, C5, D5, C6, D6.",
    "Ronda 4: Mayoral, de 4 a 2 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B2, B3.",
    "Ronda 4: Ibarra, de 6 a 4 casillas. Declaración de Ibarra. Posibles: D4, E4, D5, E5.",
    "Ronda 5: Ochoa, de 4 a 2 casillas. Declaración de Mayoral. Posibles: D2, D3.",
    "Ronda 5: Lozano, de 6 a 3 casillas. Declaración de Lozano. Posibles: C4, C5, C6.",
    "Ronda 6: Ibarra, de 4 a 2 casillas. Fila y columna reservadas para Ochoa. Posibles: E4, E5.",
    "Ronda 7: Lozano, de 3 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 8: Arnáiz, de 3 a 1 casillas. Fila y columna reservadas para Lozano; Filas o columnas reservadas por otros compañeros. Posibles: A6.",
    "Ronda 8: Ibarra, de 2 a 1 casillas. Declaración de Ibarra. Posibles: E4.",
    "Ronda 9: Mayoral, de 2 a 1 casillas. Declaración de Ibarra. Posibles: B2.",
    "Ronda 10: Ochoa, de 2 a 1 casillas. Declaración de Mayoral. Posibles: D3."
  ]
},
{
  "numero": 18,
  "fecha": "2026-12-29",
  "tipo": "marca",
  "titulo": "Solo en el segundo palo",
  "contacto": [
    "D5",
    "E5"
  ],
  "entradilla": "El delantero remata solo. Su marca correspondía al compañero situado en D5 o E5.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 55,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 7,
    "casilla": "F6"
  },
  "jugadores": [
    {
      "id": 5,
      "texto": "estaba dos filas por detrás de Mayoral; además, no estaba en el campo rival.",
      "declaracion": [
        {
          "t": "filas",
          "j": 5,
          "ref": 6,
          "d": 2
        },
        {
          "t": "noZona",
          "j": 5,
          "z": "campoRival"
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba más a la derecha que Ochoa.",
      "declaracion": [
        {
          "t": "der",
          "j": 3,
          "ref": 1
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba más a la izquierda que Mayoral.",
      "declaracion": [
        {
          "t": "izq",
          "j": 11,
          "ref": 6
        }
      ]
    },
    {
      "id": 7,
      "texto": "Estaba en F6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 6,
      "texto": "estaba dos columnas a la izquierda de Ochoa.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 6,
          "ref": 1,
          "d": -2
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba una fila por detrás de Mayoral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 6,
          "d": 1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 561,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 12 casillas. Declaración de Quintana; Declaración de Mayoral; Declaración de Ochoa; Fila y columna reservadas para Vidal. Posibles: C2, D2, E2, C3, D3, E3, C4, D4, E4, C5, D5, E5.",
    "Ronda 1: Quintana, de 36 a 20 casillas. Declaración de Quintana; Fila y columna reservadas para Vidal. Posibles: B1, C1, D1, E1, B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5.",
    "Ronda 1: Toral, de 36 a 10 casillas. Declaración de Toral; Fila y columna reservadas para Vidal. Posibles: A4, B4, C4, D4, E4, A5, B5, C5, D5, E5.",
    "Ronda 1: Mayoral, de 36 a 12 casillas. Declaración de Toral; Declaración de Arnáiz; Declaración de Mayoral. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3, B4, C4, D4.",
    "Ronda 1: Arnáiz, de 36 a 25 casillas. Declaración de Arnáiz; Fila y columna reservadas para Vidal. Posibles: A1, B1, C1, D1, E1, A2, B2, C2, D2, E2, A3, B3, C3, D3, E3, A4, B4, C4, D4, E4, A5, B5, C5, D5, E5.",
    "Ronda 2: Ochoa, de 12 a 4 casillas. Declaración de Quintana; Declaración de Mayoral. Posibles: D2, D3, D4, D5.",
    "Ronda 2: Quintana, de 20 a 10 casillas. Declaración de Quintana. Posibles: D1, E1, D2, E2, D3, E3, D4, E4, D5, E5.",
    "Ronda 2: Mayoral, de 12 a 4 casillas. Declaración de Toral; Declaración de Mayoral. Posibles: B2, C2, B3, C3.",
    "Ronda 2: Arnáiz, de 25 a 15 casillas. Declaración de Arnáiz. Posibles: A1, B1, C1, A2, B2, C2, A3, B3, C3, A4, B4, C4, A5, B5, C5.",
    "Ronda 3: Ochoa, de 4 a 2 casillas. Declaración de Ochoa. Posibles: D3, D4.",
    "Ronda 3: Quintana, de 10 a 5 casillas. Declaración de Quintana. Posibles: E1, E2, E3, E4, E5.",
    "Ronda 3: Toral, de 10 a 6 casillas. Fila y columna reservadas para Ochoa; Filas o columnas reservadas por otros compañeros. Posibles: A4, B4, C4, A5, B5, C5.",
    "Ronda 3: Mayoral, de 4 a 2 casillas. Declaración de Mayoral. Posibles: B2, B3.",
    "Ronda 3: Arnáiz, de 15 a 10 casillas. Declaración de Arnáiz. Posibles: A1, B1, A2, B2, A3, B3, A4, B4, A5, B5.",
    "Ronda 4: Quintana, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: E5.",
    "Ronda 4: Toral, de 6 a 2 casillas. Declaración de Toral; Filas o columnas reservadas por otros compañeros. Posibles: C4, C5.",
    "Ronda 4: Arnáiz, de 10 a 5 casillas. Declaración de Arnáiz. Posibles: A1, A2, A3, A4, A5.",
    "Ronda 5: Ochoa, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: D3.",
    "Ronda 5: Toral, de 2 a 1 casillas. Fila y columna reservadas para Quintana. Posibles: C4.",
    "Ronda 5: Mayoral, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B2.",
    "Ronda 5: Arnáiz, de 5 a 1 casillas. Fila y columna reservadas para Quintana; Filas o columnas reservadas por otros compañeros. Posibles: A1."
  ]
},
{
  "numero": 19,
  "fecha": "2026-12-30",
  "tipo": "perdida",
  "titulo": "Una salida demasiado alegre",
  "contacto": [
    "C3",
    "D4"
  ],
  "entradilla": "Nos roban el balón en C3 o D4 y nos sorprenden a la contra. Quien estaba allí lo perdió.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 40,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 8,
    "casilla": "E1"
  },
  "jugadores": [
    {
      "id": 9,
      "texto": "estaba lejos de Toral, sin tocar su casilla.",
      "declaracion": [
        {
          "t": "noPegado",
          "j": 9,
          "ref": 5
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba dos filas por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 10,
          "ref": 5,
          "d": 2
        }
      ]
    },
    {
      "id": 8,
      "texto": "Estaba en E1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 7,
      "texto": "estaba dos columnas a la derecha de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 5,
          "d": 2
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba una columna a la izquierda de Lozano.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 5,
          "ref": 9,
          "d": -1
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba más a la izquierda que Vidal.",
      "declaracion": [
        {
          "t": "izq",
          "j": 4,
          "ref": 7
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 1936,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Cuesta, de 36 a 20 casillas. Declaración de Cuesta; Fila y columna reservadas para Salcedo. Posibles: A2, B2, C2, D2, A3, B3, C3, D3, A4, B4, C4, D4, A5, B5, C5, D5, A6, B6, C6, D6.",
    "Ronda 1: Toral, de 36 a 12 casillas. Declaración de Requena; Declaración de Vidal; Fila y columna reservadas para Salcedo. Posibles: A2, B2, C2, D2, A3, B3, C3, D3, A4, B4, C4, D4.",
    "Ronda 1: Vidal, de 36 a 15 casillas. Declaración de Vidal; Fila y columna reservadas para Salcedo. Posibles: C2, D2, F2, C3, D3, F3, C4, D4, F4, C5, D5, F5, C6, D6, F6.",
    "Ronda 1: Lozano, de 36 a 20 casillas. Declaración de Toral; Fila y columna reservadas para Salcedo. Posibles: B2, C2, D2, F2, B3, C3, D3, F3, B4, C4, D4, F4, B5, C5, D5, F5, B6, C6, D6, F6.",
    "Ronda 1: Requena, de 36 a 20 casillas. Declaración de Requena; Fila y columna reservadas para Salcedo. Posibles: A3, B3, C3, D3, F3, A4, B4, C4, D4, F4, A5, B5, C5, D5, F5, A6, B6, C6, D6, F6.",
    "Ronda 2: Toral, de 12 a 6 casillas. Declaración de Vidal; Declaración de Toral. Posibles: A2, B2, A3, B3, A4, B4.",
    "Ronda 2: Lozano, de 20 a 15 casillas. Declaración de Toral. Posibles: B2, C2, D2, B3, C3, D3, B4, C4, D4, B5, C5, D5, B6, C6, D6.",
    "Ronda 2: Requena, de 20 a 15 casillas. Declaración de Requena. Posibles: A4, B4, C4, D4, F4, A5, B5, C5, D5, F5, A6, B6, C6, D6, F6.",
    "Ronda 3: Vidal, de 15 a 10 casillas. Declaración de Vidal. Posibles: C2, D2, C3, D3, C4, D4, C5, D5, C6, D6.",
    "Ronda 3: Lozano, de 15 a 9 casillas. Declaración de Lozano; Declaración de Toral. Posibles: B2, C2, C3, B4, C4, B5, C5, B6, C6.",
    "Ronda 4: Cuesta, de 20 a 15 casillas. Declaración de Cuesta. Posibles: A2, B2, C2, A3, B3, C3, A4, B4, C4, A5, B5, C5, A6, B6, C6.",
    "Ronda 4: Requena, de 15 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F4, F5, F6.",
    "Ronda 5: Vidal, de 10 a 5 casillas. Filas o columnas reservadas por otros compañeros. Posibles: D2, D3, D4, D5, D6.",
    "Ronda 6: Toral, de 6 a 3 casillas. Declaración de Vidal. Posibles: B2, B3, B4.",
    "Ronda 7: Cuesta, de 15 a 5 casillas. Fila y columna reservadas para Toral; Filas o columnas reservadas por otros compañeros. Posibles: A2, A3, A4, A5, A6.",
    "Ronda 7: Lozano, de 9 a 4 casillas. Declaración de Lozano. Posibles: C2, C4, C5, C6.",
    "Ronda 8: Vidal, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: D4.",
    "Ronda 9: Cuesta, de 5 a 4 casillas. Declaración de Cuesta. Posibles: A2, A3, A5, A6.",
    "Ronda 9: Toral, de 3 a 2 casillas. Declaración de Vidal. Posibles: B2, B3.",
    "Ronda 9: Lozano, de 4 a 3 casillas. Fila y columna reservadas para Vidal. Posibles: C2, C5, C6.",
    "Ronda 9: Requena, de 3 a 2 casillas. Fila y columna reservadas para Vidal. Posibles: F5, F6.",
    "Ronda 10: Toral, de 2 a 1 casillas. Declaración de Requena. Posibles: B3.",
    "Ronda 10: Lozano, de 3 a 2 casillas. Declaración de Lozano. Posibles: C5, C6.",
    "Ronda 10: Requena, de 2 a 1 casillas. Declaración de Requena. Posibles: F5.",
    "Ronda 11: Cuesta, de 4 a 1 casillas. Fila y columna reservadas para Toral; Fila y columna reservadas para Requena; Filas o columnas reservadas por otros compañeros. Posibles: A2.",
    "Ronda 11: Lozano, de 2 a 1 casillas. Fila y columna reservadas para Requena. Posibles: C6."
  ]
},
{
  "numero": 20,
  "fecha": "2026-12-31",
  "tipo": "centro",
  "titulo": "El centro que nadie tapó",
  "contacto": [
    "F3",
    "F4"
  ],
  "entradilla": "El extremo centra desde F3 o F4. Quien estaba allí tenía que salir a presionarlo.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 47,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 9,
    "casilla": "A6"
  },
  "jugadores": [
    {
      "id": 9,
      "texto": "Estaba en A6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 2,
      "texto": "estaba dos columnas a la derecha de Lozano; además, estaba una fila por detrás de Vidal.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 2,
          "ref": 9,
          "d": 2
        },
        {
          "t": "filas",
          "j": 2,
          "ref": 7,
          "d": 1
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba dos filas por delante de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 11,
          "ref": 5,
          "d": -2
        }
      ]
    },
    {
      "id": 6,
      "texto": "no estaba en la banda derecha.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 6,
          "z": "bandaDer"
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba una columna a la izquierda de Brito.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 2,
          "d": -1
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba dos columnas a la derecha de Vidal.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 5,
          "ref": 7,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 2888,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 4 casillas. Declaración de Brito. Posibles: C2, C3, C4, C5.",
    "Ronda 1: Toral, de 36 a 12 casillas. Declaración de Arnáiz; Declaración de Toral; Fila y columna reservadas para Lozano. Posibles: C3, D3, E3, F3, C4, D4, E4, F4, C5, D5, E5, F5.",
    "Ronda 1: Mayoral, de 36 a 20 casillas. Declaración de Mayoral; Fila y columna reservadas para Lozano. Posibles: B1, C1, D1, E1, B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5.",
    "Ronda 1: Vidal, de 36 a 15 casillas. Declaración de Brito; Declaración de Vidal; Declaración de Toral; Fila y columna reservadas para Lozano. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3, B4, C4, D4, B5, C5, D5.",
    "Ronda 1: Arnáiz, de 36 a 20 casillas. Declaración de Arnáiz; Fila y columna reservadas para Lozano. Posibles: B1, C1, D1, E1, F1, B2, C2, D2, E2, F2, B3, C3, D3, E3, F3, B4, C4, D4, E4, F4.",
    "Ronda 2: Toral, de 12 a 9 casillas. Declaración de Toral. Posibles: D3, E3, F3, D4, E4, F4, D5, E5, F5.",
    "Ronda 2: Mayoral, de 20 a 15 casillas. Fila y columna reservadas para Brito. Posibles: B1, D1, E1, B2, D2, E2, B3, D3, E3, B4, D4, E4, B5, D5, E5.",
    "Ronda 2: Vidal, de 15 a 4 casillas. Declaración de Brito; Declaración de Vidal. Posibles: B1, B2, B3, B4.",
    "Ronda 2: Arnáiz, de 20 a 12 casillas. Declaración de Arnáiz; Fila y columna reservadas para Brito. Posibles: B1, D1, E1, F1, B2, D2, E2, F2, B3, D3, E3, F3.",
    "Ronda 3: Toral, de 9 a 3 casillas. Declaración de Toral. Posibles: D3, D4, D5.",
    "Ronda 3: Mayoral, de 15 a 10 casillas. Fila y columna reservadas para Vidal. Posibles: D1, E1, D2, E2, D3, E3, D4, E4, D5, E5.",
    "Ronda 3: Arnáiz, de 12 a 9 casillas. Fila y columna reservadas para Vidal. Posibles: D1, E1, F1, D2, E2, F2, D3, E3, F3.",
    "Ronda 4: Mayoral, de 10 a 5 casillas. Fila y columna reservadas para Toral. Posibles: E1, E2, E3, E4, E5.",
    "Ronda 4: Arnáiz, de 9 a 1 casillas. Declaración de Arnáiz; Filas o columnas reservadas por otros compañeros; Solo este jugador puede ocupar la zona clave. Posibles: F3.",
    "Ronda 5: Brito, de 4 a 3 casillas. Fila y columna reservadas para Arnáiz. Posibles: C2, C4, C5.",
    "Ronda 5: Toral, de 3 a 1 casillas. Declaración de Arnáiz. Posibles: D5.",
    "Ronda 5: Mayoral, de 5 a 4 casillas. Fila y columna reservadas para Arnáiz. Posibles: E1, E2, E4, E5.",
    "Ronda 5: Vidal, de 4 a 3 casillas. Fila y columna reservadas para Arnáiz. Posibles: B1, B2, B4.",
    "Ronda 6: Brito, de 3 a 1 casillas. Declaración de Brito; Fila y columna reservadas para Toral. Posibles: C2.",
    "Ronda 6: Mayoral, de 4 a 3 casillas. Fila y columna reservadas para Toral. Posibles: E1, E2, E4.",
    "Ronda 6: Vidal, de 3 a 2 casillas. Declaración de Brito. Posibles: B1, B4.",
    "Ronda 7: Mayoral, de 3 a 2 casillas. Fila y columna reservadas para Brito. Posibles: E1, E4.",
    "Ronda 7: Vidal, de 2 a 1 casillas. Declaración de Brito. Posibles: B1.",
    "Ronda 8: Mayoral, de 2 a 1 casillas. Fila y columna reservadas para Vidal. Posibles: E4."
  ]
},
{
  "numero": 21,
  "fecha": "2027-01-01",
  "tipo": "fuera",
  "titulo": "Un paso de más",
  "contacto": [
    "B5",
    "C5"
  ],
  "entradilla": "La cámara de la línea señala B5 o C5: allí quedó quien habilitó al delantero.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 83,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 7,
    "casilla": "E2"
  },
  "jugadores": [
    {
      "id": 5,
      "texto": "estaba una fila por delante de Salcedo.",
      "declaracion": [
        {
          "t": "filas",
          "j": 5,
          "ref": 8,
          "d": -1
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba más a la izquierda que Salcedo.",
      "declaracion": [
        {
          "t": "izq",
          "j": 4,
          "ref": 8
        }
      ]
    },
    {
      "id": 7,
      "texto": "Estaba en E2. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 11,
      "texto": "estaba más a la derecha que Salcedo.",
      "declaracion": [
        {
          "t": "der",
          "j": 11,
          "ref": 8
        }
      ]
    },
    {
      "id": 8,
      "texto": "no estaba en nuestra área.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 8,
          "z": "area"
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba más a la derecha que Vidal; además, estaba una fila por detrás de Arnáiz.",
      "declaracion": [
        {
          "t": "der",
          "j": 15,
          "ref": 7
        },
        {
          "t": "filas",
          "j": 15,
          "ref": 11,
          "d": 1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 3290,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Cuesta, de 36 a 20 casillas. Declaración de Cuesta; Fila y columna reservadas para Vidal. Posibles: A1, B1, C1, D1, A3, B3, C3, D3, A4, B4, C4, D4, A5, B5, C5, D5, A6, B6, C6, D6.",
    "Ronda 1: Toral, de 36 a 20 casillas. Declaración de Toral; Fila y columna reservadas para Vidal. Posibles: A1, B1, C1, D1, F1, A3, B3, C3, D3, F3, A4, B4, C4, D4, F4, A5, B5, C5, D5, F5.",
    "Ronda 1: Salcedo, de 36 a 6 casillas. Declaración de Toral; Declaración de Cuesta; Declaración de Arnáiz; Declaración de Salcedo; Fila y columna reservadas para Vidal. Posibles: B3, C3, D3, B4, C4, D4.",
    "Ronda 1: Arnáiz, de 36 a 16 casillas. Declaración de Arnáiz; Declaración de Ibarra; Fila y columna reservadas para Vidal. Posibles: B1, C1, D1, F1, B3, C3, D3, F3, B4, C4, D4, F4, B5, C5, D5, F5.",
    "Ronda 1: Ibarra, de 36 a 4 casillas. Declaración de Ibarra. Posibles: F3, F4, F5, F6.",
    "Ronda 2: Cuesta, de 20 a 15 casillas. Declaración de Cuesta. Posibles: A1, B1, C1, A3, B3, C3, A4, B4, C4, A5, B5, C5, A6, B6, C6.",
    "Ronda 2: Toral, de 20 a 4 casillas. Declaración de Toral; Fila y columna reservadas para Ibarra. Posibles: A3, B3, C3, D3.",
    "Ronda 2: Salcedo, de 6 a 3 casillas. Declaración de Toral. Posibles: B4, C4, D4.",
    "Ronda 2: Arnáiz, de 16 a 6 casillas. Declaración de Arnáiz; Declaración de Ibarra. Posibles: C3, D3, C4, D4, C5, D5.",
    "Ronda 2: Ibarra, de 4 a 3 casillas. Declaración de Ibarra. Posibles: F4, F5, F6.",
    "Ronda 3: Cuesta, de 15 a 3 casillas. Declaración de Cuesta; Fila y columna reservadas para Toral; Filas o columnas reservadas por otros compañeros. Posibles: A1, B1, C1.",
    "Ronda 3: Salcedo, de 3 a 2 casillas. Declaración de Arnáiz. Posibles: B4, C4.",
    "Ronda 3: Arnáiz, de 6 a 2 casillas. Declaración de Arnáiz; Fila y columna reservadas para Toral. Posibles: C5, D5.",
    "Ronda 3: Ibarra, de 3 a 1 casillas. Fila y columna reservadas para Salcedo; Filas o columnas reservadas por otros compañeros. Posibles: F6.",
    "Ronda 4: Cuesta, de 3 a 2 casillas. Declaración de Cuesta. Posibles: A1, B1.",
    "Ronda 4: Arnáiz, de 2 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 5: Cuesta, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A1.",
    "Ronda 5: Toral, de 4 a 1 casillas. Fila y columna reservadas para Arnáiz; Filas o columnas reservadas por otros compañeros. Posibles: D3.",
    "Ronda 5: Salcedo, de 2 a 1 casillas. Declaración de Arnáiz. Posibles: B4."
  ]
},
{
  "numero": 22,
  "fecha": "2027-01-02",
  "tipo": "salida",
  "titulo": "El hueco a la espalda",
  "contacto": [
    "D4",
    "E4"
  ],
  "entradilla": "Una salida a destiempo desde D4 o E4 deja libre el camino del gol. Busca a quien estaba allí.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 40,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 7,
    "casilla": "A1"
  },
  "jugadores": [
    {
      "id": 6,
      "texto": "estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "zona",
          "j": 6,
          "z": "campoPropio"
        }
      ]
    },
    {
      "id": 1,
      "texto": "no estaba en nuestro campo; además, estaba dos filas por delante de Salcedo.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 1,
          "z": "campoPropio"
        },
        {
          "t": "filas",
          "j": 1,
          "ref": 8,
          "d": -2
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba una columna a la izquierda de Mayoral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 4,
          "ref": 6,
          "d": -1
        }
      ]
    },
    {
      "id": 7,
      "texto": "Estaba en A1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 5,
      "texto": "estaba dos columnas a la izquierda de Ochoa.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 5,
          "ref": 1,
          "d": -2
        }
      ]
    },
    {
      "id": 8,
      "texto": "estaba dos columnas a la izquierda de Cuesta.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 8,
          "ref": 4,
          "d": -2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 3338,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 8 casillas. Declaración de Ochoa; Declaración de Toral; Fila y columna reservadas para Vidal. Posibles: C2, D2, E2, F2, C3, D3, E3, F3.",
    "Ronda 1: Cuesta, de 36 a 15 casillas. Declaración de Cuesta; Declaración de Salcedo; Fila y columna reservadas para Vidal. Posibles: C2, D2, E2, C3, D3, E3, C4, D4, E4, C5, D5, E5, C6, D6, E6.",
    "Ronda 1: Toral, de 36 a 15 casillas. Declaración de Toral; Fila y columna reservadas para Vidal. Posibles: B2, C2, D2, B3, C3, D3, B4, C4, D4, B5, C5, D5, B6, C6, D6.",
    "Ronda 1: Mayoral, de 36 a 15 casillas. Declaración de Mayoral; Declaración de Cuesta. Posibles: B4, C4, D4, E4, F4, B5, C5, D5, E5, F5, B6, C6, D6, E6, F6.",
    "Ronda 1: Salcedo, de 36 a 12 casillas. Declaración de Ochoa; Declaración de Salcedo; Fila y columna reservadas para Vidal. Posibles: B3, C3, D3, B4, C4, D4, B5, C5, D5, B6, C6, D6.",
    "Ronda 2: Ochoa, de 8 a 6 casillas. Declaración de Toral. Posibles: D2, E2, F2, D3, E3, F3.",
    "Ronda 2: Cuesta, de 15 a 10 casillas. Declaración de Salcedo. Posibles: D2, E2, D3, E3, D4, E4, D5, E5, D6, E6.",
    "Ronda 2: Mayoral, de 15 a 9 casillas. Declaración de Cuesta. Posibles: D4, E4, F4, D5, E5, F5, D6, E6, F6.",
    "Ronda 2: Salcedo, de 12 a 4 casillas. Declaración de Ochoa; Declaración de Salcedo. Posibles: B4, C4, B5, C5.",
    "Ronda 3: Toral, de 15 a 10 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B2, C2, B3, C3, B4, C4, B5, C5, B6, C6.",
    "Ronda 3: Mayoral, de 9 a 6 casillas. Declaración de Cuesta. Posibles: E4, F4, E5, F5, E6, F6.",
    "Ronda 4: Ochoa, de 6 a 4 casillas. Declaración de Toral. Posibles: D2, E2, D3, E3.",
    "Ronda 5: Mayoral, de 6 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F4, F5, F6.",
    "Ronda 6: Cuesta, de 10 a 1 casillas. Declaración de Cuesta; Solo este jugador puede ocupar la zona clave. Posibles: E4.",
    "Ronda 7: Ochoa, de 4 a 2 casillas. Fila y columna reservadas para Cuesta. Posibles: D2, D3.",
    "Ronda 7: Toral, de 10 a 4 casillas. Fila y columna reservadas para Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: B2, C2, B3, C3.",
    "Ronda 7: Mayoral, de 3 a 1 casillas. Declaración de Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: F6.",
    "Ronda 7: Salcedo, de 4 a 1 casillas. Declaración de Salcedo. Posibles: C5.",
    "Ronda 8: Ochoa, de 2 a 1 casillas. Declaración de Ochoa. Posibles: D3.",
    "Ronda 8: Toral, de 4 a 2 casillas. Declaración de Toral. Posibles: B2, B3.",
    "Ronda 9: Toral, de 2 a 1 casillas. Declaración de Toral. Posibles: B2."
  ]
},
{
  "numero": 23,
  "fecha": "2027-01-03",
  "tipo": "propia",
  "titulo": "El rechace del córner",
  "contacto": [
    "C5",
    "D5"
  ],
  "entradilla": "Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 68,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 15,
    "casilla": "A2"
  },
  "jugadores": [
    {
      "id": 7,
      "texto": "estaba pegado a Toral.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 7,
          "ref": 5
        }
      ]
    },
    {
      "id": 8,
      "texto": "no estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 8,
          "z": "campoPropio"
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba más a la derecha que Salcedo.",
      "declaracion": [
        {
          "t": "der",
          "j": 2,
          "ref": 8
        }
      ]
    },
    {
      "id": 15,
      "texto": "Estaba en A2. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 5,
      "texto": "estaba dos columnas a la derecha de Brito.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 5,
          "ref": 2,
          "d": 2
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba una fila por detrás de Salcedo.",
      "declaracion": [
        {
          "t": "filas",
          "j": 3,
          "ref": 8,
          "d": 1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 3791,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 15 casillas. Declaración de Brito; Declaración de Toral; Fila y columna reservadas para Ibarra. Posibles: B1, C1, D1, B3, C3, D3, B4, C4, D4, B5, C5, D5, B6, C6, D6.",
    "Ronda 1: Quintana, de 36 a 20 casillas. Declaración de Quintana; Fila y columna reservadas para Ibarra. Posibles: B3, C3, D3, E3, F3, B4, C4, D4, E4, F4, B5, C5, D5, E5, F5, B6, C6, D6, E6, F6.",
    "Ronda 1: Toral, de 36 a 20 casillas. Declaración de Toral; Fila y columna reservadas para Ibarra. Posibles: C1, D1, E1, F1, C3, D3, E3, F3, C4, D4, E4, F4, C5, D5, E5, F5, C6, D6, E6, F6.",
    "Ronda 1: Vidal, de 36 a 25 casillas. Fila y columna reservadas para Ibarra. Posibles: B1, C1, D1, E1, F1, B3, C3, D3, E3, F3, B4, C4, D4, E4, F4, B5, C5, D5, E5, F5, B6, C6, D6, E6, F6.",
    "Ronda 1: Salcedo, de 36 a 8 casillas. Declaración de Salcedo; Declaración de Brito; Fila y columna reservadas para Ibarra. Posibles: B1, C1, D1, E1, B3, C3, D3, E3.",
    "Ronda 2: Brito, de 15 a 10 casillas. Declaración de Brito. Posibles: C1, D1, C3, D3, C4, D4, C5, D5, C6, D6.",
    "Ronda 2: Quintana, de 20 a 5 casillas. Declaración de Quintana. Posibles: B4, C4, D4, E4, F4.",
    "Ronda 2: Toral, de 20 a 12 casillas. Declaración de Vidal; Declaración de Toral. Posibles: D3, E3, F3, D4, E4, F4, D5, E5, F5, D6, E6, F6.",
    "Ronda 2: Vidal, de 25 a 20 casillas. Declaración de Vidal. Posibles: B3, C3, D3, E3, F3, B4, C4, D4, E4, F4, B5, C5, D5, E5, F5, B6, C6, D6, E6, F6.",
    "Ronda 2: Salcedo, de 8 a 2 casillas. Declaración de Brito; Declaración de Quintana. Posibles: B3, C3.",
    "Ronda 3: Brito, de 10 a 2 casillas. Declaración de Brito; Fila y columna reservadas para Quintana; Filas o columnas reservadas por otros compañeros. Posibles: C1, D1.",
    "Ronda 3: Toral, de 12 a 4 casillas. Declaración de Toral; Fila y columna reservadas para Quintana; Fila y columna reservadas para Salcedo. Posibles: E5, F5, E6, F6.",
    "Ronda 3: Vidal, de 20 a 8 casillas. Declaración de Vidal; Fila y columna reservadas para Quintana; Fila y columna reservadas para Salcedo. Posibles: C5, D5, E5, F5, C6, D6, E6, F6.",
    "Ronda 4: Vidal, de 8 a 1 casillas. Declaración de Vidal; Solo este jugador puede ocupar la zona clave. Posibles: D5.",
    "Ronda 5: Brito, de 2 a 1 casillas. Fila y columna reservadas para Vidal. Posibles: C1.",
    "Ronda 5: Quintana, de 5 a 2 casillas. Fila y columna reservadas para Vidal; Filas o columnas reservadas por otros compañeros. Posibles: E4, F4.",
    "Ronda 5: Toral, de 4 a 1 casillas. Declaración de Vidal. Posibles: E6.",
    "Ronda 5: Salcedo, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B3.",
    "Ronda 6: Quintana, de 2 a 1 casillas. Fila y columna reservadas para Toral. Posibles: F4."
  ]
},
{
  "numero": 24,
  "fecha": "2027-01-04",
  "tipo": "marca",
  "titulo": "Solo en el segundo palo",
  "contacto": [
    "D5",
    "E5"
  ],
  "entradilla": "El delantero remata solo. Su marca correspondía al compañero situado en D5 o E5.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 70,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 9,
    "casilla": "D6"
  },
  "jugadores": [
    {
      "id": 11,
      "texto": "estaba dos columnas a la izquierda de Lozano.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 11,
          "ref": 9,
          "d": -2
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba dos columnas a la izquierda de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 15,
          "ref": 5,
          "d": -2
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba dos filas por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 10,
          "ref": 5,
          "d": 2
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba una fila por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 7,
          "ref": 5,
          "d": 1
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba una fila por detrás de Arnáiz.",
      "declaracion": [
        {
          "t": "filas",
          "j": 5,
          "ref": 11,
          "d": 1
        }
      ]
    },
    {
      "id": 9,
      "texto": "Estaba en D6. Se ve en la imagen.",
      "declaracion": []
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 3804,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Toral, de 36 a 9 casillas. Declaración de Ibarra; Declaración de Requena; Declaración de Toral; Fila y columna reservadas para Lozano. Posibles: C2, E2, F2, C3, E3, F3, C4, E4, F4.",
    "Ronda 1: Vidal, de 36 a 20 casillas. Declaración de Vidal; Fila y columna reservadas para Lozano. Posibles: A2, B2, C2, E2, F2, A3, B3, C3, E3, F3, A4, B4, C4, E4, F4, A5, B5, C5, E5, F5.",
    "Ronda 1: Requena, de 36 a 15 casillas. Declaración de Requena; Fila y columna reservadas para Lozano. Posibles: A3, B3, C3, E3, F3, A4, B4, C4, E4, F4, A5, B5, C5, E5, F5.",
    "Ronda 1: Arnáiz, de 36 a 5 casillas. Declaración de Arnáiz. Posibles: B1, B2, B3, B4, B5.",
    "Ronda 1: Ibarra, de 36 a 15 casillas. Declaración de Ibarra; Fila y columna reservadas para Lozano. Posibles: A1, B1, C1, A2, B2, C2, A3, B3, C3, A4, B4, C4, A5, B5, C5.",
    "Ronda 2: Toral, de 9 a 4 casillas. Declaración de Ibarra; Declaración de Requena. Posibles: C2, E2, C3, E3.",
    "Ronda 2: Vidal, de 20 a 12 casillas. Declaración de Vidal; Fila y columna reservadas para Arnáiz. Posibles: A3, C3, E3, F3, A4, C4, E4, F4, A5, C5, E5, F5.",
    "Ronda 2: Requena, de 15 a 8 casillas. Declaración de Requena; Fila y columna reservadas para Arnáiz. Posibles: A4, C4, E4, F4, A5, C5, E5, F5.",
    "Ronda 2: Arnáiz, de 5 a 3 casillas. Declaración de Toral. Posibles: B1, B2, B3.",
    "Ronda 2: Ibarra, de 15 a 10 casillas. Declaración de Ibarra. Posibles: A1, C1, A2, C2, A3, C3, A4, C4, A5, C5.",
    "Ronda 3: Vidal, de 12 a 8 casillas. Declaración de Vidal. Posibles: A3, C3, E3, F3, A4, C4, E4, F4.",
    "Ronda 3: Arnáiz, de 3 a 2 casillas. Declaración de Toral. Posibles: B1, B2.",
    "Ronda 4: Requena, de 8 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: E5.",
    "Ronda 5: Toral, de 4 a 1 casillas. Declaración de Requena. Posibles: C3.",
    "Ronda 5: Vidal, de 8 a 2 casillas. Fila y columna reservadas para Requena; Filas o columnas reservadas por otros compañeros. Posibles: F3, F4.",
    "Ronda 5: Ibarra, de 10 a 4 casillas. Fila y columna reservadas para Requena; Filas o columnas reservadas por otros compañeros. Posibles: A1, A2, A3, A4.",
    "Ronda 6: Vidal, de 2 a 1 casillas. Declaración de Vidal. Posibles: F4.",
    "Ronda 6: Arnáiz, de 2 a 1 casillas. Declaración de Toral. Posibles: B2.",
    "Ronda 6: Ibarra, de 4 a 2 casillas. Declaración de Ibarra; Filas o columnas reservadas por otros compañeros. Posibles: A1, A2.",
    "Ronda 7: Ibarra, de 2 a 1 casillas. Fila y columna reservadas para Arnáiz. Posibles: A1."
  ]
},
{
  "numero": 25,
  "fecha": "2027-01-05",
  "tipo": "perdida",
  "titulo": "Una salida demasiado alegre",
  "contacto": [
    "C3",
    "D4"
  ],
  "entradilla": "Nos roban el balón en C3 o D4 y nos sorprenden a la contra. Quien estaba allí lo perdió.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 65,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 5,
    "casilla": "E5"
  },
  "jugadores": [
    {
      "id": 2,
      "texto": "estaba dos filas por delante de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 2,
          "ref": 5,
          "d": -2
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba dos columnas a la izquierda de Cuesta.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 9,
          "ref": 4,
          "d": -2
        }
      ]
    },
    {
      "id": 6,
      "texto": "estaba en la banda derecha.",
      "declaracion": [
        {
          "t": "zona",
          "j": 6,
          "z": "bandaDer"
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba una fila por detrás de Lozano.",
      "declaracion": [
        {
          "t": "filas",
          "j": 4,
          "ref": 9,
          "d": 1
        }
      ]
    },
    {
      "id": 5,
      "texto": "Estaba en E5. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 1,
      "texto": "estaba dos filas por detrás de Mayoral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 6,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 4097,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 15 casillas. Declaración de Ochoa; Fila y columna reservadas para Toral. Posibles: A3, B3, C3, D3, F3, A4, B4, C4, D4, F4, A6, B6, C6, D6, F6.",
    "Ronda 1: Brito, de 36 a 5 casillas. Declaración de Brito. Posibles: A3, B3, C3, D3, F3.",
    "Ronda 1: Cuesta, de 36 a 12 casillas. Declaración de Lozano; Declaración de Cuesta; Fila y columna reservadas para Toral. Posibles: C2, D2, F2, C3, D3, F3, C4, D4, F4, C6, D6, F6.",
    "Ronda 1: Mayoral, de 36 a 4 casillas. Declaración de Mayoral; Declaración de Ochoa. Posibles: F1, F2, F3, F4.",
    "Ronda 1: Lozano, de 36 a 16 casillas. Declaración de Lozano; Declaración de Cuesta; Fila y columna reservadas para Toral. Posibles: A1, B1, C1, D1, A2, B2, C2, D2, A3, B3, C3, D3, A4, B4, C4, D4.",
    "Ronda 2: Ochoa, de 15 a 8 casillas. Declaración de Ochoa; Fila y columna reservadas para Brito. Posibles: A4, B4, C4, D4, A6, B6, C6, D6.",
    "Ronda 2: Brito, de 5 a 4 casillas. Fila y columna reservadas para Mayoral. Posibles: A3, B3, C3, D3.",
    "Ronda 2: Cuesta, de 12 a 4 casillas. Declaración de Cuesta; Fila y columna reservadas para Brito; Fila y columna reservadas para Mayoral. Posibles: C2, D2, C4, D4.",
    "Ronda 2: Mayoral, de 4 a 3 casillas. Declaración de Ochoa. Posibles: F1, F2, F4.",
    "Ronda 2: Lozano, de 16 a 6 casillas. Declaración de Lozano; Declaración de Cuesta; Fila y columna reservadas para Brito. Posibles: A1, B1, D1, A2, B2, D2.",
    "Ronda 3: Ochoa, de 8 a 4 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A6, B6, C6, D6.",
    "Ronda 3: Cuesta, de 4 a 2 casillas. Declaración de Cuesta. Posibles: C2, D2.",
    "Ronda 3: Mayoral, de 3 a 2 casillas. Declaración de Ochoa. Posibles: F2, F4.",
    "Ronda 3: Lozano, de 6 a 2 casillas. Declaración de Lozano; Declaración de Cuesta. Posibles: A1, B1.",
    "Ronda 4: Brito, de 4 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C3.",
    "Ronda 4: Mayoral, de 2 a 1 casillas. Declaración de Ochoa. Posibles: F4.",
    "Ronda 5: Ochoa, de 4 a 2 casillas. Fila y columna reservadas para Brito; Filas o columnas reservadas por otros compañeros. Posibles: A6, B6.",
    "Ronda 5: Cuesta, de 2 a 1 casillas. Fila y columna reservadas para Brito. Posibles: D2.",
    "Ronda 6: Lozano, de 2 a 1 casillas. Declaración de Lozano. Posibles: B1.",
    "Ronda 7: Ochoa, de 2 a 1 casillas. Fila y columna reservadas para Lozano. Posibles: A6."
  ]
},
{
  "numero": 26,
  "fecha": "2027-01-06",
  "tipo": "centro",
  "titulo": "El centro que nadie tapó",
  "contacto": [
    "F3",
    "F4"
  ],
  "entradilla": "El extremo centra desde F3 o F4. Quien estaba allí tenía que salir a presionarlo.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 48,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 2,
    "casilla": "A2"
  },
  "jugadores": [
    {
      "id": 2,
      "texto": "Estaba en A2. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 6,
      "texto": "estaba pegado a Brito.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 6,
          "ref": 2
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba dos filas por delante de Ochoa.",
      "declaracion": [
        {
          "t": "filas",
          "j": 15,
          "ref": 1,
          "d": -2
        }
      ]
    },
    {
      "id": 7,
      "texto": "no estaba en la banda derecha.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 7,
          "z": "bandaDer"
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba una columna a la derecha de Mayoral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 1,
          "ref": 6,
          "d": 1
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba una columna a la derecha de Ochoa; además, estaba una fila por detrás de Ochoa.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 3,
          "ref": 1,
          "d": 1
        },
        {
          "t": "filas",
          "j": 3,
          "ref": 1,
          "d": 1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 4111,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 12 casillas. Declaración de Ibarra; Declaración de Ochoa; Declaración de Quintana. Posibles: B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5.",
    "Ronda 1: Quintana, de 36 a 20 casillas. Declaración de Quintana; Fila y columna reservadas para Brito. Posibles: B3, C3, D3, E3, F3, B4, C4, D4, E4, F4, B5, C5, D5, E5, F5, B6, C6, D6, E6, F6.",
    "Ronda 1: Mayoral, de 36 a 2 casillas. Declaración de Mayoral. Posibles: B1, B3.",
    "Ronda 1: Vidal, de 36 a 20 casillas. Declaración de Vidal; Fila y columna reservadas para Brito. Posibles: B1, C1, D1, E1, B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5, B6, C6, D6, E6.",
    "Ronda 1: Ibarra, de 36 a 15 casillas. Declaración de Ibarra; Fila y columna reservadas para Brito. Posibles: B1, C1, D1, E1, F1, B3, C3, D3, E3, F3, B4, C4, D4, E4, F4.",
    "Ronda 2: Ochoa, de 12 a 2 casillas. Declaración de Ibarra; Declaración de Ochoa. Posibles: C3, C5.",
    "Ronda 2: Quintana, de 20 a 12 casillas. Declaración de Quintana. Posibles: C4, D4, E4, F4, C5, D5, E5, F5, C6, D6, E6, F6.",
    "Ronda 2: Vidal, de 20 a 15 casillas. Fila y columna reservadas para Mayoral. Posibles: C1, D1, E1, C3, D3, E3, C4, D4, E4, C5, D5, E5, C6, D6, E6.",
    "Ronda 2: Ibarra, de 15 a 8 casillas. Declaración de Ibarra; Fila y columna reservadas para Mayoral. Posibles: C1, D1, E1, F1, C3, D3, E3, F3.",
    "Ronda 3: Ochoa, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: C5.",
    "Ronda 3: Quintana, de 12 a 2 casillas. Declaración de Quintana. Posibles: D4, D6.",
    "Ronda 3: Vidal, de 15 a 4 casillas. Fila y columna reservadas para Ochoa; Filas o columnas reservadas por otros compañeros. Posibles: D4, E4, D6, E6.",
    "Ronda 3: Ibarra, de 8 a 6 casillas. Declaración de Ibarra. Posibles: D1, E1, F1, D3, E3, F3.",
    "Ronda 4: Quintana, de 2 a 1 casillas. Declaración de Quintana. Posibles: D6.",
    "Ronda 4: Vidal, de 4 a 2 casillas. Fila y columna reservadas para Quintana. Posibles: E4, E6.",
    "Ronda 4: Ibarra, de 6 a 1 casillas. Declaración de Ibarra; Fila y columna reservadas para Quintana; Filas o columnas reservadas por otros compañeros. Posibles: F3.",
    "Ronda 5: Mayoral, de 2 a 1 casillas. Fila y columna reservadas para Ibarra. Posibles: B1.",
    "Ronda 5: Vidal, de 2 a 1 casillas. Fila y columna reservadas para Quintana. Posibles: E4."
  ]
},
{
  "numero": 27,
  "fecha": "2027-01-07",
  "tipo": "fuera",
  "titulo": "Un paso de más",
  "contacto": [
    "B5",
    "C5"
  ],
  "entradilla": "La cámara de la línea señala B5 o C5: allí quedó quien habilitó al delantero.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 69,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 15,
    "casilla": "C6"
  },
  "jugadores": [
    {
      "id": 15,
      "texto": "Estaba en C6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 1,
      "texto": "estaba una fila por delante de Mayoral; además, estaba más a la derecha que Requena.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 6,
          "d": -1
        },
        {
          "t": "der",
          "j": 1,
          "ref": 10
        }
      ]
    },
    {
      "id": 6,
      "texto": "no estaba en nuestra área.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 6,
          "z": "area"
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba pegado a Requena.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 7,
          "ref": 10
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba más a la derecha que Vidal.",
      "declaracion": [
        {
          "t": "der",
          "j": 10,
          "ref": 7
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba una fila por detrás de Requena.",
      "declaracion": [
        {
          "t": "filas",
          "j": 4,
          "ref": 10,
          "d": 1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 4944,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 20 casillas. Declaración de Ochoa; Fila y columna reservadas para Ibarra. Posibles: B1, D1, E1, F1, B2, D2, E2, F2, B3, D3, E3, F3, B4, D4, E4, F4, B5, D5, E5, F5.",
    "Ronda 1: Cuesta, de 36 a 20 casillas. Declaración de Cuesta; Fila y columna reservadas para Ibarra. Posibles: A2, B2, D2, E2, F2, A3, B3, D3, E3, F3, A4, B4, D4, E4, F4, A5, B5, D5, E5, F5.",
    "Ronda 1: Mayoral, de 36 a 17 casillas. Declaración de Ochoa; Declaración de Mayoral; Fila y columna reservadas para Ibarra. Posibles: A2, B2, D2, E2, F2, A3, B3, D3, E3, F3, A4, B4, D4, E4, F4, A5, F5.",
    "Ronda 1: Vidal, de 36 a 20 casillas. Declaración de Requena; Fila y columna reservadas para Ibarra. Posibles: A1, B1, D1, E1, A2, B2, D2, E2, A3, B3, D3, E3, A4, B4, D4, E4, A5, B5, D5, E5.",
    "Ronda 1: Requena, de 36 a 15 casillas. Declaración de Ochoa; Declaración de Requena; Declaración de Cuesta; Fila y columna reservadas para Ibarra. Posibles: B1, D1, E1, B2, D2, E2, B3, D3, E3, B4, D4, E4, B5, D5, E5.",
    "Ronda 2: Ochoa, de 20 a 12 casillas. Declaración de Ochoa. Posibles: D1, E1, F1, D2, E2, F2, D3, E3, F3, D4, E4, F4.",
    "Ronda 2: Vidal, de 20 a 10 casillas. Declaración de Vidal; Declaración de Requena. Posibles: A1, D1, A2, D2, A3, D3, A4, D4, A5, D5.",
    "Ronda 2: Requena, de 15 a 12 casillas. Declaración de Cuesta. Posibles: B1, D1, E1, B2, D2, E2, B3, D3, E3, B4, D4, E4.",
    "Ronda 3: Cuesta, de 20 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: B5.",
    "Ronda 3: Requena, de 12 a 8 casillas. Declaración de Vidal. Posibles: B1, E1, B2, E2, B3, E3, B4, E4.",
    "Ronda 4: Ochoa, de 12 a 8 casillas. Filas o columnas reservadas por otros compañeros. Posibles: D1, F1, D2, F2, D3, F3, D4, F4.",
    "Ronda 4: Mayoral, de 17 a 9 casillas. Fila y columna reservadas para Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: A2, D2, F2, A3, D3, F3, A4, D4, F4.",
    "Ronda 4: Vidal, de 10 a 8 casillas. Fila y columna reservadas para Cuesta. Posibles: A1, D1, A2, D2, A3, D3, A4, D4.",
    "Ronda 4: Requena, de 8 a 1 casillas. Declaración de Cuesta. Posibles: E4.",
    "Ronda 5: Ochoa, de 8 a 3 casillas. Declaración de Ochoa. Posibles: F1, F2, F3.",
    "Ronda 5: Mayoral, de 9 a 6 casillas. Fila y columna reservadas para Requena. Posibles: A2, D2, F2, A3, D3, F3.",
    "Ronda 5: Vidal, de 8 a 1 casillas. Declaración de Vidal. Posibles: D3.",
    "Ronda 6: Ochoa, de 3 a 1 casillas. Declaración de Ochoa; Filas o columnas reservadas por otros compañeros. Posibles: F1.",
    "Ronda 6: Mayoral, de 6 a 1 casillas. Declaración de Ochoa; Fila y columna reservadas para Vidal. Posibles: A2."
  ]
},
{
  "numero": 28,
  "fecha": "2027-01-08",
  "tipo": "salida",
  "titulo": "El hueco a la espalda",
  "contacto": [
    "D4",
    "E4"
  ],
  "entradilla": "Una salida a destiempo desde D4 o E4 deja libre el camino del gol. Busca a quien estaba allí.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 38,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 9,
    "casilla": "A5"
  },
  "jugadores": [
    {
      "id": 7,
      "texto": "estaba dos columnas a la derecha de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 5,
          "d": 2
        }
      ]
    },
    {
      "id": 9,
      "texto": "Estaba en A5. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 10,
      "texto": "estaba una fila por delante de Brito.",
      "declaracion": [
        {
          "t": "filas",
          "j": 10,
          "ref": 2,
          "d": -1
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba pegado a Cuesta; además, no estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 5,
          "ref": 4
        },
        {
          "t": "noZona",
          "j": 5,
          "z": "campoPropio"
        }
      ]
    },
    {
      "id": 4,
      "texto": "no estaba en el círculo central.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 4,
          "z": "circulo"
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba una columna a la izquierda de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 2,
          "ref": 5,
          "d": -1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 5156,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 16 casillas. Declaración de Requena; Declaración de Brito; Fila y columna reservadas para Lozano. Posibles: B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4, B6, C6, D6, E6.",
    "Ronda 1: Cuesta, de 36 a 21 casillas. Declaración de Cuesta; Fila y columna reservadas para Lozano. Posibles: B1, C1, D1, E1, F1, B2, C2, D2, E2, F2, B3, E3, F3, B4, E4, F4, B6, C6, D6, E6, F6.",
    "Ronda 1: Toral, de 36 a 9 casillas. Declaración de Vidal; Declaración de Toral; Declaración de Brito. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3.",
    "Ronda 1: Vidal, de 36 a 20 casillas. Declaración de Vidal; Fila y columna reservadas para Lozano. Posibles: C1, D1, E1, F1, C2, D2, E2, F2, C3, D3, E3, F3, C4, D4, E4, F4, C6, D6, E6, F6.",
    "Ronda 1: Requena, de 36 a 20 casillas. Declaración de Requena; Fila y columna reservadas para Lozano. Posibles: B1, C1, D1, E1, F1, B2, C2, D2, E2, F2, B3, C3, D3, E3, F3, B4, C4, D4, E4, F4.",
    "Ronda 2: Brito, de 16 a 6 casillas. Declaración de Requena; Declaración de Brito. Posibles: B2, C2, B3, C3, B4, C4.",
    "Ronda 2: Cuesta, de 21 a 12 casillas. Declaración de Toral. Posibles: B1, C1, D1, E1, B2, C2, D2, E2, B3, E3, B4, E4.",
    "Ronda 2: Toral, de 9 a 6 casillas. Declaración de Brito. Posibles: C1, D1, C2, D2, C3, D3.",
    "Ronda 2: Vidal, de 20 a 15 casillas. Declaración de Vidal. Posibles: D1, E1, F1, D2, E2, F2, D3, E3, F3, D4, E4, F4, D6, E6, F6.",
    "Ronda 2: Requena, de 20 a 15 casillas. Declaración de Requena. Posibles: B1, C1, D1, E1, F1, B2, C2, D2, E2, F2, B3, C3, D3, E3, F3.",
    "Ronda 3: Vidal, de 15 a 2 casillas. Declaración de Vidal; Filas o columnas reservadas por otros compañeros. Posibles: E6, F6.",
    "Ronda 4: Cuesta, de 12 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: E4.",
    "Ronda 5: Brito, de 6 a 4 casillas. Fila y columna reservadas para Cuesta. Posibles: B2, C2, B3, C3.",
    "Ronda 5: Toral, de 6 a 1 casillas. Declaración de Toral. Posibles: D3.",
    "Ronda 5: Vidal, de 2 a 1 casillas. Fila y columna reservadas para Cuesta. Posibles: F6.",
    "Ronda 5: Requena, de 15 a 9 casillas. Fila y columna reservadas para Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3.",
    "Ronda 6: Brito, de 4 a 1 casillas. Declaración de Brito. Posibles: C2.",
    "Ronda 6: Requena, de 9 a 2 casillas. Declaración de Requena; Fila y columna reservadas para Toral; Filas o columnas reservadas por otros compañeros. Posibles: B1, C1.",
    "Ronda 7: Requena, de 2 a 1 casillas. Declaración de Requena. Posibles: B1."
  ]
},
{
  "numero": 29,
  "fecha": "2027-01-09",
  "tipo": "propia",
  "titulo": "El rechace del córner",
  "contacto": [
    "C5",
    "D5"
  ],
  "entradilla": "Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 53,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 10,
    "casilla": "D6"
  },
  "jugadores": [
    {
      "id": 6,
      "texto": "estaba pegado a Vidal.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 6,
          "ref": 7
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba dos filas por detrás de Mayoral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 9,
          "ref": 6,
          "d": 2
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba más a la izquierda que Cuesta.",
      "declaracion": [
        {
          "t": "izq",
          "j": 5,
          "ref": 4
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba dos columnas a la derecha de Requena.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 10,
          "d": 2
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba una fila por detrás de Mayoral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 4,
          "ref": 6,
          "d": 1
        }
      ]
    },
    {
      "id": 10,
      "texto": "Estaba en D6. Se ve en la imagen.",
      "declaracion": []
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 6217,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Cuesta, de 36 a 16 casillas. Declaración de Toral; Declaración de Cuesta; Fila y columna reservadas para Requena. Posibles: B2, C2, E2, F2, B3, C3, E3, F3, B4, C4, E4, F4, B5, C5, E5, F5.",
    "Ronda 1: Toral, de 36 a 20 casillas. Declaración de Toral; Fila y columna reservadas para Requena. Posibles: A1, B1, C1, E1, A2, B2, C2, E2, A3, B3, C3, E3, A4, B4, C4, E4, A5, B5, C5, E5.",
    "Ronda 1: Mayoral, de 36 a 20 casillas. Declaración de Lozano; Fila y columna reservadas para Requena. Posibles: A1, B1, C1, E1, F1, A2, B2, C2, E2, F2, A3, B3, C3, E3, F3, A4, B4, C4, E4, F4.",
    "Ronda 1: Vidal, de 36 a 5 casillas. Declaración de Vidal. Posibles: F1, F2, F3, F4, F5.",
    "Ronda 1: Lozano, de 36 a 15 casillas. Declaración de Lozano; Fila y columna reservadas para Requena. Posibles: A3, B3, C3, E3, F3, A4, B4, C4, E4, F4, A5, B5, C5, E5, F5.",
    "Ronda 2: Cuesta, de 16 a 12 casillas. Fila y columna reservadas para Vidal. Posibles: B2, C2, E2, B3, C3, E3, B4, C4, E4, B5, C5, E5.",
    "Ronda 2: Mayoral, de 20 a 3 casillas. Declaración de Mayoral; Declaración de Lozano. Posibles: E1, E2, E3.",
    "Ronda 2: Lozano, de 15 a 12 casillas. Fila y columna reservadas para Vidal. Posibles: A3, B3, C3, E3, A4, B4, C4, E4, A5, B5, C5, E5.",
    "Ronda 3: Cuesta, de 12 a 6 casillas. Declaración de Cuesta. Posibles: B2, C2, B3, C3, B4, C4.",
    "Ronda 3: Toral, de 20 a 15 casillas. Declaración de Toral. Posibles: A1, B1, C1, A2, B2, C2, A3, B3, C3, A4, B4, C4, A5, B5, C5.",
    "Ronda 3: Vidal, de 5 a 4 casillas. Declaración de Mayoral. Posibles: F1, F2, F3, F4.",
    "Ronda 3: Lozano, de 12 a 9 casillas. Declaración de Lozano. Posibles: A3, B3, C3, A4, B4, C4, A5, B5, C5.",
    "Ronda 4: Toral, de 15 a 10 casillas. Declaración de Toral. Posibles: A1, B1, A2, B2, A3, B3, A4, B4, A5, B5.",
    "Ronda 5: Lozano, de 9 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 6: Cuesta, de 6 a 3 casillas. Fila y columna reservadas para Lozano. Posibles: B2, B3, B4.",
    "Ronda 6: Toral, de 10 a 4 casillas. Fila y columna reservadas para Lozano; Filas o columnas reservadas por otros compañeros. Posibles: A1, A2, A3, A4.",
    "Ronda 6: Mayoral, de 3 a 1 casillas. Declaración de Lozano. Posibles: E3.",
    "Ronda 7: Cuesta, de 3 a 1 casillas. Declaración de Cuesta. Posibles: B4.",
    "Ronda 7: Toral, de 4 a 3 casillas. Fila y columna reservadas para Mayoral. Posibles: A1, A2, A4.",
    "Ronda 7: Vidal, de 4 a 2 casillas. Declaración de Mayoral. Posibles: F2, F4.",
    "Ronda 8: Toral, de 3 a 1 casillas. Declaración de Toral; Filas o columnas reservadas por otros compañeros. Posibles: A1.",
    "Ronda 8: Vidal, de 2 a 1 casillas. Fila y columna reservadas para Cuesta. Posibles: F2."
  ]
},
{
  "numero": 30,
  "fecha": "2027-01-10",
  "tipo": "marca",
  "titulo": "Solo en el segundo palo",
  "contacto": [
    "D5",
    "E5"
  ],
  "entradilla": "El delantero remata solo. Su marca correspondía al compañero situado en D5 o E5.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 64,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 4,
    "casilla": "C1"
  },
  "jugadores": [
    {
      "id": 4,
      "texto": "Estaba en C1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 1,
      "texto": "estaba una fila por delante de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 5,
          "d": -1
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba más a la derecha que Quintana.",
      "declaracion": [
        {
          "t": "der",
          "j": 2,
          "ref": 3
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba más a la derecha que Ochoa.",
      "declaracion": [
        {
          "t": "der",
          "j": 7,
          "ref": 1
        }
      ]
    },
    {
      "id": 3,
      "texto": "no estaba en nuestra área; además, estaba dos columnas a la izquierda de Toral.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 3,
          "z": "area"
        },
        {
          "t": "columnas",
          "j": 3,
          "ref": 5,
          "d": -2
        }
      ]
    },
    {
      "id": 5,
      "texto": "no estaba en el círculo central; además, estaba una fila por delante de Quintana.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 5,
          "z": "circulo"
        },
        {
          "t": "filas",
          "j": 5,
          "ref": 3,
          "d": -1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 7516,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 16 casillas. Declaración de Ochoa; Declaración de Vidal; Fila y columna reservadas para Cuesta. Posibles: A2, B2, D2, E2, A3, B3, D3, E3, A4, B4, D4, E4, A5, B5, D5, E5.",
    "Ronda 1: Brito, de 36 a 20 casillas. Declaración de Brito; Fila y columna reservadas para Cuesta. Posibles: B2, D2, E2, F2, B3, D3, E3, F3, B4, D4, E4, F4, B5, D5, E5, F5, B6, D6, E6, F6.",
    "Ronda 1: Quintana, de 36 a 11 casillas. Declaración de Brito; Declaración de Quintana; Declaración de Toral; Fila y columna reservadas para Cuesta. Posibles: A2, B2, D2, A3, B3, D3, A4, B4, D4, A5, A6.",
    "Ronda 1: Toral, de 36 a 10 casillas. Declaración de Ochoa; Declaración de Quintana; Declaración de Toral; Fila y columna reservadas para Cuesta. Posibles: D2, E2, F2, E3, F3, E4, F4, D5, E5, F5.",
    "Ronda 1: Vidal, de 36 a 20 casillas. Declaración de Vidal; Fila y columna reservadas para Cuesta. Posibles: B2, D2, E2, F2, B3, D3, E3, F3, B4, D4, E4, F4, B5, D5, E5, F5, B6, D6, E6, F6.",
    "Ronda 2: Ochoa, de 16 a 12 casillas. Declaración de Ochoa. Posibles: A2, B2, D2, E2, A3, B3, D3, E3, A4, B4, D4, E4.",
    "Ronda 2: Quintana, de 11 a 4 casillas. Declaración de Quintana; Declaración de Toral. Posibles: B3, D3, B4, D4.",
    "Ronda 2: Toral, de 10 a 4 casillas. Declaración de Ochoa; Declaración de Quintana. Posibles: F3, F4, D5, F5.",
    "Ronda 3: Ochoa, de 12 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A2, A3, A4.",
    "Ronda 3: Brito, de 20 a 14 casillas. Declaración de Brito; Fila y columna reservadas para Toral. Posibles: D2, E2, F2, D3, E3, F3, D4, E4, F4, D5, E5, D6, E6, F6.",
    "Ronda 3: Quintana, de 4 a 2 casillas. Declaración de Toral. Posibles: B4, D4.",
    "Ronda 3: Toral, de 4 a 1 casillas. Declaración de Toral. Posibles: F3.",
    "Ronda 3: Vidal, de 20 a 19 casillas. Fila y columna reservadas para Toral. Posibles: B2, D2, E2, F2, B3, D3, E3, F3, B4, D4, E4, F4, B5, D5, E5, B6, D6, E6, F6.",
    "Ronda 4: Ochoa, de 3 a 1 casillas. Declaración de Ochoa. Posibles: A2.",
    "Ronda 4: Brito, de 14 a 4 casillas. Declaración de Brito; Fila y columna reservadas para Toral; Filas o columnas reservadas por otros compañeros. Posibles: D5, E5, D6, E6.",
    "Ronda 4: Quintana, de 2 a 1 casillas. Declaración de Quintana. Posibles: D4.",
    "Ronda 4: Vidal, de 19 a 6 casillas. Fila y columna reservadas para Quintana; Fila y columna reservadas para Toral; Filas o columnas reservadas por otros compañeros. Posibles: B5, D5, E5, B6, D6, E6.",
    "Ronda 5: Brito, de 4 a 2 casillas. Declaración de Brito. Posibles: E5, E6.",
    "Ronda 5: Vidal, de 6 a 2 casillas. Fila y columna reservadas para Quintana; Filas o columnas reservadas por otros compañeros. Posibles: B5, B6.",
    "Ronda 6: Brito, de 2 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: E5.",
    "Ronda 7: Vidal, de 2 a 1 casillas. Fila y columna reservadas para Brito. Posibles: B6."
  ]
},
{
  "numero": 31,
  "fecha": "2027-01-11",
  "tipo": "perdida",
  "titulo": "Una salida demasiado alegre",
  "contacto": [
    "C3",
    "D4"
  ],
  "entradilla": "Nos roban el balón en C3 o D4 y nos sorprenden a la contra. Quien estaba allí lo perdió.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 77,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 11,
    "casilla": "B6"
  },
  "jugadores": [
    {
      "id": 5,
      "texto": "estaba más a la izquierda que Lozano; además, estaba dos filas por delante de Cuesta.",
      "declaracion": [
        {
          "t": "izq",
          "j": 5,
          "ref": 9
        },
        {
          "t": "filas",
          "j": 5,
          "ref": 4,
          "d": -2
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba más a la izquierda que Quintana.",
      "declaracion": [
        {
          "t": "izq",
          "j": 2,
          "ref": 3
        }
      ]
    },
    {
      "id": 11,
      "texto": "Estaba en B6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 3,
      "texto": "estaba en el área rival.",
      "declaracion": [
        {
          "t": "zona",
          "j": 3,
          "z": "areaRival"
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba dos columnas a la izquierda de Quintana.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 9,
          "ref": 3,
          "d": -2
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba dos filas por delante de Arnáiz.",
      "declaracion": [
        {
          "t": "filas",
          "j": 4,
          "ref": 11,
          "d": -2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 7643,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 20 casillas. Declaración de Brito; Fila y columna reservadas para Arnáiz. Posibles: A1, C1, D1, E1, A2, C2, D2, E2, A3, C3, D3, E3, A4, C4, D4, E4, A5, C5, D5, E5.",
    "Ronda 1: Quintana, de 36 a 6 casillas. Declaración de Brito; Declaración de Quintana; Declaración de Lozano. Posibles: C1, D1, E1, C2, D2, E2.",
    "Ronda 1: Cuesta, de 36 a 5 casillas. Declaración de Toral; Declaración de Cuesta. Posibles: A4, C4, D4, E4, F4.",
    "Ronda 1: Toral, de 36 a 16 casillas. Declaración de Toral; Fila y columna reservadas para Arnáiz. Posibles: A1, C1, D1, E1, A2, C2, D2, E2, A3, C3, D3, E3, A4, C4, D4, E4.",
    "Ronda 1: Lozano, de 36 a 10 casillas. Declaración de Toral; Declaración de Lozano; Fila y columna reservadas para Arnáiz. Posibles: C1, D1, C2, D2, C3, D3, C4, D4, C5, D5.",
    "Ronda 2: Brito, de 20 a 12 casillas. Declaración de Brito; Fila y columna reservadas para Cuesta. Posibles: A1, C1, D1, A2, C2, D2, A3, C3, D3, A5, C5, D5.",
    "Ronda 2: Quintana, de 6 a 2 casillas. Declaración de Lozano. Posibles: E1, E2.",
    "Ronda 2: Cuesta, de 5 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F4.",
    "Ronda 2: Toral, de 16 a 2 casillas. Declaración de Toral. Posibles: A2, C2.",
    "Ronda 2: Lozano, de 10 a 4 casillas. Declaración de Lozano; Fila y columna reservadas para Cuesta. Posibles: C1, C2, C3, C5.",
    "Ronda 3: Brito, de 12 a 2 casillas. Fila y columna reservadas para Toral; Fila y columna reservadas para Lozano; Filas o columnas reservadas por otros compañeros. Posibles: D3, D5.",
    "Ronda 3: Quintana, de 2 a 1 casillas. Fila y columna reservadas para Toral. Posibles: E1.",
    "Ronda 3: Toral, de 2 a 1 casillas. Declaración de Toral. Posibles: A2.",
    "Ronda 3: Lozano, de 4 a 2 casillas. Declaración de Toral; Filas o columnas reservadas por otros compañeros. Posibles: C3, C5.",
    "Ronda 4: Lozano, de 2 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C3.",
    "Ronda 5: Brito, de 2 a 1 casillas. Fila y columna reservadas para Lozano. Posibles: D5."
  ]
},
{
  "numero": 32,
  "fecha": "2027-01-12",
  "tipo": "centro",
  "titulo": "El centro que nadie tapó",
  "contacto": [
    "F3",
    "F4"
  ],
  "entradilla": "El extremo centra desde F3 o F4. Quien estaba allí tenía que salir a presionarlo.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 68,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 11,
    "casilla": "C5"
  },
  "jugadores": [
    {
      "id": 6,
      "texto": "estaba dos filas por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 6,
          "ref": 5,
          "d": 2
        }
      ]
    },
    {
      "id": 11,
      "texto": "Estaba en C5. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 5,
      "texto": "estaba una columna a la derecha de Ibarra.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 5,
          "ref": 15,
          "d": 1
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba una fila por detrás de Toral; además, estaba más a la derecha que Arnáiz.",
      "declaracion": [
        {
          "t": "filas",
          "j": 15,
          "ref": 5,
          "d": 1
        },
        {
          "t": "der",
          "j": 15,
          "ref": 11
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba más a la izquierda que Brito.",
      "declaracion": [
        {
          "t": "izq",
          "j": 1,
          "ref": 2
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba en el campo rival.",
      "declaracion": [
        {
          "t": "zona",
          "j": 2,
          "z": "campoRival"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 8128,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 20 casillas. Declaración de Ochoa; Fila y columna reservadas para Arnáiz. Posibles: A1, B1, D1, E1, A2, B2, D2, E2, A3, B3, D3, E3, A4, B4, D4, E4, A6, B6, D6, E6.",
    "Ronda 1: Brito, de 36 a 12 casillas. Declaración de Ochoa; Declaración de Brito; Fila y columna reservadas para Arnáiz. Posibles: B1, D1, E1, F1, B2, D2, E2, F2, B3, D3, E3, F3.",
    "Ronda 1: Toral, de 36 a 16 casillas. Declaración de Mayoral; Declaración de Toral; Fila y columna reservadas para Arnáiz. Posibles: B1, D1, E1, F1, B2, D2, E2, F2, B3, D3, E3, F3, B4, D4, E4, F4.",
    "Ronda 1: Mayoral, de 36 a 15 casillas. Declaración de Mayoral; Fila y columna reservadas para Arnáiz. Posibles: A3, B3, D3, E3, F3, A4, B4, D4, E4, F4, A6, B6, D6, E6, F6.",
    "Ronda 1: Ibarra, de 36 a 8 casillas. Declaración de Toral; Declaración de Ibarra. Posibles: D2, E2, D3, E3, D4, E4, D6, E6.",
    "Ronda 2: Toral, de 16 a 4 casillas. Declaración de Mayoral; Declaración de Toral; Declaración de Ibarra. Posibles: E1, F1, E2, F2.",
    "Ronda 2: Ibarra, de 8 a 6 casillas. Declaración de Ibarra. Posibles: D2, E2, D3, E3, D4, E4.",
    "Ronda 3: Mayoral, de 15 a 10 casillas. Declaración de Mayoral. Posibles: A3, B3, D3, E3, F3, A4, B4, D4, E4, F4.",
    "Ronda 3: Ibarra, de 6 a 4 casillas. Declaración de Ibarra. Posibles: D2, E2, D3, E3.",
    "Ronda 4: Ochoa, de 20 a 4 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A6, B6, D6, E6.",
    "Ronda 4: Mayoral, de 10 a 5 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A4, B4, D4, E4, F4.",
    "Ronda 5: Toral, de 4 a 2 casillas. Declaración de Mayoral. Posibles: E2, F2.",
    "Ronda 6: Brito, de 12 a 4 casillas. Fila y columna reservadas para Toral; Filas o columnas reservadas por otros compañeros. Posibles: B1, D1, E1, F1.",
    "Ronda 6: Ibarra, de 4 a 2 casillas. Declaración de Toral. Posibles: D3, E3.",
    "Ronda 7: Mayoral, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: F4.",
    "Ronda 8: Ochoa, de 4 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A6.",
    "Ronda 8: Brito, de 4 a 1 casillas. Fila y columna reservadas para Mayoral; Filas o columnas reservadas por otros compañeros. Posibles: B1.",
    "Ronda 8: Toral, de 2 a 1 casillas. Declaración de Mayoral. Posibles: E2.",
    "Ronda 8: Ibarra, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: D3."
  ]
},
{
  "numero": 33,
  "fecha": "2027-01-13",
  "tipo": "fuera",
  "titulo": "Un paso de más",
  "contacto": [
    "B5",
    "C5"
  ],
  "entradilla": "La cámara de la línea señala B5 o C5: allí quedó quien habilitó al delantero.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 82,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 6,
    "casilla": "E4"
  },
  "jugadores": [
    {
      "id": 4,
      "texto": "no estaba en la banda izquierda.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 4,
          "z": "bandaIzq"
        }
      ]
    },
    {
      "id": 6,
      "texto": "Estaba en E4. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 7,
      "texto": "estaba dos columnas a la izquierda de Quintana; además, estaba pegado a Cuesta.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 3,
          "d": -2
        },
        {
          "t": "pegado",
          "j": 7,
          "ref": 4
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba en la banda derecha.",
      "declaracion": [
        {
          "t": "zona",
          "j": 10,
          "z": "bandaDer"
        }
      ]
    },
    {
      "id": 3,
      "texto": "estaba dos filas por delante de Ibarra.",
      "declaracion": [
        {
          "t": "filas",
          "j": 3,
          "ref": 15,
          "d": -2
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba más a la derecha que Vidal.",
      "declaracion": [
        {
          "t": "der",
          "j": 15,
          "ref": 7
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 8483,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Quintana, de 36 a 9 casillas. Declaración de Vidal; Declaración de Quintana; Fila y columna reservadas para Mayoral. Posibles: C1, D1, F1, C2, D2, F2, C3, D3, F3.",
    "Ronda 1: Cuesta, de 36 a 20 casillas. Declaración de Cuesta; Fila y columna reservadas para Mayoral. Posibles: B1, C1, D1, F1, B2, C2, D2, F2, B3, C3, D3, F3, B5, C5, D5, F5, B6, C6, D6, F6.",
    "Ronda 1: Vidal, de 36 a 20 casillas. Declaración de Vidal; Fila y columna reservadas para Mayoral. Posibles: A1, B1, C1, D1, A2, B2, C2, D2, A3, B3, C3, D3, A5, B5, C5, D5, A6, B6, C6, D6.",
    "Ronda 1: Requena, de 36 a 5 casillas. Declaración de Requena; Fila y columna reservadas para Mayoral. Posibles: F1, F2, F3, F5, F6.",
    "Ronda 1: Ibarra, de 36 a 12 casillas. Declaración de Quintana; Declaración de Ibarra; Fila y columna reservadas para Mayoral. Posibles: B3, C3, D3, F3, B5, C5, D5, F5, B6, C6, D6, F6.",
    "Ronda 2: Quintana, de 9 a 4 casillas. Declaración de Quintana; Fila y columna reservadas para Requena. Posibles: C1, D1, C3, D3.",
    "Ronda 2: Cuesta, de 20 a 15 casillas. Declaración de Vidal. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3, B5, C5, D5, B6, C6, D6.",
    "Ronda 2: Vidal, de 20 a 5 casillas. Declaración de Vidal; Filas o columnas reservadas por otros compañeros. Posibles: A1, A2, A3, A5, A6.",
    "Ronda 2: Ibarra, de 12 a 6 casillas. Declaración de Quintana; Fila y columna reservadas para Requena. Posibles: B3, C3, D3, B5, C5, D5.",
    "Ronda 3: Quintana, de 4 a 2 casillas. Declaración de Vidal. Posibles: C1, C3.",
    "Ronda 3: Cuesta, de 15 a 5 casillas. Declaración de Vidal. Posibles: B1, B2, B3, B5, B6.",
    "Ronda 4: Ibarra, de 6 a 2 casillas. Declaración de Quintana; Fila y columna reservadas para Cuesta. Posibles: D3, D5.",
    "Ronda 5: Cuesta, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: B5.",
    "Ronda 6: Quintana, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: C1.",
    "Ronda 6: Vidal, de 5 a 1 casillas. Declaración de Vidal. Posibles: A6.",
    "Ronda 6: Requena, de 5 a 2 casillas. Fila y columna reservadas para Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: F2, F6.",
    "Ronda 6: Ibarra, de 2 a 1 casillas. Fila y columna reservadas para Cuesta. Posibles: D3.",
    "Ronda 7: Requena, de 2 a 1 casillas. Fila y columna reservadas para Vidal. Posibles: F2."
  ]
},
{
  "numero": 34,
  "fecha": "2027-01-14",
  "tipo": "salida",
  "titulo": "El hueco a la espalda",
  "contacto": [
    "D4",
    "E4"
  ],
  "entradilla": "Una salida a destiempo desde D4 o E4 deja libre el camino del gol. Busca a quien estaba allí.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 54,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 9,
    "casilla": "C5"
  },
  "jugadores": [
    {
      "id": 4,
      "texto": "estaba dos columnas a la izquierda de Lozano.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 4,
          "ref": 9,
          "d": -2
        }
      ]
    },
    {
      "id": 8,
      "texto": "no estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 8,
          "z": "campoPropio"
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba una columna a la izquierda de Salcedo.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 1,
          "ref": 8,
          "d": -1
        }
      ]
    },
    {
      "id": 9,
      "texto": "Estaba en C5. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 7,
      "texto": "estaba más a la derecha que Ochoa.",
      "declaracion": [
        {
          "t": "der",
          "j": 7,
          "ref": 1
        }
      ]
    },
    {
      "id": 6,
      "texto": "estaba dos filas por delante de Cuesta.",
      "declaracion": [
        {
          "t": "filas",
          "j": 6,
          "ref": 4,
          "d": -2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 8703,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 20 casillas. Declaración de Ochoa; Fila y columna reservadas para Lozano. Posibles: A1, B1, D1, E1, A2, B2, D2, E2, A3, B3, D3, E3, A4, B4, D4, E4, A6, B6, D6, E6.",
    "Ronda 1: Cuesta, de 36 a 3 casillas. Declaración de Cuesta; Declaración de Mayoral. Posibles: A3, A4, A6.",
    "Ronda 1: Mayoral, de 36 a 20 casillas. Declaración de Mayoral; Fila y columna reservadas para Lozano. Posibles: A1, B1, D1, E1, F1, A2, B2, D2, E2, F2, A3, B3, D3, E3, F3, A4, B4, D4, E4, F4.",
    "Ronda 1: Vidal, de 36 a 20 casillas. Declaración de Vidal; Fila y columna reservadas para Lozano. Posibles: B1, D1, E1, F1, B2, D2, E2, F2, B3, D3, E3, F3, B4, D4, E4, F4, B6, D6, E6, F6.",
    "Ronda 1: Salcedo, de 36 a 12 casillas. Declaración de Salcedo; Declaración de Ochoa; Fila y columna reservadas para Lozano. Posibles: B1, D1, E1, F1, B2, D2, E2, F2, B3, D3, E3, F3.",
    "Ronda 2: Ochoa, de 20 a 10 casillas. Declaración de Ochoa; Fila y columna reservadas para Cuesta. Posibles: D1, E1, D2, E2, D3, E3, D4, E4, D6, E6.",
    "Ronda 2: Mayoral, de 20 a 12 casillas. Declaración de Mayoral. Posibles: B1, D1, E1, F1, B2, D2, E2, F2, B4, D4, E4, F4.",
    "Ronda 2: Salcedo, de 12 a 9 casillas. Declaración de Ochoa. Posibles: B1, E1, F1, B2, E2, F2, B3, E3, F3.",
    "Ronda 3: Vidal, de 20 a 10 casillas. Declaración de Vidal. Posibles: E1, F1, E2, F2, E3, F3, E4, F4, E6, F6.",
    "Ronda 3: Salcedo, de 9 a 6 casillas. Declaración de Ochoa. Posibles: E1, F1, E2, F2, E3, F3.",
    "Ronda 4: Ochoa, de 10 a 5 casillas. Filas o columnas reservadas por otros compañeros. Posibles: D1, D2, D3, D4, D6.",
    "Ronda 4: Mayoral, de 12 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B1, B2, B4.",
    "Ronda 5: Salcedo, de 6 a 3 casillas. Declaración de Ochoa. Posibles: E1, E2, E3.",
    "Ronda 6: Vidal, de 10 a 5 casillas. Fila y columna reservadas para Salcedo. Posibles: F1, F2, F3, F4, F6.",
    "Ronda 7: Ochoa, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: D4.",
    "Ronda 8: Cuesta, de 3 a 2 casillas. Fila y columna reservadas para Ochoa. Posibles: A3, A6.",
    "Ronda 8: Mayoral, de 3 a 2 casillas. Fila y columna reservadas para Ochoa. Posibles: B1, B2.",
    "Ronda 8: Vidal, de 5 a 4 casillas. Declaración de Vidal. Posibles: F1, F2, F3, F6.",
    "Ronda 9: Cuesta, de 2 a 1 casillas. Declaración de Mayoral. Posibles: A3.",
    "Ronda 9: Mayoral, de 2 a 1 casillas. Declaración de Mayoral. Posibles: B1.",
    "Ronda 10: Vidal, de 4 a 1 casillas. Fila y columna reservadas para Cuesta; Fila y columna reservadas para Mayoral; Filas o columnas reservadas por otros compañeros. Posibles: F6.",
    "Ronda 10: Salcedo, de 3 a 1 casillas. Fila y columna reservadas para Cuesta; Fila y columna reservadas para Mayoral. Posibles: E2."
  ]
},
{
  "numero": 35,
  "fecha": "2027-01-15",
  "tipo": "propia",
  "titulo": "El rechace del córner",
  "contacto": [
    "C5",
    "D5"
  ],
  "entradilla": "Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 58,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 8,
    "casilla": "F6"
  },
  "jugadores": [
    {
      "id": 4,
      "texto": "estaba en la banda izquierda.",
      "declaracion": [
        {
          "t": "zona",
          "j": 4,
          "z": "bandaIzq"
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba más a la izquierda que Vidal.",
      "declaracion": [
        {
          "t": "izq",
          "j": 15,
          "ref": 7
        }
      ]
    },
    {
      "id": 8,
      "texto": "Estaba en F6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 3,
      "texto": "estaba una columna a la derecha de Cuesta.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 3,
          "ref": 4,
          "d": 1
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba una fila por detrás de Cuesta; además, estaba más a la izquierda que Ochoa.",
      "declaracion": [
        {
          "t": "filas",
          "j": 7,
          "ref": 4,
          "d": 1
        },
        {
          "t": "izq",
          "j": 7,
          "ref": 1
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba dos filas por detrás de Vidal.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 7,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 8722,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 12 casillas. Declaración de Vidal; Declaración de Ochoa; Fila y columna reservadas para Salcedo. Posibles: B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5.",
    "Ronda 1: Quintana, de 36 a 20 casillas. Declaración de Quintana; Fila y columna reservadas para Salcedo. Posibles: B1, C1, D1, E1, B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5.",
    "Ronda 1: Cuesta, de 36 a 5 casillas. Declaración de Cuesta; Declaración de Vidal. Posibles: A1, A2, A3, A4, A5.",
    "Ronda 1: Vidal, de 36 a 12 casillas. Declaración de Ibarra; Declaración de Vidal; Declaración de Ochoa. Posibles: B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4.",
    "Ronda 1: Ibarra, de 36 a 25 casillas. Declaración de Ibarra; Fila y columna reservadas para Salcedo. Posibles: A1, B1, C1, D1, E1, A2, B2, C2, D2, E2, A3, B3, C3, D3, E3, A4, B4, C4, D4, E4, A5, B5, C5, D5, E5.",
    "Ronda 2: Ochoa, de 12 a 6 casillas. Declaración de Vidal; Declaración de Ochoa. Posibles: C4, D4, E4, C5, D5, E5.",
    "Ronda 2: Quintana, de 20 a 5 casillas. Declaración de Quintana. Posibles: B1, B2, B3, B4, B5.",
    "Ronda 2: Cuesta, de 5 a 3 casillas. Declaración de Vidal. Posibles: A1, A2, A3.",
    "Ronda 2: Vidal, de 12 a 6 casillas. Declaración de Vidal; Declaración de Ochoa. Posibles: B2, C2, D2, B3, C3, D3.",
    "Ronda 2: Ibarra, de 25 a 15 casillas. Declaración de Ibarra; Fila y columna reservadas para Cuesta. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3, B4, C4, D4, B5, C5, D5.",
    "Ronda 3: Ochoa, de 6 a 2 casillas. Filas o columnas reservadas por otros compañeros. Posibles: E4, E5.",
    "Ronda 3: Cuesta, de 3 a 2 casillas. Declaración de Vidal. Posibles: A1, A2.",
    "Ronda 3: Vidal, de 6 a 4 casillas. Declaración de Ibarra. Posibles: C2, D2, C3, D3.",
    "Ronda 3: Ibarra, de 15 a 5 casillas. Declaración de Ibarra; Fila y columna reservadas para Quintana. Posibles: C1, C2, C3, C4, C5.",
    "Ronda 4: Vidal, de 4 a 2 casillas. Declaración de Ibarra. Posibles: D2, D3.",
    "Ronda 4: Ibarra, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 5: Ochoa, de 2 a 1 casillas. Fila y columna reservadas para Ibarra. Posibles: E4.",
    "Ronda 5: Quintana, de 5 a 3 casillas. Fila y columna reservadas para Ibarra; Filas o columnas reservadas por otros compañeros. Posibles: B1, B2, B3.",
    "Ronda 6: Vidal, de 2 a 1 casillas. Declaración de Ochoa. Posibles: D2.",
    "Ronda 7: Quintana, de 3 a 1 casillas. Fila y columna reservadas para Vidal; Filas o columnas reservadas por otros compañeros. Posibles: B3.",
    "Ronda 7: Cuesta, de 2 a 1 casillas. Declaración de Vidal. Posibles: A1."
  ]
},
{
  "numero": 36,
  "fecha": "2027-01-16",
  "tipo": "marca",
  "titulo": "Solo en el segundo palo",
  "contacto": [
    "D5",
    "E5"
  ],
  "entradilla": "El delantero remata solo. Su marca correspondía al compañero situado en D5 o E5.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 55,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 15,
    "casilla": "C1"
  },
  "jugadores": [
    {
      "id": 8,
      "texto": "estaba dos filas por detrás de Requena.",
      "declaracion": [
        {
          "t": "filas",
          "j": 8,
          "ref": 10,
          "d": 2
        }
      ]
    },
    {
      "id": 15,
      "texto": "Estaba en C1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 1,
      "texto": "estaba una columna a la izquierda de Vidal.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 1,
          "ref": 7,
          "d": -1
        }
      ]
    },
    {
      "id": 7,
      "texto": "no estaba en el campo rival; además, estaba más a la izquierda que Salcedo.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 7,
          "z": "campoRival"
        },
        {
          "t": "izq",
          "j": 7,
          "ref": 8
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba lejos de Ibarra, sin tocar su casilla.",
      "declaracion": [
        {
          "t": "noPegado",
          "j": 9,
          "ref": 15
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba lejos de Lozano, sin tocar su casilla; además, estaba en la banda izquierda.",
      "declaracion": [
        {
          "t": "noPegado",
          "j": 10,
          "ref": 9
        },
        {
          "t": "zona",
          "j": 10,
          "z": "bandaIzq"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 10081,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 20 casillas. Declaración de Ochoa; Fila y columna reservadas para Ibarra. Posibles: A2, B2, D2, E2, A3, B3, D3, E3, A4, B4, D4, E4, A5, B5, D5, E5, A6, B6, D6, E6.",
    "Ronda 1: Vidal, de 36 a 9 casillas. Declaración de Ochoa; Declaración de Vidal; Fila y columna reservadas para Ibarra. Posibles: B4, D4, E4, B5, D5, E5, B6, D6, E6.",
    "Ronda 1: Salcedo, de 36 a 16 casillas. Declaración de Salcedo; Declaración de Vidal; Fila y columna reservadas para Ibarra. Posibles: B3, D3, E3, F3, B4, D4, E4, F4, B5, D5, E5, F5, B6, D6, E6, F6.",
    "Ronda 1: Lozano, de 36 a 23 casillas. Declaración de Lozano. Posibles: A2, E2, F2, A3, B3, D3, E3, F3, A4, B4, D4, E4, F4, A5, B5, D5, E5, F5, A6, B6, D6, E6, F6.",
    "Ronda 1: Requena, de 36 a 3 casillas. Declaración de Salcedo; Declaración de Requena; Fila y columna reservadas para Ibarra. Posibles: A2, A3, A4.",
    "Ronda 2: Ochoa, de 20 a 5 casillas. Declaración de Ochoa; Fila y columna reservadas para Requena. Posibles: D2, D3, D4, D5, D6.",
    "Ronda 2: Vidal, de 9 a 6 casillas. Declaración de Ochoa. Posibles: B4, E4, B5, E5, B6, E6.",
    "Ronda 2: Salcedo, de 16 a 9 casillas. Declaración de Salcedo; Declaración de Vidal. Posibles: D4, E4, F4, D5, E5, F5, D6, E6, F6.",
    "Ronda 2: Lozano, de 23 a 17 casillas. Declaración de Requena. Posibles: E2, F2, D3, E3, F3, B4, D4, E4, F4, B5, D5, E5, F5, B6, D6, E6, F6.",
    "Ronda 3: Vidal, de 6 a 3 casillas. Declaración de Ochoa. Posibles: E4, E5, E6.",
    "Ronda 3: Salcedo, de 9 a 6 casillas. Fila y columna reservadas para Ochoa. Posibles: E4, F4, E5, F5, E6, F6.",
    "Ronda 3: Lozano, de 17 a 13 casillas. Fila y columna reservadas para Ochoa. Posibles: E2, F2, E3, F3, B4, E4, F4, B5, E5, F5, B6, E6, F6.",
    "Ronda 4: Salcedo, de 6 a 3 casillas. Declaración de Vidal. Posibles: F4, F5, F6.",
    "Ronda 4: Lozano, de 13 a 3 casillas. Fila y columna reservadas para Vidal; Filas o columnas reservadas por otros compañeros. Posibles: B4, B5, B6.",
    "Ronda 5: Ochoa, de 5 a 2 casillas. Filas o columnas reservadas por otros compañeros. Posibles: D2, D3.",
    "Ronda 5: Requena, de 3 a 2 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A2, A3.",
    "Ronda 6: Vidal, de 3 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: E5.",
    "Ronda 6: Salcedo, de 3 a 2 casillas. Declaración de Salcedo. Posibles: F4, F5.",
    "Ronda 7: Salcedo, de 2 a 1 casillas. Declaración de Vidal. Posibles: F4.",
    "Ronda 7: Lozano, de 3 a 1 casillas. Fila y columna reservadas para Vidal; Filas o columnas reservadas por otros compañeros. Posibles: B6.",
    "Ronda 8: Requena, de 2 a 1 casillas. Declaración de Salcedo. Posibles: A2.",
    "Ronda 9: Ochoa, de 2 a 1 casillas. Fila y columna reservadas para Requena. Posibles: D3."
  ]
},
{
  "numero": 37,
  "fecha": "2027-01-17",
  "tipo": "perdida",
  "titulo": "Una salida demasiado alegre",
  "contacto": [
    "C3",
    "D4"
  ],
  "entradilla": "Nos roban el balón en C3 o D4 y nos sorprenden a la contra. Quien estaba allí lo perdió.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 49,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 3,
    "casilla": "F1"
  },
  "jugadores": [
    {
      "id": 10,
      "texto": "estaba más a la derecha que Ochoa.",
      "declaracion": [
        {
          "t": "der",
          "j": 10,
          "ref": 1
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba una fila por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 4,
          "ref": 5,
          "d": 1
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba dos columnas a la derecha de Requena.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 10,
          "d": 2
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba una columna a la izquierda de Requena.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 5,
          "ref": 10,
          "d": -1
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba dos filas por delante de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 5,
          "d": -2
        }
      ]
    },
    {
      "id": 3,
      "texto": "Estaba en F1. Se ve en la imagen.",
      "declaracion": []
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 13130,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 15 casillas. Declaración de Requena; Declaración de Ochoa; Fila y columna reservadas para Quintana. Posibles: A2, B2, C2, D2, E2, A3, B3, C3, D3, E3, A4, B4, C4, D4, E4.",
    "Ronda 1: Cuesta, de 36 a 25 casillas. Declaración de Cuesta; Fila y columna reservadas para Quintana. Posibles: A2, B2, C2, D2, E2, A3, B3, C3, D3, E3, A4, B4, C4, D4, E4, A5, B5, C5, D5, E5, A6, B6, C6, D6, E6.",
    "Ronda 1: Toral, de 36 a 15 casillas. Declaración de Cuesta; Declaración de Toral; Declaración de Ochoa. Posibles: A3, B3, C3, D3, E3, A4, B4, C4, D4, E4, A5, B5, C5, D5, E5.",
    "Ronda 1: Vidal, de 36 a 15 casillas. Declaración de Vidal; Fila y columna reservadas para Quintana. Posibles: C2, D2, E2, C3, D3, E3, C4, D4, E4, C5, D5, E5, C6, D6, E6.",
    "Ronda 1: Requena, de 36 a 15 casillas. Declaración de Requena; Declaración de Vidal; Fila y columna reservadas para Quintana. Posibles: B2, C2, D2, B3, C3, D3, B4, C4, D4, B5, C5, D5, B6, C6, D6.",
    "Ronda 2: Ochoa, de 15 a 6 casillas. Declaración de Requena; Declaración de Ochoa. Posibles: A2, B2, C2, A3, B3, C3.",
    "Ronda 2: Cuesta, de 25 a 15 casillas. Declaración de Cuesta. Posibles: A4, B4, C4, D4, E4, A5, B5, C5, D5, E5, A6, B6, C6, D6, E6.",
    "Ronda 2: Toral, de 15 a 6 casillas. Declaración de Toral; Declaración de Ochoa. Posibles: A4, B4, C4, A5, B5, C5.",
    "Ronda 2: Vidal, de 15 a 10 casillas. Declaración de Vidal. Posibles: D2, E2, D3, E3, D4, E4, D5, E5, D6, E6.",
    "Ronda 2: Requena, de 15 a 10 casillas. Declaración de Vidal. Posibles: B2, C2, B3, C3, B4, C4, B5, C5, B6, C6.",
    "Ronda 3: Ochoa, de 6 a 4 casillas. Declaración de Requena. Posibles: A2, B2, A3, B3.",
    "Ronda 3: Cuesta, de 15 a 4 casillas. Declaración de Cuesta; Filas o columnas reservadas por otros compañeros. Posibles: D5, E5, D6, E6.",
    "Ronda 3: Toral, de 6 a 4 casillas. Declaración de Toral. Posibles: A4, B4, A5, B5.",
    "Ronda 4: Requena, de 10 a 5 casillas. Filas o columnas reservadas por otros compañeros. Posibles: C2, C3, C4, C5, C6.",
    "Ronda 5: Toral, de 4 a 2 casillas. Declaración de Toral. Posibles: B4, B5.",
    "Ronda 5: Vidal, de 10 a 5 casillas. Declaración de Vidal. Posibles: E2, E3, E4, E5, E6.",
    "Ronda 6: Ochoa, de 4 a 2 casillas. Declaración de Ochoa. Posibles: A2, A3.",
    "Ronda 6: Cuesta, de 4 a 2 casillas. Fila y columna reservadas para Vidal. Posibles: D5, D6.",
    "Ronda 6: Requena, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C3.",
    "Ronda 7: Ochoa, de 2 a 1 casillas. Declaración de Requena. Posibles: A2.",
    "Ronda 7: Vidal, de 5 a 3 casillas. Declaración de Vidal; Filas o columnas reservadas por otros compañeros. Posibles: E4, E5, E6.",
    "Ronda 8: Toral, de 2 a 1 casillas. Declaración de Ochoa. Posibles: B4.",
    "Ronda 9: Cuesta, de 2 a 1 casillas. Declaración de Cuesta. Posibles: D5.",
    "Ronda 9: Vidal, de 3 a 2 casillas. Fila y columna reservadas para Toral. Posibles: E5, E6.",
    "Ronda 10: Vidal, de 2 a 1 casillas. Fila y columna reservadas para Cuesta. Posibles: E6."
  ]
},
{
  "numero": 38,
  "fecha": "2027-01-18",
  "tipo": "centro",
  "titulo": "El centro que nadie tapó",
  "contacto": [
    "F3",
    "F4"
  ],
  "entradilla": "El extremo centra desde F3 o F4. Quien estaba allí tenía que salir a presionarlo.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 67,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 11,
    "casilla": "C1"
  },
  "jugadores": [
    {
      "id": 11,
      "texto": "Estaba en C1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 2,
      "texto": "estaba una columna a la izquierda de Cuesta.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 2,
          "ref": 4,
          "d": -1
        }
      ]
    },
    {
      "id": 15,
      "texto": "estaba una columna a la izquierda de Arnáiz.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 15,
          "ref": 11,
          "d": -1
        }
      ]
    },
    {
      "id": 4,
      "texto": "estaba en nuestra área.",
      "declaracion": [
        {
          "t": "zona",
          "j": 4,
          "z": "area"
        }
      ]
    },
    {
      "id": 6,
      "texto": "estaba dos filas por detrás de Brito.",
      "declaracion": [
        {
          "t": "filas",
          "j": 6,
          "ref": 2,
          "d": 2
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba una fila por detrás de Mayoral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 7,
          "ref": 6,
          "d": 1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 13801,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 12 casillas. Declaración de Brito; Declaración de Mayoral; Fila y columna reservadas para Arnáiz. Posibles: A2, B2, D2, E2, A3, B3, D3, E3, A4, B4, D4, E4.",
    "Ronda 1: Cuesta, de 36 a 6 casillas. Declaración de Brito; Declaración de Cuesta; Fila y columna reservadas para Arnáiz. Posibles: B5, D5, E5, B6, D6, E6.",
    "Ronda 1: Mayoral, de 36 a 15 casillas. Declaración de Mayoral; Declaración de Vidal; Fila y columna reservadas para Arnáiz. Posibles: A3, B3, D3, E3, F3, A4, B4, D4, E4, F4, A5, B5, D5, E5, F5.",
    "Ronda 1: Vidal, de 36 a 25 casillas. Declaración de Vidal; Fila y columna reservadas para Arnáiz. Posibles: A2, B2, D2, E2, F2, A3, B3, D3, E3, F3, A4, B4, D4, E4, F4, A5, B5, D5, E5, F5, A6, B6, D6, E6, F6.",
    "Ronda 1: Ibarra, de 36 a 5 casillas. Declaración de Ibarra. Posibles: B2, B3, B4, B5, B6.",
    "Ronda 2: Brito, de 12 a 4 casillas. Declaración de Brito; Declaración de Mayoral. Posibles: A2, D2, A3, D3.",
    "Ronda 2: Cuesta, de 6 a 2 casillas. Declaración de Brito; Fila y columna reservadas para Ibarra. Posibles: E5, E6.",
    "Ronda 2: Mayoral, de 15 a 8 casillas. Declaración de Mayoral; Fila y columna reservadas para Ibarra. Posibles: A4, D4, E4, F4, A5, D5, E5, F5.",
    "Ronda 2: Vidal, de 25 a 12 casillas. Declaración de Vidal; Fila y columna reservadas para Ibarra. Posibles: A4, D4, E4, F4, A5, D5, E5, F5, A6, D6, E6, F6.",
    "Ronda 3: Brito, de 4 a 2 casillas. Declaración de Brito. Posibles: D2, D3.",
    "Ronda 3: Mayoral, de 8 a 6 casillas. Fila y columna reservadas para Cuesta. Posibles: A4, D4, F4, A5, D5, F5.",
    "Ronda 3: Vidal, de 12 a 6 casillas. Declaración de Vidal; Fila y columna reservadas para Cuesta. Posibles: A5, D5, F5, A6, D6, F6.",
    "Ronda 3: Ibarra, de 5 a 2 casillas. Filas o columnas reservadas por otros compañeros. Posibles: B2, B3.",
    "Ronda 4: Mayoral, de 6 a 1 casillas. Declaración de Mayoral; Filas o columnas reservadas por otros compañeros; Solo este jugador puede ocupar la zona clave. Posibles: F4.",
    "Ronda 4: Vidal, de 6 a 4 casillas. Fila y columna reservadas para Brito. Posibles: A5, F5, A6, F6.",
    "Ronda 5: Brito, de 2 a 1 casillas. Declaración de Mayoral. Posibles: D2.",
    "Ronda 5: Vidal, de 4 a 1 casillas. Declaración de Vidal. Posibles: A5.",
    "Ronda 6: Cuesta, de 2 a 1 casillas. Fila y columna reservadas para Vidal. Posibles: E6.",
    "Ronda 6: Ibarra, de 2 a 1 casillas. Fila y columna reservadas para Brito. Posibles: B3."
  ]
},
{
  "numero": 39,
  "fecha": "2027-01-19",
  "tipo": "fuera",
  "titulo": "Un paso de más",
  "contacto": [
    "B5",
    "C5"
  ],
  "entradilla": "La cámara de la línea señala B5 o C5: allí quedó quien habilitó al delantero.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 53,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 7,
    "casilla": "E6"
  },
  "jugadores": [
    {
      "id": 9,
      "texto": "estaba pegado a Ochoa.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 9,
          "ref": 1
        }
      ]
    },
    {
      "id": 7,
      "texto": "Estaba en E6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 2,
      "texto": "estaba dos filas por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 2,
          "ref": 5,
          "d": 2
        }
      ]
    },
    {
      "id": 6,
      "texto": "estaba pegado a Toral.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 6,
          "ref": 5
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba una fila por delante de Lozano.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 9,
          "d": -1
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba dos columnas a la derecha de Lozano.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 5,
          "ref": 9,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 14649,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 25 casillas. Declaración de Ochoa; Fila y columna reservadas para Vidal. Posibles: A1, B1, C1, D1, F1, A2, B2, C2, D2, F2, A3, B3, C3, D3, F3, A4, B4, C4, D4, F4, A5, B5, C5, D5, F5.",
    "Ronda 1: Brito, de 36 a 15 casillas. Declaración de Brito; Fila y columna reservadas para Vidal. Posibles: A3, B3, C3, D3, F3, A4, B4, C4, D4, F4, A5, B5, C5, D5, F5.",
    "Ronda 1: Toral, de 36 a 12 casillas. Declaración de Brito; Declaración de Toral; Fila y columna reservadas para Vidal. Posibles: C1, D1, F1, C2, D2, F2, C3, D3, F3, C4, D4, F4.",
    "Ronda 1: Mayoral, de 36 a 25 casillas. Fila y columna reservadas para Vidal. Posibles: A1, B1, C1, D1, F1, A2, B2, C2, D2, F2, A3, B3, C3, D3, F3, A4, B4, C4, D4, F4, A5, B5, C5, D5, F5.",
    "Ronda 1: Lozano, de 36 a 16 casillas. Declaración de Ochoa; Declaración de Toral; Fila y columna reservadas para Vidal. Posibles: A2, B2, C2, D2, A3, B3, C3, D3, A4, B4, C4, D4, A5, B5, C5, D5.",
    "Ronda 2: Ochoa, de 25 a 16 casillas. Declaración de Lozano; Declaración de Ochoa. Posibles: A1, B1, C1, D1, A2, B2, C2, D2, A3, B3, C3, D3, A4, B4, C4, D4.",
    "Ronda 2: Toral, de 12 a 6 casillas. Declaración de Brito; Declaración de Mayoral. Posibles: C1, D1, C2, D2, C3, D3.",
    "Ronda 2: Mayoral, de 25 a 15 casillas. Declaración de Mayoral. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3, B4, C4, D4, B5, C5, D5.",
    "Ronda 2: Lozano, de 16 a 12 casillas. Declaración de Toral. Posibles: A2, B2, D2, A3, B3, D3, A4, B4, D4, A5, B5, D5.",
    "Ronda 3: Ochoa, de 16 a 12 casillas. Declaración de Lozano. Posibles: A1, B1, C1, A2, B2, C2, A3, B3, C3, A4, B4, C4.",
    "Ronda 3: Brito, de 15 a 3 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F3, F4, F5.",
    "Ronda 3: Mayoral, de 15 a 12 casillas. Declaración de Mayoral. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3, B4, C4, D4.",
    "Ronda 3: Lozano, de 12 a 8 casillas. Declaración de Toral. Posibles: A2, B2, A3, B3, A4, B4, A5, B5.",
    "Ronda 4: Lozano, de 8 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: B5.",
    "Ronda 5: Ochoa, de 12 a 1 casillas. Declaración de Lozano; Filas o columnas reservadas por otros compañeros. Posibles: A4.",
    "Ronda 5: Brito, de 3 a 2 casillas. Fila y columna reservadas para Lozano. Posibles: F3, F4.",
    "Ronda 5: Toral, de 6 a 3 casillas. Declaración de Toral. Posibles: D1, D2, D3.",
    "Ronda 5: Mayoral, de 12 a 8 casillas. Fila y columna reservadas para Lozano. Posibles: C1, D1, C2, D2, C3, D3, C4, D4.",
    "Ronda 6: Brito, de 2 a 1 casillas. Fila y columna reservadas para Ochoa. Posibles: F3.",
    "Ronda 6: Toral, de 3 a 2 casillas. Declaración de Brito. Posibles: D1, D2.",
    "Ronda 6: Mayoral, de 8 a 2 casillas. Declaración de Mayoral; Fila y columna reservadas para Ochoa; Filas o columnas reservadas por otros compañeros. Posibles: C1, C2.",
    "Ronda 7: Toral, de 2 a 1 casillas. Declaración de Brito. Posibles: D1.",
    "Ronda 8: Mayoral, de 2 a 1 casillas. Declaración de Mayoral. Posibles: C2."
  ]
},
{
  "numero": 40,
  "fecha": "2027-01-20",
  "tipo": "salida",
  "titulo": "El hueco a la espalda",
  "contacto": [
    "D4",
    "E4"
  ],
  "entradilla": "Una salida a destiempo desde D4 o E4 deja libre el camino del gol. Busca a quien estaba allí.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 71,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 2,
    "casilla": "B2"
  },
  "jugadores": [
    {
      "id": 6,
      "texto": "no estaba en el área rival.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 6,
          "z": "areaRival"
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba dos filas por delante de Toral; además, estaba dos columnas a la izquierda de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 10,
          "ref": 5,
          "d": -2
        },
        {
          "t": "columnas",
          "j": 10,
          "ref": 5,
          "d": -2
        }
      ]
    },
    {
      "id": 2,
      "texto": "Estaba en B2. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 1,
      "texto": "estaba una columna a la derecha de Vidal; además, estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 1,
          "ref": 7,
          "d": 1
        },
        {
          "t": "zona",
          "j": 1,
          "z": "campoPropio"
        }
      ]
    },
    {
      "id": 5,
      "texto": "no estaba en el campo rival.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 5,
          "z": "campoRival"
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba dos columnas a la derecha de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 5,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 14753,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 12 casillas. Declaración de Ochoa; Fila y columna reservadas para Brito. Posibles: C4, D4, E4, F4, C5, D5, E5, F5, C6, D6, E6, F6.",
    "Ronda 1: Toral, de 36 a 6 casillas. Declaración de Requena; Declaración de Toral; Declaración de Vidal. Posibles: C4, D4, C5, D5, C6, D6.",
    "Ronda 1: Mayoral, de 36 a 22 casillas. Declaración de Mayoral; Fila y columna reservadas para Brito. Posibles: A1, F1, A3, C3, D3, E3, F3, A4, C4, D4, E4, F4, A5, C5, D5, E5, F5, A6, C6, D6, E6, F6.",
    "Ronda 1: Vidal, de 36 a 15 casillas. Declaración de Ochoa; Declaración de Vidal; Fila y columna reservadas para Brito. Posibles: C1, D1, E1, C3, D3, E3, C4, D4, E4, C5, D5, E5, C6, D6, E6.",
    "Ronda 1: Requena, de 36 a 9 casillas. Declaración de Requena; Fila y columna reservadas para Brito. Posibles: A1, C1, D1, A3, C3, D3, A4, C4, D4.",
    "Ronda 2: Ochoa, de 12 a 9 casillas. Declaración de Ochoa. Posibles: D4, E4, F4, D5, E5, F5, D6, E6, F6.",
    "Ronda 2: Toral, de 6 a 2 casillas. Declaración de Requena. Posibles: C5, C6.",
    "Ronda 2: Vidal, de 15 a 5 casillas. Declaración de Vidal. Posibles: E1, E3, E4, E5, E6.",
    "Ronda 2: Requena, de 9 a 2 casillas. Declaración de Requena. Posibles: A3, A4.",
    "Ronda 3: Ochoa, de 9 a 3 casillas. Declaración de Ochoa. Posibles: F4, F5, F6.",
    "Ronda 3: Mayoral, de 22 a 9 casillas. Fila y columna reservadas para Toral; Fila y columna reservadas para Vidal; Fila y columna reservadas para Requena. Posibles: F1, D3, F3, D4, F4, D5, F5, D6, F6.",
    "Ronda 4: Mayoral, de 9 a 4 casillas. Fila y columna reservadas para Ochoa. Posibles: D3, D4, D5, D6.",
    "Ronda 5: Vidal, de 5 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: E1.",
    "Ronda 6: Mayoral, de 4 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: D4.",
    "Ronda 7: Ochoa, de 3 a 2 casillas. Fila y columna reservadas para Mayoral. Posibles: F5, F6.",
    "Ronda 7: Requena, de 2 a 1 casillas. Fila y columna reservadas para Mayoral. Posibles: A3.",
    "Ronda 8: Toral, de 2 a 1 casillas. Declaración de Requena. Posibles: C5.",
    "Ronda 9: Ochoa, de 2 a 1 casillas. Fila y columna reservadas para Toral. Posibles: F6."
  ]
},
{
  "numero": 41,
  "fecha": "2027-01-21",
  "tipo": "propia",
  "titulo": "El rechace del córner",
  "contacto": [
    "C5",
    "D5"
  ],
  "entradilla": "Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 47,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 15,
    "casilla": "A6"
  },
  "jugadores": [
    {
      "id": 6,
      "texto": "estaba una fila por delante de Lozano.",
      "declaracion": [
        {
          "t": "filas",
          "j": 6,
          "ref": 9,
          "d": -1
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba dos columnas a la izquierda de Ochoa.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 1,
          "d": -2
        }
      ]
    },
    {
      "id": 15,
      "texto": "Estaba en A6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 5,
      "texto": "estaba una fila por detrás de Lozano; además, estaba más a la izquierda que Vidal.",
      "declaracion": [
        {
          "t": "filas",
          "j": 5,
          "ref": 9,
          "d": 1
        },
        {
          "t": "izq",
          "j": 5,
          "ref": 7
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba dos filas por delante de Lozano.",
      "declaracion": [
        {
          "t": "filas",
          "j": 1,
          "ref": 9,
          "d": -2
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba en la banda derecha.",
      "declaracion": [
        {
          "t": "zona",
          "j": 9,
          "z": "bandaDer"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 15522,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 16 casillas. Declaración de Vidal; Declaración de Ochoa. Posibles: C1, D1, E1, F1, C2, D2, E2, F2, C3, D3, E3, F3, C4, D4, E4, F4.",
    "Ronda 1: Toral, de 36 a 16 casillas. Declaración de Toral; Fila y columna reservadas para Ibarra. Posibles: B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4, B5, C5, D5, E5.",
    "Ronda 1: Mayoral, de 36 a 25 casillas. Declaración de Mayoral; Fila y columna reservadas para Ibarra. Posibles: B1, C1, D1, E1, F1, B2, C2, D2, E2, F2, B3, C3, D3, E3, F3, B4, C4, D4, E4, F4, B5, C5, D5, E5, F5.",
    "Ronda 1: Vidal, de 36 a 15 casillas. Declaración de Vidal; Declaración de Toral; Fila y columna reservadas para Ibarra. Posibles: B1, C1, D1, B2, C2, D2, B3, C3, D3, B4, C4, D4, B5, C5, D5.",
    "Ronda 1: Lozano, de 36 a 3 casillas. Declaración de Mayoral; Declaración de Toral; Declaración de Ochoa; Declaración de Lozano. Posibles: F3, F4, F5.",
    "Ronda 2: Ochoa, de 16 a 6 casillas. Declaración de Vidal; Declaración de Ochoa. Posibles: D1, E1, D2, E2, D3, E3.",
    "Ronda 2: Toral, de 16 a 4 casillas. Declaración de Toral. Posibles: B4, C4, B5, C5.",
    "Ronda 2: Mayoral, de 25 a 12 casillas. Declaración de Mayoral. Posibles: B2, C2, D2, E2, B3, C3, D3, E3, B4, C4, D4, E4.",
    "Ronda 2: Vidal, de 15 a 10 casillas. Declaración de Toral. Posibles: C1, D1, C2, D2, C3, D3, C4, D4, C5, D5.",
    "Ronda 2: Lozano, de 3 a 2 casillas. Declaración de Toral. Posibles: F3, F4.",
    "Ronda 3: Ochoa, de 6 a 2 casillas. Declaración de Vidal; Declaración de Ochoa. Posibles: E1, E2.",
    "Ronda 3: Mayoral, de 12 a 8 casillas. Declaración de Mayoral. Posibles: B2, C2, D2, E2, B3, C3, D3, E3.",
    "Ronda 3: Vidal, de 10 a 5 casillas. Declaración de Vidal. Posibles: C1, C2, C3, C4, C5.",
    "Ronda 4: Toral, de 4 a 2 casillas. Declaración de Toral. Posibles: B4, B5.",
    "Ronda 4: Mayoral, de 8 a 2 casillas. Fila y columna reservadas para Ochoa; Fila y columna reservadas para Vidal; Filas o columnas reservadas por otros compañeros. Posibles: D2, D3.",
    "Ronda 5: Vidal, de 5 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 6: Ochoa, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: E1.",
    "Ronda 6: Toral, de 2 a 1 casillas. Declaración de Toral. Posibles: B4.",
    "Ronda 6: Mayoral, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: D2.",
    "Ronda 6: Lozano, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F3."
  ]
},
{
  "numero": 42,
  "fecha": "2027-01-22",
  "tipo": "marca",
  "titulo": "Solo en el segundo palo",
  "contacto": [
    "D5",
    "E5"
  ],
  "entradilla": "El delantero remata solo. Su marca correspondía al compañero situado en D5 o E5.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 37,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 7,
    "casilla": "F4"
  },
  "jugadores": [
    {
      "id": 15,
      "texto": "estaba pegado a Requena; además, estaba dos columnas a la izquierda de Salcedo.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 15,
          "ref": 10
        },
        {
          "t": "columnas",
          "j": 15,
          "ref": 8,
          "d": -2
        }
      ]
    },
    {
      "id": 1,
      "texto": "estaba dos columnas a la izquierda de Requena.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 1,
          "ref": 10,
          "d": -2
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba una fila por delante de Vidal.",
      "declaracion": [
        {
          "t": "filas",
          "j": 2,
          "ref": 7,
          "d": -1
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba dos filas por delante de Vidal.",
      "declaracion": [
        {
          "t": "filas",
          "j": 10,
          "ref": 7,
          "d": -2
        }
      ]
    },
    {
      "id": 7,
      "texto": "Estaba en F4. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 8,
      "texto": "estaba una columna a la izquierda de Vidal.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 8,
          "ref": 7,
          "d": -1
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 16423,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Ochoa, de 36 a 20 casillas. Declaración de Ochoa; Fila y columna reservadas para Vidal. Posibles: A1, B1, C1, D1, A2, B2, C2, D2, A3, B3, C3, D3, A5, B5, C5, D5, A6, B6, C6, D6.",
    "Ronda 1: Brito, de 36 a 5 casillas. Declaración de Brito. Posibles: A3, B3, C3, D3, E3.",
    "Ronda 1: Salcedo, de 36 a 5 casillas. Declaración de Ibarra; Declaración de Salcedo. Posibles: E1, E2, E3, E5, E6.",
    "Ronda 1: Requena, de 36 a 3 casillas. Declaración de Ochoa; Declaración de Requena. Posibles: C2, D2, E2.",
    "Ronda 1: Ibarra, de 36 a 20 casillas. Declaración de Ibarra; Fila y columna reservadas para Vidal. Posibles: A1, B1, C1, D1, A2, B2, C2, D2, A3, B3, C3, D3, A5, B5, C5, D5, A6, B6, C6, D6.",
    "Ronda 2: Ochoa, de 20 a 9 casillas. Declaración de Ochoa; Fila y columna reservadas para Brito. Posibles: A1, B1, C1, A5, B5, C5, A6, B6, C6.",
    "Ronda 2: Brito, de 5 a 4 casillas. Fila y columna reservadas para Salcedo. Posibles: A3, B3, C3, D3.",
    "Ronda 2: Salcedo, de 5 a 3 casillas. Fila y columna reservadas para Brito; Fila y columna reservadas para Requena. Posibles: E1, E5, E6.",
    "Ronda 2: Requena, de 3 a 2 casillas. Fila y columna reservadas para Salcedo. Posibles: C2, D2.",
    "Ronda 2: Ibarra, de 20 a 1 casillas. Declaración de Ibarra; Fila y columna reservadas para Brito. Posibles: C1.",
    "Ronda 3: Ochoa, de 9 a 4 casillas. Declaración de Ochoa; Fila y columna reservadas para Ibarra. Posibles: A5, B5, A6, B6.",
    "Ronda 3: Brito, de 4 a 2 casillas. Fila y columna reservadas para Ibarra; Filas o columnas reservadas por otros compañeros. Posibles: A3, B3.",
    "Ronda 3: Salcedo, de 3 a 1 casillas. Declaración de Ibarra; Solo este jugador puede ocupar la zona clave. Posibles: E5.",
    "Ronda 3: Requena, de 2 a 1 casillas. Declaración de Ibarra. Posibles: D2.",
    "Ronda 4: Ochoa, de 4 a 1 casillas. Declaración de Ochoa; Fila y columna reservadas para Salcedo. Posibles: B6.",
    "Ronda 5: Brito, de 2 a 1 casillas. Fila y columna reservadas para Ochoa. Posibles: A3."
  ]
},
{
  "numero": 43,
  "fecha": "2027-01-23",
  "tipo": "perdida",
  "titulo": "Una salida demasiado alegre",
  "contacto": [
    "C3",
    "D4"
  ],
  "entradilla": "Nos roban el balón en C3 o D4 y nos sorprenden a la contra. Quien estaba allí lo perdió.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 67,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 15,
    "casilla": "E2"
  },
  "jugadores": [
    {
      "id": 10,
      "texto": "estaba una fila por delante de Ibarra; además, estaba más a la derecha que Lozano.",
      "declaracion": [
        {
          "t": "filas",
          "j": 10,
          "ref": 15,
          "d": -1
        },
        {
          "t": "der",
          "j": 10,
          "ref": 9
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba una fila por detrás de Vidal.",
      "declaracion": [
        {
          "t": "filas",
          "j": 11,
          "ref": 7,
          "d": 1
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba en nuestra área.",
      "declaracion": [
        {
          "t": "zona",
          "j": 9,
          "z": "area"
        }
      ]
    },
    {
      "id": 15,
      "texto": "Estaba en E2. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 3,
      "texto": "estaba en el campo rival.",
      "declaracion": [
        {
          "t": "zona",
          "j": 3,
          "z": "campoRival"
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba en la banda derecha.",
      "declaracion": [
        {
          "t": "zona",
          "j": 7,
          "z": "bandaDer"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 18803,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Quintana, de 36 a 10 casillas. Declaración de Quintana; Fila y columna reservadas para Ibarra. Posibles: A1, B1, C1, D1, F1, A3, B3, C3, D3, F3.",
    "Ronda 1: Vidal, de 36 a 4 casillas. Declaración de Arnáiz; Declaración de Vidal; Fila y columna reservadas para Ibarra. Posibles: F1, F3, F4, F5.",
    "Ronda 1: Lozano, de 36 a 6 casillas. Declaración de Requena; Declaración de Lozano; Fila y columna reservadas para Ibarra. Posibles: B5, C5, D5, B6, C6, D6.",
    "Ronda 1: Requena, de 36 a 4 casillas. Declaración de Requena. Posibles: B1, C1, D1, F1.",
    "Ronda 1: Arnáiz, de 36 a 20 casillas. Declaración de Arnáiz; Fila y columna reservadas para Ibarra. Posibles: A3, B3, C3, D3, F3, A4, B4, C4, D4, F4, A5, B5, C5, D5, F5, A6, B6, C6, D6, F6.",
    "Ronda 2: Quintana, de 10 a 4 casillas. Fila y columna reservadas para Vidal; Fila y columna reservadas para Requena. Posibles: A3, B3, C3, D3.",
    "Ronda 2: Vidal, de 4 a 2 casillas. Declaración de Arnáiz; Filas o columnas reservadas por otros compañeros. Posibles: F4, F5.",
    "Ronda 2: Requena, de 4 a 2 casillas. Declaración de Requena; Fila y columna reservadas para Vidal. Posibles: C1, D1.",
    "Ronda 2: Arnáiz, de 20 a 12 casillas. Declaración de Arnáiz. Posibles: A4, B4, C4, D4, A5, B5, C5, D5, A6, B6, C6, D6.",
    "Ronda 3: Lozano, de 6 a 4 casillas. Declaración de Requena. Posibles: B5, C5, B6, C6.",
    "Ronda 3: Arnáiz, de 12 a 8 casillas. Declaración de Arnáiz. Posibles: A5, B5, C5, D5, A6, B6, C6, D6.",
    "Ronda 4: Quintana, de 4 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C3.",
    "Ronda 4: Vidal, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: F4.",
    "Ronda 5: Lozano, de 4 a 2 casillas. Fila y columna reservadas para Quintana. Posibles: B5, B6.",
    "Ronda 5: Requena, de 2 a 1 casillas. Fila y columna reservadas para Quintana. Posibles: D1.",
    "Ronda 5: Arnáiz, de 8 a 1 casillas. Declaración de Arnáiz; Fila y columna reservadas para Quintana; Filas o columnas reservadas por otros compañeros. Posibles: A5.",
    "Ronda 6: Lozano, de 2 a 1 casillas. Fila y columna reservadas para Arnáiz. Posibles: B6."
  ]
},
{
  "numero": 44,
  "fecha": "2027-01-24",
  "tipo": "centro",
  "titulo": "El centro que nadie tapó",
  "contacto": [
    "F3",
    "F4"
  ],
  "entradilla": "El extremo centra desde F3 o F4. Quien estaba allí tenía que salir a presionarlo.",
  "partido": {
    "rival": "Unión Brumera",
    "minuto": 35,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 8,
    "casilla": "A1"
  },
  "jugadores": [
    {
      "id": 8,
      "texto": "Estaba en A1. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 2,
      "texto": "estaba una columna a la derecha de Salcedo.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 2,
          "ref": 8,
          "d": 1
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba una columna a la derecha de Toral.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 7,
          "ref": 5,
          "d": 1
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba dos columnas a la derecha de Salcedo.",
      "declaracion": [
        {
          "t": "columnas",
          "j": 10,
          "ref": 8,
          "d": 2
        }
      ]
    },
    {
      "id": 5,
      "texto": "estaba dos filas por detrás de Requena.",
      "declaracion": [
        {
          "t": "filas",
          "j": 5,
          "ref": 10,
          "d": 2
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba dos filas por detrás de Toral.",
      "declaracion": [
        {
          "t": "filas",
          "j": 11,
          "ref": 5,
          "d": 2
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 19002,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 5 casillas. Declaración de Brito. Posibles: B2, B3, B4, B5, B6.",
    "Ronda 1: Toral, de 36 a 8 casillas. Declaración de Vidal; Declaración de Toral; Declaración de Arnáiz; Fila y columna reservadas para Salcedo. Posibles: B3, C3, D3, E3, B4, C4, D4, E4.",
    "Ronda 1: Vidal, de 36 a 25 casillas. Declaración de Vidal; Fila y columna reservadas para Salcedo. Posibles: B2, C2, D2, E2, F2, B3, C3, D3, E3, F3, B4, C4, D4, E4, F4, B5, C5, D5, E5, F5, B6, C6, D6, E6, F6.",
    "Ronda 1: Requena, de 36 a 3 casillas. Declaración de Requena; Declaración de Toral. Posibles: C2, C3, C4.",
    "Ronda 1: Arnáiz, de 36 a 20 casillas. Declaración de Arnáiz; Fila y columna reservadas para Salcedo. Posibles: B3, C3, D3, E3, F3, B4, C4, D4, E4, F4, B5, C5, D5, E5, F5, B6, C6, D6, E6, F6.",
    "Ronda 2: Toral, de 8 a 2 casillas. Declaración de Toral; Fila y columna reservadas para Brito. Posibles: D4, E4.",
    "Ronda 2: Vidal, de 25 a 15 casillas. Declaración de Vidal; Fila y columna reservadas para Requena. Posibles: D2, E2, F2, D3, E3, F3, D4, E4, F4, D5, E5, F5, D6, E6, F6.",
    "Ronda 2: Requena, de 3 a 1 casillas. Declaración de Toral. Posibles: C2.",
    "Ronda 2: Arnáiz, de 20 a 6 casillas. Declaración de Arnáiz; Fila y columna reservadas para Brito; Fila y columna reservadas para Requena. Posibles: D5, E5, F5, D6, E6, F6.",
    "Ronda 3: Brito, de 5 a 3 casillas. Fila y columna reservadas para Toral; Fila y columna reservadas para Requena. Posibles: B3, B5, B6.",
    "Ronda 3: Vidal, de 15 a 1 casillas. Declaración de Vidal; Fila y columna reservadas para Requena; Solo este jugador puede ocupar la zona clave. Posibles: F3.",
    "Ronda 3: Arnáiz, de 6 a 3 casillas. Declaración de Arnáiz. Posibles: D6, E6, F6.",
    "Ronda 4: Brito, de 3 a 1 casillas. Fila y columna reservadas para Vidal; Fila y columna reservadas para Arnáiz. Posibles: B5.",
    "Ronda 4: Toral, de 2 a 1 casillas. Declaración de Vidal. Posibles: E4.",
    "Ronda 4: Arnáiz, de 3 a 2 casillas. Fila y columna reservadas para Vidal. Posibles: D6, E6.",
    "Ronda 5: Arnáiz, de 2 a 1 casillas. Declaración de Arnáiz. Posibles: D6."
  ]
},
{
  "numero": 45,
  "fecha": "2027-01-25",
  "tipo": "fuera",
  "titulo": "Un paso de más",
  "contacto": [
    "B5",
    "C5"
  ],
  "entradilla": "La cámara de la línea señala B5 o C5: allí quedó quien habilitó al delantero.",
  "partido": {
    "rival": "Deportivo Valdecauce",
    "minuto": 60,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 15,
    "casilla": "B2"
  },
  "jugadores": [
    {
      "id": 3,
      "texto": "estaba lejos de Ibarra, sin tocar su casilla.",
      "declaracion": [
        {
          "t": "noPegado",
          "j": 3,
          "ref": 15
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba en la banda derecha; además, estaba pegado a Lozano.",
      "declaracion": [
        {
          "t": "zona",
          "j": 2,
          "z": "bandaDer"
        },
        {
          "t": "pegado",
          "j": 2,
          "ref": 9
        }
      ]
    },
    {
      "id": 15,
      "texto": "Estaba en B2. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 11,
      "texto": "estaba en nuestra área.",
      "declaracion": [
        {
          "t": "zona",
          "j": 11,
          "z": "area"
        }
      ]
    },
    {
      "id": 9,
      "texto": "estaba en el campo rival.",
      "declaracion": [
        {
          "t": "zona",
          "j": 9,
          "z": "campoRival"
        }
      ]
    },
    {
      "id": 10,
      "texto": "estaba en nuestro campo.",
      "declaracion": [
        {
          "t": "zona",
          "j": 10,
          "z": "campoPropio"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 19946,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 5 casillas. Declaración de Brito; Fila y columna reservadas para Ibarra. Posibles: F1, F3, F4, F5, F6.",
    "Ronda 1: Quintana, de 36 a 21 casillas. Declaración de Quintana. Posibles: D1, E1, F1, D3, E3, F3, A4, C4, D4, E4, F4, A5, C5, D5, E5, F5, A6, C6, D6, E6, F6.",
    "Ronda 1: Lozano, de 36 a 10 casillas. Declaración de Lozano; Fila y columna reservadas para Ibarra. Posibles: A1, C1, D1, E1, F1, A3, C3, D3, E3, F3.",
    "Ronda 1: Requena, de 36 a 15 casillas. Declaración de Requena; Fila y columna reservadas para Ibarra. Posibles: A4, C4, D4, E4, F4, A5, C5, D5, E5, F5, A6, C6, D6, E6, F6.",
    "Ronda 1: Arnáiz, de 36 a 6 casillas. Declaración de Arnáiz; Fila y columna reservadas para Ibarra. Posibles: C5, D5, E5, C6, D6, E6.",
    "Ronda 2: Brito, de 5 a 1 casillas. Declaración de Brito. Posibles: F4.",
    "Ronda 2: Quintana, de 21 a 16 casillas. Fila y columna reservadas para Brito. Posibles: D1, E1, D3, E3, A4, C4, D4, E4, A5, C5, D5, E5, A6, C6, D6, E6.",
    "Ronda 2: Lozano, de 10 a 1 casillas. Declaración de Brito. Posibles: E3.",
    "Ronda 2: Requena, de 15 a 12 casillas. Fila y columna reservadas para Brito. Posibles: A4, C4, D4, E4, A5, C5, D5, E5, A6, C6, D6, E6.",
    "Ronda 3: Quintana, de 16 a 1 casillas. Fila y columna reservadas para Brito; Fila y columna reservadas para Lozano; Filas o columnas reservadas por otros compañeros. Posibles: D1.",
    "Ronda 3: Requena, de 12 a 6 casillas. Fila y columna reservadas para Brito; Fila y columna reservadas para Lozano. Posibles: A5, C5, D5, A6, C6, D6.",
    "Ronda 3: Arnáiz, de 6 a 4 casillas. Fila y columna reservadas para Lozano. Posibles: C5, D5, C6, D6.",
    "Ronda 4: Requena, de 6 a 2 casillas. Fila y columna reservadas para Quintana; Filas o columnas reservadas por otros compañeros. Posibles: A5, A6.",
    "Ronda 4: Arnáiz, de 4 a 2 casillas. Fila y columna reservadas para Quintana. Posibles: C5, C6.",
    "Ronda 5: Arnáiz, de 2 a 1 casillas. Solo este jugador puede ocupar la zona clave. Posibles: C5.",
    "Ronda 6: Requena, de 2 a 1 casillas. Fila y columna reservadas para Arnáiz. Posibles: A6."
  ]
},
{
  "numero": 46,
  "fecha": "2027-01-26",
  "tipo": "salida",
  "titulo": "El hueco a la espalda",
  "contacto": [
    "D4",
    "E4"
  ],
  "entradilla": "Una salida a destiempo desde D4 o E4 deja libre el camino del gol. Busca a quien estaba allí.",
  "partido": {
    "rival": "Sporting del Olmedal",
    "minuto": 82,
    "marcador": "1-1"
  },
  "fijo": {
    "id": 9,
    "casilla": "B6"
  },
  "jugadores": [
    {
      "id": 8,
      "texto": "estaba una fila por delante de Vidal; además, estaba dos columnas a la derecha de Arnáiz.",
      "declaracion": [
        {
          "t": "filas",
          "j": 8,
          "ref": 7,
          "d": -1
        },
        {
          "t": "columnas",
          "j": 8,
          "ref": 11,
          "d": 2
        }
      ]
    },
    {
      "id": 7,
      "texto": "estaba más a la derecha que Toral; además, estaba más a la izquierda que Salcedo.",
      "declaracion": [
        {
          "t": "der",
          "j": 7,
          "ref": 5
        },
        {
          "t": "izq",
          "j": 7,
          "ref": 8
        }
      ]
    },
    {
      "id": 2,
      "texto": "estaba pegado a Lozano.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 2,
          "ref": 9
        }
      ]
    },
    {
      "id": 11,
      "texto": "estaba pegado a Toral.",
      "declaracion": [
        {
          "t": "pegado",
          "j": 11,
          "ref": 5
        }
      ]
    },
    {
      "id": 9,
      "texto": "Estaba en B6. Se ve en la imagen.",
      "declaracion": []
    },
    {
      "id": 5,
      "texto": "no estaba en el área rival.",
      "declaracion": [
        {
          "t": "noZona",
          "j": 5,
          "z": "areaRival"
        }
      ]
    }
  ],
  "generacion": {
    "semilla": 27666517,
    "intento": 21549,
    "revisionEditorial": "pendiente"
  },
  "pistaInicial": "Cruza las relaciones y reserva la fila y la columna del dato inicial.",
  "razonamiento": [
    "Ronda 1: Brito, de 36 a 2 casillas. Declaración de Brito. Posibles: A5, C5.",
    "Ronda 1: Toral, de 36 a 14 casillas. Declaración de Vidal; Declaración de Toral; Fila y columna reservadas para Lozano. Posibles: A1, A2, A3, C3, D3, E3, A4, C4, D4, E4, A5, C5, D5, E5.",
    "Ronda 1: Vidal, de 36 a 12 casillas. Declaración de Salcedo; Declaración de Vidal; Fila y columna reservadas para Lozano. Posibles: C2, D2, E2, C3, D3, E3, C4, D4, E4, C5, D5, E5.",
    "Ronda 1: Salcedo, de 36 a 20 casillas. Declaración de Salcedo. Posibles: C1, D1, E1, F1, C2, D2, E2, F2, C3, D3, E3, F3, C4, D4, E4, F4, C5, D5, E5, F5.",
    "Ronda 1: Arnáiz, de 36 a 15 casillas. Declaración de Salcedo; Fila y columna reservadas para Lozano. Posibles: A1, C1, D1, A2, C2, D2, A3, C3, D3, A4, C4, D4, A5, C5, D5.",
    "Ronda 2: Toral, de 14 a 4 casillas. Declaración de Vidal; Declaración de Arnáiz; Fila y columna reservadas para Brito. Posibles: C3, D3, C4, D4.",
    "Ronda 2: Vidal, de 12 a 9 casillas. Fila y columna reservadas para Brito. Posibles: C2, D2, E2, C3, D3, E3, C4, D4, E4.",
    "Ronda 2: Salcedo, de 20 a 4 casillas. Declaración de Salcedo; Declaración de Vidal; Filas o columnas reservadas por otros compañeros. Posibles: F1, F2, F3, F4.",
    "Ronda 2: Arnáiz, de 15 a 6 casillas. Declaración de Arnáiz; Fila y columna reservadas para Brito. Posibles: C2, D2, C3, D3, C4, D4.",
    "Ronda 3: Brito, de 2 a 1 casillas. Filas o columnas reservadas por otros compañeros. Posibles: A5.",
    "Ronda 3: Vidal, de 9 a 3 casillas. Declaración de Vidal; Filas o columnas reservadas por otros compañeros. Posibles: E2, E3, E4.",
    "Ronda 3: Salcedo, de 4 a 1 casillas. Declaración de Salcedo; Filas o columnas reservadas por otros compañeros. Posibles: F1.",
    "Ronda 3: Arnáiz, de 6 a 3 casillas. Declaración de Salcedo. Posibles: D2, D3, D4.",
    "Ronda 4: Toral, de 4 a 2 casillas. Declaración de Arnáiz. Posibles: C3, C4.",
    "Ronda 4: Vidal, de 3 a 1 casillas. Declaración de Salcedo. Posibles: E2.",
    "Ronda 5: Arnáiz, de 3 a 1 casillas. Fila y columna reservadas para Vidal; Solo este jugador puede ocupar la zona clave. Posibles: D4.",
    "Ronda 6: Toral, de 2 a 1 casillas. Declaración de Arnáiz. Posibles: C3."
  ]
}
];
