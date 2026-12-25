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
// เกมอื่นต่อไลฟ์ได้: เพิ่มใน LIVE_GAMES ให้คืนออบเจกต์ chat(user,text), act(คำสั่ง,จำนวน,user), tick()
const LIVE_GAMES={sudoku:['🔢 ซูโดกุ 9×9',sudokuLive]};
const ACTIONS={winup:'➕ บวกวิน',windown:'➖ ลบวิน',reveal:'💡 เปิดเฉลย (ช่อง)',hide:'🪨 ลบคำตอบ (ช่อง)',addtime:'⏱ เพิ่มเวลา (วิ)',subtime:'⏱ ลดเวลา (วิ)',reset:'🔄 ขึ้นกระดานใหม่',freeze:'❄️ แช่แข็ง (วิ)',dark:'🌑 ไฟดับ (วิ)'};
const POP={winup:n=>'+'+n+' วิน',windown:n=>'-'+n+' วิน',reveal:n=>'💡 เปิดเฉลย '+n+' ช่อง',hide:n=>'🪨 ลบคำตอบ '+n+' ช่อง',addtime:n=>'⏱ +'+n+' วิ',subtime:n=>'⏱ -'+n+' วิ',reset:()=>'🔄 กระดานใหม่',freeze:n=>'❄️ แช่แข็ง '+n+' วิ',dark:n=>'🌑 ไฟดับ '+n+' วิ'};
const popups={};
function pop(key,text,count){let p=popups[key];if(!p){p=popups[key]={n:0,e:el('div','',document.body)};p.e.style.cssText='background:#b8294af2;border:3px solid #ffd76a;border-radius:18px;padding:8px 18px;font-weight:700;font-size:1.3rem;position:fixed;left:50%;transform:translateX(-50%);z-index:9;pointer-events:none;width:max-content;max-width:90vw'}
 p.n+=count;p.e.textContent=text+(p.n>1?' × '+p.n+' ครั้ง':'');p.e.style.top=(18+Object.keys(popups).indexOf(key)%5*11)+'%';clearTimeout(p.t);p.t=setTimeout(()=>{p.e.remove();delete popups[key]},4000)}
const cfgKey=g=>'xmas-live-'+uid+'-'+g;
const cfgLoad=g=>{let c;try{c=JSON.parse(kept(cfgKey(g)))}catch(e){}return Object.assign({gifts:false,win:false,wins:0,goal:0,minutes:0,rules:[]},c)};
const cfgSave=(g,c)=>keepIt(cfgKey(g),JSON.stringify(c));
const check=(text,on,parent,change)=>{const l=el('label',' '+text,parent),i=document.createElement('input');i.type='checkbox';i.checked=on;i.style.width='auto';i.onchange=()=>change(i.checked);l.prepend(i)};
const giftImg=(src,parent)=>{if(!src)return;const i=el('img','',parent);i.referrerPolicy='no-referrer';i.src=src;i.width=28;i.alt='';i.style.verticalAlign='middle'};
let liveAfter=null,liveBack=null;
async function liveStart(name){liveAfter=null;name=name.trim().replace(/^@+/,'');await api('live_start',{tiktok:name});liveMenu(name,'sudoku')}
function liveMenu(name,game){openLive();liveRun++;liveBack=null;el('h1','เลือกเกม',liveView);
 for(const g in LIVE_GAMES){const b=el('button',LIVE_GAMES[g][0],liveView,()=>liveMenu(name,g));b.className=g===game?'on':''}
 el('button','⚙️ ตั้งค่า',liveView,()=>liveSettings(name,game));el('button','▶ เริ่มเล่น',liveView,()=>livePlay(name,game));
 el('button','⬅ ออกจากโหมดไลฟ์',liveView,async()=>{await api('live_stop');prof()})}
