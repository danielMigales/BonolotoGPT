import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze,patterns,MODEL_VERSION,nextDrawDate,pairFrequencies,scoreCombination,PAIR_HISTORY_START,FREQUENCY_WINDOW,adaptiveMethodWeights,ADAPTIVE_MIN_HISTORY,ADAPTIVE_WINDOW,ADAPTIVE_PRIOR_STRENGTH} from '../engine/model.js';
import {auditBacktest} from '../engine/evaluation.js';
function draws(count=8){const out=[];let date=new Date('2026-09-01T12:00:00Z');for(let i=0;i<count;i++){const numbers=Array.from({length:49},(_,j)=>((j*17+i*11)%49)+1).slice(0,6).sort((a,b)=>a-b);out.push({date:date.toISOString().slice(0,10),numbers});date.setUTCDate(date.getUTCDate()+1);}return out;}
const recentDraws=draws();
test('Los pesos adaptativos usan solo evaluaciones previas, con suavizado y límites',()=>{
 const empty=adaptiveMethodWeights([]);
 assert.ok(empty.every(weight=>weight===1));
 const history=Array.from({length:ADAPTIVE_MIN_HISTORY},()=>({expertHits:[2,0,0,0,0,0],expertSecondHits:[2,0,0,0,0,0]}));
 const weights=adaptiveMethodWeights(history);
 assert.equal(weights.length,6);
 assert.ok(weights[0]>1);
 assert.ok(weights.slice(1).every(weight=>weight<1));
 assert.ok(weights.every(weight=>weight>=.5&&weight<=1.5));
 assert.equal(ADAPTIVE_WINDOW,30);
 assert.equal(ADAPTIVE_PRIOR_STRENGTH,30);
 assert.ok(adaptiveMethodWeights(history.slice(0,ADAPTIVE_MIN_HISTORY-1)).every(weight=>weight===1));
 assert.throws(()=>adaptiveMethodWeights([...history.slice(0,19),{}]));
});
const report=analyze([{date:'2025-12-31',numbers:[40,41,42,43,44,45]},...recentDraws]);
test('El laboratorio ofrece seis métodos y dos combinaciones por método',()=>{
 assert.deepEqual(report.methods,['Frecuencia acumulada','Frecuencia reciente','Recencia ponderada','Parejas y estructura','Bayes regularizado','Markov regularizado']);assert.equal(report.version,'8.2.0');assert.equal(report.forecast.methodPredictions.length,6);assert.ok(report.forecast.methodPredictions.every(method=>method.rankedNumbers.length===49&&method.rankedNumbers[0].rank===1&&method.rankedNumbers[48].rank===49));assert.equal(report.methodMetrics.length,6);assert.ok(report.forecast.methodPredictions.every(method=>method.combination1.length===6&&method.combination2.length===6&&new Set(method.combination1).size===6&&new Set(method.combination2).size===6));assert.ok(report.rows.every(row=>row.expertHits.length===6&&row.expertSecondHits.length===6));
 assert.equal(report.objective.predictionStrategy,'walk-forward-borda-six-method-consensus-two-tickets');
 assert.equal(report.forecast.numbers.length,6);assert.equal(report.forecast.alternatives.length,6);
 assert.equal(report.forecast.selectionReasons.length,6);assert.equal(report.forecast.alternativeSelectionReasons.length,6);
 assert.ok(report.forecast.sharedNumbers<=2);assert.equal(report.forecast.pairHistoryStart,PAIR_HISTORY_START);
 assert.ok(report.forecast.score>0&&report.forecast.score<=1);assert.equal(report.forecast.ensembleDetails.methodCount,6);assert.equal(report.forecast.numberScores.length,49);assert.ok(report.forecast.numberScores.every(item=>Number.isFinite(item.rankPoints)&&item.rankPoints>=0));
 assert.equal(report.forecast.pairDrawCount,7);
 assert.equal(report.forecast.pairWindowStartDate,recentDraws[1].date);
 assert.equal(report.forecast.pairWindowEndDate,recentDraws[7].date);
 assert.equal(report.rows.length,1);
});
test('Las parejas cuentan una vez por sorteo y la puntuación suma las 15 parejas',()=>{
 const d=[{numbers:[1,2,3,4,5,6]},{numbers:[1,2,7,8,9,10]}],pairs=pairFrequencies(d);
 assert.equal(pairs.get('1-2'),2);assert.equal(pairs.get('1-3'),1);
 assert.equal(scoreCombination([1,2,3,4,5,6],pairs),16);
});
test('El análisis excluye sorteos anteriores al 1 de enero de 2026',()=>{
 assert.equal(report.drawCount,8);assert.equal(report.sourceStartDate,PAIR_HISTORY_START);
});
test('La señal de parejas usa solo los siete sorteos más recientes',()=>{
 const older={date:'2026-08-31',numbers:[1,2,3,4,5,6]};
 const baseline=analyze([...recentDraws]);
 const withOlder=analyze([older,...recentDraws]);
 assert.equal(withOlder.forecast.pairDrawCount,7);
 assert.equal(withOlder.forecast.pairWindowStartDate,baseline.forecast.pairWindowStartDate);
 assert.equal(withOlder.forecast.pairWindowEndDate,baseline.forecast.pairWindowEndDate);
});
test('El backtest entrena solo con los siete sorteos anteriores más recientes',()=>{
 assert.equal(report.rows[0].trainingCount,7);assert.equal(report.rows[0].trainingEnd,recentDraws[6].date);
 assert.equal(report.rows[0].date,recentDraws[7].date);
});
test('Ventana mínima, fechas y estadísticas descriptivas',()=>{
 assert.equal(analyze(recentDraws.slice(0,7)).status,'insufficient');
 assert.throws(()=>analyze(recentDraws,{window:18}));
 assert.equal(nextDrawDate('2026-10-19'),'2026-10-20');assert.equal(MODEL_VERSION,'8.2.0');
 const p=patterns([{numbers:[1,2,3,4,5,6]},{numbers:[1,2,10,20,30,40]}]);
 assert.equal(p.frequency[0].count,2);assert.equal(p.pairs.find(x=>x.numbers.join('-')==='1-2').count,2);
});
test('La auditoría mantiene la evaluación de las dos combinaciones',()=>{
 const a=auditBacktest(report.rows);assert.equal(a.simulations,report.metrics.simulations);
 assert.ok(Number.isFinite(a.randomBaseline.meanHits));assert.ok(Number.isFinite(a.deltaVsRandom));
});

