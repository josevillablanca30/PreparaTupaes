import {cp, copyFile, readFile, readdir, writeFile} from 'node:fs/promises';
import {writeRadarData} from './radar-paes.mjs';

const homeLinks=`<nav class="lab-native-links" aria-label="Tu recorrido PAES">
 <a class="lab-native-radar" href="orientacion.html">Oriéntate</a>
 <a href="tutor-interactivo.html">Estudia</a>
 <a href="radar-paes.html">Repasa</a>
 <a href="sala.html">Juega</a>
 <a class="lab-native-scores" href="ruta-paes.html#puntajes">Ya rendí la PAES</a>
</nav>`;

function localLinks(html){
 const assets={'/app/inicio.html':'inicio.html','/app/competencia.html':'competencia.html'};
 return html.replaceAll('href="/"','href="inicio.html"').replace(/(href|src)="\/([^"]+)"/g,(_,attribute,reference)=>{
  const [path,fragment]=reference.split('#');
  const local=assets['/'+path]||path;
  return attribute+'="'+local+(fragment?'#'+fragment:'')+'"';
 });
}

export async function installInteractiveAndroid(){
 for(const file of ['tutor-interactivo.css','tutor-interactivo.js','sala.css','sala-app.js','sala-native.js','radar-paes.css','radar-paes.js','orientacion.css','marca-paes.css','orientacion.js','orientacion-data.js','orientacion-nacional.js','orientacion-admision-2027.json','ruta-paes.js','ruta-paes-logic.js']){
  await copyFile('web/public/'+file,'dist/'+file);
 }
 await cp('web/public/orientacion-sies','dist/orientacion-sies',{recursive:true});
 await copyFile('web/public/assets/landing-cat-rank-cutout.png','dist/assets/landing-cat-rank-cutout.png');
 const routeAssets=(await readdir('web/public/assets')).filter(name=>/^ruta-[a-z]+\.webp$/.test(name));
 for(const name of routeAssets)await copyFile('web/public/assets/'+name,'dist/assets/'+name);
 await copyFile('web/public/android-journey.css','dist/android-journey.css');
 const journey=localLinks(await readFile('web/public/android-journey.html','utf8'));
 await writeRadarData('dist');
 await copyFile('dist/daily-visuals.js','dist/sala-visuals.js');
 for(const page of ['tutor-interactivo.html','sala.html','radar-paes.html','orientacion.html','ruta-paes.html']){
  let html=localLinks(await readFile('web/public/'+page,'utf8'));
  if(page==='sala.html')html=html.replace('<script src="sala-app.js"', '<script src="competition-config.js"></script><script src="competition-client.js"></script><script src="sala-native.js"></script><script src="sala-app.js"');
  if(page==='radar-paes.html')html=html.replaceAll('href="./"','href="inicio.html"')
   .replace('href="./cuenta.html?crear=1">Crear cuenta gratis','href="inicio.html">Ir a mis asignaturas');
  await writeFile('dist/'+page,html);
 }
 for(const page of ['inicio.html','competencia.html']){
  const path='dist/'+page,src=await readFile(path,'utf8');
  let html=src.replace('</head>','<link rel="stylesheet" href="tutor-interactivo.css"></head>');
  if(page==='inicio.html')html=html.replace('<script src="daily-app.js">','<script src="tutor-interactivo.js"></script><script src="daily-app.js">');
  const navigation=page==='inicio.html'?journey:homeLinks;
  if(page==='inicio.html')html=html.replace('</head>','<link rel="stylesheet" href="android-journey.css"></head>');
  html=html.replace(/<body\b[^>]*>/,m=>m+navigation);
  if(html===src||!html.includes(navigation))throw Error('REVIEW_ANDROID_MODE_NAVIGATION');
  await writeFile(path,html);
 }
 const daily='dist/daily-app.js',body=await readFile(daily,'utf8'),anchor='function tutor(q){';
 if(!body.includes(anchor))throw Error('REVIEW_ANDROID_INTERACTIVE_TUTOR_ANCHOR');
 await writeFile(daily,body.replace(anchor,`function tutor(q){return (window.CachasteInteractiveTutor?.render(q)||'')+studyTutor(q);} function studyTutor(q){`));
}
