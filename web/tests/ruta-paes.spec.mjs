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
 await page.getByText('¿Qué pasa si subo un puntaje?').click();
 await page.getByRole('combobox',{name:'Prueba',exact:true}).selectOption('3');
 await expect(page.getByText('+14 puntos ponderados')).toBeVisible();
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

test('Una carrera guardada guía la práctica y la revancha queda registrada',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('cachaste-orientacion-lista-v1',JSON.stringify(['usm-informatica'])));
 await page.goto('/');
 await expect(page.getByRole('link',{name:'Ver qué practicar según mis carreras'})).toBeVisible();
 await page.goto('/misiones.html?reto=grafico&revancha=1');
 await page.getByRole('radio',{name:/30 segundos/}).check();
 await page.getByRole('button',{name:'Comprobar respuesta'}).click();
 await expect(page.getByRole('status')).toContainText('Revisemos la idea');
 await page.getByRole('radio',{name:/27 segundos/}).check();
 await page.getByRole('button',{name:'Comprobar respuesta'}).click();
 await expect(page.getByRole('status')).toContainText('¡Cachaste!');
 await page.reload();
 await expect(page.getByRole('status')).toContainText('Ya resolviste');
});

test('Los desafíos crean una recomendación y resolverla vuelve al siguiente paso',async({page})=>{
 await page.goto('/misiones.html?reto=variables');
 await page.getByRole('radio',{name:/aumentar el agua/}).check();
 await page.getByRole('button',{name:'Comprobar respuesta'}).click();
 await page.goto('/');
 await page.getByRole('link',{name:'Repasar variables experimentales'}).click();
 await page.getByRole('radio',{name:/mantener iguales el agua/}).check();
 await page.getByRole('button',{name:'Comprobar respuesta'}).click();
 await page.goto('/');
 await expect(page.getByRole('link',{name:'Explorar carreras',exact:true})).toBeVisible();
});

test('Cada asignatura tiene un desafío compartible',async({page})=>{
 for(const [key,title] of [['proporcionalidad','M1'],['grafico','M2'],['inferencia','Lectora'],['variables','Ciencias'],['fuentes','Historia']]){
  await page.goto('/misiones.html?reto='+key);
  await expect(page.getByRole('heading',{name:new RegExp('^'+title+' ·')})).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(3);
  await expect(page.getByRole('button',{name:'Copiar enlace'})).toBeVisible();
 }
});
