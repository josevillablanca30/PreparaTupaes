import {officialOffer,programs} from './orientacion-data.js';

const root=new URL('./orientacion-sies/',import.meta.url).href;
const pesos=new Intl.NumberFormat('es-CL',{currency:'CLP',style:'currency',maximumFractionDigits:0});
const decimals=new Intl.NumberFormat('es-CL',{maximumFractionDigits:2});
const mallasPorCodigo=new Map(programs.filter(p=>p.code).map(p=>[p.code,p]));
const neutral='Sin dato publicado';
const searchText=value=>String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const escape=value=>String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const affinity={
 ensenar:['Educación'],tecnologia:['Tecnología','Ciencias Básicas'],crear:['Arte y Arquitectura','Humanidades'],
 salud:['Salud','Ciencias Básicas'],personas:['Ciencias Sociales','Salud'],argumentar:['Derecho','Humanidades'],
 gestionar:['Administración y Comercio'],naturaleza:['Agropecuaria','Ciencias Básicas'],
 tecnico:['Tecnología','Agropecuaria']
};
let request;
async function json(url){
 const response=await fetch(root+url);
 if(!response.ok)throw Error('CATALOG_UNAVAILABLE');
 return response.json();
}

export function loadNational(){
 if(!request)request=(async()=>{
  const meta=await json('indice.json');
  const chunks=await Promise.all(Array.from({length:meta.shards},(_,i)=>json('oferta-'+String(i).padStart(2,'0')+'.json')));
  const terms=meta.strings;
  const rows=chunks.flat().map(row=>{
   const [id,name,group,school,type,region,comuna,campus,area,mode,schedule,plan,title,level,requirement,demre,regime,duration,semesterOne,semesterTwo,units,enrollment,tuition,page]=row.map((value,i)=>i>0&&i<15?terms[value]:value);
   return {id:'sies-'+id,name,group,school,type,region,comuna,campus,area,mode,schedule,plan,title,level,requirement,demre,regime,duration,semesterOne,semesterTwo,units,enrollment,tuition,page,
    search:searchText([name,group,school,comuna].filter(Boolean).join(' '))};
  });
  if(rows.length!==meta.offers)throw Error('CATALOG_INCOMPLETE');
  return {meta,rows,byId:new Map(rows.map(row=>[row.id,row]))};
 })().catch(error=>{request=null;throw error;});
 return request;
}

export function topAreas(profile){
 return [...new Set((profile||[]).filter(area=>area.score>=1.25).slice(0,2).flatMap(area=>affinity[area.id]||[]))];
}

export function matchingRows(catalog,filters,profile){
 const terms=searchText(filters.search).trim().split(/\s+/).filter(Boolean);
 const suggested=new Set(topAreas(profile));
 return catalog.rows.filter(row=>(!filters.region||row.region===filters.region)&&
  (!filters.type||row.type===filters.type)&&(!filters.area||row.area===filters.area)&&
  (!filters.affinity||suggested.has(row.area))&&terms.every(term=>row.search.includes(term)));
}

const location=row=>[row.comuna,row.region].filter(Boolean).join(' · ');
const duration=row=>row.duration?row.duration+' '+({1:'semestres',2:'trimestres',3:'años',4:'bimestres'}[row.regime]||'períodos'):neutral;
function cost(amount,units){
 if(!Number.isFinite(amount)||amount<=0)return neutral;
 if(units==='Monto en Pesos')return pesos.format(amount)+' CLP';
 if(units==='Monto en UF')return decimals.format(amount)+' UF';
 return neutral;
}
const choice=(label,name,list,current,all="Todas")=>`<div><label for="voc-national-${name}">${label}</label><select id="voc-national-${name}" name="${name}"><option value="">${all}</option>${list.map(item=>`<option value="${escape(item)}" ${item===current?'selected':''}>${escape(item)}</option>`).join('')}</select></div>`;

export function nationalCard(row,{selected=null,saved}){
 const active=saved.has(row.id);
 const malla=mallasPorCodigo.get(String(row.demre));
 return `<article class="voc-card">
  <p class="voc-campus">${escape(location(row))}</p><h3>${escape(row.name)}</h3>
  <p><strong>${escape(row.school)}</strong><br>${escape(row.campus)} · ${escape(row.mode)} · ${escape(row.schedule)}</p>
  <dl class="voc-facts">
   <div><dt>Tipo de formación</dt><dd>${escape(row.level)} · ${escape(row.plan)}</dd></div>
   <div><dt>Duración formal</dt><dd>${escape(duration(row))}</dd></div>
   <div><dt>Arancel anual 2026</dt><dd>${escape(cost(row.tuition,row.units))}</dd></div>
   <div><dt>Matrícula 2026</dt><dd>${escape(cost(row.enrollment,row.units))}</dd></div>
  </dl>
  ${malla?`<details class="voc-details"><summary>Ver enfoque formativo revisado</summary><p>${escape(malla.focus)}</p><p>${escape(malla.examples)}</p><a href="${malla.source}" target="_blank" rel="noopener noreferrer">Malla y ficha institucional ↗</a></details>`:''}
  <details class="voc-details"><summary>Ver título, ingreso y fuente</summary>
   <p><strong>Título:</strong> ${escape(row.title||neutral)}<br><strong>Ingreso informado al SIES:</strong> ${escape(row.requirement||neutral)}</p>
   ${row.page?`<a href="${officialOffer}#page=${row.page}" target="_blank" rel="noopener noreferrer">DEMRE 2027 · Código ${row.demre} ↗</a>`:'<a href="https://acceso.mineduc.cl/" target="_blank" rel="noopener noreferrer">Consultar vías de admisión ↗</a>'}
   <p class="voc-note">Fuente de esta ficha: SIES / Mi Futuro, Oferta Académica 2026.</p>
  </details>
  <div class="voc-actions">
   ${row.page?`<a href="./ruta-paes.html?codigo=${row.demre}">Pruebas y puntajes</a>`:''}
   ${selected?`<label class="voc-compare"><input type="checkbox" value="${escape(row.id)}" data-national-compare ${selected.has(row.id)?'checked':''}> Comparar<span class="visually-hidden"> ${escape(row.name)} · ${escape(row.school)} · ${escape(row.campus)}</span></label>`:''}
   <button data-save="${escape(row.id)}" aria-pressed="${active}">${active?'Quitar de mi lista':'Guardar en mi lista'}</button>
  </div>
 </article>`;
}

