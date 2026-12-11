import {loadNational,nationalView,nationalCard,topAreas} from './orientacion-nacional.js';
import {axes,careers,programs,priorities,officialOffer,profileFrom,careerMatches} from './orientacion-data.js';

const panel=document.querySelector('#voc-panel');
const tabs=[...document.querySelectorAll('[data-view]')];
const announce=document.querySelector('#voc-announcement');
const key='cachaste-orientacion-lista-v1';
const answers={};
const scale={
 interest:['Nada','Poco','Algo','Bastante','Mucho'],
 skill:['Aún no','Con ayuda','A veces','Bastante','Con confianza']
};
let view='test',step=-1,profile=null,careerId=careers[0].id,priority='';
let selected=new Set();
let saved=readSaved();
let national=null,nationalStatus='idle',offset=0;
const nationalSelected=new Set();
const emptyFilters=()=>({search:'',region:'',type:'',area:'',affinity:false});
let filters=emptyFilters();

async function openNational() {
 if(nationalStatus==='loading'||national)return;
 nationalStatus='loading';
 render();
 try { national=await loadNational();nationalStatus='ready'; }
 catch { nationalStatus='error'; }
 if(view==='national'||view==='saved')render({focus:true});
}

function readSaved(){
 try {
  const ids=JSON.parse(localStorage.getItem(key)||'[]');
  return new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'&&(/^sies-I[0-9A-Z]+$/.test(id)||programs.some(program=>program.id===id))):[]);
 } catch { return new Set(); }
}

function focusHeading(){
 panel.querySelector('h2')?.focus();
}

function render({focus=false}={}){
 tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.view===view)));
 if(view==='test')panel.innerHTML=step<0?intro():step===axes.length?results():questions(axes[step]);
 if(view==='explore')panel.innerHTML=explore();
 if(view==='national')panel.innerHTML=national?nationalView(national,filters,profile,offset,nationalSelected,saved):loading();
 if(view==='saved')panel.innerHTML=savedView();
 if(focus)focusHeading();
}

function navigate(destination) {
 view=destination;
 render({focus:true});
 if(view==='national'||(view==='saved'&&[...saved].some(id=>id.startsWith('sies-'))))void openNational();
}

function loading(){
 return `<section class="voc-panel">${heading('Explora carreras en todo Chile')}
  ${nationalStatus==='error'?'<p>El catálogo no respondió. Puedes volver a cargarlo.</p><button type="button" data-task="national-retry">Cargar el catálogo</button>':'<p role="status">Cargando la oferta nacional…</p>'}</section>`;
}

const heading=(title)=>'<h2 tabindex="-1">'+title+'</h2>';

function intro(){
 return `<section class="voc-panel voc-start">${heading('Descubre por dónde partir')}
  <p>Responde 36 afirmaciones cortas sobre actividades que te interesan y habilidades que sientes que ya tienes. El resultado es una guía para explorar.</p>
  <p class="voc-note">Tus respuestas quedan en esta pestaña. Puedes explorar las carreras sin hacer el cuestionario.</p>
  <div class="voc-actions"><button class="voc-primary" data-task="next">Empezar test</button><button data-task="national-browse">Buscar en todo Chile</button></div>
 </section>`;
}

function questions(axis){
 const group=(type,label)=>`<div class="voc-group"><h3>${label}</h3>${axis[type].map((prompt,i)=>{
  const name=axis.id+'-'+type+'-'+i;
  return `<fieldset><legend>${prompt}</legend><div class="voc-scale">${scale[type].map((option,j)=>`<label><input type="radio" required name="${name}" value="${j}" ${answers[name]===j?'checked':''}><span>${option}</span></label>`).join('')}</div></fieldset>`;
 }).join('')}</div>`;
 return `<form id="voc-form" class="voc-panel">
  <div class="voc-step"><span>Parte ${step+1} de ${axes.length}</span><progress max="${axes.length}" value="${step+1}" aria-label="Parte del test"></progress></div>
  ${heading(axis.label)}${group('interest','¿Cuánto te gustaría hacer esto?')}${group('skill','¿Qué tan cómodo te sientes haciendo esto?')}
  <div class="voc-actions"><button type="button" data-task="back">Anterior</button><button class="voc-primary" type="submit">${step===axes.length-1?'Ver mis resultados':'Continuar'}</button></div>
 </form>`;
}

const level=value=>value>=3.25?'Alto':value>=2.25?'Medio alto':value>=1.25?'Medio bajo':'Bajo';

