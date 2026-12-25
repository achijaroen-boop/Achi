const keepIt=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}},kept=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let token=kept('xmas-token'),room=null,data=null,invites={},friends=[],shop={},seen='',round=0,mine=false,watch='',chain=Promise.resolve();
const api=async(a,o={})=>{let r;try{r=await(await fetch('api',{method:'POST',body:JSON.stringify({a,token,...o})})).json()}catch(e){throw new Error('เชื่อมต่อบอทไม่ได้')}
 if(r.error){if(r.error==='auth'){keepIt('xmas-token');alert('หมดเวลาเข้าสู่ระบบ กรุณาล็อกอินใหม่');location.reload()}throw new Error(r.error)}return r};
const run=f=>Promise.resolve().then(f).catch(e=>alert(e.message));
const el=(tag,text,parent,click)=>{const e=parent.appendChild(document.createElement(tag));e.textContent=text;if(click)e.onclick=()=>run(click);return e};
const toast=t=>{const e=el('div',t,document.body);e.id='toast';setTimeout(()=>e.remove(),2500)};
db={};store=()=>{if(!uid)return;const user=structuredClone(db[uid]);chain=chain.then(()=>api('save',{user})).catch(()=>{})};
const refresh=async()=>{await chain;db=(await api('users')).users};
perk=k=>!!db[uid]?.owned?.includes(k);
function row(parent,id,rank,right){const u=db[id];if(!u)return;const d=el('div','',parent);d.className='pl'+(id===uid?' me':'');
 if(rank)el('b',['🥇','🥈','🥉'][rank-1]||'#'+rank,d);const a=el('span',u.av,d);a.className='av';if(u.frame){a.style.borderColor=u.frame;a.style.boxShadow='0 0 10px '+u.frame}
 const n=el('span',(u.fx||'')+u.nick+(u.fx||''),d);n.style.color=u.color||'';el('em',right||'',d);return d}
const unit=(g,t)=>t==='time'?' วิ':t==='plays'?' ครั้ง':g==='memory'?' ครั้งเปิด':' คะแนน';
board_=()=>run(async()=>{const g=gid;await refresh();if(g!==gid)return;[...$('tabs').children].forEach(t=>t.className=t.dataset.k===tab?'on':'');
 const low=g==='memory'&&tab==='best',all=Object.entries(db).map(([i,u])=>[i,u.stats[g]?.[tab]]).filter(r=>r[1]!=null).sort((a,b)=>low?a[1]-b[1]:b[1]-a[1]);
 const L=$('list');L.textContent=all.length?'':'ยังไม่มีสถิติ มาเป็นที่ 1 กัน';
 all.forEach(([i,v],n)=>{if(n<10||i===uid)row(L,i,n+1,v+unit(g,tab))})});
const panel=document.body.appendChild(document.createElement('main'));panel.id='party';panel.hidden=true;
const oldShow=show;show=id=>{panel.hidden=true;oldShow(id)};
const open_=()=>{show('home');$('home').hidden=true;panel.hidden=false};
async function party(){await refresh();open_();draw()}
const oldHome=home;home=()=>{oldHome();const b=$('me');b.textContent=db[uid].av+' '+(db[uid].fx||'')+db[uid].nick+' · 🪙 '+save.coin;b.style.color=db[uid].color||'';b.style.borderColor=db[uid].frame||''};
el('button','👥 ปาร์ตี้กับเพื่อน',$('home'),party);el('button','🛍️ ร้านค้ารวม',$('home'),()=>store_());
async function buy(item,extra){store();await chain;db=(await api('buy',{item,...extra})).users;save={...save,...db[uid].sled};beep(1000)}
async function store_(){await refresh();open_();panel.textContent='';el('h1','🛍️ ร้านค้า',panel);el('div','เหรียญ 🪙 '+save.coin,panel);row(panel,uid);
 el('button','✏️ เปลี่ยนชื่อ (100 🪙)',panel,async()=>{const nick=prompt('ชื่อใหม่');if(nick){await buy('rename',{nick});await store_()}});
 for(const[k,[kind,name,price,val]]of Object.entries(shop)){const has=perk(k),on=has&&db[uid][kind]===val;
  const b=el('button',name+' · '+(has?(kind==='perk'?'มีแล้ว':on?'ใช้อยู่':'กดเพื่อใช้'):price+' 🪙'),panel,async()=>{await buy(k);await store_()});
  b.disabled=has?kind==='perk'||on:save.coin<price;b.style.opacity=b.disabled?.5:1;if(kind!=='perk'&&kind!=='fx')b.style.borderColor=val}
 el('button','⬅ กลับ',panel,home)}
