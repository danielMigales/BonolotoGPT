# Historial de trabajo — BonolotoGPT

Última revisión: 1 de enero de 2027.

## Decisiones vigentes
- El proyecto se dedica exclusivamente a Bonoloto.
- Cada apuesta contiene seis números principales distintos entre 1 y 49.
- Las dos combinaciones se generan, explican y evalúan por separado y tienen la misma importancia.
- El histórico operativo comienza el 1 de enero de 2026 y conserva la procedencia de los resultados.
- El Laboratorio IA utiliza el consenso adaptativo walk-forward 8.2.0 de seis métodos; los pesos se calculan con evaluaciones anteriores, no son fijos.
- Desde el 16 de diciembre de 2026, el propietario ha cancelado las actualizaciones programadas: no crear ni reactivar cron.
- Los resultados se incorporan manualmente cuando el propietario los facilita.
- Los resultados manuales introducidos por el propietario se consideran válidos y no deben sobrescribirse.
- No se declara completada una tarea hasta ejecutar las verificaciones necesarias y revisar GitHub Actions.

## Decisiones de producto y laboratorio

### 8 de diciembre de 2026 — Actualización diaria autorizada
- Comprobar diariamente los sorteos faltantes a las 00:00 de Europe/Madrid, ajustándose a CET/CEST.
- Consultar SELAE como única fuente en el modo programado.
- Detectar fechas faltantes desde el 1 de enero de 2026, incorporar resultados sin duplicados y conservar los sorteos manuales.
- Si hay novedades verificadas, ejecutar pruebas, build, guardar los datos y publicar GitHub Pages.
- Si no hay novedades, no crear un commit ni republicar.
- Conservar la actualización manual existente.

### 8 de diciembre de 2026 — Revisión del laboratorio
- Retirar «Azar uniforme».
- Limitar «Frecuencia acumulada» a los últimos 30 sorteos.
- Hacer que «Parejas y estructura» produzca propuestas diferenciadas, con máximo dos números compartidos y diversidad de paridad/distancias.

### 9 de diciembre de 2026 — Consenso conjunto
- Eliminar el selector de métodos.
- Hacer que los seis métodos analíticos contribuyan simultáneamente con el mismo peso.
- Presentar dos combinaciones finales de seis números con máximo dos números compartidos.
- Combinar votos de métodos con señales de parejas y estructura.
- Mantener el backtest cronológico y evaluar ambas combinaciones por separado.

## 10 de diciembre de 2026 — Diagnóstico de la actualización automática
- Se localizó y revisó el repositorio y la documentación principal antes de proponer cambios.
- El workflow `.github/workflows/update.yml` contiene los dos cron UTC necesarios para ejecutar a medianoche de Europe/Madrid: 23:00 UTC en invierno y 22:00 UTC en verano. El control horario identificó correctamente el disparo de invierno.
- La ejecución programada #753, iniciada el 10-12-2026 a las 11:00 UTC, terminó con error en el paso «Completar sorteos faltantes consultando SELAE».
- El log identifica el sorteo pendiente del 9-12-2026 y el error `SELAE no ha devuelto una combinación reconocible`.
- Al fallar ese paso, las pruebas, la construcción y la publicación quedaron omitidas. El histórico sigue con 342 sorteos y fecha máxima 8-12-2026.
- Diagnóstico: el cron está activo; la causa inmediata del bloqueo es que la respuesta de SELAE no coincide con el patrón que reconoce `normalize_widget()` en `scripts/update_data.py`.
- Próxima tarea técnica: inspeccionar la respuesta real de SELAE y adaptar el parser con pruebas de regresión, sin recurrir a fuentes alternativas en el modo programado ni sobrescribir resultados manuales.


