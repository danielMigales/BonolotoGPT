# CONTEXTO DEL PROYECTO — BonolotoGPT

**Última actualización:** 01-01-2027  
**Repositorio:** https://github.com/danielMigales/BonolotoGPT  
**Web:** https://danielmigales.github.io/BonolotoGPT/

## Estado vigente

- El histórico operativo contiene **365 sorteos**, desde 2026-01-01 hasta 2026-12-31.
- El último resultado oficial incorporado es el del 31-12-2026: **02, 05, 08, 16, 24, 33**; complementario **17**; reintegro **4**.
- El archivo público conserva el histórico completo; el laboratorio opera únicamente con sorteos desde 2026-01-01.
- El motor activo es **8.3.0**, consenso adaptativo walk-forward de seis métodos. Todas las señales predictivas (frecuencias, recencia, Bayes, Markov y parejas/estructura) usan exclusivamente los últimos 15 sorteos. Las predicciones históricas se entrenan con los 15 sorteos anteriores. Los pesos adaptativos usan hasta 15 evaluaciones previas, exigen 10, se suavizan con un prior de 15 y se limitan entre 0,75 y 1,25. El agregador combina Borda (80 %) y votos de propuestas (20 %).
- Se generan dos combinaciones de seis números con la misma importancia y un máximo de dos números compartidos. El backtest es cronológico y no usa información futura.
- No se garantiza capacidad predictiva ni premios.

## Reglas de trabajo

1. Leer este archivo, `AGENTS.md` y `README.md` antes de intervenir.
2. No modificar el algoritmo, sus parámetros ni el periodo de datos sin autorización expresa. La autorización del 01-01-2027 permite desarrollar la versión 8.3.0 centrada en los últimos 15 sorteos.
3. No inventar resultados ni sobrescribir sorteos existentes/manuales.
4. Mantener sincronizados datos, motor, interfaz, artefactos generados y documentación.
5. Antes de declarar una tarea terminada, ejecutar `npm test`, `npm run build` y revisar GitHub Actions.
6. Comunicar con precisión qué se ha cambiado y qué se ha verificado.

## Rendimiento del motor 8.3.0

El backtest publicado evalúa 60 predicciones walk-forward: media de **0,8333** aciertos para la primera combinación y **0,8833** para la segunda, frente a **0,7347** de referencia aleatoria. Los intervalos bootstrap del 95 % incluyen la referencia aleatoria; por tanto, estos datos **no demuestran una ventaja predictiva**.

## Actualización y publicación: decisión vigente

- Desde el **16-12-2026** el propietario canceló las actualizaciones programadas. **No crear ni reactivar cron, descargas programadas ni publicación automática por push a `main`.**
- Los resultados se incorporan manualmente cuando el propietario los facilita o autoriza.
- El workflow `.github/workflows/manual-draw.yml` procesa una entrada manual, conserva el histórico, ejecuta `npm test` y `npm run build`, y publica GitHub Pages.
- `.github/workflows/deploy-pages.yml` permite una publicación manual de los datos existentes.
- La rama `main` no debe desplegarse automáticamente por cada commit.

## Verificación más reciente

La mejora 8.3.0 se integró mediante el PR **#88** el 01-01-2027. GitHub Actions **53169067367** completó correctamente `npm run build` y `npm test`. La publicación de GitHub Pages sigue siendo manual y no se ha disparado automáticamente. Después, se publicó manualmente mediante el issue **#89**; la ejecución **53169275195** terminó correctamente con build, pruebas y despliegue.

El 01-01-2027 se incorporó el resultado oficial del 31-12-2026. La ejecución manual de GitHub Actions **53167206426** terminó correctamente: importación, pruebas, build y despliegue de GitHub Pages. El issue de entrada quedó cerrado con confirmación de publicación.

## Decisiones históricas

Las entradas antiguas de este documento sobre el modelo de parejas, pesos fijos y actualización diaria quedaron sustituidas por las decisiones posteriores: consenso adaptativo 8.2.0 (27-12-2026), sustituido en la rama experimental por 8.3.0 (01-01-2027) y actualización exclusivamente manual (16-12-2026). No deben tratarse como instrucciones vigentes.

La prueba de APK Android está descartada como línea activa de desarrollo.