$('sn').onclick=()=>run(async()=>{await buy('rename',{nick:$('enick').value});$('pm').textContent='เปลี่ยนชื่อแล้ว (-100 🪙)'});
$('sn').textContent='เปลี่ยนชื่อ (100 🪙)';
function draw(){panel.textContent='';if(!room){el('h1','👥 ปาร์ตี้',panel);el('button','➕ สร้างปาร์ตี้',panel,()=>enter('create'));
  const c=el('input','',panel);c.placeholder='รหัสปาร์ตี้';el('button','เข้าร่วม',panel,()=>enter('join',{room:c.value.trim()}));
  for(const v of Object.values(invites))el('button','📩 '+v.nick+' ชวนคุณ',panel,()=>enter('join',{room:v.room}));
  const f=el('input','',panel);f.placeholder='ชื่อไอดีของเพื่อน';el('button','เพิ่มเพื่อน',panel,async()=>{await api('friend',{name:f.value});toast('เพิ่มเพื่อนแล้ว')});
  el('button','⬅ กลับ',panel,home);return}
 const P=data.players,me=P[uid],low=data.game==='memory';el('h1','ปาร์ตี้ '+room,panel);el('div',GAMES[data.game][0]+' '+GAMES[data.game][1]+' · รอบ '+data.round,panel);
 if(data.running&&me.in){const live=Object.keys(P).filter(i=>i!==uid&&P[i].in&&!P[i].done);if(!live.includes(watch))watch=live[0]||'';
  el('div','จบแล้ว! เลือกดูคนที่ยังเล่นอยู่ 👀',panel);for(const i of live){const d=row(panel,i,0,i===watch?'👀 กำลังดู':'ดูจอ');if(d)d.onclick=()=>{watch=i;draw()}}
  const v=el('img','',panel);v.id='view';v.alt='จอของเพื่อน'}
 else{const all=Object.keys(P).filter(i=>P[i].in),val=i=>P[i].score??(low?1e9:-1),sorted=all.sort((a,b)=>low?val(a)-val(b):val(b)-val(a));
  if(sorted.length&&!data.running){el('div','🏆 ผลรอบล่าสุด',panel);sorted.forEach(i=>row(panel,i,1+sorted.filter(j=>low?val(j)<val(i):val(j)>val(i)).length,P[i].score==null?'ไม่จบเกม':P[i].score+unit(data.game,'best')))}
  for(const i in P)if(!all.includes(i)||data.running)row(panel,i,0,i===data.host?'หัวหน้า':'');
  if(data.running)el('div','รอบนี้กำลังแข่ง รอรอบถัดไป',panel);
  else if(data.host===uid){const r=el('div','',panel);r.className='row';for(const g in GAMES){const b=el('button',GAMES[g][0],r,()=>api('game',{room,game:g}));b.className=g===data.game?'on':''}
   el('button','▶ เริ่มพร้อมกันทุกคน',panel,()=>api('start',{room}))}else el('div','รอหัวหน้าเลือกเกมและกดเริ่ม',panel);
  for(const f of friends)if(db[f]&&!P[f])el('button','ชวน '+db[f].nick,panel,async()=>{await api('invite',{room,to:f});toast('ส่งคำชวนแล้ว')})}
 el('button','🚪 ออกจากปาร์ตี้',panel,async()=>{await api('leave',{room});keepIt('xmas-room');room=data=null;mine=false;draw()})}
async function enter(a,o){const r=await api(a,o);await refresh();room=r.room;keepIt('xmas-room',room);data=r.data;round=data.round;draw()}
function snap(){const s=document.createElement('canvas'),x=s.getContext('2d');s.width=180;s.height=280;x.fillStyle='#1c2250';x.fillRect(0,0,180,280);x.textAlign='center';x.textBaseline='middle';
 if(!$('play').hidden){x.drawImage(c,0,0,180,280)}else{const B=[...$('grid').children],n=B.length===9?3:4,z=180/n;x.font=z*.6+'px serif';B.forEach((b,i)=>{const X=i%n*z,Y=40+(i/n|0)*z;x.strokeStyle='#ffd76a';x.strokeRect(X+2,Y+2,z-4,z-4);x.fillStyle='#fff';x.fillText(b.textContent,X+z/2,Y+z/2)})}
 x.fillStyle='#fff';x.font='11px sans-serif';x.fillText($($('play').hidden?'info':'hud').textContent,90,14);return s.toDataURL('image/jpeg',.5)}
