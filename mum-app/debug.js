// Open the site with ?debug at the end of the address to see errors and game events on screen.
window.dbg=()=>{};
if(new URLSearchParams(location.search).has('debug')){
const box=document.createElement('pre');
box.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:35vh;overflow:auto;margin:0;padding:8px;background:#000d;color:#8f8;font:11px/1.4 monospace;white-space:pre-wrap;z-index:99';
document.body.append(box);
dbg=m=>{box.textContent+=m+'\n';box.scrollTop=box.scrollHeight;console.log(m)};
addEventListener('error',e=>dbg(e.message?`ERROR ${e.message} (${e.filename.split('/').pop()}:${e.lineno})`:`FAILED TO LOAD ${e.target.src||e.target.href}`),true);
addEventListener('unhandledrejection',e=>dbg('PROMISE ERROR '+(e.reason&&e.reason.stack||e.reason)));
const voices=()=>dbg('Voices: '+([...new Set(speechSynthesis.getVoices().map(v=>v.lang))].join(', ')||'none listed yet'));
if(window.speechSynthesis){voices();speechSynthesis.onvoiceschanged=voices}else dbg('Speech is not supported in this browser');
}