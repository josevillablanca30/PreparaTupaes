import cards from './radar-paes-data.js';

const page = document.body;
const navigation = document.querySelector('.radar-subjects');
const article = document.querySelector('.radar-card');
const query = new URLSearchParams(location.search);
const capture = query.get('vista') === 'video';
const current = cards.find(card => card.key === query.get('materia')) || cards[0];
page.classList.toggle('radar-video',capture);
const route=query.get('ruta');
if(!capture&&/^\d{5}$/.test(route||'')){
 const link=document.querySelector('.radar-back');
 link.href='./ruta-paes.html?codigo='+route;
 link.textContent='Volver a mi ruta PAES';
}
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);

function table(headers,rows) {
 return '<table><thead><tr>'+headers.map(label=>'<th scope="col">'+escape(label)+'</th>').join('')+
  '</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+escape(row[0])+'</th>'+row.slice(1).map(value=>'<td>'+escape(value)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}

function installGraph(visual) {
 const canvas=article.querySelector('canvas'), context=canvas.getContext('2d');
 const slider=article.querySelector('[type=range]');
 const output=article.querySelector('output');
 const signal=getComputedStyle(canvas).getPropertyValue('--signal').trim();
 function draw() {
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height||!context)return;
  const resolution=Math.min(devicePixelRatio,3);
  canvas.width=Math.round(width*resolution);
  canvas.height=Math.round(height*resolution);
  context.setTransform(resolution,0,0,resolution,0,0);
  const left=38,right=width-18,top=10,bottom=height-38;
  const step=15,min=10,max=70;
  const x=i=>left+(right-left)*i/(visual.labels.length-1);
  const y=value=>bottom-(bottom-top)*(value-min)/(max-min);
  context.font='600 12px system-ui';
  context.textAlign='right';
  context.textBaseline='middle';
  for(let value=min;value<=max;value+=step){
   context.strokeStyle='#604476';
   context.beginPath();context.moveTo(left,y(value));context.lineTo(right,y(value));context.stroke();
   context.fillStyle='#f2dff9';
   context.fillText(value,left-8,y(value));
  }
  context.textAlign='center';
  for(let i=0;i<visual.labels.length;i++){
   context.strokeStyle='#604476';
   context.beginPath();context.moveTo(x(i),top);context.lineTo(x(i),bottom);context.stroke();
   context.fillStyle='#f2dff9';
   context.fillText(visual.labels[i],x(i),bottom+13);
  }
  context.fillText(visual.xTitle,(left+right)/2,height-7);
  context.lineWidth=2.5;
  context.strokeStyle=signal;
  context.beginPath();
  visual.values.forEach((value,i)=>i===0?context.moveTo(x(i),y(value)):context.lineTo(x(i),y(value)));
  context.stroke();
  visual.values.forEach((value,i)=>{
   const marked=slider && i===Number(slider.value);
   context.fillStyle=marked?'#fff5ff':signal;
   context.beginPath();context.arc(x(i),y(value),marked?6:3.6,0,Math.PI*2);context.fill();
  });
 }
 slider?.addEventListener('input',()=>{
  const i=Number(slider.value);
  output.textContent=visual.labels[i]+' s · '+visual.values[i]+' cm';
  slider.setAttribute('aria-valuetext',output.textContent);
  draw();
 });
 const observer=new ResizeObserver(draw);
 observer.observe(canvas);
 return ()=>observer.disconnect();
}

let cleanup=()=>{};
function show(card) {
 cleanup();
 page.dataset.subject=card.key;
 for(const input of navigation.querySelectorAll('input'))input.checked=input.value===card.key;
 const {visual}=card;
 const isGraph=visual.type==='line';
 const columnControls=visual.headers?.slice(1).map((label,index)=>
  '<button type="button" data-column="'+(index+1)+'" aria-pressed="false">'+escape(label)+'</button>').join('');
 article.innerHTML=
  '<div class="radar-card-top"><span>'+escape(card.subject)+'</span><span>Estímulo PAES</span></div>'+
  '<p class="radar-context">'+escape(card.context)+'</p>'+
  '<figure><figcaption>'+escape(visual.caption)+'</figcaption>'+
  (isGraph?'<span class="radar-axis-title" aria-hidden="true">'+escape(visual.yTitle)+'</span><canvas role="img" aria-label="Gráfico de altura contra tiempo. Los datos están disponibles en la tabla."></canvas>'+
   (capture?'':'<div class="radar-graph-tools"><label>Explorar el tiempo <input type="range" min="0" max="'+(visual.labels.length-1)+'" value="0" aria-valuetext="'+escape(visual.labels[0])+' s · '+escape(visual.values[0])+' cm"></label><output>'+escape(visual.labels[0])+' s · '+escape(visual.values[0])+' cm</output></div>'+
    '<details><summary>Ver datos del gráfico</summary>'+table(['Tiempo (s)','Altura (cm)'],visual.labels.map((label,i)=>[label,visual.values[i]]))+'</details>'):
   visual.type==='text'?'<div class="radar-reading">'+visual.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'</div>':
   '<div class="radar-table">'+table(visual.headers,visual.rows)+'</div>'+
    (capture?'':'<div class="radar-columns" role="group" aria-label="Resaltar una columna">'+columnControls+'</div>'))+
  '</figure><h2 id="radar-question">'+escape(card.question)+'</h2>'+
  (capture?'<p class="radar-comment"><strong>Cuéntanos cómo lo resolverías.</strong></p>':'');
 cleanup=isGraph?installGraph(visual):()=>{};
}

if (!capture) {
 navigation.innerHTML='<legend>Asignatura</legend>'+cards.map(card=>'<label><input type="radio" name="materia" value="'+card.key+'"><span>'+escape(card.subject)+'</span></label>').join('');
 navigation.addEventListener('change',event=>{
  const card=cards.find(card=>card.key===event.target.value);
  if(!card)return;
  const url=new URL(location.href);
  url.searchParams.set('materia',card.key);
  history.replaceState(null,'',url);
  show(card);
 });
 article.addEventListener('click',event=>{
  const button=event.target.closest('[data-column]');
  if(!button)return;
  const next=button.getAttribute('aria-pressed')!=='true';
  for(const control of article.querySelectorAll('[data-column]'))control.setAttribute('aria-pressed',String(control===button&&next));
  for(const row of article.querySelectorAll('tr'))[...row.cells].forEach((cell,index)=>cell.classList.toggle('radar-selected',next&&index===Number(button.dataset.column)));
 });
}
show(current);
