# Manual de uso

Aula de machine learning · Línea de Pase · edición 1.7 · 9 de diciembre de 2026

Guía para aficionados, participantes de una prueba de uso y personas que facilitan la sesión. La aplicación no requiere cuenta ni instalación. Los ejemplos incluidos son inventados.

> Versión beta: estamos revisando el aula. Si encuentras un error o una explicación poco clara, escríbenos a contacto@lineadepase.com.

Idea clave: las actividades enseñan cómo se razona con modelos. No evalúan jugadores reales ni recomiendan fichajes.

---

# 1. Recorrido recomendado

Empieza en la portada del **Aula de datos**. Puedes hacer el recorrido en unos 15-25 minutos, sin conocimientos de programación. El tiempo es orientativo: puedes avanzar a tu ritmo o volver a una actividad más tarde.

1. **Ruta breve**: cinco ideas para empezar. Lee cada tarjeta y abre el caso TacticAI si quieres un ejemplo publicado.
2. **Guía completa**: explica qué es un modelo, cómo se prepara, quién puede usarlo y qué tendría que comprobar un club.
3. **Prácticas**: tres ejercicios interactivos sobre probabilidad, contexto y sobreajuste.
4. **Laboratorio**: explora perfiles de demostración, crea listas o realiza análisis descriptivos locales.
5. **Cuestionario**: comprueba las ideas principales y lee la explicación de cada respuesta.

El menú superior permite cambiar de sección y abrir el **Glosario** desde cualquier página. Al final de las páginas principales aparecen iconos para compartir el enlace en Facebook, X, LinkedIn, WhatsApp o Telegram; solo se comparte la URL pública, nunca tus respuestas ni los datos guardados en el navegador. Los iconos tienen etiquetas para lectores de pantalla y se pueden recorrer con teclado. En páginas largas, al bajar, aparece el botón flotante **Volver arriba** en la esquina inferior derecha; también se conserva el enlace de regreso en el pie. El botón **Descargar manual de uso (PDF)** guarda este documento. En la guía principal también está la **hoja de una página** para revisar cifras de fútbol. La ruta breve orienta; no sustituye a la guía ni al laboratorio. La página **Privacidad y datos del aula** resume qué se guarda en el navegador y qué depende del alojamiento. El recorrido completo incluye un índice para saltar a sus ocho apartados.

## Qué significa el resultado esperado

El resultado esperado de cada actividad es una señal de que el control funciona y de que la idea se puede interpretar. No es una nota para el participante ni una promesa de rendimiento de un modelo. Cuando se indica una cifra, pertenece exclusivamente a datos sintéticos preparados para enseñar.

---

# 2. Guía: entrenar y examinar un modelo

En la guía, baja hasta **Entrena una recta. Después, hazle un examen**. El ejercicio utiliza ocho partidos inventados. La entrada es una estimación previa de posesión; el objetivo es el número de pases completados por 90 minutos.

1. Pulsa **Entrenar con 8 ejemplos**. La gráfica dibuja ocho círculos azules y una recta verde ajustada solo con ellos. El texto muestra la ecuación aprendida.
2. Mueve el control de posesión. Debe cambiar la estimación de pases por 90. Si sales del rango 40-65 %, aparece un aviso de extrapolación.
3. Abre el examen parecido. La tabla compara la recta con una referencia sencilla: la media del entrenamiento. En el conjunto de ejemplo, el error medio es aproximadamente **1,35 pases/90 para la recta** y **6,75 para la media**.
4. Cambia al examen con contexto distinto. La referencia sencilla tiene menos error: aproximadamente **8,25**, frente a **15,46 pases/90** del modelo. La conclusión debe explicar que el contexto puede cambiar la relación.
5. Activa **Mostrar el atajo incorrecto**. El error pasa a cero porque el control copia las respuestas reservadas. Ese cero no es una predicción ni una evaluación válida; es una demostración de fuga de información.
6. Pulsa **Reiniciar el ejercicio** para volver al estado inicial.

Los números anteriores son fijos en este ejercicio inventado. No describen el rendimiento de futbolistas, equipos ni competiciones reales.

## Cuestionario

Responde las cinco preguntas y pulsa **Comprobar respuestas**. La aplicación muestra cuántas son correctas y explica cada respuesta. Para completar la actividad, la persona debería poder explicar que los ejemplos reservados son necesarios, que una asociación no prueba causalidad y que la decisión final requiere contexto humano. El progreso se reinicia al recargar.

---

# 3. Prácticas: qué observar

## Probabilidad y xG

El estado inicial usa 20 % de probabilidad y cinco tiros. Cada círculo representa un tiro. En la serie inicial fijada, pueden aparecer **0 goles de 5**; el valor esperado es **1 gol** y la probabilidad de cero goles es **32,768 %**. No hay contradicción: el valor esperado es una media de largo plazo, no una obligación en cada serie.

