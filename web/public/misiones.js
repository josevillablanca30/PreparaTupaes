const missions={
 diseno:{
  title:'Diseño · Ordena el mensaje',
  context:'Tu liceo hará una feria vocacional. El afiche se verá dos segundos en stories. El lugar y la hora ya están confirmados, y el formulario de inscripción va en el enlace.',
  question:'¿Qué información haces más visible para que tus compañeros puedan ir?',
  options:['Fecha, hora y lugar, con un llamado breve a inscribirse.','El listado completo de instituciones, con la fecha en letra pequeña.','El logo más grande que el texto y todos los detalles en el enlace.'],
  answer:0,
  tip:'Una jerarquía visual ayuda a encontrar primero los datos que permiten actuar. El detalle puede quedar en el enlace.'
 },
 ingenieria:{
  title:'Ingeniería · Reparte el agua',
  context:'Tienes 120 litros para dos sectores. El primero necesita al menos 70 y el segundo al menos 40. Además debes mantener 10 litros de reserva.',
  question:'¿Qué distribución cumple todas las condiciones?',
  options:['60 al primer sector, 50 al segundo y 10 de reserva.','70 al primer sector, 40 al segundo y 10 de reserva.','70 al primer sector, 50 al segundo y nada de reserva.'],
  answer:1,
  tip:'Revisa cada mínimo y después el total. Los mínimos y la reserva suman exactamente 120 litros.'
 },
 pedagogia:{
  title:'Pedagogía · Averigua dónde se trabó',
  context:'Un estudiante escribe que 1/4 es mayor que 1/2 porque 4 es mayor que 2. Tienes dos tiras de papel del mismo largo.',
  question:'¿Qué harías primero para trabajar ese error?',
  options:['Le pides memorizar la respuesta y avanzar.','Le sumas más números para que practique un ejercicio difícil.','Doblas una tira en cuatro y la otra en dos, y le pides comparar una parte de cada tira.'],
  answer:2,
  tip:'Poner las partes sobre un entero del mismo tamaño permite ver qué representa el denominador.'
 },
 grafico:{
  title:'M2 · El mismo punto del ciclo',
  context:'Una boya se mueve de forma periódica. Dos máximos consecutivos se registran en los segundos 3 y 15.',
  question:'¿En qué segundo llegará al máximo siguiente?',
  options:['24 segundos.','30 segundos.','27 segundos.'],
  answer:2,
  tip:'El período es la diferencia entre máximos consecutivos: 15 − 3 = 12. Suma esos 12 segundos al segundo 15. La alternativa B usa el tiempo del segundo máximo como si fuera el período.'
 }
};
const requested=new URLSearchParams(location.search).get('reto');
const key=Object.hasOwn(missions,requested)?requested:'diseno';
const mission=missions[key];
if(key==='grafico'){
 document.querySelector('#mision-titulo').textContent='¿Caíste en la B?';
 document.querySelector('#mision-bajada').textContent='Un desafío de M2 con explicación del Tío Cachaste.';
}
const panel=document.querySelector('#mision-panel');
panel.innerHTML=`<h2>${mission.title}</h2><p>${mission.context}</p><form>
 <fieldset><legend>${mission.question}</legend>
 ${mission.options.map((option,i)=>`<label class="voc-mission-option"><input type="radio" name="respuesta" value="${i}" required> ${'ABC'[i]}. ${option}</label>`).join('')}
 </fieldset>
 <div class="voc-actions"><button class="voc-primary" type="submit">Comprobar respuesta</button></div>
 </form>
 <p id="mision-resultado" role="status"></p>
 <div class="voc-actions"><a href="${key==='grafico'?'./tutor-interactivo.html?materia=m2#lab-main':'./orientacion.html?vista=chile'}">${key==='grafico'?'Practicar ciclos con el tutor':'Explorar carreras y sedes'}</a>
 <button type="button" id="mision-compartir">Copiar enlace</button></div>`;
const output=panel.querySelector('#mision-resultado');
const rematch=key==='grafico'&&new URLSearchParams(location.search).get('revancha')==='1';
if(rematch){
 try{
  if(localStorage.getItem('cachaste-revancha-ciclos')==='resuelta')output.textContent='Ya resolviste esta revancha en este dispositivo.';
 }catch{}
}
panel.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();
 const correct=Number(new FormData(event.target).get('respuesta'))===mission.answer;
 output.textContent=(correct?'¡Cachaste! ':'Revisemos la idea. ')+mission.tip;
 if(correct&&rematch){
  try{localStorage.setItem('cachaste-revancha-ciclos','resuelta');}catch{}
 }
});
panel.querySelector('#mision-compartir').addEventListener('click',async()=>{
 const url=new URL('./misiones.html?reto='+key,location.href);
 try {
  await navigator.clipboard.writeText(url.href);
  output.textContent='Enlace copiado.';
 } catch {output.textContent='Comparte esta dirección: '+url.href;}
});
