# ¿Qué hay en mi mochila?

Juego interactivo de la Unidad 2: vocabulario de la escuela y los artículos **un** / **una** (variante **es-419**).

Abre `index.html` en el navegador, o la versión publicada en GitHub Pages. No hace falta compilar nada.

## Variante léxica

- **borrador** (Colombia y gran parte de América Latina). En México también se dice **goma**.
- **tijera** (singular, habitual en varios países). En otros lugares es más común **las tijeras**.
- **cartuchera** (Colombia, Argentina y otros). En México se usa más **estuche**.

## Cómo se juega

1. **Escucha:** oyes "¿Qué hay en mi mochila? ¡Un lápiz!" y tocas la foto. Las etiquetas un/una están a la vista, como ejemplo.
2. **Un o una:** arrastras cada cosa a su caja, ya sin etiqueta ni color en la ficha.
3. **Empaca:** oyes "Busca: regla. Elige el bolsillo un o una." Buscas la cosa y la sueltas en el bolsillo **un** o **una**. El artículo de la frase ("Tengo una regla.") se oye solo después de un acierto.
4. **¿Tienes...?:** miras lo que empacaste y eliges la frase completa, con Sí o No y el artículo correcto.
   Después de empacar hay un paso para decirlo en voz alta ("¡Lo dije!").

Las estrellas cuentan solo los aciertos a la primera. Si te equivocas, puedes corregir y seguir, pero esa estrella ya no suma.

**Pizarra** agranda el texto y los objetivos para proyectar. **Voz** reproduce grabaciones en español latinoamericano (voz Dalia, es-MX-DaliaNeural, un poco más despacio). Si un archivo no carga, el juego intenta la voz del dispositivo. Si la voz está apagada o no hay audio, aparece la palabra escrita. **Sonidos** son efectos hechos en el navegador.

En la pantalla final, **Para el docente** (un panel que se abre y se cierra) muestra los aciertos por ronda y las palabras para repasar. No hace falta activar Pizarra para verlo.

`window.Juego` es un gancho para las pruebas automatizadas (`tests/check.py`). No se muestra en la pantalla.

## Objetivos de aprendizaje (ABCD)

1. Dado un objeto escolar ilustrado, sin etiqueta en la ficha, el alumno de la Unidad 2 elige el artículo **un** o **una** correcto en al menos 7 de 8 casos en Clasifica y en al menos 4 de 5 al empacar.
2. Dada la mochila que el mismo alumno empacó, elige la frase completa (Sí o No, y un o una) en al menos 5 de 6 preguntas de ¿Tienes...?
3. Tras oír una frase como "¿Qué hay en mi mochila? ¡Un lápiz!", toca la ilustración correcta en al menos 5 de 6 turnos de Escucha (ejemplo resuelto, con etiquetas a la vista).

Las estrellas miden solo el acierto a la primera, no la participación.

## Nivel de Miller

- Escucha, Clasifica, Empaca y ¿Tienes...? evalúan **knows how** (reconocer y elegir un o una, y sí o no).
- El paso "¡Ahora dilo tú!" / "¡Lo dije!" es **shows how** autoinformado: el alumno dice la frase en voz alta, pero esa producción no se puntúa.

## Tabla objetivo, ronda y evidencia

| Objetivo | Rondas de práctica | Evaluación en la misma partida | Evidencia |
|---|---|---|---|
| 1. Elegir un o una sin etiqueta | Clasifica (8), Empaca (5) | Los aciertos a la primera de esas dos rondas | `roundStats` de Clasifica y Empaca |
| 2. Elegir la frase completa (Sí/No + artículo) | ¿Tienes...? (6), sobre la mochila empacada | Aciertos a la primera en ¿Tienes...? | `roundStats` de ¿Tienes...? |
| 3. Tocar lo que se oye | Escucha (6), con etiquetas | Aciertos a la primera en Escucha | `roundStats` de Escucha |
| Producción oral | "¡Lo dije!" después de empacar | No se puntúa (autoinforme) | El toque de "¡Lo dije!" |

## Plan xAPI (declarado, no implementado en esta muestra)

Si se conecta un LRS, el juego enviaría:

- `answered` por cada ítem puntuable (25 en total: 6 Escucha, 8 Clasifica, 5 Empaca, 6 ¿Tienes...?), con `result.success` (acierto a la primera) y extensiones de ronda e ítem (`https://torreslearning.example/xapi/round`, `https://torreslearning.example/xapi/item`).
- `completed` al terminar, con `result.score` igual a aciertos a la primera / 25, y `result.success` verdadero cuando se cumplen los tres umbrales ABCD (7/8, 4/5 y 5/6, más 5/6 en Escucha).

No se envían statements en esta muestra.

## Pruebas y previews

- `python3 tests/check.py` corre las pruebas automáticas. Las capturas de las pruebas van a una carpeta temporal; no se toca `previews/`.
- `python3 tools/refresh_previews.py` regenera las capturas de `previews/` (escritorio, móvil 390 y Pizarra).
