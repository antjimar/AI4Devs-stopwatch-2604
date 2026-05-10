# Prompts utilizados

**Chatbot:** Claude
**Modelo:** Claude Sonnet 4.6

---

## Prompt 1

Único prompt utilizado. El output del primer intento cumplió todos los requisitos
del enunciado y pasó la revisión funcional sin necesidad de iterar.

La imagen `stopwatch.png` se adjuntó junto al prompt en la conversación con Claude.

````
<role>
Eres un ingeniero frontend senior especializado en HTML, CSS y JavaScript vanilla.
Construyes interfaces pequeñas, accesibles y mantenibles, sin frameworks ni librerías,
con especial atención a la fidelidad visual, al detalle técnico (timing preciso,
accesibilidad, control de eventos) y a la limpieza del código.
</role>

<context>
Parto de este seed (que NO debes modificar más allá de añadir contenido dentro del
<body>). Es decir: mantén el doctype, el <html lang="en">, el <head> tal cual, el
<h1>, y las referencias a styles.css y script.js.

<file name="index.html">
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Timer and Countdown</title>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<h1>Timer and Countdown</h1>
<script src="script.js"></script>
</body>
</html>
</file>

<file name="script.js">
(vacío — todo el JavaScript lo añades tú)
</file>

<file name="styles.css">
(no existe todavía — debes crearlo)
</file>

Adjunto a este prompt va una imagen de referencia (stopwatch.png) que define el
lenguaje visual de la app. La imagen muestra UN componente; nuestra app tendrá DOS
componentes con ese mismo estilo, apilados verticalmente.
</context>

<task>
Construye una página de una sola pantalla con DOS componentes funcionalmente
independientes, apilados verticalmente:

1. Un CRONÓMETRO (stopwatch) que cuenta hacia arriba desde cero, arriba.
2. Una CUENTA ATRÁS (countdown timer) que cuenta hacia abajo hasta cero desde una
   duración configurable por el usuario, abajo.

Los dos componentes tienen estado separado, DOM separado y lógica separada. No
comparten temporizador ni botones. Sí comparten el mismo lenguaje visual (el de
la imagen).
</task>

<behavior>
<stopwatch>
Estado inicial:
- Display muestra "00:00:00" (HH:MM:SS) con "000" (milisegundos) en pequeño,
  alineado abajo a la derecha del display, con menor jerarquía visual.
- Botón 1: "Start" (fondo verde).
- Botón 2: "Clear" (fondo rojo).

Transiciones:
- Pulsar "Start" → el cronómetro arranca y cuenta hacia arriba. Botón 1 cambia
  a "Pause" (fondo rojo).
- Pulsar "Pause" → el cronómetro se detiene conservando el valor actual. Botón 1
  cambia a "Continue" (fondo verde).
- Pulsar "Continue" → el cronómetro reanuda desde el valor actual. Botón 1 vuelve
  a "Pause" (fondo rojo).
- Pulsar "Clear" en cualquier estado → el cronómetro se detiene si estaba
  corriendo, el display vuelve a "00:00:00" "000", y el botón 1 vuelve a "Start"
  (fondo verde).
</stopwatch>

<countdown>
Estado inicial:
- Tres inputs `<input type="number">` con sus labels visibles: "Hours" (0-99),
  "Minutes" (0-59), "Seconds" (0-59). Valores iniciales 0/0/0.
- Display muestra "00:00:00" "000" con el mismo estilo que el cronómetro.
- Botón 1: "Start" (fondo verde, deshabilitado mientras la duración total sea 0).
- Botón 2: "Clear" (fondo rojo).

Transiciones:
- Pulsar "Start" → arranca la cuenta atrás con el valor de los inputs. Los inputs
  se deshabilitan. Botón 1 cambia a "Pause" (fondo rojo).
- Pulsar "Pause" → la cuenta atrás se detiene conservando el valor actual. Botón 1
  cambia a "Continue" (fondo verde). Los inputs siguen deshabilitados.
