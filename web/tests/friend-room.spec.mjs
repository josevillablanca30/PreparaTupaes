import {test,expect} from '@playwright/test';
import {database,users,sessions} from './database.mjs';
import {paesFormatSeed} from '../../scripts/paes-format-seed.mjs';

test('Seis navegadores comparten el código y completan cinco rondas',async({browser},info)=>{
 test.setTimeout(120000);
 const db=await database();
 const browsers=[],players=[...users],tokens=[...sessions];
 for(let i=3;i<6;i++){
  players.push('10000000-0000-4000-8000-00000000000'+(i+1));
  tokens.push('20000000-0000-4000-8000-00000000000'+(i+1));
  await db.query('insert into auth.users(id) values($1)',[players[i]]);
  await db.query('insert into auth.sessions(id,user_id) values($1,$2)',[tokens[i],players[i]]);
 }
 await db.exec(paesFormatSeed('load'));
 let queue=Promise.resolve();
 try{
  for(let n=0;n<6;n++){
   const context=await browser.newContext({viewport:{width:n===0?390:1040,height:760},
    ...(n===0&&process.env.CACHASTE_QA_RECORD==='1'?{recordVideo:{dir:info.outputPath('video'),size:{width:390,height:760}}}:{})
   });
   browsers.push(context);
   await context.route('**/api/friend-room',route=>{
    const {action,data}=route.request().postDataJSON();
    const run=queue.then(async()=>{
     await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:players[n],session_id:tokens[n],role:'authenticated'})]);
     await db.exec('set role authenticated');
     let json,status=200;
     try{json=(await db.query('select public.cachaste_friend_room($1,$2::jsonb) result',[action,JSON.stringify(data)])).rows[0].result;}
     catch(error){json={error:error.message};status=400;}
     finally{await db.exec('reset role');}
     await route.fulfill({status,json});
    });
    queue=run.catch(()=>{});
    return run;
   });
  }
  const pages=await Promise.all(browsers.map(c=>c.newPage()));
  const [host,...guests]=pages;
  await host.goto('/sala.html');
  await host.getByLabel('Tu apodo').fill('Violeta');
  await host.getByRole('button',{name:'Crear sala'}).click();
  await expect(host).toHaveURL(/sala=[0-9A-F]{12}/);
  for(const [index,guest] of guests.entries()){
   await guest.goto(host.url());
   await expect(guest.getByLabel('Código de invitación')).not.toHaveValue('');
   await guest.getByLabel('Tu apodo').fill(['María','Pablo','Sol','Nico','Camila'][index]);
   await guest.getByRole('button',{name:'Entrar a la sala'}).click();
   await expect(guest.getByText('Esperando a quien creó la sala.')).toBeVisible();
  }
  await expect(host.getByText('6 de 6 jugadores')).toBeVisible();
  await host.screenshot({path:info.outputPath('sala-seis-jugadores.png')});
  await host.getByRole('button',{name:'Empezar partida'}).click();
  for(let round=1;round<=5;round++){
   if(round===1){
    await host.getByRole('button',{name:'Enviar a María'}).click();
    await Promise.all(guests.map(p=>p.getByRole('button',{name:'Seguir sin poder'}).click()));
   }else await Promise.all(pages.map(p=>p.getByRole('button',{name:'Seguir sin poder'}).click()));
   await Promise.all(pages.map(p=>expect(p.locator('.room-options button').first()).toBeEnabled()));
   assertSameQuestion(await Promise.all(pages.map(p=>p.locator('#room-game h3').textContent())));
   if(round===1){
    await host.reload();
    await expect(host.locator('.room-options button').first()).toBeEnabled();
   }
   await Promise.all(pages.map(p=>p.locator('.room-options button').first().click()));
   await expect(host.getByText('Así se resolvía')).toBeVisible();
   if(round===1){
    await expect(host.getByText('Violeta usó Te tengo fe sobre María')).toBeVisible();
    await host.screenshot({path:info.outputPath('sala-resolucion.png')});
   }
   if(round<5)await db.exec("update cachaste_rooms.rooms set deadline=clock_timestamp()-interval '1 second'");
  }
  await Promise.all(pages.map(p=>expect(p.getByRole('heading',{name:'Resultado final'})).toBeVisible()));
  await expect(host.locator('.room-board li')).toHaveCount(6);
  await host.screenshot({path:info.outputPath('sala-podio.png')});
  expect(await host.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
 }finally{
  await Promise.all(browsers.map(c=>c.close()));
  await queue;
  await db.close();
 }
});
function assertSameQuestion(prompts){expect(new Set(prompts).size).toBe(1);}

