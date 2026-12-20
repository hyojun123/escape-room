// Run with node test.cjs [deployed URL] after installing Playwright and Chromium.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')
const url = process.argv[2] || pathToFileURL('index.html').href

async function play(browser, evidence, width, height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:width<1000})
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
  page.setDefaultTimeout(8000)
  const click = name=>page.getByRole('button',{name,exact:true}).click()
  const saved = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miren1')))
  await page.goto(url)
  await click('새 게임　→')
  const titles = ['언니의 마지막 전화','발신인 없는 편지','불 켜진 창 하나','등 뒤에서, 쾅.']
  for(let i=0; i<4; i++) {
    assert.equal(await page.locator('h2').innerText(),titles[i])
    await page.locator('.still img').evaluate(img=>img.decode())
    assert.ok(await page.locator('#intro').evaluate(m=>m.scrollHeight<=m.clientHeight+1 && m.scrollWidth<=m.clientWidth+1))
    if(i===0 && evidence===1) {
      await click('건너뛰기')
      break
    }
    if(i===1) {
      await click('이전')
      await click('27년 뒤')
      await page.reload()
      await click('프롤로그 이어보기')
      assert.equal(await page.locator('h2').innerText(),titles[1])
    }
    await page.locator('.advance').click()
  }
  assert.equal((await saved()).time,0)
  if(width===320) {
    await click('왼쪽 둘러보기')
    await page.waitForFunction(()=>document.querySelector('#view').scrollLeft<=1)
    await click('오른쪽 둘러보기')
  }
  if(width===844) {
    await page.close()
    return
  }
  await click('투숙객 명부')
  await click('×')
  for(let i=0;i<12;i++) {
    if(i===3) {
      await page.reload()
      await click('이어하기')
      await click('수첩')
      await click('프롤로그 다시 보기')
      const before=await saved()
      await click('27년 뒤')
      await click('조사로 돌아가기')
      assert.deepEqual(await saved(),before)
    }
    if([0,4,7].slice(0,evidence).includes(i)){
      await click(['탄소 복사지','필름 봉투','등기 영수증'][[0,4,7].indexOf(i)])
      await click('×')
    }
    const q=await page.evaluate(i=>puzzles[i],i)
    await click(q[1])
    if(!i) {await click('힌트');await click('확인')}
    for(const k of q[5].match(/서울|제주|부산|./g)) await page.locator('#keys').getByText(k,{exact:true}).click()
    await click(i===7?'전원 연결':'확인')
    assert.equal((await saved()).n,i+1)
    if(i!==11)await page.locator('dialog section button').first().click()
  }
  const ending=await page.locator('dialog h2').textContent()
  assert.ok(ending.startsWith(({0:'일반',1:'진',3:'히든'})[evidence]))
  assert.deepEqual(errors,[])
  console.log(width,height,ending)
  await page.close()
}
async function main(){
  const browser=await chromium.launch()
  try {
    await Promise.all([[0,1440,900],[1,390,844],[3,320,568],[0,844,390]].map(args=>play(browser,...args)))
  } finally {await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
