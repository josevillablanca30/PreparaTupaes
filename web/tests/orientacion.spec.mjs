import {test,expect} from '@playwright/test';

test('El estudiante explora su perfil, contrasta mallas y conserva su lista',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:/Explora carreras/}).click();
 await page.getByRole('button',{name:'Empezar test'}).click();
 await expect(page.getByText('Parte 1 de 6')).toBeVisible();
 await page.getByRole('button',{name:'Continuar'}).click();
 await expect(page.getByText('Parte 1 de 6')).toBeVisible();
 for(let part=0;part<6;part++){
  for(const group of await page.locator('fieldset').all())await group.getByRole('radio').nth(part===0?4:1).check();
  await page.getByRole('button',{name:part===5?'Ver mis resultados':'Continuar'}).click();
 }
 await expect(page.getByRole('heading',{name:'Tu perfil para explorar'})).toBeFocused();
 const first=page.locator('.voc-matches article').first();
 await expect(first.getByRole('heading')).toHaveText('Pedagogía en Educación Básica');
 await first.getByRole('button',{name:'Ver dónde estudiarla'}).click();
 await page.getByLabel('¿Qué valoras al elegir?').selectOption('menciones');
 await expect(page.locator('.voc-programs article').first()).toContainText('Pontificia Universidad Católica');
 await expect(page.getByText('Coincide con tu preferencia')).toHaveCount(1);
 for(const check of await page.getByRole('checkbox',{name:/Comparar/}).all())await check.check();
 const comparison=page.getByRole('table');
 await expect(comparison).toContainText('9 semestres');
 await expect(comparison).toContainText('10 semestres');
 await expect(comparison).toContainText('Menciones en Lenguaje');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
 await page.getByRole('button',{name:/Guardar en mi lista UPLA/}).click();
 await page.getByRole('button',{name:'Mi lista',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Universidad de Playa Ancha'})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Mi lista',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Universidad de Playa Ancha'})).toBeVisible();
 await page.getByRole('button',{name:/Quitar de mi lista UPLA/}).click();
 await expect(page.getByText(/Guarda un programa desde Carreras/)).toBeVisible();
 await page.getByRole('button',{name:'Carreras',exact:true}).click();
 await page.getByLabel('Carrera',{exact:true}).selectOption('ped-matematica');
 for(const check of await page.getByRole('checkbox',{name:/Comparar/}).all())await check.check();
 await expect(page.getByRole('table')).toContainText('cuarto semestre');
 await expect(page.getByRole('table')).toContainText('contextos educativos diversos');
});
