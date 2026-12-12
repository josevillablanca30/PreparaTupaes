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
   <path d="M20 14h50M24 18l-13 41m55-41 13 41M45 18v31" stroke="#f9bdff" opacity=".5" ${editable?'data-lamp':''}/>
   <g class="lab-growth" data-growth>
    <path d="M45 63V39m0 9c-18 1-21-10-22-17 13-2 20 3 22 14m0 8c12 0 23-8 24-18-14 0-21 6-24 13" fill="currentColor" stroke="#cbffad" stroke-width="2"/>
   </g>
   <path d="M28 60h34l-6 23H34z" fill="#735885"/>
   <rect x="18" y="85" width="54" height="5" rx="2" fill="#62e8ff" opacity=".66" ${editable?'data-water-level':''}/>
  </svg>
  <b ${editable?'data-pod-reading':''}>40 mL · 4 h</b>
  <p class="lab-growth-reading"><strong data-growth-value>2,0</strong> cm promedio</p>
 </div>`;
 const centimeters=n=>n.toLocaleString('es-CL',{minimumFractionDigits:1,maximumFractionDigits:1});
 // Illustrative model. The two chambers start with the same three seedlings.
 function simulatedPlants(day,water,light){
  const dailyGrowth=.55+water/160+light/16;
  return [-.2,0,.2].map(start=>2+start+day*dailyGrowth);
 }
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
  experimento:{title:'¿El agua hizo la diferencia?',lead:'Tienes dos cámaras con las mismas semillas. Cambia las condiciones de una y averigua qué explica el crecimiento.',
   display:`<div class="lab-chamber-head"><span>Invernadero simulado</span><strong data-day-label>Día 0 de 7</strong></div>
   <div class="lab-board">${plant('Referencia',false)}${plant('Tu cámara',true)}</div>
   <div class="lab-metric" data-design>Condiciones iguales</div>
   <div class="lab-day" data-simulation hidden>
    <label class="lab-control">Día de medición <input data-day type="range" min="0" max="7" value="7"><span data-day-value>7</span></label>
    <details><summary>Ver las tres alturas por cámara</summary>
     <table><caption>Altura de cada planta (cm)</caption><thead><tr><th scope="col">Planta</th><th scope="col">Referencia</th><th scope="col">Tu cámara</th></tr></thead><tbody>
     ${[1,2,3].map(n=>`<tr><th scope="row">${n}</th><td data-measure-ref></td><td data-measure-test></td></tr>`).join('')}
     </tbody></table></details>
   </div>`,
   controls:`<label class="lab-control">Agua (mL)<input data-water type="range" min="20" max="80" step="10" value="40"><span data-water-value>40</span></label>
   <label class="lab-control">Luz (horas)<input data-light type="range" min="2" max="8" value="4"><span data-light-value>4</span></label>
   <button type="button" data-compare>Comparar montajes<span>Simular 7 días de crecimiento</span></button>`},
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
  const material=`<section class="interactive-tutor" data-lab="${id}"><h2>${lab.title}</h2><p>${lab.lead}</p>
   ${preview?'':`<ol class="lab-progress" aria-label="Avance de esta actividad"><li data-step="experiment">Explora</li><li data-step="transfer">Aplica</li></ol>`}
   <div class="lab-instruments"><div class="lab-display">${lab.display}</div><div>${lab.controls}
    <output data-lab-result aria-live="polite">${id==='pendiente'?'Por cada unidad a la derecha, y sube 1.':''}</output></div></div>
   ${preview?'':`<details class="lab-transfer"><summary>Comprueba lo aprendido con otro caso</summary><p>${task.ask}</p>
   <div class="lab-choices">${task.options.map((option,i)=>`<button type="button" data-transfer="${i}" aria-pressed="false">${option}</button>`).join('')}</div>
   <output data-transfer-result aria-live="polite"></output></details>`}</section>`;
  return id==='ciclo'&&!preview?'<cachaste-wave-lab></cachaste-wave-lab><details class="wave-more"><summary>Ver la explicación guiada</summary>'+material+'</details>':material;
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
 const nextTitle=document.querySelector('#lab-next-title');
 stage?.addEventListener('cachaste:lab-complete',()=>{if(nextTitle)nextTitle.textContent='¡Cachaste! Sigue con tu práctica';});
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
 function showGrowth(lab,day){
  const values=[simulatedPlants(day,40,4),simulatedPlants(day,value(lab,'water'),value(lab,'light'))];
  report(lab,'day-label',`Día ${day} de 7`);
  report(lab,'day-value',day);
  for(const [i,pod] of [...lab.querySelectorAll('.lab-pod')].entries()){
   const heights=values[i],mean=heights.reduce((sum,cm)=>sum+cm,0)/heights.length;
   report(pod,'growth-value',centimeters(mean));
   pod.querySelector('[data-growth]').setAttribute('transform',`translate(0 61) scale(1 ${.68+mean/12}) translate(0 -61)`);
   lab.querySelectorAll(i===0?'[data-measure-ref]':'[data-measure-test]').forEach((cell,j)=>{cell.textContent=centimeters(heights[j]);});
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
   showGrowth(lab,0);
   lab.querySelector('[data-simulation]').hidden=true;
   checkpoint(lab,'experiment',false);
   report(lab,'lab-result','');
  }
  if(control.matches('[data-day]'))showGrowth(lab,Number(control.value));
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
   if(nextTitle)nextTitle.textContent='Sigue practicando a tu ritmo';
   for(const tab of document.querySelectorAll('[data-open-lab]'))tab.setAttribute('aria-pressed',String(tab===button));
   return;
  }
  const lab=button.closest('[data-lab]');
  if(!lab)return;
  if(button.hasAttribute('data-compare')){
   lab.querySelector('[data-day]').value='7';
   showGrowth(lab,7);
   lab.querySelector('[data-simulation]').hidden=false;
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
   if(stage?.contains(lab)&&nextTitle)nextTitle.textContent=correct?'¡Cachaste! Sigue con tu práctica':'Sigue practicando a tu ritmo';
  }
 });
 if(stage){
  const subject=new URLSearchParams(location.search).get('materia');
  const preferred=subject==='lectora'?'evidencia':subject==='m2'?'ciclo':subject==='m1'?'pendiente':'experimento';
  document.querySelector('[data-open-lab="'+preferred+'"]').click();
 }
})();

class CachasteWaveLab extends HTMLElement{
 connectedCallback(){
  if(this.firstElementChild)return;
  const format=n=>n.toLocaleString('es-CL',{maximumFractionDigits:1});
  const cases=[{period:12,limit:30,checkpoint:16,amplitude:15},{period:8,limit:24,checkpoint:10,amplitude:11}];
  const height=(time,model)=>40+model.amplitude*Math.cos(2*Math.PI*(time-model.period/4)/model.period);
  const isCrest=(time,model)=>Math.abs((time-model.period/4)%model.period)<.01;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let variant=0,time=0,marks=[],prediction=null,frame=0,playing=false,start=0,base=0;
  this.classList.add('wave-lab');
  this.innerHTML=`
   <header class="wave-head"><div><p class="wave-tag">Matemática M2 · Funciones periódicas</p>
    <h2>Misión: sigue la ola</h2>
    <p>En un estanque de pruebas, quieres programar un sensor para que registre la boya justo en su punto más alto.</p></div>
    <img class="wave-cat" src="assets/landing-cat-rank-cutout.png" alt="" width="408" height="278"></header>
   <div class="wave-instrument">
    <canvas aria-hidden="true" width="800" height="440"></canvas>
    <div class="wave-readout"><span>Tiempo <strong data-wave-time></strong></span><span>Altura <strong data-wave-height></strong></span></div>
   </div>
   <div class="wave-transport">
    <button type="button" data-wave-play>Reproducir</button>
    <button type="button" data-wave-next>Avanzar 1 s</button>
    <label>Recorrer el registro <input type="range" min="0" max="30" step="1" value="0" data-wave-scrub></label>
   </div>
   <div class="wave-work">
    <section><h3>Encuentra cuánto dura el ciclo</h3>
     <p>Detén la boya cuando esté arriba. Marca dos crestas seguidas y compara sus tiempos.</p>
     <div class="wave-buttons"><button type="button" data-wave-mark>Marcar cresta</button><button type="button" data-wave-clear>Borrar marcas</button></div>
     <p data-wave-marks>No hay marcas todavía.</p></section>
    <form><h3>Programa el sensor</h3>
     <p data-wave-prompt></p>
     <label>Segundo de captura <input name="prediction" type="number" min="0" max="30" inputmode="numeric" required></label>
     <button type="submit">Probar mi predicción</button>
    </form>
   </div>
   <p role="status" class="wave-coach" data-wave-coach>Gatito Sabio: mira cómo sube y baja la boya. Cuando te detengas en una cresta, anota el tiempo.</p>
   <button type="button" data-wave-transfer hidden>Probar con otro oleaje ↗</button>`;
  const find=selector=>this.querySelector(selector);
  const canvas=find('canvas'),ctx=canvas.getContext('2d');
  const scrub=find('[data-wave-scrub]'),play=find('[data-wave-play]');
  const predictionInput=find('[name="prediction"]'),transfer=find('[data-wave-transfer]');
  const coach=text=>{find('[data-wave-coach]').textContent='Gatito Sabio: '+text;};
  const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;playing=false;play.textContent='Reproducir';};
  this.stopWave=stop;
  const draw=()=>{
   const model=cases[variant],v=height(time,model);
   find('[data-wave-time]').textContent=format(time)+' s';
   find('[data-wave-height]').textContent=format(v)+' cm';
   scrub.value=String(Math.round(time));
   scrub.setAttribute('aria-valuetext',format(time)+' segundos, altura '+format(v)+' centímetros');
   if(!ctx)return;
   const w=canvas.width,h=canvas.height;
   ctx.clearRect(0,0,w,h);
   const sky=ctx.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,'#40245f');sky.addColorStop(.54,'#281742');sky.addColorStop(1,'#191028');
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   // The moving buoy, water and sensor trace all use the same model.
   const top=34,floor=232,waterY=value=>floor-value*3;
   const buoyX=236,by=waterY(v);
   ctx.beginPath();ctx.moveTo(25,by);
   for(let x=25;x<=775;x+=3)ctx.lineTo(x,waterY(height(time+(x-buoyX)/150,model)));
   ctx.lineTo(775,floor);ctx.lineTo(25,floor);ctx.closePath();
   const water=ctx.createLinearGradient(0,58,0,floor);
   water.addColorStop(0,'#975ddb');water.addColorStop(1,'#563184');
   ctx.fillStyle=water;ctx.fill();
   ctx.strokeStyle='#d9baff';ctx.lineWidth=2;ctx.stroke();
   ctx.fillStyle='#ffd15b';
   ctx.beginPath();ctx.ellipse(buoyX,by-5,19,9,0,0,Math.PI*2);ctx.fill();
   ctx.fillRect(buoyX-2,by-33,4,25);
   ctx.fillStyle='#fff3d2';ctx.fillRect(buoyX+2,by-32,13,8);
   ctx.font='29px system-ui';ctx.textAlign='left';ctx.fillText('Boya',buoyX-22,top);
   ctx.strokeStyle='#fff3d2aa';ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(buoyX,by+12);ctx.lineTo(buoyX,floor);ctx.stroke();ctx.setLineDash([]);
   const left=75,right=733,low=390,high=266,px=t=>left+(right-left)*t/model.limit,py=y=>low-(y-22)*(low-high)/36;
   ctx.fillStyle='#1b1029';ctx.fillRect(left,high,right-left,low-high);
   ctx.font='29px system-ui';ctx.fillStyle='#e8d5fa';ctx.textAlign='left';
   ctx.fillText('Altura registrada (cm)',left,high-11);
   ctx.textAlign='right';ctx.strokeStyle='#785a90';ctx.lineWidth=1;
   for(const n of [25,40,55]){const p=py(n);ctx.beginPath();ctx.moveTo(left,p);ctx.lineTo(right,p);ctx.stroke();ctx.fillText(String(n),left-8,p+6);}
   ctx.textAlign='center';
   for(let j=0;j<=4;j++){const t=j*model.limit/4;ctx.fillText(format(t)+' s',px(t),low+25);}
   const lineEnd=Math.max(time,...marks,0);
   ctx.beginPath();ctx.moveTo(px(0),py(height(0,model)));
   for(let t=.10;t<lineEnd;t+=.10)ctx.lineTo(px(t),py(height(t,model)));
   ctx.lineTo(px(lineEnd),py(height(lineEnd,model)));ctx.strokeStyle='#be91f7';ctx.lineWidth=3;ctx.stroke();
   if(prediction!==null){
    ctx.strokeStyle='#ffd15b';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(px(prediction),high);ctx.lineTo(px(prediction),low);ctx.stroke();ctx.setLineDash([]);
   }
   for(const t of [...marks,time]){
    ctx.fillStyle='#ffd15b';ctx.beginPath();ctx.arc(px(t),py(height(t,model)),6,0,Math.PI*2);ctx.fill();
   }
  };
  const setTime=t=>{time=Math.min(cases[variant].limit,Math.max(0,t));draw();};
  const describe=()=>{
   const m=cases[variant];
   scrub.max=String(m.limit);predictionInput.max=String(m.limit);
   find('[data-wave-prompt]').textContent='¿En qué segundo registrarías la primera cresta después de los '+m.checkpoint+' s?';
  };
  const markText=()=>{
   const sorted=[...marks].sort((a,b)=>a-b);
   const seconds=sorted.length===2?sorted[1]-sorted[0]:null;
   find('[data-wave-marks]').textContent=seconds!==null?'Crestas en '+sorted.join(' s y ')+' s. Diferencia: '+seconds+' s.':
    sorted.length?'Primera cresta: '+sorted[0]+' s.':'No hay marcas todavía.';
   return seconds;
  };
  const tick=stamp=>{
   if(!playing||!this.isConnected){stop();return;}
   if(start===0)start=stamp;
   setTime(base+(stamp-start)/1000*3);
   if(time>=cases[variant].limit)stop();else frame=requestAnimationFrame(tick);
  };
  play.addEventListener('click',()=>{
   if(reduce.matches){stop();setTime(time>=cases[variant].limit?0:Math.floor(time)+1);return;}
   if(playing){stop();return;}
   if(time>=cases[variant].limit)setTime(0);
   base=time;start=0;playing=true;play.textContent='Pausar';
   frame=requestAnimationFrame(tick);
  });
  scrub.addEventListener('input',()=>{stop();setTime(Number(scrub.value));});
  find('[data-wave-next]').addEventListener('click',()=>{stop();setTime(Math.floor(time)+1);});
  find('[data-wave-mark]').addEventListener('click',()=>{
   stop();
   const selected=Math.round(time);
   setTime(selected);
   if(!isCrest(selected,cases[variant])){coach('A ese segundo aún puedes buscar una altura mayor. Recorre los instantes vecinos y vuelve a marcar.');return;}
   if(marks.includes(selected)){coach('Ya guardaste esa cresta. Busca la siguiente.');return;}
   marks=[...marks.slice(-1),selected];draw();
   const gap=markText();
   coach(gap===null?'Guardaste una cresta. Busca la siguiente.':gap===cases[variant].period?
    'La diferencia entre crestas consecutivas es el período. Usa ese salto para programar una captura.':
    'Entre estas dos marcas hay más de una vuelta. Marca crestas consecutivas para encontrar el período.');
  });
  find('[data-wave-clear]').addEventListener('click',()=>{marks=[];markText();draw();coach('Puedes registrar dos crestas nuevas.');});
  find('form').addEventListener('submit',event=>{
   event.preventDefault();stop();
   const guess=predictionInput.valueAsNumber,m=cases[variant];
   if(!Number.isInteger(guess))return;
   prediction=guess;setTime(guess);
   const first=m.period/4;
   const target=first+(Math.floor((m.checkpoint-first)/m.period)+1)*m.period;
   if(guess===target){
    coach('¡Cachaste! El sensor cae en la primera cresta posterior al límite. Desde la cresta de '+first+' s, saltas de '+m.period+' en '+m.period+' segundos.');
    if(variant===0)transfer.hidden=false;
    else this.dispatchEvent(new Event('cachaste:lab-complete',{bubbles:true}));
   }else if(guess<=m.checkpoint){
    coach('La captura tiene que ocurrir después de '+m.checkpoint+' s. Busca la siguiente cresta a partir de ahí.');
   }else if(isCrest(guess,m)){
    coach('La boya sí está arriba ahí. Hay una cresta anterior que también queda después de '+m.checkpoint+' s. Retrocede un período.');
   }else{
    coach('Mira el registro en el segundo que elegiste. La boya está a '+format(height(guess,m))+' cm. Usa una cresta que ya mediste y súmale períodos hasta pasar el límite.');
   }
  });
  transfer.addEventListener('click',()=>{
   stop();variant=1;marks=[];prediction=null;predictionInput.value='';transfer.hidden=true;
   describe();markText();setTime(0);
   coach('Cambió el oleaje. Mide de nuevo el período antes de programar el sensor.');
   scrub.focus();
  });
  describe();draw();
 }
 disconnectedCallback(){this.stopWave?.();}
}
if(!customElements.get('cachaste-wave-lab'))customElements.define('cachaste-wave-lab',CachasteWaveLab);
