// Optional developer check. Requires Playwright and Chromium (or CHANNEL=msedge).
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

async function run() {
  const browser = await chromium.launch({channel:process.env.CHANNEL});
  const p = await browser.newPage({viewport:{width:1280,height:900}});
  const errors = [], requests = [];
  p.setDefaultTimeout(4500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  // No online requests or real provider calls, even on an accidental regression.
  let apiCalls = 0, lastRequest;
  await p.route(/^https?:\/\//,route=>{
    const r=route.request(), url=new URL(r.url());
    if(url.hostname!=='127.0.0.1')return route.abort();
    if(r.method()==='GET')return route.continue();
    if(url.pathname!=='/api/review')return route.abort();
    apiCalls++;
    lastRequest=r;
    return route.fulfill({json:{results:[{category:'price',score:89,reason:'模拟询价'}]}});
  });
  const el=id=>p.locator('#'+id);
  const importText=async text=>{
    await el('import').click();
    await el('raw').fill(text);
    await el('run').click();
  };
  let server;
  try {
    await p.goto(pathToFileURL(path.join(root,'index.html')).href);
    assert.equal(await p.locator('.entry').count(),10);
    await el('next').click();
    assert.equal(await p.locator('.entry').count(),2);
    await el('prev').click();
    await p.locator('.metric').nth(1).click();
    assert.equal(await p.locator('.entry').count(),3);
    await el('ai').click();
    assert.equal(await el('key').isVisible(),false);
    await el('aiDialog').locator('.close').click();
    await importText('我想买一套，多少钱？\nKak, berapa harganya?\nI need a refund.');
    assert.equal(await p.locator('.entry').count(),3);
    await el('category').selectOption('question');
    await el('note').fill('=1+1');
    await el('status').selectOption('working');
    await el('export').click();
    const [dl]=await Promise.all([p.waitForEvent('download'),el('allCsv').click()]);
    await el('import').click();
    await el('file').setInputFiles(await dl.path());
    await el('run').click();
    assert.equal(await el('note').inputValue(),'=1+1');
    assert.equal(await el('status').inputValue(),'working');
    assert.equal(await el('category').inputValue(),'question');
    await el('search').fill('Kak');
    assert.equal(await p.locator('.entry').count(),1);
    assert.equal(await el('language').textContent(),'印尼语');
    await el('search').clear();
    await el('more').click();
    await el('keywords').fill('Kak');
    await el('apply').click();
    await importText(JSON.stringify([{text:'Hi <img src=x onerror=alert(1)>',url:'javascript:alert(1)'},{text:'Kak, mau daftar!',platform:'TikTok'}]));
    await el('search').fill('Hi');
    assert.equal(await el('quote').locator('img').count(),0);
    assert.ok(await el('origin').isHidden());
    await el('search').clear();
    await p.setViewportSize({width:360,height:740});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
    await p.locator('.entry button').first().click();
    assert.equal(await el('language').textContent(),'印尼语');
    assert.deepEqual(requests,[]);
    console.log('PASS offline workflow, CSV restore, mobile layout and zero network requests');

    server=spawn(process.env.PYTHON||'python',['-B','serve.py','--no-browser'],{cwd:root,windowsHide:true});
    const [info]=await once(server.stdout,'data');
    const url=info.toString().split(/\r?\n/)[0];
    assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
    await p.setViewportSize({width:1280,height:900});
    await p.goto(url);
    await importText('text,author,note\nHow much?,demo,secret note\nThanks,other,hidden');
    await p.locator('.entry input').first().check();
    await el('ai').click();
    assert.equal(await el('preview').textContent(),'How much?');
    await el('key').fill('local-test-only');
    assert.ok(await el('send').isDisabled());
    assert.equal(apiCalls,0);
    await el('consent').check();
    await el('send').click();
    await el('aiDialog').waitFor({state:'hidden'});
    assert.equal(apiCalls,1);
    assert.equal(lastRequest.headers()['x-reply-triage'],'1');
    assert.deepEqual(lastRequest.postDataJSON(),{key:'local-test-only',texts:['How much?']});
    assert.equal(await el('method').textContent(),'AI 复核');
    assert.equal(await el('key').inputValue(),'');
    assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
    assert.ok(requests.every(url=>new URL(url).hostname==='127.0.0.1'));
    assert.deepEqual(errors,[]);
    console.log('PASS local server, consent, selected text only and key reset (mock API)');
  } finally {
    if(server)server.kill();
    await browser.close();
  }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
