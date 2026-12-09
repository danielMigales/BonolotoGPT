# BonolotoGPT · Archivo de sorteos

Aplicación web en español para consultar los últimos sorteos de Bonoloto y el histórico normalizado desde el 1 de enero de 2026.

## Funciones

- Consulta de los últimos resultados y del histórico por fechas.
- Complementario y reintegro cuando constan en el resultado.
- Laboratorio experimental con un consenso único que combina seis métodos y genera dos combinaciones diferenciadas de seis números.
- Backtesting cronológico descriptivo y auditoría frente a una referencia aleatoria teórica.
- Actualización y validación del histórico con fuentes de SELAE.

## Consenso del laboratorio

El Laboratorio IA ya no requiere elegir un método. Los seis métodos trabajan simultáneamente: Frecuencia acumulada (últimos 30 sorteos), Frecuencia reciente (últimos siete), Recencia ponderada, Parejas y estructura, Bayes regularizado y Markov regularizado.

Cada método aporta el mismo peso al consenso. El motor agrega sus votos, evalúa los 24 números con mayor respaldo y combina la señal de consenso con coapariciones de parejas, distribución par/impar y distancias entre números. Presenta dos combinaciones de seis números que comparten como máximo dos números, junto con la explicación del respaldo de cada selección.

El backtest es cronológico: cada predicción usa únicamente sorteos anteriores al que evalúa. Sus resultados son descriptivos y no garantizan premios ni demuestran capacidad predictiva.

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