Mueve la probabilidad o el número de tiros y pulsa **Simular otra serie**. Cambia la secuencia, pero la probabilidad elegida sigue igual. Con 100 tiros, la frecuencia suele acercarse más a la probabilidad que con cinco, pero no tiene que coincidir exactamente.

## Comparar perfiles con contexto

El ejemplo muestra tres perfiles inventados. Con la opción inicial, la tabla se ordena por pases totales. Cambia a **Pases completados por 90**: Central A y Central B quedan empatados en 40, aunque sus minutos son 180 y 1.800. Usa el filtro de minutos y **Comparar solo centrales** para ver que cada condición cambia la muestra.

Resultado esperado: entender que una tasa ayuda a comparar volumen, pero no iguala rol, rivales, instrucciones, minutos ni calidad de los datos. El orden de la tabla no es una clasificación de calidad.

## Aprender o memorizar

1. Pulsa **Ajustar las dos alternativas**: aparecen dos curvas y el error de aprendizaje de seis partidos.
2. Pulsa **Mostrar los 5 ejemplos nuevos**: aparecen cinco cuadrados naranjas que no se usaron para ajustar.
3. Compara los errores y responde.

En esta demostración, la curva flexible obtiene error **0,00** en los seis ejemplos conocidos, pero **2,60** en los cinco nuevos. La recta obtiene aproximadamente **1,83** en los conocidos y **0,42** en los nuevos. La respuesta correcta explica que el ajuste perfecto a los datos conocidos no asegura generalizar.

---

# 4. Laboratorio: explorar y organizar

## Explorar perfiles

1. Abre la pestaña **Explorar** y elige uno de los catálogos sintéticos.
2. Prueba búsqueda por nombre/equipo, posición y observaciones mínimas. Usa ordenación y paginación para revisar la tabla.
3. Selecciona un perfil para abrir su ficha, historia, métricas y contexto. Añádelo a una lista si quieres conservarlo en tu sesión.
4. Crea una **búsqueda por rol** eligiendo posición, muestra mínima, métrica y condición. La tabla muestra los perfiles que cumplen los criterios.

El catálogo contiene 240 perfiles ficticios. El modelo lineal se ajusta con 180 y se examina con 60 que se mantienen aparte. En esta simulación reproducible, el error absoluto medio es aproximadamente **3,80 pases por 90**, frente a **5,62** de la referencia sencilla (la media del grupo de ajuste). La relación entre variables forma parte de los datos inventados; esta diferencia solo comprueba el ejercicio y no demuestra rendimiento con partidos reales.

Las listas y búsquedas organizan criterios. No entrenan el modelo ni indican quién es mejor.

## Abrir datos propios

1. Confirma que tienes permiso para usar el archivo localmente.
2. Selecciona un CSV o JSON de hasta 2 MB, con un máximo de 1.000 perfiles.
3. Comprueba los campos obligatorios: id, name, team, position, observations, minutes, passes y accuracy.
4. Pulsa **Abrir archivo**. Si falta un campo o el archivo no cumple el formato, la aplicación explica el error.

Resultado esperado: la tabla muestra las estadísticas importadas para análisis descriptivo. **No se aplica el predictor sintético a tus datos** y no se ejecuta un entrenamiento. Los campos ausentes permanecen sin dato, no se convierten en cero.

## Guardar y exportar

El guardado local es opcional: activa **Guardar mi trabajo en este navegador**. La sesión puede incluir listas y notas. **Descargar sesión JSON** crea una copia; **Abrir sesión** la valida e importa. El archivo debe tratarse como privado. Una recarga no recupera los cambios si el guardado local estaba desactivado y no guardaste una copia.

---

# 5. Vídeo, revisión y planes

## Revisar un vídeo local

1. Selecciona un perfil en **Explorar** y abre **Revisar vídeo**.
2. Carga un vídeo que tengas derecho a usar. El reproductor debe mostrarlo; no se envía al alojamiento.
3. Elige una acción del perfil, indica el segundo, un alias de revisor y una observación concreta.
4. Pulsa **Guardar revisión local**. Debe aparecer un aviso verde con la acción y el segundo.
5. Revisa la tarjeta de la sección **Revisiones y discrepancias**. Al cerrar el vídeo se libera la referencia local.

La relación entre vídeo y acción es manual. La app no confirma el partido, el jugador ni la identidad del revisor. El vídeo no se incorpora al JSON de sesión.

## Registrar un plan de evaluación

En **Experimentos**, genera una clave de sesión y registra el periodo o criterio de entrenamiento, calibración y prueba futura. Antes de registrar el plan, define cómo separarás los datos y cuándo consideras iniciada la prueba. El resultado esperado es una ficha de plan y un aviso de que **no se ha ejecutado un entrenamiento**.

