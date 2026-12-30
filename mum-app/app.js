const $=i=>document.getElementById(i),V=THREE,wait=s=>new Promise(r=>setTimeout(r,s*1000));
const R=new V.WebGLRenderer({antialias:true});document.body.prepend(R.domElement);
const S=new V.Scene(),C=new V.PerspectiveCamera(62,1,.1,120);S.background=new V.Color(0xbfd8ee);
const hemi=new V.HemisphereLight(0xffffff,0x665544,1);S.add(hemi);
function m(g,c,x,y,z,p=S){const o=new V.Mesh(g,new V.MeshLambertMaterial({color:c}));o.position.set(x,y,z);p.add(o);return o}
const box=(w,h,d,c,x,y,z,p)=>m(new V.BoxGeometry(w,h,d),c,x,y,z,p),ball=(r,c,x,y,z,p)=>m(new V.SphereGeometry(r,18,14),c,x,y,z,p),cyl=(r,h,c,x,y,z,p)=>m(new V.CylinderGeometry(r,r,h,14),c,x,y,z,p);
box(90,.2,30,0xa89a82,0,-.1,0);
// home room
box(10,4,.2,0xf1ddbd,0,2,-4);box(1.4,2.6,.1,0x6b432b,-3,1.3,-3.85);box(2,1.3,.1,0x9fd0ee,1.5,2.2,-3.85);box(2.4,.15,1,0x8b5a35,1.5,.9,-3);[0,1,2].forEach(i=>cyl(.15,.4,[0xb0b6bd,0xc9772f,0x4d7b56][i],.8+i*.6,1.2,-3));
// school
box(14,5,1,0xe6bd63,30,2.5,-9);for(let i=0;i<6;i++)box(1,1.2,.1,0x5d7fa6,25+i*2,2.8,-8.4);box(2,2.6,.1,0x3b3f6e,30,1.3,-8.4);
const bell=cyl(.35,.5,0xd4a21e,32,3.6,-8);
function person(x,z,s,shirt){const g=new V.Group();g.position.set(x,0,z);g.scale.setScalar(s);S.add(g);[-.15,.15].forEach(d=>cyl(.11,.8,0x2d3560,d,.4,0,g));cyl(.28,.8,shirt,0,1.2,0,g);ball(.32,0xc28560,0,1.92,0,g);ball(.33,0x23150f,0,2.03,-.08,g);[-.11,.11].forEach(d=>ball(.045,0x140c08,d,1.95,.3,g));g.arms=[-1,1].map(d=>{const a=new V.Group();a.position.set(d*.36,1.5,0);g.add(a);cyl(.07,.7,0xc28560,0,-.33,0,a);return a});return g}
const son=person(29.2,1.6,.62,0xf2f2f2);box(.5,.6,.3,0x2f6fbd,0,1.2,-.35,son);
const kids=[0,1,2,3,4].map(i=>person(26+i*2,-4-i%2,.6,0xf2f2f2)),guard=person(-30,0,1,0x8a7b52),home=person(.8,.8,.62,0x1f7a6d);home.visible=false;
let px=0,yaw=0,down,walking=0,ringing=false;
R.domElement.onpointerdown=e=>down=[e.clientX,yaw];onpointerup=()=>down=null;onpointermove=e=>{if(down)yaw=Math.max(-.8,Math.min(.8,down[1]+(e.clientX-down[0])/250))};
onresize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};onresize();
(function loop(t=0){requestAnimationFrame(loop);const s=t/1000;C.position.set(px,1.6+(walking?Math.sin(s*9)*.05:0),5);C.rotation.set(-.08,yaw,0);
son.position.y=Math.abs(Math.sin(s*5))*.1;son.arms[1].rotation.z=2.3+Math.sin(s*9)*.3;home.arms[1].rotation.z=2+Math.sin(s*4)*.3;bell.rotation.z=ringing?Math.sin(s*30)*.5:0;kids.forEach((k,i)=>k.position.x=25+((s*.7+i*2.2)%10));R.render(S,C)})();
let ac,mute=false;
function tone(f,d=.2,type='sine'){if(mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(.06,ac.currentTime+.02);g.gain.linearRampToValueAtTime(0,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function buzz(){navigator.vibrate&&navigator.vibrate([200,80,200])}
// one voice at a time: each line waits for the one before it
let chain=Promise.resolve(),gen=0,pending=0,stop=null;
function hush(){gen++;pending=0;chain=Promise.resolve();stop&&stop();window.speechSynthesis&&speechSynthesis.cancel();$('sub').textContent=''}
function say(who,text,pitch=1){const g=gen;pending++;return chain=chain.then(()=>g===gen&&speak(who,text,pitch)).then(()=>{if(g===gen)pending--})}
function speak(who,text,pitch){return new Promise(res=>{const t=T(text);$('sub').textContent=T(who)+': '+t;dbg('say: '+t);
let timer;const done=()=>{clearTimeout(timer);if(stop===done)stop=null;setTimeout(res,300)};stop=done;
const read=Math.max(1.2,t.length*.095),ss=window.speechSynthesis,code=['en','hi'][lang];
const vs=ss?ss.getVoices():[],voice=vs.find(v=>v.lang.toLowerCase().startsWith(code));
// muted or no suitable voice: keep the subtitle up long enough to read
if(mute||!ss||(vs.length&&!voice)){timer=setTimeout(done,read*1000);return}
const u=new SpeechSynthesisUtterance(t);u.lang=voice?voice.lang:code+'-IN';if(voice)u.voice=voice;u.pitch=pitch;u.rate=.85;
u.onend=u.onerror=done;timer=setTimeout(done,(read*2+3)*1000);ss.speak(u)})}
let view='home',sms=[],caller=null,onCall=false,dial='',spoken='',f={},log=[],todo=[],waiting=null,secs=0;
const act=(...n)=>new Promise(r=>waiting={n,r});
function fire(e){dbg('event: '+e+(waiting&&waiting.n.includes(e)?'':' (nothing was waiting)'));if(waiting&&waiting.n.includes(e)){const w=waiting;waiting=null;w.r(e)}}
const mark=t=>log.push($('time').textContent+'  '+T(t));
let lang=0;const D={};WORDS.split('\n').forEach(l=>{const a=l.split('|');D[a[0]]=a});
const T=x=>{const a=D[String(x).replace(/\n/g,'¶')];return a?a[lang].replace(/¶/g,'\n'):x};
function btn(t,fn,c='row',p=$('scr')){const b=document.createElement('button');b.textContent=T(t);b.className=c;b.onclick=fn;p.append(b);return b}
function txt(t){const d=document.createElement('p');d.textContent=T(t);$('scr').append(d)}
function open(v){view=v;dial='';draw()}
let noteTimer;
function notify(title,body,to){clearTimeout(noteTimer);const n=$('note');n.textContent=T(title)+'\n'+T(body).slice(0,34)+'…';n.style.whiteSpace='pre';n.style.display='block';n.onclick=()=>{n.style.display='none';open(to)};tone(1200,.15);buzz();noteTimer=setTimeout(()=>n.style.display='none',6000)}
function text(from,body){sms.unshift([T(from),T(body)]);notify(from,body,'msg');if(view==='msg')draw()}
const APPS=[['Messages','💬','#1a73e8','msg'],['Phone','📞','#1e8e5a','phone'],['WaveChat','🌊','#0f9d8a','chat'],['Shop','🛍️','#e8710a','shop'],['Photos','🖼️','#8e44ad'],['Camera','📷','#444a55'],['Bank','🏦','#b3261e','bank'],['Torch','🔦','#5f6368'],['Music','🎵','#d81b60'],['Maps','📍','#2e7d32'],['Clock','⏰','#283593']];
function icon([n,e,c,v],p){const b=document.createElement('button');b.className='app';const i=document.createElement('i');i.textContent=e;i.style.background=c;b.append(i,T(n));b.onclick=()=>v&&open(v);p.append(b)}
function dock(){$('nav').innerHTML='';[['Home','⚪','#0000','home'],APPS[1],APPS[0],APPS[2]].forEach(a=>icon(a,$('nav')))}
const seen=new Set();
function hint(key,msg){if(seen.has(key))return;seen.add(key);const h=$('hint');h.textContent='👉 '+T(msg)+'  ['+T('Got it')+']';h.style.display='block';h.onclick=()=>h.style.display='none'}
function boom(f=55,d=1.4){tone(f,d,'sawtooth');tone(f*1.06,d,'square');navigator.vibrate&&navigator.vibrate([300,100,300])}
async function reveal(){const c=$('ctext');$('card').style.display='block';$('card').className='hack';c.textContent='';hush();
for(const line of ['THE OTHER SIDE','He read your status: "School pickup daily at 3:30".','1:10 · He sent the "parcel" SMS, guessing you had ordered something.',...(f.card?['The ₹5 page gave him your card details.']:[]),'3:30 · He called when your hands and mind were full.','He was watching from the very beginning.','There was no delivery boy at your door.\nHe never left his chair.']){const p=document.createElement('p');p.textContent=T(line);c.append(p);boom();await wait(2.6)}
await new Promise(done=>btn('See your day',()=>{$('card').className='';done()},'',c))}
function draw(){const s=$('scr');s.innerHTML='';$('phone').classList.toggle('wall',view==='home');$('hint').style.display='none';
if(view==='home'&&f.leave)hint('leave','Tap the green button when you are ready to go.');
if(view==='ring')hint('ring','Tap Answer or Decline.');
if(view==='msg'&&sms.some(m=>m[1].includes('●')))hint('copy','Tap the code message to copy it.');
if(view==='phone'&&f.copied&&!f.dialed)hint('paste','Tap Paste, then Call.');
if(view==='phone'&&f.lost&&!f.clear)hint('stop','To stop forwarding: type ##002# and press Call.');
if(view==='bank')hint('bank','Block the card here if money moves.');
if(view==='web')hint('web','Choose a category, get the OTP, attach proof, then submit.');
if(view==='ring'){txt(T('Incoming call')+'\n'+T(caller));s.lastChild.style.cssText='white-space:pre;text-align:center;font-size:22px;margin:30px 0';btn('Answer',()=>fire('answer'),'row go');btn('Decline',()=>fire('decline'),'row no')}
if(view==='home'){txt(todo.length?'On your mind:':'');todo.forEach(t=>txt('• '+T(t)));if(f.leave)btn('Lock phone and leave for school',()=>fire('leave'),'row go');const g=document.createElement('div');g.className='apps';s.append(g);APPS.forEach(a=>icon(a,g))}
if(view==='msg'){if(!sms.length)txt('No messages');sms.forEach(([a,b])=>{const d=btn(a+'\n'+b,()=>{if(b.includes('482 913'))f.read=1;if(b.includes('prcl')){f.link=1;mark('You tapped the tracking link.');d.textContent=T('Page: "Hi! Your parcel is pending. Rider will call."');btn('Pay ₹5 redelivery fee by card',e=>{f.card=1;mark('You paid ₹5 on the link. He now has your card details.');e.target.textContent=T('Payment received')},'row go')}if(b.includes('●'))f.copied=1,d.textContent=b+'\n✓ '+T('Copied');});d.style.whiteSpace='pre-wrap'})}
if(view==='bank'){txt('My card •••• 4821');if(f.blocked)txt('✓ Card blocked');else btn('Block card now',()=>{f.blocked=1;mark('You blocked the card.');open('bank');fire('did')},'row no')}
if(view==='shop'){txt('My orders');['Kurti: out for delivery today','School bag: arriving Friday','Cooker gasket: arriving Saturday'].forEach(t=>btn(t,()=>{}));txt('Delivery code is needed only at your door.')}
if(view==='chat'){if(f.lost&&!f.back){txt('WaveChat\nYour number is now registered on another phone.');btn('Verify my number again',()=>{if(!f.clear){say('Phone','The verification call is being forwarded elsewhere.');return}text('WaveChat','Your login code is 731 204. Do not share it.');open('verify')},'row go')}else{txt('WaveChat\nFamily, School Parents, Sunita (sister)');txt('My status: School pickup daily at 3:30! 🏫')}}
if(view==='phone'||view==='verify'){if(view==='phone'){const cs=document.createElement('div');cs.className='contacts';s.append(cs);if(!f.lost)btn('Contact: Watchman',()=>contact('watch'),'',cs);btn('Contact: Sunita (sister)',()=>contact('sis'),'',cs)}else txt('Enter your WaveChat code');
const o=document.createElement('p');o.style.cssText='font-size:22px;text-align:center;min-height:28px';o.textContent=dial;s.append(o);const g=document.createElement('div');g.className='grid';s.append(g);
[...'123456789*0#'].forEach(k=>btn(k,()=>{dial+=k;o.textContent=dial;tone(500+k.charCodeAt(0)*8,.08)},'',g));btn('⌫',()=>{dial=dial.slice(0,-1);o.textContent=dial},'',g);if(f.copied&&view==='phone')btn('Paste',()=>{dial='*21*●●●●●#';o.textContent=dial},'',g);btn(view==='verify'?'Verify':'Call',place,'go',g)}
if(view==='web'){txt('PRACTICE ONLY. Not the government website.');const q=document.createElement('select');q.style.width='100%';['Choose category','Financial fraud','Other cybercrime'].forEach(t=>q.add(new Option(T(t))));s.append(q);let proof=0,otp=0;btn('Send practice OTP',()=>{otp=1;text('PRACTICE','Your practice OTP is 4321')});btn('Attach screenshots and payment proof',e=>{proof=1;e.target.textContent='✓ '+T('Proof attached')});btn('Submit complaint',()=>{if(q.selectedIndex!==1||!proof||!otp){say('Phone',q.selectedIndex!==1?'Money was lost, so which category?':!otp?'Verify your mobile first.':'Add your proof.');return}text('PRACTICE','Saved. Acknowledgement PR-000123. Use it to track.');fire('filed')},'row go')}}
function place(){const d=dial;dial='';if(view==='verify'){if(d==='731204'){f.back=1;mark('You got your account back.');open('chat');fire('did')}else draw();return}
if(d.includes('●')){f.dialed=1;mark('You dialled the pasted code. Call forwarding switched on.');say('Phone','Call forwarding activated.');fire('dialed')}
else if(d==='##002#'){f.clear=1;mark('You cancelled all call forwarding.');say('Phone','All call forwarding erased.');notify('Phone','✓ Forwarding stopped','home');todo=todo.filter(t=>!t.includes('##'));fire('did')}
else if(d==='1930'){f.helped=1;mark('You called 1930.');say('Operator','Tell me the amount and time. Then complete the complaint online.');fire('did')}
else say('Phone','That number is not reachable.');draw()}
function contact(who){
if(who==='watch'){if(!onCall){say('Watchman','Madam, I am at the gate. Tell me if a parcel is coming.');return}
say('Watchman','No delivery man has come, madam. Your gate is quiet.');mark('You checked with the watchman.');fire('watch')}
else if(f.lost){say('Sunita','What? That message was not you? Good you called!');f.warned=1;todo=todo.filter(t=>!t.startsWith('Warn'));fire('did')}
else say('Sunita',onCall?'Didi, read the full message before you tell anyone anything.':'Didi, I am at work. Talk in the evening!')}
function callbar(){const c=$('call');c.style.display=onCall?'block':'none';if(!onCall)return;c.innerHTML='';const t=document.createElement('div');t.id='dur';c.append(T('On call: Delivery')+' ',t);
btn('Speak digits',()=>{const n=prompt0();},'',c);btn('Hang up',()=>{endCall();fire('hang')},'no',c);
if(f.stage==='copy')btn('I will not copy paste',()=>fire('refuse'),'',c);if(f.stage==='push')btn('Type as he says',()=>fire('typed'),'',c);hint('call','Speak digits says a code to the caller. Hang up ends the call. You can still open other apps.')}
function prompt0(){const s=$('scr');view='say';s.innerHTML='';spoken='';txt('Say the numbers aloud, one by one');const o=document.createElement('p');s.append(o);const g=document.createElement('div');g.className='grid';s.append(g);[...'1234567890'].forEach(k=>btn(k,()=>{spoken+=k;o.textContent='"'+spoken+'"';say('You',k);if(spoken.length===6){if(spoken==='482913')fire('said');else{spoken='';say('Delivery','Wrong code madam, check the SMS.')}}},'',g))}
function endCall(){onCall=false;callbar();hush();open('home')}
function card(t,b){return new Promise(r=>{$('card').style.display='block';const c=$('ctext');c.textContent=T(t);btn(b,()=>{$('card').style.display='none';r()},'',c)})}
setInterval(()=>{if(onCall&&$('dur')){secs++;$('dur').textContent='00:'+String(secs%60).padStart(2,'0')}},1000);
function ringer(){return setInterval(()=>{tone(880,.3,'square');setTimeout(()=>tone(660,.3,'square'),350);buzz()},1500)}
function el(tag,t,c){const e=document.createElement(tag);e.textContent=t;if(c)e.className=c;$('ctext').append(e);return e}
function welcome(){return new Promise(done=>{const k=$('card');k.style.display='block';k.className='calm';
el('div','🌤️','sun');el('h1',"Mum's Afternoon");el('h2','मम्मी की दोपहर');
el('p','A quiet afternoon. A few parcels on the way.\nWhat would you notice?');
el('p','एक शांत दोपहर। कुछ पार्सल रास्ते में हैं।\nआप क्या पकड़ पाएँगे?');
['English','हिन्दी'].forEach((n,i)=>btn(n,()=>{lang=i;ac=new AudioContext();window.speechSynthesis&&speechSynthesis.speak(new SpeechSynthesisUtterance(''));
$('look').textContent=T('Look up');$('mute').textContent=T('Sound on');document.documentElement.lang=['en','hi'][i];dock();done()},'',$('ctext')));
el('p','A safe pretend game · एक सुरक्षित खेल','small')})}
function disclaimer(){return new Promise(done=>{$('ctext').textContent='';el('h2',T('Before you begin'));el('p',T('This is only a game, a safe simulator.'));
const u=el('ul','');['📱 The phone on screen is pretend.','🔒 Nothing on your real phone is opened, taken or changed.','🧪 Every name, number, code and payment is made up.','🔔 It may play sounds and vibrate. Never type your real details.'].forEach(t=>{const i=document.createElement('li');i.textContent=T(t);u.append(i)});
const vs=window.speechSynthesis?speechSynthesis.getVoices():[];if(lang&&vs.length&&!vs.some(v=>v.lang.startsWith('hi')))el('p',T('No Hindi voice was found, so lines will show as text.'),'small');
btn('Sounds good',done,'',$('ctext'))})}
async function story(){
await welcome();
await disclaimer();
await card('How to use your phone\n\n💬 Messages: read SMS. Tap a popup to open it.\n📞 Phone: call a contact or dial a number.\n🌊 WaveChat: your family chats.\n📋 Copy: tap a message with a code. Then Phone → Paste → Call.\n👀 Look up: lower the phone and see around you.','I am ready');
$('card').style.display='block';$('card').className='calm';$('ctext').textContent='1:10\n'+T('A quiet afternoon at home');
tone(523,.8);setTimeout(()=>tone(659,1),250);await wait(2.4);$('card').style.display='none';$('card').className='';
$('time').textContent='1:10';f.leave=1;todo=['Three parcels are coming','Pick up Aarav at 3:30'];open('home');
const leave=act('leave');await say('You (thinking)','Lunch is done. Did the kurti ship?');await wait(1);text('AX-PRCEL','Your parcel arrives today. track: prcl-help.in/8f2');
await leave;f.leave=0;todo=[];
await card('3:30 pm. School gate.','Look around');px=30;$('time').textContent='3:30';$('hold').classList.add('low');walking=1;
ringing=true;const b=setInterval(()=>tone(1500,.12,'triangle'),140);await wait(2);clearInterval(b);ringing=false;walking=0;await say('School bell','Trrrring!');
await say('Aarav','Mummy! Mummy! I got a star today!',1.7);await say('Aarav','Teacher said my drawing is best. See! See!',1.7);await wait(1);
$('hold').classList.remove('low');caller='Delivery Rider';let r;
for(let i=0;i<2;i++){open('ring');const x=ringer();r=await act('answer','decline');clearInterval(x);if(r==='answer')break;open('home');await say('Aarav','Who was that, Mummy?',1.7);await wait(1)}
if(r!=='answer'){mark('You declined an unexpected call twice.');return finish()}
onCall=true;secs=0;callbar();open('home');const first=act('said','hang','watch');
await say('Delivery','Madam, parcel is here. Your door is locked.');await wait(1);
if(onCall){f.card?text('MyBank','482 913 is your OTP for a card payment of ₹24,999. Do not share.'):text('WaveChat','482 913 is your WaveChat login code. Do not share it.');say('Delivery','I sent you an OTP. Tell me fast, I will leave it with watchman.');}
const n=setInterval(()=>!pending&&view!=='say'&&say(secs%2?'Aarav':'Delivery',secs%2?'Mummy, I am hungry. Mummy, listen!':'Madam please, I have ten more deliveries!',secs%2?1.7:1),11000);
r=await first;
if(r==='said'&&f.card){mark('You told him your bank OTP.');clearInterval(n);endCall();return golden()}
if(r==='said'){mark(f.read?'You read the warning, but still gave the code under pressure.':'You gave the code without reading what it was for.');
open('home');say('Delivery','Arre, code expired. I sent one more message. Copy, paste in phone and press call.');text('Delivery Rider','To connect rider dial: *21*●●●●●# (tap to copy)');f.stage='copy';callbar();r=await act('dialed','hang','watch','refuse');
if(r==='refuse'){mark('You refused to copy and paste.');say('Delivery','No problem madam, then type it yourself. I will tell you each key.');f.stage='push';callbar();r=await act('typed','hang');
if(r==='typed'){f.dialed=1;mark('You typed the code as he said. Call forwarding switched on.');r='dialed'}}
f.stage=''}
clearInterval(n);if(onCall)endCall();
if(r!=='dialed'){mark('You broke off the call before the trap closed.');return finish()}
await card('7:45 pm. Home.\nThe phone has been strangely quiet.','Continue');px=0;S.background.set(0x2b2f55);hemi.intensity=.6;home.visible=true;$('time').textContent='7:45';f.lost=1;
todo=['Why is WaveChat logged out?'];open('home');notify('WaveChat','You have been logged out of this phone','chat');
say('Aarav','Mummy, Sunita mausi is asking on my tablet why you need three thousand rupees.',1.7);todo=['Warn Sunita before she pays','Stop the forwarding (code starts ##)','Get WaveChat back'];draw();
let late=setTimeout(()=>{if(!f.warned){f.paid=1;mark('Sunita sent ₹3,000 to the scammer.');notify('Sunita','Sent ₹3000. Check once?','phone');todo.push('Money went: call 1930');if(view==='home')draw()}},45000);
while(!(f.warned&&f.clear&&f.back&&(!f.paid||f.helped))){await act('did');if(f.paid&&!f.helped&&!todo.some(t=>t.includes('1930')))todo.push('Money went: call 1930')}
clearTimeout(late);if(f.warned&&!f.paid)mark('You warned Sunita in time.');
if(f.paid){say('You (thinking)','Now the written complaint, with proof.');open('web');await act('filed');mark('You practised filing a complaint.')}
finish()}
async function golden(){
await card('GOLDEN HOUR\nOne second is one minute now. Aarav still needs you. Watch your phone.','Continue');
let min=0;const clk=setInterval(()=>{min++;const x=15*60+31+min;$('time').textContent=(Math.floor(x/60)-12)+':'+String(x%60).padStart(2,'0');
if(min===2){f.debit=1;text('MyBank','₹24,999 debited from card •••• 4821. Not you? Block the card.')}
if(min===6)say('Aarav','Mummy, can we get ice cream?',1.7);
if(min===12&&!f.blocked){f.second=1;mark('A second payment of ₹9,999 went through.');text('MyBank','₹9,999 debited from card •••• 4821.')}},1000);
todo=['Block the card (Bank app)','Call 1930 (Phone)'];open('home');
while(!(f.blocked&&f.helped))await act('did');
mark('Minutes taken to block and report:');log[log.length-1]+=' '+min;clearInterval(clk);todo=[];
open('web');await act('filed');mark('You practised filing a complaint.');finish()}
async function finish(){await chain;await wait(2);$('hint').style.display='none';await reveal();const tips=f.card?'An OTP message says what it is for. Read it all. Never tell it on a call.':f.dialed?'Never dial or paste a code a caller gives you. ##002# cancels forwarding.':'Read what a code is for. Check with someone you know.';
await card(T('Replay of your day')+'\n\n'+log.join('\n\n')+'\n\n'+T(tips)+'\n'+T('A delivery code is only for a parcel in front of you.\nReal help in India: 1930 and cybercrime.gov.in. Recovery is not guaranteed.'),'Continue');$('card').className='note';await card('In real life, there is no "play again".\nOne call can be enough.\nSo pause. Read. Check.\nStay aware.','Practise once more');location.reload()}
$('look').onclick=e=>{const l=$('hold').classList.toggle('low');e.target.textContent=T(l?'Raise phone':'Look up')};
$('mute').onclick=e=>{mute=!mute;e.target.textContent=T(mute?'Sound off':'Sound on');mute&&speechSynthesis&&speechSynthesis.cancel()};
dock();
story();
// laptop keyboard works on the keypad too
addEventListener('keydown',e=>{if(view!=='phone'&&view!=='verify')return;const k=[...document.querySelectorAll('#scr .grid button')].find(b=>b.textContent===(e.key==='Enter'?T(view==='verify'?'Verify':'Call'):e.key==='Backspace'?'⌫':e.key));k&&k.click()});