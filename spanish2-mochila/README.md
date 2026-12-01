# ¿Qué hay en mi mochila?

Juego interactivo de la Unidad 2: vocabulario de la escuela y los artículos **un** / **una** (variante **es-419**).

Abre `index.html` en el navegador, o la versión publicada en GitHub Pages. No hace falta compilar nada.

## Variante léxica

- **borrador** (Colombia y gran parte de América Latina). En México también se dice **goma**.
- **tijera** (singular, habitual en varios países). En otros lugares es más común **las tijeras**.
- **cartuchera** (Colombia, Argentina y otros). En México se usa más **estuche**.
- **sacapuntas**. En Colombia también se dice **tajalápiz**. En otros países, **afilalápiz**.
- **tiza**. En México se usa más **gis**.
- **marcador**. En México también se dice **plumón**. En España, **rotulador**.
- **grapadora**. En Colombia se usa más **cosedora**. En México, **engrapadora**. En Argentina, **abrochadora**. El cliente elige la forma que oirá el público; en esta muestra el juego usa *marcador* y *grapadora*.

## Cómo se juega

1. **Escucha:** oyes "¿Qué hay en mi mochila? ¡Un lápiz!" y tocas la foto. Las etiquetas un/una están a la vista, como ejemplo.
2. **Un o una:** arrastras cada cosa a su caja, ya sin etiqueta ni color en la ficha. Si te equivocas en el artículo por primera vez en dos fichas distintas, la etiqueta un/una reaparece en la siguiente ficha que aún no has clasificado (no en una ya fallada). Ese acierto con pista no suma estrella.
3. **Empaca:** oyes "Busca: regla. Elige el bolsillo un o una." Buscas la cosa y la sueltas en el bolsillo **un** o **una**. El artículo de la frase ("Tengo una regla.") se oye solo después de un acierto. Tras el primer error de artículo en dos fichas distintas, el siguiente turno muestra la etiqueta un/una en **todas** las fichas de la bandeja (ninguna queda marcada como la buscada). Ese acierto con pista no suma estrella ni el bolsillo a la primera.
4. **¿Tienes...?:** miras lo que empacaste y eliges la frase completa, con Sí o No y el artículo correcto.
   Después de empacar hay un paso para decirlo en voz alta ("¡Lo dije!").

Las estrellas cuentan solo los aciertos a la primera **sin pista**. Si te equivocas, puedes corregir y seguir, pero esa estrella ya no suma. Un acierto con la etiqueta de pista tampoco suma.

**Pizarra** agranda el texto y los objetivos para proyectar. **Voz** reproduce grabaciones en español mexicano de una voz neuronal (es-MX-DaliaNeural, un poco más despacio, tasa -5 %; los 6 clips de «una grapadora» se regeneraron a −15 % para suavizar la sinalefa). Tras recortar «Tengo una grapadora.» con el mismo filtro que los demás, una transcripción automática puede oír «agrapadora»; esa variante se acepta solo en ese clip. Los archivos se generaron con la herramienta de código abierto edge-tts, que llama al servicio Read Aloud de Microsoft Edge. No hay una licencia comercial documentada para redistribuir ese audio; esta muestra se publica como prototipo, no como producto final con voz licenciada. Si un archivo no carga, el juego intenta la voz del dispositivo (una sola vez por clip) y espera a que esa voz termine, con un tope calculado a partir de la duración real de la secuencia. Si la voz está apagada o no hay audio, aparece la palabra escrita. **Sonidos** son efectos hechos en el navegador.

En la pantalla final, **Para el docente** (un panel que se abre y se cierra) muestra si se cumplió cada objetivo ABCD, los aciertos por ronda, cuántas pistas de etiqueta se usaron y las palabras para repasar. No hace falta activar Pizarra para verlo.

`window.Juego` es un gancho para las pruebas automatizadas (`tests/check.py`). No se muestra en la pantalla.

## Objetivos de aprendizaje (ABCD)

1. Dado un objeto escolar ilustrado, sin etiqueta en la ficha, el alumno de 2.º de primaria (niños de 7 a 9 años, Year 2), Spanish 2, elige el artículo **un** o **una** correcto en al menos 9 de 10 casos en Clasifica y, al empacar, en al menos 4 de 5 **soltadas en el bolsillo** (el error de elegir otra cosa se registra aparte y no cuenta en este objetivo).
2. Dada la mochila que el mismo alumno empacó, elige la frase completa (Sí o No, y un o una) en al menos 5 de 6 preguntas de ¿Tienes...?
3. Tras oír una frase como "¿Qué hay en mi mochila? ¡Un lápiz!", toca la ilustración correcta en al menos 5 de 6 turnos de Escucha. Esta ronda es un ejemplo resuelto, con etiquetas a la vista, y **no entra en el criterio de logro**.

Las estrellas miden el acierto a la primera de los 27 ítems (90 % = 3 estrellas, 70 % = 2). Ese umbral de las estrellas es independiente de los criterios ABCD.

## Nivel de Miller

- Clasifica, Empaca y ¿Tienes...? evalúan **knows how** (reconocer y elegir un o una, y sí o no). Escucha es un ejemplo resuelto de la misma habilidad.
- El paso "¡Ahora dilo tú!" / "¡Lo dije!" es producción oral practicada, no evaluada. Llegaría a **shows how** si el docente la observara con una rúbrica; el toque solo deja un autoinforme.

## Tabla objetivo, ronda y evidencia

