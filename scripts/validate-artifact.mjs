import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const staticHtml = await readFile(resolve(projectRoot, "public/index.html"), "utf8");
const publicIcon = await readFile(resolve(projectRoot, "public/icon.svg"), "utf8");
const publicArchive = JSON.parse(await readFile(resolve(projectRoot, "public/data/draws.json"), "utf8"));
const sourceArchive = JSON.parse(await readFile(resolve(projectRoot, "data/draws.json"), "utf8"));

assert.ok(staticHtml.includes('<link rel="icon" type="image/svg+xml" href="./icon.svg">'), "La web debe declarar el icono SVG de Bonoloto");
assert.ok(!staticHtml.includes("ai-method-select"), "El laboratorio no debe mostrar un selector de métodos");
assert.ok(publicIcon.includes('<title>Bonoloto</title>'), "El icono publicado debe identificar Bonoloto");
assert.ok(publicIcon.includes('<svg'), "El icono publicado debe ser un SVG válido");

assert.ok(staticHtml.includes("Histórico de resultados"));
assert.ok(staticHtml.includes("Últimos 10"), "La portada debe mostrar diez sorteos recientes");
assert.ok(staticHtml.includes("const pageSize=mode==='recent'?10:5"), "El histórico debe conservar cinco sorteos por página");
assert.ok(staticHtml.includes("en esta ventana de 10"));
assert.ok(staticHtml.includes("dos de los diez sorteos visibles"));
assert.ok(staticHtml.includes("id=\"view-ai\""), "Debe existir la pestaña del Laboratorio IA");
assert.ok(staticHtml.includes("id=\"ai-view\""), "Debe existir el panel del Laboratorio IA");
assert.ok(staticHtml.includes("fetch('./data/ai-analysis-'+window+'.json'"), "El laboratorio debe cargar el informe generado");
assert.ok(staticHtml.includes("function renderAi(report)"), "El laboratorio debe representar el informe");
assert.ok(staticHtml.includes('id="recent-repetitions-card"'), "El laboratorio debe mostrar las repeticiones de la última semana");
assert.ok(staticHtml.includes('id="ai-sync-status" class="ai-sync-status" role="status" hidden'), "El estado técnico debe conservar su anclaje sin mostrarse");
assert.ok(staticHtml.includes("Análisis completado"), "El laboratorio debe mostrar un estado breve");
assert.ok(!staticHtml.includes("Los patrones históricos no garantizan resultados futuros"), "No debe mostrarse el aviso redundante");
assert.ok(staticHtml.includes("fetch('./data/draws.json'"), "La web debe cargar el histórico oficial");
assert.ok(publicArchive.draws.length >= sourceArchive.draws.length, "El archivo público no puede perder sorteos históricos");
const publicByDate = new Map(publicArchive.draws.map(draw => [draw.date, draw]));
for (const draw of sourceArchive.draws) {
  const published = publicByDate.get(draw.date);
  assert.ok(published, "Falta un sorteo operativo en el archivo público: " + draw.date);
  for (const [key, value] of Object.entries(draw)) {
    assert.deepEqual(published[key], value, "El histórico público debe conservar el campo " + key + " del sorteo " + draw.date);
  }
}
assert.equal(publicArchive.latestDate, sourceArchive.latestDate, "El archivo público debe reflejar la última fecha operativa");
assert.ok(publicArchive.draws.length > 0, "El histórico oficial debe conservarse");

