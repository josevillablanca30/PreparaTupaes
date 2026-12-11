import {careers,programs} from './orientacion-data.js';
import {loadNational} from './orientacion-nacional.js';
import {elective,calculate} from './ruta-paes-logic.js';

const root=document.querySelector('#ruta-panel');
const params=new URLSearchParams(location.search);
const entered=params.getAll('codigo').filter(code=>/^\d{5}$/.test(code));
const labels=['Puntaje NEM','Puntaje Ranking','Competencia Lectora','Matemática 1 (M1)','Historia y Cs. Sociales','Ciencias','Matemática 2 (M2)'];
const number=new Intl.NumberFormat('es-CL',{maximumFractionDigits:2});
const historical={
 '19085':[602,'Mínimo reportado', 'https://admision.uv.cl/carreras/ingenieria-civil-informatica'],
 '19079':[581.70,'Mínimo reportado','https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas'],
 '19046':[609.90,'Mínimo reportado','https://admision.uv.cl/carreras/fonoaudiologia'],
 '19044':[553.80,'Mínimo reportado','https://admision.uv.cl/carreras/fonoaudiologia'],
 '15160':[771.75,'Mínimo de selección','https://usm.cl/admision/admision-centralizada-paes/']
};
const escape=value=>String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const linkCatalog='./orientacion.html?vista=chile';
function values(key,storage){
 try {
  const parsed=JSON.parse(storage.getItem(key)||'[]');
  return Array.isArray(parsed)?parsed:[];
 } catch {return [];}
}

async function initialize(){
 const response=await fetch('./orientacion-admision-2027.json');
 if(!response.ok)throw Error('DEMRE_NO_DISPONIBLE');
 const demre=await response.json();
 const saved=values('cachaste-orientacion-lista-v1',localStorage);
 const curated=programs.filter(p=>entered.includes(p.code)||saved.includes(p.id))
  .map(p=>[p.code,`${careers.find(c=>c.id===p.career).name} · ${p.short} · ${p.campus}`]);
 const catalog=(saved.some(id=>typeof id==='string'&&id.startsWith('sies-'))||entered.some(code=>!curated.some(row=>row[0]===code)))?await loadNational().catch(()=>null):null;
 const national=catalog?.rows.filter(p=>saved.includes(p.id)||entered.includes(String(p.demre)))
  .map(p=>[String(p.demre),`${p.name} · ${p.school} · ${p.comuna}`])||[];
 const names=new Map([...national,...curated]);
 const codes=[...new Set([...entered,...names.keys()])].filter(code=>/^\d{5}$/.test(code));
 const applicable=codes.filter(code=>Object.hasOwn(demre.programs,code)).map(code=>({code,name:names.get(code)||'Código '+code,rule:demre.programs[code]}));
 const noRule=codes.filter(code=>!Object.hasOwn(demre.programs,code));
 const source=code=>demre.source+'#page='+demre.programs[code][0];
 root.innerHTML=`
  <section id="pruebas" class="voc-panel">
   <h2>Antes de rendir · qué pruebas preparar</h2>
   ${applicable.length?applicable.map(option=>requirements(option,source(option.code))).join(''):'<p>Busca una carrera en el catálogo y abre «Pruebas y puntajes». También puedes guardar opciones para revisarlas juntas.</p>'}
   ${noRule.length?'<p class="voc-note">Alguna opción guardada tiene una vía de admisión que todavía no podemos calcular. Revisa su ficha oficial para confirmar sus requisitos.</p>':''}
   <div class="voc-actions"><a href="${linkCatalog}">Buscar otras carreras</a>${applicable.length?'<a href="./orientacion.html?vista=lista">Volver a mi lista</a>':''}</div>
  </section>
  ${applicable.length?`<section id="puntajes" class="voc-panel">
   <h2>Después de rendir · compara tus puntajes</h2>
   <p>Ingresa tus resultados una vez y revisa cuánto ponderas en cada opción. Si rendiste una sola electiva, completa solo esa.</p>
   <p class="voc-note">El simulador compara mínimos publicados y referencias históricas cuando están disponibles. La selección depende del proceso vigente, las vacantes y los requisitos adicionales.</p>
   <form id="ruta-score">
    <div class="ruta-fields">${labels.map((label,i)=>`<label for="ruta-${i}">${label}<input id="ruta-${i}" name="${i}" type="number" min="100" max="1000" step=".01" inputmode="decimal" placeholder="100 a 1000"></label>`).join('')}</div>
    <div class="voc-actions"><button type="submit" class="voc-primary">Calcular mis ponderados</button></div>
   </form>
   <div id="ruta-results" tabindex="-1" aria-live="polite"></div>
   <p><a href="https://acceso.mineduc.cl/postulacioncentralizada/" target="_blank" rel="noopener noreferrer">Consultar postulación oficial ↗</a></p>
  </section>`:'<section id="puntajes" class="voc-panel"><h2>Después de rendir · compara tus puntajes</h2><p>Busca una carrera y abre «Pruebas y puntajes» para usar el simulador. Guarda varias opciones si quieres comparar sedes.</p><div class="voc-actions"><a class="voc-primary" href="./orientacion.html?vista=chile">Buscar carreras para comparar</a></div></section>'}`;
 const section=location.hash.slice(1);
 if(['pruebas','puntajes'].includes(section))requestAnimationFrame(()=>document.getElementById(section)?.scrollIntoView());
 if(!applicable.length)return;
 const form=root.querySelector('#ruta-score');
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const scores=labels.map((_,i)=>data.get(String(i))===''?null:Number(data.get(String(i))));
  const result=root.querySelector('#ruta-results');
  result.innerHTML=`<h3>Tus resultados por programa</h3><div class="voc-programs">${applicable.map(option=>resultCard(option,scores)).join('')}</div>`;
  result.focus();
 });
}

