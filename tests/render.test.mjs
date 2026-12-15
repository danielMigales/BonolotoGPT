import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('El Laboratorio IA presenta dos combinaciones generadas por seis métodos',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.match(html,/id="view-ai"[^>]*>Laboratorio IA/);
 assert.match(html,/id="ai-view"/);
 assert.ok(html.includes('first.map(aiBall)'));assert.ok(html.includes('second.map(aiBall)'));assert.ok(html.includes('Combinación principal'));assert.ok(html.includes('Segunda combinación · alternativa diversificada'));
 assert.ok(html.includes('function renderAi(report)'));
 assert.match(html,/Se necesitan al menos 8 sorteos oficiales/);
 assert.match(html,/id="ai-sync-status" class="ai-sync-status" role="status" hidden/);
 assert.match(html,/<div class="ai-window-fixed"><span>Ventana de análisis<\/span><strong>7 sorteos<\/strong><\/div>/);
 assert.match(html,/\$\('ai-state'\)\.textContent='Análisis completado';/);
 assert.doesNotMatch(html,/Los patrones históricos no garantizan resultados futuros/);
});
test('La propuesta explica la selección y contrasta el sorteo anterior',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.match(html,/Combinación principal/);assert.match(html,/Segunda combinación · alternativa diversificada/);assert.match(html,/Contraste de las dos apuestas/);
 assert.match(html,/Justificación de la combinación/);
 assert.match(html,/top 24 en/);
 assert.match(html,/ai-forecast-result/);
});
test('La interfaz muestra los resultados sin etiquetas de procedencia',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.match(html,/Histórico de resultados/);
 assert.doesNotMatch(html,/no una prueba de la fuente de importación individual|MANUAL · NO VERIFICADO|href="\\$\\{d\\.source\\}"/);
});
test('La interfaz permite introducir resultados manualmente',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.match(html,/Introducir resultado/);
 assert.match(html,/id="manual-draw-form"/);
 assert.match(html,/manual-complementario/);
 assert.match(html,/manual-reintegro/);
});
test('La interfaz no muestra controles de recarga manual',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/Recargar|force-update|id="refresh"|forceRefresh/);
 assert.match(html,/La actualización automática volverá a intentarlo/);
});
test('El listado reciente muestra diez sorteos y el histórico mantiene cinco por página',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.match(html,/Últimos 10/);
 assert.ok(html.includes("const pageSize=mode==='recent'?10:5"));
 assert.match(html,/en esta ventana de 10/);
 assert.match(html,/dos de los diez sorteos visibles/);
});
test('La portada no muestra el bote estimado ni el resumen de métricas',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/next-jackpot|jackpot-amount|loadJackpot|Bote siguiente/);
 assert.match(html,/<section class="stats" aria-label="Resumen del archivo" hidden>/);
});

test('El laboratorio presenta un consenso conjunto y elimina el selector de métodos',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/ai-method-select|option value="(cumulative|recent|recency|pairs|bayes|markov)"/);
 assert.match(html,/renderEnsemble\(report\)/);
 assert.match(html,/Dos apuestas · consenso Borda/);
 assert.match(html,/methodCount/);
 assert.match(html,/id="recent-repetitions-card"/);
});

test('El seguimiento muestra el historial de las dos combinaciones y sus aciertos reales',async()=>{
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 assert.match(html,/Historial de combinaciones y aciertos/);
 assert.match(html,/id="hit-audit-history"/);
 assert.match(html,/row\.predictedAlternatives/);
 assert.match(html,/row\.actual/);
 assert.match(html,/rows\.slice\(\)\.reverse\(\)/);
 assert.match(html,/Historial retrospectivo/);
});
