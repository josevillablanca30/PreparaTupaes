import {test,expect} from '@playwright/test';
import {dailyCatalog} from '../../scripts/daily-catalog.mjs';
import {competitionRows} from '../../scripts/competition-catalog.mjs';

const mode=process.env.CACHASTE_PAES_FORMAT_2027;
const contextual=mode==='review';
test.skip(!['active','review'].includes(mode),'El lote requiere un build de formato PAES.');
async function enter(page){
 const data=await(await page.request.get('/__qa/session')).json();
 await page.addInitScript(session=>{
  if(!sessionStorage.getItem('qa-signed-in')){
   localStorage.setItem('cachaste-auth-v1',JSON.stringify(session));
   sessionStorage.setItem('qa-signed-in','yes');
  }
  const original=window.fetch.bind(window);
  window.fetch=(input,options)=>{
   const url=new URL(typeof input==='string'||input instanceof URL?input:input.url,location.href);
   return url.origin==='https://jmobinmdwrmdqrxtcruj.supabase.co'
     ?original(location.origin+'/__qa/supabase'+url.pathname+url.search,options):original(input,options);
  };
 },data.users[0]);
 await page.goto('/cuenta.html');
 await expect(page.getByRole('link',{name:'Continuar mi preparación',exact:false})).toBeVisible();
}
const catalogue=dailyCatalog({paesFormat:contextual?'review':'active'});
const item=id=>catalogue.items.find(q=>q.key.endsWith(':'+id));
const specs=[
 ['M1','index.html',contextual?'PF-M1-18':'PF-M1-13',65,'table'],
 ['M2','m2.html',contextual?'PF-M2-18':'PF-M2-14',55,'svg[role="img"]'],
 ['Lectura','reading.html','PF-LEC-19',65,'text=Cuando un dato cambia de escala'],
 ['Ciencias','science.html',contextual?'PF-SCI-31':'PF-SCI-19',80,'table'],
 ['Historia','history.html',contextual?'PF-HIS-17':'PF-HIS-10',65,'.question-sources']
];
for(const [subject,file,id,count,stimulus] of specs)test('Ensayo completo con formato PAES · '+subject,async({page,request},info)=>{
 await request.post('/__qa/control',{data:{reset:true}});
 await enter(page);
 await page.goto('/app/'+file+'?modo=ensayo');
 const q=item(id);
 if(subject==='M1'){
  const index=await page.evaluate(q=>queue.findIndex(row=>row.id===q),q.sourceId);
  expect(index).toBeGreaterThanOrEqual(0);
  expect(await page.evaluate(()=>queue.length)).toBe(count);
  expect(await page.evaluate(()=>queue.some(q=>q.formatArchived))).toBe(false);
  const box=await page.evaluate(()=>queue.findIndex(q=>q.id===305));
  expect(box).toBeGreaterThanOrEqual(0);
  await page.evaluate(n=>{i=n;draw();},box);
  await expect(page.getByRole('img',{name:/Ruta A.*Ruta B/})).toBeVisible();
  await page.evaluate(n=>{i=n;draw();},index);
 }else{
  const key={M2:'cachaste-m2-v1',Historia:'cachaste-history-v1',Lectura:'cachaste-reading-v1',Ciencias:'cachaste-science-v1'}[subject];
  const session=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').session?.ids||[],key);
  await expect.poll(async()=> (await session()).length).toBe(count);
  const ids=await session(),index=ids.indexOf(id);
  expect(index).toBeGreaterThanOrEqual(0);
  if(subject==='Lectura'){
   expect(ids.filter(id=>id.startsWith('PF-LEC')).length).toBe(27);
   expect(ids).not.toContain('LEC-112');
   expect(ids.slice(index,index+9)).toEqual((contextual?['PF-LEC-19','PF-LEC-20','PF-LEC-21','PF-LEC-24','PF-LEC-25','PF-LEC-26','PF-LEC-27','PF-LEC-28','PF-LEC-29']:Array.from({length:9},(_,i)=>'PF-LEC-'+(19+i))));
   const literary=ids.indexOf('PF-LEC-10');
   expect(ids.slice(literary,literary+9)).toEqual(Array.from({length:9},(_,i)=>'PF-LEC-'+(10+i)));
   await page.evaluate(n=>readingExamJump(n),literary);
   await expect(page.getByText('La hora del pasaje',{exact:true})).toBeVisible();
   await page.evaluate(n=>readingExamJump(n),index);
  }else if(subject==='Ciencias')await page.evaluate(n=>examJump(n),index);
  else {
   await page.getByRole('button',{name:'Mapa de preguntas',exact:true}).click();
   await page.locator('[data-jump="'+index+'"]').click();
   await page.getByRole('button',{name:'Mapa de preguntas',exact:true}).click();
  }
 }
 await expect(page.getByText(q.question,{exact:true}).first()).toBeVisible();
 await expect(page.locator(stimulus).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath(id+'.png'),fullPage:true,animations:'disabled'});
 if(subject==='M2'){
  const ids=await page.evaluate(()=>JSON.parse(localStorage.getItem('cachaste-m2-v1')).session.ids);
  const index=ids.indexOf('PF-M2-03');expect(index).toBeGreaterThanOrEqual(0);
  await page.getByRole('button',{name:'Mapa de preguntas',exact:true}).click();
  await page.locator('[data-jump="'+index+'"]').click();
  await expect(page.locator('[data-choice]')).toHaveCount(5);
 }
});

test('Duelo web muestra los datos de la tabla en el visor compatible',async({page,request},info)=>{
 const {key,body}=competitionRows(catalogue).find(q=>q.key==='M1:PF-M1-13');
 await request.post('/__qa/control',{data:{reset:true,question:{key,question:body.question,options:body.options,visual:body.visual,passage:body.passage,concept:body.concept}}});
 await enter(page);
 await page.goto('/app/competencia.html#duelos');
 await page.getByRole('button',{name:'Desafiar',exact:true}).click();
 await page.getByRole('textbox',{name:'Nickname',exact:true}).fill('CataPAES');
 await page.getByRole('button',{name:'Enviar desafío',exact:true}).click();
 await page.getByRole('button',{name:'Comenzar duelo',exact:true}).click();
 await expect(page.getByRole('heading',{name:body.question,exact:true})).toBeVisible();
 await expect(page.getByText(body.passage.title,{exact:true})).toBeVisible();
 await expect(page.getByText(body.passage.paragraphs[0],{exact:true})).toBeVisible();
 await expect(page.getByRole('radio')).toHaveCount(4);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('duelo-m1.png'),fullPage:true,animations:'disabled'});
});