function results(){
 const matches=careerMatches(profile);
 const low=profile[0].score<1.25;
 const undifferentiated=profile[0].score-profile.at(-1).score<.25;
 return `<section class="voc-panel">${heading('Tu perfil para explorar')}
  <p>La afinidad combina lo que te interesa y lo que sientes que ya puedes hacer. Tus respuestas pueden cambiar con la experiencia.</p>
  ${low||undifferentiated?'<p class="voc-note">Tus respuestas dejan un perfil abierto. Revisa las actividades de cada carrera para descubrir qué te da curiosidad probar.</p>':''}
  <details class="voc-details"><summary>Ver las nueve áreas de mi perfil</summary>
   <dl class="voc-profile">${profile.map(axis=>`<div><dt>${axis.label}</dt><dd>Interés: ${level(axis.interest)} · Habilidad percibida: ${level(axis.skill)}</dd></div>`).join('')}</dl>
   <p class="voc-note">Para sugerir carreras, el interés pesa 60 % y la habilidad percibida 40 %. Es un criterio de orientación, sin validez psicométrica ni relación con tu puntaje PAES.</p>
  </details>
  <div class="voc-actions"><button class="voc-primary" data-task="national-match">Buscar opciones afines en Chile</button></div>
  <div class="voc-matches">${matches.map((career,index)=>`<article><h3>${career.name}</h3>
   ${!low&&!undifferentiated&&index<3?`<p class="voc-reason">${career.score>=3.25?'Afinidad alta':career.score>=2.25?'Para explorar': 'Área de interés'} · ${career.main.label}</p>`:''}
   <p>${career.activity}</p><button data-career="${career.id}">Ver dónde estudiarla</button></article>`).join('')}</div>
  <div class="voc-actions"><button data-task="restart">Volver a responder</button></div>
 </section>`;
}

function explore(){
 const career=careers.find(item=>item.id===careerId);
 const short=programs.filter(item=>item.career===careerId)
  .sort((a,b)=>Number(Boolean(priority&&b.preferences.includes(priority)))-Number(Boolean(priority&&a.preferences.includes(priority))));
 const comparing=short.filter(program=>selected.has(program.id));
 return `<section class="voc-panel">${heading('Compara los programas')}
  <p>Estas fichas incluyen una revisión de mallas en Valparaíso. <button type="button" data-task="national-browse">Buscar en todo Chile</button></p>
  <p>El enfoque de cada ficha se basa en lo que la universidad publica en su malla o perfil de egreso.</p>
  <div class="voc-controls"><div><label for="voc-career">Carrera</label><select id="voc-career">${careers.map(item=>`<option value="${item.id}" ${item.id===careerId?'selected':''}>${item.name}</option>`).join('')}</select></div>
  <div><label for="voc-priority">¿Qué valoras al elegir?</label><select id="voc-priority">${Object.entries(priorities).map(([id,label])=>`<option value="${id}" ${id===priority?'selected':''}>${label}</option>`).join('')}</select></div></div>
  ${priority?'<p class="voc-note">Las fichas destacadas mencionan el enfoque que elegiste en su información oficial.</p>':''}
  <div class="voc-programs">${short.map(item=>card(item,short.length>1)).join('')}</div>
  ${comparing.length===2?compare(comparing):short.length>1?'<p class="voc-note">Marca dos fichas para ver sus diferencias juntas.</p>':''}
  <p class="voc-note">Catálogo piloto revisado el 11 de diciembre de 2026. Confirma requisitos de Admisión 2027 y ponderaciones en la oferta oficial.</p>
  <a href="${officialOffer}" target="_blank" rel="noopener noreferrer">Ver oferta DEMRE de Admisión 2027 ↗</a>
 </section>`;
}

function card(program,canCompare=false){
 const isSaved=saved.has(program.id);
 return `<article class="voc-card">
  <p class="voc-campus">${program.campus} · ${program.length}</p>
  <h3>${program.university}</h3>
  ${program.code?`<p class="voc-note">Código ${program.code}</p>`:''}
  ${priority&&program.preferences.includes(priority)?'<p class="voc-reason">Coincide con tu preferencia</p>':''}
  <p>${program.focus}</p><p><strong>En la formación</strong> ${program.examples}</p>
  <a target="_blank" rel="noopener noreferrer" href="${program.source}">Ficha y malla oficial ↗</a>
  <div class="voc-actions">
   ${program.code?`<a href="./ruta-paes.html?codigo=${program.code}">Pruebas y puntajes</a>`:' '}
   ${canCompare?`<label class="voc-compare"><input type="checkbox" value="${program.id}" data-compare ${selected.has(program.id)?'checked':''}> Comparar<span class="visually-hidden"> ${program.short} ${program.campus}</span></label>`:''}
   <button data-save="${program.id}" aria-pressed="${isSaved}">${isSaved?'Quitar de mi lista':'Guardar en mi lista'}<span class="visually-hidden"> ${program.short} ${program.campus}</span></button>
  </div>
 </article>`;
}

function compare(items){
 const rows=[['Campus','campus'],['Duración','length'],['Enfoque','focus'],['En la formación','examples']];
 return `<section class="voc-comparison" aria-labelledby="voc-comparison-title">
  <h3 id="voc-comparison-title">Comparación lado a lado</h3>
  <table><thead><tr><th scope="col">Criterio</th>${items.map(p=>`<th scope="col">${p.short}<span>${p.campus}</span></th>`).join('')}</tr></thead>
  <tbody>${rows.map(([label,id])=>`<tr><th scope="row">${label}</th>${items.map(p=>`<td>${p[id]}</td>`).join('')}</tr>`).join('')}</tbody></table>
 </section>`;
}

