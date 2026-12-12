# Historial de trabajo — BonolotoGPT

Última revisión: 10 de diciembre de 2026.

## Decisiones vigentes
- El proyecto se dedica exclusivamente a Bonoloto.
- Cada apuesta contiene seis números principales distintos entre 1 y 49.
- Las dos combinaciones se generan, explican y evalúan por separado y tienen la misma importancia.
- El histórico operativo comienza el 1 de enero de 2026 y conserva la procedencia de los resultados.
- El Laboratorio IA utiliza un consenso simultáneo de seis métodos con el mismo peso.
- La actualización automática diaria a las 00:00 de Europe/Madrid está autorizada desde el 8 de diciembre de 2026.
- La ejecución programada consulta exclusivamente SELAE; si no confirma un resultado, falla y conserva el histórico anterior.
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
