# Investigación estadística — BonolotoGPT
Revisión: 24 de noviembre de 2026. Modelo del laboratorio: siete métodos seleccionables.

## Objetivo
Evaluar dos combinaciones de seis números distintos del 1 al 49, utilizando exclusivamente los seis números principales de cada sorteo.

## Métodos disponibles
- **Azar uniforme:** dos combinaciones aleatorias sin reemplazo.
- **Frecuencia acumulada:** recuento por número en el histórico desde el 1 de enero de 2026; dos grupos consecutivos del ranking.
- **Frecuencia reciente:** recuento en los últimos siete sorteos; dos grupos consecutivos del ranking.
- **Recencia ponderada:** suma exponencial de apariciones con semivida de 12 sorteos.
- **Parejas y estructura:** coapariciones de parejas en los últimos siete sorteos, distribución par/impar y distancias entre números; genera dos propuestas independientes con la misma función estructural.
- **Bayes regularizado:** recuento con prior uniforme de 20 observaciones por número; su orden puede coincidir con el recuento acumulado por la naturaleza del suavizado.
- **Markov regularizado:** tasa de transición condicionada a la presencia o ausencia en el sorteo anterior, con prior de fuerza 12.

Cada método produce dos combinaciones y una explicación independiente. El selector solo cambia el método mostrado; no mezcla los siete métodos en una combinación conjunta.

## Evaluación
El backtest es cronológico: para cada sorteo evaluado, las parejas se calculan solo con sorteos anteriores. Se registran por separado los aciertos de las dos combinaciones. Las métricas retrospectivas describen el comportamiento histórico y no garantizan resultados futuros.

## Límites
Las frecuencias históricas describen coapariciones observadas. No demuestran que una pareja o combinación tenga mayor probabilidad en un sorteo futuro. No se promete capacidad predictiva ni premios.