function savedView(){
 const list=programs.filter(p=>saved.has(p.id));
 const nationalSaved=[...saved].filter(id=>id.startsWith('sies-'));
 return `<section class="voc-panel">${heading('Mi lista para postular')}
  <p class="voc-note">La lista se guarda en este navegador.</p>
  ${nationalSaved.length&&national?'<div class="voc-programs">'+nationalSaved.map(id=>national.byId.get(id)).filter(Boolean).map(row=>nationalCard(row,{saved})).join('')+'</div>':nationalSaved.length?'<p>Tu lista nacional se está cargando.</p>':''}
  ${list.length?list.map(p=>`<section class="voc-saved"><h3>${careers.find(c=>c.id===p.career).name}</h3>${card(p)}</section>`).join(''):!nationalSaved.length?'<p>Guarda un programa desde Mallas o Todo Chile para volver a sus requisitos.</p>':''}
  <h3>Antes de postular</h3><ul><li>Revisa la malla, sede y el tipo de prácticas que ofrece.</li><li>Confirma arancel, beneficios y requisitos de admisión para tu proceso.</li><li>Anota las pruebas PAES y ponderaciones de tus opciones.</li></ul>
  <div class="voc-actions"><a href="./ruta-paes.html">Ver mi ruta PAES</a><a href="./ruta-paes.html#puntajes">Comparar mis puntajes</a></div>
 </section>`;
}

tabs.forEach(tab=>tab.addEventListener('click',()=>navigate(tab.dataset.view)));
panel.addEventListener('change',event=>{
 const input=event.target;
 if(input.closest('#voc-form'))answers[input.name]=Number(input.value);
 if(input.matches('#voc-career,#voc-priority')){
  if(input.id==='voc-career'){careerId=input.value;selected.clear();}
  else priority=input.value;
  render();
  document.getElementById(input.id)?.focus();
 }
 if(input.matches('[data-national-compare]')){
  if(input.checked&&nationalSelected.size>=2){input.checked=false;announce.textContent='Quita una selección para comparar otro programa.';return;}
  if(input.checked)nationalSelected.add(input.value);
  else nationalSelected.delete(input.value);
  render();
  panel.querySelector(`[data-national-compare][value="${input.value}"]`)?.focus();
  if(nationalSelected.size===2)announce.textContent='Comparación disponible antes de los resultados.';
 }
 if(input.matches('[data-compare]')){
  if(input.checked)selected.add(input.value);
  else selected.delete(input.value);
  render();
  panel.querySelector(`[data-compare][value="${input.value}"]`)?.focus();
  if(selected.size===2)announce.textContent='Comparación disponible debajo de las fichas.';
 }
});
panel.addEventListener('submit',event=>{
 if(event.target.id==='voc-national-form'){
  event.preventDefault();
  const data=new FormData(event.target);
  filters={search:data.get('search')||'',region:data.get('region'),type:data.get('type'),area:data.get('area'),affinity:data.has('affinity')};
  offset=0;
  render();
  panel.querySelector('#voc-national-results')?.focus();
  return;
 }
 if(event.target.id!=='voc-form')return;
 event.preventDefault();
 for(const [name,value] of new FormData(event.target))answers[name]=Number(value);
 step++;
 if(step===axes.length)profile=profileFrom(answers);
 render({focus:true});
});
panel.addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(!button)return;
 if(button.dataset.task==='next'){step++;render({focus:true});}
 if(button.dataset.task==='back'){step--;render({focus:true});}
 if(button.dataset.task==='restart'){step=0;render({focus:true});}
 if(button.dataset.task==='national-browse')navigate('national');
 if(button.dataset.task==='national-retry')void openNational();
 if(button.dataset.task==='national-match'){filters={...emptyFilters(),affinity:topAreas(profile).length>0};offset=0;navigate('national');}
 if(button.dataset.task==='national-reset'){filters=emptyFilters();offset=0;render({focus:true});}
 if(button.dataset.task==='national-clear'){nationalSelected.clear();render({focus:true});}
 if(button.dataset.nationalPage){offset=Number(button.dataset.nationalPage);render();panel.querySelector('#voc-national-results')?.focus();}
 if(button.dataset.career){careerId=button.dataset.career;selected.clear();view='explore';render({focus:true});}
 if(button.dataset.save){
  const id=button.dataset.save;
  const exists=saved.has(id);
  if(exists)saved.delete(id);
  else saved.add(id);
  try { localStorage.setItem(key,JSON.stringify([...saved])); } catch {}
  render();
  (panel.querySelector(`[data-save="${id}"]`)||panel.querySelector('h2'))?.focus();
  announce.textContent=exists?'Programa quitado de tu lista.':'Programa guardado en tu lista.';
 }
});
const viewParam=new URLSearchParams(location.search).get('vista');
if(viewParam==='chile')navigate('national');
else if(viewParam==='lista')navigate('saved');
else render();
