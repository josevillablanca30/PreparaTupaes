const consolePanel=document.querySelector('.deck-console');
if(consolePanel)initializeDeck(consolePanel);

function initializeDeck(root){
 const subjects={
  ciencias:['Ciencias','Control de variables','#ffd15b'],
  m1:['Matemática M1','Proporciones y gráficos','#dec2ff'],
  m2:['Matemática M2','Modelos y funciones','#d4a1ff'],
  lectora:['Competencia Lectora','Pistas e inferencias','#ffe6a4'],
  historia:['Historia','Contraste de fuentes','#e8a1ff']
 };
 const scenes={
  tutor:['MAPA DE CONCEPTOS','',''],
  ensayo:['MUESTRA DE ENSAYO','Ensayos PAES','Textos, gráficos y fuentes'],
  duelo:['MODOS DE COMPETENCIA','Competencia PAES','1v1 · Sala de amigos']
 };
 const tabs=[...root.querySelectorAll('[role=tab]')],stage=root.querySelector('[data-deck-scene]'),subjectsBar=root.querySelector('.deck-subjects');
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let mode='tutor',subject='ciencias',width=0,height=0,px=0,py=0,visible=true,frame=0;
 function describe(){
  const [name,detail]=mode==='tutor'?subjects[subject]:scenes[mode].slice(1);
  const tutorLink=root.querySelector('[data-deck-tutor-link]');
  tutorLink.href=subject==='historia'?'/cuenta.html':'/tutor-interactivo.html?materia='+subject;
  tutorLink.firstChild.textContent=subject==='historia'?'Practicar Historia ':'Explorar tutor ';
  stage.dataset.deckScene=mode;
  root.querySelector('[data-deck-scene-label]').textContent=scenes[mode][0];
  root.querySelector('[data-deck-focus]').textContent=name;
  root.querySelector('[data-deck-detail]').textContent=detail;
  root.querySelector('[data-deck-announcement]').textContent=name+'. '+detail;
 }
 function selectTab(tab,focus=false){
  mode=tab.dataset.deckMode;
  for(const item of tabs){
   const active=item===tab;
   item.setAttribute('aria-selected',String(active));
   item.tabIndex=active?0:-1;
   document.getElementById(item.getAttribute('aria-controls')).hidden=!active;
  }
  subjectsBar.hidden=mode!=='tutor';
  describe();draw(0);
  if(focus)tab.focus();
 }
 for(const tab of tabs){
  tab.addEventListener('click',()=>selectTab(tab));
  tab.addEventListener('keydown',event=>{
   const i=tabs.indexOf(tab);
   const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
   if(next===undefined)return;
   event.preventDefault();selectTab(tabs[next],true);
  });
 }
 subjectsBar.addEventListener('click',event=>{
  const button=event.target.closest('[data-deck-subject]');
  if(!button)return;
  subject=button.dataset.deckSubject;
  for(const item of subjectsBar.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===button));
  describe();draw(0);
 });
 if(!ctx)return;

 function draw(time){
  if(!width||!height)return;
  ctx.clearRect(0,0,width,height);
  const t=reduced.matches?0:time/1000,cx=width/2+px,cy=height/2+py,scale=Math.min(width/460,height/305);
  ctx.save();
  ctx.translate(cx,cy);ctx.scale(scale,scale);
  const line=(x,y,u,v,color,alpha=1)=>{
   ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.globalAlpha=1;
  };
  const dot=(x,y,r,color,glow=0)=>{
   ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  };
  const orbit=(rx,ry,angle,color,alpha)=>{
   ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.beginPath();ctx.ellipse(0,0,rx,ry,angle,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  };
  for(let i=-11;i<=11;i++){
   line(i*27,-220,i*27,220,'#9985cc',.11);
   line(-350,i*27,350,i*27,'#9985cc',.11);
  }
  if(mode==='tutor'){
   const color=subjects[subject][2];
   for(let i=0;i<4;i++)orbit(72+i*39,32+i*18,-.31,color,.38-i*.05);
   const activeIndex=Object.keys(subjects).indexOf(subject);
   for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5+t*.22-.5,r=87+i*15,x=Math.cos(a)*r*1.35,y=Math.sin(a)*r*.71;
    line(0,0,x,y,color,.43);
    orbit(115+i*14,44+i*8,a/5,color,.17);
    dot(x,y,i===activeIndex?9:4,i===activeIndex?color:'#b8a3e7',10);
    if(i===activeIndex){ctx.strokeStyle=color;ctx.strokeRect(x-13,y-13,26,26);}
   }
   for(let i=0;i<26;i++){
    const a=i*2.4+t*.07,r=78+(i*33)%132;
    dot(Math.cos(a)*r,Math.sin(a)*r*.7,1+(i%3)*.42,i%4===0?color:'#a797cb',i%4===0?5:0);
   }
  }
  if(mode==='ensayo'){
   const color='#f0c7ff';
   for(let i=0;i<9;i++){
    const x=(i-4)*39,bar=44+((i*47+28)%87);
    const fade=ctx.createLinearGradient(0,118,0,118-bar);
    fade.addColorStop(0,'#7037cc26');fade.addColorStop(1,i%2?'#f0c7ffa7':'#ac8cefc0');
    ctx.fillStyle=fade;ctx.fillRect(x-9,118-bar,18,bar);line(x-9,118-bar,x+9,118-bar,color,.7);
   }
   const pts=[[-166,38],[-111,13],[-57,29],[15,-31],[81,-48],[137,-83]];
   pts.forEach(([x,y],i)=>{
    const yy=y+Math.sin(t+i*.8)*4;
    if(i)line(pts[i-1][0],pts[i-1][1]+Math.sin(t+(i-1)*.8)*4,x,yy,color,.9);
    dot(x,yy,4,color,9);
   });
  }
  if(mode==='duelo'){
   const colors=['#ffd15b','#dbabff'];
   for(let k=0;k<2;k++){
    ctx.save();ctx.translate(k?102:-102,0);
    const color=colors[k];
    for(let i=0;i<4;i++)orbit(37+i*14,28+i*13,(k?1:-1)*(t*.22+i*.36),color,.65-i*.11);
    for(let i=0;i<9;i++){
     const a=i*2.4+(k?-1:1)*t*.3,x=Math.cos(a)*(37+i*3),y=Math.sin(a)*(29+i*4);
     dot(x,y,2+i%2,color,10);line(0,0,x,y,color,.19);
    }
    ctx.restore();
   }
   line(-93,0,93,0,'#f0c5ff',.7);
   for(let i=0;i<6;i++)dot(((i*41+t*48)%200)-100,Math.sin(i)*25,2,'#f0c5ff',6);
  }
  ctx.restore();
 }
 function resize(){
  const rect=stage.getBoundingClientRect(),resolution=Math.min(devicePixelRatio||1,2);
  width=rect.width;height=rect.height;
  canvas.width=Math.round(width*resolution);canvas.height=Math.round(height*resolution);
  ctx.setTransform(resolution,0,0,resolution,0,0);
  draw(0);
 }
 function tick(time){
  frame=0;
  if(!visible||document.hidden||reduced.matches)return;
  draw(time);frame=requestAnimationFrame(tick);
 }
 function sync(){
  if(!visible||document.hidden||reduced.matches){cancelAnimationFrame(frame);frame=0;draw(0);}
  else if(!frame)frame=requestAnimationFrame(tick);
 }
 stage.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType==='touch')return;
  const box=stage.getBoundingClientRect();
  px=((event.clientX-box.left)/width-.5)*18;py=((event.clientY-box.top)/height-.5)*14;
 });
 stage.addEventListener('pointerleave',()=>{px=0;py=0;});
 new ResizeObserver(resize).observe(stage);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(stage);
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 resize();sync();
}