async function poll(){try{const at=room,r=await api('poll',{room,snap:mine?snap():'',watch});if(at===room){invites=r.invites;friends=r.friends;
  if(room){data=r.data;if(!data){room=null;mine=false}}
  if(data&&data.round>round){round=data.round;if(data.running&&data.players[uid]?.in){await refresh();const g=data.game;show('home');gid=g;mine=true;watch='';GAMES[g][4]();begin(g)}}
  const now=JSON.stringify([room,data,invites,friends]);if(now!==seen){seen=now;if(Object.keys(data?.players||{}).some(i=>!db[i]))await refresh();if(!panel.hidden)draw()}
  const v=$('view');if(v&&r.snap)v.src=r.snap}}catch(e){}setTimeout(poll,data?.running?900:1500)}
const oldFinish=finish;finish=v=>{const game=sess?.id;if(!game)return;oldFinish(v);
 if(v!==null){const n=Math.round(game==='catch'?v/2:game==='run'?v/20:game==='santa'?v:Math.max(5,60-2*v));save.coin+=n;keep();toast('+'+n+' 🪙')}
 if(mine&&room&&game===data.game){mine=false;const at=round;setTimeout(()=>run(async()=>{const last=snap();await api('poll',{room,snap:last});await api('score',{room,round:at,score:v});data=(await api('poll',{room})).data;open_();draw()}),v===null?0:1200)}};
$('go').onclick=()=>run(async()=>{const name=$('name').value,pw=$('pw').value,nick=$('nick').value;if(reg&&pw!==$('pw2').value)return $('msg').textContent='รหัสยืนยันไม่ตรงกัน';
 let r;try{r=await api(reg?'register':'login',{name,pw,nick})}catch(e){return $('msg').textContent=e.message}
 token=r.token;keepIt('xmas-token',token);keepIt('xmas-room');enterApp(r)});
function enterApp(r){db=r.users;shop=r.shop;uid=r.uid;save=Object.assign({coin:0,magnet:0,shield:0,heart:0,value:0},db[uid].sled);$('pw').value=$('pw2').value='';home();poll()}
async function resume(){if(!token)return;$('msg').textContent='กำลังเข้าสู่ระบบ...';let r;
 try{r=await api('resume')}catch(e){$('msg').textContent='ต่อบอทไม่ได้ กำลังลองใหม่...';return setTimeout(resume,3000)}
 $('msg').textContent='';const last=kept('xmas-room');enterApp(r);
 if(last)try{await enter('join',{room:last});const p=data.players[uid];if(data.running&&p.in&&!p.done)await api('score',{room,round,score:null});await party()}catch(e){keepIt('xmas-room')}}
resume();
$('sp').onclick=()=>run(async()=>{const n=$('new1').value;if(n!==$('new2').value)return $('pm').textContent='รหัสใหม่ไม่ตรงกัน';await api('password',{old:$('old').value,new:n});$('pm').textContent='เปลี่ยนรหัสแล้ว'});
$('out').onclick=()=>run(async()=>{await api('logout').catch(()=>{});keepIt('xmas-token');keepIt('xmas-room');location.reload()});

// ---------- ไลฟ์ TikTok ----------
const liveView=document.body.appendChild(document.createElement('main'));liveView.hidden=true;liveView.style.justifyContent='flex-start';
let liveRun=0;
const showNoLive=show;show=id=>{liveView.hidden=true;liveRun++;showNoLive(id)};
const openLive=()=>{show('home');$('home').hidden=true;liveView.hidden=false;liveView.textContent=''};
const liveBtn=document.createElement('button');liveBtn.textContent='📺 ไลฟ์ TikTok';liveBtn.onclick=()=>run(liveEntry);$('pm').after(liveBtn);
async function liveEntry(){const info=await api('live_info');openLive();el('h1','📺 ไลฟ์ TikTok',liveView);
 if(!info.unlocked){el('div','🔒 บัญชีนี้ยังไม่ปลดล็อก ให้แอดมินปลดล็อกก่อน',liveView)}
 else{const ask=()=>{const i=el('input','',liveView);i.placeholder='ชื่อ TikTok (หลัง @)';el('button','เข้าโหมดไลฟ์',liveView,()=>liveStart(i.value))};
  if(info.tiktok){el('div','เคยใช้บัญชี @'+info.tiktok+' ใช้อันเก่าไหม',liveView);el('button','✅ ใช้ @'+info.tiktok,liveView,()=>liveStart(info.tiktok));const o=el('button','เปลี่ยนบัญชี',liveView,()=>{o.remove();ask()})}else ask()}
 el('button','⬅ กลับ',liveView,prof)}