| Objetivo | Rondas de práctica | Evaluación en la misma partida | Evidencia |
|---|---|---|---|
| 1. Elegir un o una sin etiqueta | Clasifica (10 de un banco de 12, con 4, 5 o 6 "una", o sea 40-60 %) y Empaca (5) | Clasifica a la primera (9 de 10) y, en Empaca, solo el primer intento de bolsillo (4 de 5). Un objeto equivocado no cuenta aquí. La estrategia de conteo bayesiana óptima, calculada de forma exacta en `tests/bayes_clasifica.py`, acierta el 58,0 % cuando 4, 5 o 6 "una" salen con la misma probabilidad. El mínimo para 10 cartas con reparto 40-60 % es 57,9 % (el 55 % solo se alcanza hacia unas 20 cartas). No se puede bajar de ese mínimo y cumplir a la vez la regla 50 ± 10 %; se priorizó el reparto. Límite de la prueba: 60 %. | `roundStats` de Clasifica (`ok`/`total`) y Empaca (`pocketOk`/`pocketTotal`) |
| 2. Elegir la frase completa (Sí/No + artículo) | ¿Tienes...? (6), sobre la mochila empacada | Aciertos a la primera en ¿Tienes...? (5 de 6) | `roundStats` de ¿Tienes...? |
| Escucha (ejemplo, no es de logro) | Escucha (6), con etiquetas | Se registra, pero no entra en el `success` | `roundStats` de Escucha |
| Producción oral | "¡Lo dije!" después de empacar | No se puntúa (autoinforme) | Statement `attempted` del toque (ver plan xAPI) |

## Plan xAPI (declarado, no implementado en esta muestra)

Actividad: `https://torreslearning.example/xapi/activities/spanish2-mochila`.

Si se conecta un LRS, el juego enviaría:

- `http://adlnet.gov/expapi/verbs/answered` por cada ítem puntuable (27 en total: 6 Escucha, 10 Clasifica, 5 Empaca, 6 ¿Tienes...?), con `result.success` (verdadero solo en un acierto a la primera **sin pista**), `result.response` (opción elegida y tipo de error: `article`, `polarity` u `object`) y extensiones de ronda e ítem (`https://torreslearning.example/xapi/round`, `https://torreslearning.example/xapi/item`). Si esa ficha mostraba la pista de etiqueta un/una, la extensión `https://torreslearning.example/xapi/hinted` va en verdadero y `result.success` va en falso.
- `http://adlnet.gov/expapi/verbs/attempted` al tocar "¡Lo dije!", con la extensión `https://torreslearning.example/xapi/self-reported` en verdadero y la frase modelo en `result.response`. No puntúa ni entra en el `success`.
- `http://adlnet.gov/expapi/verbs/completed` al terminar, con `result.score.scaled` (aciertos a la primera sin pista / 27, de 0 a 1), `result.score.raw`, `result.score.min` (0) y `result.score.max` (27). `result.success` es verdadero solo si se cumplen los objetivos 1 y 2 (9 de 10 en Clasifica, 4 de 5 bolsillos en Empaca, 5 de 6 en ¿Tienes...?), sin contar aciertos con pista. Escucha no entra en ese `success` porque es un ejemplo resuelto. La extensión `https://torreslearning.example/xapi/hintsUsed` informa cuántas pistas de etiqueta se mostraron.

No se envían statements en esta muestra.

## Plan de evaluación Kirkpatrick (N1–N3)

Este plan se declara para cuando el cliente lo pida. No está instrumentado en la muestra. Los umbrales son medibles y se fijan de antemano.

- **Nivel 1, reacción.** Encuesta corta al terminar, de 3 o 4 ítems, al niño y al docente. Al niño: si le gustó, si le pareció fácil o difícil, si volvería a jugar. Al docente: claridad de las consignas, tiempo real de la partida y encaje en la clase. Criterio: al menos el 80 % de los niños responde de forma positiva (le gustó o volvería a jugar) y el docente califica la claridad de las consignas con al menos 4 de 5. Se puede recoger en papel o en un formulario.
- **Nivel 2, aprendizaje.** Prueba de 10 objetos escolares **nuevos** (no los del banco del juego) en la que el alumno elige **un** o **una**, aplicada antes y después de la unidad. Criterio: en el postest, al menos 8 de 10 aciertos, o una ganancia de al menos 2 aciertos respecto del pretest. Se compara, de forma descriptiva, con los 21 ítems evaluados a la primera de la partida (Clasifica 10 + Empaca 5 + ¿Tienes...? 6; Escucha no entra, porque es un ejemplo resuelto). Ese recuento lo calcula de forma reproducible `tests/item_counts.py` (`EVALUATED_ITEMS`). El criterio de logro de la unidad sigue siendo el ABCD de arriba (9 de 10, 4 de 5 y 5 de 6).
- **Nivel 3, conducta.** Observación en clase a las 2-4 semanas, a cargo del docente titular o de un observador de la escuela, en cuatro momentos en los que el alumno pide o nombra material escolar (por ejemplo, al inicio de la jornada, al sacar el estuche, al pedir prestado y al guardar). Criterio: usa el artículo correcto en al menos 3 de las 4 observaciones, con una lista de cotejo breve (elige el artículo al hablar, se corrige solo, pide ayuda). El Nivel 4 (resultado del programa) queda fuera de esta muestra.

## Pruebas y previews

- `python3 tests/check.py` corre las pruebas automáticas. Las capturas de las pruebas van a una carpeta temporal; no se toca `previews/`.
- `python3 tests/bayes_clasifica.py` calcula de forma exacta el 57,9 % y el 58,0 % de la estrategia de conteo; `check.py` lo importa.
- `python3 tests/item_counts.py` comprueba que los 21 ítems evaluados (y los 27 de las estrellas) coinciden con las constantes de `game.js`.
- `python3 tools/refresh_previews.py` regenera las capturas de `previews/` (escritorio, móvil 390 y Pizarra).