if (sourceArchive.draws.length > 15) {
  const fixedReport = JSON.parse(await readFile(resolve(projectRoot, "public/data/ai-analysis-15.json"), "utf8"));
  assert.equal(fixedReport.version, "8.3.0");
  assert.equal(fixedReport.window, 15);
  assert.equal(fixedReport.status, "ready");
  assert.equal(fixedReport.drawCount, sourceArchive.draws.filter(draw => draw.date >= "2026-01-01").length);
  assert.equal(fixedReport.sourceLastDate, sourceArchive.latestDate);
  assert.equal(fixedReport.audit.simulations, fixedReport.metrics.simulations);
  assert.ok(fixedReport.audit.bootstrapReplicates >= 1000);
  assert.equal(fixedReport.audit.ci95MeanHits.length, 2);
  assert.ok(Number.isFinite(fixedReport.audit.meanHits));
  assert.ok(Number.isFinite(fixedReport.audit.randomBaseline.meanHits));
  assert.ok(Number.isFinite(fixedReport.audit.deltaVsRandom));
  assert.ok(Number.isFinite(fixedReport.metrics.recent100.threePlusRate));
  assert.ok(Array.isArray(fixedReport.forecast.recentSignals));
  assert.deepEqual(fixedReport.methods, ["Frecuencia acumulada", "Frecuencia reciente", "Recencia ponderada", "Parejas y estructura", "Bayes regularizado", "Markov regularizado"]);
  assert.equal(fixedReport.forecast.methodPredictions.length, 6);
  assert.equal(fixedReport.methodMetrics.length, 6);
  assert.ok(fixedReport.forecast.methodPredictions.every(method => method.combination1.length === 6 && method.combination2.length === 6));
  assert.equal(fixedReport.objective.pairHistoryStart, "2026-01-01");
  assert.equal(fixedReport.forecast.sharedNumbers <= 2, true);
  assert.equal(fixedReport.forecast.pairHistoryStart, "2026-01-01");
  assert.equal(fixedReport.objective.predictionStrategy, "walk-forward-borda-six-method-consensus-two-tickets");
  assert.equal(fixedReport.forecast.numbers.length, 6);
  assert.equal(fixedReport.forecast.alternatives.length, 6);
  assert.ok(fixedReport.forecast.numbers.filter(n => fixedReport.forecast.alternatives.includes(n)).length <= 2);
  assert.equal(fixedReport.forecast.ensembleDetails.methodCount, 6);
  assert.ok(fixedReport.forecast.ensembleDetails.methodWeights.every(method => Number.isFinite(method.weight) && method.weight >= 0.75 && method.weight <= 1.25));
  assert.ok(fixedReport.rows.every(row => row.weightsBefore.length === 6));
  assert.ok(fixedReport.rows.slice(10).some(row => row.weightsBefore.some(weight => Math.abs(weight - 1) > 0.000001)), "El backtest debe activar pesos adaptativos tras 10 evaluaciones previas");
  assert.match(fixedReport.forecast.ensembleDetails.weights, /adaptativos/);
  assert.ok(fixedReport.forecast.numberScores.every(item => Math.abs(item.score - (0.8 * item.rankScore + 0.2 * item.proposalVote)) < 0.00015));
  assert.equal(fixedReport.forecast.numberScores.length, 49);
  assert.equal(fixedReport.forecast.alternativeSelectionReasons.length, 6);
  assert.ok(Number.isFinite(fixedReport.metrics.alternative.meanHits));
  assert.ok(Number.isFinite(fixedReport.audit.alternative.meanHits));
  assert.equal(fixedReport.audit.alternative.ci95MeanHits.length, 2);
  assert.ok(staticHtml.includes("Combinación principal") && staticHtml.includes("Segunda combinación · alternativa diversificada"));
  assert.ok(!("randomMeanHits" in fixedReport.metrics));
  assert.ok(!("deltaVsRandom" in fixedReport.experts[0]));
  assert.ok("randomBaseline" in fixedReport.audit);
  assert.ok(!("windowStudy" in fixedReport));
  assert.ok(fixedReport.forecast.numbers.length === 6 && fixedReport.forecast.alternatives.length === 6);
  assert.ok(!staticHtml.includes("repeatTrials"));
  assert.ok(!staticHtml.includes("repeatRates"));
} else {
  await assert.rejects(readFile(resolve(projectRoot, "public/data/ai-analysis-15.json"), "utf8"));
}
console.log("Artefacto estático válido: histórico oficial y Laboratorio IA disponibles.");
