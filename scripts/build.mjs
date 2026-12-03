import {addClassicFormatToPage,classicPaesFormat} from './paes-format-catalog.mjs';
import {dailyCatalog} from './daily-catalog.mjs';
import {build as bundle} from 'esbuild';
import {competitionFiles,competitionArt} from './competition-public-files.mjs';
import {verifyDistribution} from './verify-distribution.mjs';
import {fileURLToPath} from 'node:url';
import { mkdir, readFile, writeFile, copyFile, rm } from 'node:fs/promises';

const revision = process.env.GITHUB_SHA || 'local';
if (!/^(local|[a-f0-9]{40})$/.test(revision)) throw new Error('Invalid build revision');
const paesFormat=process.env.CACHASTE_PAES_FORMAT_2027||'off';
const catalogue=dailyCatalog({paesFormat});
const formatData=subject=>classicPaesFormat(catalogue,subject);
const classicBankFiles=new Map([['m2-bank.js',['M2','CACHASTE_M2']],['science-bank.js',['Ciencias','SCIENCE_BANK']],
 ['history-bank.js',['Historia','CACHASTE_HISTORIA']],['reading-bank.js',['Lectura','READING_QUESTIONS']]]);
const formatPage=(name,html)=>paesFormat==='off'?html:addClassicFormatToPage(html,name,catalogue);
const source=await readFile(new URL('../index.html', import.meta.url), 'utf8');
// Solo se limpia la salida regenerable del build; nunca el checkout ni datos del estudiante.
await rm(new URL('../dist/', import.meta.url), { recursive: true, force: true });
await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
const dashboard=await readFile(new URL('../inicio.html',import.meta.url),'utf8');
await writeFile(new URL('../dist/inicio.html',import.meta.url),dashboard.replace('</head>',`<meta name="build-revision" content="${revision}"></head>`));
await writeFile(new URL('../dist/index.html', import.meta.url), formatPage('index.html',source).replace('</head>', `<meta name="build-revision" content="${revision}"></head>`));
const subscriptionPage=await readFile(new URL('../suscripcion.html',import.meta.url),'utf8');
await writeFile(new URL('../dist/suscripcion.html',import.meta.url),subscriptionPage.replace('</head>',`<meta name="build-revision" content="${revision}"></head>`));
const sciencePage=await readFile(new URL('../science.html', import.meta.url),'utf8');
await writeFile(new URL('../dist/science.html',import.meta.url),formatPage('science.html',sciencePage).replace('</head>',`<meta name="build-revision" content="${revision}"></head>`));
const readingPage=await readFile(new URL('../reading.html',import.meta.url),'utf8');
await writeFile(new URL('../dist/reading.html',import.meta.url),readingPage.replace('</head>',`<meta name="build-revision" content="${revision}"></head>`));
const m2Page=await readFile(new URL('../m2.html',import.meta.url),'utf8');
await writeFile(new URL('../dist/m2.html',import.meta.url),formatPage('m2.html',m2Page).replace('</head>',`<meta name="build-revision" content="${revision}"></head>`));
const historyPage=await readFile(new URL('../history.html',import.meta.url),'utf8');
await writeFile(new URL('../dist/history.html',import.meta.url),formatPage('history.html',historyPage).replace('</head>',`<meta name="build-revision" content="${revision}"></head>`));
for(const file of ['daily-foundation-visuals.js','daily-basics.js','daily-visuals.js','daily-curriculum.js','daily-school.js','daily-progression.js','daily-illustration-kit.js','daily-scenarios.js','daily-demonstrations.js','daily-lessons.js','daily-core.js','daily-gameplay.js','daily-studios.js','daily-app.js','daily-lesson-visuals.js','daily-topic-visuals.js','daily-reference.css','daily-ui.css','learning-core.js', 'editorial-revisions.js', 'm1-teaching.js','study-app.js','study-ui.css','history-bank.js','history-app.js','science-bank.js','science-app.js','reading-bank.js','reading-app.js','m2-bank.js','m2-app.js']){
  let body=await readFile(new URL('../'+file,import.meta.url),'utf8');
  if(paesFormat!=='off'&&classicBankFiles.has(file)){
    const [subject,global]=classicBankFiles.get(file),data=formatData(subject);
    body+='\n{const retired=new Set('+JSON.stringify(data.retired)+');for(const q of window.'+global+')if(retired.has(q.id))q.formatArchived=true;}\n';
    body+='window.'+global+'.push(...'+JSON.stringify(data.questions)+');\n';
    if(data.texts.length)body+='window.READING_PASSAGES.push(...'+JSON.stringify(data.texts)+');\n';
  }
  await writeFile(new URL('../dist/'+file,import.meta.url),body);
}
await mkdir(new URL('../dist/assets/',import.meta.url),{recursive:true});
for(const asset of ['gatito-sabio-poses-v2.webp','map-valley-v1.webp','subject-m1-v1.webp','subject-m2-v1.webp','subject-reading-v1.webp','subject-history-v1.webp','subject-science-v1.webp','gatito-sabio-poses-v1.png','gatito-sabio-oficial.png','cachaste-icon.svg','cachaste-logo.svg','lesson-cat-atp-v1.webp','lesson-cat-numbers-v1.webp','lesson-cat-balance-v1.webp','lesson-cat-functions-v1.webp','lesson-cat-reading-v1.webp','lesson-cat-history-v1.webp','lesson-cat-algebra-v2.webp','lesson-cat-mechanics-v2.webp','lesson-cat-solutions-v2.webp','lesson-cat-sources-v2.webp',...['osmosis','meiosis','electricity','waves','geometry','probability','industry','argument'].map(k=>'lesson-cat-'+k+'-v3.webp')])await copyFile(new URL('../assets/'+asset,import.meta.url),new URL('../dist/assets/'+asset,import.meta.url));
await writeFile(new URL('../dist/.nojekyll', import.meta.url), '');
await writeFile(new URL('../dist/version.json', import.meta.url), JSON.stringify({ revision }) + '\n');


await writeFile(new URL('../dist/daily-catalog.js',import.meta.url),'window.CACHASTE_DAILY_CATALOG='+JSON.stringify(catalogue)+';\n');

for(const file of competitionFiles.filter(f=>f!=='competition-client.js')){
 const body=await readFile(new URL('../'+file,import.meta.url),'utf8');
 await writeFile(new URL('../dist/'+file,import.meta.url),file.endsWith('.html')?body.replace('</head>',`<meta name="build-revision" content="${revision}"></head>`):body);
}
await bundle({entryPoints:[fileURLToPath(new URL('../competition-client.mjs',import.meta.url))],outfile:fileURLToPath(new URL('../dist/competition-client.js',import.meta.url)),bundle:true,minify:true,platform:'browser',target:['chrome100','safari15'],format:'iife',legalComments:'eof'});
for(const asset of competitionArt)await copyFile(new URL('../'+asset,import.meta.url),new URL('../dist/'+asset,import.meta.url));

const verified=await verifyDistribution(fileURLToPath(new URL('../dist/',import.meta.url)));
console.log(`Static build ready (${revision}); ${verified.files} distribution files verified.`);
