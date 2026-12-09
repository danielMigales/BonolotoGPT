# Historial de trabajo — BonolotoGPT

Última revisión: 8 de diciembre de 2026.

## Decisiones vigentes

- El proyecto se dedica exclusivamente a Bonoloto.
- La combinación analizada contiene seis números principales distintos entre 1 y 49.
- El único objetivo es evaluar aciertos sobre los seis números principales.
- El histórico normalizado conserva los resultados y su procedencia.
- La ventana pública del Laboratorio IA es fija en siete sorteos.
- La aplicación requiere ocho sorteos para evaluar la primera predicción.
- No se declara completada una tarea hasta ejecutar pruebas y revisar la publicación.

## Limpieza aplicada

Motor, interfaz, datos generados, pruebas y workflows comparten ahora un único flujo de propuesta y evaluación. Los módulos heredados sin uso se han retirado.

## 24 de noviembre de 2026 — Cambio autorizado de método

- Se sustituye la recencia ponderada por parejas habituales.
- El cálculo utiliza todos los sorteos desde el 1 de enero de 2026, sin ponderar antigüedad.
- La primera combinación maximiza la suma de las frecuencias de sus 15 parejas.
- La segunda aplica el mismo criterio y comparte como máximo tres números con la primera.
- Se actualizan motor, pruebas, interfaz, construcción y documentación. No se modifican workflows ni el histórico.


## 29 de noviembre de 2026 — Selector de siete métodos

- Se recuperan los siete métodos históricos como alternativas independientes del Laboratorio IA.
- Cada método debe generar dos combinaciones de seis números y exponer explicaciones propias para ambas.
- El contraste de aciertos debe comparar las dos combinaciones de los siete métodos sobre las mismas fechas.
- El selector no debe mezclar métodos ni modificar los datos de sorteos.


## 8 de diciembre de 2026 — Actualización diaria autorizada

- Se programa el workflow de actualización a las 00:00 hora peninsular, con doble cron UTC y comprobación de `Europe/Madrid` para el cambio de hora.
- El proceso automático busca huecos desde el 1 de enero de 2026 y consulta SELAE en modo estricto, sin fuentes auxiliares.
- Los sorteos manuales se conservan; los resultados nuevos se validan, se incorporan sin duplicados y, si cambian los datos, se ejecutan pruebas, construcción y publicación.
- Los cambios de código y documentación no activan por sí mismos la actualización ni la publicación automática: los eventos `push` y `pull_request` solo validan.


## 8 de diciembre de 2026 — Revisión del laboratorio

- Se retira «Azar uniforme» de los métodos disponibles.
- «Frecuencia acumulada» pasa a calcularse sobre los últimos 30 sorteos, no sobre todo el histórico.
- «Parejas y estructura» genera dos combinaciones con máximo dos números compartidos y diversidad explícita de estructura.


## 9 de diciembre de 2026 — Consenso conjunto de seis métodos

- Se elimina el selector de métodos de la interfaz.
- Los seis métodos contribuyen con el mismo peso a una puntuación de consenso por número.
- El motor optimiza dos combinaciones usando consenso, parejas y estructura par/impar y distancias.
- Las dos combinaciones comparten como máximo dos números.
- El backtest cronológico evalúa las dos combinaciones finales del consenso; las predicciones individuales se conservan para auditoría interna.
- No se garantiza un mínimo de aciertos ni premios.


## 9 de diciembre de 2026 — Consenso conjunto de seis métodos

- Se elimina el selector de métodos de la interfaz.
- Los seis métodos contribuyen con el mismo peso a una puntuación de consenso por número.
- El motor optimiza dos combinaciones usando consenso, parejas y estructura par/impar y distancias.
- Las dos combinaciones comparten como máximo dos números.
- El backtest cronológico evalúa las dos combinaciones finales del consenso; las predicciones individuales se conservan para auditoría interna.
- No se garantiza un mínimo de aciertos ni premios.
