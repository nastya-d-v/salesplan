const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  console.log('Переход на http://localhost:8000/dashboard...');
  await page.goto('http://localhost:8000/dashboard', { 
    waitUntil: 'networkidle0',
    timeout: 30000 
  });
  
  console.log('Ожидание загрузки данных...');
  await page.waitForTimeout(3000);
  
  // Найдем блок Контракты
  const contractsBlock = await page.$('div.bg-white.rounded-3xl:has(p:text("Контракты"))');
  
  if (contractsBlock) {
    console.log('Блок "Контракты" найден, создаем скриншот...');
    await contractsBlock.screenshot({ path: 'contracts-block-screenshot.png' });
    console.log('✅ Скриншот сохранен: contracts-block-screenshot.png');
  } else {
    console.log('Создаем скриншот всей страницы...');
    await page.screenshot({ path: 'dashboard-screenshot.png', fullPage: true });
    console.log('✅ Скриншот страницы сохранен: dashboard-screenshot.png');
  }
  
  await browser.close();
})();
