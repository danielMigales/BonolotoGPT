# CONTEXTO DEL PROYECTO — BonolotoGPT

**Última actualización:** 08-12-2026  
**Repositorio:** https://github.com/danielMigales/BonolotoGPT  
**Web:** https://danielmigales.github.io/BonolotoGPT/

## Objetivo vigente

BonolotoGPT consulta el histórico de Bonoloto, analiza frecuencias, repeticiones, intervalos, parejas y patrones, y presenta dos combinaciones de seis números con igual importancia, explicadas y evaluadas por separado.

La Bonoloto es aleatoria. No se promete capacidad predictiva ni se presenta el análisis histórico como una ventaja garantizada.

## Reglas de trabajo

1. No modificar el algoritmo ni añadir criterios sin autorización expresa.
2. Antes de declarar una tarea terminada, ejecutar `npm test` y `npm run build` y revisar GitHub Actions.
3. No inventar resultados ni sobrescribir sorteos manuales.
4. Mantener sincronizados motor, interfaz, datos generados y documentación.
5. Comunicar con precisión qué se ha cambiado y qué se ha verificado.

## Estado

El motor activo es el consenso 8.1.0 de seis métodos simultáneos con el mismo peso. Combina el ranking Borda completo de los 49 números (80 %) con los votos de las dos propuestas de cada método (20 %), y añade señales moderadas de parejas, paridad y distancias. Genera dos combinaciones de seis números y limita a dos los números compartidos. El backtesting es cronológico y evalúa ambas por separado; no promete un mínimo de aciertos.


## DECISIONES VIGENTES CONFIRMADAS POR EL PROPIETARIO — 24-11-2026
> Esta sección prevalece sobre cualquier texto anterior de este documento que la contradiga. No reabrir estas decisiones ni presentar como novedades tareas ya realizadas.

- **Carga de resultados recientes:** la descarga automática desde SELAE falla repetidamente. Cuando SELAE no está disponible, el propietario facilita los resultados y se introducen manualmente. Esos resultados se consideran válidos y fiables; no se deben etiquetar como falsos ni cuestionar por el mero hecho de ser una entrada manual.
- **Actualización de resultados (decisión vigente del propietario, 16-12-2026):** no se usan programaciones diarias ni cron porque han fallado repetidamente. Los sorteos se consultan e incorporan manualmente cuando el propietario facilita el resultado. No activar ni reintroducir tareas programadas.
- **Modelo activo (actualizado el 24-11-2026):** parejas habituales. Se cuentan las frecuencias de las 15 parejas de cada combinación usando todos los sorteos desde el 1 de enero de 2026, sin ponderar antigüedad. La primera maximiza la suma; la segunda maximiza la misma suma con un máximo de tres números compartidos. Esta decisión sustituye la recencia ponderada y su semivida 8.
- **Periodo de datos relevante:** desde el **1 de enero del año en curso**. El histórico desde 1988 no es un objetivo del proyecto y no debe imponerse ni presentarse como requisito.
- **Tolerancia a errores del histórico:** un fallo o discrepancia del histórico no debe bloquear la carga de la página web. La web debe poder cargar aunque el histórico o un artefacto de análisis tenga errores.
- **APK Android:** prueba descartada; no se actualiza correctamente. No es una línea activa de desarrollo ni debe proponerse como entregable vigente.
- **Comunicación sobre resultados:** no repetir como argumento de trabajo que «el azar es mejor que el algoritmo». El propietario no quiere que esa afirmación se use para desviar o descalificar el trabajo realizado.
- **Respeto al alcance:** no modificar algoritmo, parámetros, periodo de datos ni plataforma por iniciativa propia. La decisión más reciente del propietario (16-12-2026) deja sin efecto la programación diaria: no crear cron ni publicar automáticamente por cada cambio en `main`.
- **Registro de continuidad:** estas decisiones son la referencia para futuras sesiones y prevalecen frente a notas antiguas o contradictorias del repositorio.



## DECISIÓN DEL PROPIETARIO — 29-11-2026: LABORATORIO DE SIETE MÉTODOS

- El Laboratorio IA debe ofrecer un selector para alternar entre siete métodos independientes: Azar uniforme, Frecuencia acumulada, Frecuencia reciente, Recencia ponderada, Parejas y estructura, Bayes regularizado y Markov regularizado.
- Cada método genera dos combinaciones de seis números.
- Al cambiar de método deben cambiar también las dos combinaciones, sus explicaciones y el contraste de aciertos.
- La evaluación debe presentar ambas combinaciones con la misma importancia y comparar los siete métodos sobre las mismas fechas.
- Esta decisión amplía expresamente el alcance del laboratorio y sustituye para su interfaz la limitación anterior a un único método. Las decisiones posteriores del propietario, en particular la del 08-12-2026, prevalecen para la actualización diaria y su publicación asociada.


## DECISIÓN DEL PROPIETARIO — 08-12-2026: ACTUALIZACIÓN DIARIA

