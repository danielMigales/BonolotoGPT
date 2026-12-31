// BonolotoGPT: consenso adaptativo walk-forward de seis métodos para dos combinaciones.
export const MODEL_VERSION='8.2.0';
export const PAIR_HISTORY_START='2026-01-01';
export const FREQUENCY_WINDOW=30;
const VALID_WINDOWS=[5,7,10,15,20,30,50],BACKTEST_LIMIT=60;
const round=v=>Math.round(v*10000)/10000,hits=(a,b)=>a.filter(x=>b.includes(x)).length;
const range=n=>Array.from({length:n},(_,i)=>i);
export function pairFrequencies(draws){const counts=new Map();for(const draw of draws){const ns=[...new Set(draw.numbers)].sort((a,b)=>a-b);for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){const key=ns[i]+'-'+ns[j];counts.set(key,(counts.get(key)||0)+1);}}return counts;}
export function scoreCombination(numbers,pairs){let score=0;for(let i=0;i<numbers.length;i++)for(let j=i+1;j<numbers.length;j++){const a=Math.min(numbers[i],numbers[j]),b=Math.max(numbers[i],numbers[j]);score+=pairs.get(a+'-'+b)||0;}return score;}
function bestCombination(pairs,{avoid=[],maxOverlap=6}={}){let best=null,bestScore=-1;const chosen=[];function visit(start,score,overlap){const need=6-chosen.length;if(!need){if(overlap<=maxOverlap&&score>bestScore){best=chosen.slice();bestScore=score;}return;}if(49-start+1<need||overlap>maxOverlap)return;for(let n=start;n<=49-need+1;n++){const nextOverlap=overlap+(avoid.includes(n)?1:0);if(nextOverlap>maxOverlap)continue;let addition=0;for(const previous of chosen){const a=Math.min(n,previous),b=Math.max(n,previous);addition+=pairs.get(a+'-'+b)||0;}chosen.push(n);visit(n+1,score+addition,nextOverlap);chosen.pop();}}visit(1,0,0);if(!best)throw Error('No se encontró una combinación válida con el límite de solapamiento.');return {numbers:best,score:bestScore};}
function explainSelection(history,pairs,selected){const last=new Set(history.at(-1)?.numbers||[]);return selected.map(number=>{const selectedPairs=selected.filter(other=>other!==number).map(other=>{const numbers=[Math.min(number,other),Math.max(number,other)];return {numbers,count:pairs.get(numbers.join('-'))||0};}).sort((a,b)=>b.count-a.count||a.numbers[0]-b.numbers[0]||a.numbers[1]-b.numbers[1]);return {number,score:selectedPairs.reduce((sum,p)=>sum+p.count,0),selectedPairs,lastDraw:last.has(number)};});}
function numberScores(selected,pairs){return range(49).map(i=>{const number=i+1,score=selected.filter(other=>other!==number).reduce((sum,other)=>sum+(pairs.get([number,other].sort((a,b)=>a-b).join('-'))||0),0);return {number,score,selectionScore:score};}).sort((a,b)=>b.score-a.score||a.number-b.number).map((x,i)=>({...x,rank:i+1}));}
function predict(recentDraws){const pairs=pairFrequencies(recentDraws),first=bestCombination(pairs),second=bestCombination(pairs,{avoid:first.numbers,maxOverlap:3});return {numbers:first.numbers,score:first.score,alternatives:second.numbers,alternativeScore:second.score,pairs};}
export function patterns(draws){const frequency=Array(49).fill(0),parity=Array(7).fill(0),pairs=new Map(),gaps=Array(48).fill(0);let gapSum=0,gapCount=0,sum=0;for(const d of draws){const ns=d.numbers.slice().sort((a,b)=>a-b);parity[ns.filter(x=>x%2===0).length]++;for(const n of ns){frequency[n-1]++;sum+=n;}for(let i=1;i<6;i++){const g=ns[i]-ns[i-1];gaps[g-1]++;gapSum+=g;gapCount++;}for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const key=ns[i]+'-'+ns[j];pairs.set(key,(pairs.get(key)||0)+1);}}return {drawCount:draws.length,frequency:frequency.map((count,i)=>({number:i+1,count})),parity:parity.map((count,even)=>({even,odd:6-even,count})),pairs:[...pairs].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,12).map(([key,count])=>({numbers:key.split('-').map(Number),count})),gaps:gaps.map((count,i)=>({gap:i+1,count})),meanGap:round(gapCount?gapSum/gapCount:0),meanSum:round(draws.length?sum/draws.length:0)};}
export function nextDrawDate(afterDate){const day=new Date(afterDate+'T12:00:00Z');if(!Number.isFinite(day.getTime()))throw Error('Fecha inválida');day.setUTCDate(day.getUTCDate()+1);return day.toISOString().slice(0,10);}

