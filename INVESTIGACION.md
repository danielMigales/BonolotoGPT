# Investigación estadística — BonolotoGPT

Revisión: 10 de diciembre de 2026.

## Objetivo
Evaluar dos combinaciones de seis números principales distintos, del 1 al 49, usando únicamente la información disponible antes de cada sorteo evaluado.

## Consenso vigente
El Laboratorio IA combina simultáneamente seis métodos analíticos con el mismo peso:
1. Frecuencia acumulada, limitada a los últimos 30 sorteos.
2. Frecuencia reciente, limitada a los últimos siete sorteos.
3. Recencia ponderada.
4. Parejas y estructura.
5. Bayes regularizado.
6. Markov regularizado.

Los votos de los métodos se agregan en una puntuación común por número. El motor considera los números con mayor respaldo y combina el consenso con señales de coaparición de parejas, paridad y distancias para seleccionar dos combinaciones finales. Ambas tienen la misma importancia y comparten como máximo dos números. La interfaz no ofrece un selector de métodos: el consenso es el resultado presentado.

## Evaluación
El backtest es cronológico. Para cada fecha, la predicción se calcula únicamente con sorteos anteriores; nunca se utiliza el resultado que se está evaluando ni información futura. Los aciertos de las dos combinaciones se registran y muestran por separado. Las métricas son descriptivas y no garantizan resultados futuros.

## Datos y actualización
El periodo operativo del histórico comienza el 1 de enero de 2026. Los resultados oficiales se obtienen de SELAE. La actualización automática diaria está autorizada y programada a las 00:00 de Europe/Madrid. El modo programado es estricto: no utiliza fuentes auxiliares, no inventa resultados y conserva el histórico anterior si SELAE no confirma un sorteo pendiente. Los resultados introducidos manualmente por el propietario deben conservarse y respetarse.

## Incidencia de actualización — 10 de diciembre de 2026
La ejecución programada de GitHub Actions sí se disparó en el horario esperado, pero la importación falló para el sorteo del 9 de diciembre: la respuesta recibida de SELAE no contenía una combinación reconocible para el parser actual. En consecuencia, no se ejecutaron pruebas, build ni publicación y el histórico publicado permaneció con fecha máxima 8 de diciembre de 2026. La incidencia afecta a la adquisición/interpretación del resultado, no a la programación del cron.

## Límites
Las frecuencias y coapariciones describen resultados observados. No demuestran que una combinación tenga mayor probabilidad en un sorteo futuro. No se promete capacidad predictiva ni premios.
