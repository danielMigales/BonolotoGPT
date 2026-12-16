import {readFile,writeFile,mkdir,cp,rm} from 'node:fs/promises';
import {analyze} from '../engine/model.js';
import {auditBacktest} from '../engine/evaluation.js';

const seed=JSON.parse(await readFile('data/draws.json','utf8'));
const logic=await readFile('web/logic.js','utf8');
const html=(await readFile('web/index.html','utf8')).replace('/*LOGIC*/',logic.replaceAll('export ',''));
await mkdir('public',{recursive:true});
await writeFile('public/index.html',html);
await cp('web/icon.svg','public/icon.svg');
await mkdir('public/data',{recursive:true});

// El histórico público puede incluir el archivo completo desde 1988, mientras que
// data/draws.json contiene el tramo operativo desde 2026. Nunca sustituir uno por otro.
const archivePath='public/data/draws.json';
let archive;
try {
  archive=JSON.parse(await readFile(archivePath,'utf8'));
} catch (error) {
  if (error.code!=='ENOENT') throw error;
  archive={...seed,draws:[]};
}
if (!Array.isArray(archive.draws) || !Array.isArray(seed.draws)) {
  throw new Error('No se puede construir: el histórico público o el operativo no contiene una lista de sorteos.');
}
const byDate=new Map();
for (const row of archive.draws) {
  if (!row?.date || !Array.isArray(row.numbers)) throw new Error('El histórico público contiene un registro inválido.');
  byDate.set(row.date,row);
}
for (const row of seed.draws) {
  if (!row?.date || !Array.isArray(row.numbers)) throw new Error('El histórico operativo contiene un registro inválido.');
  const previous=byDate.get(row.date);
  if (previous && JSON.stringify(previous.numbers)!==JSON.stringify(row.numbers)) {
    throw new Error('Discrepancia entre históricos para '+row.date+'; se cancela la publicación para no sobrescribir datos.');
  }
  byDate.set(row.date,{...previous,...row});
}
const mergedDraws=[...byDate.values()].sort((a,b)=>b.date.localeCompare(a.date));
const latestDate=mergedDraws[0]?.date || seed.latestDate;
const publicHistory={
  ...archive,
  schemaVersion:seed.schemaVersion ?? archive.schemaVersion,
  latestDate,
  checkedAt:seed.checkedAt ?? archive.checkedAt,
  draws:mergedDraws
};
await writeFile(archivePath,JSON.stringify(publicHistory,null,2)+'\\n');
await cp('data/jackpot.json','public/data/jackpot.json');

const report=analyze(seed.draws,{window:7});
if(report.status==='ready'){
  report.audit=auditBacktest(report.rows);
  await writeFile('public/data/ai-analysis-7.json',JSON.stringify(report));
  await writeFile('data/ai-analysis.json',JSON.stringify(report,null,2)+'\\n');
  await writeFile('data/ai-model.json',JSON.stringify(report.modelState,null,2)+'\\n');
}else{
  await rm('public/data/ai-analysis-7.json',{force:true});
  await rm('data/ai-analysis.json',{force:true});
  await rm('data/ai-model.json',{force:true});
}
console.log('Generada página estática: '+mergedDraws.length+' sorteos en el archivo público ('+latestDate+'); tramo operativo '+seed.draws.length+' sorteos; dos combinaciones del consenso equilibrado de seis métodos.');
