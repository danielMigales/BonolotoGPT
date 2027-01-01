# Sincronización y procedencia de datos de BonolotoGPT

## Estado vigente — 1 de enero de 2027

No hay actualización automática diaria ni cron. El propietario canceló las programaciones el 16-12-2026. Tampoco se publica automáticamente por cada cambio en `main`.

El histórico operativo contiene 365 sorteos desde 2026-01-01 hasta 2026-12-31. El archivo público conserva el histórico completo y se combina con el tramo operativo durante la construcción.

## Fuente y archivo

Los resultados oficiales se contrastan con SELAE. El 31-12-2026 se incorporó el resultado oficial 02, 05, 08, 16, 24, 33; complementario 17; reintegro 4.

El campo `source` de los registros existentes puede enlazar a la página oficial de resultados de su fecha. La presencia de un enlace no implica por sí sola que cada registro se haya descargado o contrastado individualmente. Los resultados introducidos manualmente se conservan; no se inventan datos ni se sobrescriben resultados existentes con datos diferentes.

## Procedimiento manual

El workflow `.github/workflows/manual-draw.yml` acepta una entrada manual por issue titulada `[RESULTADO BONOLOTO] AAAA-MM-DD` (con los cuatro campos Fecha, Números, Complementario y Reintegro) o mediante `workflow_dispatch`.

Tras validar la entrada, el workflow guarda el histórico, ejecuta `npm test`, ejecuta `npm run build` y publica GitHub Pages. Si el resultado ya existe idéntico, no lo duplica y continúa con la construcción/publicación; si hay conflicto, no lo sobrescribe.

Para publicar los datos existentes sin incorporar un sorteo, se utiliza la ejecución manual de `.github/workflows/deploy-pages.yml`.

## Construcción y verificación

Requiere Node.js 22+ y Python 3.12+.

```sh
npm ci
npm test
npm run build
python -m http.server 8000 --directory public
```

El proceso de construcción combina el archivo público completo con el histórico operativo, sin truncar el archivo histórico. El laboratorio usa únicamente el tramo operativo desde 2026-01-01.

La publicación solo se considera confirmada cuando la ejecución correspondiente de GitHub Actions termina correctamente. No activar cron ni publicación por push.