- Ejecutar la comprobación todos los días a las 00:00, hora peninsular (`Europe/Madrid`), contemplando horario de verano e invierno.
- Consultar SELAE como fuente oficial. El modo programado no acepta resultados de fuentes auxiliares: si SELAE no devuelve un resultado verificable, la ejecución debe fallar y conservar el histórico anterior.
- Detectar todas las fechas de sorteo que falten, incorporarlas sin duplicados y conservar los sorteos introducidos manualmente.
- Tras una actualización con cambios, ejecutar pruebas, reconstruir la web, guardar los datos y publicar GitHub Pages. Si no hay novedades, no crear un commit ni republicar.
- La actualización manual existente se conserva.


## DECISIÓN DEL PROPIETARIO — 08-12-2026: REVISIÓN DEL LABORATORIO

- Retirar el método «Azar uniforme» del selector y del cálculo de métodos.
- «Frecuencia acumulada» deja de usar todo el histórico: se limita a una ventana móvil de los últimos 30 sorteos.
- «Parejas y estructura» debe generar dos combinaciones claramente diferenciadas; la segunda compartirá como máximo dos números con la primera y favorecerá una estructura par/impar y unas distancias distintas.


## DECISIÓN DEL PROPIETARIO — 09-12-2026: CONSENSO DEL LABORATORIO

- Retirar el selector de métodos: el usuario no quiere alternar entre métodos que parecen producir resultados similares.
- Los seis métodos vigentes trabajan simultáneamente y con el mismo peso para producir una puntuación conjunta.
- El laboratorio presenta dos combinaciones finales de seis números; ambas tienen la misma importancia y comparten como máximo dos números.
- La selección combina votos de los seis métodos con señales de parejas y estructura; se explica el respaldo de cada número.
- No prometer cuatro aciertos ni una combinación ganadora garantizada. Mantener el backtest cronológico y no usar información futura.


## INCIDENCIA VERIFICADA — 10-12-2026

- El workflow diario está configurado con cron a las 22:00 UTC en verano y 23:00 UTC en invierno, y un control de `Europe/Madrid`. La ejecución #753 del 10-12-2026 confirmó que el disparador correcto de invierno se ejecutó.
- La ejecución falló en `scripts/update_data.py` al consultar el sorteo del 09-12-2026: SELAE no devolvió una combinación reconocible para el parser actual.
- Por ese fallo no se ejecutaron pruebas, build, commit ni publicación. El archivo `data/draws.json` conserva 342 sorteos y su último resultado es del 08-12-2026.
- La causa inmediata comprobada es la adquisición/interpretación de la respuesta SELAE, no la ausencia de programación diaria.
- Próxima intervención: inspeccionar la respuesta real de SELAE y corregir `normalize_widget()` con pruebas de regresión. Mantener el modo programado SELAE-only, conservar los resultados manuales y no usar fuentes auxiliares para sortear el fallo.


## DECISIÓN DEL PROPIETARIO — 27-12-2026: CONSENSO ADAPTATIVO 8.2.0

- Sustituir los seis pesos fijos del consenso por pesos adaptativos calculados exclusivamente con evaluaciones walk-forward anteriores.
- Usar las hasta 30 evaluaciones anteriores; no adaptar hasta disponer de 20.
- Estimar el rendimiento de cada método combinando sus aciertos de primera y segunda apuesta (70 % / 30 %), con suavizado equivalente a 30 observaciones del baseline teórico de 6/49.
- Limitar los pesos relativos de cada método entre 0,5 y 1,5 para reducir sobreajuste. El agregador conserva 80 % de ranking Borda y 20 % de votos de propuestas.
- Mantener las dos apuestas, el máximo de dos números compartidos, el histórico operativo desde el 1 de enero de 2026 y el backtest cronológico sin fuga de información futura.
- No se garantiza mejora predictiva; comparar siempre el resultado con la referencia aleatoria y no ajustar parámetros mirando los sorteos que se evalúan.
- Verificación final del 27-12-2026: versión 8.2.0 integrada y publicada; `npm run build`, `npm test` (27 pruebas Node y 32 Python) y GitHub Actions completados correctamente. Backtest de 60 fechas: medias 0,8667 / 0,85 frente a 0,7347 aleatorios; los intervalos bootstrap aún incluyen el baseline.

## RECTIFICACIÓN DE CONTINUIDAD — 01-01-2027

- El estado vigente del motor es **8.2.0**, con seis métodos y pesos adaptativos calculados exclusivamente con evaluaciones walk-forward anteriores (hasta 30; mínimo 20; suavizado de 30; límites relativos 0,5–1,5). La descripción inicial que indica 8.1.0 y pesos iguales queda obsoleta; también queda obsoleta la decisión del 09-12-2026 sobre pesos fijos, por la decisión posterior del 27-12-2026.
- La sección del 08-12-2026 que propone actualización diaria queda expresamente **anulada** por la decisión posterior del propietario del 16-12-2026: no cron, no programación diaria y no publicación automática por cada cambio en `main`. Los resultados se incorporan manualmente y la publicación se hace mediante el flujo manual existente.
- La interfaz del laboratorio debe describir los pesos adaptativos 8.2.0 y no afirmar que los seis métodos tienen el mismo peso ni que el consenso carece de adaptación.
- El resultado SELAE del 31-12-2026 se incorpora manualmente: 02, 05, 08, 16, 24, 33; complementario 17; reintegro 4.