function liveSettings(name,game){openLive();const c=cfgLoad(game),redo=()=>{cfgSave(game,c);liveSettings(name,game)};
 el('h1','⚙️ ตั้งค่า',liveView);check('เปิดของขวัญ',c.gifts,liveView,v=>{c.gifts=v;redo()});
 el('div','เวลาต่อกระดาน (นาที, 0 = ไม่จับเวลา)',liveView);const t=el('input','',liveView);t.type='number';t.min=0;t.value=c.minutes;t.onchange=()=>{c.minutes=Math.max(0,+t.value||0);cfgSave(game,c)};
 if(c.gifts){check('เปิดระบบวิน + −',c.win,liveView,v=>{c.win=v;redo()});
  if(c.win&&c.saved)el('div','🔒 มีวินค้าง ต้องทำให้ครบก่อนจึงจะแก้เป้าหรือรีวินได้',liveView);
  if(c.win&&!c.saved){el('div','เป้าวิน (ครบแล้วนับถอยหลัง 10 วิ, 0 = ไม่จำกัด)',liveView);const gl=el('input','',liveView);gl.type='number';gl.min=0;gl.value=c.goal;gl.onchange=()=>{c.goal=Math.max(0,Math.round(+gl.value)||0);cfgSave(game,c)}}
  if(c.win&&!c.saved)el('button','วินตอนนี้ '+c.wins+' · กดเพื่อรีเป็น 0',liveView,()=>{c.wins=0;redo()});
  c.rules.forEach((r,i)=>{const row=el('div','',liveView);row.className='pl';giftImg(r.img,row);el('span',r.gift+' → '+ACTIONS[r.act]+' '+r.n,row);el('em','',row);el('button','ลบ',row,()=>{c.rules.splice(i,1);redo()})});
  el('button','➕ เพิ่มของขวัญ',liveView,()=>pickGift(name,game))}
 el('button','✅ เสร็จ',liveView,()=>(liveBack||(()=>liveMenu(name,game)))())}
async function pickGift(name,game){openLive();el('h1','เลือกของขวัญ',liveView);
 const q=el('input','',liveView);q.placeholder='ค้นหาชื่อของขวัญ';const info=el('div','กำลังโหลด...',liveView),list=el('div','',liveView);
 el('button','🔄 โหลดใหม่',liveView,()=>pickGift(name,game));el('button','⬅ กลับ',liveView,()=>liveSettings(name,game));
 const all=(await api('live_gifts')).gifts;
 const paint=()=>{list.textContent='';const found=all.filter(g=>g.name.toLowerCase().includes(q.value.toLowerCase()));
  info.textContent=all.length?'พบ '+found.length+' รายการ':'ยังไม่มีรายการจาก TikTok รอสักครู่แล้วกดโหลดใหม่ หรือพิมพ์ชื่อเอง';
  if(!found.length&&q.value.trim())el('button','ใช้ชื่อ "'+q.value.trim()+'"',list,()=>ruleForm(name,game,{name:q.value.trim()}));
  for(const g of found){const b=el('button','',list,()=>ruleForm(name,game,g));b.style.width='100%';giftImg(g.img,b);el('span',' '+g.name+' · '+g.coin+' 💎',b)}};
 q.oninput=paint;paint()}
function ruleForm(name,game,g){openLive();const c=cfgLoad(game);el('h1',g.name,liveView);giftImg(g.img,liveView);
 const s=el('select','',liveView);s.style.cssText='font:inherit;padding:12px;border-radius:16px';
 for(const k in ACTIONS)if(c.win||!k.startsWith('win'))el('option',ACTIONS[k],s).value=k;
 const n=el('input','',liveView);n.type='number';n.min=1;n.value=1;s.onchange=()=>n.value=s.value.endsWith('time')?30:['freeze','dark'].includes(s.value)?10:1;
 el('button','บันทึก',liveView,()=>{c.rules=c.rules.filter(r=>r.gift!==g.name);c.rules.push({gift:g.name,img:g.img||'',act:s.value,n:Math.max(1,Math.round(+n.value)||1)});cfgSave(game,c);liveSettings(name,game)});
 el('button','⬅ กลับ',liveView,()=>pickGift(name,game))}