// เกมอื่นต่อไลฟ์ได้: สร้างออบเจกต์ที่มี chat(user,text) และ gift(user,ชื่อของขวัญ,จำนวน) แล้วใส่ใน LIVE_GAMES
const LIVE_GAMES={sudoku:sudokuLive};
async function liveStart(name){name=name.trim().replace(/^@+/,'');await api('live_start',{tiktok:name});openLive();const id=++liveRun;
 const status=el('div','กำลังเชื่อมต่อ...',liveView),box=el('div','',liveView),note=el('div','',liveView);
 const say=t=>note.textContent=t,game=LIVE_GAMES.sudoku(box,say);
 const test=el('input','',liveView);test.placeholder='ลองพิมพ์แทนคนดู เช่น B5 7';test.onkeydown=e=>{if(e.key==='Enter'){game.chat('ทดสอบ',test.value);test.value=''}};
 el('button','⬅ ออกจากโหมดไลฟ์',liveView,async()=>{await api('live_stop');prof()});
 let after=0;(async function loop(){if(id!==liveRun)return;
  try{const r=await api('live_events',{after});if(id!==liveRun)return;
   if(!r.on){await api('live_start',{tiktok:name});after=0}
   else{status.textContent='@'+name+' · '+r.status;for(const e of r.events){after=e.n;if(e.kind==='chat')game.chat(e.user,e.text);else{say('🎁 '+e.user+' ส่ง '+e.text+' x'+e.count);game.gift(e.user,e.text,e.count)}}}
  }catch(e){status.textContent=e.message}setTimeout(loop,1200)})()}
function sudokuLive(box,say){const KEY='xmas-sudoku-'+uid,mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
 const make=()=>{const order=()=>mix([0,1,2]).flatMap(b=>mix([0,1,2]).map(i=>b*3+i)),R=order(),C=order(),N=mix([1,2,3,4,5,6,7,8,9]);
  const sol=R.flatMap(r=>C.map(c=>N[(r*3+(r/3|0)+c)%9])),holes=new Set(mix([...sol.keys()]).slice(0,40));
  return{sol,now:sol.map((v,i)=>holes.has(i)?0:v),by:{},top:{}}};
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}s=s||make();const cool={};
 const grid=el('div','',box);grid.style.cssText='display:grid;grid-template-columns:repeat(10,1fr);text-align:center;font-weight:700';
 const top=el('div','',box),lab=el('label',' ของขวัญเปิดเฉลย 1 ช่อง/ชิ้น',box),auto=document.createElement('input');auto.type='checkbox';auto.style.width='auto';lab.prepend(auto);
 el('div','คนดูพิมพ์: แถว คอลัมน์ เลข เช่น B5 7',box);
 function paint(){grid.textContent='';el('span','',grid);for(let c=1;c<=9;c++)el('span',c,grid).style.color='#ffd76a';
  s.now.forEach((v,i)=>{const r=i/9|0,c=i%9;if(!c)el('span','ABCDEFGHI'[r],grid).style.color='#ffd76a';
   const d=el('span',v||'·',grid);d.style.cssText='aspect-ratio:1;display:grid;place-items:center;border:1px solid #fff5;background:'+((r/3|0)+(c/3|0))%2*1;d.style.background=((r/3|0)+(c/3|0))%2?'#ffffff33':'#00000033';if(s.by[i])d.style.color='#7dffb2'});
  top.textContent='🏆 '+(Object.entries(s.top).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,p])=>n+' '+p).join(' · ')||'ยังไม่มีคนตอบถูก');
  try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
 function fill(i,user){s.now[i]=s.sol[i];s.by[i]=user;paint();if(s.now.every(Boolean)){say('🎉 ครบกระดานแล้ว! กระดานใหม่ใน 8 วินาที');const old=s;setTimeout(()=>{if(s===old){s=make();paint()}},8000)}}
 paint();
 return{chat(user,text){const m=String(text).trim().match(/^([a-i])\s*([1-9])[\s=:]*([1-9])$/i);if(!m||Date.now()<(cool[user]||0))return;
   const i=(m[1].toUpperCase().charCodeAt(0)-65)*9+ +m[2]-1;if(s.now[i])return;
   if(s.sol[i]===+m[3]){s.top[user]=(s.top[user]||0)+1;say('✅ '+user+' ตอบ '+m[1].toUpperCase()+m[2]+' ถูก');beep(900);fill(i,user)}else{cool[user]=Date.now()+5000;say('❌ '+user+' ยังไม่ถูก')}},
  gift(user,name,count){if(!auto.checked)return;for(let n=Math.min(count,10);n>0;n--){const open=[...s.now.keys()].filter(i=>!s.now[i]);if(!open.length)return;fill(open[rnd(open.length)],user)}}}}
