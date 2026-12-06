import {copyFile, readFile, writeFile} from 'node:fs/promises';

const homeLinks=`<nav class="lab-native-links" aria-label="Jugar y practicar">
 <a href="tutor-interactivo.html">Tutor interactivo</a>
 <a href="competencia.html#duelos">Duelo 1v1</a>
 <a href="sala.html">Sala de amigos</a>
</nav>`;

function localLinks(html){
 const assets={'/app/inicio.html':'inicio.html','/app/competencia.html':'competencia.html'};
 return html.replace(/(href|src)="\/([^"]+)"/g,(_,attribute,reference)=>{
  const [path,fragment]=reference.split('#');
  const local=assets['/'+path]||path;
  return attribute+'="'+local+(fragment?'#'+fragment:'')+'"';
 });
}

export async function installInteractiveAndroid(){
 for(const file of ['tutor-interactivo.css','tutor-interactivo.js','sala.css','sala-app.js','sala-native.js']){
  await copyFile('web/public/'+file,'dist/'+file);
 }
 await copyFile('dist/daily-visuals.js','dist/sala-visuals.js');
 for(const page of ['tutor-interactivo.html','sala.html']){
  let html=localLinks(await readFile('web/public/'+page,'utf8'));
  if(page==='sala.html')html=html.replace('<script src="sala-app.js"', '<script src="competition-config.js"></script><script src="competition-client.js"></script><script src="sala-native.js"></script><script src="sala-app.js"');
  await writeFile('dist/'+page,html);
 }
 for(const page of ['inicio.html','competencia.html']){
  const path='dist/'+page,src=await readFile(path,'utf8');
  let html=src.replace('</head>','<link rel="stylesheet" href="tutor-interactivo.css"></head>');
  if(page==='inicio.html')html=html.replace('<script src="daily-app.js">','<script src="tutor-interactivo.js"></script><script src="daily-app.js">');
  html=html.replace(/<body\b[^>]*>/,m=>m+homeLinks);
  if(html===src||!html.includes(homeLinks))throw Error('REVIEW_ANDROID_MODE_NAVIGATION');
  await writeFile(path,html);
 }
 const daily='dist/daily-app.js',body=await readFile(daily,'utf8'),anchor='function tutor(q){';
 if(!body.includes(anchor))throw Error('REVIEW_ANDROID_INTERACTIVE_TUTOR_ANCHOR');
 await writeFile(daily,body.replace(anchor,`function tutor(q){return (window.CachasteInteractiveTutor?.render(q)||'')+studyTutor(q);} function studyTutor(q){`));
}
