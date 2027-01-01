'use strict';
const $=s=>document.getElementById(s);
const e=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(wasm),c=>c.charCodeAt(0)))).exports;
const rows=[
'Esc:1:41 _:1 F1:1:58 F2 F3 F4 _:0.5 F5:1:62 F6 F7 F8 _:0.5 F9:1:66 F10 F11 F12 Print Scroll Pause',
'~:1:53 1:1:30 2 3 4 5 6 7 8 9 0 -:1:45 = Back:2:42 Ins:1:73 Home PgUp',
'Tab:1.5:43 Q W E R T Y U I O P [:1:47 ] \\:1.5:49 Del:1:76 End PgDn',
'Caps:1.75:57 A S D F G H J K L ;:1:51 Quote Enter:2.25:40 _:3',
'Shift:2.25:225 Z X C V B N M ,:1:54 . / RShift:2.75:229 _:1 ↑:1:82 _:1',
'Ctrl:1.25:224 Win:1.25:227 Alt:1.25:226 Space:6.25:44 RAlt:1.25:230 RWin:1.25:231 Fn:1.25:0 RCtrl:1.25:228 ←:1:80 ↓:1:81 →:1:79'];
const keys=new Map(), bindings=new Map(), storeKey='neon87s.turbo.v1';
let selected=33, cfg={}, running=false, timer=null, wDrops=0, wOutputDrops=0;
const now=()=>Math.floor(performance.now());
for(const spec of rows){
 const row=document.createElement('div');row.className='row';$('board').append(row);
 let u=0;
 for(const token of spec.split(' ')){
  const [name,width='1',raw]=token.split(':');
  const gap=name==='_',button=document.createElement(gap?'span':'button');
  button.style.flex=width+' 1 0';row.append(button);
  if(gap){button.className='empty';continue}
  u=raw!==undefined?Number(raw):/^[A-Z]$/.test(name)?name.charCodeAt(0)-61:u+1;
  const id=u;button.textContent=name;button.disabled=!id;
  button.onclick=()=>select(id);keys.set(id,{name,button});
  if(/^[A-Z]$/.test(name))bindings.set('Key'+name,id);
  if(/^\d$/.test(name))bindings.set('Digit'+name,id);
 }
}

const extraKeys={
  40:'Enter',41:'Escape',42:'Backspace',43:'Tab',44:'Space',45:'Minus',46:'Equal',
  47:'BracketLeft',48:'BracketRight',49:'Backslash',51:'Semicolon',52:'Quote',53:'Backquote',
  54:'Comma',55:'Period',56:'Slash',57:'CapsLock',70:'PrintScreen',71:'ScrollLock',72:'Pause',
  73:'Insert',74:'Home',75:'PageUp',76:'Delete',77:'End',78:'PageDown',79:'ArrowRight',
  80:'ArrowLeft',81:'ArrowDown',82:'ArrowUp',224:'ControlLeft',225:'ShiftLeft',226:'AltLeft',
  227:'MetaLeft',228:'ControlRight',229:'ShiftRight',230:'AltRight',231:'MetaRight'
};
for(let n=1;n<=12;n++)bindings.set('F'+n,57+n);
for(const [id,key] of Object.entries(extraKeys))bindings.set(key,Number(id));