export function nationalView(catalog,filters,profile,offset,selected,saved){
 const matches=matchingRows(catalog,filters,profile);
 const compared=[...selected].map(id=>catalog.byId.get(id)).filter(Boolean);
 const areas=topAreas(profile);
 const advanced=[filters.type,filters.area,filters.affinity?'Afines a mi perfil':''].filter(Boolean);
 const active=[filters.search,filters.region,...advanced].filter(Boolean);
 const count=n=>n.toLocaleString('es-CL');
 const pageSize=12;
 return `<section class="voc-panel">
  <h2 tabindex="-1">Explora carreras en todo Chile</h2>
  <p>${count(catalog.meta.offers)} ofertas de pregrado en ${catalog.meta.regions.length} regiones. Incluye universidades, IP, CFT y otras instituciones de la base oficial.</p>
  <form id="voc-national-form" class="voc-search">
   <div class="voc-search-main">
    <div><label for="voc-national-search">Busca por carrera, institución o comuna</label>
    <input type="search" name="search" id="voc-national-search" value="${escape(filters.search)}" maxlength="100" placeholder="Ej. Enfermería, Duoc o Valdivia"></div>
    ${choice('Región','region',catalog.meta.regions,filters.region,'Todo Chile')}
    <button class="voc-primary" type="submit">Buscar programas</button>
   </div>
   <details class="voc-search-more">
    <summary>Más filtros${advanced.length?' · '+advanced.length+' activos':''}</summary>
    <div class="voc-controls">${choice('Institución','type',catalog.meta.types,filters.type,'Todas las instituciones')}${choice('Área','area',catalog.meta.areas,filters.area,'Todas las áreas')}</div>
    ${areas.length?`<label class="voc-compare"><input type="checkbox" name="affinity" ${filters.affinity?'checked':''}> Mostrar áreas afines a mi perfil</label><p class="voc-note">${areas.map(escape).join(' · ')}</p>`:''}
    <button class="voc-primary" type="submit">Aplicar filtros</button>
   </details>
   ${active.length?`<div class="voc-search-active"><ul aria-label="Filtros aplicados">${active.map(item=>`<li>${escape(item)}</li>`).join('')}</ul><button type="button" data-task="national-reset">Limpiar filtros</button></div>`:''}
  </form>
  <p class="voc-note">Oferta y valores informados para 2026. Revisa la convocatoria vigente de cada institución. <a href="${catalog.meta.source}" target="_blank" rel="noopener noreferrer">Fuente SIES / Mi Futuro ↗</a></p>
  <section tabindex="-1" id="voc-national-compare" aria-label="Comparación nacional">
   ${compared.length===2?comparison(compared):''}
   ${compared.length?`<p class="voc-note">${compared.length} de 2 seleccionados. <button type="button" data-task="national-clear">Quitar selección</button></p>`:''}
  </section>
  <h3 id="voc-national-results" tabindex="-1">${count(matches.length)} ${matches.length===1?'oferta':'ofertas'}</h3>
  ${matches.length?'<p class="voc-note">Selecciona dos programas para comparar sede, duración y costos.</p>':'<p>Prueba otro nombre de carrera o ajusta los filtros.</p>'}
  <div class="voc-programs">${matches.slice(offset,offset+pageSize).map(row=>nationalCard(row,{selected,saved})).join('')}</div>
  <div class="voc-actions">
   ${offset>0?`<button type="button" data-national-page="${offset-pageSize}">Anterior</button>`:''}
   ${matches.length>offset+pageSize?`<button type="button" data-national-page="${offset+pageSize}">Siguiente</button>`:''}
  </div>
 </section>`;
}

function comparison(rows){
 const fields=[
  ['Institución',row=>row.school],['Sede',location],['Modalidad y jornada',row=>row.mode+' · '+row.schedule],
  ['Duración formal',duration],['Arancel anual 2026',row=>cost(row.tuition,row.units)],
  ['Matrícula 2026',row=>cost(row.enrollment,row.units)],['Título informado',row=>row.title||neutral]
 ];
 return `<div class="voc-comparison"><h3>Comparación lado a lado</h3><table><thead><tr>
  <th scope="col">Criterio</th>${rows.map(row=>`<th scope="col">${escape(row.name)}</th>`).join('')}</tr></thead>
  <tbody>${fields.map(([label,extract])=>`<tr><th scope="row">${label}</th>${rows.map(row=>`<td>${escape(extract(row))}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <p class="voc-note">Compara datos informados por cada institución. Usa las fichas oficiales para revisar las mallas y prácticas de cada programa.</p></div>`;
}
