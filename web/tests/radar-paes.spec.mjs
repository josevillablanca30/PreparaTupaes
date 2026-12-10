import {expect,test} from '@playwright/test';

test('Radar PAES lets students compare a table and examine a graph without starting a session',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:'Explorar Radar PAES'}).click();
 await expect(page.getByRole('heading',{name:'Radar PAES'})).toBeVisible();
 await expect(page.getByRole('cell',{name:'20 mL'})).toHaveCount(2);
 await page.getByRole('button',{name:'Agua diaria',exact:true}).click();
 await expect(page.locator('td.radar-selected')).toHaveCount(4);
 await page.getByText('Matemática M2',{exact:true}).click();
 await expect(page).toHaveURL(/materia=m2/);
 await expect(page.getByRole('img',{name:/gráfico de altura/i})).toBeVisible();
 await page.getByRole('slider').focus();
 await page.keyboard.press('ArrowRight');
 await expect(page.locator('output')).toHaveText('3 s · 55 cm');
 await page.getByText('Ver datos del gráfico').click();
 await expect(page.getByRole('cell',{name:'55'})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('radio',{name:'Matemática M2'})).toBeChecked();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('the vertical view shows the complete stimulus and question without choices or a solution',async({page,request})=>{
 for(const subject of ['ciencias','m2','m1']){
  await page.goto('/radar-paes.html?materia='+subject+'&vista=video');
  const context=page.locator('.radar-context');
  await expect(context).toContainText({ciencias:'germinación',m2:'estanque de pruebas',m1:'arrienda bicicletas'}[subject]);
  const order=await context.evaluate(element=>[
   element.nextElementSibling?.tagName,
   element.nextElementSibling?.nextElementSibling?.id
  ]);
  expect(order).toEqual(['FIGURE','radar-question']);
  await expect(page.locator('figcaption')).toBeVisible();
  await expect(page.locator('#radar-question')).toBeVisible();
  if(subject==='m2'){
   await expect(page.locator('.radar-axis-title')).toHaveText('Altura (cm)');
   await expect(page.locator('#radar-question')).toContainText('punto más bajo');
  }
  await expect(page.getByText('Cuéntanos cómo lo resolverías.')).toBeVisible();
  await expect(page.getByRole('button')).toHaveCount(0);
  await expect(page.getByRole('radio')).toHaveCount(0);
  await expect(page.getByRole('slider')).toHaveCount(0);
 }
 const data=await request.get('/radar-paes-data.js');
 expect(data.status()).toBe(200);
 expect(await data.text()).not.toMatch(/"(answer|options|steps|errors)"/);
});
