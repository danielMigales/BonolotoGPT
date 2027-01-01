# Memoria técnica — BonolotoGPT

Última revisión: 1 de enero de 2027.

## Propósito y estado
BonolotoGPT es una aplicación web estática para consultar los resultados de Bonoloto y analizar el histórico. El archivo operativo comienza el 1 de enero de 2026; el archivo público conserva el histórico completo.

A 01-01-2027, el histórico operativo contiene 365 sorteos y llega hasta el 31-12-2026. El último resultado incorporado es 02, 05, 08, 16, 24, 33; complementario 17; reintegro 4.

## Modelo activo
Motor 8.2.0: consenso adaptativo de seis métodos (frecuencia acumulada, frecuencia reciente, recencia ponderada, parejas y estructura, Bayes regularizado y Markov regularizado). La adaptación usa exclusivamente evaluaciones walk-forward anteriores: hasta 30, mínimo 20, rendimiento de las dos apuestas ponderado 70/30, prior de 30 y pesos relativos limitados a 0,5–1,5. El consenso combina ranking Borda (80 %) y votos de propuestas (20 %). Presenta dos combinaciones con igual importancia y máximo dos números compartidos. No modificar sin autorización expresa.

## Actualización y publicación
- No hay cron ni actualización programada desde la cancelación del propietario el 16-12-2026.
- No hay publicación automática por push a `main`.
- `.github/workflows/manual-draw.yml`: entrada manual por issue con título `[RESULTADO BONOLOTO]` o por ejecución manual del workflow; valida, guarda, ejecuta pruebas, construye y publica.
- `.github/workflows/deploy-pages.yml`: publicación manual de la web con los datos existentes.
- Conservar siempre los sorteos manuales y no sobrescribir un resultado existente con datos distintos.
- La APK Android no es una línea activa.

## Archivos principales
- `data/draws.json`: histórico operativo desde 2026-01-01.
- `public/data/draws.json`: archivo público completo combinado durante la construcción.
- `engine/model.js`: motor de análisis y consenso.
- `engine/evaluation.js`: auditoría walk-forward.
- `web/index.html` y `web/logic.js`: interfaz fuente.
- `scripts/import_manual_draw.py`: validación e importación manual.
- `scripts/build.mjs`: construcción del sitio y del informe.
- `scripts/validate-artifact.mjs`: validación de artefactos.
- `tests/`: pruebas Node y Python.

## Verificación más reciente
La ejecución manual 53167206426, iniciada el 01-01-2027 para incorporar el sorteo del 31-12-2026, completó con éxito la importación, `npm test`, `npm run build` y el despliegue de GitHub Pages.
