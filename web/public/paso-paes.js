import {recentPractice} from './practica-paes.js';

(() => {
 const next=document.querySelector('#voc-next-link');
 const choices=[
  ['/ruta-paes.html#puntajes','Comparar mis ponderados'],
  ['/ruta-paes.html#recomendacion','Ver qué practicar según mis carreras']
 ];
 try {
  const list=JSON.parse(localStorage.getItem('cachaste-orientacion-lista-v1')||'[]');
  const stage=localStorage.getItem('cachaste-etapa-paes');
  const choice=stage==='puntajes'?choices[0]:recentPractice()??(Array.isArray(list)&&list.some(id=>typeof id==='string')?choices[1]:null);
  if(choice)[next.href,next.textContent]=choice;
  document.addEventListener('click',event=>{
   const link=event.target.closest('a');
   const section=link?.getAttribute('href');
   if(section==='/ruta-paes.html#puntajes')localStorage.setItem('cachaste-etapa-paes','puntajes');
   if(section==='/ruta-paes.html#pruebas'||section?.startsWith('/tutor-interactivo.html?materia='))localStorage.setItem('cachaste-etapa-paes','preparacion');
  });
 } catch {}
})();