Las firmas sirven para comprobar que un contenido coincide con el contenido firmado por una clave. No son un sello de tiempo externo, no demuestran quién es la persona, no hacen inmutable el almacenamiento y no equivalen a revisión científica.

---

# 6. Prueba moderada con una persona

Usa este guion para revisar comprensión, no para demostrar eficacia. No sugieras respuestas mientras la persona intenta completar las tareas. Anota dudas y bloqueos sin incluir datos personales innecesarios.

1. Di: **«Estamos probando la página, no tus conocimientos. Puedes pensar en voz alta. Si algo no se entiende, eso nos ayuda a mejorarla.»**
2. Pide que explique con sus palabras qué aprende un modelo y qué necesitaría para comprobarlo.
3. Pídele que realice el ejercicio de xG y explique qué significa 0,2.
4. Pídele que compare los seis casos de aprendizaje con los cinco casos nuevos.
5. Pídele que encuentre perfiles que cumplan un rol en el laboratorio y explique qué significa el resultado.
6. Al terminar, pregunta qué fue más claro, qué palabra o gráfico confundió y qué decisión no dejaría en manos del modelo.

## Qué debería poder explicar al final

- Entrenar significa ajustar una relación con ejemplos; no es mostrar datos a una máquina y esperar que comprenda el fútbol.
- La prueba debe reservar ejemplos que el modelo no usó para ajustarse.
- Un xG de 0,2 es una probabilidad estimada para un tiro; en muchos tiros comparables puede corresponder aproximadamente a dos goles por cada diez, no promete el resultado de un tiro concreto.
- Las cifras necesitan muestra y contexto; un filtro no es una recomendación de fichaje.
- Los datos inventados sirven para enseñar los pasos, no para afirmar rendimiento real.

Si una idea no queda clara, registra la frase o paso exacto y la explicación que dio la persona. No conviertas una sesión individual en una estadística general. El formulario público **evaluacion_usuarios.pdf** se puede imprimir; **evaluacion_usuarios.docx** permite escribir en pantalla. No pide nombre ni otros datos personales, y explica que la dirección remitente será visible si se envía desde una cuenta de correo.

---

# 7. Límites, privacidad y ayuda

- El material de demostración y los modelos incluidos usan datos inventados. No se incluye ni se entrena con datos derivados de StatsBomb.
- El modelo del laboratorio no funciona con archivos importados. Esos archivos solo se usan para análisis descriptivo local.
- El validador de CSV de la página «Comprobar un CSV localmente» revisa cabeceras, coordenadas, filas y duplicados en el navegador; su resultado no entrena el modelo ni acredita permisos o calidad de los datos.

- El formulario de evaluación genera las respuestas en memoria y descarga un archivo local solo cuando la persona lo solicita. No transmite respuestas, estadísticas, vídeos, notas, claves ni sesiones. El alojamiento puede registrar accesos según su configuración.
- El almacenamiento local queda asociado al navegador y al origen web; no sincroniza entre dispositivos. Descarga y protege el JSON si contiene notas privadas.
- No uses datos ni vídeos si no tienes autorización. No subas el vídeo de otra persona sin derechos o permiso.
- Los ejercicios son demostrativos y no sustituyen análisis profesional, evaluación médica, decisión táctica ni investigación con datos reales.

## Si algo no funciona

- **No veo cambios:** recarga la página. En la vista local, usa Ctrl+F5.
- **Un control está desactivado:** completa el paso previo indicado; por ejemplo, entrena antes de abrir el examen.
- **No abre un CSV:** revisa tamaño, formato y columnas obligatorias. Descarga la plantilla CSV desde el laboratorio.
- **El vídeo no reproduce:** prueba un formato/códec compatible con el navegador y confirma que puedes usar el archivo.
- **La sesión no persiste:** activa el guardado local antes de cerrar o descarga una copia JSON.
- **Una firma o huella coincide:** solo se verificó la integridad del contenido con esa clave. No se certifica una identidad ni una aprobación científica.

Para comunicar una corrección, indica la página, el texto o control y el resultado que observaste: contacto@lineadepase.com.

# 8. Alcance de los resultados

La página se puede utilizar como **material didáctico en beta**. Los resultados esperados descritos aquí son estados de interfaz o respuestas que muestran los ejemplos simulados. No son resultados de investigación con lectores ni evidencia de que un modelo mejore decisiones de un club.

Antes de presentar una investigación deportiva real, hacen falta datos autorizados, una pregunta y protocolo definidos antes del examen, una referencia sencilla, evaluación temporal y revisión independiente. Si el modelo no mejora la referencia, ese resultado también debe comunicarse.

**Ángel Marqueta Alonso · Línea de Pase** · Manual de uso para el aula de machine learning · Edición 1.8 · 9 de diciembre de 2026.