test('El tutor permite experimentar y luego aplicar la habilidad en otro caso',async({page})=>{
 await page.goto('/tutor-interactivo.html');
 await expect(page.getByRole('img',{name:'Gatito Sabio'})).toBeInViewport();
 await expect.poll(()=>page.getByRole('img',{name:'Gatito Sabio'}).evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
 await page.locator('[data-water]').fill('60');
 await page.locator('[data-light]').fill('6');
 await page.getByRole('button',{name:'Comparar montajes'}).click();
 await expect(page.locator('[data-lab-result]')).toContainText('Cambiaste agua y luz');
 await expect(page.locator('[data-day-label]')).toHaveText('Día 7 de 7');
 const heights=await page.locator('[data-growth-value]').allTextContents();
 expect(heights[0]).not.toBe(heights[1]);
 await page.getByRole('slider',{name:'Día de medición'}).fill('0');
 await expect(page.locator('[data-growth-value]')).toHaveText(['2,0','2,0']);
 await page.getByText('Ver las tres alturas por cámara').click();
 await expect(page.getByRole('table',{name:'Altura de cada planta (cm)'}).getByRole('row')).toHaveCount(4);
 await page.locator('[data-light]').fill('4');
 await expect(page.locator('[data-simulation]')).toBeHidden();
 await page.getByRole('button',{name:'Comparar montajes'}).click();
 await expect(page.locator('[data-lab-result]')).toContainText('Aislaste el agua');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
 await page.getByText('Comprueba lo aprendido con otro caso').click();
 await page.getByRole('button',{name:'La cantidad de agua'}).click();
 await expect(page.locator('[data-transfer-result]')).toContainText('Solo cambia el agua');
 await page.getByRole('button',{name:/^Matemática/}).click();
 await page.locator('[data-slope]').fill('-2');
 await expect(page.getByRole('img',{name:'Recta de pendiente -2'})).toBeVisible();
 await expect(page.locator('[data-lab-result]')).toContainText('baja 2');
 await page.getByRole('button',{name:/^Lectora/}).click();
 await page.getByRole('button',{name:/Cada vez que crujía/}).click();
 await expect(page.locator('[data-lab-result]')).toContainText('sostienen la inferencia');
});

test('La portada PAES cambia de escena y permite explorar sin iniciar una partida',async({page},testInfo)=>{
 const roomCalls=[];
 page.on('request',r=>{if(r.url().includes('/api/friend-room'))roomCalls.push(r.url());});
 await page.goto('/');
 await expect(page.getByRole('heading',{name:/La PAES, en movimiento/})).toBeVisible();
 const canvas=page.locator('[data-deck-visual]');
 await expect(canvas).toBeVisible();
 await expect.poll(()=>canvas.evaluate(c=>c.width)).toBeGreaterThan(100);
 await page.getByRole('button',{name:'Lectora',exact:true}).click();
 await expect(page.locator('[data-deck-focus]')).toHaveText('Competencia Lectora');
 await expect(page.getByRole('button',{name:'Lectora',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('tab',{name:'Ensayos',exact:true}).click();
 await expect(page.locator('[data-deck-scene]')).toHaveAttribute('data-deck-scene','ensayo');
 await page.keyboard.press('ArrowRight');
 await expect(page.getByRole('tab',{name:'Duelos',exact:true})).toHaveAttribute('aria-selected','true');
 await expect(page.getByRole('link',{name:/Duelo 1v1/})).toBeVisible();
 await expect(page.getByRole('link',{name:/Sala de amigos/})).toBeVisible();
 expect(roomCalls).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
 await page.getByRole('tab',{name:'Tutor',exact:true}).click();
 await page.screenshot({path:testInfo.outputPath('portada-paes.png'),animations:'disabled'});
 await page.getByRole('link',{name:/Explorar tutor/}).click();
 await expect(page.getByRole('heading',{name:'Marca la pista del texto'})).toBeVisible();
});

test('El tutor M2 deja ver la misma fase antes de pedir una transferencia',async({page},info)=>{
 await page.goto('/tutor-interactivo.html?materia=m2');
 await page.getByText('Ver la explicación guiada').click();
 await expect(page.getByRole('heading',{name:'Sigue un ciclo'})).toBeVisible();
 await page.locator('[data-cycle]').fill('15');
 await expect(page.locator('[data-phase]')).toHaveText('15 s · 55 cm');
 await expect(page.locator('[data-lab-result]')).toContainText('Compara 15 s con 3 s');
 await page.getByText('Comprueba lo aprendido con otro caso').click();
 await page.getByRole('button',{name:'A los 14 segundos'}).click();
 await expect(page.locator('[data-transfer-result]')).toContainText('próximo ciclo');
 await page.getByRole('button',{name:'A los 17 segundos'}).click();
 await expect(page.locator('[data-transfer-result]')).toContainText('7 + 10 = 17 s');
 await page.screenshot({path:info.outputPath('tutor-m2.png'),animations:'disabled',fullPage:true});
});

test('El Gatito guía una simulación que permite medir, predecir y repetir con otro período',async({page},info)=>{
 await page.goto('/');
 await expect(page.getByRole('img',{name:'Gatito Sabio',exact:true})).toBeInViewport();
 await page.getByRole('link',{name:'Probar una lección con el Gatito'}).click();
 await expect(page.getByRole('heading',{name:'Misión: sigue la ola'})).toBeVisible();
 const scrub=page.getByRole('slider',{name:'Recorrer el registro'});
 await scrub.fill('9');
 await page.getByRole('button',{name:'Marcar cresta'}).click();
 await expect(page.getByRole('status').last()).toContainText('aún puedes buscar');
 await scrub.fill('3');
 await page.getByRole('button',{name:'Marcar cresta'}).click();
 await scrub.fill('15');
 await page.getByRole('button',{name:'Marcar cresta'}).click();
 await expect(page.locator('[data-wave-marks]')).toContainText('Diferencia: 12 s');
 const guess=page.getByLabel('Segundo de captura');
 await guess.fill('15');
 await page.getByRole('button',{name:'Probar mi predicción'}).click();
 await expect(page.locator('[data-wave-coach]')).toContainText('después de 16 s');
 await guess.fill('27');
 await page.getByRole('button',{name:'Probar mi predicción'}).click();
 await expect(page.locator('[data-wave-coach]')).toContainText('¡Cachaste!');
 await expect(page.locator('[data-wave-height]')).toHaveText('55 cm');
 await page.getByRole('button',{name:/Probar con otro oleaje/}).click();
 await expect(page.locator('[data-wave-marks]')).toContainText('No hay marcas');
 await guess.fill('24');
 await page.getByRole('button',{name:'Probar mi predicción'}).click();
 await expect(page.locator('[data-wave-coach]')).toContainText('Mira el registro');
 await guess.fill('18');
 await page.getByRole('button',{name:'Probar mi predicción'}).click();
 await expect(page.locator('[data-wave-coach]')).toContainText('8 en 8');
 await expect(page.getByRole('heading',{name:'¡Cachaste! Sigue con tu práctica'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('mision-boya.png'),animations:'disabled',fullPage:true});
});
