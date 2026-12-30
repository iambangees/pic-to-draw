/* PicToDraw icon registry — custom SVG icons, zero emoji UI (UMD). */
(function(root,factory){if(typeof module!=="undefined"&&module.exports)module.exports=factory();else root.PicIcons=factory();})(typeof self!=="undefined"?self:this,function(){
"use strict";var F=' fill="currentColor" stroke="none"';
var ICONS={
pencil:'<path d="M4 20l1-4L16.6 4.4a2.1 2.1 0 0 1 3 3L8 19Z"/><path d="m14.8 6.2 3 3"/><path d="M3.5 20.5c2.5-1 5-1 7.5 0s5 1 7.5 0" stroke-dasharray="1 3.4" stroke-width="2.2"/>',
image:'<rect x="3" y="4.5" width="18" height="15" rx="2.4"/><circle cx="8.6" cy="9.6" r="1.7"/><path d="m4.5 17.5 4.8-4.8 3.4 3.4 2.5-2.5 4.3 3.9"/>',
upload:'<path d="M12 16V4.5M7.5 8.5 12 4l4.5 4.5"/><path d="M4 16.5v3A1.5 1.5 0 0 0 5.5 21h13A1.5 1.5 0 0 0 20 19.5v-3"/>',
camera:'<path d="M4 8h3l1.7-2.5h6.6L17 8h3a1.5 1.5 0 0 1 1.5 1.5V19A1.5 1.5 0 0 1 20 20.5H4A1.5 1.5 0 0 1 2.5 19V9.5A1.5 1.5 0 0 1 4 8Z"/><circle cx="12" cy="14" r="3.6"/><path d="M18.7 11h.01" stroke-width="2.4"/>',
paw:'<circle cx="6.2" cy="9" r="1.8"/><circle cx="10" cy="5.8" r="1.9"/><circle cx="14.6" cy="5.8" r="1.9"/><circle cx="18" cy="9.2" r="1.7"/><path d="M12 11.2c3.2 0 5.8 2.5 5.8 5.2 0 1.9-1.5 3.1-3.4 3.1-1 0-1.5-.3-2.4-.3s-1.4.3-2.4.3c-1.9 0-3.4-1.2-3.4-3.1 0-2.7 2.6-5.2 5.8-5.2Z"/>',
bolt:'<path d="M13 2.8 5.2 13.2h5L9 21.2l7.8-10.4h-5Z"/>',
gradCap:'<path d="m12 4.5 10 4.5-10 4.5L2 9Z"/><path d="M6.5 11.2v4.6c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.6"/><path d="M22 9v5.5"/>',
shapes:'<circle cx="8" cy="8" r="4.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/><path d="m17 3.8 3.8 6.4h-7.6Z"/><path d="M3.8 20.5h7.4"/>',
outline:'<path d="M6 20c-1.8-4.5-.8-10 2.8-13.6C12 3.2 17 2.7 20 4.5c-.7 4-3 8.6-6.8 11.6C10.7 18 8 19.5 6 20Z" stroke-dasharray="3 2.4"/><circle cx="14.5" cy="9.5" r="1.2"'+F+'/>',
finish:'<path d="m4.5 12.5 5 5L19.5 6.5"/><path d="M3.5 20.5h17" stroke-dasharray="1 3.2" stroke-width="2.2"/>',
sheet:'<path d="M6.5 2.8h7L18.5 8v12.2a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 20.2V4.3A1.5 1.5 0 0 1 6.5 2.8Z"/><path d="M13.5 2.8V8h5"/><path d="M8.5 12h7M8.5 15.5h7M8.5 19h4"/>',
download:'<path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13A1.5 1.5 0 0 0 20 19.5V17"/>',
grid:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>',
flip:'<path d="M8 5 4 9l4 4"/><path d="M4.5 9H20M16 19l4-4-4-4"/><path d="M19.5 15H4"/>',
layers:'<path d="m12 3 9 4.8-9 4.8-9-4.8Z"/><path d="m3.8 12.6 8.2 4.4 8.2-4.4M3.8 16.8l8.2 4.4 8.2-4.4"/>',
play:'<path d="m8 5 11 7-11 7Z"/>',
pause:'<path d="M8 5v14M16 5v14" stroke-width="2.6"/>',
timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.8 1.8M9.5 2.8h5M12 2.8V6"/>',
stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
blockin:'<path d="M4 19 9 5l4 8 3-5 4 11Z"/><path d="M3 21h18"/>',
notan:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z"'+F+'/>',
shapemap:'<circle cx="8.5" cy="8.5" r="4.5"/><path d="m14 20 3.5-7 3.5 7Z"/><rect x="3.5" y="15" width="6" height="5" rx="1"/>',
contour:'<path d="M5 19c-1-5 1-11 5-14 3-2.3 7-2.5 9-1-.5 4.5-2.5 9-6 11.5C10.5 17.3 7.5 18.7 5 19Z"/>',
values:'<rect x="3.5" y="5" width="4" height="14" rx="1"/><rect x="10" y="5" width="4" height="14" rx="1" fill="currentColor" opacity=".55" stroke="none"/><rect x="16.5" y="5" width="4" height="14" rx="1"'+F+'/>',
hatch:'<path d="M4 20 20 4M4 14 14 4M4 8l4-4M10 20l10-10M16 20l4-4"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><path d="M12 14.8v2"/>',
sparkles:'<path d="M11 3.5l1.7 5 5 1.7-5 1.7L11 17l-1.7-5.1-5-1.7 5-1.7Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
check:'<path d="m4.5 12.5 5 5L19.5 6.5"/>',
stipple:'<circle cx="5" cy="5" r=".6"'+F+'/><circle cx="10" cy="4.4" r=".6"'+F+'/><circle cx="15" cy="5.4" r=".6"'+F+'/><circle cx="19.4" cy="4.6" r=".6"'+F+'/><circle cx="4.4" cy="10" r=".9"'+F+'/><circle cx="9" cy="9.4" r=".9"'+F+'/><circle cx="13.6" cy="10.2" r=".9"'+F+'/><circle cx="18.2" cy="9.4" r=".9"'+F+'/><circle cx="5.4" cy="15" r="1.3"'+F+'/><circle cx="10.4" cy="14.4" r="1.3"'+F+'/><circle cx="15.2" cy="15.2" r="1.3"'+F+'/><circle cx="19.6" cy="14.4" r="1.3"'+F+'/><circle cx="6" cy="19.8" r="1.7"'+F+'/><circle cx="12" cy="19.4" r="1.7"'+F+'/><circle cx="18" cy="19.8" r="1.7"'+F+'/>',
contourLines:'<path d="M12 4c4.4 0 8 3.4 8 7.6S16.6 20 12 20 4 16.6 4 12.4 7.6 4 12 4Z"/><path d="M12 7.4c2.7 0 4.8 2.1 4.8 4.7s-2.1 4.5-4.8 4.5-4.8-2-4.8-4.5 2.1-4.7 4.8-4.7Z"/><path d="M12 10.2c1.1 0 2 .9 2 2s-.9 1.9-2 1.9-2-.8-2-1.9.9-2 2-2Z"/>',
ink:'<path d="M12 2.8c2.8 3.6 4.6 7.4 4.6 10.6a4.6 4.6 0 0 1-9.2 0C7.4 10.2 9.2 6.4 12 2.8Z"/><circle cx="12" cy="13.4" r="1.6"/>',
scribble:'<path d="M3.5 8c2.5-3.4 5.5 2.6 8.5-.8s5.5 2.6 8.5-.8"/><path d="M3.5 13c2.5-3.4 5.5 2.6 8.5-.8s5.5 2.6 8.5-.8"/><path d="M3.5 18c2.5-3.4 5.5 2.6 8.5-.8s5.5 2.6 8.5-.8"/>',
palette:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 2-2.1 0-1.3 1-2.2 2.4-2.2h1.7a3.4 3.4 0 0 0 3.4-3.4C21.5 8 17.2 3.5 12 3.5Z"/><circle cx="7.6" cy="9" r="1.3"'+F+'/><circle cx="12" cy="6.8" r="1.3"'+F+'/><circle cx="16.4" cy="9.4" r="1.3"'+F+'/><circle cx="7.8" cy="14" r="1.3"'+F+'/>',
sliders:'<path d="M4 7h9M17.5 7H20M4 12h3.5M12 12h8M4 17h11M19.5 17H20"/><circle cx="15.2" cy="7" r="2.3"/><circle cx="9.7" cy="12" r="2.3"/><circle cx="17.2" cy="17" r="2.3"/>',
arrow:'<path d="M4 12h15M14 6l6 6-6 6"/>',
printer:'<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 13.5h10v7H7Z"/><path d="M17.8 11h.01" stroke-width="2.4"/>',
ruler:'<path d="m3.5 17.5 14-14 3 3-14 14Z"/><path d="m8 13 1.8 1.8M11 10l1.8 1.8M14 7l1.8 1.8"/>',
diagonals:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 3.5v17M3.5 12h17M3.5 3.5 12 12M20.5 3.5 12 12M3.5 20.5 12 12M20.5 20.5 12 12"/>',
tag:'<path d="M3.5 12.5v-9h9l8 8-9 9Z"/><circle cx="8" cy="8" r="1.6"/>',
target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.4"'+F+'/>',
eyeOff:'<path d="M4 4.5 20 19.5"/><path d="M10.6 6.2A9.6 9.6 0 0 1 12 6c4 0 7.4 2.6 9 6a13.6 13.6 0 0 1-3 3.9M6.6 8.2A13.4 13.4 0 0 0 3 12c1.6 3.4 5 6 9 6 1.5 0 3-.4 4.3-1.1"/><path d="M9.9 10.2a2.4 2.4 0 0 0 3.4 3.4"/>',
rotate:'<path d="M20.5 12a8.5 8.5 0 1 1-2.5-5.9"/><path d="M21 3.5v5h-5"/>',
compare:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><path d="M12 4.5v15"/><path d="m8.8 9.2-2 2.8 2 2.8M15.2 9.2l2 2.8-2 2.8"/>',
shuffle:'<path d="M3.5 6.5h4l9 11h4M3.5 17.5h4l2.6-3.2M14.4 9.7l2.1-3.2h4"/><path d="m18 3.8 2.7 2.7L18 9.2M18 14.8l2.7 2.7-2.7 2.7"/>',
skip:'<path d="m6 5.5 8 6.5-8 6.5Z"/><path d="M17.5 5.5v13" stroke-width="2.4"/>'
};
function icon(name,size){return '<svg class="ic" width="'+(size||20)+'" height="'+(size||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(ICONS[name]||ICONS.pencil)+'</svg>';}
function hydrate(scope){(scope||document).querySelectorAll('[data-icon]').forEach(function(el){el.innerHTML=icon(el.getAttribute('data-icon'),Number(el.getAttribute('data-icon-size'))||20);});}
return{ICONS:ICONS,icon:icon,hydrate:hydrate};
});
