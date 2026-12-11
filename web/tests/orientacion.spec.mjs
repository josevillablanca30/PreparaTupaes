import {test,expect} from '@playwright/test';

test('El estudiante explora su perfil, contrasta mallas y conserva su lista',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:/Oriéntate/}).click();
 await page.getByRole('button',{name:'Empezar test'}).click();
 await expect(page.getByText('Parte 1 de 9')).toBeVisible();
 await page.getByRole('button',{name:'Continuar'}).click();
 await expect(page.getByText('Parte 1 de 9')).toBeVisible();
 for(let part=0;part<9;part++){
  for(const group of await page.locator('fieldset').all())await group.getByRole('radio').nth(part===0?4:1).check();
  await page.getByRole('button',{name:part===8?'Ver mis resultados':'Continuar'}).click();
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
 await expect(page.getByText(/Guarda un programa desde Mallas/)).toBeVisible();
 await page.getByRole('button',{name:'Mallas',exact:true}).click();
 await page.getByLabel('Carrera',{exact:true}).selectOption('ped-matematica');
 for(const check of await page.getByRole('checkbox',{name:/Comparar/}).all())await check.check();
 await expect(page.getByRole('table')).toContainText('cuarto semestre');
 await expect(page.getByRole('table')).toContainText('contextos educativos diversos');
});


test('El catálogo nacional busca por nombre, filtra por región y compara ofertas',async({page})=>{
 await page.goto('/orientacion.html?vista=chile');
 await expect(page.getByRole('heading',{name:'Explora carreras en todo Chile'})).toBeVisible();
 await expect(page.getByRole('heading',{name:/10[.\s]?038 ofertas/})).toBeVisible();
 await page.getByLabel('Busca por carrera, institución o comuna').fill('enfermería');
 await page.getByLabel('Región',{exact:true}).selectOption('Biobío');
 await page.getByText('Más filtros',{exact:true}).click();
 await page.getByLabel('Institución',{exact:true}).selectOption('Universidades');
 await page.getByRole('button',{name:'Buscar programas'}).click();
 await expect(page.getByRole('list',{name:'Filtros aplicados'})).toContainText('Universidades');
 const cards=page.locator('.voc-programs article');
 await expect(cards.first()).toContainText('Biobío');
 await expect(cards.first()).toContainText('ENFERMER');
 await cards.nth(0).getByRole('checkbox').check();
 await cards.nth(1).getByRole('checkbox').check();
 await expect(page.getByRole('table')).toContainText('Arancel anual 2026');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
 await cards.first().getByRole('button',{name:'Guardar en mi lista'}).click();
 await page.reload();
 await page.getByRole('button',{name:'Mi lista',exact:true}).click();
 await expect(page.getByRole('heading',{name:/ENFERMER/})).toBeVisible();
});