test('Frecuencia acumulada usa solo los últimos 30 sorteos, no todo el histórico',()=>{
 const longDraws=draws(40),longReport=analyze(longDraws),shortReport=analyze(longDraws.slice(-30)),method=longReport.forecast.methodPredictions.find(x=>x.id==='cumulative'),shortMethod=shortReport.forecast.methodPredictions.find(x=>x.id==='cumulative');
 assert.equal(FREQUENCY_WINDOW,30);
 assert.ok(method.firstReasons.every(x=>x.detail.includes('últimos 30 sorteos')));
 assert.deepEqual(method.combination1,shortMethod.combination1);
 assert.deepEqual(method.combination2,shortMethod.combination2);
});
test('Parejas y estructura genera dos propuestas realmente distintas',()=>{
 const method=report.forecast.methodPredictions.find(x=>x.id==='pairs');
 assert.ok(method);
 assert.ok(method.sharedNumbers<=2);
 assert.notEqual(method.combination1.filter(n=>n%2===0).length,method.combination2.filter(n=>n%2===0).length);
 assert.notDeepEqual(method.combination1,method.combination2);
 assert.equal(new Set(method.combination1).size,6);
 assert.equal(new Set(method.combination2).size,6);
});

test('El consenso combina los seis métodos y produce dos apuestas distintas',()=>{
 assert.equal(report.forecast.ensembleDetails.methodCount,6);
 assert.match(report.forecast.ensembleDetails.weights,/80 %.*20 %/);assert.equal(report.forecast.ensembleDetails.methodWeights.length,6);assert.ok(report.forecast.ensembleDetails.methodWeights.every(item=>item.weight===1));
 assert.equal(report.forecast.sharedNumbers<=2,true);
 for(const n of [...report.forecast.numbers,...report.forecast.alternatives]){
  const item=report.forecast.numberScores.find(x=>x.number===n);
  assert.ok(item&&Number.isFinite(item.rankPoints)&&item.rankPoints>0);
 }
 assert.ok(report.rows.every(row=>row.predicted.length===6&&row.predictedAlternatives.length===6));
});

test('El consenso mantiene seis pesos iguales y dos apuestas sin mirar el futuro',()=>{assert.equal(report.forecast.numbers.length,6);assert.equal(report.forecast.ensembleDetails.methodCount,6);assert.equal(report.forecast.methodWeights.length,6);assert.ok(report.rows.every(row=>row.weightsBefore.length===6&&row.predictedAlternatives.length===6&&Number.isInteger(row.alternativeHits)));assert.equal(report.lastEvaluation.alternatives.length,6);assert.ok(report.forecast.sharedNumbers<=2);assert.ok(report.forecast.numbers.every(n=>report.forecast.numberScores.some(x=>x.number===n&&x.methodNames.length>0)));});

test('La puntuación de consenso incorpora rankings Borda y votos de propuestas',()=>{
 for(const item of report.forecast.numberScores){
  assert.ok(Math.abs(item.score-(.8*item.rankScore+.2*item.proposalVote))<0.00015);
  assert.ok(item.votes>=0&&item.votes<=6);
 }
 assert.ok(report.forecast.ensembleDetails.methodWeights.every(item=>item.weight===1));
});

test('El backtest calienta los pesos adaptativos con evaluaciones anteriores al tramo mostrado',()=>{
 const longReport=analyze(draws(100));
 assert.equal(longReport.rows.length,60);
 assert.ok(longReport.rows[0].weightsBefore.some(weight=>Math.abs(weight-1)>1e-6));
 assert.equal(longReport.forecast.methodWeights.length,6);
});
