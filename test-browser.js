const puppeteer=require('/home/hatch/workspace/demo-video/node_modules/puppeteer');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'site'),types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/json'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,r));const port=server.address().port;const browser=await puppeteer.launch({args:['--no-sandbox']});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.setViewport({width:1280,height:900});await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,700));
await page.click('#modeStudio');await new Promise(r=>setTimeout(r,300));
let m=await page.evaluate(()=>({svgs:document.querySelectorAll('svg.ic').length,text:document.body.innerText,overflow:document.documentElement.scrollWidth-innerWidth,tabs:document.querySelectorAll('#stageTabs svg').length,stage:document.getElementById('stName').textContent}));
assert(m.svgs>=30,'svg '+m.svgs);assert(m.tabs===6);assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m.text),'emoji DOM');assert(m.overflow<=1,'overflow '+m.overflow);
// grid & trace worksheets: sizes/styles/colours render, worksheet sources/papers/toggles, prefs persist
const grid = await page.evaluate(() => {
  const cv = document.getElementById('cvStudio');
  const sig = (c) => { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data; let s = 0, red = 0, blue = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 150 && d[i + 1] < 110 && d[i + 2] < 110) red++; if (d[i + 2] > 150 && d[i] < 110) blue++; } for (let i = 0; i < d.length; i += 997) s += d[i]; return { sig: s, red, blue }; };
  const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('change')); };
  const out = { sizeOptions: document.querySelectorAll('#gridSel option').length, styleOptions: document.querySelectorAll('#gridStyleSel option').length, colourOptions: document.querySelectorAll('#gridColourSel option').length };
  const plain = sig(cv);
  set('gridSel', '4'); set('gridStyleSel', 'labelled'); set('gridColourSel', 'red');
  out.labelledRed = sig(cv);
  set('gridStyleSel', 'diagonals'); out.diagonals = sig(cv);
  set('gridStyleSel', 'centre'); out.centre = sig(cv);
  set('gridSel', '10'); set('gridStyleSel', 'classic'); set('gridColourSel', 'blue'); out.tenBlue = sig(cv);
  out.plain = plain;
  const ws = document.getElementById('cvWorksheet');
  out.wsDefault = { w: ws.width, h: ws.height, ...sig(ws) };
  set('wsSource', 'studio6'); out.wsStudio6 = sig(ws);
  set('wsPaper', 'a4-landscape'); out.wsLandscape = { w: ws.width, h: ws.height, ...sig(ws) };
  const blank = document.getElementById('wsBlank'); blank.checked = false; blank.dispatchEvent(new Event('change')); out.wsNoBlank = sig(ws);
  blank.checked = true; blank.dispatchEvent(new Event('change'));
  const labels = document.getElementById('wsLabels'); labels.checked = false; labels.dispatchEvent(new Event('change')); out.wsNoLabels = sig(ws);
  labels.checked = true; labels.dispatchEvent(new Event('change'));
  set('wsSource', 'photo'); set('wsPaper', 'a4-portrait');
  const title = document.getElementById('wsTitle'); title.value = 'Cat practice'; title.dispatchEvent(new Event('input'));
  out.wsPhoto = sig(ws);
  out.gridPrefs = JSON.parse(localStorage.getItem('pictodraw-grid') || '{}');
  out.wsPrefs = JSON.parse(localStorage.getItem('pictodraw-worksheet') || '{}');
  out.text = document.body.innerText;
  return out;
});
assert(grid.sizeOptions === 8 && grid.styleOptions === 4 && grid.colourOptions === 4, 'grid options depth ' + JSON.stringify(grid));
assert(grid.labelledRed.red > 500 && grid.labelledRed.sig !== grid.plain.sig, 'labelled red grid renders ' + JSON.stringify(grid.labelledRed));
assert(grid.diagonals.sig !== grid.labelledRed.sig && grid.centre.sig !== grid.diagonals.sig, 'grid styles render differently');
assert(grid.tenBlue.blue > 500, '10x10 blue grid renders');
assert(grid.wsDefault.w === 620 && grid.wsDefault.h === 877, 'worksheet preview A4 portrait half-size');
assert(grid.wsStudio6.sig !== grid.wsDefault.sig, 'studio6 worksheet differs');
assert(grid.wsLandscape.w === 877 && grid.wsLandscape.h === 620, 'landscape worksheet dims');
assert(grid.wsNoBlank.sig !== grid.wsLandscape.sig, 'blank page toggle changes worksheet');
assert(grid.wsNoLabels.sig !== grid.wsLandscape.sig, 'labels toggle changes worksheet');
assert(grid.wsPhoto.sig !== grid.wsDefault.sig, 'photo worksheet differs');
assert(grid.gridPrefs.size === 10 && grid.gridPrefs.colour === 'blue', 'grid prefs saved');
assert(grid.wsPrefs.source === 'photo' && grid.wsPrefs.title === 'Cat practice' && grid.wsPrefs.blank === true, 'worksheet prefs saved');
assert(grid.text.includes('Grid worksheet') && grid.text.includes('Labelled squares'), 'worksheet copy present');
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(grid.text), 'emoji DOM in grid section');
console.log('grid:', JSON.stringify({ labelledRed: grid.labelledRed, wsDefault: grid.wsDefault }));
// prefs survive reload
await page.reload({ waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, 500));
const persisted = await page.evaluate(() => ({ size: document.getElementById('gridSel').value, colour: document.getElementById('gridColourSel').value, source: document.getElementById('wsSource').value, title: document.getElementById('wsTitle').value }));
assert(persisted.size === '10' && persisted.colour === 'blue' && persisted.source === 'photo' && persisted.title === 'Cat practice', 'prefs persist ' + JSON.stringify(persisted));
await page.evaluate(() => { document.getElementById('modeStudio').click(); const s = document.getElementById('gridSel'); s.value = '4'; s.dispatchEvent(new Event('change')); const st = document.getElementById('gridStyleSel'); st.value = 'labelled'; st.dispatchEvent(new Event('change')); document.getElementById('cvWorksheet').scrollIntoView({ block: 'center' }); });
await new Promise(r => setTimeout(r, 400));
await page.screenshot({ path: path.join(__dirname, 'test-screenshot-grid.png') });
// practice studio: 8 drills render distinct references, presets, session flow, log
const practiceUi = await page.evaluate(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const sig = (c) => { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 997) s += d[i]; return s; };
  const out = { chips: document.querySelectorAll('#drillGrid .drillchip').length,
    chipIcons: document.querySelectorAll('#drillGrid svg.ic').length,
    presets: document.querySelectorAll('#practicePresets button').length, per: {} };
  const cv = document.getElementById('cvDrill');
  for (const chip of document.querySelectorAll('#drillGrid .drillchip')) {
    chip.click(); await sleep(60);
    out.per[chip.dataset.drill] = sig(cv);
  }
  out.how = document.getElementById('drillHow').textContent;
  // warm-up preset sets rounds/time, then choose a long round so the timer cannot finish mid-test
  document.querySelector('[data-practice-preset="warmup"]').click();
  out.preset = { rounds: document.getElementById('drillRounds').value, seconds: document.getElementById('drillSeconds').value,
    on: document.querySelector('[data-practice-preset="warmup"]').classList.contains('on') };
  const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('change')); };
  document.querySelector('[data-drill="blind-contour"]').click();
  set('drillRounds', '3'); set('drillSeconds', '300');
  document.getElementById('btnDrills').click(); await sleep(400);
  out.running = { stage: document.getElementById('drillStage').textContent,
    timer: document.getElementById('drillTimer').textContent,
    timerVisible: !document.getElementById('drillTimerRow').classList.contains('hidden'),
    progressVisible: !document.getElementById('drillProgressWrap').classList.contains('hidden') };
  document.getElementById('btnDrillPause').click();
  out.pauseLabel = document.getElementById('btnDrillPause').textContent;
  document.getElementById('btnDrillPause').click();
  document.getElementById('btnDrillSkip').click(); await sleep(150);
  out.afterSkip = { stage: document.getElementById('drillStage').textContent, how: document.getElementById('drillHow').textContent.slice(0, 40) };
  document.getElementById('practiceCard').scrollIntoView();
  out.text = document.body.innerText;
  return out;
});
assert(practiceUi.chips === 8 && practiceUi.chipIcons === 8, 'drill chips + icons ' + JSON.stringify(practiceUi.chips));
assert(practiceUi.presets === 4, 'session presets');
assert(new Set(Object.values(practiceUi.per)).size >= 6, 'drill references render distinctly ' + JSON.stringify(practiceUi.per));
assert(practiceUi.preset.rounds === '4' && practiceUi.preset.seconds === '60' && practiceUi.preset.on, 'warm-up preset applies');
assert(practiceUi.running.stage.includes('Round 1 of 3') && practiceUi.running.stage.includes('Blind contour'), 'session starts at focus drill ' + practiceUi.running.stage);
assert(/^0[45]:\d\d$/.test(practiceUi.running.timer), 'timer counting ' + practiceUi.running.timer);
assert(practiceUi.running.timerVisible && practiceUi.running.progressVisible, 'timer + progress visible');
assert(practiceUi.pauseLabel.includes('Resume'), 'pause toggles to resume');
assert(practiceUi.afterSkip.stage.includes('Round 2 of 3') && practiceUi.afterSkip.stage.includes('Upside-down'), 'skip advances to next drill ' + practiceUi.afterSkip.stage);
assert(practiceUi.text.includes('Practice studio') && practiceUi.text.includes('nothing here scores your drawing'), 'honest practice copy');
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(practiceUi.text), 'emoji DOM in practice');
await new Promise(r => setTimeout(r, 350));
await page.screenshot({ path: path.join(__dirname, 'test-screenshot-practice.png') });
// end session: one completed round (the skip) is logged on-device
const ended = await page.evaluate(() => {
  document.getElementById('btnDrillStop').click();
  return { done: document.getElementById('drillDone').textContent,
    log: document.getElementById('practiceLog').textContent,
    savedLog: JSON.parse(localStorage.getItem('pictodraw-practice-log') || '[]'),
    savedPrefs: JSON.parse(localStorage.getItem('pictodraw-practice') || '{}') };
});
assert(ended.done.includes('1 round logged'), 'end logs completed round ' + ended.done);
assert(ended.log.includes('1 session') && ended.log.includes('1 round ·'), 'log line ' + ended.log);
assert(ended.savedLog.length === 1 && ended.savedLog[0].kind === 'drills' && ended.savedLog[0].rounds === 1, 'log persisted');
assert(ended.savedPrefs.drill === 'blind-contour' && ended.savedPrefs.rounds === 3 && ended.savedPrefs.seconds === 300, 'practice prefs persisted');
// before/after compare: placeholder, upload a drawing, split/overlay/swap/reference
const compare = await page.evaluate(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const sig = (c) => { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 997) s += d[i]; return s; };
  const cv = document.getElementById('cvCompare');
  const out = { placeholder: sig(cv), dlDisabledBefore: document.getElementById('btnCompareDl').disabled };
  // build a fake "my drawing" PNG in-page and hand it to the file input
  const dc = document.createElement('canvas'); dc.width = 640; dc.height = 400;
  const dg = dc.getContext('2d'); dg.fillStyle = '#fff'; dg.fillRect(0, 0, 640, 400);
  dg.strokeStyle = '#222'; dg.lineWidth = 6; dg.beginPath(); dg.arc(320, 200, 140, 0, 7); dg.stroke();
  dg.beginPath(); dg.moveTo(60, 60); dg.lineTo(580, 340); dg.stroke();
  const blob = await new Promise(r => dc.toBlob(r, 'image/png'));
  const dt = new DataTransfer(); dt.items.add(new File([blob], 'my-drawing.png', { type: 'image/png' }));
  const input = document.getElementById('drawingFile'); input.files = dt.files;
  input.dispatchEvent(new Event('change')); await sleep(500);
  out.withDrawing = sig(cv);
  out.dlDisabledAfter = document.getElementById('btnCompareDl').disabled;
  const split = document.getElementById('compareSplit');
  split.value = '20'; split.dispatchEvent(new Event('input')); out.split20 = sig(cv);
  split.value = '80'; split.dispatchEvent(new Event('input')); out.split80 = sig(cv);
  out.splitVal = document.getElementById('compareSplitVal').textContent;
  document.getElementById('compareOverlayBtn').click(); out.overlay = sig(cv);
  const op = document.getElementById('compareOpacity'); op.value = '90'; op.dispatchEvent(new Event('input')); out.overlay90 = sig(cv);
  document.getElementById('compareSplitBtn').click(); out.backToSplit = sig(cv);
  document.getElementById('compareSwapBtn').click(); out.swapped = sig(cv);
  document.getElementById('compareSwapBtn').click();
  const ref = document.getElementById('compareRef'); ref.value = 'contour'; ref.dispatchEvent(new Event('change')); out.contourRef = sig(cv);
  const fit = document.getElementById('compareFit'); fit.value = 'contain'; fit.dispatchEvent(new Event('change')); out.contain = sig(cv);
  out.saved = JSON.parse(localStorage.getItem('pictodraw-compare') || '{}');
  out.text = document.body.innerText;
  document.getElementById('compareCard').scrollIntoView();
  return out;
});
assert(compare.dlDisabledBefore === true && compare.dlDisabledAfter === false, 'download unlocks with a drawing');
assert(compare.withDrawing !== compare.placeholder, 'drawing appears in compare');
assert(compare.split20 !== compare.split80, 'divider moves the split');
assert(compare.splitVal === '80%', 'split label follows');
assert(compare.overlay !== compare.split80 && compare.overlay90 !== compare.overlay, 'overlay fade + opacity work');
assert(compare.swapped !== compare.backToSplit, 'swap sides works');
assert(compare.contourRef !== compare.backToSplit, 'reference switch works');
assert(compare.contain !== compare.contourRef, 'fit mode works');
assert(compare.saved.reference === 'contour' && compare.saved.fit === 'contain', 'compare prefs persisted');
assert(compare.text.includes('Check your drawing') && compare.text.includes('does not score or grade'), 'honest compare copy');
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(compare.text), 'emoji DOM in compare');
console.log('practice+compare:', JSON.stringify({ per: practiceUi.per, log: ended.log }));
await new Promise(r => setTimeout(r, 350));
await page.screenshot({ path: path.join(__dirname, 'test-screenshot-compare.png') });
// drawing styles lab: 6 presets each render distinct ink, sliders/presets/paper work
await page.click('#modeStyles');await new Promise(r=>setTimeout(r,300));
const styles=await page.evaluate(()=>{
  const cv=document.getElementById('cvStyle');
  const sig=()=>{const d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height).data;let s=0,dark=0;for(let i=0;i<d.length;i+=4){if(d[i]<110&&d[i+1]<110&&d[i+2]<110)dark++;}for(let i=0;i<d.length;i+=997)s+=d[i];return{sig:s,darkFrac:+(dark/(cv.width*cv.height)).toFixed(4)}};
  const chips=[...document.querySelectorAll('#styleGrid .stylechip')];
  const out={chips:chips.length,chipIcons:document.querySelectorAll('#styleGrid svg.ic').length,per:{},names:[]};
  chips.forEach(ch=>{ch.click();out.per[ch.dataset.style]=sig();out.names.push(document.getElementById('styleName').textContent);});
  // back to crosshatch, then move strength slider to bold preset
  chips[0].click();const base=sig();
  document.querySelector('[data-preset="bold"]').click();const bold=sig();
  out.preset={base,bold,strength:document.getElementById('styleStrength').value,detail:document.getElementById('styleDetail').value,boldOn:document.querySelector('[data-preset="bold"]').classList.contains('on')};
  const paper=document.getElementById('stylePaper');paper.value='cream';paper.dispatchEvent(new Event('change'));
  const d=cv.getContext('2d').getImageData(2,2,1,1).data;out.paper=[d[0],d[1],d[2]];
  out.saved=JSON.parse(localStorage.getItem('pictodraw-styles')||'{}');
  out.how=document.getElementById('styleHow').textContent.length;
  out.text=document.body.innerText;
  return out;
});
assert(styles.chips===6,'style chips '+styles.chips);assert(styles.chipIcons===6,'style chip icons');
assert(new Set(styles.names).size===6,'style names '+styles.names);
for(const[id,v]of Object.entries(styles.per))assert(v.darkFrac>0.002&&v.darkFrac<0.85,id+' ink '+v.darkFrac);
assert(new Set(Object.values(styles.per).map(v=>v.sig)).size===6,'each style renders differently');
assert(styles.preset.strength==='85'&&styles.preset.detail==='70'&&styles.preset.boldOn,'bold preset applies');
assert(styles.preset.bold.sig!==styles.preset.base.sig,'preset changes render');
assert(styles.paper[0]>230&&styles.paper[1]>215&&styles.paper[2]<245&&styles.paper[2]<styles.paper[0],'cream paper '+styles.paper);
assert(styles.saved.style&&styles.saved.paper==='cream','style prefs remembered');
assert(styles.how>40,'how-to copy shown');
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(styles.text),'emoji DOM in styles');
console.log('styles:',JSON.stringify(styles.per));
await page.evaluate(()=>{document.querySelector('[data-style="stipple"]').click();document.querySelector('[data-preset="balanced"]').click();const p=document.getElementById('stylePaper');p.value='white';p.dispatchEvent(new Event('change'));document.getElementById('stylesSection').scrollIntoView();});
await new Promise(r=>setTimeout(r,400));
await page.screenshot({path:path.join(__dirname,'test-screenshot-styles.png')});
await page.screenshot({path:path.join(__dirname,'test-screenshot-desktop.png'),fullPage:true});
await page.setViewport({width:360,height:740});await new Promise(r=>setTimeout(r,300));m=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth}));assert(m.overflow<=1,'mobile overflow '+m.overflow);
await page.screenshot({path:path.join(__dirname,'test-screenshot-mobile.png'),fullPage:true});
assert(!errors.length,errors.join('; '));await browser.close();server.close();console.log('PicToDraw browser tests passed (zero-emoji DOM, studio icons, responsive)');
})().catch(e=>{console.error(e);server.close();process.exit(1)});
