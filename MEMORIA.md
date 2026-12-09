# Memoria técnica — BonolotoGPT
Última revisión: 8 de diciembre de 2026.

## Propósito
BonolotoGPT es una aplicación independiente para consultar el histórico oficial de Bonoloto y analizar combinaciones de seis números. La fuente de resultados es SELAE. No se inventan resultados y no se garantiza capacidad predictiva.

## Regla central
Cada sorteo se almacena como fecha, identificador oficial, URL oficial y los seis números principales. No se guardan campos auxiliares en el archivo normalizado. La interfaz, las estadísticas, las predicciones, las métricas y el seguimiento utilizan exclusivamente esos seis números.

## Modelo
- Versión del motor: 5.1.0.
- La aplicación genera y evalúa dos combinaciones de seis números, con un máximo de tres números compartidos.
- Universo: números del 1 al 49; seis números distintos por combinación.
- La interfaz muestra los cinco sorteos más recientes y permite consultar el histórico.
- El Laboratorio IA usa una ventana fija de 7 sorteos y requiere 8 sorteos oficiales para evaluar la primera predicción.
- El método activo suma las frecuencias de las 15 parejas de cada combinación con los sorteos desde el 1 de enero de 2026, sin ponderar antigüedad; la segunda combinación aplica el mismo criterio con un máximo de tres números compartidos.
- La evaluación registra aciertos de 0 a 6 y compara con una referencia aleatoria reproducible. No implica que el método supere al azar.

## Calendario
El calendario de fechas esperadas se define en `scripts/update_data.py` y en sus pruebas; debe mantenerse coherente con el calendario oficial vigente. El siguiente sorteo se calcula a partir del último resultado oficial.

## Archivos fuente
- `data/draws.json`: histórico normalizado desde el 1 de enero de 2026.
- `engine/model.js`: estadísticas, predicción y seguimiento de aciertos.
- `web/logic.js`: frecuencias y resumen de los seis números.
- `web/index.html`: interfaz fuente.
- `public/index.html` y `public/data/`: versión estática para GitHub Pages.
- `scripts/update_data.py`: descarga y validación de SELAE; conserva seis números en el archivo normalizado.
- `scripts/build.mjs`: genera el sitio estático y el análisis.

## Estado
El repositorio contiene histórico y evaluación de predicciones de Bonoloto. La importación histórica combina el CSV auxiliar y consultas de resultados; el control de frecuencias SELAE es agregado y no equivale a verificar uno por uno todos los sorteos. La publicación más reciente debe confirmarse mediante el estado de GitHub Actions.

## Verificaciones necesarias
1. `npm test`
2. `npm run build`
3. Confirmar que los archivos generados están sincronizados.
4. Confirmar que el workflow de publicación finaliza correctamente.


## ACLARACIONES VIGENTES DEL PROPIETARIO — 24-11-2026
Estas aclaraciones sustituyen cualquier indicación contradictoria de las secciones antiguas de esta memoria:

- Los resultados recientes que el propietario facilita manualmente cuando SELAE falla son válidos y fiables. La descarga automática falla repetidamente; no presentarla como funcional.
- El modelo vigente utiliza **solo parejas habituales**: suma las frecuencias de las 15 parejas de cada combinación con todos los sorteos desde el **1 de enero de 2026**, sin ponderar antigüedad. La segunda combinación aplica el mismo criterio y comparte como máximo tres números con la primera. Esta decisión sustituye la recencia ponderada y la semivida 8.
- El periodo de interés es desde el **1 de enero del año en curso**, no desde 1988.
- Los errores del histórico no deben impedir que la web cargue.
- La APK fue una prueba descartada porque no se actualiza; no es una línea activa.
- No insistir en que el azar es mejor que el algoritmo.
- No cambiar decisiones ni ampliar el alcance por iniciativa propia. Verificar el contexto antes de llamar “fallo” a una decisión deliberada. No reabrir cuestiones ya resueltas salvo que el propietario lo solicite.



## Actualización del laboratorio — 29 de noviembre de 2026

El Laboratorio IA debe permitir seleccionar siete métodos independientes (azar uniforme, frecuencia acumulada, frecuencia reciente, recencia ponderada, parejas y estructura, Bayes regularizado y Markov regularizado). Cada método genera dos combinaciones de seis números, con explicaciones separadas y contraste de aciertos para ambos boletos. La selección no mezcla métodos.


## Decisión del propietario — 8 de diciembre de 2026: actualización programada

- BonolotoGPT debe comprobar diariamente los sorteos faltantes a las 00:00 de `Europe/Madrid`, ajustándose a los cambios CET/CEST.
- El workflow programado activa el modo `BONOLOTO_SELAE_ONLY=1`: consulta resultados oficiales de SELAE, no recurre a fuentes auxiliares y conserva el histórico si SELAE no confirma una fecha.
- El histórico del proyecto sigue siendo el tramo desde el 1 de enero de 2026. La actualización detecta huecos en ese calendario, mantiene resultados manuales y evita duplicados.
- Si hay novedades, se ejecutan pruebas, build y publicación de GitHub Pages; si no hay cambios, no se crea commit ni se publica de nuevo.


## Decisión del propietario — 8 de diciembre de 2026: revisión del laboratorio

- Eliminar «Azar uniforme» del selector y del motor de métodos.
- Limitar «Frecuencia acumulada» a los últimos 30 sorteos.
- Forzar mayor variedad entre las dos propuestas de «Parejas y estructura»: máximo dos números compartidos y diferencias en paridad/distancias.


## Decisión del propietario — 9 de diciembre de 2026: consenso conjunto

El selector de métodos se elimina. Los seis métodos analíticos participan simultáneamente y con igual peso en un consenso que selecciona dos combinaciones de seis números, con máximo dos números compartidos. El motor incorpora además señales de parejas, paridad y distancias. No se garantiza un mínimo de aciertos ni premios.


## Decisión del propietario — 9 de diciembre de 2026: consenso conjunto

El selector de métodos se elimina. Los seis métodos analíticos participan simultáneamente y con igual peso en un consenso que selecciona dos combinaciones de seis números, con máximo dos números compartidos. El motor incorpora además señales de parejas, paridad y distancias. No se garantiza un mínimo de aciertos ni premios.