// Seis métodos analíticos independientes; se elimina el método de azar uniforme.
export const METHOD_DEFINITIONS = [
 {id:'cumulative',name:'Frecuencia acumulada',description:'Ordena por apariciones en una ventana móvil de los últimos 30 sorteos. La primera combinación toma los seis primeros y la segunda los seis siguientes.'},
 {id:'recent',name:'Frecuencia reciente',description:'Ordena los números por sus apariciones en los últimos siete sorteos. La primera combinación toma los seis primeros y la segunda los seis siguientes.'},
 {id:'recency',name:'Recencia ponderada',description:'Suma las apariciones de todo el histórico aplicando una semivida de 12 sorteos: las apariciones recientes pesan más y el peso se reduce exponencialmente con la antigüedad.'},
 {id:'pairs',name:'Parejas y estructura',description:'Suma señales de coaparición de parejas dentro de los últimos siete sorteos y las combina con la distribución par/impar y las distancias entre números. Genera dos propuestas con un máximo de dos números compartidos, favoreciendo estructuras par/impar y distancias diferentes.'},
 {id:'bayes',name:'Bayes regularizado',description:'Suaviza la frecuencia acumulada con un prior uniforme de 20 observaciones por número para evitar que muestras pequeñas dominen el ranking.'},
 {id:'markov',name:'Markov regularizado',description:'Estima la frecuencia de transición de cada número condicionada a si apareció o no en el sorteo anterior, con un prior uniforme de fuerza 12.'}
];
function seededRandom(seed){let state=seed>>>0;return()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};}
function weightedTicket(scores,random){const remaining=scores.slice(),out=[];while(out.length<6){const total=remaining.reduce((a,b)=>a+b,0);let pick=random()*total,index=remaining.length-1;for(let i=0;i<remaining.length;i++){pick-=remaining[i];if(pick<=0){index=i;break;}}out.push(index+1);remaining[index]=0;}return out.sort((a,b)=>a-b);}
function pairStructure(history,window,seed){
 const recent=history.slice(-window),parity=Array(7).fill(1),gap=Array(48).fill(1),pairs=new Map(),frequency=Array(49).fill(0);
 for(const draw of recent){const ns=draw.numbers.slice().sort((a,b)=>a-b);for(const n of ns)frequency[n-1]++;parity[ns.filter(n=>n%2===0).length]++;for(let i=1;i<6;i++)gap[ns[i]-ns[i-1]-1]++;for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const key=ns[i]+'-'+ns[j];pairs.set(key,(pairs.get(key)||0)+1);}}
 const anchors=frequency.map((score,i)=>({number:i+1,score})).sort((a,b)=>b.score-a.score||a.number-b.number).slice(0,3).map(x=>x.number);
 const weights=Array(49).fill(1);
 for(const draw of recent)for(const number of draw.numbers)weights[number-1]+=1+draw.numbers.filter(x=>x!==number&&anchors.includes(x)).length/3;
 const totalWeight=weights.reduce((a,b)=>a+b,0),probabilities=weights.map(x=>x/totalWeight);
 const parityTotal=parity.reduce((a,b)=>a+b,0),gapTotal=gap.reduce((a,b)=>a+b,0);
 const shape={parity:parity.map(x=>x/parityTotal),gap:gap.map(x=>x/gapTotal),pairs};
 const rank=probabilities.map((score,i)=>({number:i+1,score})).sort((a,b)=>b.score-a.score||a.number-b.number);
 const random=seededRandom(73471+seed*101),samplingWeights=probabilities.map(p=>.82*p+.18/49),pool=new Map();
 for(let i=0;i<1800;i++){const ns=weightedTicket(samplingWeights,random),key=ns.join('-');if(pool.has(key))continue;let value=ns.reduce((sum,n)=>sum+Math.log(Math.max(probabilities[n-1],1e-12)),0)+.18*Math.log(shape.parity[ns.filter(n=>n%2===0).length]);for(let i=1;i<6;i++)value+=.07*Math.log(shape.gap[ns[i]-ns[i-1]-1]);for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)value+=.025*Math.log(1+(pairs.get(ns[i]+'-'+ns[j])||0));pool.set(key,{numbers:ns,score:value});}
 const candidates=[...pool.values()].sort((a,b)=>b.score-a.score||a.numbers.join('-').localeCompare(b.numbers.join('-')));
 if(!candidates.length)throw Error('No se pudieron generar propuestas estructurales.');
 const first=candidates[0],firstEven=first.numbers.filter(n=>n%2===0).length,firstGap=(first.numbers[5]-first.numbers[0])/5;
 const diverse=candidates.filter(candidate=>hits(candidate.numbers,first.numbers)<=2&&candidate.numbers.filter(n=>n%2===0).length!==firstEven);
 const secondPool=diverse.length?diverse:candidates.filter(candidate=>hits(candidate.numbers,first.numbers)<=2);
 if(!secondPool.length)throw Error('No se encontró una segunda combinación suficientemente distinta.');
 const second=secondPool.map(candidate=>({...candidate,diversityScore:candidate.score+.035*Math.abs((candidate.numbers[5]-candidate.numbers[0])/5-firstGap)})).sort((a,b)=>b.diversityScore-a.diversityScore||a.numbers.join('-').localeCompare(b.numbers.join('-')))[0];
 const reasons=numbers=>numbers.map(number=>{const selectedPairs=numbers.filter(other=>other!==number).map(other=>({numbers:[Math.min(number,other),Math.max(number,other)],count:pairs.get([number,other].sort((a,b)=>a-b).join('-'))||0})).filter(x=>x.count>0).sort((a,b)=>b.count-a.count).slice(0,2);return {number,rank:rank.findIndex(x=>x.number===number)+1,score:round(probabilities[number-1]),selectedPairs};});
 return {first:first.numbers,second:second.numbers,firstReasons:reasons(first.numbers),secondReasons:reasons(second.numbers),rankedNumbers:rank.map((item,index)=>({number:item.number,rank:index+1,score:round(item.score)})),score1:round(first.score),score2:round(second.score)};
}
function rankedTickets(scores){const ranked=scores.map((score,i)=>({number:i+1,score})).sort((a,b)=>b.score-a.score||a.number-b.number);return {first:ranked.slice(0,6).map(x=>x.number).sort((a,b)=>a-b),second:ranked.slice(6,12).map(x=>x.number).sort((a,b)=>a-b),ranked};}
function regularizedMarkovScores(history){const baseline=6/49,prior=12,latest=new Set(history.at(-1)?.numbers||[]),presentTrials=Array(49).fill(0),presentSuccess=Array(49).fill(0),absentTrials=Array(49).fill(0),absentSuccess=Array(49).fill(0);for(let i=1;i<history.length;i++){const previous=new Set(history[i-1].numbers),current=new Set(history[i].numbers);for(let n=1;n<=49;n++){const k=n-1;if(previous.has(n)){presentTrials[k]++;if(current.has(n))presentSuccess[k]++;}else{absentTrials[k]++;if(current.has(n))absentSuccess[k]++;}}}return Array.from({length:49},(_,i)=>{const trials=latest.has(i+1)?presentTrials[i]:absentTrials[i],success=latest.has(i+1)?presentSuccess[i]:absentSuccess[i];return (success+prior*baseline)/(trials+prior);});}
function rankingReasons(ranked,numbers,kind){const selected=new Set(numbers);return numbers.map(number=>{const item=ranked.find(x=>x.number===number);return {number,rank:ranked.findIndex(x=>x.number===number)+1,score:round(item?.score||0),detail:kind==='cumulative'?'Apariciones en los últimos '+FREQUENCY_WINDOW+' sorteos: '+Math.round(item?.score||0)+'.':kind==='recent'?'Apariciones en los últimos siete sorteos: '+Math.round(item?.score||0)+'.':kind==='recency'?'Puntuación exponencial acumulada (semivida de 12 sorteos): '+Number(item?.score||0).toFixed(4)+'.':kind==='bayes'?'Frecuencia observada más prior uniforme de 20 observaciones: '+Math.round(item?.score||0)+'.':'Probabilidad de transición regularizada: '+Number(item?.score||0).toFixed(4)+'.'};});}
function buildMethodPredictions(history,window,seed,pairPrediction){
 const recent=history.slice(-window),frequencyHistory=history.slice(-FREQUENCY_WINDOW),counts=Array(49).fill(0),allCounts=Array(49).fill(0);frequencyHistory.forEach(d=>d.numbers.forEach(n=>counts[n-1]++));history.forEach(d=>d.numbers.forEach(n=>allCounts[n-1]++));
 const recentCounts=Array(49).fill(0);recent.forEach(d=>d.numbers.forEach(n=>recentCounts[n-1]++));
 const recency=Array(49).fill(0);history.forEach((d,i)=>d.numbers.forEach(n=>recency[n-1]+=Math.pow(.5,(history.length-1-i)/12)));
 const bayes=allCounts.map(count=>count+20),markov=regularizedMarkovScores(history);
 const scores={cumulative:counts,recent:recentCounts,recency,bayes,markov};
 return METHOD_DEFINITIONS.map((method,index)=>{
  let combination1,combination2,firstReasons,secondReasons,rankedNumbers,score1=null,score2=null;
  if(method.id==='pairs'){
   const pairModel=pairStructure(history,window,seed);combination1=pairModel.first;combination2=pairModel.second;score1=pairModel.score1;score2=pairModel.score2;firstReasons=pairModel.firstReasons;secondReasons=pairModel.secondReasons;rankedNumbers=pairModel.rankedNumbers;
  }else{
   const ranked=rankedTickets(scores[method.id]);combination1=ranked.first;combination2=ranked.second;
   firstReasons=rankingReasons(ranked.ranked,combination1,method.id);secondReasons=rankingReasons(ranked.ranked,combination2,method.id);rankedNumbers=ranked.ranked.map((item,index)=>({number:item.number,rank:index+1,score:round(item.score)}));
   score1=combination1.reduce((sum,n)=>sum+(scores[method.id][n-1]||0),0);score2=combination2.reduce((sum,n)=>sum+(scores[method.id][n-1]||0),0);
  }
  return {id:method.id,name:method.name,description:method.description,combination1,combination2,rankedNumbers,score1,score2,sharedNumbers:hits(combination1,combination2),firstReasons,secondReasons};
 });
}


