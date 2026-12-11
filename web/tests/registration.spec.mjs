import {expect,test} from '@playwright/test';

const supabase='https://jmobinmdwrmdqrxtcruj.supabase.co';
const student='student-a@example.invalid';

test('A closed registration button explains availability without requiring login fields',async({page})=>{
  await page.goto('/cuenta.html?crear=1');
  await page.getByRole('button',{name:'Crear mi cuenta',exact:true}).click();
  await expect(page.getByText('El registro se habilitará cuando esté disponible la confirmación por correo.')).toBeVisible();
  await expect(page.locator('#login-form')).toBeVisible();
});

test('A visitor can try a subject before free signup, OTP, practice and optional Premium',async({page})=>{
  await page.request.post('/__qa/control',{data:{reset:true,active:false,signupEnabled:true,basicEnabled:true}});
  await page.addInitScript(origin=>{
    const transport=window.fetch.bind(window);
    window.fetch=(input,options)=>{
      const target=new URL(input instanceof Request?input.url:input,location.href);
      if(target.origin!==origin)return transport(input,options);
      const local=location.origin+'/__qa/supabase'+target.pathname+target.search;
      return transport(input instanceof Request?new Request(local,input):local,options);
    };
  },supabase);
  try{
    await page.goto('/');
    await page.getByRole('link',{name:/Ciencias Biología/}).click();
    await expect(page.getByRole('heading',{name:'¿El agua hizo la diferencia?'})).toBeVisible();
    await page.getByRole('slider',{name:'Agua (mL)'}).fill('60');
    await page.getByRole('button',{name:'Comparar montajes'}).click();
    await page.getByText('Comprueba lo aprendido con otro caso').click();
    await page.getByRole('button',{name:'La cantidad de agua'}).click();
    await expect(page.getByRole('heading',{name:'¡Cachaste! Sigue con tu práctica'})).toBeVisible();
    await page.getByRole('link',{name:'Crear cuenta gratis',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Crea tu cuenta gratis'})).toBeVisible();
    await expect(page.locator('#signup-form')).toBeVisible();
    await expect(page.locator('#login-form')).toHaveCount(0);
    await page.getByLabel('Correo electrónico',{exact:true}).fill(student);
    await page.getByLabel('Contraseña nueva',{exact:true}).fill('Cachaste-prueba-2026!');
    await page.getByRole('button',{name:'Crear mi cuenta',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Confirma tu correo'})).toBeVisible();
    await page.getByLabel('Código del correo').fill('000000');
    await page.getByRole('button',{name:'Verificar correo'}).click();
    await expect(page.getByText('El código venció o ya se usó. Pide uno nuevo.')).toBeVisible();
    await page.getByRole('button',{name:'Reenviar código'}).click();
    await expect(page.getByText('Te enviamos otro código. Usa el más reciente.')).toBeVisible();
    await page.getByLabel('Código del correo').fill('123456');
    await page.getByRole('button',{name:'Verificar correo'}).click();
    const study=page.getByRole('heading',{name:'Tu preparación PAES está lista'});
    await expect(study).toBeFocused();
    await expect(page).not.toHaveURL(/#planes$/);
    await expect(page.getByText(student,{exact:true})).toBeVisible();
    await page.reload();
    await expect(page.getByText(student,{exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Ir a mi práctica gratis'}).click();
    await expect(page).toHaveURL(/\/app\/inicio\.html$/);
    const paths=page.getByRole('navigation',{name:'Qué quieres hacer hoy'});
    await expect(paths.getByRole('link')).toHaveText(['Oriéntate','Estudia','Repasa','Juega']);
    await page.locator('[data-action="pick-course"][data-subject="M1"]').click();
    await page.locator('[data-action="exam-mode"]').click();
    await page.getByRole('link',{name:'Ver planes Premium',exact:true}).click();
    await expect(page).toHaveURL(/\/cuenta\.html#planes$/);
    await expect(page.getByRole('heading',{name:'Planes Premium',exact:true})).toBeFocused();
    await expect(page.locator('[data-plan]')).toHaveCount(3);
    const {calls}=await (await page.request.get('/__qa/state')).json();
    expect(calls.filter(c=>c.operation?.startsWith('email_')).map(c=>c.operation)).toEqual(['email_signup','email_verify','email_resend','email_verify']);
  }finally{await page.request.post('/__qa/control',{data:{reset:true}});}
});