function livePlay(name,game){openLive();const id=++liveRun,c=cfgLoad(game);
 const status=el('div','กำลังเชื่อมต่อ...',liveView),winBox=el('h1','',liveView),box=el('div','',liveView),note=el('div','',liveView);
 const count=el('h1','',liveView);winBox.after(count);let left=0,g=null;
 const say=t=>note.textContent=t,win=d=>{if(!c.win)return false;c.wins=Math.max(0,c.wins+d);if(c.goal)c.wins=Math.min(c.wins,c.goal);cfgSave(game,c);winBox.textContent='🏆 วิน '+c.wins+(c.goal?'/'+c.goal:'');
  const full=c.goal>0&&c.wins>=c.goal;if(full&&!left){left=10;count.textContent='⏳ '+left}
  else if(!full&&left){left=0;count.textContent='';say('✋ หยุดนับ! สร้างกระดานใหม่');g?.act('reset')}return left>0};
 const countdown=()=>{if(!left)return;if(--left){count.textContent='⏳ '+left;beep(500)}else{count.textContent='';pop('done','🎉 ครบ '+c.goal+' วินแล้ว!',1);beep(1200);c.wins=0;c.saved=false;win(0);g.act('reset')}};
 winBox.hidden=!(c.gifts&&c.win);c.win=c.gifts&&c.win;win(0);
 g=LIVE_GAMES[game][1](box,say,c,win);win(0);
 const gift=(user,gname,count)=>{say('🎁 '+user+' ส่ง '+gname+' x'+count);if(!c.gifts)return;const r=c.rules.find(r=>r.gift.toLowerCase()===gname.toLowerCase());if(r)apply(r.act,r.n,count,user)};
 const apply=(act,each,count,user)=>{const n=each*count;pop(act+':'+each,POP[act](each),count);if(left&&!act.startsWith('win'))return;if(act==='winup')win(n);else if(act==='windown')win(-n);else g.act(act,n,user)};
 const test=el('input','',liveView);test.placeholder='ทดลอง: B5 7 หรือชื่อของขวัญ';test.onkeydown=e=>{if(e.key!=='Enter')return;const v=test.value.trim();c.rules.some(r=>r.gift.toLowerCase()===v.toLowerCase())?gift('ทดสอบ',v,1):left||g.chat('ทดสอบ',v);test.value=''};
 const leave=async keepWins=>{const d=cfgLoad(game);if(!keepWins&&d.wins&&!confirm('จบไลฟ์โดยไม่บันทึก วินจะกลับเป็น 0 ใช่ไหม'))return;
  d.saved=keepWins&&d.wins>0;if(!keepWins)d.wins=0;cfgSave(game,d);liveRun++;await api('live_stop');prof()};
 const gear=el('button','⚙️',liveView,()=>{const o=el('div','',liveView);o.style.cssText='position:fixed;inset:0;z-index:8;overflow-y:auto;padding:calc(16px + env(safe-area-inset-top,0px)) 16px 24px;background:#171d45f7;display:flex;flex-direction:column;gap:10px';
  el('h1','⚙️ ระหว่างไลฟ์',o);el('button','▶ กลับไปเล่น',o,()=>o.remove());
  el('div','กดใช้เองได้ (กรณีระบบจับของขวัญไม่ทัน) · จำนวนครั้ง',o);const times=el('input','',o);times.type='number';times.min=1;times.value=1;
  const box2=el('div','',o);box2.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
  for(const[act,each]of Object.entries({winup:1,windown:1,freeze:10,dark:10,reveal:1,hide:1,addtime:30,subtime:30,reset:1})){if((!c.win&&act.startsWith('win'))||(!c.minutes&&act.endsWith('time')))continue;
   el('button',POP[act](each),box2,()=>{apply(act,each,Math.max(1,Math.min(100,Math.round(+times.value)||1)),'สตรีมเมอร์');o.remove()})}
  el('button','🎁 ตั้งค่าของขวัญ / เป้าวิน / เวลา',o,()=>{liveBack=()=>livePlay(name,game);liveSettings(name,game);liveRun++});
  el('button','💾 จบไลฟ์ บันทึกวินล่าสุด',o,()=>leave(true));el('button','⏹ จบไลฟ์ (ไม่บันทึกวิน)',o,()=>leave(false))});
 gear.style.cssText='position:fixed;left:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:7;padding:6px 12px';gear.setAttribute('aria-label','ตั้งค่า');
 if(c.saved&&c.win)pop('saved','📌 วินค้าง '+c.wins+(c.goal?'/'+c.goal:'')+' ทำให้ครบก่อน',1);
 const clock=setInterval(()=>{if(id!==liveRun)return clearInterval(clock);if(left)countdown();else g.tick()},1000);
 let after=liveAfter??0,first=liveAfter===null;(async function loop(){if(id!==liveRun)return;
  try{const r=await api('live_events',{after});if(id!==liveRun)return;
   if(!r.on){await api('live_start',{tiktok:name});after=0;liveAfter=null}
   else{status.textContent='@'+name+' · '+r.status;for(const e of r.events){after=e.n;liveAfter=after;if(first)continue;if(e.kind==='chat'){if(!left)g.chat(e.user,e.text)}else gift(e.user,e.text,e.count)}first=false;liveAfter=after}
  }catch(e){status.textContent=e.message}setTimeout(loop,1200)})()}
