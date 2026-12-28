/* Catálogo importado y verificado. */
window.FOOTBOKU_CASOS = [
  {
    "numero": 1,
    "fecha": "2026-12-12",
    "tipo": "propia",
    "titulo": "El córner del termo",
    "partido": {
      "rival": "CD Vallejo",
      "minuto": 89,
      "marcador": "1-1"
    },
    "entradilla": "Minuto 89. Córner del Vallejo, rechace, y el balón acaba en nuestra portería. La imagen no deja ver quién lo tocó, pero sí dónde: C5 o D5.",
    "contacto": [
      "C5",
      "D5"
    ],
    "fijo": {
      "id": 11,
      "casilla": "A1"
    },
    "pistaInicial": "{2}, {4} y {9} están encadenados por filas. ¿En qué fila puede estar {2} para que todos quepan y {1} siga en nuestro campo?",
    "jugadores": [
      {
        "id": 1,
        "texto": "¡Yo estaba en nuestro campo, defendiendo con mi vida!",
        "declaracion": [
          {
            "t": "zona",
            "j": 1,
            "z": "campoPropio"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 2,
        "texto": "Acababa de volver… Estaba dos columnas a la derecha de {6}.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 2,
            "ref": 6,
            "d": 2
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      },
      {
        "id": 4,
        "texto": "Que conste en acta: estaba dos filas por detrás de {2} y una columna a su izquierda.",
        "declaracion": [
          {
            "t": "filas",
            "j": 4,
            "ref": 2,
            "d": 2
          },
          {
            "t": "columnas",
            "j": 4,
            "ref": 2,
            "d": -1
          }
        ],
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 6,
        "texto": "Estaba en el círculo central. Exactamente dentro del círculo.",
        "declaracion": [
          {
            "t": "zona",
            "j": 6,
            "z": "circulo"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 9,
        "texto": "Bajé a defender, que no se repita: estaba una fila por detrás de {4}.",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": 4,
            "d": 1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 11,
        "texto": "Estaba en A1. Creo. Sí, en A1.",
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      }
    ],
    "cierre": "El delantero bajó a ayudar y el rechace le pegó a él.",
    "razonamiento": [
      "{2}, {4} y {9} forman una cadena: {4} dos filas por detrás de {2} y {9} una más. {2} no puede estar en la fila 1, que es de {11}. Si estuviera en la 3, {4} y {9} ocuparían las filas 5 y 6 y {1} no tendría sitio en nuestro campo. Por tanto: {2} en la fila 2, {4} en la 4 y {9} en la 5.",
      "{6}, en el círculo central, queda en la fila 3. {1}, en la 6.",
      "Si {6} estuviera en C3, {2} iría a E2 y {4} a D4. A {9} y {1} solo les quedarían las columnas B y F, y nadie estaría en la zona clave. Así que {6} está en D3, {2} en F2 y {4} en E4.",
      "Quedan las columnas B y C para {9} (fila 5) y {1} (fila 6). Alguien tiene que estar en C5 o D5: {9} en C5 y {1} en B6."
    ],
    "relato": "El delegado dejó el termo junto a la cámara y fue a buscar vasos. Cuando volvió, había café en la mesa y un gol en nuestra portería. El míster pide revisar la jugada; el delegado pide que nadie utilice la palabra «derrame».",
    "firma": "ea4aa7b49e4ad827a1262d5489b32f9ef6f0b223004afe0a075589b004078e9d",
    "dificultad": "Difícil",
    "revision": "ee7118ac88a18c480ae531d3b2a93842db4178282e7e6778150035f3672b5540",
    "compatibilidad040": {
      "firma": "ea4aa7b49e4ad827a1262d5489b32f9ef6f0b223004afe0a075589b004078e9d",
      "revision": "ee7118ac88a18c480ae531d3b2a93842db4178282e7e6778150035f3672b5540"
    }
  },
  {
    "numero": 2,
    "fecha": "2026-12-13",
    "tipo": "propia",
    "titulo": "La servilleta táctica",
    "partido": {
      "rival": "Real Almenar",
      "minuto": 67,
      "marcador": "0-1"
    },
    "entradilla": "Contraataque del Almenar, centro raso y el balón se cuela tras tocar en uno de los nuestros, en C5 o D5. Cuatro bajaban escalonados y cada uno se fijó en el de delante.",
    "contacto": [
      "C5",
      "D5"
    ],
    "fijo": {
      "id": 1,
      "casilla": "B6"
    },
    "pistaInicial": "{10}, {3}, {5} y {8} ocupan cuatro filas seguidas. Con {1} en la fila 6, ¿dónde puede empezar esa escalera?",
    "jugadores": [
      {
        "id": 1,
        "texto": "Bajo palos, en B6. Un muro.",
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      },
      {
        "id": 3,
        "texto": "Una fila por detrás de {10}.",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": 10,
            "d": 1
          }
        ],
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 5,
        "texto": "Íbamos escalonados, señores. Yo, una fila por detrás de {3}.",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": 3,
            "d": 1
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "¡Bajaba contentísimo, una fila por detrás de {5}!",
        "declaracion": [
          {
            "t": "filas",
            "j": 8,
            "ref": 5,
            "d": 1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "Estaba una columna a la izquierda de {5}. Creando, como siempre.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 10,
            "ref": 5,
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      },
      {
        "id": 7,
        "texto": "¡Una columna a la derecha de {5}, listo para salir a la contra!",
        "declaracion": [
          {
            "t": "columnas",
            "j": 7,
            "ref": 5,
            "d": 1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "cierre": "{8} llegaba lanzado y no pudo apartarse.",
    "razonamiento": [
      "{10}, {3}, {5} y {8} ocupan cuatro filas seguidas. {1} tiene la 6, así que la escalera empieza en la fila 1 o en la 2.",
      "Si empezara en la 1, {7} ocuparía la fila 5 y tendría que estar en la zona clave, en C o D. Entonces {5} estaría en B o C y {10}, en A o B. Con {1} en B, no hay combinación posible. La escalera empieza en la fila 2: {10} en la 2, {3} en la 3, {5} en la 4, {8} en la 5 y {7} en la 1.",
      "{8} es el único de la fila 5, así que está en C5 o D5. {10}, {5} y {7} ocupan tres columnas seguidas sin usar la B de {1} ni la de {8}. Solo es posible con {8} en C y el trío en D, E y F.",
      "{10} en D2, {5} en E4, {7} en F1, {3} en A3 y {8} en C5."
    ],
    "relato": "El plan para defender la contra estaba dibujado en una servilleta. El problema es que el míster también había apuntado allí el pedido del bar. Ahora toca averiguar qué ocurrió en el campo antes de decidir si había que cerrar espacios o traer tres tortillas.",
    "firma": "4fed72862aae4748b339727147f29d9a519bed2e89daf177b8ac0dfbf85bd333",
    "dificultad": "Difícil",
    "revision": "93511e0da7fce6b669c54d28ed05f3b3180f1d419b10ac8f002b01047a0d16f6",
    "compatibilidad040": {
      "firma": "4fed72862aae4748b339727147f29d9a519bed2e89daf177b8ac0dfbf85bd333",
      "revision": "93511e0da7fce6b669c54d28ed05f3b3180f1d419b10ac8f002b01047a0d16f6"
    }
  },
  {
    "numero": 3,
    "fecha": "2026-12-14",
    "tipo": "propia",
    "titulo": "La excursión del portero",
    "partido": {
      "rival": "UD Cierzo",
      "minuto": 23,
      "marcador": "0-0"
    },
    "entradilla": "{1} salió a por un balón largo y no llegó. El rebote acabó en nuestra portería después de tocar en alguien situado en C5 o D5.",
    "contacto": [
      "C5",
      "D5"
    ],
    "fijo": {
      "id": 7,
      "casilla": "F2"
    },
    "pistaInicial": "{6} y {9} están en las filas 1–3 y {7} ya ocupa la 2. Piensa dónde puede estar {4} si está pegado a {6}.",
    "jugadores": [
      {
        "id": 1,
        "texto": "¡Salí como un león! No estaba en nuestra área, eso seguro.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 1,
            "z": "area"
          }
        ],
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 2,
        "texto": "Volvía a toda pastilla. Estaba más a la izquierda que {6} y no estaba pegado a {4}.",
        "declaracion": [
          {
            "t": "izq",
            "j": 2,
            "ref": 6
          },
          {
            "t": "noPegado",
            "j": 2,
            "ref": 4
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 4,
        "texto": "Estaba pegado a {6}. Cubriendo, como corresponde a mi puesto.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 4,
            "ref": 6
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 6,
        "texto": "No estaba en nuestro campo. Probabilidad: cero.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 6,
            "z": "campoPropio"
          }
        ],
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      },
      {
        "id": 7,
        "texto": "¡Arriba, en F2, preparado para la contra!",
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 9,
        "texto": "Estaba en el campo rival, que es donde se marcan los goles.",
        "declaracion": [
          {
            "t": "zona",
            "j": 9,
            "z": "campoRival"
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      }
    ],
    "cierre": "{2} cerró hacia dentro para cubrir la portería vacía y el rebote le dio en la pierna.",
    "razonamiento": [
      "{9} y {6} están en el campo rival (filas 1–3), pero la fila 2 es de {7}. {4} está pegado a {6} y no puede subir a la fila 2 ni a la 1, así que {6} está en la fila 3, {9} en la 1 y {4} en la 4.",
      "{2} y {1} se reparten las filas 5 y 6. {1} no está en nuestra área: tiene que estar en la columna A, porque la F es de {7}.",
      "Alguien debe estar en C5 o D5, y {1}, en la columna A, no puede. {2} está en la fila 5, dentro de la zona; {1}, en A6.",
      "{2} no está pegado a {4}, que está en la fila 4. Si {2} estuviera en D5, {6} tendría que estar en E y {4} no tendría columna válida. Por tanto: {2} en C5, {6} en D3, {4} en E4 y {9} en B1."
    ],
    "relato": "El banquillo oyó una voz, vio movimiento y empezó a dar instrucciones al mismo tiempo. Después del gol, todos aseguran que su instrucción era la buena. La cámara no conserva las opiniones: conserva una parte de la jugada. Con eso tendrás que trabajar.",
    "firma": "4a129c7d064536bc0051ae620a49e3593e0e20a99b22303ce9f3d84a0741a4aa",
    "dificultad": "Media",
    "revision": "ac6635ad61be172876167dda70ed7a2b48efa880748f2ab08be80f5b615a433a",
    "compatibilidad040": {
      "firma": "4a129c7d064536bc0051ae620a49e3593e0e20a99b22303ce9f3d84a0741a4aa",
      "revision": "ac6635ad61be172876167dda70ed7a2b48efa880748f2ab08be80f5b615a433a"
    }
  },
  {
    "numero": 4,
    "fecha": "2026-12-15",
    "tipo": "perdida",
    "titulo": "Salir jugando, por favor",
    "partido": {
      "rival": "Sporting Barrancas",
      "minuto": 55,
      "marcador": "2-2"
    },
    "entradilla": "Sacábamos el balón jugado desde atrás con la defensa adelantada. Alguien lo perdió en C3 o D3 y la contra acabó en gol.",
    "contacto": [
      "C3",
      "D3"
    ],
    "fijo": {
      "id": 9,
      "casilla": "F1"
    },
    "pistaInicial": "{6} está en nuestra área, y {3} y {4} se escalonan por delante de él. ¿Puede {6} estar en la fila 6 sin dejar a {1} fuera de nuestro campo?",
    "jugadores": [
      {
        "id": 1,
        "texto": "¡Estaba en nuestro campo, dos columnas a la derecha de {6}, vigilándolo todo!",
        "declaracion": [
          {
            "t": "zona",
            "j": 1,
            "z": "campoPropio"
          },
          {
            "t": "columnas",
            "j": 1,
            "ref": 6,
            "d": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "Una fila por delante de {6}.",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": 6,
            "d": -1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 4,
        "texto": "Estaba una fila por delante de {3}. Y el pase me llegó mal, que conste.",
        "declaracion": [
          {
            "t": "filas",
            "j": 4,
            "ref": 3,
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      },
      {
        "id": 6,
        "texto": "Me incrusté entre los centrales: estaba en nuestra área. Movimiento de manual.",
        "declaracion": [
          {
            "t": "zona",
            "j": 6,
            "z": "area"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 7,
        "texto": "¡Más a la derecha que {6}, abierto y pidiéndola!",
        "declaracion": [
          {
            "t": "der",
            "j": 7,
            "ref": 6
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      },
      {
        "id": 9,
        "texto": "Arriba, en F1, esperando el balón largo. Que nunca llegó.",
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      }
    ],
    "cierre": "{4} se animó a conducir y le robaron con toda la defensa por delante del balón.",
    "razonamiento": [
      "{6} está en nuestra área, en la fila 5 o en la 6. Si estuviera en la 6, {3} ocuparía la 5 y {4} la 4, y {1} no tendría fila en nuestro campo. Por tanto: {6} en la fila 5, {3} en la 4, {4} en la 3, {1} en la 6 y {7} en la 2.",
      "{4} es el único de la fila 3, así que es quien está en la zona de la pérdida: C3 o D3.",
      "La columna A tiene que estar ocupada por alguien. {6} está en el área (B–E), {1} está a su derecha, {7} también y {4} está en C o D. Solo puede ser {3}: A4.",
      "Si {6} estuviera en C5, {1} iría a E6 y {4} a D3, y a {7} solo le quedaría la columna B, a la izquierda de {6}. Imposible. {6} en B5, {1} en D6, {4} en C3 y {7} en E2."
    ],
    "relato": "El míster había pedido una salida limpia. Después de la pérdida, el utilero apareció con una fregona. Nadie quiere explicarle la diferencia todavía: primero hay que ordenar las posiciones y después discutir qué entendió cada uno por «limpia».",
    "firma": "7e448315c5da010083e6c34118f1a7f9cfe57bd0b310fc241e9f816008a764f8",
    "dificultad": "Difícil",
    "revision": "2aa33d6a2f6ae8972b9bf4b8401e0ecdf96d6ce716f2262c5fd770db6087bfa0",
    "compatibilidad040": {
      "firma": "7e448315c5da010083e6c34118f1a7f9cfe57bd0b310fc241e9f816008a764f8",
      "revision": "2aa33d6a2f6ae8972b9bf4b8401e0ecdf96d6ce716f2262c5fd770db6087bfa0"
    }
  },
  {
    "numero": 5,
    "fecha": "2026-12-16",
    "tipo": "marca",
    "titulo": "La lista de invitados",
    "partido": {
      "rival": "CF Peñaplata",
      "minuto": 81,
      "marcador": "1-1"
    },
    "entradilla": "Falta lateral. Su 9 se queda solo en D6 y remata a placer. Quien tenía que marcarlo estaba justo delante, en C5, D5 o E5.",
    "contacto": [
      "C5",
      "D5",
      "E5"
    ],
    "fijo": {
      "id": 9,
      "casilla": "B2"
    },
    "rivales": [
      {
        "nombre": "Rematador rival",
        "dorsal": "9",
        "casilla": "D6"
      }
    ],
    "pistaInicial": "{11} es fácil de situar. Después, piensa en las parejas {7}–{5} y {2}–{8}: cada una ocupa dos filas separadas por otra.",
    "jugadores": [
      {
        "id": 2,
        "texto": "No estaba en la banda derecha. Raro en mí, lo sé.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 2,
            "z": "bandaDer"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 5,
        "texto": "Salimos al corte: estaba dos filas por delante de {7} y más a la izquierda que {2}.",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": 7,
            "d": -2
          },
          {
            "t": "izq",
            "j": 5,
            "ref": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      },
      {
        "id": 8,
        "texto": "¡No estaba en la banda derecha y estaba dos filas por delante de {2}! Qué buen día hace.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 8,
            "z": "bandaDer"
          },
          {
            "t": "filas",
            "j": 8,
            "ref": 2,
            "d": -2
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 7,
        "texto": "¡Bajé volando, pero no estaba pegado a {2}!",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 7,
            "ref": 2
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      },
      {
        "id": 9,
        "texto": "Estaba arriba, en B2, de vacaciones.",
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 11,
        "texto": "Estaba más a la izquierda que {9}. Eso lo tengo claro. Creo.",
        "declaracion": [
          {
            "t": "izq",
            "j": 11,
            "ref": 9
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "cierre": "El lateral se fue al balón y dejó libre al rematador a su espalda.",
    "razonamiento": [
      "{11} está a la izquierda de {9} (columna B): columna A. {2} y {8} no están en la banda derecha y {5} está a la izquierda de {2}, así que la columna F es de {7}.",
      "{9} tiene la fila 2. Las parejas {7}–{5} y {2}–{8} necesitan dos filas separadas por otra. Las combinaciones posibles son 3–1 con 6–4, o 5–3 con 6–4. En la primera, {11} ocuparía A5 y nadie estaría en la zona clave. Por tanto: filas 5–3 y 6–4, y {11} en A1.",
      "Si {7} estuviera en la fila 5, sería F5, fuera de la zona, y {2} quedaría en la 6: nadie en la zona. {7} en F6, {5} en la fila 4, {2} en la 5 y {8} en la 3.",
      "{2} debe estar en la zona y no puede estar pegado a {7}, así que no está en E5: está en C5 o D5. {5}, a su izquierda y en una de las columnas libres (C, D o E), solo puede estar en C. {2} en D5 y {8} en E3."
    ],
    "relato": "El delegado encontró en el banquillo una lista con los invitados del presidente. El entrenador creyó que era el reparto de marcas. Aún no sabemos si alguien llegó a leerla; sí sabemos que hubo un rematador al que nadie consiguió molestar.",
    "firma": "c5ad2925e19c3bcff372c8daf0889254a734239ca2f6823f782871c0ad0381fd",
    "dificultad": "Media",
    "revision": "a07729974baa9985fc9ba763e0809263d00c533c457a2b9499307e2b759134f9",
    "compatibilidad040": {
      "firma": "c5ad2925e19c3bcff372c8daf0889254a734239ca2f6823f782871c0ad0381fd",
      "revision": "a07729974baa9985fc9ba763e0809263d00c533c457a2b9499307e2b759134f9"
    }
  },
  {
    "numero": 6,
    "fecha": "2026-12-17",
    "tipo": "centro",
    "titulo": "La banda de acceso libre",
    "partido": {
      "rival": "CD Monteagudo",
      "minuto": 74,
      "marcador": "0-0"
    },
    "entradilla": "Su lateral sube por nuestra banda derecha y centra sin oposición. Quien tenía que salir a presionarlo estaba en F4, F5 o F6.",
    "contacto": [
      "F4",
      "F5",
      "F6"
    ],
    "fijo": {
      "id": 9,
      "casilla": "A2"
    },
    "rivales": [
      {
        "nombre": "Lateral rival",
        "dorsal": "3",
        "casilla": "F6"
      }
    ],
    "pistaInicial": "{10} está pegado a {9} y {6} está justo detrás de él. Empieza por ahí.",
    "jugadores": [
      {
        "id": 1,
        "texto": "¡Dos columnas a la derecha de {9}, colocadísimo!",
        "declaracion": [
          {
            "t": "columnas",
            "j": 1,
            "ref": 9,
            "d": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      },
      {
        "id": 15,
        "texto": "Perdón… Estaba dos filas por delante de {1}.",
        "declaracion": [
          {
            "t": "filas",
            "j": 15,
            "ref": 1,
            "d": -2
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "Una fila por detrás de {9}. Exactamente una.",
        "declaracion": [
          {
            "t": "filas",
            "j": 6,
            "ref": 9,
            "d": 1
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      },
      {
        "id": 7,
        "texto": "¡Volvía, volvía, volvía! Una columna a la derecha de {15}.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 7,
            "ref": 15,
            "d": 1
          }
        ],
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 9,
        "texto": "Arriba, en A2. Alguien tiene que esperar los goles.",
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 10,
        "texto": "Estaba pegado a {9}. Esperando que me la dieran, claro.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 10,
            "ref": 9
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "cierre": "El extremo volvía tarde y no llegó a cerrar el centro.",
    "razonamiento": [
      "{6} está una fila por detrás de {9}: fila 3. {1}, dos columnas a la derecha de {9}: columna C.",
      "{10} está pegado a {9} (A2). Sin usar la columna A ni las filas 2 y 3, solo le queda B1.",
      "Quedan las filas 4, 5 y 6 para {15}, {7} y {1}. {15} está dos filas por delante de {1}: {1} en la fila 6, {15} en la 4 y {7} en la 5. {1} en C6.",
      "{6}, {15} y {7} se reparten las columnas D, E y F. {7} está a la derecha de {15}, así que {15} no puede ocupar la F. Si la F fuera de {6} (F3), nadie estaría en la zona clave. {7} en F5, {15} en E4 y {6} en D3."
    ],
    "relato": "Un aficionado comparó nuestra banda con una puerta automática. La directiva estudia cobrar entrada; el míster prefiere estudiar el centro. Los jugadores están dispuestos a explicar dónde estaban, siempre que no se les pida volver a correr la jugada.",
    "firma": "e26b1fdd6e6c5305f91aaaa2ed253657b18a40330de6ea31a92885804b896b89",
    "dificultad": "Fácil",
    "revision": "990649eac5af574b7043a57641b02bd4a33cc713ebbb4c27f11fb19f1322ba78",
    "compatibilidad040": {
      "firma": "e26b1fdd6e6c5305f91aaaa2ed253657b18a40330de6ea31a92885804b896b89",
      "revision": "990649eac5af574b7043a57641b02bd4a33cc713ebbb4c27f11fb19f1322ba78"
    }
  },
  {
    "numero": 7,
    "fecha": "2026-12-18",
    "tipo": "fuera",
    "titulo": "El brazo del banquillo",
    "partido": {
      "rival": "Racing Albarda",
      "minuto": 38,
      "marcador": "1-0"
    },
    "entradilla": "Tirábamos la línea del fuera de juego y su delantero se quedó solo ante {1}. Alguien se quedó atrás, en la línea B5–E5, y lo habilitó.",
    "contacto": [
      "B5",
      "C5",
      "D5",
      "E5"
    ],
    "fijo": {
      "id": 9,
      "casilla": "B2"
    },
    "rivales": [
      {
        "nombre": "Delantero rival",
        "dorsal": "11",
        "casilla": "D4"
      }
    ],
    "pistaInicial": "{10} y {5} se pueden situar a partir de {9}. Luego piensa en qué filas caben {1} y {3}.",
    "jugadores": [
      {
        "id": 1,
        "texto": "¿En el círculo central? ¡Ni de broma! Estaba una columna a la derecha de {5}.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 1,
            "z": "circulo"
          },
          {
            "t": "columnas",
            "j": 1,
            "ref": 5,
            "d": 1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 3,
        "texto": "Una fila por delante de {5}.",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": 5,
            "d": -1
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      },
      {
        "id": 5,
        "texto": "Estábamos en nuestra área, una columna a la derecha de {9}. Tirando la línea, como siempre.",
        "declaracion": [
          {
            "t": "zona",
            "j": 5,
            "z": "area"
          },
          {
            "t": "columnas",
            "j": 5,
            "ref": 9,
            "d": 1
          }
        ],
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 7,
        "texto": "¡En la banda derecha, pegado a la cal!",
        "declaracion": [
          {
            "t": "zona",
            "j": 7,
            "z": "bandaDer"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 9,
        "texto": "Yo estaba arriba, en B2. El fuera de juego es cosa de los de atrás.",
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "Más a la derecha que {3} y una fila por delante de {9}. Arriba, donde vive el talento.",
        "declaracion": [
          {
            "t": "der",
            "j": 10,
            "ref": 3
          },
          {
            "t": "filas",
            "j": 10,
            "ref": 9,
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      }
    ],
    "cierre": "El capitán se quedó un paso por detrás de la línea y habilitó al delantero.",
    "razonamiento": [
      "{10} está una fila por delante de {9}: fila 1. {5} está en nuestra área y una columna a la derecha de {9}: columna C, en la fila 5 o en la 6.",
      "{1} está una columna a la derecha de {5}: columna D. Las filas 1 y 2 están ocupadas y D3 y D4 son del círculo central, así que {1} está en D5 o D6.",
      "Si {5} estuviera en C6, {3} ocuparía la fila 5 y {1} se quedaría sin fila. Por tanto: {5} en C5, {3} en la fila 4 y {1} en D6.",
      "{7}, en la banda derecha, ocupa la única fila libre: F3. A {3} le quedan las columnas A y E. Si estuviera en E, {10}, que está a su derecha, necesitaría la F, que es de {7}. {3} en A4 y {10} en E1. {5} es el único en la línea B5–E5."
    ],
    "relato": "La protesta por el gol fue la acción más coordinada del partido. El delegado propone entrenarla los martes. El míster ha pedido guardar los brazos y sacar la pizarra: antes de protestar otra vez quiere entender qué pasó con la línea.",
    "firma": "ea98685086ce0d99af54875b2f862e0e56ac565c3e47a700a34abe0c639835ae",
    "dificultad": "Media",
    "revision": "591258ae1cf14c9d65a149c0d18192b392783eeee935715d98b79e3fa1b4f272",
    "compatibilidad040": {
      "firma": "ea98685086ce0d99af54875b2f862e0e56ac565c3e47a700a34abe0c639835ae",
      "revision": "591258ae1cf14c9d65a149c0d18192b392783eeee935715d98b79e3fa1b4f272"
    }
  },
  {
    "numero": 8,
    "fecha": "2026-12-19",
    "tipo": "propia",
    "mentiroso": true,
    "titulo": "La declaración sin firma",
    "partido": {
      "rival": "CD Vallejo",
      "minuto": 90,
      "marcador": "2-2"
    },
    "entradilla": "Último minuto de la vuelta contra el Vallejo, otro rechace y otro gol en propia en C5 o D5. Esta vez, el responsable no dice la verdad: su declaración es falsa. Todas las demás son ciertas.",
    "contacto": [
      "C5",
      "D5"
    ],
    "fijo": {
      "id": 5,
      "casilla": "E4"
    },
    "pistaInicial": "Fíjate en {9} y {6}: los dos dicen estar pegados al otro. ¿Puede mentir alguno de ellos?",
    "jugadores": [
      {
        "id": 2,
        "texto": "¿En el área rival? Esta vez no, lo prometo.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 2,
            "z": "areaRival"
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      },
      {
        "id": 5,
        "texto": "Estábamos en E4, como manda la pizarra.",
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 6,
        "texto": "Estaba pegado a {9} y dos columnas a la derecha de {10}. Datos verificables.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 6,
            "ref": 9
          },
          {
            "t": "columnas",
            "j": 6,
            "ref": 10,
            "d": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 9,
        "texto": "Estaba pegado a {6}. Palabra de delantero.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 9,
            "ref": 6
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "Dos filas por delante de {6}, esperando para crear.",
        "declaracion": [
          {
            "t": "filas",
            "j": 10,
            "ref": 6,
            "d": -2
          }
        ],
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      },
      {
        "id": 11,
        "texto": "Yo estaba dos columnas a la derecha de {6}, lejos de todo el lío.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 11,
            "ref": 6,
            "d": 2
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "cierre": "{11} ni siquiera sabía dónde estaba, pero el balón sí lo encontró.",
    "razonamiento": [
      "{9} y {6} dicen estar pegados el uno al otro. Si uno mintiera, la frase del otro, que es verdad, haría cierta también la suya. Ninguno de los dos es el mentiroso.",
      "{2} tampoco: el responsable está en la fila 5, y allí su frase («no estaba en el área rival») sería verdad.",
      "Si mintiera {10}, estaría en C5 o D5 y {6}, dos columnas a su derecha, caería en la columna E (la de {5}) o en la F, con {11} fuera del campo. Imposible.",
      "Si mintiera {6}, estaría en D5 (en C5, {11} caería en la E de {5}), {11} en la F, {9} en C6 y {10} en A3. A {2} solo le quedaría B1 o B2, dentro del área rival. Imposible.",
      "El mentiroso es {11}. Con los demás diciendo la verdad: {6} en la fila 3 y {10} en la 1, {9} pegado a {6} en la fila 2, {2} en la 6. La única combinación de columnas es {10} A1, {9} B2, {6} C3, {11} D5 y {2} F6."
    ],
    "relato": "En la carpeta del partido apareció una declaración sin firma. El míster anunció que alguien estaba mintiendo y el vestuario empezó a hablar de impresoras. Hoy el expediente exige más cuidado: habrá que comprobar qué versión no puede sostenerse.",
    "firma": "8c80952eeff9c29428e7c29ea40931641a9b48a7e3a5292089be3bae28dc571a",
    "dificultad": "Difícil",
    "revision": "27d8bac20f4beb1248d328832767286b4642a34ee9c54f7fcb9ae518f808ad1b",
    "compatibilidad040": {
      "firma": "8c80952eeff9c29428e7c29ea40931641a9b48a7e3a5292089be3bae28dc571a",
      "revision": "27d8bac20f4beb1248d328832767286b4642a34ee9c54f7fcb9ae518f808ad1b"
    }
  },
  {
    "numero": 9,
    "fecha": "2026-12-20",
    "tipo": "salida",
    "titulo": "La orden de salir",
    "partido": {
      "rival": "UD Cierzo",
      "minuto": 61,
      "marcador": "1-2"
    },
    "entradilla": "Uno de los nuestros salió a por el balón a destiempo y dejó un hueco a su espalda por el que entró el pase del gol. Salió desde C4 o D4.",
    "contacto": [
      "C4",
      "D4"
    ],
    "fijo": {
      "id": 9,
      "casilla": "B1"
    },
    "pistaInicial": "Empieza por {6}. ¿Qué pasaría si estuviera en la fila 4?",
    "jugadores": [
      {
        "id": 2,
        "texto": "Estaba dos filas por detrás de {15}. ¡Por una vez, atrás!",
        "declaracion": [
          {
            "t": "filas",
            "j": 2,
            "ref": 15,
            "d": 2
          }
        ],
        "comentario": "Esto con el vídeo a velocidad normal parecía una buena idea."
      },
      {
        "id": 4,
        "texto": "No estaba en el campo rival. Mi sitio es atrás, como debe ser.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 4,
            "z": "campoRival"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 6,
        "texto": "Estaba en el círculo central. Ni un centímetro fuera.",
        "declaracion": [
          {
            "t": "zona",
            "j": 6,
            "z": "circulo"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 9,
        "texto": "Arriba, en B1. Hoy no me toca a mí.",
        "comentario": "Yo colaboro, pero que conste en acta que venía de correr."
      },
      {
        "id": 11,
        "texto": "Estaba una columna a la izquierda de {9}. Lo vi en la repetición.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 11,
            "ref": 9,
            "d": -1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 15,
        "texto": "Perdón, perdón… Estaba pegado a {4}.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 15,
            "ref": 4
          }
        ],
        "comentario": "Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta."
      }
    ],
    "cierre": "El canterano salió a presionar sin que nadie le cubriera la espalda.",
    "razonamiento": [
      "{11} está una columna a la izquierda de {9}: columna A. {6}, en el círculo central, está en la fila 3 o en la 4.",
      "Si {6} estuviera en la fila 4, {15} y {2} (dos filas por detrás) ocuparían la 3 y la 5, y {4}, pegado a {15} y en nuestro campo, necesitaría la fila 4, que estaría ocupada. Por tanto, {6} está en la fila 3.",
      "Con las filas 2, 4, 5 y 6 libres, {15} y {2} solo pueden ocupar la 4 y la 6 (si {15} estuviera en la 2, {4} no podría estar pegado a él en nuestro campo). {4} queda en la 5 y {11} en la 2.",
      "{15} es el único de la fila 4, así que es quien salió desde C4 o D4. {6} ocupa la otra de las columnas C y D. {4} está pegado a {15}, en una columna entre la C y la F. Solo funciona con {15} en D4 y {4} en E5. {6} en C3 y {2} en F6."
    ],
    "relato": "En la grabación del banquillo se oye «¡sal!». El delegado cree que alguien estaba preparando un bocadillo. El entrenador insiste en que hablaba de fútbol. La discusión sobre el audio puede esperar; el hueco que dejó aquella salida, no.",
    "firma": "5e5e06dd200dfd863950733d4c737ad78a46a0e0e7b169d69481baecb18e512f",
    "dificultad": "Difícil",
    "revision": "8ee19ed4b2a75d6ba3f11b58f630f74ec70e1f673b12e40f9338772a45c1f5df",
    "compatibilidad040": {
      "firma": "5e5e06dd200dfd863950733d4c737ad78a46a0e0e7b169d69481baecb18e512f",
      "revision": "8ee19ed4b2a75d6ba3f11b58f630f74ec70e1f673b12e40f9338772a45c1f5df"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 5,
      "casilla": "A4"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "A4"
      },
      {
        "id": 2,
        "casilla": "C1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E5"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C6"
      }
    ],
    "contacto": [
      "D6",
      "C6"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en A4.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en C1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 4,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 4,
            "ref": "R9"
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 9,
        "texto": "no estaba en nuestro campo.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 9,
            "z": "campoPropio"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "estaba más a la derecha que Arnáiz.",
        "declaracion": [
          {
            "t": "der",
            "j": 6,
            "ref": 11
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 11,
        "texto": "estaba dos filas por detrás de Brito.",
        "declaracion": [
          {
            "t": "filas",
            "j": 11,
            "ref": 2,
            "d": 2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-1088",
    "generacion": {
      "semilla": 731913,
      "intento": 1088,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "957ec28cc29dbe9a4911764af8b732bd93384c2ef146e97c50978125d2ae2417"
    },
    "numero": 10,
    "fecha": "2026-12-21",
    "titulo": "El banderín torcido",
    "relato": "La cinta del archivo lleva una nota sobre un banderín torcido. El míster lo había incluido entre las posibles explicaciones del gol. Tú decides empezar por las camisetas: el banderín, de momento, no ha presentado ninguna declaración.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 58,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del último toque en D6 o C6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "957ec28cc29dbe9a4911764af8b732bd93384c2ef146e97c50978125d2ae2417",
    "dificultad": "Fácil",
    "revision": "2e0532729b853953d9c176b18efd1fb4a816701d2edabdd5de512961dab8ace5",
    "compatibilidad040": {
      "firma": "957ec28cc29dbe9a4911764af8b732bd93384c2ef146e97c50978125d2ae2417",
      "revision": "2e0532729b853953d9c176b18efd1fb4a816701d2edabdd5de512961dab8ace5"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 5,
      "casilla": "C1"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "C1"
      },
      {
        "id": 6,
        "casilla": "F2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C6"
      }
    ],
    "contacto": [
      "D6",
      "C6"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en C1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en F2.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 9,
        "texto": "estaba tres filas por detrás de Toral.",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": 5,
            "d": 3
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 3,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 3,
            "ref": "R9"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 2,
        "texto": "estaba tres columnas a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 2,
            "ref": "R7",
            "d": -3
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 7,
        "texto": "estaba más a la derecha que Lozano.",
        "declaracion": [
          {
            "t": "der",
            "j": 7,
            "ref": 9
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-334",
    "generacion": {
      "semilla": 731913,
      "intento": 334,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "dd168bae70267154514cecef27182cdbc1bd3293eabbe4d457dbdf9346a4775f"
    },
    "numero": 11,
    "fecha": "2026-12-22",
    "titulo": "La pizarra de quita y pon",
    "relato": "Antes del partido se cambiaron los imanes de la pizarra. Después, todos aseguran que su marca debía de ser otro imán. El utilero ha traído pegamento, pero quizá resulte más útil averiguar quién estaba realmente en la zona del remate.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 80,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del rematador en D6 o C6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "dd168bae70267154514cecef27182cdbc1bd3293eabbe4d457dbdf9346a4775f",
    "dificultad": "Fácil",
    "revision": "f18090c9145371da9bb95f00c89413c6b1e216dcb2d09aca96b159a78f9de79f",
    "compatibilidad040": {
      "firma": "dd168bae70267154514cecef27182cdbc1bd3293eabbe4d457dbdf9346a4775f",
      "revision": "f18090c9145371da9bb95f00c89413c6b1e216dcb2d09aca96b159a78f9de79f"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 9,
      "casilla": "C2"
    },
    "fijos": [
      {
        "id": 9,
        "casilla": "C2"
      },
      {
        "id": 11,
        "casilla": "B6"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "A1"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C4"
      }
    ],
    "contacto": [
      "C4",
      "D3"
    ],
    "jugadores": [
      {
        "id": 9,
        "texto": "La imagen confirma mi posición en C2.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en B6.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "no estaba en la banda derecha.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 5,
            "z": "bandaDer"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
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
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 15,
        "texto": "estaba dos filas por detrás de Lozano; además, estaba dos columnas a la derecha de Lozano.",
        "declaracion": [
          {
            "t": "filas",
            "j": 15,
            "ref": 9,
            "d": 2
          },
          {
            "t": "columnas",
            "j": 15,
            "ref": 9,
            "d": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 8,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 8,
            "ref": "R9"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-541",
    "generacion": {
      "semilla": 731913,
      "intento": 541,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "1b2b571741baf8b9dc7e9d05a67a226f7470bfd29be2ea613ae0b2554d030051"
    },
    "numero": 12,
    "fecha": "2026-12-23",
    "titulo": "El mensaje del intermedio",
    "relato": "En el descanso, el míster mandó un mensaje al grupo: «Con calma». Alguien respondió con un pulgar y alguien preguntó por las camisetas de recambio. La pérdida de balón quedó grabada; la interpretación del mensaje sigue pendiente de debate.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 48,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la pérdida en C4 o D3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "1b2b571741baf8b9dc7e9d05a67a226f7470bfd29be2ea613ae0b2554d030051",
    "dificultad": "Media",
    "revision": "04924ebe49963a1368ff40d2067eaa49ecdcbd81a4f48b24119cb3dd38d059e4",
    "compatibilidad040": {
      "firma": "1b2b571741baf8b9dc7e9d05a67a226f7470bfd29be2ea613ae0b2554d030051",
      "revision": "04924ebe49963a1368ff40d2067eaa49ecdcbd81a4f48b24119cb3dd38d059e4"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 8,
    "tipo": "centro",
    "fijo": {
      "id": 7,
      "casilla": "B1"
    },
    "fijos": [
      {
        "id": 7,
        "casilla": "B1"
      },
      {
        "id": 15,
        "casilla": "C3"
      },
      {
        "id": 5,
        "casilla": "A5"
      },
      {
        "id": 1,
        "casilla": "G7"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "H3"
      }
    ],
    "contacto": [
      "H3",
      "H4"
    ],
    "jugadores": [
      {
        "id": 7,
        "texto": "La imagen confirma mi posición en B1.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 15,
        "texto": "La imagen confirma mi posición en C3.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en A5.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 1,
        "texto": "La imagen confirma mi posición en G7.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 8,
        "texto": "estaba en nuestra área.",
        "declaracion": [
          {
            "t": "zona",
            "j": 8,
            "z": "area"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "estaba una columna a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": "R7",
            "d": 1
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "estaba dos filas por delante de Arnáiz.",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": 11,
            "d": -2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 11,
        "texto": "estaba tres columnas a la izquierda de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 11,
            "ref": "R9",
            "d": -3
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-1247",
    "generacion": {
      "semilla": 731913,
      "intento": 1247,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "c225742817528c13a1505eb4c5c089d7899f5c29d62fd5e8733b2608f832f34a"
    },
    "numero": 13,
    "fecha": "2026-12-24",
    "titulo": "La caseta de los comentarios",
    "relato": "La radio del campo describió el centro con tanta tranquilidad que parecía estar dando el tiempo. En nuestro banquillo no compartían el pronóstico. El delegado ha guardado la grabación: hoy toca separar lo que se dijo de lo que ocurrió.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 58,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del centro en H3 o H4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "c225742817528c13a1505eb4c5c089d7899f5c29d62fd5e8733b2608f832f34a",
    "dificultad": "Fácil",
    "revision": "fe2fc65e0637d4185d1d3e5de82a91642c5a1ba1578ab5c2475c667bcb836b4c",
    "compatibilidad040": {
      "firma": "c225742817528c13a1505eb4c5c089d7899f5c29d62fd5e8733b2608f832f34a",
      "revision": "fe2fc65e0637d4185d1d3e5de82a91642c5a1ba1578ab5c2475c667bcb836b4c"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 7,
    "tipo": "fuera",
    "fijo": {
      "id": 1,
      "casilla": "B7"
    },
    "fijos": [
      {
        "id": 1,
        "casilla": "B7"
      },
      {
        "id": 11,
        "casilla": "D1"
      },
      {
        "id": 10,
        "casilla": "F4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "B1"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "G6"
      }
    ],
    "contacto": [
      "G5",
      "G6"
    ],
    "jugadores": [
      {
        "id": 1,
        "texto": "La imagen confirma mi posición en B7.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en D1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en F4.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 15,
        "texto": "estaba más a la izquierda que Requena.",
        "declaracion": [
          {
            "t": "izq",
            "j": 15,
            "ref": 10
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "estaba una fila por detrás de Arnáiz; además, estaba más a la izquierda que Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": 11,
            "d": 1
          },
          {
            "t": "izq",
            "j": 5,
            "ref": "R7"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 4,
        "texto": "estaba en el campo rival.",
        "declaracion": [
          {
            "t": "zona",
            "j": 4,
            "z": "campoRival"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 9,
        "texto": "estaba dos columnas a la derecha de Cuesta.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 9,
            "ref": 4,
            "d": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-180",
    "generacion": {
      "semilla": 731913,
      "intento": 180,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "52561fb26bf9d14680ffcb70f13dda97da7b57c7dd885b4e4d79e3424e52e01f"
    },
    "numero": 14,
    "fecha": "2026-12-25",
    "titulo": "La bufanda del presidente",
    "relato": "El presidente se levantó convencido de que iban a anular el gol y su bufanda quedó enganchada en el asiento. El acta recoge el gol. De la bufanda solo se ocupa el delegado. A ti te corresponde reconstruir la línea del equipo.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 66,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la línea en G5 o G6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "52561fb26bf9d14680ffcb70f13dda97da7b57c7dd885b4e4d79e3424e52e01f",
    "dificultad": "Fácil",
    "revision": "3784f95d6cf891964a2221b4115a6a0b58c860a83324151b5f877e3ad82c9e93",
    "compatibilidad040": {
      "firma": "52561fb26bf9d14680ffcb70f13dda97da7b57c7dd885b4e4d79e3424e52e01f",
      "revision": "3784f95d6cf891964a2221b4115a6a0b58c860a83324151b5f877e3ad82c9e93"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 6,
      "casilla": "E1"
    },
    "fijos": [
      {
        "id": 6,
        "casilla": "E1"
      },
      {
        "id": 3,
        "casilla": "D4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "posibles": [
          "D1",
          "C5"
        ],
        "texto": "La foto me sitúa en D1 o C5. Cruza las declaraciones para decidir."
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D5"
      }
    ],
    "contacto": [
      "C6",
      "D5"
    ],
    "jugadores": [
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en E1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en D4.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 7,
        "texto": "estaba dos filas por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 7,
            "ref": "R7",
            "d": 2
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 2,
        "texto": "estaba dos columnas a la derecha de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 2,
            "ref": "R9",
            "d": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "no estaba pegado a Vidal.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 8,
            "ref": 7
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 1,
        "texto": "estaba una columna a la derecha de Salcedo.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 1,
            "ref": 8,
            "d": 1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-414",
    "generacion": {
      "semilla": 731913,
      "intento": 414,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "14f8b5487166c230ed6c4d72a2b3b8586553038433f750d807be6ab0a1d23562"
    },
    "numero": 15,
    "fecha": "2026-12-26",
    "titulo": "El suplente de la pizarra",
    "relato": "El segundo entrenador no encontraba el rotulador y explicó la jugada con una cuchara. El míster sostiene que se entendía perfectamente. Después de aquella salida, el club ha decidido que conviene recuperar las coordenadas antes que comprar otra cubertería.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 77,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la salida en C6 o D5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "14f8b5487166c230ed6c4d72a2b3b8586553038433f750d807be6ab0a1d23562",
    "dificultad": "Media",
    "revision": "2b70e41b28761640ee548bc72acd1e6a68af28bf5eee0695b12ed1e1978ec44b",
    "compatibilidad040": {
      "firma": "14f8b5487166c230ed6c4d72a2b3b8586553038433f750d807be6ab0a1d23562",
      "revision": "2b70e41b28761640ee548bc72acd1e6a68af28bf5eee0695b12ed1e1978ec44b"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 5,
      "casilla": "B3"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "B3"
      },
      {
        "id": 7,
        "casilla": "E4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E6"
      }
    ],
    "contacto": [
      "D5",
      "E6"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en B3.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 7,
        "texto": "La imagen confirma mi posición en E4.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 9,
        "texto": "estaba dos filas por delante de Serrano (rival); además, estaba una columna a la izquierda de Toral.",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": "R7",
            "d": -2
          },
          {
            "t": "columnas",
            "j": 9,
            "ref": 5,
            "d": -1
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 6,
        "texto": "no estaba pegado a Brito.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 6,
            "ref": 2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 2,
        "texto": "estaba más a la derecha que Mayoral.",
        "declaracion": [
          {
            "t": "der",
            "j": 2,
            "ref": 6
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 10,
        "texto": "estaba una columna a la derecha de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 10,
            "ref": "R9",
            "d": 1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-313",
    "generacion": {
      "semilla": 731913,
      "intento": 313,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "e73519be0ad94691c6068fa7f3c08f1c1968a054c1e35cc9681ce7f8d43837e3"
    },
    "numero": 16,
    "fecha": "2026-12-27",
    "titulo": "La foto del saque",
    "relato": "El delegado consiguió una foto del saque anterior al gol. Está borrosa, pero el patrocinador sale estupendamente. El presidente ya la quiere para un cartel; tú prefieres mirar qué información aporta sobre el desvío.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 75,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del último toque en D5 o E6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "e73519be0ad94691c6068fa7f3c08f1c1968a054c1e35cc9681ce7f8d43837e3",
    "dificultad": "Media",
    "revision": "76ef4baccc417d655e6cd1cb23091f68385e364e77b3b01fcf7c480179df8802",
    "compatibilidad040": {
      "firma": "e73519be0ad94691c6068fa7f3c08f1c1968a054c1e35cc9681ce7f8d43837e3",
      "revision": "76ef4baccc417d655e6cd1cb23091f68385e364e77b3b01fcf7c480179df8802"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 8,
      "casilla": "A4"
    },
    "fijos": [
      {
        "id": 8,
        "casilla": "A4"
      },
      {
        "id": 6,
        "casilla": "E1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "A5"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D6"
      }
    ],
    "contacto": [
      "D6",
      "D5"
    ],
    "jugadores": [
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en A4.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en E1.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "estaba más a la izquierda que Lozano.",
        "declaracion": [
          {
            "t": "izq",
            "j": 3,
            "ref": 9
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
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
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 11,
        "texto": "estaba en el campo rival.",
        "declaracion": [
          {
            "t": "zona",
            "j": 11,
            "z": "campoRival"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "estaba dos columnas a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 5,
            "ref": "R7",
            "d": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-509",
    "generacion": {
      "semilla": 731913,
      "intento": 509,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "abe9b1d1c39ca6617a3e7e835cc8939473a0bf0301865507972fddcd09437995"
    },
    "numero": 17,
    "fecha": "2026-12-28",
    "titulo": "El balón del aniversario",
    "relato": "El club estrenó un balón conmemorativo y el presidente pidió que «pasara a la historia». Después del gol, el míster ha solicitado que las instrucciones institucionales sean más precisas. El balón sigue en el archivo; las explicaciones están llegando ahora.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 81,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del último toque en D6 o D5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "abe9b1d1c39ca6617a3e7e835cc8939473a0bf0301865507972fddcd09437995",
    "dificultad": "Fácil",
    "revision": "5a9c66fbf396528e8b59c31a0cc0e76864ee64a2f6fd0439a1008c1acef38710",
    "compatibilidad040": {
      "firma": "abe9b1d1c39ca6617a3e7e835cc8939473a0bf0301865507972fddcd09437995",
      "revision": "5a9c66fbf396528e8b59c31a0cc0e76864ee64a2f6fd0439a1008c1acef38710"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 5,
      "casilla": "E4"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "E4"
      },
      {
        "id": 2,
        "casilla": "F1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C6"
      }
    ],
    "contacto": [
      "C6",
      "C5"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en E4.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en F1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 8,
        "texto": "estaba más a la izquierda que Montal (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 8,
            "ref": "R9"
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 10,
        "texto": "no estaba en el círculo central; además, estaba tres filas por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "noZona",
            "j": 10,
            "z": "circulo"
          },
          {
            "t": "filas",
            "j": 10,
            "ref": "R7",
            "d": -3
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 4,
        "texto": "no estaba en nuestro campo.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 4,
            "z": "campoPropio"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "no estaba pegado a Salcedo.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 3,
            "ref": 8
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-394",
    "generacion": {
      "semilla": 731913,
      "intento": 394,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "8e8dc69a6abdf54c9123f49ffc748a54b63e51dab24c45da717c83fcc3c8aad1"
    },
    "numero": 18,
    "fecha": "2026-12-29",
    "titulo": "El cartel de se busca",
    "relato": "Tras el remate, un aficionado escribió «se busca una marca» en una cartulina. El delegado la guardó porque por detrás había una lista de material. El míster te entrega ambas cosas: quizá puedas recuperar la marca antes que los petos.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 55,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del rematador en C6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "8e8dc69a6abdf54c9123f49ffc748a54b63e51dab24c45da717c83fcc3c8aad1",
    "dificultad": "Fácil",
    "revision": "817123dff90a043059b9b4ab8e876c6bd2f5a8bb175a8c7b35c06a8c6b16bb41",
    "compatibilidad040": {
      "firma": "8e8dc69a6abdf54c9123f49ffc748a54b63e51dab24c45da717c83fcc3c8aad1",
      "revision": "817123dff90a043059b9b4ab8e876c6bd2f5a8bb175a8c7b35c06a8c6b16bb41"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 2,
      "casilla": "E1"
    },
    "fijos": [
      {
        "id": 2,
        "casilla": "E1"
      },
      {
        "id": 3,
        "casilla": "B2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C3"
      }
    ],
    "contacto": [
      "D3",
      "C3"
    ],
    "jugadores": [
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en E1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en B2.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 6,
        "texto": "estaba más a la derecha que Requena.",
        "declaracion": [
          {
            "t": "der",
            "j": 6,
            "ref": 10
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 15,
        "texto": "estaba más a la derecha que Mayoral.",
        "declaracion": [
          {
            "t": "der",
            "j": 15,
            "ref": 6
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 7,
        "texto": "estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "pegado",
            "j": 7,
            "ref": "R9"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "estaba una fila por delante de Mayoral.",
        "declaracion": [
          {
            "t": "filas",
            "j": 10,
            "ref": 6,
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-2081",
    "generacion": {
      "semilla": 731913,
      "intento": 2081,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "e5cd86960e57864bd9e4a07938c132e7e14b69efc30efcfd3e570b2f36abadfb"
    },
    "numero": 19,
    "fecha": "2026-12-30",
    "titulo": "La charla del patrocinador",
    "relato": "El patrocinador había pedido un equipo que cuidara sus posesiones. El tesorero pensó en las cuentas; el míster pensó en el balón. El rival aprovechó la pérdida y ahora hay una carpeta para cada interpretación.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 40,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la pérdida en D3 o C3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "e5cd86960e57864bd9e4a07938c132e7e14b69efc30efcfd3e570b2f36abadfb",
    "dificultad": "Media",
    "revision": "dae6d7d5059ced731caa3687a8eb778c4cbfc438380544d9437a41f74bae6de4",
    "compatibilidad040": {
      "firma": "e5cd86960e57864bd9e4a07938c132e7e14b69efc30efcfd3e570b2f36abadfb",
      "revision": "dae6d7d5059ced731caa3687a8eb778c4cbfc438380544d9437a41f74bae6de4"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 8,
      "casilla": "E6"
    },
    "fijos": [
      {
        "id": 8,
        "casilla": "E6"
      },
      {
        "id": 15,
        "casilla": "D5"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "A3"
      }
    ],
    "contacto": [
      "A3",
      "A2"
    ],
    "jugadores": [
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en E6.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 15,
        "texto": "La imagen confirma mi posición en D5.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 9,
        "texto": "estaba más a la izquierda que Ibarra.",
        "declaracion": [
          {
            "t": "izq",
            "j": 9,
            "ref": 15
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 7,
        "texto": "estaba dos columnas a la derecha de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 7,
            "ref": "R9",
            "d": 2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 6,
        "texto": "estaba una columna a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": "R7",
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 5,
        "texto": "estaba dos filas por delante de Mayoral.",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": 6,
            "d": -2
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-214",
    "generacion": {
      "semilla": 731913,
      "intento": 214,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "a321d1795bb3dc5569cb039361b8ab659abb2e95a91216dfad9b64c246451fa1"
    },
    "numero": 20,
    "fecha": "2026-12-31",
    "titulo": "El paraguas del banquillo",
    "relato": "El paraguas del delegado ocupaba más sitio que la nevera. Después del centro, el vestuario quiso incorporarlo a la lista de sospechosos. La cámara muestra lo suficiente para investigar a los jugadores. El paraguas queda fuera del interrogatorio.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 47,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del centro en A3 o A2. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "a321d1795bb3dc5569cb039361b8ab659abb2e95a91216dfad9b64c246451fa1",
    "dificultad": "Media",
    "revision": "ddb2f30ce03d8eb981075ce445589d29e8dc314c458431034f172728134d3bfa",
    "compatibilidad040": {
      "firma": "a321d1795bb3dc5569cb039361b8ab659abb2e95a91216dfad9b64c246451fa1",
      "revision": "ddb2f30ce03d8eb981075ce445589d29e8dc314c458431034f172728134d3bfa"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "fuera",
    "fijo": {
      "id": 8,
      "casilla": "C3"
    },
    "fijos": [
      {
        "id": 8,
        "casilla": "C3"
      },
      {
        "id": 5,
        "casilla": "F4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "A5"
      }
    ],
    "contacto": [
      "A5",
      "A6"
    ],
    "jugadores": [
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en C3.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en F4.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 6,
        "texto": "estaba una columna a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": "R7",
            "d": -1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "no estaba pegado a Brito.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 10,
            "ref": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 7,
        "texto": "estaba una fila por delante de Salcedo.",
        "declaracion": [
          {
            "t": "filas",
            "j": 7,
            "ref": 8,
            "d": -1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 2,
        "texto": "estaba una columna a la izquierda de Salcedo.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 2,
            "ref": 8,
            "d": -1
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-463",
    "generacion": {
      "semilla": 731913,
      "intento": 463,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "d820053d614f8e16bb26a86721d15be33a0be644c76c5ef62eb805f49883badc"
    },
    "numero": 21,
    "fecha": "2027-01-01",
    "titulo": "El cronista optimista",
    "relato": "El cronista del club ya tenía escrito «defensa perfectamente coordinada». Cuando concedieron el gol, añadió un signo de interrogación. El míster le ha pedido que no publique todavía: primero tienes que comprobar cómo estaba formada aquella línea.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 83,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la línea en A5 o A6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "d820053d614f8e16bb26a86721d15be33a0be644c76c5ef62eb805f49883badc",
    "dificultad": "Fácil",
    "revision": "81c38232730581ffa7c51c0b9b9c7657579c4d68b0b8ce4811d186d0eb30aa4e",
    "compatibilidad040": {
      "firma": "d820053d614f8e16bb26a86721d15be33a0be644c76c5ef62eb805f49883badc",
      "revision": "81c38232730581ffa7c51c0b9b9c7657579c4d68b0b8ce4811d186d0eb30aa4e"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 5,
      "casilla": "A3"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "A3"
      },
      {
        "id": 6,
        "casilla": "F2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E4"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "F5"
      }
    ],
    "contacto": [
      "F5",
      "E6"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en A3.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en F2.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 11,
        "texto": "estaba una fila por delante de Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 11,
            "ref": "R9",
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 7,
        "texto": "estaba una columna a la derecha de Arnáiz.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 7,
            "ref": 11,
            "d": 1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 3,
        "texto": "no estaba en nuestro campo.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 3,
            "z": "campoPropio"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 4,
        "texto": "estaba tres columnas a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 4,
            "ref": "R7",
            "d": -3
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-434",
    "generacion": {
      "semilla": 731913,
      "intento": 434,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "8749804449145c7db293e400dde988c14e2678952baafad3a2c20ca623587156"
    },
    "numero": 22,
    "fecha": "2027-01-02",
    "titulo": "La libreta del segundo",
    "relato": "En la libreta del segundo entrenador aparece «salida valiente» y, debajo, una palabra tachada. El míster quiere saber cuál era. Tú quieres saber qué espacio se abrió en el campo. Por una vez, las dos preguntas pueden esperar su turno.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 40,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la salida en F5 o E6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "8749804449145c7db293e400dde988c14e2678952baafad3a2c20ca623587156",
    "dificultad": "Fácil",
    "revision": "6d8596f34c06b2d119995a720217497520d53801c2efeec5e2df405b9d7b87af",
    "compatibilidad040": {
      "firma": "8749804449145c7db293e400dde988c14e2678952baafad3a2c20ca623587156",
      "revision": "6d8596f34c06b2d119995a720217497520d53801c2efeec5e2df405b9d7b87af"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 2,
      "casilla": "E2"
    },
    "fijos": [
      {
        "id": 2,
        "casilla": "E2"
      },
      {
        "id": 7,
        "casilla": "C4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C5"
      }
    ],
    "contacto": [
      "C5",
      "B5"
    ],
    "jugadores": [
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en E2.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 7,
        "texto": "La imagen confirma mi posición en C4.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 8,
        "texto": "no estaba en el círculo central; además, no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noZona",
            "j": 8,
            "z": "circulo"
          },
          {
            "t": "noPegado",
            "j": 8,
            "ref": "R9"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "no estaba pegado a Vidal.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 6,
            "ref": 7
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 11,
        "texto": "estaba una columna a la derecha de Brito.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 11,
            "ref": 2,
            "d": 1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 15,
        "texto": "estaba más a la derecha que Mayoral.",
        "declaracion": [
          {
            "t": "der",
            "j": 15,
            "ref": 6
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-441",
    "generacion": {
      "semilla": 731913,
      "intento": 441,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "1be2f56d4e509abc6be9b3b8d50d755ba6d916619b7e2b586d1ad6e3e545f459"
    },
    "numero": 23,
    "fecha": "2027-01-03",
    "titulo": "La repetición del bar",
    "relato": "El vídeo se estaba revisando en el bar del campo. Alguien pidió repetir la jugada y le sirvieron otro café. Has conseguido llevarte el archivo antes de que la cuenta creciera más. Ahora falta identificar el desvío.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 68,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del último toque en C5 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "1be2f56d4e509abc6be9b3b8d50d755ba6d916619b7e2b586d1ad6e3e545f459",
    "dificultad": "Media",
    "revision": "523379ca25d1faf420ddd556adf5caedc0b0d0bd5389b848cbdc2ddad261a72f",
    "compatibilidad040": {
      "firma": "1be2f56d4e509abc6be9b3b8d50d755ba6d916619b7e2b586d1ad6e3e545f459",
      "revision": "523379ca25d1faf420ddd556adf5caedc0b0d0bd5389b848cbdc2ddad261a72f"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 11,
      "casilla": "E4"
    },
    "fijos": [
      {
        "id": 11,
        "casilla": "E4"
      },
      {
        "id": 5,
        "casilla": "A2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F1"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C5"
      }
    ],
    "contacto": [
      "C6",
      "C5"
    ],
    "jugadores": [
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en E4.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 15,
        "texto": "estaba pegado a Salcedo.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 15,
            "ref": 8
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 9,
        "texto": "estaba una fila por delante de Arnáiz.",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": 11,
            "d": -1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 8,
        "texto": "estaba más a la izquierda que Ibarra.",
        "declaracion": [
          {
            "t": "izq",
            "j": 8,
            "ref": 15
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 4,
        "texto": "no estaba pegado a Toral.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 4,
            "ref": 5
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-96",
    "generacion": {
      "semilla": 731913,
      "intento": 96,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "3578354d089dac8ad9e4e3487e36a88585d51211f6a235ff1b9ff9f14f967849"
    },
    "numero": 24,
    "fecha": "2027-01-04",
    "titulo": "Los dorsales en la colada",
    "relato": "El utilero estaba clasificando camisetas mientras el banquillo discutía las marcas. Su explicación fue mucho más ordenada que la del equipo. No resolveremos el caso por quién habla mejor: habrá que cruzar las posiciones.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 70,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del rematador en C6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "3578354d089dac8ad9e4e3487e36a88585d51211f6a235ff1b9ff9f14f967849",
    "dificultad": "Media",
    "revision": "32d9f3c8082875b1d9baadcc43c196a0147e6099ed62737b4f83d2caad2c9ad9",
    "compatibilidad040": {
      "firma": "3578354d089dac8ad9e4e3487e36a88585d51211f6a235ff1b9ff9f14f967849",
      "revision": "32d9f3c8082875b1d9baadcc43c196a0147e6099ed62737b4f83d2caad2c9ad9"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 6,
      "casilla": "A6"
    },
    "fijos": [
      {
        "id": 6,
        "casilla": "A6"
      },
      {
        "id": 10,
        "casilla": "E1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C4"
      }
    ],
    "contacto": [
      "C4",
      "C3"
    ],
    "jugadores": [
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en A6.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en E1.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "no estaba en el círculo central.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 8,
            "z": "circulo"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 4,
        "texto": "estaba una fila por delante de Salcedo.",
        "declaracion": [
          {
            "t": "filas",
            "j": 4,
            "ref": 8,
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 7,
        "texto": "estaba una columna a la izquierda de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 7,
            "ref": "R9",
            "d": -1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 15,
        "texto": "no estaba en el círculo central.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 15,
            "z": "circulo"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-675",
    "generacion": {
      "semilla": 731913,
      "intento": 675,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "59718130323a9647bcee8a37fa8c2964c66af386bdd96b7b912c8c17b6ce44ec"
    },
    "numero": 25,
    "fecha": "2027-01-05",
    "titulo": "El pase del aplauso",
    "relato": "El míster aplaudió la intención del pase. Después del contraataque aclaró que aplaudir no era aprobar el resultado. Los jugadores llevan un rato discutiendo la diferencia. En el archivo hay datos más útiles que esa discusión.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 65,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la pérdida en C4 o C3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "59718130323a9647bcee8a37fa8c2964c66af386bdd96b7b912c8c17b6ce44ec",
    "dificultad": "Media",
    "revision": "f4d5e6be7feef2a3c2ae5a228f3bbb9f2705343a571a799cda1b768c3649bb0b",
    "compatibilidad040": {
      "firma": "59718130323a9647bcee8a37fa8c2964c66af386bdd96b7b912c8c17b6ce44ec",
      "revision": "f4d5e6be7feef2a3c2ae5a228f3bbb9f2705343a571a799cda1b768c3649bb0b"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 6,
      "casilla": "A1"
    },
    "fijos": [
      {
        "id": 6,
        "casilla": "A1"
      },
      {
        "id": 11,
        "casilla": "D3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "F5"
      }
    ],
    "contacto": [
      "F4",
      "F5"
    ],
    "jugadores": [
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en A1.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en D3.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 4,
        "texto": "estaba una fila por delante de Vidal.",
        "declaracion": [
          {
            "t": "filas",
            "j": 4,
            "ref": 7,
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 8,
        "texto": "estaba en el área rival.",
        "declaracion": [
          {
            "t": "zona",
            "j": 8,
            "z": "areaRival"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "estaba dos columnas a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 5,
            "ref": "R7",
            "d": -2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 7,
        "texto": "estaba más a la derecha que Salcedo.",
        "declaracion": [
          {
            "t": "der",
            "j": 7,
            "ref": 8
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-843",
    "generacion": {
      "semilla": 731913,
      "intento": 843,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "a12feea58daa925d5ead9b6a716ba2098204fda8599dafb85710b44da70d0bbb"
    },
    "numero": 26,
    "fecha": "2027-01-06",
    "titulo": "El turno del bocadillo",
    "relato": "El delegado abrió su bocadillo justo cuando empezó el centro. Dice que puede atender a dos cosas a la vez. El míster le ha encargado demostrarlo localizando el vídeo, mientras tú te ocupas de las posiciones.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 48,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del centro en F4 o F5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "a12feea58daa925d5ead9b6a716ba2098204fda8599dafb85710b44da70d0bbb",
    "dificultad": "Media",
    "revision": "eb7786172e710f7c7b26896dbcda73422655e416c40b0271538671c4a6a25082",
    "compatibilidad040": {
      "firma": "a12feea58daa925d5ead9b6a716ba2098204fda8599dafb85710b44da70d0bbb",
      "revision": "eb7786172e710f7c7b26896dbcda73422655e416c40b0271538671c4a6a25082"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "fuera",
    "fijo": {
      "id": 11,
      "casilla": "B1"
    },
    "fijos": [
      {
        "id": 11,
        "casilla": "B1"
      },
      {
        "id": 15,
        "casilla": "A3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "F5"
      }
    ],
    "contacto": [
      "F6",
      "F5"
    ],
    "jugadores": [
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en B1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 15,
        "texto": "La imagen confirma mi posición en A3.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 3,
        "texto": "estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 3,
            "ref": "R7"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "estaba más a la izquierda que Montal (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 5,
            "ref": "R9"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 7,
        "texto": "estaba una fila por detrás de Quintana.",
        "declaracion": [
          {
            "t": "filas",
            "j": 7,
            "ref": 3,
            "d": 1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 6,
        "texto": "estaba dos columnas a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": "R7",
            "d": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-324",
    "generacion": {
      "semilla": 731913,
      "intento": 324,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "1867607cdd7f5158ea792e3c69816d1458e6116c778a9c4eedaf4d1d72a309c5"
    },
    "numero": 27,
    "fecha": "2027-01-07",
    "titulo": "La cuerda de los conos",
    "relato": "En el entrenamiento anterior habían unido los conos con una cuerda para trabajar la línea. El utilero pregunta si hay que llevarla también a los partidos. La respuesta depende menos de la cuerda que de averiguar qué camiseta se quedó donde no debía.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 69,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la línea en F6 o F5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "1867607cdd7f5158ea792e3c69816d1458e6116c778a9c4eedaf4d1d72a309c5",
    "dificultad": "Fácil",
    "revision": "2958bd8085d906dfc868ec0cecdbee403b60fd0448697354ef08feced2154421",
    "compatibilidad040": {
      "firma": "1867607cdd7f5158ea792e3c69816d1458e6116c778a9c4eedaf4d1d72a309c5",
      "revision": "2958bd8085d906dfc868ec0cecdbee403b60fd0448697354ef08feced2154421"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 3,
      "casilla": "A2"
    },
    "fijos": [
      {
        "id": 3,
        "casilla": "A2"
      },
      {
        "id": 9,
        "casilla": "C3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E5"
      }
    ],
    "contacto": [
      "D6",
      "E5"
    ],
    "jugadores": [
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 9,
        "texto": "La imagen confirma mi posición en C3.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 11,
        "texto": "estaba tres filas por detrás de Cuesta.",
        "declaracion": [
          {
            "t": "filas",
            "j": 11,
            "ref": 4,
            "d": 3
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 10,
        "texto": "estaba más a la izquierda que Arnáiz.",
        "declaracion": [
          {
            "t": "izq",
            "j": 10,
            "ref": 11
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 1,
        "texto": "estaba más a la izquierda que Requena.",
        "declaracion": [
          {
            "t": "izq",
            "j": 1,
            "ref": 10
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 4,
        "texto": "estaba más a la izquierda que Serrano (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 4,
            "ref": "R7"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-1289",
    "generacion": {
      "semilla": 731913,
      "intento": 1289,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "d2d459984ff1168da872032969272d604a0bd957f81e0525e591c66bdb137d82"
    },
    "numero": 28,
    "fecha": "2027-01-08",
    "titulo": "La flecha de la cuchara",
    "relato": "El míster explicó la salida durante la comida, utilizando una cuchara como flecha. El delegado recuerda perfectamente dónde estaba el pan. Por suerte, las declaraciones de los protagonistas contienen datos bastante más aprovechables.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 38,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la salida en D6 o E5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "d2d459984ff1168da872032969272d604a0bd957f81e0525e591c66bdb137d82",
    "dificultad": "Media",
    "revision": "ab5de6adb1b6e8170cc97b0ed440cab25bb5bd41d0dde3d1590ae465d1452813",
    "compatibilidad040": {
      "firma": "d2d459984ff1168da872032969272d604a0bd957f81e0525e591c66bdb137d82",
      "revision": "ab5de6adb1b6e8170cc97b0ed440cab25bb5bd41d0dde3d1590ae465d1452813"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 9,
      "casilla": "D3"
    },
    "fijos": [
      {
        "id": 9,
        "casilla": "D3"
      },
      {
        "id": 5,
        "casilla": "E4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D4"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C5"
      }
    ],
    "contacto": [
      "C5",
      "C6"
    ],
    "jugadores": [
      {
        "id": 9,
        "texto": "La imagen confirma mi posición en D3.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en E4.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "estaba tres filas por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": "R7",
            "d": -3
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 2,
        "texto": "no estaba pegado a Cuesta.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 2,
            "ref": 4
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 8,
        "texto": "estaba más a la derecha que Toral.",
        "declaracion": [
          {
            "t": "der",
            "j": 8,
            "ref": 5
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 4,
        "texto": "estaba una columna a la izquierda de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 4,
            "ref": "R9",
            "d": -1
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-818",
    "generacion": {
      "semilla": 731913,
      "intento": 818,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "23224ce358be266050b371aeb6c10344033ea110a0996f38bdc1f862bbe634e6"
    },
    "numero": 29,
    "fecha": "2027-01-09",
    "titulo": "La cámara del aniversario",
    "relato": "Una familia estaba grabando un saludo para el aniversario del club cuando captó el gol. El presidente ha pedido conservar el saludo. El entrenador ha pedido conservar el empleo. Tú has pedido conservar el archivo original para revisar el toque.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 53,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del último toque en C5 o C6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "23224ce358be266050b371aeb6c10344033ea110a0996f38bdc1f862bbe634e6",
    "dificultad": "Fácil",
    "revision": "a97bb0ff27d6c01b320f162b4ff94c7d03f77759cb27eb2c0d45d81408220cdb",
    "compatibilidad040": {
      "firma": "23224ce358be266050b371aeb6c10344033ea110a0996f38bdc1f862bbe634e6",
      "revision": "a97bb0ff27d6c01b320f162b4ff94c7d03f77759cb27eb2c0d45d81408220cdb"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 8,
      "casilla": "A4"
    },
    "fijos": [
      {
        "id": 8,
        "casilla": "A4"
      },
      {
        "id": 10,
        "casilla": "B3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "A6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C5"
      }
    ],
    "contacto": [
      "D6",
      "C5"
    ],
    "jugadores": [
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en A4.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en B3.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 1,
        "texto": "estaba dos columnas a la izquierda de Mayoral.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 1,
            "ref": 6,
            "d": -2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 7,
        "texto": "estaba una fila por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 7,
            "ref": "R7",
            "d": -1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "estaba tres filas por delante de Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 6,
            "ref": "R9",
            "d": -3
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 11,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 11,
            "ref": "R9"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-28",
    "generacion": {
      "semilla": 731913,
      "intento": 28,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "0eaf043344a2959ea8f3781928d5ae308656b6e1d7464ba06211076231efa04d"
    },
    "numero": 30,
    "fecha": "2027-01-10",
    "titulo": "El acta de los imanes",
    "relato": "Después del remate, Cuesta propuso levantar acta sobre el uso de los imanes. El delegado preguntó quién iba a firmar. La investigación puede empezar sin formularios: basta con colocar a cada uno donde realmente estaba.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 64,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del rematador en D6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "0eaf043344a2959ea8f3781928d5ae308656b6e1d7464ba06211076231efa04d",
    "dificultad": "Fácil",
    "revision": "c896d33ee05287ecc0ae1f46d5ff9f3bcd623675fa561f675b898861b3dd9052",
    "compatibilidad040": {
      "firma": "0eaf043344a2959ea8f3781928d5ae308656b6e1d7464ba06211076231efa04d",
      "revision": "c896d33ee05287ecc0ae1f46d5ff9f3bcd623675fa561f675b898861b3dd9052"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 8,
      "casilla": "F6"
    },
    "fijos": [
      {
        "id": 8,
        "casilla": "F6"
      },
      {
        "id": 11,
        "casilla": "A2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E5"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D4"
      }
    ],
    "contacto": [
      "D4",
      "D3"
    ],
    "jugadores": [
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en F6.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 9,
        "texto": "estaba una columna a la izquierda de Brito.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 9,
            "ref": 2,
            "d": -1
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "estaba más a la derecha que Brito.",
        "declaracion": [
          {
            "t": "der",
            "j": 6,
            "ref": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 4,
        "texto": "no estaba en el campo rival.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 4,
            "z": "campoRival"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 2,
        "texto": "estaba en nuestro campo.",
        "declaracion": [
          {
            "t": "zona",
            "j": 2,
            "z": "campoPropio"
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-193",
    "generacion": {
      "semilla": 731913,
      "intento": 193,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "6e0ebe64eb10c1afec546bbc287c423465f55cd469468fcbf03aad478558759d"
    },
    "numero": 31,
    "fecha": "2027-01-11",
    "titulo": "La contraseña del wifi",
    "relato": "El delegado bautizó el wifi del campo como «NoPerderElBalon». La contraseña no consiguió impedir la pérdida. El míster propone añadir mayúsculas; tú propones revisar las declaraciones antes de llamar a un técnico.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 77,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la pérdida en D4 o D3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "6e0ebe64eb10c1afec546bbc287c423465f55cd469468fcbf03aad478558759d",
    "dificultad": "Media",
    "revision": "7c2ec7291db30e52111afd75e2366e7d0551f7f30cda44f8ea02d89e4f84b51b",
    "compatibilidad040": {
      "firma": "6e0ebe64eb10c1afec546bbc287c423465f55cd469468fcbf03aad478558759d",
      "revision": "7c2ec7291db30e52111afd75e2366e7d0551f7f30cda44f8ea02d89e4f84b51b"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 4,
      "casilla": "E1"
    },
    "fijos": [
      {
        "id": 4,
        "casilla": "E1"
      },
      {
        "id": 8,
        "casilla": "B3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "A1"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "A3"
      }
    ],
    "contacto": [
      "A3",
      "A4"
    ],
    "jugadores": [
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en E1.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en B3.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 15,
        "texto": "estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 15,
            "ref": "R7"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "estaba tres filas por detrás de Montal (rival); además, no estaba pegado a Brito.",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": "R9",
            "d": 3
          },
          {
            "t": "noPegado",
            "j": 3,
            "ref": 2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 2,
        "texto": "estaba dos filas por detrás de Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 2,
            "ref": "R9",
            "d": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 5,
        "texto": "estaba tres columnas a la izquierda de Brito.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 5,
            "ref": 2,
            "d": -3
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-20",
    "generacion": {
      "semilla": 731913,
      "intento": 20,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "c63bedd31c85255c1bb55b21dabc08d74ee9e4c6b30ca669f30d132f2ac87f7e"
    },
    "numero": 32,
    "fecha": "2027-01-12",
    "titulo": "La pancarta enrollada",
    "relato": "La pancarta de la grada estaba enrollada cuando llegó el centro. Al desplegarla apareció «cerramos todos juntos». El vestuario pidió que se considerara una recomendación. En tu pizarra, las recomendaciones no sustituyen a las posiciones.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 68,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del centro en A3 o A4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "c63bedd31c85255c1bb55b21dabc08d74ee9e4c6b30ca669f30d132f2ac87f7e",
    "dificultad": "Media",
    "revision": "a15453423fbc48217d2850eca71e1e6bff86fb65360e6425c8cf91481bde2d0d",
    "compatibilidad040": {
      "firma": "c63bedd31c85255c1bb55b21dabc08d74ee9e4c6b30ca669f30d132f2ac87f7e",
      "revision": "a15453423fbc48217d2850eca71e1e6bff86fb65360e6425c8cf91481bde2d0d"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "fuera",
    "fijo": {
      "id": 11,
      "casilla": "E2"
    },
    "fijos": [
      {
        "id": 11,
        "casilla": "E2"
      },
      {
        "id": 5,
        "casilla": "F1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "B3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D6"
      }
    ],
    "contacto": [
      "D6",
      "C6"
    ],
    "jugadores": [
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en E2.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en F1.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 1,
        "texto": "no estaba en el círculo central.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 1,
            "z": "circulo"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 6,
        "texto": "estaba dos filas por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 6,
            "ref": "R7",
            "d": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 3,
        "texto": "estaba más a la derecha que Mayoral.",
        "declaracion": [
          {
            "t": "der",
            "j": 3,
            "ref": 6
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 9,
        "texto": "estaba dos columnas a la izquierda de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 9,
            "ref": "R9",
            "d": -2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-419",
    "generacion": {
      "semilla": 731913,
      "intento": 419,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "30d59ebaf0a7def651a37033a0328e9363d57c390bf4a2704289b04d48a142db"
    },
    "numero": 33,
    "fecha": "2027-01-13",
    "titulo": "El silbato de repuesto",
    "relato": "El delegado encontró un silbato de repuesto y alguien quiso usarlo para señalar el fuera de juego desde el banquillo. La idea duró menos que la discusión posterior al gol. Tienes la grabación para aclarar lo que ocurrió con la línea.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 82,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la línea en D6 o C6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "30d59ebaf0a7def651a37033a0328e9363d57c390bf4a2704289b04d48a142db",
    "dificultad": "Media",
    "revision": "7745c45c2e45b488d868c9d770145256e12b6b31e234dcc8e7c4b60ff8f11cdb",
    "compatibilidad040": {
      "firma": "30d59ebaf0a7def651a37033a0328e9363d57c390bf4a2704289b04d48a142db",
      "revision": "7745c45c2e45b488d868c9d770145256e12b6b31e234dcc8e7c4b60ff8f11cdb"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 4,
      "casilla": "C5"
    },
    "fijos": [
      {
        "id": 4,
        "casilla": "C5"
      },
      {
        "id": 10,
        "casilla": "B1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D5"
      }
    ],
    "contacto": [
      "D4",
      "D5"
    ],
    "jugadores": [
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en C5.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en B1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 3,
        "texto": "estaba más a la izquierda que Montal (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 3,
            "ref": "R9"
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 2,
        "texto": "no estaba pegado a Cuesta.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 2,
            "ref": 4
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 1,
        "texto": "estaba pegado a Serrano (rival).",
        "declaracion": [
          {
            "t": "pegado",
            "j": 1,
            "ref": "R7"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 11,
        "texto": "estaba una fila por detrás de Quintana.",
        "declaracion": [
          {
            "t": "filas",
            "j": 11,
            "ref": 3,
            "d": 1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-17",
    "generacion": {
      "semilla": 731913,
      "intento": 17,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "2b4ba3f00ef0fe5cf482fe9e4c36de991d0b6b834852f18b66404a4b4c34bf25"
    },
    "numero": 34,
    "fecha": "2027-01-14",
    "titulo": "El plano de la lavandería",
    "relato": "El segundo entrenador buscaba el esquema de la salida y encontró un plano de la lavandería. Nadie sabe cuánto tiempo estuvieron comentándolo. El archivo del partido ofrece una base más sólida para averiguar quién dejó el hueco.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 54,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la salida en D4 o D5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "2b4ba3f00ef0fe5cf482fe9e4c36de991d0b6b834852f18b66404a4b4c34bf25",
    "dificultad": "Fácil",
    "revision": "e1ef71dcb1c0c37b67d57f8c74c2e33217a5efa99665619937b19bb4f659ace2",
    "compatibilidad040": {
      "firma": "2b4ba3f00ef0fe5cf482fe9e4c36de991d0b6b834852f18b66404a4b4c34bf25",
      "revision": "e1ef71dcb1c0c37b67d57f8c74c2e33217a5efa99665619937b19bb4f659ace2"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 2,
      "casilla": "D3"
    },
    "fijos": [
      {
        "id": 2,
        "casilla": "D3"
      },
      {
        "id": 15,
        "casilla": "F6"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "B6"
      }
    ],
    "contacto": [
      "B6",
      "C5"
    ],
    "jugadores": [
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en D3.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 15,
        "texto": "La imagen confirma mi posición en F6.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 10,
        "texto": "estaba más a la derecha que Montal (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 10,
            "ref": "R9"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 7,
        "texto": "estaba en nuestro campo.",
        "declaracion": [
          {
            "t": "zona",
            "j": 7,
            "z": "campoPropio"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 6,
        "texto": "estaba tres filas por detrás de Salcedo.",
        "declaracion": [
          {
            "t": "filas",
            "j": 6,
            "ref": 8,
            "d": 3
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 8,
        "texto": "estaba una fila por delante de Serrano (rival); además, estaba una columna a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 8,
            "ref": "R7",
            "d": -1
          },
          {
            "t": "columnas",
            "j": 8,
            "ref": "R7",
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-631",
    "generacion": {
      "semilla": 731913,
      "intento": 631,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "910976753fffce3cb3c76177967f2e8c130f7d799b74b85463fa8392afa9ddfb"
    },
    "numero": 35,
    "fecha": "2027-01-15",
    "titulo": "La pelota del escaparate",
    "relato": "El patrocinador quería exponer el balón después del partido. El delegado pregunta si debe poner una placa explicando el gol. El míster prefiere que la placa sea pequeña. Primero tendrás que aclarar de quién fue aquel desvío.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 58,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del último toque en B6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "910976753fffce3cb3c76177967f2e8c130f7d799b74b85463fa8392afa9ddfb",
    "dificultad": "Fácil",
    "revision": "80f80db4d8fac5489c3b08242b1e161c099203a73171dc3dc07abeab362b1593",
    "compatibilidad040": {
      "firma": "910976753fffce3cb3c76177967f2e8c130f7d799b74b85463fa8392afa9ddfb",
      "revision": "80f80db4d8fac5489c3b08242b1e161c099203a73171dc3dc07abeab362b1593"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 11,
      "casilla": "D4"
    },
    "fijos": [
      {
        "id": 11,
        "casilla": "D4"
      },
      {
        "id": 2,
        "casilla": "A2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "B5"
      }
    ],
    "contacto": [
      "C5",
      "B5"
    ],
    "jugadores": [
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en D4.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 9,
        "texto": "estaba dos filas por detrás de Arnáiz.",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": 11,
            "d": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 4,
        "texto": "estaba pegado a Arnáiz.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 4,
            "ref": 11
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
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
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 6,
        "texto": "estaba más a la izquierda que Serrano (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 6,
            "ref": "R7"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-2595",
    "generacion": {
      "semilla": 731913,
      "intento": 2595,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "cb990454b7db0bc458c1c92393f8a1872e739bb4f4284571e72691b4609b79ae"
    },
    "numero": 36,
    "fecha": "2027-01-16",
    "titulo": "El reparto del autobús",
    "relato": "En el autobús se discutían dos repartos: los asientos y las marcas. El conductor solo quería saber quién llevaba la nevera. El rival resolvió su remate sin participar en ninguna discusión; ahora te toca ordenar la parte que importa al caso.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 55,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del rematador en C5 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "cb990454b7db0bc458c1c92393f8a1872e739bb4f4284571e72691b4609b79ae",
    "dificultad": "Media",
    "revision": "afcdb7a984f376d9b015277a6fce2164acd4c0a3643755ce4cf184be49ce5908",
    "compatibilidad040": {
      "firma": "cb990454b7db0bc458c1c92393f8a1872e739bb4f4284571e72691b4609b79ae",
      "revision": "afcdb7a984f376d9b015277a6fce2164acd4c0a3643755ce4cf184be49ce5908"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 11,
      "casilla": "E6"
    },
    "fijos": [
      {
        "id": 11,
        "casilla": "E6"
      },
      {
        "id": 5,
        "casilla": "B1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C1"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C4"
      }
    ],
    "contacto": [
      "C3",
      "C4"
    ],
    "jugadores": [
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en E6.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en B1.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 6,
        "texto": "estaba dos filas por delante de Brito.",
        "declaracion": [
          {
            "t": "filas",
            "j": 6,
            "ref": 2,
            "d": -2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 2,
        "texto": "estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "pegado",
            "j": 2,
            "ref": "R9"
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 10,
        "texto": "no estaba en el campo rival.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 10,
            "z": "campoRival"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 4,
        "texto": "estaba tres columnas a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 4,
            "ref": "R7",
            "d": 3
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-258",
    "generacion": {
      "semilla": 731913,
      "intento": 258,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "7e26558b6663c71ece89b5ecf7eea2e8ec90431ff2564208f20ccbfef8ea8879"
    },
    "numero": 37,
    "fecha": "2027-01-17",
    "titulo": "La nota adhesiva",
    "relato": "El míster escribió «asegurar» en una nota y la pegó en la pizarra. Después de la pérdida, el utilero la trasladó a la puerta del almacén. Allí funciona estupendamente. En el campo habrá que investigar qué falló.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 49,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la pérdida en C3 o C4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "7e26558b6663c71ece89b5ecf7eea2e8ec90431ff2564208f20ccbfef8ea8879",
    "dificultad": "Media",
    "revision": "603d1251038630a5b3e0b02ce879e08f49bd7054bf377b42bb11b654cb6258b2",
    "compatibilidad040": {
      "firma": "7e26558b6663c71ece89b5ecf7eea2e8ec90431ff2564208f20ccbfef8ea8879",
      "revision": "603d1251038630a5b3e0b02ce879e08f49bd7054bf377b42bb11b654cb6258b2"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 7,
      "casilla": "A6"
    },
    "fijos": [
      {
        "id": 7,
        "casilla": "A6"
      },
      {
        "id": 8,
        "casilla": "B2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C4"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "F4"
      }
    ],
    "contacto": [
      "F4",
      "F5"
    ],
    "jugadores": [
      {
        "id": 7,
        "texto": "La imagen confirma mi posición en A6.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en B2.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 4,
        "texto": "estaba una columna a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 4,
            "ref": "R7",
            "d": 1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 10,
        "texto": "estaba más a la derecha que Ibarra.",
        "declaracion": [
          {
            "t": "der",
            "j": 10,
            "ref": 15
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "no estaba en el círculo central.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 5,
            "z": "circulo"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 15,
        "texto": "estaba pegado a Requena.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 15,
            "ref": 10
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-82",
    "generacion": {
      "semilla": 731913,
      "intento": 82,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "cea9c8aa0fd36039110ab67642b00458a1dec7c87089ac460679b6783abfccbf"
    },
    "numero": 38,
    "fecha": "2027-01-18",
    "titulo": "La ventanilla de la taquilla",
    "relato": "La persona de la taquilla oyó el gol, vio el gesto del entrenador y cerró la ventanilla por prudencia. No hace falta interrogarla: los protagonistas del centro ya han declarado y sus posiciones deberían permitir reconstruirlo.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 67,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del centro en F4 o F5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "cea9c8aa0fd36039110ab67642b00458a1dec7c87089ac460679b6783abfccbf",
    "dificultad": "Media",
    "revision": "a593ae0470ea85e5ae1cfba3104e48cad413d45de75f327fa605e6361403b25a",
    "compatibilidad040": {
      "firma": "cea9c8aa0fd36039110ab67642b00458a1dec7c87089ac460679b6783abfccbf",
      "revision": "a593ae0470ea85e5ae1cfba3104e48cad413d45de75f327fa605e6361403b25a"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "fuera",
    "fijo": {
      "id": 15,
      "casilla": "C3"
    },
    "fijos": [
      {
        "id": 15,
        "casilla": "C3"
      },
      {
        "id": 10,
        "casilla": "D4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C4"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E6"
      }
    ],
    "contacto": [
      "E6",
      "F6"
    ],
    "jugadores": [
      {
        "id": 15,
        "texto": "La imagen confirma mi posición en C3.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en D4.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 2,
        "texto": "no estaba en la banda izquierda.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 2,
            "z": "bandaIzq"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 4,
        "texto": "estaba dos filas por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 4,
            "ref": "R7",
            "d": -2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "estaba pegado a Quintana.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 8,
            "ref": 3
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 3,
        "texto": "estaba más a la izquierda que Salcedo.",
        "declaracion": [
          {
            "t": "izq",
            "j": 3,
            "ref": 8
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-100",
    "generacion": {
      "semilla": 731913,
      "intento": 100,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "0db7b628e0700f83014f50ad85f78719ccc1c98d6b88886a3518d2126ad7276f"
    },
    "numero": 39,
    "fecha": "2027-01-19",
    "titulo": "La línea del mantel",
    "relato": "Durante la revisión, el míster intentó explicar el fuera de juego con las rayas del mantel. El presidente movió el plato y desapareció un defensa. Has pedido una pizarra donde las posiciones no dependan del postre.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 53,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la línea en E6 o F6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "0db7b628e0700f83014f50ad85f78719ccc1c98d6b88886a3518d2126ad7276f",
    "dificultad": "Media",
    "revision": "29201223eabc87c12eaa475c268cdd7974b0b575452166e271a57078463e3106",
    "compatibilidad040": {
      "firma": "0db7b628e0700f83014f50ad85f78719ccc1c98d6b88886a3518d2126ad7276f",
      "revision": "29201223eabc87c12eaa475c268cdd7974b0b575452166e271a57078463e3106"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 4,
      "casilla": "C3"
    },
    "fijos": [
      {
        "id": 4,
        "casilla": "C3"
      },
      {
        "id": 2,
        "casilla": "B2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "B5"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E5"
      }
    ],
    "contacto": [
      "D6",
      "E5"
    ],
    "jugadores": [
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en C3.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en B2.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 10,
        "texto": "estaba más a la izquierda que Lozano.",
        "declaracion": [
          {
            "t": "izq",
            "j": 10,
            "ref": 9
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "estaba una fila por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 8,
            "ref": "R7",
            "d": -1
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 9,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 9,
            "ref": "R9"
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 15,
        "texto": "estaba tres columnas a la derecha de Cuesta.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 15,
            "ref": 4,
            "d": 3
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-557",
    "generacion": {
      "semilla": 731913,
      "intento": 557,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "ad7f217e3c6f6d58bcb68cf35d7b368eeb39c92601c408b37921bd5e606846fd"
    },
    "numero": 40,
    "fecha": "2027-01-20",
    "titulo": "El banquillo de repuesto",
    "relato": "El club estaba reparando una tabla del banquillo y el delegado había extendido por allí sus herramientas. Después de la salida, el entrenador pidió otra clase de reparación. Las herramientas no sirven para cambiar el gol; tus conclusiones sí pueden aclararlo.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 71,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la salida en D6 o E5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "ad7f217e3c6f6d58bcb68cf35d7b368eeb39c92601c408b37921bd5e606846fd",
    "dificultad": "Fácil",
    "revision": "ffb9d1bf3b3849810f89924fe0cfa0942419844c5b833039ac1a45c5023d213d",
    "compatibilidad040": {
      "firma": "ad7f217e3c6f6d58bcb68cf35d7b368eeb39c92601c408b37921bd5e606846fd",
      "revision": "ffb9d1bf3b3849810f89924fe0cfa0942419844c5b833039ac1a45c5023d213d"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 9,
      "casilla": "A2"
    },
    "fijos": [
      {
        "id": 9,
        "casilla": "A2"
      },
      {
        "id": 3,
        "casilla": "D4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "B3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E6"
      }
    ],
    "contacto": [
      "E6",
      "E5"
    ],
    "jugadores": [
      {
        "id": 9,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en D4.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "no estaba pegado a Serrano (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 8,
            "ref": "R7"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 11,
        "texto": "estaba una columna a la derecha de Lozano.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 11,
            "ref": 9,
            "d": 1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 10,
        "texto": "estaba más a la derecha que Salcedo.",
        "declaracion": [
          {
            "t": "der",
            "j": 10,
            "ref": 8
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 7,
        "texto": "estaba dos filas por detrás de Salcedo.",
        "declaracion": [
          {
            "t": "filas",
            "j": 7,
            "ref": 8,
            "d": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-196",
    "generacion": {
      "semilla": 731913,
      "intento": 196,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "c094f3add37c111e7a87826c10f23c27d713a692399fc6035d18442d1ae724b9"
    },
    "numero": 41,
    "fecha": "2027-01-21",
    "titulo": "El micrófono abierto",
    "relato": "El micrófono de la megafonía se quedó abierto durante la revisión del gol. La grada escuchó varias teorías y una petición de azúcar. Antes de que alguna teoría se convierta en la versión oficial del club, conviene comprobar las declaraciones.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 47,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del último toque en E6 o E5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "c094f3add37c111e7a87826c10f23c27d713a692399fc6035d18442d1ae724b9",
    "dificultad": "Fácil",
    "revision": "34236b3dbd0ac2c4bf303e338ad18ab44db7f181e5f2421146a1f5c4c2c2ca42",
    "compatibilidad040": {
      "firma": "c094f3add37c111e7a87826c10f23c27d713a692399fc6035d18442d1ae724b9",
      "revision": "34236b3dbd0ac2c4bf303e338ad18ab44db7f181e5f2421146a1f5c4c2c2ca42"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 7,
      "casilla": "D3"
    },
    "fijos": [
      {
        "id": 7,
        "casilla": "D3"
      },
      {
        "id": 2,
        "casilla": "B2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "A3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E6"
      }
    ],
    "contacto": [
      "E5",
      "E6"
    ],
    "jugadores": [
      {
        "id": 7,
        "texto": "La imagen confirma mi posición en D3.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en B2.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 15,
        "texto": "estaba tres filas por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 15,
            "ref": "R7",
            "d": 3
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 5,
        "texto": "estaba en nuestro campo.",
        "declaracion": [
          {
            "t": "zona",
            "j": 5,
            "z": "campoPropio"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 6,
        "texto": "estaba dos columnas a la derecha de Quintana.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": 3,
            "d": 2
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "no estaba en el campo rival.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 3,
            "z": "campoRival"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-1158",
    "generacion": {
      "semilla": 731913,
      "intento": 1158,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "06d79419aebd122f1d14b7a48cef46f67748ef4935e2bfd1e8cc733af9c8aacf"
    },
    "numero": 42,
    "fecha": "2027-01-22",
    "titulo": "El inventario de las marcas",
    "relato": "El delegado estaba contando petos cuando el míster pidió contar las marcas perdidas. Ha preparado dos columnas para no mezclarlas. Tú tienes que poner nombre a la del remate, sin convertir el inventario en una lista de culpables al azar.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 37,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del rematador en E5 o E6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "06d79419aebd122f1d14b7a48cef46f67748ef4935e2bfd1e8cc733af9c8aacf",
    "dificultad": "Fácil",
    "revision": "59323d0ff8030caa460117e6c6d1aa5af2731486aeac929a95946bb5534339c9",
    "compatibilidad040": {
      "firma": "06d79419aebd122f1d14b7a48cef46f67748ef4935e2bfd1e8cc733af9c8aacf",
      "revision": "59323d0ff8030caa460117e6c6d1aa5af2731486aeac929a95946bb5534339c9"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 5,
      "casilla": "F4"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "F4"
      },
      {
        "id": 8,
        "casilla": "B5"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D4"
      }
    ],
    "contacto": [
      "D4",
      "C3"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en F4.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en B5.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 15,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 15,
            "ref": "R9"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 4,
        "texto": "estaba pegado a Serrano (rival).",
        "declaracion": [
          {
            "t": "pegado",
            "j": 4,
            "ref": "R7"
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 9,
        "texto": "estaba más a la derecha que Ibarra.",
        "declaracion": [
          {
            "t": "der",
            "j": 9,
            "ref": 15
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 10,
        "texto": "estaba una fila por detrás de Lozano.",
        "declaracion": [
          {
            "t": "filas",
            "j": 10,
            "ref": 9,
            "d": 1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      }
    ],
    "familiaLogica": "busqueda-731913-471",
    "generacion": {
      "semilla": 731913,
      "intento": 471,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "5fd64a0eb1e83bc93702985c89e50a94d2daf4ed2f7cdef3847542d92aaa1a84"
    },
    "numero": 43,
    "fecha": "2027-01-23",
    "titulo": "El termo de vuelta",
    "relato": "El termo vuelve a aparecer en una foto del archivo. El delegado lo reconoce inmediatamente; a los futbolistas les está costando más reconocer sus responsabilidades en la pérdida. Esta vez has apartado el café antes de abrir la pizarra.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 67,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la pérdida en D4 o C3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "5fd64a0eb1e83bc93702985c89e50a94d2daf4ed2f7cdef3847542d92aaa1a84",
    "dificultad": "Media",
    "revision": "4753445f6b8c6d3d620744e8e9b3ee80c1026361581015d94701134dc5a7c66b",
    "compatibilidad040": {
      "firma": "5fd64a0eb1e83bc93702985c89e50a94d2daf4ed2f7cdef3847542d92aaa1a84",
      "revision": "4753445f6b8c6d3d620744e8e9b3ee80c1026361581015d94701134dc5a7c66b"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 10,
      "casilla": "D3"
    },
    "fijos": [
      {
        "id": 10,
        "casilla": "D3"
      },
      {
        "id": 4,
        "casilla": "C1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "F3"
      }
    ],
    "contacto": [
      "F2",
      "F3"
    ],
    "jugadores": [
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en D3.",
        "declaracion": [],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en C1.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 5,
        "texto": "estaba tres filas por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": "R7",
            "d": 3
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 8,
        "texto": "estaba más a la izquierda que Montal (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 8,
            "ref": "R9"
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 6,
        "texto": "estaba una columna a la izquierda de Toral.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": 5,
            "d": -1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 3,
        "texto": "estaba dos filas por delante de Mayoral.",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": 6,
            "d": -2
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      }
    ],
    "familiaLogica": "busqueda-731913-2115",
    "generacion": {
      "semilla": 731913,
      "intento": 2115,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "59f0e0fd423beb9e5c83d08fb3100fd613ea98fe55488dc731c24ff1f3697a0c"
    },
    "numero": 44,
    "fecha": "2027-01-24",
    "titulo": "El ensayo del himno",
    "relato": "La peña estaba ensayando una versión más corta del himno. El centro y el gol interrumpieron la prueba. El presidente quiere saber por dónde iban; el míster quiere saber por dónde entró la jugada. Solo una de esas preguntas pertenece a tu expediente.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 35,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona del centro en F2 o F3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "59f0e0fd423beb9e5c83d08fb3100fd613ea98fe55488dc731c24ff1f3697a0c",
    "dificultad": "Media",
    "revision": "6e7f733d0e7c602cda513dfcacf99858524e83eae07460e928e323026db67d26",
    "compatibilidad040": {
      "firma": "59f0e0fd423beb9e5c83d08fb3100fd613ea98fe55488dc731c24ff1f3697a0c",
      "revision": "6e7f733d0e7c602cda513dfcacf99858524e83eae07460e928e323026db67d26"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "fuera",
    "fijo": {
      "id": 11,
      "casilla": "D4"
    },
    "fijos": [
      {
        "id": 11,
        "casilla": "D4"
      },
      {
        "id": 2,
        "casilla": "A3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E4"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E6"
      }
    ],
    "contacto": [
      "E5",
      "E6"
    ],
    "jugadores": [
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en D4.",
        "declaracion": [],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en A3.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 6,
        "texto": "estaba dos columnas a la izquierda de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": "R9",
            "d": -2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 9,
        "texto": "estaba dos filas por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": "R7",
            "d": 2
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 3,
        "texto": "estaba más a la derecha que Lozano.",
        "declaracion": [
          {
            "t": "der",
            "j": 3,
            "ref": 9
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 7,
        "texto": "estaba tres filas por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 7,
            "ref": "R7",
            "d": -3
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      }
    ],
    "familiaLogica": "busqueda-731913-39",
    "generacion": {
      "semilla": 731913,
      "intento": 39,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "0b4c839a7d7fce4ae000d2fac5729fa660b9993d2315e42e9440f6fdc33fe51a"
    },
    "numero": 45,
    "fecha": "2027-01-25",
    "titulo": "La foto de plantilla",
    "relato": "El fotógrafo pidió al equipo que mantuviera la línea en la foto oficial. Al revisar este gol, el míster decidió pedirle consejo. La foto puede esperar: las posiciones de la jugada tienen que reconstruirse con sus propias pruebas.",
    "partido": {
      "rival": "Deportivo Valdecauce",
      "minuto": 60,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la línea en E5 o E6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "0b4c839a7d7fce4ae000d2fac5729fa660b9993d2315e42e9440f6fdc33fe51a",
    "dificultad": "Fácil",
    "revision": "0f91cc8a7682762e30144c6a0793de2d45d3d75bafe37a142aef6199e2a86be1",
    "compatibilidad040": {
      "firma": "0b4c839a7d7fce4ae000d2fac5729fa660b9993d2315e42e9440f6fdc33fe51a",
      "revision": "0f91cc8a7682762e30144c6a0793de2d45d3d75bafe37a142aef6199e2a86be1"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 7,
      "casilla": "F5"
    },
    "fijos": [
      {
        "id": 7,
        "casilla": "F5"
      },
      {
        "id": 3,
        "casilla": "A1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D6"
      }
    ],
    "contacto": [
      "C6",
      "D6"
    ],
    "jugadores": [
      {
        "id": 7,
        "texto": "La imagen confirma mi posición en F5.",
        "declaracion": [],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en A1.",
        "declaracion": [],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      },
      {
        "id": 5,
        "texto": "estaba una fila por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": "R7",
            "d": 1
          }
        ],
        "comentario": "Yo colaboro, pero que conste que venía de correr."
      },
      {
        "id": 4,
        "texto": "no estaba en el área rival.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 4,
            "z": "areaRival"
          }
        ],
        "comentario": "El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo."
      },
      {
        "id": 11,
        "texto": "estaba una columna a la izquierda de Lozano.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 11,
            "ref": 9,
            "d": -1
          }
        ],
        "comentario": "Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia."
      },
      {
        "id": 9,
        "texto": "estaba dos filas por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": "R7",
            "d": 2
          }
        ],
        "comentario": "¿La repetición sale también en el grupo de padres?"
      }
    ],
    "familiaLogica": "busqueda-731913-484",
    "generacion": {
      "semilla": 731913,
      "intento": 484,
      "revisionEditorial": "revisado-prototipo",
      "rivalesUtiles": true,
      "firma": "cbc646f85c96ac5182dda31797e7083da39a6d3df0312a7419d7a6a085ba4683"
    },
    "numero": 46,
    "fecha": "2027-01-26",
    "titulo": "La carpeta que por fin cierra",
    "relato": "Es el último expediente de esta caja. El delegado asegura que las siguientes carpetas están ordenadas; una de ellas acaba de caerse sola. Antes de abrir otra temporada de explicaciones, toca aclarar el hueco que dejó esta salida.",
    "partido": {
      "rival": "Sporting del Olmedal",
      "minuto": 82,
      "marcador": "1-1"
    },
    "entradilla": "El vídeo sitúa zona de la salida en C6 o D6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.",
    "firma": "cbc646f85c96ac5182dda31797e7083da39a6d3df0312a7419d7a6a085ba4683",
    "dificultad": "Media",
    "revision": "c8bc8c4fba9d74be074477b3126d6b5fff37050fa9a0ac3346a0d6f91d5c4e26",
    "compatibilidad040": {
      "firma": "cbc646f85c96ac5182dda31797e7083da39a6d3df0312a7419d7a6a085ba4683",
      "revision": "c8bc8c4fba9d74be074477b3126d6b5fff37050fa9a0ac3346a0d6f91d5c4e26"
    }
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 3,
      "casilla": "C6"
    },
    "fijos": [
      {
        "id": 3,
        "casilla": "C6"
      },
      {
        "id": 2,
        "casilla": "A2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D5"
      }
    ],
    "contacto": [
      "D5",
      "E5"
    ],
    "jugadores": [
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en C6.",
        "declaracion": []
      },
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": []
      },
      {
        "id": 7,
        "texto": "estaba una fila por delante de Arnáiz.",
        "declaracion": [
          {
            "t": "filas",
            "j": 7,
            "ref": 11,
            "d": -1
          }
        ]
      },
      {
        "id": 11,
        "texto": "estaba más a la izquierda que Lozano; además, no estaba pegado a Serrano (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 11,
            "ref": 9
          },
          {
            "t": "noPegado",
            "j": 11,
            "ref": "R7"
          }
        ]
      },
      {
        "id": 5,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 5,
            "ref": "R9"
          }
        ]
      },
      {
        "id": 9,
        "texto": "no estaba en la banda derecha.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 9,
            "z": "bandaDer"
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-582",
    "generacion": {
      "semilla": 1028229357,
      "intento": 582,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "fab182defc3509fe3da47698fb0fd28e0d1e1d22c9afa432b297950f8d409563"
    },
    "firma": "fab182defc3509fe3da47698fb0fd28e0d1e1d22c9afa432b297950f8d409563",
    "titulo": "La grada de madera y los testigos tranquilos",
    "relato": "El cámara eligió la grada de madera porque desde allí se veía todo el campo. Todos quisieron declarar a la vez. El delegado repartió turnos y paciencia. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 47,
    "fecha": "2027-01-27",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del último toque en D5 o E5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del último toque en D5 o E5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 18,
      "marcador": "0-1"
    },
    "revision": "f7d8fc86f31b3652863dea6fff82be5a818085b49e694d6987035a58f56326aa"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 11,
      "casilla": "A2"
    },
    "fijos": [
      {
        "id": 11,
        "casilla": "A2"
      },
      {
        "id": 15,
        "casilla": "D1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D5"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "E6"
      }
    ],
    "contacto": [
      "E5",
      "E6"
    ],
    "jugadores": [
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": []
      },
      {
        "id": 15,
        "texto": "La imagen confirma mi posición en D1.",
        "declaracion": []
      },
      {
        "id": 5,
        "texto": "estaba una fila por detrás de Mayoral.",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": 6,
            "d": 1
          }
        ]
      },
      {
        "id": 4,
        "texto": "estaba en el campo rival.",
        "declaracion": [
          {
            "t": "zona",
            "j": 4,
            "z": "campoRival"
          }
        ]
      },
      {
        "id": 6,
        "texto": "estaba dos columnas a la izquierda de Ibarra.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": 15,
            "d": -2
          }
        ]
      },
      {
        "id": 7,
        "texto": "estaba dos columnas a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 7,
            "ref": "R7",
            "d": 2
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-778",
    "generacion": {
      "semilla": 1028229357,
      "intento": 778,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "dbf3a79bbe0156903a24e1c0d57bcf2b91455ba05f541d8b017b9e95420ea14b"
    },
    "firma": "dbf3a79bbe0156903a24e1c0d57bcf2b91455ba05f541d8b017b9e95420ea14b",
    "titulo": "La silla del presidente y la reunión de urgencia",
    "relato": "El presidente cedió su silla al cámara y pidió salir desenfocado. La directiva convocó una reunión urgente y pidió que alguien trajera sillas. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 48,
    "fecha": "2027-01-28",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del rematador en E5 o E6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del rematador en E5 o E6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Deportivo Aldera",
      "minuto": 31,
      "marcador": "1-1"
    },
    "revision": "e70b610deb155bac51f68cfca23e90ac3f9de9b4fc5428dbd66505edab6ca802"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 4,
      "casilla": "E2"
    },
    "fijos": [
      {
        "id": 4,
        "casilla": "E2"
      },
      {
        "id": 3,
        "casilla": "B5"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "B6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C3"
      }
    ],
    "contacto": [
      "C3",
      "D3"
    ],
    "jugadores": [
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en E2.",
        "declaracion": []
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en B5.",
        "declaracion": []
      },
      {
        "id": 8,
        "texto": "estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 8,
            "ref": "R7"
          }
        ]
      },
      {
        "id": 10,
        "texto": "estaba dos filas por detrás de Salcedo.",
        "declaracion": [
          {
            "t": "filas",
            "j": 10,
            "ref": 8,
            "d": 2
          }
        ]
      },
      {
        "id": 5,
        "texto": "estaba dos columnas a la izquierda de Cuesta.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 5,
            "ref": 4,
            "d": -2
          }
        ]
      },
      {
        "id": 2,
        "texto": "estaba más a la derecha que Montal (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 2,
            "ref": "R9"
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-213",
    "generacion": {
      "semilla": 1028229357,
      "intento": 213,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "f9ef39e0435ba5a6f40cbe50c13c379606f6e96f8b42db5eec14bdf48f53d1a3"
    },
    "firma": "f9ef39e0435ba5a6f40cbe50c13c379606f6e96f8b42db5eec14bdf48f53d1a3",
    "titulo": "El bocadillo reservado y el debate del descanso",
    "relato": "El delegado reservó un bocadillo para quien terminara antes el informe. En el descanso, Toral habló de responsabilidad colectiva. Requena preguntó si incluía correr. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 49,
    "fecha": "2027-01-29",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona de la pérdida en C3 o D3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona de la pérdida en C3 o D3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "CD Vallejo",
      "minuto": 44,
      "marcador": "1-2"
    },
    "revision": "bf2926d753ab115384b871c7648095af33b758f0d9ae44db0cab89ed56b324e7"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 3,
      "casilla": "D6"
    },
    "fijos": [
      {
        "id": 3,
        "casilla": "D6"
      },
      {
        "id": 11,
        "casilla": "B4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "F3"
      }
    ],
    "contacto": [
      "F3",
      "F2"
    ],
    "jugadores": [
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en D6.",
        "declaracion": []
      },
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en B4.",
        "declaracion": []
      },
      {
        "id": 2,
        "texto": "estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 2,
            "ref": "R7"
          }
        ]
      },
      {
        "id": 15,
        "texto": "estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 15,
            "ref": "R7"
          }
        ]
      },
      {
        "id": 9,
        "texto": "estaba una fila por delante de Ibarra.",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": 15,
            "d": -1
          }
        ]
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
      }
    ],
    "familiaLogica": "busqueda-1028229357-987",
    "generacion": {
      "semilla": 1028229357,
      "intento": 987,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "dd413dc7894a5faafbf03b358c6d395faa5d5f8f43fdd466f4269d70afd1d4ea"
    },
    "firma": "dd413dc7894a5faafbf03b358c6d395faa5d5f8f43fdd466f4269d70afd1d4ea",
    "titulo": "La caja de botas y el informe urgente",
    "relato": "El delegado puso la cámara sobre una caja de botas para grabar el partido. El presidente quería un informe breve. El vestuario entregó seis explicaciones largas. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 50,
    "fecha": "2027-01-30",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del centro en F3 o F2. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del centro en F3 o F2. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Sporting del Silo",
      "minuto": 57,
      "marcador": "0-1"
    },
    "revision": "2f47b7931073fc377ed3b52dde47ec2fe32af071aead1d0abffa1ff096a90a7c"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "fuera",
    "fijo": {
      "id": 7,
      "casilla": "C5"
    },
    "fijos": [
      {
        "id": 7,
        "casilla": "C5"
      },
      {
        "id": 9,
        "casilla": "E3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "A4"
      }
    ],
    "contacto": [
      "B4",
      "A4"
    ],
    "jugadores": [
      {
        "id": 7,
        "texto": "La imagen confirma mi posición en C5.",
        "declaracion": []
      },
      {
        "id": 9,
        "texto": "La imagen confirma mi posición en E3.",
        "declaracion": []
      },
      {
        "id": 10,
        "texto": "estaba más a la izquierda que Cuesta; además, estaba tres filas por delante de Vidal.",
        "declaracion": [
          {
            "t": "izq",
            "j": 10,
            "ref": 4
          },
          {
            "t": "filas",
            "j": 10,
            "ref": 7,
            "d": -3
          }
        ]
      },
      {
        "id": 3,
        "texto": "estaba en nuestro campo.",
        "declaracion": [
          {
            "t": "zona",
            "j": 3,
            "z": "campoPropio"
          }
        ]
      },
      {
        "id": 5,
        "texto": "estaba más a la izquierda que Serrano (rival).",
        "declaracion": [
          {
            "t": "izq",
            "j": 5,
            "ref": "R7"
          }
        ]
      },
      {
        "id": 4,
        "texto": "estaba una columna a la derecha de Vidal.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 4,
            "ref": 7,
            "d": 1
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-37",
    "generacion": {
      "semilla": 1028229357,
      "intento": 37,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "662869010e2bdfdaee69b6c2dbb123a6ada4091dfa748db4bcad5b795372297b"
    },
    "firma": "662869010e2bdfdaee69b6c2dbb123a6ada4091dfa748db4bcad5b795372297b",
    "titulo": "La visita del utillero y el café frío",
    "relato": "El utillero había ordenado el almacén por primera vez desde la pretemporada. El café se enfrió mientras el míster repetía que no iba a señalar a nadie. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 51,
    "fecha": "2027-01-31",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona de la línea en B4 o A4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona de la línea en B4 o A4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 70,
      "marcador": "1-1"
    },
    "revision": "fad744f1f9eeedcce16753049e9237f76252b73f61f172b25d8b670c6b73fdd9"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 2,
      "casilla": "E1"
    },
    "fijos": [
      {
        "id": 2,
        "casilla": "E1"
      },
      {
        "id": 6,
        "casilla": "C3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "D5"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "B4"
      }
    ],
    "contacto": [
      "B4",
      "B5"
    ],
    "jugadores": [
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en E1.",
        "declaracion": []
      },
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en C3.",
        "declaracion": []
      },
      {
        "id": 4,
        "texto": "estaba dos filas por delante de Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 4,
            "ref": "R9",
            "d": -2
          }
        ]
      },
      {
        "id": 1,
        "texto": "no estaba pegado a Toral.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 1,
            "ref": 5
          }
        ]
      },
      {
        "id": 9,
        "texto": "estaba dos columnas a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 9,
            "ref": "R7",
            "d": 2
          }
        ]
      },
      {
        "id": 5,
        "texto": "estaba una fila por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 5,
            "ref": "R7",
            "d": -1
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-279",
    "generacion": {
      "semilla": 1028229357,
      "intento": 279,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "539e941d9b4d9f8d03f51196766b9530f7dcf34b1ed1b3abce1cbf23515feb2b"
    },
    "firma": "539e941d9b4d9f8d03f51196766b9530f7dcf34b1ed1b3abce1cbf23515feb2b",
    "titulo": "El rotulador rojo y la charla pendiente",
    "relato": "Cuesta pidió que el rotulador rojo se utilizara solo después de oír a los interesados. La charla iba a durar dos minutos. El índice ocupó los tres primeros. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 52,
    "fecha": "2027-02-01",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona de la salida en B4 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona de la salida en B4 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Deportivo Aldera",
      "minuto": 83,
      "marcador": "1-2"
    },
    "revision": "419e71ab4384cb304d5eaf962274854f1f08a15fab2a061fcbea4d5aa26dce03"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 5,
      "casilla": "A2"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "A2"
      },
      {
        "id": 11,
        "casilla": "C1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C5"
      }
    ],
    "contacto": [
      "D6",
      "C5"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": []
      },
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en C1.",
        "declaracion": []
      },
      {
        "id": 15,
        "texto": "estaba dos columnas a la derecha de Arnáiz.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 15,
            "ref": 11,
            "d": 2
          }
        ]
      },
      {
        "id": 8,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 8,
            "ref": "R9"
          }
        ]
      },
      {
        "id": 6,
        "texto": "estaba tres filas por detrás de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 6,
            "ref": "R7",
            "d": 3
          }
        ]
      },
      {
        "id": 1,
        "texto": "estaba más a la derecha que Salcedo.",
        "declaracion": [
          {
            "t": "der",
            "j": 1,
            "ref": 8
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-215",
    "generacion": {
      "semilla": 1028229357,
      "intento": 215,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "054a08cae48f3c64a436a87b1018f1ef5d51cd6d968a9d2b8b662d5f6beb0ecc"
    },
    "firma": "054a08cae48f3c64a436a87b1018f1ef5d51cd6d968a9d2b8b662d5f6beb0ecc",
    "titulo": "La libreta nueva y la flecha borrada",
    "relato": "El míster estrenaba una libreta. En la primera página escribió «orden». Alguien borró una flecha de la pizarra. Nadie recuerda qué arreglaba aquella flecha. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 53,
    "fecha": "2027-02-02",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del último toque en D6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del último toque en D6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "CD Vallejo",
      "minuto": 20,
      "marcador": "0-1"
    },
    "revision": "6393eb854c1262c0177eb4aef91e4c30ac7950b69751fa22c64ab49e29cdc182"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 2,
      "casilla": "E3"
    },
    "fijos": [
      {
        "id": 2,
        "casilla": "E3"
      },
      {
        "id": 4,
        "casilla": "A2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "B3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C5"
      }
    ],
    "contacto": [
      "C6",
      "C5"
    ],
    "jugadores": [
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en E3.",
        "declaracion": []
      },
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en A2.",
        "declaracion": []
      },
      {
        "id": 8,
        "texto": "estaba una columna a la derecha de Ibarra.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 8,
            "ref": 15,
            "d": 1
          }
        ]
      },
      {
        "id": 15,
        "texto": "no estaba pegado a Cuesta.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 15,
            "ref": 4
          }
        ]
      },
      {
        "id": 10,
        "texto": "estaba tres columnas a la derecha de Montal (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 10,
            "ref": "R9",
            "d": 3
          }
        ]
      },
      {
        "id": 9,
        "texto": "estaba dos filas por detrás de Brito; además, estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": 2,
            "d": 2
          },
          {
            "t": "der",
            "j": 9,
            "ref": "R7"
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-805",
    "generacion": {
      "semilla": 1028229357,
      "intento": 805,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "dff052c5340a48207c870676c471186d76e649a5440302a3d0e2e41f6060a6ce"
    },
    "firma": "dff052c5340a48207c870676c471186d76e649a5440302a3d0e2e41f6060a6ce",
    "titulo": "La cinta del archivo y el lunes del míster",
    "relato": "La grabación apareció en una carpeta llamada «no borrar esta de verdad». El míster aseguró que lo importante era aprender. El capitán preguntó si podía ser sentado. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 54,
    "fecha": "2027-02-03",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del rematador en C6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del rematador en C6 o C5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Sporting del Silo",
      "minuto": 33,
      "marcador": "1-1"
    },
    "revision": "2399ef0ac6c1d04658bbe2c46bd204200101b338f18aa3154ba8f421ccbff1a9"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 15,
      "casilla": "F1"
    },
    "fijos": [
      {
        "id": 15,
        "casilla": "F1"
      },
      {
        "id": 10,
        "casilla": "B5"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C1"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C3"
      }
    ],
    "contacto": [
      "C3",
      "D4"
    ],
    "jugadores": [
      {
        "id": 15,
        "texto": "La imagen confirma mi posición en F1.",
        "declaracion": []
      },
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en B5.",
        "declaracion": []
      },
      {
        "id": 3,
        "texto": "estaba una fila por delante de Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 3,
            "ref": "R9",
            "d": -1
          }
        ]
      },
      {
        "id": 2,
        "texto": "estaba una fila por detrás de Requena.",
        "declaracion": [
          {
            "t": "filas",
            "j": 2,
            "ref": 10,
            "d": 1
          }
        ]
      },
      {
        "id": 8,
        "texto": "estaba más a la izquierda que Brito.",
        "declaracion": [
          {
            "t": "izq",
            "j": 8,
            "ref": 2
          }
        ]
      },
      {
        "id": 11,
        "texto": "estaba dos columnas a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 11,
            "ref": "R7",
            "d": -2
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-731",
    "generacion": {
      "semilla": 1028229357,
      "intento": 731,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "80a78f37e51da639160564873c7ab10f7fc0a236dfa79b34350150ce10e8c820"
    },
    "firma": "80a78f37e51da639160564873c7ab10f7fc0a236dfa79b34350150ce10e8c820",
    "titulo": "El cristal del bar y los testigos tranquilos",
    "relato": "El dueño del bar limpió la ventana para que se pudiera grabar desde dentro. Todos quisieron declarar a la vez. El delegado repartió turnos y paciencia. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 55,
    "fecha": "2027-02-04",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona de la pérdida en C3 o D4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona de la pérdida en C3 o D4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 46,
      "marcador": "1-2"
    },
    "revision": "0d3fbbd1f64ec57a3551bbe08e0acb9ef2fb99f48a82dc1e4873f26f5f939920"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 5,
      "casilla": "F6"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "F6"
      },
      {
        "id": 8,
        "casilla": "E2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "A6"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "A4"
      }
    ],
    "contacto": [
      "A4",
      "A3"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en F6.",
        "declaracion": []
      },
      {
        "id": 8,
        "texto": "La imagen confirma mi posición en E2.",
        "declaracion": []
      },
      {
        "id": 2,
        "texto": "estaba pegado a Arnáiz.",
        "declaracion": [
          {
            "t": "pegado",
            "j": 2,
            "ref": 11
          }
        ]
      },
      {
        "id": 7,
        "texto": "estaba tres columnas a la izquierda de Toral.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 7,
            "ref": 5,
            "d": -3
          }
        ]
      },
      {
        "id": 11,
        "texto": "estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 11,
            "ref": "R7"
          }
        ]
      },
      {
        "id": 4,
        "texto": "no estaba pegado a Salcedo.",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 4,
            "ref": 8
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-243",
    "generacion": {
      "semilla": 1028229357,
      "intento": 243,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "0f36ca3ca94762b13bc722c660cf68015b7d059bfb2c2a8374e563bac707c104"
    },
    "firma": "0f36ca3ca94762b13bc722c660cf68015b7d059bfb2c2a8374e563bac707c104",
    "titulo": "El silbato de repuesto y el vídeo del grupo",
    "relato": "El segundo entrenador encontró un silbato de repuesto y decidió probarlo. El vídeo llegó al grupo del vestuario con el mensaje «por favor, sin comentarios». Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 56,
    "fecha": "2027-02-05",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del centro en A4 o A3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del centro en A4 o A3. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Deportivo Aldera",
      "minuto": 59,
      "marcador": "0-1"
    },
    "revision": "2025de11ec56dfdc54866fbe4fceaac103f65f9bd4adcd7aeb85e7e8d781529e"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "fuera",
    "fijo": {
      "id": 4,
      "casilla": "A3"
    },
    "fijos": [
      {
        "id": 4,
        "casilla": "A3"
      },
      {
        "id": 3,
        "casilla": "E1"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E5"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D5"
      }
    ],
    "contacto": [
      "D5",
      "D6"
    ],
    "jugadores": [
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en A3.",
        "declaracion": []
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en E1.",
        "declaracion": []
      },
      {
        "id": 15,
        "texto": "estaba una fila por detrás de Toral.",
        "declaracion": [
          {
            "t": "filas",
            "j": 15,
            "ref": 5,
            "d": 1
          }
        ]
      },
      {
        "id": 10,
        "texto": "estaba tres filas por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 10,
            "ref": "R7",
            "d": -3
          }
        ]
      },
      {
        "id": 8,
        "texto": "estaba tres columnas a la izquierda de Quintana.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 8,
            "ref": 3,
            "d": -3
          }
        ]
      },
      {
        "id": 5,
        "texto": "estaba dos columnas a la izquierda de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 5,
            "ref": "R7",
            "d": -2
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-745",
    "generacion": {
      "semilla": 1028229357,
      "intento": 745,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "eda08805df477fb032ed14e19e2e3518dbf9e93bce43488ed34d97c95d3fc545"
    },
    "firma": "eda08805df477fb032ed14e19e2e3518dbf9e93bce43488ed34d97c95d3fc545",
    "titulo": "La servilleta táctica y la reunión de urgencia",
    "relato": "El míster llevaba toda la mañana buscando una servilleta con sus mejores ideas. La directiva convocó una reunión urgente y pidió que alguien trajera sillas. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 57,
    "fecha": "2027-02-06",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona de la línea en D5 o D6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona de la línea en D5 o D6. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "CD Vallejo",
      "minuto": 72,
      "marcador": "1-1"
    },
    "revision": "7e2f93a2d2c3dfb85938f15585a51f07287dbca2b95fabf1386cc9e408c477a4"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "salida",
    "fijo": {
      "id": 10,
      "casilla": "D1"
    },
    "fijos": [
      {
        "id": 10,
        "casilla": "D1"
      },
      {
        "id": 3,
        "casilla": "F4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "A3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C4"
      }
    ],
    "contacto": [
      "C4",
      "B5"
    ],
    "jugadores": [
      {
        "id": 10,
        "texto": "La imagen confirma mi posición en D1.",
        "declaracion": []
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en F4.",
        "declaracion": []
      },
      {
        "id": 9,
        "texto": "estaba dos filas por detrás de Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": "R9",
            "d": 2
          }
        ]
      },
      {
        "id": 5,
        "texto": "estaba más a la derecha que Lozano.",
        "declaracion": [
          {
            "t": "der",
            "j": 5,
            "ref": 9
          }
        ]
      },
      {
        "id": 4,
        "texto": "estaba una columna a la derecha de Requena.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 4,
            "ref": 10,
            "d": 1
          }
        ]
      },
      {
        "id": 2,
        "texto": "estaba una fila por delante de Serrano (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 2,
            "ref": "R7",
            "d": -1
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-309",
    "generacion": {
      "semilla": 1028229357,
      "intento": 309,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "c741cadd17a7d46cd6e3beabd80ec8f3f59751db238a8d69177a6ed396ff2d73"
    },
    "firma": "c741cadd17a7d46cd6e3beabd80ec8f3f59751db238a8d69177a6ed396ff2d73",
    "titulo": "El paraguas del cámara y las gafas del delegado",
    "relato": "El delegado sujetaba un paraguas encima de la cámara y otro encima de sus apuntes. El delegado se limpió las gafas dos veces. La segunda fue por esperanza. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 58,
    "fecha": "2027-02-07",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona de la salida en C4 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona de la salida en C4 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Sporting del Silo",
      "minuto": 85,
      "marcador": "1-2"
    },
    "revision": "f1cd79e8ccd89867d002a5398ddac4bd89f0528d0700255c4c71270c7bd1cc0a"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "propia",
    "fijo": {
      "id": 3,
      "casilla": "E4"
    },
    "fijos": [
      {
        "id": 3,
        "casilla": "E4"
      },
      {
        "id": 6,
        "casilla": "D3"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "C2"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C5"
      }
    ],
    "contacto": [
      "C5",
      "B5"
    ],
    "jugadores": [
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en E4.",
        "declaracion": []
      },
      {
        "id": 6,
        "texto": "La imagen confirma mi posición en D3.",
        "declaracion": []
      },
      {
        "id": 8,
        "texto": "estaba dos filas por delante de Mayoral; además, estaba más a la derecha que Lozano.",
        "declaracion": [
          {
            "t": "filas",
            "j": 8,
            "ref": 6,
            "d": -2
          },
          {
            "t": "der",
            "j": 8,
            "ref": 9
          }
        ]
      },
      {
        "id": 2,
        "texto": "estaba más a la izquierda que Salcedo.",
        "declaracion": [
          {
            "t": "izq",
            "j": 2,
            "ref": 8
          }
        ]
      },
      {
        "id": 1,
        "texto": "no estaba en la banda izquierda; además, estaba más a la izquierda que Quintana.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 1,
            "z": "bandaIzq"
          },
          {
            "t": "izq",
            "j": 1,
            "ref": 3
          }
        ]
      },
      {
        "id": 9,
        "texto": "estaba una fila por detrás de Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 9,
            "ref": "R9",
            "d": 1
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-53",
    "generacion": {
      "semilla": 1028229357,
      "intento": 53,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "ef8d92430268e9ee3086f9b5f21eaaa0fdd7dda5b8b2b39c9aa00b909d8a557a"
    },
    "firma": "ef8d92430268e9ee3086f9b5f21eaaa0fdd7dda5b8b2b39c9aa00b909d8a557a",
    "titulo": "La grada de madera y el informe urgente",
    "relato": "El cámara eligió la grada de madera porque desde allí se veía todo el campo. El presidente quería un informe breve. El vestuario entregó seis explicaciones largas. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 59,
    "fecha": "2027-02-08",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del último toque en C5 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del último toque en C5 o B5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Unión Brumera",
      "minuto": 22,
      "marcador": "0-1"
    },
    "revision": "d2c1089a45dad59d0214fff71604a85b1f0b90dc71ccffba47d1ff5067ba279c"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "marca",
    "fijo": {
      "id": 4,
      "casilla": "C2"
    },
    "fijos": [
      {
        "id": 4,
        "casilla": "C2"
      },
      {
        "id": 3,
        "casilla": "A6"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "F1"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "D6"
      }
    ],
    "contacto": [
      "D6",
      "D5"
    ],
    "jugadores": [
      {
        "id": 4,
        "texto": "La imagen confirma mi posición en C2.",
        "declaracion": []
      },
      {
        "id": 3,
        "texto": "La imagen confirma mi posición en A6.",
        "declaracion": []
      },
      {
        "id": 7,
        "texto": "estaba más a la derecha que Montal (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 7,
            "ref": "R9"
          }
        ]
      },
      {
        "id": 11,
        "texto": "estaba más a la derecha que Ochoa.",
        "declaracion": [
          {
            "t": "der",
            "j": 11,
            "ref": 1
          }
        ]
      },
      {
        "id": 1,
        "texto": "estaba más a la derecha que Salcedo.",
        "declaracion": [
          {
            "t": "der",
            "j": 1,
            "ref": 8
          }
        ]
      },
      {
        "id": 8,
        "texto": "estaba una fila por delante de Vidal.",
        "declaracion": [
          {
            "t": "filas",
            "j": 8,
            "ref": 7,
            "d": -1
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-1082",
    "generacion": {
      "semilla": 1028229357,
      "intento": 1082,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "d5cb89d7d62fce9f7ad0378bb68e965e0c4813a3e20d6c1047af6cc9c582a963"
    },
    "firma": "d5cb89d7d62fce9f7ad0378bb68e965e0c4813a3e20d6c1047af6cc9c582a963",
    "titulo": "La silla del presidente y la charla pendiente",
    "relato": "El presidente cedió su silla al cámara y pidió salir desenfocado. La charla iba a durar dos minutos. El índice ocupó los tres primeros. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 60,
    "fecha": "2027-02-09",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del rematador en D6 o D5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del rematador en D6 o D5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Deportivo Aldera",
      "minuto": 35,
      "marcador": "1-1"
    },
    "revision": "8128c487d5cb22414e78f7e47bf178a540b952b358b21883505aeb370b12331f"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "perdida",
    "fijo": {
      "id": 2,
      "casilla": "C5"
    },
    "fijos": [
      {
        "id": 2,
        "casilla": "C5"
      },
      {
        "id": 5,
        "casilla": "B4"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "E3"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "C4"
      }
    ],
    "contacto": [
      "D3",
      "C4"
    ],
    "jugadores": [
      {
        "id": 2,
        "texto": "La imagen confirma mi posición en C5.",
        "declaracion": []
      },
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en B4.",
        "declaracion": []
      },
      {
        "id": 6,
        "texto": "estaba una columna a la derecha de Serrano (rival).",
        "declaracion": [
          {
            "t": "columnas",
            "j": 6,
            "ref": "R7",
            "d": 1
          }
        ]
      },
      {
        "id": 9,
        "texto": "no estaba en la banda izquierda.",
        "declaracion": [
          {
            "t": "noZona",
            "j": 9,
            "z": "bandaIzq"
          }
        ]
      },
      {
        "id": 10,
        "texto": "estaba dos filas por delante de Montal (rival); además, estaba más a la derecha que Montal (rival).",
        "declaracion": [
          {
            "t": "filas",
            "j": 10,
            "ref": "R9",
            "d": -2
          },
          {
            "t": "der",
            "j": 10,
            "ref": "R9"
          }
        ]
      },
      {
        "id": 7,
        "texto": "estaba en el campo rival.",
        "declaracion": [
          {
            "t": "zona",
            "j": 7,
            "z": "campoRival"
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-48",
    "generacion": {
      "semilla": 1028229357,
      "intento": 48,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "0b23fca02701a1c4aad5ad9496daecdab8d1102fe098f3473a5ffc3849b63b18"
    },
    "firma": "0b23fca02701a1c4aad5ad9496daecdab8d1102fe098f3473a5ffc3849b63b18",
    "titulo": "El bocadillo reservado y el acta sin firma",
    "relato": "El delegado reservó un bocadillo para quien terminara antes el informe. El delegado preparó el acta. Cuesta pidió que la palabra «culpa» quedara entre comillas. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 61,
    "fecha": "2027-02-10",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona de la pérdida en D3 o C4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona de la pérdida en D3 o C4. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "CD Vallejo",
      "minuto": 48,
      "marcador": "1-2"
    },
    "revision": "ff060735c28bc5f18960eea6f3163a7f5b0b1ceb6c634e7ec2f4a86dd5e7ac40"
  },
  {
    "reglasVersion": 2,
    "tamano": 6,
    "tipo": "centro",
    "fijo": {
      "id": 5,
      "casilla": "F1"
    },
    "fijos": [
      {
        "id": 5,
        "casilla": "F1"
      },
      {
        "id": 11,
        "casilla": "E2"
      }
    ],
    "rivales": [
      {
        "id": "R7",
        "dorsal": 7,
        "nombre": "Serrano (rival)",
        "casilla": "B4"
      },
      {
        "id": "R9",
        "dorsal": 9,
        "nombre": "Montal (rival)",
        "casilla": "A4"
      }
    ],
    "contacto": [
      "A4",
      "A5"
    ],
    "jugadores": [
      {
        "id": 5,
        "texto": "La imagen confirma mi posición en F1.",
        "declaracion": []
      },
      {
        "id": 11,
        "texto": "La imagen confirma mi posición en E2.",
        "declaracion": []
      },
      {
        "id": 3,
        "texto": "estaba más a la derecha que Serrano (rival).",
        "declaracion": [
          {
            "t": "der",
            "j": 3,
            "ref": "R7"
          }
        ]
      },
      {
        "id": 15,
        "texto": "estaba dos columnas a la izquierda de Cuesta.",
        "declaracion": [
          {
            "t": "columnas",
            "j": 15,
            "ref": 4,
            "d": -2
          }
        ]
      },
      {
        "id": 4,
        "texto": "estaba dos filas por delante de Ibarra.",
        "declaracion": [
          {
            "t": "filas",
            "j": 4,
            "ref": 15,
            "d": -2
          }
        ]
      },
      {
        "id": 10,
        "texto": "no estaba pegado a Montal (rival).",
        "declaracion": [
          {
            "t": "noPegado",
            "j": 10,
            "ref": "R9"
          }
        ]
      }
    ],
    "familiaLogica": "busqueda-1028229357-2401",
    "generacion": {
      "semilla": 1028229357,
      "intento": 2401,
      "revisionEditorial": "automatica-pendiente-de-prueba-humana",
      "rivalesUtiles": true,
      "firma": "cb6c48ae8d1ee0c12d7815e6560d1620f636f637d37218cd7b00ad240968bb84"
    },
    "firma": "cb6c48ae8d1ee0c12d7815e6560d1620f636f637d37218cd7b00ad240968bb84",
    "titulo": "La caja de botas y el lunes del míster",
    "relato": "El delegado puso la cámara sobre una caja de botas para grabar el partido. El míster aseguró que lo importante era aprender. El capitán preguntó si podía ser sentado. Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.",
    "numero": 62,
    "fecha": "2027-02-11",
    "mentiroso": false,
    "entradilla": "El vídeo sitúa zona del centro en A4 o A5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "hechos": "El vídeo sitúa zona del centro en A4 o A5. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.",
    "partido": {
      "rival": "Sporting del Silo",
      "minuto": 61,
      "marcador": "0-1"
    },
    "revision": "a6e967c65e4e4a6e33073126267db9a7998e08a0d17fb5317cdfbb003504defc"
  }
];
