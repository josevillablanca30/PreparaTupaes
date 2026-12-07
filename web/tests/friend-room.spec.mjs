import {test,expect} from '@playwright/test';
import {database,users,sessions} from './database.mjs';
import {paesFormatSeed} from '../../scripts/paes-format-seed.mjs';

test('Tres navegadores comparten un código, una pregunta y el resultado',async({browser})=>{
 const db=await database();
 const browsers=[];
 await db.exec(paesFormatSeed('load'));
 let queue=Promise.resolve();
 try{
  for(let n=0;n<3;n++){
   const context=await browser.newContext({viewport:{width:n===0?320:1040,height:760}});
   browsers.push(context);
   await context.route('**/api/friend-room',route=>{
    const {action,data}=route.request().postDataJSON();
    const run=queue.then(async()=>{
     await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:users[n],session_id:sessions[n],role:'authenticated'})]);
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
  const [host,a,b]=pages;
  await host.goto('/sala.html');
  await host.getByLabel('Tu apodo').fill('Violeta');
  await host.getByRole('button',{name:'Crear sala'}).click();
  await expect(host).toHaveURL(/sala=[0-9A-F]{12}/);
  for(const [guest,name] of [[a,'María'],[b,'Pablo']]){
   await guest.goto(host.url());
   await expect(guest.getByLabel('Código de invitación')).not.toHaveValue('');
   await guest.getByLabel('Tu apodo').fill(name);
   await guest.getByRole('button',{name:'Entrar a la sala'}).click();
   await expect(guest.getByText('Esperando a quien creó la sala.')).toBeVisible();
  }
  await host.getByRole('button',{name:'Empezar partida'}).click();
  await host.getByRole('button',{name:'Enviar a María'}).click();
  await Promise.all([a,b].map(p=>p.getByRole('button',{name:'Seguir sin poder'}).click()));
  for(const page of pages)await expect(page.locator('.room-options button').first()).toBeEnabled();
  const prompts=await Promise.all(pages.map(p=>p.locator('#room-game h3').textContent()));
  assertSameQuestion(prompts);
  await host.reload();
  await expect(host.locator('.room-options button').first()).toBeEnabled();
  await Promise.all(pages.map(p=>p.locator('.room-options button').first().click()));
  await expect(host.getByText('Así se resolvía')).toBeVisible();
  await expect(host.getByText('Violeta usó Te tengo fe sobre María')).toBeVisible();
  expect(await host.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
 }finally{
  await Promise.all(browsers.map(c=>c.close()));
  await queue;
  await db.close();
 }
});
function assertSameQuestion(prompts){expect(new Set(prompts).size).toBe(1);}

test('El tutor permite experimentar y luego aplicar la habilidad en otro caso',async({page})=>{
 await page.goto('/tutor-interactivo.html');
 await page.locator('[data-water]').fill('60');
 await page.locator('[data-light]').fill('6');
 await page.getByRole('button',{name:'Comparar montajes'}).click();
 await expect(page.locator('[data-lab-result]')).toContainText('Cambiaste agua y luz');
 await page.locator('[data-light]').fill('4');
 await page.getByRole('button',{name:'Comparar montajes'}).click();
 await expect(page.locator('[data-lab-result]')).toContainText('Aislaste el agua');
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
