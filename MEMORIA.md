# Memoria técnica — BonolotoGPT

Última revisión: 10 de diciembre de 2026.

## Propósito y alcance
BonolotoGPT es una aplicación web estática para consultar y analizar los sorteos de Bonoloto. El histórico operativo del proyecto comienza el 1 de enero de 2026. Los resultados se almacenan con su fecha, identificador, seis números principales y procedencia. No se inventan resultados ni se garantiza capacidad predictiva.

## Decisiones vigentes del propietario
- El modelo de laboratorio es un consenso simultáneo de seis métodos analíticos, todos con el mismo peso: frecuencia acumulada (ventana de 30 sorteos), frecuencia reciente (siete sorteos), recencia ponderada, parejas y estructura, Bayes regularizado y Markov regularizado.
- La interfaz presenta dos combinaciones de seis números, con la misma importancia y un máximo de dos números compartidos. Se explican las señales que respaldan cada selección.
- El backtest es cronológico y no utiliza información futura.
- No modificar el algoritmo, sus parámetros ni el periodo de datos sin autorización expresa.
- Los resultados introducidos manualmente por el propietario son válidos y deben conservarse. Nunca deben sobrescribirse al importar resultados.
- La actualización automática diaria desde SELAE está expresamente autorizada desde el 8 de diciembre de 2026.
- La actualización programada debe ejecutarse a las 00:00 de Europe/Madrid, detectar fechas faltantes desde el 1 de enero de 2026, usar exclusivamente SELAE y fallar sin fuentes auxiliares si SELAE no confirma un resultado.
- Cuando hay resultados nuevos y válidos, el proceso debe ejecutar pruebas, construir la web, guardar los datos y publicar GitHub Pages. Si no hay cambios, no debe crear un commit ni republicar.
- Se conserva el mecanismo de actualización manual/local, que puede utilizar los mecanismos auxiliares existentes.
- La web debe poder cargar aunque haya errores en el histórico o en artefactos de análisis.
- La prueba de APK Android está descartada como línea activa.

## Archivos principales
- `data/draws.json`: histórico normalizado desde el 1 de enero de 2026.
- `engine/model.js`: motor de análisis, consenso y propuestas.
- `web/index.html` y `web/logic.js`: interfaz fuente.
- `scripts/update_data.py`: importación, validación y actualización de resultados.
- `scripts/build.mjs`: construcción del sitio estático y del informe.
- `public/`: artefactos publicados en GitHub Pages.
- `.github/workflows/update.yml`: actualización diaria y ejecución manual.
- `.github/workflows/deploy-pages.yml`: publicación manual de la web con los datos existentes.

## Calendario y publicación automática
El workflow `Actualizar y validar BonolotoGPT` tiene dos disparos cron UTC para cubrir el cambio CET/CEST: 23:00 UTC en invierno y 22:00 UTC en verano. Un control de `Europe/Madrid` deja pasar únicamente el disparo que corresponde a la medianoche peninsular.

La ejecución programada activa `BONOLOTO_SELAE_ONLY=1`. No recurre a fuentes alternativas. Si falta un resultado y SELAE no devuelve una combinación reconocible, el proceso falla y no ejecuta pruebas, build, commit ni publicación. Este comportamiento conserva el histórico anterior y evita publicar datos no verificados.

## Incidencia comprobada — 10 de diciembre de 2026
El workflow programado se ejecutó correctamente en el horario de invierno, pero falló al consultar el sorteo del 9 de diciembre de 2026. El registro de GitHub Actions indica que SELAE no devolvió una combinación reconocible para esa fecha. Por esa razón se omitieron las pruebas, la construcción y la publicación.

En el momento de la revisión, `data/draws.json` contiene 342 sorteos y su último resultado es el 8 de diciembre de 2026. El problema observado no es la ausencia del cron: el disparador funcionó. La incidencia está en la obtención o interpretación de la respuesta de SELAE para el sorteo pendiente.

## Verificaciones antes de cerrar cualquier tarea
1. Leer `AGENTS.md`, `CONTEXTO_PROYECTO.md` y `README.md`.
2. Revisar los workflows y las ejecuciones recientes de GitHub Actions.
3. Ejecutar `npm test` y `npm run build` cuando se modifique código o el proceso de datos.
4. Confirmar que el histórico, los artefactos generados y la documentación están sincronizados.
5. No declarar una actualización o publicación como completada hasta comprobar la ejecución correspondiente.