function valid(obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).length>16)return false;
 return Object.entries(obj).every(([k,v])=>String(+k)===k&&+k&&keys.has(+k)&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>0&&n<=1000));
}
function rate(){
 let sum=+$('down').value + +$('gap').value;
 $('rate').textContent=$('enabled').checked&&sum>0?(1000/sum).toFixed(1):'—';
}
function select(id){
 selected=id;
 for(const [k,{button}] of keys)button.className=k===id?'pick':cfg[k]?'on':'';
 $('name').textContent=keys.get(id).name;$('enabled').checked=!!cfg[id];
 [$('down').value,$('gap').value]=cfg[id]||[30,70];rate();
 $('count').textContent='등록한 키 '+Object.keys(cfg).length+'개 (최대 16개)';$('notice').textContent='';
}
for(const id of ['down','gap','enabled'])$(id).oninput=rate;
function save(obj){
 if(!valid(obj))return $('notice').textContent='최대 16개 키, 각 시간은 1~1000 사이 정수로 입력하세요.';
 try{localStorage.setItem(storeKey,JSON.stringify(obj))}catch{return $('notice').textContent='브라우저 저장소에 접근할 수 없습니다.'}
 cfg=obj;select(selected);$('notice').textContent='이 브라우저에 저장했습니다.';
}
$('save').onclick=()=>{let next={...cfg};if($('enabled').checked)next[selected]=[+$('down').value,+$('gap').value];else delete next[selected];save(next)};
$('export').onclick=()=>{const a=document.createElement('a');a.download='neon-turbo.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(cfg)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('load').onclick=()=>$('file').click();
$('file').onchange=async ev=>{try{const file=ev.target.files[0];if(!file)return;if(file.size>8192)throw Error();const obj=JSON.parse(await file.text());if(!valid(obj))throw Error();if(confirm('현재 브라우저의 터보 설정을 바꿀까요?'))save(obj)}catch{$('notice').textContent='올바른 개인용 터보 설정 파일이 아닙니다.'}finally{ev.target.value=''}};
try{const obj=JSON.parse(localStorage.getItem(storeKey));if(valid(obj))cfg=obj}catch{}
select(33);
const pads=new Map();
function stop(){
 clearInterval(timer);timer=null;running=false;e.reset();$('start').disabled=false;$('live').textContent='대기 중';
 for(const p of pads.values()){p.button.className='';p.mouse=p.keyboard=false;p.button.disabled=true;p.button.setAttribute('aria-pressed','false')}
}
function prep(config=cfg){
 stop();pads.clear();$('pad').replaceChildren();
 const list=Object.keys(config).map(Number);
 for(const id of new Set([26,...list])){
  const slot=list.indexOf(id),button=document.createElement('button');
  if(slot>=0)e.configure(slot,id,...config[id]);
  const p={slot,button,mouse:false,keyboard:false,n:0,prev:false};pads.set(id,p);
  button.disabled=true;button.setAttribute('aria-pressed','false');button.textContent=keys.get(id).name+' · 0';button.onclick=()=>update(id,'mouse',!p.mouse);$('pad').append(button);
 }
}
function update(id,field,value){
 const p=pads.get(id);if(!running||!p)return;
 const was=p.mouse||p.keyboard;
 p[field]=value;const on=p.mouse||p.keyboard;
 if(id===26 && was!==on){
   if(!on)wDrops++;
   

 }
 p.button.setAttribute('aria-pressed',String(on));
 if(p.slot>=0)e.trigger(id,p.slot,on,now());else e.input_key(id,on);
 p.button.classList.toggle('held',on);sample();
}
function sample(){
 if(!running)return;e.tick(now());
 for(const [id,p] of pads){const on=e.pressed(id);if(on&&!p.prev)p.n++;
 if(id===26&&on!==p.prev){
  if(!on)wOutputDrops++;
  $('wstate').textContent='W 입력 해제 '+wDrops+'회 · 모의 출력 해제 '+wOutputDrops+'회 · 현재 '+(on?'누름':'해제');
 }
 if(on!==p.prev){p.button.classList.toggle('on',!!on);p.button.textContent=keys.get(id).name+' · '+p.n;p.prev=on}}
}

function startTest(example){prep(example?{33:[30,70],34:[30,100]}:cfg);running=true;wDrops=wOutputDrops=0;$('wstate').textContent='W 입력 대기';
 for(const p of pads.values())p.button.disabled=false;
 timer=setInterval(sample,5);$('start').disabled=true;$('live').textContent=(example?'예시 실행 중 · 설정 저장 안 함':'내 설정으로 검사 중')+' · 파란 테두리는 누른 키, 민트색은 출력 중인 키입니다.'};
$('start').onclick=()=>startTest(false);
$('sample').onclick=()=>startTest(true);
$('stop').onclick=()=>{prep();$('wstate').textContent='W 입력 대기'};window.onblur=stop;
for(const type of ['keydown','keyup'])window.addEventListener(type,ev=>{
 if(!running)return;
 if(type==='keydown' && (ev.ctrlKey||ev.altKey||ev.metaKey) && !/^(Control|Alt|Meta)/.test(ev.code))return;
 const id=bindings.get(ev.code);if(!pads.has(id))return;ev.preventDefault();if(!ev.repeat)update(id,'keyboard',type==='keydown');
});
window.addEventListener('storage',event=>{
 if(event.key!==storeKey)return;
 try{
  const obj=JSON.parse(event.newValue);
  if(!valid(obj))return;
  stop();cfg=obj;select(selected);prep();
  $('live').textContent='다른 탭의 설정을 반영했습니다. 다시 시작하세요.';
 }catch{}
});
const tabs=document.querySelectorAll('[data-tab]');
for(const tab of tabs)tab.onclick=()=>{stop();for(const b of tabs){$(b.dataset.tab).hidden=b!==tab;b.classList.toggle('sel',b===tab)}if(tab.dataset.tab==='test')prep()};
if(window.location?.pathname.endsWith('/test/index.html'))tabs[1].click();
