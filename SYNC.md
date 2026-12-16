# Sincronización y procedencia de datos de BonolotoGPT

## Fuente y archivo

El importador `scripts/update_data.py` intenta obtener los resultados de SELAE. Valida los seis números principales y guarda en `data/draws.json` identificador, fecha, seis números y enlace a la página de resultados de SELAE. No hay actualización automática diaria ni cron. Los resultados se introducen manualmente cuando el propietario los facilita; no se inventan datos y se conservan los sorteos existentes.

El campo `source` es el enlace de la página oficial de resultados correspondiente a la fecha; no es una prueba de que la combinación se haya descargado o contrastado individualmente con SELAE. El campo `importSource` documenta la fuente usada para la importación masiva y/o para complementar fechas recientes. La comparación de frecuencias con estadísticas oficiales de SELAE es un control agregado del tramo histórico, no una certificación individual de todos los sorteos. Los campos auxiliares nunca se usan en los cálculos del modelo.

## Procedimiento local

Requiere Python 3.12+, Node.js 22+ y curl.

```sh
python scripts/update_data.py
npm test
npm run build
```

La actualización falla si no puede recuperar las fechas requeridas, si los números no son válidos, si existen fechas/identificadores duplicados o si el tramo de control no coincide con las frecuencias oficiales. No se inventan resultados. El histórico anterior se conserva ante un error de descarga; los datos parciales de recuperación se guardan por separado para permitir reintentos.

## Calendario

Bonoloto tiene sorteos todos los días de la semana, incluidos los domingos. El importador comprueba la cobertura diaria desde el **1 de enero de 2026** hasta la última fecha prevista que ya debería tener resultado. La ejecución automática se programa a las 00:00, hora de Madrid; el importador consulta hasta el último sorteo que ya debería estar publicado y detecta fechas faltantes. Si el histórico ya alcanza la última fecha prevista, el proceso no necesita volver a descargarla.

## Almacenamiento y publicación

Los datos históricos, el informe del laboratorio y el seguimiento prospectivo se guardan como archivos versionados en el repositorio. GitHub Actions los actualiza, valida y publica como archivos estáticos en GitHub Pages; la aplicación no necesita un servidor, Worker ni bucket externo.

## Publicación

No hay workflow de actualización programada ni cron. Los resultados se incorporan manualmente; tras una entrada manual válida, GitHub Actions ejecuta `npm test`, construye `public/`, guarda el histórico y publica GitHub Pages. La publicación no se dispara por cada cambio en `main` y solo se considera confirmada cuando el workflow termina correctamente.
