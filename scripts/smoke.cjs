const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror', error => {errors.push(error.message);console.error(error.stack)});
    await page.goto('http://127.0.0.1:4173/');
    await page.getByRole('link',{name:'Open launch studio'}).waitFor();
    await page.evaluate(()=>location.hash='allocation');
    await page.locator('#calc').getByText('50 lots', {exact:true}).waitFor();
    await page.fill('#others','0');
    await page.locator('#calc').getByText('0 lots', {exact:true}).waitFor();
    for (const [route, title] of Object.entries({studio:'Launch studio',etch:'Prepare a Rune',receipts:'Your receipts',guide:'Protocol guide'})) {
      await page.evaluate(hash => location.hash = hash, route);
      await page.getByRole('heading',{name:title,exact:true}).first().waitFor();
    }
    await page.evaluate(() => location.hash = 'studio');
    await page.locator('input[name="name"]').fill('RUNE•BELL');
    await page.getByRole('button',{name:'Save draft'}).click();
    await page.waitForURL('**/#studio/*');
    await page.reload();
    assert.equal(await page.locator('input[name="name"]').inputValue(), 'RUNE•BELL');
    await page.getByRole('link',{name:'Prepare a new Rune'}).click();
    await page.locator('#etch input[name="name"]').fill('RUNE•BELL');
    const [download] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download batch.yaml'}).click()]).catch(async e => { console.error(await page.locator('#main').innerText(), await page.locator('#etch').evaluate(form => [...new FormData(form)])); throw e; });
    assert.equal(download.suggestedFilename(),'batch.yaml');
    await page.click('#wallet');
    await page.locator('dialog[open]').waitFor();
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});