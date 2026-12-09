# Investigación estadística — BonolotoGPT
Revisión: 24 de noviembre de 2026. Modelo del laboratorio: seis métodos seleccionables.

## Objetivo
Evaluar dos combinaciones de seis números distintos del 1 al 49, utilizando exclusivamente los seis números principales de cada sorteo.

## Consenso de métodos

Los seis métodos participan simultáneamente con el mismo peso: frecuencia acumulada en 30 sorteos, frecuencia reciente en siete, recencia ponderada, parejas y estructura, Bayes regularizado y Markov regularizado. Cada método aporta dos propuestas; sus votos se agregan en una puntuación común por número.

El motor toma los 24 números con mayor consenso y optimiza dos combinaciones con señales complementarias de parejas, paridad y distancias. Las dos apuestas comparten como máximo dos números. El informe conserva las predicciones individuales para poder auditar qué aporta cada método, pero la interfaz muestra únicamente la selección conjunta.

## Evaluación
El backtest es cronológico: para cada sorteo evaluado, las parejas se calculan solo con sorteos anteriores. Se registran por separado los aciertos de las dos combinaciones. Las métricas retrospectivas describen el comportamiento histórico y no garantizan resultados futuros.

## Límites
Las frecuencias históricas describen coapariciones observadas. No demuestran que una pareja o combinación tenga mayor probabilidad en un sorteo futuro. No se promete capacidad predictiva ni premios.
