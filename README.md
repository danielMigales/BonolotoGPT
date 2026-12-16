# BonolotoGPT · Archivo de sorteos

Aplicación web en español para consultar los últimos sorteos de Bonoloto y el archivo histórico completo. El laboratorio opera con los sorteos desde el 1 de enero de 2026.

## Funciones

- Consulta de los últimos resultados y del histórico por fechas.
- Complementario y reintegro cuando constan en el resultado.
- Laboratorio experimental con un consenso único que combina seis métodos y genera dos combinaciones diferenciadas de seis números.
- Backtesting cronológico descriptivo y auditoría frente a una referencia aleatoria teórica.
- Actualización y validación del histórico con fuentes de SELAE.

## Consenso del laboratorio

El Laboratorio IA genera **dos combinaciones**: una principal y una segunda alternativa diversificada mediante un motor que integra seis señales: Frecuencia acumulada (últimos 30 sorteos), Frecuencia reciente (últimos siete), Recencia ponderada, Parejas y estructura, Bayes regularizado y Markov regularizado.

Los seis métodos producen rankings y propuestas independientes. El motor agrega los rankings completos de los 49 números mediante una puntuación Borda normalizada, en vez de limitarse a contar votos de los doce primeros de cada método. Los seis métodos tienen el mismo peso. El consenso combina el ranking completo de los 49 números (80 %) con los votos de las dos propuestas de cada método (20 %), sin calibrar pesos a partir de los resultados futuros. Después evalúa combinaciones de seis números dentro del grupo de 24 con mayor consenso e incorpora señales moderadas de parejas, paridad y distancias. La primera maximiza la puntuación conjunta; la segunda se selecciona entre las propuestas restantes para diversificar, compartiendo como máximo dos números con la principal. El backtesting mide ambas por separado.

El backtesting evalúa las últimas 60 predicciones disponibles; cada una se calcula exclusivamente con sorteos anteriores. El agregador Borda conserva la posición de cada número en los seis rankings, por lo que aprovecha la información completa de cada método y no solo su corte entre los seis primeros y los seis siguientes. El histórico de evaluación se amplía respecto a la versión anterior para que la calibración no dependa de solo cinco fechas. Los resultados son descriptivos: ningún algoritmo puede garantizar tres aciertos ni predecir un sorteo aleatorio.

## Archivos principales

- `data/draws.json`: histórico normalizado de sorteos.
- `web/index.html`: interfaz fuente.
- `web/logic.js`: lógica de consulta y presentación del histórico.
- `engine/model.js`: motor de consenso de seis métodos.
- `scripts/update_data.py`: descarga y validación del histórico.
- `scripts/build.mjs`: generación del sitio estático y del informe del laboratorio.
- `public/`: sitio estático publicado.

## Ejecución local

Requiere Node.js 22+ y Python 3.12+. Ejecuta `python scripts/update_data.py`, `npm test`, `npm run build` y `python -m http.server 8000 --directory public`. Abre http://localhost:8000.

## Publicación

Repositorio: https://github.com/danielMigales/BonolotoGPT

Los resultados se actualizan manualmente: el propietario puede introducir el sorteo y el proceso lo valida, lo guarda, ejecuta las pruebas, construye la web y publica GitHub Pages. No hay programación diaria ni cron de descarga. La publicación no se dispara por cada cambio en `main`; se realiza mediante una acción manual o al guardar expresamente un resultado. El archivo público conserva el histórico completo y el laboratorio usa el tramo operativo desde el 1 de enero de 2026.

Nunca se inventan resultados ni se rellenan datos ausentes con ejemplos.