export const ADAPTIVE_MIN_HISTORY=20;
export const ADAPTIVE_WINDOW=30;
export const ADAPTIVE_PRIOR_STRENGTH=30;
export function adaptiveMethodWeights(previousRows){
 if(!Array.isArray(previousRows))throw Error('El historial de evaluación de métodos no es válido.');
 const recent=previousRows.slice(-ADAPTIVE_WINDOW);
 if(recent.length<ADAPTIVE_MIN_HISTORY)return METHOD_DEFINITIONS.map(()=>1);
 const baseline=6/49;
 const rates=METHOD_DEFINITIONS.map((_,index)=>{
  const observed=recent.reduce((sum,row)=>{
   const first=row.expertHits?.[index],second=row.expertSecondHits?.[index];
   if(!Number.isFinite(first)||!Number.isFinite(second))throw Error('Faltan aciertos históricos para calibrar los pesos del consenso.');
   return sum+.7*first+.3*second;
  },0);
  return (observed+ADAPTIVE_PRIOR_STRENGTH*baseline)/(recent.length+ADAPTIVE_PRIOR_STRENGTH);
 });
 const meanRate=rates.reduce((sum,rate)=>sum+rate,0)/rates.length;
 return rates.map(rate=>Math.min(1.5,Math.max(.5,rate/meanRate)));
}
function ensemblePrediction(methods,history,window,methodWeights=METHOD_DEFINITIONS.map(()=>1)){
 if(!Array.isArray(methods)||methods.length!==METHOD_DEFINITIONS.length)throw Error('El consenso requiere los seis métodos analíticos.');
 const votes=Array(49).fill(0),rankPoints=Array(49).fill(0),supporters=Array.from({length:49},()=>[]),weightTotal=methodWeights.reduce((a,b)=>a+b,0);
 for(let index=0;index<methods.length;index++){
  const method=methods[index],weight=methodWeights[index]||1,first=new Set(method.combination1),second=new Set(method.combination2);
  for(let n=1;n<=49;n++){
   if(first.has(n))votes[n-1]+=weight;
   else if(second.has(n))votes[n-1]+=.45*weight;
  }
  for(const item of method.rankedNumbers){
   rankPoints[item.number-1]+=weight*(49-item.rank)/48;
   if(item.rank<=24)supporters[item.number-1].push(method.name);
  }
 }
 const numberScores=rankPoints.map((rankScore,i)=>{const normalizedRank=rankScore/weightTotal,proposalVote=votes[i]/weightTotal;return {number:i+1,votes:round(votes[i]),rankPoints:round(rankScore),rankScore:round(normalizedRank),proposalVote:round(proposalVote),score:round(.8*normalizedRank+.2*proposalVote),methodNames:supporters[i]};}).sort((a,b)=>b.score-a.score||b.methodNames.length-a.methodNames.length||a.number-b.number).map((x,i)=>({...x,rank:i+1}));
 const consensusScores=new Map(numberScores.map(item=>[item.number,item.score]));
 const pool=numberScores.slice(0,24).map(x=>x.number).sort((a,b)=>a-b),recent=history.slice(-window),pairs=pairFrequencies(recent),parity=Array(7).fill(1),gaps=Array(49).fill(1);
 for(const draw of recent){const ns=draw.numbers.slice().sort((a,b)=>a-b);parity[ns.filter(n=>n%2===0).length]++;for(let i=1;i<6;i++)gaps[ns[i]-ns[i-1]]++;}
 const maxParity=Math.max(...parity),maxGap=Math.max(...gaps),candidates=[],chosen=[];
 function visit(start){
  if(chosen.length===6){
   let pairTotal=0;for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)pairTotal+=pairs.get(chosen[i]+'-'+chosen[j])||0;
   const consensus=chosen.reduce((sum,n)=>sum+(consensusScores.get(n)||0),0)/6,pairSignal=pairTotal/(15*Math.max(1,window)),paritySignal=parity[chosen.filter(n=>n%2===0).length]/maxParity;
   let gapSignal=0;for(let i=1;i<6;i++)gapSignal+=gaps[chosen[i]-chosen[i-1]]/maxGap;gapSignal/=5;
   candidates.push({numbers:chosen.slice(),score:.86*consensus+.09*pairSignal+.03*paritySignal+.02*gapSignal});return;
  }
  const need=6-chosen.length;for(let i=start;i<=pool.length-need;i++){chosen.push(pool[i]);visit(i+1);chosen.pop();}
 }
 visit(0);candidates.sort((a,b)=>b.score-a.score||a.numbers.join('-').localeCompare(b.numbers.join('-')));
 if(!candidates.length)throw Error('No se pudieron generar combinaciones de consenso.');
 const first=candidates[0],second=candidates.find(x=>x.numbers.filter(n=>first.numbers.includes(n)).length<=2)||candidates[1];
 return {numbers:first.numbers,alternatives:second?.numbers||[],score:round(first.score),alternativeScore:round(second?.score||0),pairs,numberScores,ensembleDetails:{methodCount:methods.length,candidatePoolSize:pool.length,weights:'Borda del ranking completo (80 %) + votos de propuestas (20 %); pesos adaptativos según aciertos walk-forward recientes, suavizados y limitados entre 0,5 y 1,5',methodWeights:methodWeights.map((weight,index)=>({id:METHOD_DEFINITIONS[index].id,name:METHOD_DEFINITIONS[index].name,weight:round(weight)})),maximumSharedNumbers:2,numberScores}};
}

