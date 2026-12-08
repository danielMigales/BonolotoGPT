# BonolotoGPT · Archivo de sorteos

Aplicación web en español para consultar los últimos sorteos de Bonoloto y el histórico normalizado desde el 1 de enero de 2026.

## Funciones

- Consulta de los últimos resultados y del histórico por fechas.
- Complementario y reintegro cuando constan en el resultado.
- Laboratorio experimental con dos combinaciones de seis números: los seis primeros del ranking y los seis siguientes.
- Backtesting cronológico descriptivo y auditoría frente a una referencia aleatoria teórica.
- Actualización y validación del histórico con fuentes de SELAE.

## Métodos del laboratorio

El Laboratorio IA permite seleccionar entre siete métodos independientes. Cada método genera dos combinaciones de seis números y muestra una explicación específica de los criterios aplicados a cada una:

1. **Azar uniforme:** dos selecciones aleatorias sin reemplazo, con la misma probabilidad inicial para los 49 números.
2. **Frecuencia acumulada:** orden por apariciones en el histórico disponible desde el 1 de enero del año en curso; la segunda combinación usa los seis siguientes del ranking.
3. **Frecuencia reciente:** orden por apariciones en los últimos siete sorteos; la segunda combinación usa los seis siguientes.
4. **Recencia ponderada:** suma exponencial de apariciones con semivida de 12 sorteos.
5. **Parejas y estructura:** combina las coapariciones de parejas de los últimos siete sorteos con la distribución par/impar y las distancias entre números; genera dos propuestas independientes con la misma función estructural.
6. **Bayes regularizado:** suaviza los recuentos con un prior uniforme de 20 observaciones por número. Al ordenar por la media posterior, puede coincidir en ranking con la frecuencia acumulada.
7. **Markov regularizado:** estima la transición de cada número condicionada a su presencia o ausencia en el sorteo anterior, con prior de fuerza 12.

El selector cambia las combinaciones, las explicaciones y el contraste de aciertos. La evaluación retrospectiva compara ambos boletos de los siete métodos sobre las mismas cinco predicciones cronológicas más recientes disponibles.

El backtest es cronológico: cada predicción usa únicamente los 7 sorteos anteriores más recientes al que evalúa. Por el coste de la búsqueda exhaustiva, el informe público evalúa las cinco predicciones cronológicas más recientes disponibles. Sus resultados son descriptivos y no garantizan premios ni demuestran capacidad predictiva.

## Archivos principales

- `data/draws.json`: histórico normalizado de sorteos.
- `web/index.html`: interfaz fuente.
- `web/logic.js`: lógica de consulta y presentación del histórico.
- `engine/model.js`: motor de parejas habituales.
- `scripts/update_data.py`: descarga y validación del histórico.
- `scripts/build.mjs`: generación del sitio estático y del informe del laboratorio.
- `public/`: sitio estático publicado.

## Ejecución local

Requiere Node.js 22+ y Python 3.12+. Ejecuta `python scripts/update_data.py`, `npm test`, `npm run build` y `python -m http.server 8000 --directory public`. Abre http://localhost:8000.

## Publicación

Repositorio: https://github.com/danielMigales/BonolotoGPT

GitHub Actions comprueba cada día a las 00:00 (hora peninsular) los sorteos faltantes en SELAE. Si hay resultados oficiales nuevos, los valida, ejecuta las pruebas, construye `public/` y publica GitHub Pages. Si SELAE no confirma un resultado, conserva el histórico y marca la ejecución como fallida. También se mantiene la actualización manual.

Nunca se inventan resultados ni se rellenan datos ausentes con ejemplos.
