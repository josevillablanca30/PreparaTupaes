import {expect,test} from '@playwright/test';

test('Las cuatro opciones caben en el primer pantallazo y llevan a su actividad',async({page})=>{
 await page.goto('/');
 const paths=page.getByRole('navigation',{name:'Qué puedes hacer en Cachaste'});
 const actions=[
  ['Oriéntate','¿Qué me gustaría estudiar?','Ir al inicio de ¿Cachaste?'],
  ['Estudia','Misión: sigue la ola','¿Cachaste?'],
  ['Repasa','Radar PAES','Volver al inicio'],
  ['Juega','Duelo de amigos','Volver al inicio']
 ];
 await expect(paths.getByRole('link')).toHaveCount(4);
 for(const [label] of actions)await expect(paths.getByRole('link',{name:new RegExp('^'+label)})).toBeInViewport({ratio:1});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
 for(const [label,destination,back] of actions){
  await paths.getByRole('link',{name:new RegExp('^'+label)}).click();
  await expect(page.getByRole('heading',{name:destination,exact:true})).toBeVisible();
  await page.getByRole('link',{name:new RegExp('^'+back.replace(/[?¿]/g,'\\$&'))}).first().click();
  await expect(page).toHaveURL(/\/$/);
 }
});
