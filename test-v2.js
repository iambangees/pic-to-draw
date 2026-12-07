const puppeteer = require('/home/hatch/workspace/demo-video/node_modules/puppeteer');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 1000, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
  page.on('pageerror', e => console.log('pageerror:', String(e).slice(0, 200)));
  await page.goto('http://127.0.0.1:8903/', { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(1500);

  const stats = await page.evaluate(() => {
    function analyze(cv) {
      const g = cv.getContext('2d', { willReadFrequently: true });
      const d = g.getImageData(0, 0, cv.width, cv.height).data;
      const distinct = new Set(); let dark = 0, n = cv.width * cv.height;
      for (let i = 0; i < d.length; i += 4) {
        distinct.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]);
        if (d[i] < 100 && d[i + 1] < 100 && d[i + 2] < 100) dark++;
      }
      return { distinct: distinct.size, darkFrac: +(dark / n).toFixed(3), sample: [...distinct].slice(0, 8) };
    }
    const out = { quick1: analyze(document.getElementById('cvStep1')) };
    document.getElementById('modeStudio').click();
    const stages = ['blockin', 'notan', 'shapemap', 'contour', 'values', 'finish'];
    out.stages = {};
    // reach the internal stage canvases via the download path: click tabs and read viewer
    const tabs = document.querySelectorAll('#stageTabs button');
    stages.forEach((id, i) => {
      tabs[i].click();
      out.stages[id] = analyze(document.getElementById('cvStudio'));
    });
    return out;
  });
  console.log(JSON.stringify(stats, null, 1));

  const checks = [];
  const S = stats.stages;
  checks.push(['quick step1 has ink', stats.quick1.darkFrac > 0.005]);
  checks.push(['blockin pale + few levels', S.blockin.distinct <= 5 && S.blockin.darkFrac === 0]);
  checks.push(['notan strictly 2 values', S.notan.distinct === 2]);
  checks.push(['notan balanced', S.notan.darkFrac > 0.05 && S.notan.darkFrac < 0.95]);
  checks.push(['shapemap tints + edges', S.shapemap.distinct >= 4 && S.shapemap.distinct <= 6]);
  checks.push(['contour sparse lines', S.contour.darkFrac > 0.003 && S.contour.darkFrac < 0.3]);
  checks.push(['values exactly 4 grays', S.values.distinct === 4]);
  checks.push(['finish denser than contour', S.finish.darkFrac > S.contour.darkFrac]);
  checks.push(['finish black/white only', S.finish.distinct === 2]);

  // tools: grid, flip, onion
  const tools = await page.evaluate(async () => {
    const sleep2 = ms => new Promise(r => setTimeout(r, ms));
    const cv = document.getElementById('cvStudio');
    const sig = () => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let s = 0; for (let i = 0; i < d.length; i += 997) s += d[i]; return s; };
    const plain = sig();
    document.getElementById('gridSel').value = '4';
    document.getElementById('gridSel').dispatchEvent(new Event('change'));
    const withGrid = sig();
    let blue = 0; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 150 && d[i] < 120) blue++;
    document.getElementById('btnFlip').click();
    const transform = cv.style.transform;
    const onion = document.getElementById('onion');
    onion.value = 50; onion.dispatchEvent(new Event('input'));
    const withOnion = sig();
    return { gridChanged: withGrid !== plain, bluePixels: blue, transform, onionChanged: withOnion !== withGrid };
  });
  console.log('tools:', JSON.stringify(tools));
  checks.push(['grid draws blue lines', tools.gridChanged && tools.bluePixels > 100]);
  checks.push(['flip applies scaleX(-1)', tools.transform.includes('scaleX(-1)')]);
  checks.push(['onion changes viewer', tools.onionChanged]);

  // player advances
  const before = await page.evaluate(() => document.getElementById('stName').textContent);
  await page.evaluate(() => document.getElementById('btnPlay').click());
  await sleep(1900);
  const during = await page.evaluate(() => document.getElementById('stName').textContent);
  await page.evaluate(() => document.getElementById('btnPlay').click());
  checks.push(['player advances stage', before !== during]);
  console.log('player:', before, '->', during);

  // practice starts and counts
  await page.evaluate(() => document.getElementById('btnPractice').click());
  await sleep(1400);
  const prac = await page.evaluate(() => ({
    timer: document.getElementById('practiceTimer').textContent,
    stage: document.getElementById('practiceStage').textContent,
    stageShown: document.getElementById('stName').textContent,
  }));
  console.log('practice:', JSON.stringify(prac));
  checks.push(['practice running stage 1', /Block-in/.test(prac.stage) && prac.stageShown === 'Block-in']);
  checks.push(['practice timer counting', /^0[23]:\d{2}$/.test(prac.timer) || /^19:5\d$/.test(prac.timer)]);
  await page.evaluate(() => document.getElementById('btnPracticeStop').click());

  let fail = 0;
  checks.forEach(([name, ok]) => { console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name); if (!ok) fail++; });
  await page.evaluate(() => document.getElementById('modeStudio').click());
  await page.evaluate(() => document.querySelectorAll('#stageTabs button')[2].click());
  await page.screenshot({ path: __dirname + '/test-shapemap.png' });
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