export function analyze(draws,{window=7}={}){if(!VALID_WINDOWS.includes(window))throw Error('Ventana no válida: usa 5, 7, 10, 15, 20, 30 o 50');if(!Array.isArray(draws))throw Error('Histórico no válido');const ordered=draws.filter(d=>d.date>=PAIR_HISTORY_START).map(d=>({date:d.date,numbers:d.numbers.slice().sort((a,b)=>a-b)})).sort((a,b)=>a.date.localeCompare(b.date));if(new Set(ordered.map(d=>d.date)).size!==ordered.length)throw Error('Fechas duplicadas');for(const d of ordered)if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||d.numbers.length!==6||new Set(d.numbers).size!==6||d.numbers.some(n=>!Number.isInteger(n)||n<1||n>49))throw Error('Sorteo inválido');if(ordered.length<=window)return {version:MODEL_VERSION,status:'insufficient',window,required:window+1,available:ordered.length};const evaluationStart=Math.max(window,ordered.length-BACKTEST_LIMIT),warmupStart=Math.max(window,evaluationStart-ADAPTIVE_WINDOW),rows=[],priorRows=[];for(let i=warmupStart;i<ordered.length;i++){const past=ordered.slice(0,i),trainingWindow=past.slice(-window),methodPredictions=buildMethodPredictions(past,window,i,null),weightsBefore=adaptiveMethodWeights(priorRows),p=ensemblePrediction(methodPredictions,trainingWindow,window,weightsBefore),actual=ordered[i],count=hits(p.numbers,actual.numbers),alternativeCount=hits(p.alternatives,actual.numbers),row={date:actual.date,trainingCount:i,trainingStart:past[0].date,trainingEnd:past.at(-1).date,predicted:p.numbers,predictedAlternatives:p.alternatives,actual:actual.numbers,hits:count,alternativeHits:alternativeCount,expertHits:methodPredictions.map(m=>hits(m.combination1,actual.numbers)),expertSecondHits:methodPredictions.map(m=>hits(m.combination2,actual.numbers)),methodPredictions,weightsBefore,selectionReasons:explainSelection(past,p.pairs,p.numbers),alternativeSelectionReasons:explainSelection(past,p.pairs,p.alternatives),pairScore:p.score,alternativePairScore:p.alternativeScore};priorRows.push(row);if(priorRows.length>ADAPTIVE_WINDOW)priorRows.shift();if(i>=evaluationStart)rows.push(row);}const pairWindow=ordered.slice(-window),methodForecasts=buildMethodPredictions(ordered,window,ordered.length,null),forecastWeights=adaptiveMethodWeights(priorRows),forecast=ensemblePrediction(methodForecasts,pairWindow,window,forecastWeights),last=rows.at(-1),n=rows.length,histogram=Array(7).fill(0),alternativeHistogram=Array(7).fill(0);rows.forEach(r=>{histogram[r.hits]++;alternativeHistogram[r.alternativeHits]++;});const totalHits=rows.reduce((s,r)=>s+r.hits,0),totalAlternativeHits=rows.reduce((s,r)=>s+r.alternativeHits,0),firstReasons=explainSelection(ordered,forecast.pairs,forecast.numbers),secondReasons=explainSelection(ordered,forecast.pairs,forecast.alternatives),ranked=numberScores(forecast.numbers,forecast.pairs),topPairs=[...forecast.pairs].map(([key,count])=>({numbers:key.split('-').map(Number),count})).sort((a,b)=>b.count-a.count||a.numbers[0]-b.numbers[0]||a.numbers[1]-b.numbers[1]).slice(0,20),method='Consenso Borda adaptativo: seis métodos combinan el ranking completo de 49 números (80 %) y los votos de las dos propuestas (20 %); sus pesos se ajustan solo con aciertos walk-forward anteriores, con suavizado y límites para evitar sobreajuste, más señales moderadas de parejas y estructura.';return {version:MODEL_VERSION,status:'ready',window,sourceStartDate:PAIR_HISTORY_START,sourceLastDate:ordered.at(-1).date,drawCount:ordered.length,evaluationLimit:BACKTEST_LIMIT,evaluationScope:'Últimas '+n+' predicciones cronológicas; cada predicción se calcula exclusivamente con los '+window+' sorteos anteriores más recientes y los pesos adaptativos usan hasta 30 evaluaciones previas, incluso las anteriores al tramo mostrado.',objective:{primary:'consensus-of-six-methods',predictionStrategy:'walk-forward-borda-six-method-consensus-two-tickets',pairHistoryStart:PAIR_HISTORY_START,pairWindow:window,recencyWeighting:false,maximumSharedNumbers:2},method,methods:METHOD_DEFINITIONS.map(m=>m.name),frequencyWindow:FREQUENCY_WINDOW,methodDefinitions:METHOD_DEFINITIONS,forecast:{targetDate:nextDrawDate(ordered.at(-1).date),afterDate:ordered.at(-1).date,numbers:forecast.numbers,alternatives:forecast.alternatives,score:forecast.score,alternativeScore:forecast.alternativeScore,sharedNumbers:hits(forecast.numbers,forecast.alternatives),pairHistoryStart:PAIR_HISTORY_START,pairWindowStartDate:pairWindow[0].date,pairWindowEndDate:pairWindow.at(-1).date,pairDrawCount:pairWindow.length,numberScores:forecast.numberScores,recentSignals:[],ensembleDetails:forecast.ensembleDetails,topPairs,selectionReasons:firstReasons,alternativeSelectionReasons:secondReasons,rankingReasons:firstReasons,methodWeights:forecastWeights,methodPredictions:methodForecasts},lastEvaluation:{targetDate:last.date,trainedThrough:last.trainingEnd,numbers:last.predicted,alternatives:last.predictedAlternatives,actual:last.actual,hits:last.hits,alternativeHits:last.alternativeHits,methodPredictions:last.methodPredictions,selectionReasons:last.selectionReasons,alternativeSelectionReasons:last.alternativeSelectionReasons},metrics:{simulations:n,meanHits:round(totalHits/n),alternative:{meanHits:round(totalAlternativeHits/n),atLeastThree:rows.filter(r=>r.alternativeHits>=3).length,atLeastFour:rows.filter(r=>r.alternativeHits>=4).length},recent50:{simulations:n,meanHits:round(totalHits/n),atLeastThree:rows.filter(r=>r.hits>=3).length,atLeastFour:rows.filter(r=>r.hits>=4).length,threePlusRate:round(rows.filter(r=>r.hits>=3).length/n)},recent100:{simulations:n,meanHits:round(totalHits/n),atLeastThree:rows.filter(r=>r.hits>=3).length,atLeastFour:rows.filter(r=>r.hits>=4).length,threePlusRate:round(rows.filter(r=>r.hits>=3).length/n)},atLeastThree:rows.filter(r=>r.hits>=3).length,atLeastFour:rows.filter(r=>r.hits>=4).length,maxHits:Math.max(...rows.map(r=>r.hits)),histogram},experts:[{name:'Parejas habituales',initialWeight:1,meanHits:round(totalHits/n),atLeastThree:rows.filter(r=>r.hits>=3).length,numberWeight:1}],methodMetrics:METHOD_DEFINITIONS.map((method,index)=>{const firstHits=rows.map(r=>r.expertHits[index]),secondHits=rows.map(r=>r.expertSecondHits[index]);return {id:method.id,name:method.name,simulations:n,meanHits:round(firstHits.reduce((a,b)=>a+b,0)/n),secondMeanHits:round(secondHits.reduce((a,b)=>a+b,0)/n),atLeastThree:firstHits.filter(x=>x>=3).length,secondAtLeastThree:secondHits.filter(x=>x>=3).length,atLeastFour:firstHits.filter(x=>x>=4).length,secondAtLeastFour:secondHits.filter(x=>x>=4).length};}),patterns:patterns(ordered),rows,modelState:{version:MODEL_VERSION,method:'six-method-consensus',pairHistoryStart:PAIR_HISTORY_START,pairWindow:window,pairWindowStartDate:pairWindow[0].date,pairWindowEndDate:pairWindow.at(-1).date,trainedThrough:ordered.at(-1).date,pairCount:forecast.pairs.size,topPairs}};}
