# Investigación estadística — BonolotoGPT

Revisión: 1 de enero de 2027.

## Objetivo
Evaluar dos combinaciones de seis números principales distintos, del 1 al 49, usando únicamente la información disponible antes de cada sorteo evaluado.

## Consenso vigente
El Laboratorio IA combina simultáneamente seis métodos analíticos. Sus pesos se adaptan a los aciertos walk-forward de las hasta 30 evaluaciones anteriores; hacen falta al menos 20 evaluaciones, se aplica un prior de 30 observaciones equivalentes y cada peso relativo queda limitado entre 0,5 y 1,5. Para puntuar cada método se combinan sus dos propuestas (70 % primera y 30 % segunda). En las primeras 20 evaluaciones se usan pesos iguales:
1. Frecuencia acumulada, limitada a los últimos 30 sorteos.
2. Frecuencia reciente, limitada a los últimos siete sorteos.
3. Recencia ponderada.
4. Parejas y estructura.
5. Bayes regularizado.
6. Markov regularizado.

Los votos de los métodos se agregan en una puntuación común por número: 80 % del ranking Borda completo y 20 % de los votos de sus dos propuestas. El motor considera los números con mayor respaldo y combina el consenso con señales de coaparición de parejas, paridad y distancias para seleccionar dos combinaciones finales. Ambas tienen la misma importancia y comparten como máximo dos números. La interfaz no ofrece un selector de métodos: el consenso es el resultado presentado.

## Evaluación
El backtest es cronológico. Para cada fecha, la predicción y sus pesos se calculan únicamente con sorteos y aciertos de evaluaciones anteriores; nunca se utiliza el resultado que se está evaluando ni información futura. Los aciertos de las dos combinaciones se registran y muestran por separado. Las métricas son descriptivas y no garantizan resultados futuros.

## Datos y actualización
El archivo público conserva el histórico completo desde 1988; el modelo y el laboratorio trabajan con el tramo operativo desde el 1 de enero de 2026. No hay actualización programada ni cron. Los resultados se incorporan manualmente cuando el propietario los facilita y se conservan sin sobrescribirlos. El 1 de enero de 2027, el histórico operativo contiene 365 sorteos hasta el 31 de diciembre de 2026.

## Incidencia histórica de actualización — 10 de diciembre de 2026
La ejecución programada de GitHub Actions sí se disparó en el horario esperado, pero la importación falló para el sorteo del 9 de diciembre: la respuesta recibida de SELAE no contenía una combinación reconocible para el parser actual. En consecuencia, no se ejecutaron pruebas, build ni publicación y el histórico publicado permaneció con fecha máxima 8 de diciembre de 2026. La incidencia afectó entonces a la adquisición/interpretación del resultado. La decisión posterior del propietario, de 16 de diciembre de 2026, canceló las actualizaciones programadas; el procedimiento vigente es manual.

## Límites
Las frecuencias y coapariciones describen resultados observados. No demuestran que una combinación tenga mayor probabilidad en un sorteo futuro. No se promete capacidad predictiva ni premios.
