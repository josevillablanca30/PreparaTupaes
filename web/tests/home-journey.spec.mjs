import {expect,test} from '@playwright/test';

test('La portada permite empezar en cualquiera de los cuatro momentos PAES',async({page})=>{
 await page.goto('/');
 const paths=page.getByRole('navigation',{name:'¿En qué momento estás?'});
 const moments=[
  ['Quiero elegir carrera','¿Qué me gustaría estudiar?',/orientacion/],
  ['Quiero saber qué rendir','Antes de rendir · qué pruebas preparar',/#pruebas$/],
  ['Estoy preparando la PAES','Misión: sigue la ola',/tutor-interactivo.*#lab-main/],
  ['Ya rendí la PAES','Después de rendir · compara tus puntajes',/#puntajes$/]
 ];
 await expect(paths.getByRole('link')).toHaveCount(4);
 await expect(paths.getByText('Gratis',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Explora por asignatura'})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
 for(const [label,heading,url] of moments){
  const link=paths.getByRole('link',{name:label,exact:true});
  await expect.poll(()=>link.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await link.click();
  await expect(page).toHaveURL(url);
  await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  await page.goto('/');
 }
});

test('La portada presenta las tres formas de competir',async({page})=>{
 await page.goto('/');
 const banner=page.getByRole('region',{name:'Juega, practica y compite.'});
 await expect(banner.getByRole('link')).toHaveCount(3);
 for(const [label,destination] of [
  ['Duelo 1v1','/cuenta.html?next=%2Fapp%2Fcompetencia.html%23duelos'],
  ['Sala de amigos','/sala.html'],
  ['Escala en los rankings','/cuenta.html?next=%2Fapp%2Fcompetencia.html%23rankings']
 ])await expect(banner.getByRole('link',{name:label})).toHaveAttribute('href',destination);
 await expect(page.locator('cachaste-wave-lab')).toHaveCount(0);
 await banner.getByRole('link',{name:'Sala de amigos'}).click();
 await expect(page.getByRole('heading',{name:'Duelo de amigos'})).toBeVisible();
});