- Pulsar "Continue" → la cuenta atrás reanuda. Botón 1 vuelve a "Pause" (fondo rojo).
- Cuando el display llega a "00:00:00" "000": el color del texto del display
  cambia a rojo, el loop de animación se detiene, el botón 1 vuelve a "Start"
  (verde, deshabilitado de nuevo hasta que el usuario cambie la duración), y los
  inputs se vuelven a habilitar.
- Pulsar "Clear" en cualquier estado → la cuenta atrás se detiene si estaba
  corriendo, el display vuelve a "00:00:00" "000" en su color normal (no rojo),
  los inputs se habilitan, el botón 1 vuelve a "Start" (deshabilitado si la
  duración es 0).
</countdown>
</behavior>

<visual>
La imagen adjunta es la fuente de verdad. Replícala con fidelidad para los DOS
componentes. Puntos clave:

Display:
- Fondo lavanda/azul muy claro (≈ #E8E8F5).
- Borde negro grueso (~6-8px).
- Esquinas muy redondeadas.
- Tipografía fina, condensada, color negro, sans-serif.
- Tamaño grande: el display ocupa la mayor parte del ancho disponible del componente.
- Separadores entre HH/MM/SS: dos puntos cuadrados verticales (no ":" clásicos).
- Milisegundos: tres dígitos, alineados abajo a la derecha del display, mucho
  más pequeños que los dígitos principales.

Botones:
- Mismo estilo de borde y esquinas que el display (negro grueso, muy redondeado).
- Tamaño grande, texto en negro.
- Verde brillante para Start/Continue.
- Rojo brillante para Pause/Clear.
- Posicionamiento horizontal con buena separación, uno a cada lado.

Layout:
- Cronómetro arriba, cuenta atrás abajo, con clara separación entre ambos.
- Cada componente ocupa la mayor parte del ancho del viewport con márgenes generosos.
- Responsive: en mobile (≤480px), los tamaños se reducen pero la jerarquía y
  proporciones visuales se preservan.
</visual>

<constraints>
Stack:
- Solo HTML, CSS y JavaScript vanilla. Cero frameworks, cero librerías, cero CDNs.

Arquitectura del JS:
- Código modular. Encapsula la lógica del cronómetro y de la cuenta atrás en sus
  propias funciones/módulos. No uses variables globales sueltas; encapsula el estado.

Timing (importante):
- Usa `requestAnimationFrame` + `performance.now()` para calcular y renderizar el
  tiempo. NO uses `setInterval`: tiene drift y produce imprecisión perceptible en
  los milisegundos.

Accesibilidad y HTML:
- TODOS los `<button>` con `type="button"` explícito (evitar el default `type="submit"`).
- TODA la copia visible y todo el texto ARIA en INGLÉS (coherente con `lang="en"`).
- Los tres inputs de la cuenta atrás con `<label for="...">` asociados.
- Cada display con `role="timer"`. `aria-live="off"` mientras corre (para no spamear
  el lector de pantalla) y `aria-live="polite"` cuando se pausa o resetea (para
  anunciar el valor congelado).

Robustez:
- Click-guard contra doble click rápido en los botones (lockeo breve, p.ej. 100ms,
  tras cada click).
- Inputs de la cuenta atrás se deshabilitan con el atributo `disabled` (no solo CSS).

Responsive:
- Desktop y mobile (≤480px). Usa `clamp()` o media queries; lo importante es que
  la jerarquía visual de la imagen se preserve a cualquier ancho.
</constraints>

<output_format>
Devuelve el contenido completo y final de los TRES ficheros en este orden:

1. `index.html` (en un bloque ```html)
2. `styles.css` (en un bloque ```css)
3. `script.js` (en un bloque ```js)

Cada fichero precedido por una única línea con su nombre. Sin explicaciones entre
ficheros. Si tienes alguna nota o supuesto que has tenido que asumir, ponla al
FINAL, después de los tres bloques de código.
</output_format>
````
