const releases={"8a20a9b22611c9ba9570f5b2a63a110d3ea6cbfd07ae89900d55c9d309381cd5": ["1.1.6", "\uc21c\uc815"], "feb626a4d372fc610a6e84e99184f54640af8bcaa2f3c130265f845c755624ca": ["1.1.6", "RC1"], "209a78c3276dfc0ec5a2731fa41045fc33e3c9c2a338905235cfac132183b6e5": ["1.1.6", "RC2"], "7797cea8c9a530fd2d334980e85223b79b5e5cb860c6e87a81dffeee745091a4": ["1.1.6", "RC3"], "44734d834c8ce93df0ca6f174b054500903bb00bd217d1a4a5bcc7db7a111d5f": ["1.1.6", "RC4"], "520a33df76b7b95c4feb013e7ed5a9b6690a9d80b0102a977c4d7dbd48fd7c19": ["1.1.6", "RC5"], "4d13cfc54b10e186425a156af6bc6c494ef37014dcb74a8dd0337487a8d19ee9": ["1.1.6", "RC6"], "c2e3d1383105f4164555486f4bc73e5e26481c6f92656c580337b07aa84a2ce7": ["1.1.6", "RC7"], "754d2dd9497e97684221b57c6a054c300c90c67111bdfbcac2739dba90a5dcf4": ["1.1.6", "RC8"], "ed368ddfd26873fa355d2d7028547c23e2b2f90fa8ae2224bfdeb3c510bb8580": ["1.1.6", "RC9"]};
function release87(r){
  // Stock 1.1.6 echoes the complete unsupported T87K query with only byte 0 replaced.
  // A local timeout is [255], not a device identification.
  if(r?.length===32&&Array.from(r).every((v,i)=>v===([255,84,75,1][i]??0)))return '순정';
  if(!r||r.length!==32||![210,84,75,1,0,0,0,0,0,0,0].every((v,i)=>v===r[i])||
     ![84,56,55,75,16].every((v,i)=>r[12+i]===v))return '';
  if(r[25]>=10&&r[25]<=255&&Number.isInteger(r[25]))return 'RC'+r[25];
  if(r[25]!==0)return '';
  if(r[22]===1&&r[24]===1)return 'RC9';
  if(r[22]===1&&r[24]===0)return 'RC2–RC8';
  if(r[22]===0&&r[24]===0)return 'RC1';
  return '';
}
// A release is eligible only after its immutable download and digest are verified.
const fallback87=Object.freeze({
  published:true,base:'1.1.6',rc:12,size:265216,
  hash:'adf0c02cc3eac14e0cac475c649428c653b4160785ff9c125be4e51fb0224ccc',
  url:'https://raw.githubusercontent.com/tmopcode/he-lab/d45479f087fd747788003edaec040323066196de/Transition-87S-v1.1.6-Turbo-RC12-UNVERIFIED.uf2'
})
function newer87(base,rc,release){
  return base===release.base&&(rc==='순정'?base==='1.1.6':/^RC[1-9]\d*$/.test(rc)&&Number(rc.slice(2))<release.rc)
}
function validNotes87(notes){
  return Array.isArray(notes)&&notes.length>=2&&notes.length<=12&&
    notes.every(s=>typeof s==='string'&&s.trim()&&[...s].length<=300&&!/[\p{C}\p{Zl}\p{Zp}]/u.test(s))
}
async function catalog87(){
  const root='https://raw.githubusercontent.com/tmopcode/he-lab/'
  const r=await fetch(root+'firmware/catalog87.json',{cache:'no-store',credentials:'omit',
    redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
  if(!r.ok)throw Error('catalog')
  const rows=await r.json()
  if(!Array.isArray(rows)||rows.length>243)throw Error('catalog')
  let prev=256
  const releases=rows.map(({rc,commit,hash,notes})=>{
    if(!Number.isInteger(rc)||rc<13||rc>=prev||typeof commit!=='string'||typeof hash!=='string'||
       !/^[0-9a-f]{40}$/.test(commit)||!/^[0-9a-f]{64}$/.test(hash)||!validNotes87(notes))throw Error('catalog')
    prev=rc
    return {...fallback87,rc,hash,notes,url:root+commit+'/Transition-87S-v1.1.6-Turbo-RC'+rc+'-UNVERIFIED.uf2'}
  })
  return {latest:releases[0]||fallback87,rows:releases.map(r=>[r.rc,...r.notes])}
}

function packet(data,pos,width=16){
 const b=new Uint8Array(32),v=new DataView(b.buffer)
 b[0]=209;b[1]=pos<0?16:17;v.setUint32(2,pos<0?data.length:pos)
 if(pos<0){b.set(data.slice(12,20),6);b.set(data.slice(24,32),14)}
 else{b[6]=Math.min(width,512-pos%512,data.length-pos);b.set(data.subarray(pos,pos+b[6]),7)}
 return b
}
const inline87=typeof context87==='object'?context87:null
const scope87=inline87?new AbortController():null
const options87=scope87?{signal:scope87.signal}:undefined
const el=id=>inline87?inline87.panel.querySelector('#'+id):document.getElementById(id)
const file=el('file'),pair=el('connect'),flash=el('flash'),retry=el('retry'),bar=el('progress'),out=el('status')
const filter={vendorId:0x534b,productId:0x875c,usagePage:65376,usage:97}
const matches=d=>d.vendorId===filter.vendorId&&d.productId===filter.productId&&d.collections.some(c=>c.usagePage===65376&&c.usage===97)
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let data,target,dev,before,started=false,busy=false,removed=false,last=false,returned=false
function status(text,state=''){out.textContent=text;out.dataset.state=state}
let rc11Image=false
const onlineHash87=inline87?(inline87.online?'#online'+(inline87.hash?'-'+inline87.hash:''):''):window.location?.hash||''
const online87=onlineHash87.startsWith('#online')
let reinstall87=onlineHash87.startsWith('#online-reinstall-')
let channel87
function eligible87(){
 return !online87||!!(channel87?.published&&data&&before&&(reinstall87?
   before.base===channel87.base&&before.rc==='RC'+channel87.rc:newer87(before.base,before.rc,channel87))&&
   target?.[0]===channel87.base&&target[1]==='RC'+channel87.rc)
}
function compact87(){
 return rc11Image&&before?.base==='1.1.6'&&before.rc==='RC9'&&target?.[1]==='RC11'
}
function active(value){
 el('rc9plan').hidden=!compact87()||removed
 el('restartOnce').disabled=value||started||removed||!compact87()
 busy=value
 flash.textContent=reinstall87?'다시 설치':online87?'업데이트':'플래시'
 if(started){
  el('probe').hidden=true
  pair.hidden=true
  file.hidden=true
  el('extra').hidden=!!inline87||value
  el('guide').hidden=!!inline87||value
 }
 el('back').hidden=value&&(!inline87||started||inline87.locked)
 file.disabled=online87||value||started||(!inline87&&!!dev)
 if(online87)el('onlineInfo').querySelector('a').hidden=value||started
 pair.disabled=value||started||!data||(!!dev&&!removed)
 flash.disabled=value||started||removed||!dev?.opened||!before||!eligible87()
 retry.disabled=value
 el("probe").disabled=value||started
}
window.addEventListener('beforeunload',e=>{if(busy&&started){e.preventDefault();e.returnValue=''}},options87)
function validateUF2(bytes){
 if(!bytes.length||bytes.length%512||bytes.length>512*1024)return false
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
 for(let i=0;i<bytes.length;i+=512){
  const u=k=>v.getUint32(i+k,true)
  if(u(0)!==0x0a324655||u(4)!==0x9e5d5157||u(8)!==8192||u(12)!==0x08010000+i/2||u(16)!==256||u(20)!==i/512||u(24)!==bytes.length/512||u(28)!==0x534b875c||u(508)!==0x0ab16f30)return false
 }
 return true
}
async function readRelease87(bytes){
  if(!validateUF2(bytes))throw Error('format')
  const padding=bytes.subarray(288,508)
  if(padding.some(x=>x)){
   const v2=bytes[296]===2
   if(String.fromCharCode(...padding.subarray(0,8))!=='HELAB87S'||!v2&&bytes[296]!==1||
      bytes[300]<10||bytes[298]>15||bytes[299]>15||
      !v2&&(bytes.slice(301,304).some(Boolean)||bytes.slice(336,508).some(Boolean)))throw Error('metadata')
   const wire=bytes.slice()
   wire.fill(0,304,336)
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',wire))
   if(!digest.every((x,i)=>bytes[i+304]===x))throw Error('metadata')
   const goal=[bytes.slice(297,300).join('.'),'RC'+bytes[300]]
   let notes
   if(v2){
    if(bytes.length!==265216||bytes[300]<13||goal[0]!=='1.1.6'||bytes[303])throw Error('metadata')
    const meta=new Uint8Array(1760),size=bytes[301]+256*bytes[302]
    for(let i=0;i<wire.length;i+=512){
      const part=wire.subarray(i+288,i+508)
      if(i<4096)meta.set(part,i/512*220)
      else if(part.some(Boolean))throw Error('metadata')
      part.fill(0)
    }
    if(size>1712||meta.subarray(48+size).some(Boolean))throw Error('metadata')
    notes=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(meta.subarray(48,48+size)))
    if(!validNotes87(notes))throw Error('metadata')
   }else wire.fill(0,288,508)
   return {goal,wire,embedded:true,notes}
  }
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
  return {goal:releases[hash]||null,wire:bytes,embedded:false}
}
file.onchange=async()=>{
 if(online87||busy||started||(!inline87&&dev))return
 rc11Image=false;el('restartOnce').checked=false
 data=target=null;active(true);el('target').textContent='—'
 try{
  const f=file.files[0]
  if(!f||f.size>524288)throw Error()
  const bytes=new Uint8Array(await f.arrayBuffer())
  const result=await readRelease87(bytes)
  if(result.goal?.[1]==='RC11'){
   const sum=await crypto.subtle.digest('SHA-256',bytes)
   rc11Image=Array.from(new Uint8Array(sum),x=>x.toString(16).padStart(2,'0')).join('')==='2db340b1d1f80a08c6efb7caadb1d8257e152498c86dc9cbbfddcc8c1e729d9f'
  }
  target=result.goal
  data=result.wire;bar.max=data.length
  el('target').textContent=target?target.join(' · '):'87S · 미등록 파일'
  if(inline87&&target)el('badge87').textContent='파일 확인 완료'
  status(result.embedded?'파일에서 버전을 읽었습니다. 신뢰하는 출처의 파일만 사용하세요.':target?'파일 확인 완료. 키보드를 연결하세요.':'파일 형식만 확인했습니다. 미등록 파일은 설치 성공을 자동 판정할 수 없습니다.',target?'':'warn')
 }catch(e){status(e.message==='metadata'?'버전 정보 또는 파일 검증에 실패했습니다. 원본 파일을 확인하세요.':'87S용 UF2 블록 형식을 확인할 수 없습니다.','warn')}
 finally{active(false)}
}
async function exchange(d,b,n,ms,final=false,query=false,channel=null){
 let timer,listener,sent=false,wrong=0,size=0,expired=false
 const ack=new Promise(resolve=>{
  listener=e=>{
   const r=new Uint8Array(e.data.buffer,e.data.byteOffset,e.data.byteLength)
   if(r.length===32&&(r[0]===255||b.subarray(0,n).every((x,i)=>x===r[i])))resolve(r)
   else if(r.length!==32)size++
   else wrong++
  }
  if(channel)channel.receive=listener
  else d.addEventListener('inputreport',listener)
 })
 try{
  const send=async()=>{await d.sendReport(0,b);sent=true;return await ack}
  const r=await Promise.race([send(),new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error(sent?'응답 시간 초과':'USB 전송 지연'))},ms)})])
  if(r[0]===255&&!(query&&b[0]===210))throw Error('장치 거부')
  return r
 }catch(e){
  if(final&&e.message!=='장치 거부'&&(sent||removed))return null
  if(channel){
   const failure=Error(e.message+' · 응답 불일치 '+wrong+'건 · 길이 오류 '+size+'건 · '+(removed?'USB 분리 감지':'USB 분리 미감지'))
   failure.silent=expired&&sent&&!final&&!wrong&&!size&&!removed&&d.opened
   throw failure
  }
  throw e
 }finally{
  clearTimeout(timer)
  if(channel)channel.receive=null
  else d.removeEventListener('inputreport',listener)
 }
}
async function identify(d){
 if(!d.opened)await d.open()
 async function get(...q){
  const b=new Uint8Array(32);b.set(q)
  return exchange(d,b,q.length,1600,false,true)
 }
 const id=(await get(8,16,6)).slice(3,11)
 if(id.every(x=>x===0)||id.every(x=>x===255))throw Error('식별값 없음')
 const v=await get(2,4)
 const base=[v[4],v[5]>>4,v[5]&15].join('.')
 const r=await get(210,84,75,1,0,0)
 const rc=release87(r)
 if(!rc||base==='0.0.0')throw Error('버전 응답 확인 실패')
 return {id:id.join(','),base,rc,label:base+' · '+rc}
}
async function choose(){
 const devices=await navigator.hid.requestDevice({filters:[filter]})
 if(devices.length!==1||!matches(devices[0]))throw Error('87S를 선택하세요.')
 return devices[0]
}
pair.onclick=async()=>{
 if(busy||started||!data)return
 active(true)
 let d
 try{
  d=await choose()
  const current=await identify(d)
  if(before&&before.id!==current.id)throw Error('different')
  if(!d.opened)throw Error('closed')
  removed=false;returned=false;dev=d;before=current;el('before').textContent=current.label
  if(!eligible87())status('동일하거나 더 높은 버전이거나 호환성을 확인할 수 없습니다. 자동 설치를 중단했습니다.','warn')
  else status('설치할 버전을 확인하고 '+flash.textContent+'를 누르세요.')
 }catch(e){if(d?.opened)await d.close().catch(()=>{});status(e.message==='different'?'다른 기기입니다. 처음 연결한 키보드를 선택하세요.':'연결 또는 버전 조회 실패. 다른 설정 탭을 닫고 다시 연결하세요.','warn')}
 finally{active(false)}
}
function verdict(old,now,goal){
 if(old.id!==now.id)return ['warn','다른 기기입니다. 처음 연결한 키보드를 선택하세요.']
 if(!goal)return ['warn','재연결 확인 · 미등록 파일이라 설치 여부를 판정할 수 없습니다.']
 if(now.rc==='RC2–RC8')return ['warn','재연결 확인 · 구버전은 개별 RC 번호를 확인할 수 없습니다.']
 if(now.base!==goal[0]||now.rc!==goal[1])return ['warn','버전 불일치 · 설치할 버전과 다릅니다.']
 if(old.label===now.label)return ['same','동일 버전 확인 · 재설치 여부는 확인할 수 없습니다.']
 return ['ok','업데이트 성공 · '+now.label]
}
async function check(d){
 if(!matches(d))return false
 try{
  const now=await identify(d)
  if(now.id!==before.id)return false
  el('after').textContent=now.label
  const [state,text]=verdict(before,now,target)
  status(text,state);retry.hidden=state!=='warn'
  if(state==='ok'||state==='same'){bar.value=data.length;el('amount').textContent='전송 완료 · 100%'}
  return true
 }finally{if(d.opened)await d.close().catch(()=>{})}
}
async function reconnect(){
 status('마지막 패킷 전송 · 키보드 재연결과 버전 확인 중…')
 const end=Date.now()+30000
 while(Date.now()<end){
  await sleep(500)
  const devices=(await navigator.hid.getDevices()).filter(matches)
  if(!devices.includes(dev))removed=true
  if(!removed&&!returned)continue
  for(const d of devices){
   if(await check(d).catch(()=>false))return
  }
 }
 throw Error('자동 재연결을 확인하지 못했습니다.')
}
retry.onclick=async()=>{
 if(busy||!last)return
 active(true)
 try{
  const d=await choose()
  if(!removed&&!returned&&d===dev)throw Error('재연결 미확인')
  if(!await check(d))throw Error('기기 불일치')
 }catch{status('동일 기기의 재연결을 확인하지 못했습니다. 재전송 없이 버전만 다시 확인할 수 있습니다.','warn')}
 finally{active(false)}
}
// 02 03 00 reads all seven matrix rows. Do not retain key identities.
async function quiet87(d){
 const b=new Uint8Array(32)
 b.set([2,3,0])
 const total=192
 let slowest=0
 status('전송 전 통신 검사 · 키에서 손을 떼세요.')
 await sleep(450)
 for(let i=0;i<total;i++){
  if(!d.opened||d===dev&&removed)throw Error('USB 연결 끊김')
  const start=Date.now()
  let r
  try{r=await exchange(d,b,3,1600)}
  catch(e){throw Error('통신 검사 '+(i+1)+'/'+total+' · '+e.message)}
  if(r.subarray(3,17).some(Boolean))throw Error('키 눌림 감지 · 매크로를 멈추고 모든 키를 떼세요.')
  slowest=Math.max(slowest,Date.now()-start)
  if(i%32===31)status('통신 검사 '+(i+1)+' / '+total)
  if(i+1<total)await sleep(8)
 }
 return '192회 응답 확인 · 최장 '+slowest+' ms'
}
el('probe').onclick=async()=>{
 if(started||busy)return
 active(true)
 let d
 try{
  d=dev?.opened&&!removed?dev:await choose()
  if(!d.opened)await d.open()
  const result=await quiet87(d)
  status(result+' · 검사 중 키 눌림 없음. 설치 성공을 보장하지 않습니다.','ok')
 }catch(e){status(e.message+' · 검사 중단. 펌웨어를 쓰지 않았습니다.','warn')}
 finally{
  if(d&&d!==dev&&d.opened)await d.close().catch(()=>{})
  active(false)
 }
}
async function transfer(d,bytes,wait,width=16){
 const channel={receive:null}
 const input=e=>channel.receive?.(e)
 d.addEventListener('inputreport',input)
 try{
  await stream87(d,bytes,wait,channel,width)
 }finally{d.removeEventListener('inputreport',input)}
}
async function stream87(d,bytes,wait,channel,width){
 // RC11 fixed the queue conflict. Keep one request in flight and a block boundary pause.
 const fast=before?.base==='1.1.6'&&/^RC[0-9]+$/.test(before.rc)&&Number(before.rc.slice(2))>=11&&width===16
 for(let pos=-1;pos<bytes.length;){
  const b=packet(bytes,pos,width)
  const end=pos<0?0:pos+b[6]
  if(pos>=0){
   const pause=fast?(pos%512===0?4:0):(pos%512===0?24:pos<8192?8:4)
   if(pause)await wait(pause)
  }
  if(removed||!d.opened)throw Error('USB 연결 끊김')
  const final=end===bytes.length
  if(final)status('마지막 패킷 전송 · 재부팅 대기 중…')
  let r
  try{r=await exchange(d,b,pos<0?22:7+b[6],final?3000:15000,final,false,channel)}
  catch(e){
   const failure=Error((pos<0?'시작':pos+' B')+' · '+e.message)
   failure.restartable=pos>=0&&!final&&e.silent
   throw failure
  }
  if(pos<0&&r[31]===1)throw Error('파일 거부')
  if(final)last=true
  if(pos>=0&&r&&(end%512===0||final)){
   bar.value=end
   el('amount').textContent='('+(end/1024).toFixed(1)+' kB / '+(bytes.length/1024).toFixed(1)+' kB) '+Math.floor(100*end/bytes.length)+'%'
  }
  pos=end
 }
}
if(navigator.hid){
 navigator.hid.addEventListener('disconnect',e=>{
  if(e.device!==dev)return
  removed=true
  if(started)return
  el('before').textContent='재연결 대기'
  pair.textContent='다시 연결 및 확인'
  status('분리 확인 · 같은 키보드를 다시 꽂고 다시 연결 및 확인을 누르세요.')
  active(busy)
 },options87)
 navigator.hid.addEventListener('connect',e=>{if(started&&removed&&matches(e.device))returned=true},options87)
}else{file.disabled=true;el("probe").disabled=true;status('데스크톱 Chrome 또는 Edge에서 열어 주세요.','warn')}
flash.onclick=async()=>{
 if(!eligible87())return
 if(busy||started||!before||!dev?.opened||removed){if(removed)status('같은 키보드를 다시 연결하세요.','warn');return}
 const width=compact87()?25:16
 const allowRestart=width===25&&el('restartOnce').checked
 const transition=online87&&before.rc==='순정'?'순정 펌웨어를 HE LAB 커스텀 시험판으로 교체합니다.\n':''
 if(!confirm(transition+(online87?'실물 미검증 시험판 · 설정 백업을 확인하세요.\n':'')+(target?target.join(' · '):'미등록 파일 · 출처와 버전을 직접 확인하세요.')+(allowRestart?'\n중간 무응답 시 임시 저장 영역을 지우고 한 번 처음부터 다시 전송합니다.':'')+'\n87S에 펌웨어를 설치할까요?'))return
 if(inline87)inline87.locked=true
 active(true)
 try{
  if(online87||inline87){
   const check=await identify(dev)
   if(check.id!==before.id||check.label!==before.label)throw Error('기기 또는 버전이 바뀌었습니다.')
  }
  await quiet87(dev)
  if(removed||!dev.opened)throw Error('USB 연결 끊김')
 }catch(e){
  status(e.message+' · 전송 시작 전 중단. 펌웨어를 쓰지 않았습니다.','warn')
  active(false)
  return
 }
 started=true;active(true);el('meter').hidden=false;status('전송 중 · 키를 누르거나 USB를 분리하지 마세요.')
 try{
  try{await transfer(dev,data,sleep,width)}
  catch(e){
   if(!allowRestart||!e.restartable||removed||!dev.opened)throw e
   status(e.message+' · 같은 기기인지 다시 확인합니다.','warn')
   await sleep(400)
   if(removed||!dev.opened)throw Error('USB 연결 끊김')
   const current=await identify(dev)
   if(removed||current.id!==before.id||current.label!==before.label)throw Error('기기 또는 버전 변경')
   await quiet87(dev)
   if(removed||!dev.opened)throw Error('USB 연결 끊김')
   // D1 11 appends even on a duplicate offset. Always reset staging via D1 10.
   bar.value=0;el('amount').textContent='0%'
   status('통신 재확인 완료 · 처음부터 다시 전송 중 (1/1)')
   await transfer(dev,data,sleep,width)
  }
  await reconnect()
 }catch(e){
  status(e.message+' · 설치 미확인. 자동 재전송하지 않습니다.','warn')
  if(!last&&dev.opened)await dev.close().catch(()=>{})
  retry.hidden=!last
 }finally{active(false)}
}
async function download87(){
 file.hidden=true
 if(!inline87)document.querySelector('h1').textContent=document.title='온라인 업그레이드'
 el('onlineInfo').hidden=false
 el('onlineLabel').textContent='최신 시험판 확인 중…'
 active(true)
 status('GitHub에서 시험판을 받아 검증하고 있습니다…')
 try{
  const {latest:c}=await catalog87()
  if(onlineHash87!=='#online'&&onlineHash87!=='#online-'+(reinstall87?'reinstall-':'')+c.hash)throw Error('changed')
  if(inline87){
   if(scope87.signal.aborted)return
   reinstall87=before.base===c.base&&before.rc==='RC'+c.rc
   const newer=newer87(before.base,before.rc,c)
   el('target').textContent='v'+c.base+' RC'+c.rc
   el('badge87').dataset.same=String(reinstall87)
   el('badge87').textContent=reinstall87?'최신 버전입니다':newer?(before.rc==='순정'?'HE LAB 커스텀 시험판':'새 시험판'):'설치 대상 아님'
   if(!newer&&!reinstall87){status('현재 버전보다 낮거나 호환되지 않는 펌웨어입니다.','warn');return}
  }
  el('onlineLabel').textContent=c.base+' · RC'+c.rc+' 시험판'
  const response=await fetch(c.url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)})
  if(!response.ok)throw Error()
  const bytes=new Uint8Array(await response.arrayBuffer())
  if(bytes.length!==c.size)throw Error()
  const sha=await crypto.subtle.digest('SHA-256',bytes)
  if(Array.from(new Uint8Array(sha),x=>x.toString(16).padStart(2,'0')).join('')!==c.hash)throw Error()
  const result=await readRelease87(bytes)
  if(!result.embedded||result.goal[0]!==c.base||result.goal[1]!=='RC'+c.rc)throw Error()
  if(JSON.stringify(result.notes)!==JSON.stringify(c.notes))throw Error()
  channel87=c;target=result.goal;data=result.wire;bar.max=data.length
  if(!inline87)el('target').textContent=target.join(' · ')
  if(inline87)status('')
  else status('SHA-256 · 기종 · 버전 확인 완료. 키보드를 연결하세요.','ok')
 }catch(e){
  data=target=null
  el('onlineLabel').textContent='업데이트 준비 중단'
  status(e.message==='changed'?'배포 버전이 변경되었습니다. 펌웨어 탭에서 다시 확인하세요.':'다운로드 또는 파일 검증에 실패했습니다. 전송하지 않았습니다. 새로고침하거나 수동 파일 선택을 이용하세요.','warn')
 }finally{active(false)}
}
async function beginInline87(){
 const {api,panel}=inline87
 const device=api?.hid?._device?._HIDDevice
 function dismiss(e){
  e.preventDefault()
  if(busy&&(started||inline87.locked))return
  scope87.abort()
  panel.close()
  panel.remove()
  if(started||removed){
   try{window.sessionStorage.setItem('return87',inline87.origin)}catch{}
   window.location.reload()
  }else if(transferDevice87===device){transferDevice87=null;inline87.resume?.()}
 }
 el('back').onclick=dismiss
 panel.oncancel=dismiss
 active(true)
 status('연결된 키보드와 버전을 확인하고 있습니다…')
 try{
  if(!await flushEdits87(edits87.get(api)))throw Error()
  for(let i=0;i<100&&api.queue.processing&&!scope87.signal.aborted;i++)await sleep(30)
  if(scope87.signal.aborted)return
  if(api.queue.processing||transferDevice87||!device?.opened||!matches(device))throw Error()
  transferIdle87=new Promise(resolve=>{inline87.resume=resolve})
  transferDevice87=dev=device
  inline87.locked=true
  active(true)
  before=await identify(dev)
  inline87.locked=false
  if(removed||!dev.opened)throw Error()
  el('before').textContent='v'+before.base+' '+before.rc
  if(online87)await download87()
  else{
   file.hidden=false
   el('badge87').textContent='파일 선택'
   status('')
  }
 }catch{
  el('badge87').textContent='확인 실패'
  status('키보드 연결과 버전을 확인할 수 없습니다. 닫고 다시 연결해 주세요.','warn')
 }finally{inline87.locked=false;active(false)}
}
if(inline87)beginInline87()
else if(online87)download87()