function sudokuLive(box,say,c,win){const KEY='xmas-sudoku-'+uid,mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
 const make=()=>{const order=()=>mix([0,1,2]).flatMap(b=>mix([0,1,2]).map(i=>b*3+i)),R=order(),C=order(),N=mix([1,2,3,4,5,6,7,8,9]);
  const sol=R.flatMap(r=>C.map(k=>N[(r*3+(r/3|0)+k)%9])),holes=new Set(mix([...sol.keys()]).slice(0,40));
  return{sol,now:sol.map((v,i)=>holes.has(i)?0:v),by:{},top:{},left:c.minutes*60}};
 let s;try{s=JSON.parse(kept(KEY))}catch(e){}s=s||make();if(!s.now.includes(0)&&!(c.win&&c.goal&&c.wins>=c.goal))s=make();let ice=0,dark=0;if(!c.minutes)s.left=0;else if(!s.left)s.left=c.minutes*60;const cool={};
 const clock=el('div','',box),grid=el('div','',box);grid.style.cssText='display:grid;grid-template-columns:repeat(10,1fr);text-align:center;font-weight:700';
 const top=el('div','',box);el('div','คนดูพิมพ์: แถว คอลัมน์ เลข เช่น B5 7',box);
 const time=()=>{clock.textContent=(c.minutes?'⏱ '+(s.left/60|0)+':'+String(s.left%60).padStart(2,'0'):'')+(ice?'  ❄️ แช่แข็ง '+ice+' วิ':'')+(dark?'  🌑 ไฟดับ '+dark+' วิ':'');grid.style.visibility=dark?'hidden':'';grid.style.filter=ice?'sepia(1) hue-rotate(170deg) saturate(3)':''};
 function paint(){grid.textContent='';el('span','',grid);for(let k=1;k<=9;k++)el('span',k,grid).style.color='#ffd76a';
  s.now.forEach((v,i)=>{const r=i/9|0,k=i%9;if(!k)el('span','ABCDEFGHI'[r],grid).style.color='#ffd76a';
   const d=el('span',v||'·',grid);d.style.cssText='aspect-ratio:1;display:grid;place-items:center;border:1px solid #fff5';d.style.background=((r/3|0)+(k/3|0))%2?'#ffffff33':'#00000033';if(s.by[i])d.style.color='#7dffb2'});
  top.textContent='🏆 '+(Object.entries(s.top).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,p])=>n+' '+p).join(' · ')||'ยังไม่มีคนตอบถูก');time();keepIt(KEY,JSON.stringify(s))}
 const fresh=()=>{s=make();paint()};
 function fill(i,user){s.now[i]=s.sol[i];s.by[i]=user;paint();if(s.now.every(Boolean)){say('🎉 ครบกระดานแล้ว!');beep(1200);if(!win(1))fresh()}}
 const some=list=>list[rnd(list.length)];
 paint();
 return{chat(user,text){const m=String(text).trim().match(/^([a-i])\s*([1-9])[\s=:]*([1-9])$/i);if(!m||ice||Date.now()<(cool[user]||0))return;
   const i=(m[1].toUpperCase().charCodeAt(0)-65)*9+ +m[2]-1;if(s.now[i])return;
   if(s.sol[i]===+m[3]){s.top[user]=(s.top[user]||0)+1;say('✅ '+user+' ตอบ '+m[1].toUpperCase()+m[2]+' ถูก');beep(900);fill(i,user)}else{cool[user]=Date.now()+5000;say('❌ '+user+' ยังไม่ถูก')}},
  act(act,n,user){if(act==='reset'){ice=dark=0;return fresh()}
   if(act==='freeze'||act==='dark'){act==='freeze'?ice+=n:dark+=n;return time()}
   if(act==='addtime'||act==='subtime'){if(c.minutes){s.left=Math.max(1,s.left+(act==='addtime'?n:-n));paint()}return}
   for(let k=Math.min(n,20);k>0;k--){if(act==='reveal'){const open=[...s.now.keys()].filter(i=>!s.now[i]);if(open.length)fill(some(open),user)}
    else{const done=Object.keys(s.by).filter(i=>s.now[i]);if(done.length){const i=some(done);s.now[i]=0;delete s.by[i]}}}paint()},
  tick(){if(ice||dark){if(ice)ice--;if(dark)dark--;time()}if(!c.minutes||!s.now.includes(0))return;if(--s.left<=0){say('⏰ หมดเวลา ขึ้นกระดานใหม่');fresh()}else{time();keepIt(KEY,JSON.stringify(s))}}}}