## 12 de diciembre de 2026 — Consenso 8.1.0 y recuperación de publicación
- Se corrigió el agregador: los seis métodos aportan el mismo peso; la puntuación combina el ranking Borda completo (80 %) y los votos de las dos propuestas (20 %).
- Se mantiene el conjunto de seis señales y se generan dos combinaciones de seis números con un máximo de dos compartidos.
- Se corrigió el parser de SELAE para reconocer la ficha oficial actual y conservar compatibilidad con el formato anterior del widget; se añadieron pruebas de regresión.
- Se configuró la ejecución diaria a medianoche de Europe/Madrid con dos cron UTC y una compuerta horaria para evitar ejecuciones duplicadas por el cambio CET/CEST. La ejecución programada sigue siendo SELAE-only y no publica cuando no hay cambios.
- La validación remota de la versión 8.1.0 terminó correctamente: compilación, validador de artefactos, pruebas Node/Python y despliegue de GitHub Pages (workflow run 663).
- El artefacto publicado contiene 345 sorteos hasta 2026-12-11, las dos combinaciones para 2026-12-12 y seis pesos iguales. El backtest cronológico de 60 predicciones queda registrado como descriptivo.
\n\n## 16 de diciembre de 2026 — Recuperación de GitHub Pages\n- Se identificó que el reintento de publicación fallaba porque encontraba dos artefactos `github-pages` con el mismo nombre.\n- Se asignó un nombre único por ejecución e intento a los artefactos de Pages.\n- Se corrigió `scripts/build.mjs` para combinar el tramo operativo desde 2026 con el archivo público completo, sin truncar los sorteos históricos.\n- Se ajustó `scripts/validate-artifact.mjs` para validar la incorporación del tramo operativo y permitir metadatos históricos adicionales.\n- Resultado del 15-12-2026 conservado: 13, 19, 25, 36, 37, 47; complementario 43; reintegro 2.\n- La ejecución manual de publicación terminó correctamente: workflow run 49840526424. El artefacto publicado contiene 9.479 sorteos hasta 2026-12-15 y el informe 8.1.0 conserva 60 predicciones evaluadas con sus aciertos para las dos combinaciones.\n- No se reactivaron programaciones ni publicación por push a `main`.

## 27 de diciembre de 2026 — Consenso adaptativo 8.2.0

- Se sustituye el peso fijo de los seis métodos por calibración walk-forward basada en las hasta 30 evaluaciones anteriores, con mínimo de 20.
- La puntuación de rendimiento combina 70 % de la primera apuesta y 30 % de la segunda; se suaviza con un prior de 30 observaciones y se limita el peso relativo a 0,5–1,5.
- El consenso mantiene Borda 80 % + votos de propuestas 20 %, las dos apuestas y un máximo de dos números compartidos.
- La calibración no consulta resultados futuros: para cada predicción solo se utilizan aciertos ya observados.
- Validación completada: `npm run build` y `npm test` correctos (27 pruebas Node y 32 Python); GitHub Actions PR run 52174983047 y publicación run 52175121257 terminaron en éxito.
- Backtest walk-forward de 60 fechas: media 0,8667 aciertos en la primera apuesta y 0,85 en la segunda, frente a 0,7347 esperados por combinación aleatoria. Los intervalos bootstrap incluyen el baseline; por tanto, el resultado es prometedor pero no demuestra una ventaja estadística.
- Versión 8.2.0 publicada en GitHub Pages con histórico hasta 2026-12-26. No se modificaron datos ni automatizaciones.


## 1 de enero de 2027 — Incorporación del sorteo de Nochevieja y publicación
- Se verificó el resultado del 31-12-2026 en la ficha oficial de SELAE: 02, 05, 08, 16, 24, 33; complementario 17; reintegro 4.
- Se incorporó mediante el workflow manual existente. El histórico operativo quedó en 365 sorteos, desde 2026-01-01 hasta 2026-12-31.
- La ejecución GitHub Actions 53167206426 completó correctamente la importación, `npm test`, `npm run build` y la publicación de GitHub Pages.
- No se modificó el motor 8.2.0 ni se activaron cron, descargas programadas o publicación por push.