function requirements({code,name,rule},source){
 const [,weights,choose,minimum,average,extra]=rule;
 const preparation=[['lectora','Lectora'],['m1','M1']];
 if(weights[4])preparation.push(['historia','Historia']);
 if(weights[5])preparation.push(['ciencias','Ciencias']);
 if(weights[6])preparation.push(['m2','M2']);
 return `<article class="voc-card ruta-offer">
  <h3>${escape(name)}</h3>
  <p><strong>Lectora y M1.</strong> ${elective(weights,choose)} ${weights[6]?'Este programa también pondera M2.':''}</p>
  ${extra?'<p class="voc-note">La oferta marca requisitos adicionales. Compruébalos en la ficha oficial. Para Pedagogía revisa también las <a href="https://acceso.mineduc.cl/portal-pedagogias/" target="_blank" rel="noopener noreferrer">vías de habilitación</a>.</p>':''}
  <div class="voc-actions">${preparation.map(([subject,label])=>`<a href="./radar-paes.html?materia=${subject}&amp;ruta=${code}">Practicar ${label}</a>`).join('')}</div>
  <details class="voc-details"><summary>Ver ponderaciones y mínimos oficiales</summary>
   <p>${weights.flatMap((value,i)=>value?[labels[i]+' '+value+' %']:[]).join(' · ')}</p>
   <p>Mínimo ponderado: ${minimum===null?'sin valor en la tabla':number.format(minimum)} · Promedio Lectora y M1: ${average===null?'sin valor en la tabla':number.format(average)}.</p>
  </details>
  <a href="${source}" target="_blank" rel="noopener noreferrer">Ver fila DEMRE 2027 · ${code} ↗</a>
 </article>`;
}

function resultCard({code,name,rule},scores){
 const result=calculate(rule,scores);
 const past=historical[code];
 return `<article class="voc-card"><h3>${escape(name)}</h3>
  ${result.missing.length?`<p>Faltan datos: ${result.missing.map(i=>i==='elective'?'Ciencias o Historia':labels[i]).join(', ')}.</p>`:`<p class="voc-reason">Ponderado estimado: ${number.format(result.score)}</p>
   ${result.belowWeighted?'<p>Por debajo del mínimo ponderado publicado.</p>':rule[3]!==null?'<p>Alcanza el mínimo ponderado publicado.</p>':''}
   ${result.belowAverage?'<p>Tu promedio Lectora y M1 queda bajo el umbral de la tabla. Consulta si tu vía de admisión contempla una alternativa.</p>':''}`}
  ${past?`<p>${past[1]} en Admisión 2026: <strong>${number.format(past[0])}</strong>. <a href="${past[2]}" target="_blank" rel="noopener noreferrer">Fuente institucional ↗</a></p>`:'<p class="voc-note">Referencia histórica pendiente de verificar.</p>'}
 </article>`;
}

initialize().catch(()=>{root.innerHTML='<p class="voc-panel">No pudimos cargar las ponderaciones. Recarga la página o consulta la <a href="https://acceso.mineduc.cl/postulacioncentralizada/">oferta oficial</a>.</p>';});
