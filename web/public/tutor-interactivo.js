(()=>{
 const transfer={
  ciclo:{
   ask:'Un aspersor repite su recorrido cada 10 segundos. Pasa por el extremo izquierdo a los 7 segundos. ¿Cuándo vuelve por primera vez a ese extremo?',
   options:['A los 10 segundos','A los 14 segundos','A los 17 segundos'],correct:2,
   answer:'El extremo vuelve en la misma fase del ciclo. Suma el período al tiempo que leíste: 7 + 10 = 17 s.',
   hint:'¿En qué segundo del ciclo están los 7 s? Busca ese mismo momento en el próximo ciclo.'
  },
  experimento:{
   ask:'Dos macetas tienen el mismo tipo de planta, luz y tierra. Una recibe 50 mL y la otra 80 mL de agua. ¿Qué factor permite comparar el montaje?',
   options:['El tipo de tierra','La cantidad de agua','La cantidad de luz'],correct:1,
   answer:'Solo cambia el agua. Por eso la comparación permite estudiar su efecto bajo esas condiciones.',
   hint:'Mira qué condición cambia entre las dos macetas.'
  },
  pendiente:{
   ask:'En otro gráfico, por cada dos unidades que aumenta x, el valor de y baja seis. ¿Cuál es la pendiente?',
   options:['−3','3','−6'],correct:0,
   answer:'Pendiente = cambio vertical / cambio horizontal = −6 / 2 = −3.',
   hint:'Divide el cambio de y por el de x y conserva el signo.'
  },
  evidencia:{
   ask:'En otro relato, Elisa guardó su discurso al ver salir a su abuela de la sala. ¿Qué conclusión permite ese fragmento?',
   options:['La abuela había escrito el discurso.','Elisa decidió guardarlo después de ver salir a su abuela.','La abuela desaprobó el discurso.'],correct:1,
   answer:'El orden de las acciones está en el pasaje. El fragmento no revela qué pensó la abuela.',
   hint:'Separa la acción que sí cuenta el texto de las explicaciones que tendrías que suponer.'
  }
 };
 const plant=(name,editable)=>`<div class="lab-pod">
  <small>${name}</small>
  <svg class="lab-plant" viewBox="0 0 90 96" aria-hidden="true">
   <circle cx="64" cy="19" r="11" fill="#ffd771" opacity=".5" ${editable?'data-lamp':''}/>
   <path d="M45 63V39m0 9c-18 1-21-10-22-17 13-2 20 3 22 14m0 8c12 0 23-8 24-18-14 0-21 6-24 13" fill="currentColor" stroke="#c2ff91" stroke-width="2"/>
   <path d="M28 60h34l-6 23H34z" fill="#735885"/>
   <rect x="18" y="85" width="54" height="5" rx="2" fill="#62e8ff" opacity=".66" ${editable?'data-water-level':''}/>
  </svg>
  <b ${editable?'data-pod-reading':''}>40 mL · 4 h</b>
 </div>`;
 const lineGraph=`<svg class="lab-plot" viewBox="0 0 260 160" role="img" aria-label="Recta de pendiente 1">
  <path d="M34 20v120m24-120v120m24-120v120m24-120v120m24-120v120m24-120v120m24-120v120m24-120v120m24-120v120M34 32h192M34 56h192M34 80h192M34 104h192M34 128h192" stroke="#463d65" fill="none"/>
  <path d="M26 80h208m-104 66V14" stroke="#b9add4" fill="none"/>
  <path d="M130 80h24v-24" data-delta stroke="#d9bcfe" fill="none" stroke-dasharray="3 3"/>
  <path data-line d="M106 104L154 56" stroke="#75f6ef" stroke-linecap="round" stroke-width="4"/>
  <circle cx="130" cy="80" r="4" fill="white"/><circle data-dot cx="154" cy="56" r="6" fill="#e8b5ff"/>
  <text x="234" y="97" fill="#fff">x</text><text x="112" y="18" fill="#fff">y</text>
 </svg>`;
 const quotes=['La sala estaba vacía.','Cada vez que crujía la puerta, Clara levantaba la vista y acercaba una segunda silla.','Afuera, oscurecía temprano.'];
 const cycleHeights=[40,55,40,25,40,55,40,25,40];
 const cycleGraph='<svg class="lab-plot" viewBox="0 0 280 140" role="img" aria-label="Dos ciclos de un movimiento cada 12 segundos">'+
  '<path d="M28 18v100h230M143 18v100" stroke="#b9add4" fill="none"/>'+
  '<path d="M28 68l28.75 -32 28.75 32 28.75 32 28.75 -32 28.75 -32 28.75 32 28.75 32 28.75 -32" fill="none" stroke="#ffd15b" stroke-width="3"/>'+
  '<circle cx="28" cy="68" r="6" fill="#f8edff" data-cycle-dot/>'+
  '<g fill="#f8edff" font-size="13" text-anchor="middle"><text x="28" y="134">0</text><text x="143" y="134">12</text><text x="257" y="134">24 s</text></g></svg>';
 const labs={
  ciclo:{title:'Sigue un ciclo',lead:'En el laboratorio, un flotador repite el mismo movimiento cada 12 segundos. Recorre el gráfico y compara la posición a ambos lados de la línea vertical.',
   display:'<span class="lab-display-caption">Altura en función del tiempo</span>'+cycleGraph+'<div class="lab-metric" data-phase>0 s · 40 cm</div>',
   controls:'<label class="lab-control">Tiempo (s)<input data-cycle type="range" min="0" max="24" step="3" value="0"><span data-cycle-value>0</span></label>'},
  experimento:{title:'Diseña una comparación',lead:'Quieres estudiar el efecto del agua. Ajusta la segunda maceta y comprueba qué puede concluirse.',
   display:`<span class="lab-display-caption">Montajes</span><div class="lab-board">${plant('Referencia',false)}${plant('Tu montaje',true)}</div><div class="lab-metric" data-design>Condiciones iguales</div>`,
   controls:`<label class="lab-control">Agua (mL)<input data-water type="range" min="20" max="80" step="10" value="40"><span data-water-value>40</span></label>
   <label class="lab-control">Luz (horas)<input data-light type="range" min="2" max="8" value="4"><span data-light-value>4</span></label>
   <button type="button" data-compare>Comparar montajes</button>`},
  pendiente:{title:'Mueve la recta',lead:'Mueve el control y sigue el punto morado. La línea punteada mide el cambio al avanzar una unidad.',
   display:`<span class="lab-display-caption">Plano cartesiano</span>${lineGraph}<div class="lab-metric" data-equation>y = x</div>`,
   controls:`<label class="lab-control">Pendiente<input data-slope type="range" min="-3" max="3" value="1"><span data-slope-value>1</span></label>`},
  evidencia:{title:'Marca la pista del texto',lead:'Selecciona la oración que permite inferir que Clara esperaba que llegara alguien.',
   display:`<span class="lab-display-caption">Fragmento</span><blockquote class="lab-quote">${quotes.join(' ')}</blockquote>`,
   controls:`<div class="lab-choices">${quotes.map((q,i)=>`<button type="button" data-evidence="${i}" aria-pressed="false">${q}</button>`).join('')}</div>`}
 };
 function renderLab(id,{preview=false}={}){
  const lab=labs[id],task=transfer[id];
  if(!lab)return '';
  return `<section class="interactive-tutor" data-lab="${id}"><h2>${lab.title}</h2><p>${lab.lead}</p>
   ${preview?'':`<ol class="lab-progress" aria-label="Avance de esta actividad"><li data-step="experiment">Explora</li><li data-step="transfer">Aplica</li></ol>`}
   <div class="lab-instruments"><div class="lab-display">${lab.display}</div><div>${lab.controls}
    <output data-lab-result aria-live="polite">${id==='pendiente'?'Por cada unidad a la derecha, y sube 1.':''}</output></div></div>
   ${preview?'':`<details class="lab-transfer"><summary>Comprueba lo aprendido con otro caso</summary><p>${task.ask}</p>
   <div class="lab-choices">${task.options.map((option,i)=>`<button type="button" data-transfer="${i}" aria-pressed="false">${option}</button>`).join('')}</div>
   <output data-transfer-result aria-live="polite"></output></details>`}</section>`;
 }
 function labFor(q){
  const name=String(q?.concept||'').toLowerCase(),skill=String(q?.formatSkill||'');
  if(q?.subjectKey==='Ciencias'&&(/variable|diseño experimental|grupo de control/.test(name)||skill==='Planificar y conducir una investigación'))return 'experimento';
  if(q?.subjectKey==='M2'&&(/per[ií]od|trigonom[eé]tr/.test(name)||q.replacesKey==='M2:PF-M2-14'||q.id==='PF-M2-14'))return 'ciclo';
  if(/pendiente|función (lineal|afín)|tasa de cambio/.test(name))return 'pendiente';
  if(q?.subjectKey==='Lectura')return 'evidencia';
  return '';
 }
 window.CachasteInteractiveTutor={render:q=>renderLab(labFor(q))};
 const stage=document.querySelector('#lab-main');
 const demo=document.querySelector('[data-lab-preview]');
 if(demo)demo.innerHTML=renderLab('pendiente',{preview:true});
 const value=(lab,name)=>Number(lab.querySelector('[data-'+name+']').value);
 const report=(lab,key,message)=>{lab.querySelector('[data-'+key+']').textContent=message;};
 function checkpoint(lab,step,done){
  const checkpoint=lab.querySelector('[data-step="'+step+'"]');
  if(checkpoint){
   checkpoint.dataset.done=String(done);
   checkpoint.setAttribute('aria-label',checkpoint.textContent+(done?', completado':', pendiente'));
  }
 }
 document.addEventListener('input',event=>{
  const control=event.target,lab=control.closest('[data-lab]');
  if(!lab)return;
  if(control.matches('[data-water],[data-light]')){
   const water=value(lab,'water'),light=value(lab,'light');
   report(lab,'water-value',water);
   report(lab,'light-value',light);
   report(lab,'pod-reading',`${water} mL · ${light} h`);
   const differences=Number(water!==40)+Number(light!==4);
   report(lab,'design',differences===0?'Condiciones iguales':differences===1?'Una condición distinta':'Dos condiciones distintas');
   lab.querySelector('[data-water-level]').setAttribute('height',water/10);
   lab.querySelector('[data-lamp]').setAttribute('opacity',light/8);
   report(lab,'lab-result','');
  }
  if(control.matches('[data-cycle]')){
   const t=Number(control.value),height=cycleHeights[t/3],d=lab.querySelector('[data-cycle-dot]');
   d.setAttribute('cx',28+230*t/24);
   d.setAttribute('cy',68-(height-40)*32/15);
   report(lab,'cycle-value',t);
   report(lab,'phase',t+' s · '+height+' cm');
   report(lab,'lab-result',t>=12?'Compara '+t+' s con '+(t-12)+' s. En ambos instantes el flotador ocupa la misma posición dentro de su ciclo.':'Avanza 12 segundos y compara cómo se repite el movimiento.');
   checkpoint(lab,'experiment',t>=12);
  }
  if(control.matches('[data-slope]')){
   const n=Number(control.value);
   report(lab,'slope-value',n);
   report(lab,'equation',n===0?'y = 0':n===1?'y = x':n===-1?'y = −x':'y = '+n+'x');
   lab.querySelector('[data-line]').setAttribute('d',`M106 ${80+24*n}L154 ${80-24*n}`);
   lab.querySelector('[data-delta]').setAttribute('d',`M130 80h24V${80-24*n}`);
   lab.querySelector('[data-dot]').setAttribute('cy',80-24*n);
   lab.querySelector('svg').setAttribute('aria-label','Recta de pendiente '+n);
   report(lab,'lab-result',n===0?'Por cada unidad a la derecha, y se mantiene igual.':`Por cada unidad a la derecha, y ${n>0?'sube':'baja'} ${Math.abs(n)}.`);
   checkpoint(lab,'experiment',true);
  }
 });
 document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(stage&&button.dataset.openLab){
   stage.innerHTML=renderLab(button.dataset.openLab);
   for(const tab of document.querySelectorAll('[data-open-lab]'))tab.setAttribute('aria-pressed',String(tab===button));
   return;
  }
  const lab=button.closest('[data-lab]');
  if(!lab)return;
  if(button.hasAttribute('data-compare')){
   const water=value(lab,'water')!==40,light=value(lab,'light')!==4;
   const message=water&&!light?'Aislaste el agua. Cambia la cantidad y mantienes la luz.' :
    water&&light?'Cambiaste agua y luz. Si ves una diferencia, no podrás distinguir qué factor influyó.' :
    light?'Este montaje compara la luz. Para estudiar el agua, mantén las horas de luz.':
    'Las macetas tienen las mismas condiciones. Cambia solo el agua para probar su efecto.';
   report(lab,'lab-result',message);
   checkpoint(lab,'experiment',water&&!light);
  }
  if('evidence' in button.dataset){
   const selected=Number(button.dataset.evidence);
   for(const option of lab.querySelectorAll('[data-evidence]'))option.setAttribute('aria-pressed',String(option===button));
   lab.querySelector('.lab-quote').replaceChildren(...quotes.map((q,i)=>{
    const part=document.createElement(i===selected?'mark':'span');
    part.textContent=q+' ';
    return part;
   }));
   report(lab,'lab-result',selected===1?'Esa pista conecta las reacciones de Clara con la silla extra. Ambas acciones sostienen la inferencia.':
    'Esa frase describe el ambiente. Busca una acción de Clara que apunte a la llegada de otra persona.');
   checkpoint(lab,'experiment',selected===1);
  }
  if('transfer' in button.dataset){
   for(const option of lab.querySelectorAll('[data-transfer]'))option.setAttribute('aria-pressed',String(option===button));
   const task=transfer[lab.dataset.lab],correct=Number(button.dataset.transfer)===task.correct;
   report(lab,'transfer-result',correct?task.answer:task.hint);
   checkpoint(lab,'transfer',correct);
  }
 });
 if(stage){
  const subject=new URLSearchParams(location.search).get('materia');
  const preferred=subject==='lectora'?'evidencia':subject==='m2'?'ciclo':subject==='m1'?'pendiente':'experimento';
  document.querySelector('[data-open-lab="'+preferred+'"]').click();
 }
})();
