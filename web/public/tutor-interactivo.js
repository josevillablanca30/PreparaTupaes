(()=>{
 const transfer={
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
 const labs={
  experimento:{title:'Diseña una comparación',body:`
   <p>Quieres estudiar el efecto del agua. La maceta de referencia recibe <b>40 mL y 4 horas de luz</b>. Ajusta la segunda maceta.</p>
   <label class="lab-control">Agua (mL)<input data-water type="range" min="20" max="80" step="10" value="40"><span data-water-value>40</span></label>
   <label class="lab-control">Luz (horas)<input data-light type="range" min="2" max="8" value="4"><span data-light-value>4</span></label>
   <button type="button" data-compare>Comparar montajes</button><output data-lab-result aria-live="polite"></output>`},
  pendiente:{title:'Mueve la recta',body:`
   <p>Cambia la pendiente. Sigue el punto morado para ver cuánto sube o baja y cuando x aumenta una unidad.</p>
   <label class="lab-control">Pendiente<input data-slope type="range" min="-3" max="3" value="1"><span data-slope-value>1</span></label>
   <svg class="lab-plot" viewBox="0 0 240 160" role="img" aria-label="Recta de pendiente 1">
    <path d="M24 80h192M120 10v140" stroke="#a596b4" fill="none"/><path data-line d="M96 104L144 56" stroke="#ffd76b" stroke-width="4"/>
    <circle cx="120" cy="80" r="5" fill="white"/><circle data-dot cx="144" cy="56" r="6" fill="#e8b5ff"/>
    <text x="215" y="98" fill="#fff">x</text><text x="103" y="21" fill="#fff">y</text>
   </svg><output data-lab-result aria-live="polite">Por cada unidad a la derecha, y sube 1.</output>`},
  evidencia:{title:'Marca la pista del texto',body:`
   <p>¿Qué oración permite inferir que Clara esperaba que llegara alguien?</p>
   <div class="lab-choices">
    <button type="button" data-evidence="0" aria-pressed="false">La sala estaba vacía.</button>
    <button type="button" data-evidence="1" aria-pressed="false">Cada vez que crujía la puerta, Clara levantaba la vista y acercaba una segunda silla.</button>
    <button type="button" data-evidence="2" aria-pressed="false">Afuera, oscurecía temprano.</button>
   </div><output data-lab-result aria-live="polite"></output>`}
 };
 function renderLab(id){
  const lab=labs[id],task=transfer[id];
  if(!lab)return '';
  return `<section class="interactive-tutor" data-lab="${id}"><h2>${lab.title}</h2>${lab.body}
   <details><summary>Comprueba lo aprendido con otro caso</summary><p>${task.ask}</p>
   <div class="lab-choices">${task.options.map((option,i)=>`<button type="button" data-transfer="${i}" aria-pressed="false">${option}</button>`).join('')}</div>
   <output data-transfer-result aria-live="polite"></output></details></section>`;
 }
 function labFor(q){
  const name=String(q?.concept||'').toLowerCase(),skill=String(q?.formatSkill||'');
  if(/variable|diseño experimental|grupo de control/.test(name)||skill==='Planificar y conducir una investigación')return 'experimento';
  if(/pendiente|función (lineal|afín)|tasa de cambio/.test(name))return 'pendiente';
  if(q?.subjectKey==='Lectura')return 'evidencia';
  return '';
 }
 window.CachasteInteractiveTutor={render:q=>renderLab(labFor(q))};
 const stage=document.querySelector('#lab-main');
 document.addEventListener('input',event=>{
  const control=event.target,lab=control.closest('[data-lab]');
  if(!lab)return;
  if(control.matches('[data-water],[data-light]')){
   lab.querySelector(control.matches('[data-water]')?'[data-water-value]':'[data-light-value]').textContent=control.value;
   lab.querySelector('[data-lab-result]').textContent='';
  }
  if(control.matches('[data-slope]')){
   const n=Number(control.value);
   lab.querySelector('[data-slope-value]').textContent=n;
   lab.querySelector('[data-line]').setAttribute('d',`M96 ${80+24*n}L144 ${80-24*n}`);
   lab.querySelector('[data-dot]').setAttribute('cy',80-24*n);
   lab.querySelector('svg').setAttribute('aria-label','Recta de pendiente '+n);
   lab.querySelector('[data-lab-result]').textContent=n===0?'Por cada unidad a la derecha, y se mantiene igual.':`Por cada unidad a la derecha, y ${n>0?'sube':'baja'} ${Math.abs(n)}.`;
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
   const water=Number(lab.querySelector('[data-water]').value)!==40;
   const light=Number(lab.querySelector('[data-light]').value)!==4;
   const message=water&&!light?'Aislaste el agua. Cambia la cantidad y mantienes la luz.' :
    water&&light?'Cambiaste agua y luz. Si ves una diferencia, no podrás distinguir qué factor influyó.' :
    light?'Este montaje compara la luz. Para estudiar el agua, mantén las horas de luz.':
    'Las macetas tienen las mismas condiciones. Cambia solo el agua para probar su efecto.';
   lab.querySelector('[data-lab-result]').textContent=message;
  }
  if('evidence' in button.dataset){
   for(const option of lab.querySelectorAll('[data-evidence]'))option.setAttribute('aria-pressed',String(option===button));
   lab.querySelector('[data-lab-result]').textContent=button.dataset.evidence==='1'?
    'Esa pista conecta las reacciones de Clara con la silla extra. Ambas acciones sostienen la inferencia.':
    'Esa frase describe el ambiente. Busca una acción de Clara que apunte a la llegada de otra persona.';
  }
  if('transfer' in button.dataset){
   for(const option of lab.querySelectorAll('[data-transfer]'))option.setAttribute('aria-pressed',String(option===button));
   const task=transfer[lab.dataset.lab];
   lab.querySelector('[data-transfer-result]').textContent=Number(button.dataset.transfer)===task.correct?task.answer:task.hint;
  }
 });
 if(stage)document.querySelector('[data-open-lab]').click();
})();
