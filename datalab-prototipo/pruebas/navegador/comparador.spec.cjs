const {test,expect}=require('@playwright/test');

test.beforeEach(async({page})=>{
  await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
});

test('el comparador cambia de dimensión, periodo y conserva el enlace compartido',async({page},info)=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/comparador/');
  await expect(page.locator('#estado-comparador')).toContainText('Corte: J14');
  await expect(page.locator('#resultado-comparador tbody tr')).toHaveCount(10);
  await expect(page.locator('#nota-metricas-complementarias')).toContainText('140 partidos');

  await page.locator('#area-comparador').selectOption('defensa');
  await expect(page.locator('#resultado-comparador tbody tr')).toHaveCount(7);
  await expect(page.locator('#resultado-comparador')).toContainText('Intercepciones');
  await expect(page.locator('#resultado-comparador')).not.toContainText('Sin dato');

  await page.locator('#area-comparador').selectOption('progresion');
  await page.locator('#periodo-comparador').selectOption('ultimas5');
  await expect(page.locator('#resultado-comparador tbody tr')).toHaveCount(4);
  await expect(page.locator('#resultado-comparador')).toContainText('Pases completados al tercio final');
  await expect(page.locator('#resultado-comparador')).toContainText('xA');
  await expect(page).toHaveURL(/area=progresion/);
  const overflow=await page.evaluate(()=>({width:document.documentElement.scrollWidth,innerWidth,elements:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',width:Math.round(e.getBoundingClientRect().width),right:Math.round(e.getBoundingClientRect().right)})).filter(e=>e.right>innerWidth+2&&e.width>0).slice(0,20)}));
  expect(overflow.width<=overflow.innerWidth+1,JSON.stringify(overflow)).toBe(true);
  expect(errors).toEqual([]);
  await page.screenshot({path:info.outputPath('comparador-progresion.png'),fullPage:true,animations:'disabled'});
});
