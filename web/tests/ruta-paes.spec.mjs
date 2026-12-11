import {expect,test} from '@playwright/test';

test('Mi lista conecta la orientación con las pruebas y el ponderado de ese programa',async({page})=>{
 await page.goto('/orientacion.html?vista=chile');
 await page.getByLabel('Busca por carrera, institución o comuna').fill('ingeniería civil informática');
 await page.getByLabel('Región',{exact:true}).selectOption('Valparaíso');
 await page.getByRole('button',{name:'Buscar programas'}).click();
 const card=page.locator('.voc-programs article').filter({hasText:/UNIVERSIDAD TECNICA FEDERICO/}).first();
 await card.getByRole('button',{name:'Guardar en mi lista'}).click();
 await page.getByRole('button',{name:'Mi lista',exact:true}).click();
 await page.getByRole('link',{name:'Ver mi ruta PAES'}).click();
 await expect(page.getByText(/Puedes presentar Ciencias o Historia/)).toBeVisible();
 await page.getByRole('link',{name:'Practicar Historia',exact:true}).click();
 await expect(page.getByRole('radio',{name:'Historia y Ciencias Sociales'})).toBeChecked();
 await page.getByRole('link',{name:'Volver a mi ruta PAES'}).click();
 await page.getByRole('link',{name:'Practicar M2',exact:true}).click();
 await expect(page.getByRole('radio',{name:'Matemática M2'})).toBeChecked();
 await page.getByRole('link',{name:'Volver a mi ruta PAES'}).click();
 for(const [index,score] of ['700','750','650','800','600','700','650'].entries())await page.locator('#ruta-'+index).fill(score);
 await page.getByRole('button',{name:'Calcular mis ponderados'}).click();
 await expect(page.getByText('Ponderado estimado: 735')).toBeVisible();
 await expect(page.getByText('Alcanza el mínimo ponderado publicado.')).toBeVisible();
 await expect(page.getByText('Mínimo de selección en Admisión 2026:')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Si ya rendí la PAES puedo buscar carreras desde el simulador sin una lista previa',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:'Ya rendí la PAES'}).click();
 const search=page.getByRole('link',{name:'Buscar carreras para comparar'});
 await expect(search).toBeInViewport();
 await search.click();
 await expect(page).toHaveURL(/vista=chile/);
});
