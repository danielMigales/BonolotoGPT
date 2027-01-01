# BonolotoGPT · Archivo de sorteos

Aplicación web en español para consultar los últimos sorteos de Bonoloto y el archivo histórico completo. El laboratorio opera con los sorteos desde el 1 de enero de 2026.

## Funciones

- Consulta de los últimos resultados y del histórico por fechas.
- Complementario y reintegro cuando constan en el resultado.
- Laboratorio experimental con un consenso único que combina seis métodos y genera dos combinaciones diferenciadas de seis números.
- Backtesting cronológico descriptivo y auditoría frente a una referencia aleatoria teórica.
- Actualización y validación del histórico con fuentes de SELAE.

## Consenso del laboratorio

El Laboratorio IA genera **dos combinaciones**: una principal y una segunda alternativa diversificada mediante un motor que integra seis señales: Frecuencia acumulada, Frecuencia reciente, Recencia ponderada, Parejas y estructura, Bayes regularizado y Markov regularizado, todas calculadas exclusivamente con los últimos 15 sorteos.

Los seis métodos producen rankings y propuestas independientes. El motor agrega los rankings completos de los 49 números mediante una puntuación Borda normalizada, en vez de limitarse a contar votos de los doce primeros de cada método. Los pesos de los seis métodos se recalibran con sus aciertos en un máximo de las 15 evaluaciones cronológicas anteriores: se exige un mínimo de 10, se suaviza con un prior equivalente a 15 evaluaciones y se limita cada peso relativo al intervalo 0,75–1,25 para reducir cambios bruscos con muestras pequeñas. La puntuación combina el ranking completo de los 49 números (80 %) con los votos de las dos propuestas de cada método (20 %). Para medir el rendimiento de cada método se ponderan sus dos apuestas (70 % la primera y 30 % la segunda); los resultados del sorteo que se está prediciendo nunca intervienen en sus pesos. Después evalúa combinaciones de seis números dentro del grupo de 24 con mayor consenso e incorpora señales moderadas de parejas, paridad y distancias. La primera maximiza la puntuación conjunta; la segunda se selecciona entre las propuestas restantes para diversificar, compartiendo como máximo dos números con la principal. El backtesting mide ambas por separado.

El backtesting evalúa las últimas 60 predicciones disponibles; cada una se calcula exclusivamente con sorteos y aciertos de evaluaciones anteriores. Durante las primeras 10 evaluaciones se mantienen pesos iguales; después se actualizan usando como máximo las 15 evaluaciones previas más recientes. Cada predicción walk-forward se entrena exclusivamente con los 15 sorteos inmediatamente anteriores. El agregador Borda conserva la posición de cada número en los seis rankings, y las señales de parejas y estructura completan la selección. Los resultados son descriptivos: ningún algoritmo puede garantizar tres aciertos ni predecir un sorteo aleatorio.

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
