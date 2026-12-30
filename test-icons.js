const assert=require('assert'),fs=require('fs'),path=require('path');
const I=require('./site/icons.js'),H=require('./site/studio-helpers.js');
assert(Object.keys(I.ICONS).length>=45);
for(const n of ['pencil','image','upload','camera','paw','bolt','gradCap','sheet','download','grid','flip','layers','play','pause','timer','blockin','notan','shapemap','contour','values','hatch','stipple','contourLines','ink','scribble','palette','sliders','printer','ruler','diagonals','tag','target','eyeOff','rotate','compare','shuffle','skip'])assert(I.ICONS[n],n);
assert(H.practiceSchedule(1200).reduce((a,s)=>a+s.seconds,0)===1200);
const src=['index.html','icons.js','sw.js'].map(f=>fs.readFileSync(path.join(__dirname,'site',f),'utf8')).join('\n');
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(src),'emoji left');
assert(src.includes('pic-to-draw-pwa-v12')&&src.includes('./icons.js'));
console.log(`PicToDraw icon tests passed (${Object.keys(I.ICONS).length} icons)`);
