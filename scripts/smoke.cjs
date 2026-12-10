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
    for (const [route, title] of Object.entries({studio:'Launch a Rune.',etch:'Prepare a Rune',receipts:'Your receipts',guide:'Protocol guide'})) {
      await page.evaluate(hash => location.hash = hash, route);
      await page.getByRole('heading',{name:title,exact:true}).first().waitFor();
    }
    await page.evaluate(() => location.hash = 'studio');
    await page.locator('input[name="name"]').fill('RUNE•BELL');
    await page.getByRole('button',{name:'Save draft'}).click();
    await page.waitForURL('**/#studio/*');
    await page.reload();
    assert.equal(await page.locator('input[name="name"]').inputValue(), 'RUNE•BELL');
    await page.locator('[data-field="execution"][data-value="pool"]').click();
    await page.getByLabel('Display name',{exact:true}).fill('Night Bell');
    await page.getByLabel('Ticker',{exact:true}).fill('NIGHT');
    await page.locator('[data-field="nameMode"][data-value="derived"]').click();
    assert.equal(await page.locator('#terms input[name="name"]').inputValue(),'NIGHTBELL');
    await page.getByLabel('Fee recipient',{exact:true}).selectOption('wallets');
    await page.getByLabel('Recipient addresses and shares').fill('11111111111111111111111111111111 100');
    const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=16;return c.toDataURL().split(',')[1]});
    await page.locator('#artFile').setInputFiles({name:'logo.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
    await page.getByAltText('Project artwork preview').waitFor();
    const [kit]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download launch kit'}).click()]);
    const {unzipSync,strFromU8}=require('fflate');
    const bytes=require('node:fs').readFileSync(await kit.path());const entries=unzipSync(bytes);
    assert.equal(JSON.parse(strFromU8(entries['launch.json'])).execution,'pool');
    assert.equal(JSON.parse(strFromU8(entries['metadata.json'])).symbol,'NIGHT');
    assert.ok(entries['logo.png'].length>0&&strFromU8(entries['batch.yaml']).includes('NIGHTBELL'));
    await page.getByRole('button',{name:'Save draft'}).click();
    await page.getByText('Draft saved on this device.').first().waitFor();
    await page.reload();
    await page.getByAltText('Project artwork preview').waitFor();
    assert.equal(await page.locator('#terms select[name="feeRoute"]').inputValue(),'wallets');
    await page.getByRole('link',{name:'Prepare a new Rune'}).click();
    await page.locator('#etch input[name="name"]').fill('RUNE•BELL');
    const [download] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download batch.yaml'}).click()]).catch(async e => { console.error(await page.locator('#main').innerText(), await page.locator('#etch').evaluate(form => [...new FormData(form)])); throw e; });
    assert.equal(download.suggestedFilename(),'batch.yaml');
    const go=hash=>page.evaluate(value=>location.hash=value,hash);
    await go('runes');await page.getByRole('searchbox',{name:'Search Runes'}).fill('nonexistent-mint');await page.getByText('No matching Runes.').waitFor();
    await page.getByRole('searchbox',{name:'Search Runes'}).fill('RuneBell');await page.locator('.is-platform').waitFor();
    await page.route('**/v3/market/runes/auction/actions',route=>route.fulfill({json:{code:0,data:{list:[{name:'RSIC•GENESIS•RUNE',auctionId:'test',event:'Sold',amount:3,unitPrice:2,price:6,timestamp:1700000000000}]}}}));
    await page.getByRole('searchbox',{name:'Search Runes'}).fill('840000:28');
    const rsic=page.locator('a[href="#bitcoin-rune/840000%3A28"]').first();
    await rsic.locator('img').waitFor();
    await rsic.click();
    await page.getByRole('img',{name:'Candlestick and traded volume chart, UTC'}).waitFor();
    assert.ok(await page.getByAltText('RSIC•GENESIS•RUNE logo').evaluate(img=>img.complete&&img.naturalWidth>0));
    await page.getByRole('button',{name:'1h',exact:true}).click();
    await page.getByRole('button',{name:'BTC',exact:true}).click();
    assert.match(await page.locator('[data-chart]').innerText(),/BTC/);
    assert.ok(await page.getByRole('link',{name:/on UniSat/}).getAttribute('href'));
    await go('guide/fees');await page.getByRole('heading',{name:'Fees and issuer proceeds'}).waitFor();
    await page.getByRole('searchbox',{name:'Find a guide'}).fill('no-such-article');await page.getByText('No matching guides.').waitFor();
    await go('verify');await page.getByLabel('Solana mint address').fill('invalid');await page.getByRole('button',{name:'Look up registration'}).click();assert.ok(await page.locator('#proof').innerText());
    await go('migrate');await page.getByLabel('Bitcoin Rune ID').fill('850000:1');await page.getByLabel('Bitcoin reserve transaction').fill('a'.repeat(64));await page.getByLabel('Solana mint').fill('11111111111111111111111111111111');await page.getByLabel('Issuer public key').fill('11111111111111111111111111111111');await page.getByLabel('Rune name',{exact:true}).fill('RUNE');
    const [record]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export asset record'}).click()]);assert.equal(record.suggestedFilename(),'runebell-asset.json');
    for(const [route,title] of Object.entries({revenue:'Revenue & fees',developers:'Integration reference',markets:'Pools & trading',treasury:'Treasury programs',buyback:'Buyback & burn',rewards:'Holder rewards',mining:'Mining',privacy:'Privacy & storage',terms:'Using RuneBell'})){
      await go(route);await page.getByRole('heading',{name:title,exact:true}).waitFor();
    }
    await page.click('#wallet');
    await page.locator('dialog[open]').waitFor();
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});