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
const unit=(g,t)=>t==='time'?' วิ':t==='plays'?' ครั้ง':g==='memory'?' ครั้งเปิด':g==='link'?' วิ':' คะแนน';
board_=()=>run(async()=>{const g=gid;await refresh();if(g!==gid)return;[...$('tabs').children].forEach(t=>t.className=t.dataset.k===tab?'on':'');
 const low=(g==='memory'||g==='link')&&tab==='best',all=Object.entries(db).map(([i,u])=>[i,u.stats[g]?.[tab]]).filter(r=>r[1]!=null).sort((a,b)=>low?a[1]-b[1]:b[1]-a[1]);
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
 const P=data.players,me=P[uid],low=data.game==='memory'||data.game==='link';el('h1','ปาร์ตี้ '+room,panel);el('div',GAMES[data.game][0]+' '+GAMES[data.game][1]+' · รอบ '+data.round,panel);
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
 if(!$('play').hidden){x.drawImage(c,0,0,180,280)}else{const B=[...$('grid').children],n=B.length===48?6:B.length===9?3:4,z=180/n;x.font=z*.6+'px serif';B.forEach((b,i)=>{const X=i%n*z,Y=40+(i/n|0)*z;x.strokeStyle='#ffd76a';x.strokeRect(X+2,Y+2,z-4,z-4);x.fillStyle='#fff';x.fillText(b.textContent,X+z/2,Y+z/2)})}
 x.fillStyle='#fff';x.font='11px sans-serif';x.fillText($($('play').hidden?'info':'hud').textContent,90,14);return s.toDataURL('image/jpeg',.5)}
async function poll(){try{const at=room,r=await api('poll',{room,snap:mine?snap():'',watch});if(at===room){invites=r.invites;friends=r.friends;
  if(room){data=r.data;if(!data){room=null;mine=false}}
  if(data&&data.round>round){round=data.round;if(data.running&&data.players[uid]?.in){await refresh();const g=data.game;show('home');gid=g;mine=true;watch='';GAMES[g][4]();begin(g)}}
  const now=JSON.stringify([room,data,invites,friends]);if(now!==seen){seen=now;if(Object.keys(data?.players||{}).some(i=>!db[i]))await refresh();if(!panel.hidden)draw()}
  const v=$('view');if(v&&r.snap)v.src=r.snap}}catch(e){}setTimeout(poll,data?.running?900:1500)}
const oldFinish=finish;finish=v=>{const game=sess?.id;if(!game)return;oldFinish(v);
 if(v!==null){const n=Math.round(game==='catch'?v/2:game==='run'?v/20:game==='santa'?v:game==='link'?Math.max(5,100-v):Math.max(5,60-2*v));save.coin+=n;keep();toast('+'+n+' 🪙')}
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

// ---------- เกมโยงเส้น (เกมที่ 5) ----------
const PETS=['🐶','🐱','🐰','🦊','🐼','🐸','🐵','🦁','🐷','🐙','🦄','🐢'];
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const linkDeck=()=>shuf([...PETS,...PETS,...PETS,...PETS]);
function linkPath(a,p,q){const W=6,H=8,at=i=>[i%W,i/W|0],[px,py]=at(p),[qx,qy]=at(q),free=(x,y)=>x<0||y<0||x>=W||y>=H||!a[y*W+x]||(x===qx&&y===qy);
 let edge=[[px,py,[[px,py]]]];const seen=new Set([px+','+py]);
 for(let turn=0;turn<3;turn++){const next=[];for(const[x,y,pts]of edge)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let X=x+dx,Y=y+dy;X>=-1&&Y>=-1&&X<=W&&Y<=H&&free(X,Y);X+=dx,Y+=dy){const path=[...pts,[X,Y]];if(X===qx&&Y===qy)return path;if(!seen.has(X+','+Y)){seen.add(X+','+Y);next.push([X,Y,path])}}edge=next}}
function linkPair(a){for(let i=0;i<48;i++)if(a[i])for(let j=i+1;j<48;j++)if(a[j]===a[i]&&linkPath(a,i,j))return[i,j]}
function linkUI(grid,B,a,onChange){let pick=-1;
 const paint=()=>B.forEach((b,i)=>{b.textContent=a[i];b.style.visibility=a[i]?'':'hidden';b.style.outline=i===pick?'3px solid #ffd76a':''});
 const solvable=()=>{for(let t=0;t<50&&a.some(Boolean)&&!linkPair(a);t++){const v=shuf(a.filter(Boolean));a.forEach((x,i)=>{if(x)a[i]=v.pop()})}};
 function line(path){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.style.cssText='position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none';
  const x0=B[0].offsetLeft,y0=B[0].offsetTop,dx=B[1].offsetLeft-x0,dy=B[6].offsetTop-y0,l=document.createElementNS(s.namespaceURI,'polyline');
  l.setAttribute('points',path.map(([x,y])=>(x0+x*dx+B[0].offsetWidth/2)+','+(y0+y*dy+B[0].offsetHeight/2)).join(' '));l.setAttribute('fill','none');l.setAttribute('stroke','#ffd76a');l.setAttribute('stroke-width','4');s.append(l);grid.append(s);setTimeout(()=>s.remove(),350)}
 function take(i,j,path){a[i]=a[j]='';pick=-1;if(path)line(path);beep(900);solvable();paint();onChange()}
 B.forEach((b,i)=>b.onclick=()=>{if(!a[i])return;if(pick>=0&&pick!==i&&a[pick]===a[i]){const path=linkPath(a,pick,i);if(path)return take(pick,i,path)}pick=pick===i?-1:i;beep(600);paint()});
 solvable();paint();
 return{act(act,n){for(let k=Math.min(n,12);k>0;k--){
   if(act==='shuffle'){const v=shuf(a.filter(Boolean));a.forEach((x,i)=>{if(x)a[i]=v.pop()});solvable()}
   else if(act==='addpair'){const e=shuf([...a.keys()].filter(i=>!a[i]));if(e.length<2)break;a[e[0]]=a[e[1]]=PETS[rnd(12)];solvable()}
   else if(act==='unpair'){const p=linkPair(a);if(p)take(p[0],p[1])}
   else if(act==='hint'){const p=linkPair(a);if(p)p.forEach(i=>{B[i].style.background='#7dffb2';setTimeout(()=>B[i].style.background='',2500)})}}
  pick=-1;if(act!=='hint'&&act!=='unpair'){paint();onChange()}},done:()=>!a.some(Boolean)}}
function linkSolo(){const B=board('🔗 โยงเส้น',6,48,linkSolo),a=linkDeck(),grid=$('grid'),t=Date.now();grid.style.position='relative';let ended=false;
 const show_=()=>$('info').textContent='เหลือ '+a.filter(Boolean).length/2+' คู่ · '+((Date.now()-t)/1000|0)+' วิ';
 linkUI(grid,B,a,()=>{show_();if(!a.some(Boolean)&&!ended){ended=true;const v=(Date.now()-t)/1000|0;finish(v);$('info').textContent='ชนะแล้ว! ใช้ '+v+' วิ 🎉'}});
 show_();timers.push(setInterval(()=>ended||show_(),1000))}
GAMES.link=['🔗','โยงเส้น','#ffb74a','#b86a12',linkSolo];
{const b=$('menu').appendChild(document.createElement('button'));b.innerHTML='<b>🔗</b>โยงเส้น';b.style.setProperty('--a','#ffb74a');b.style.setProperty('--b','#b86a12');b.onclick=()=>lobby('link')}

const check=(text,on,parent,change)=>{const l=el('label',' '+text,parent),i=document.createElement('input');i.type='checkbox';i.checked=on;i.style.width='auto';i.onchange=()=>change(i.checked);l.prepend(i)};
const giftImg=(src,parent)=>{if(!src)return;const i=el('img','',parent);i.referrerPolicy='no-referrer';i.src=src;i.width=28;i.alt='';i.style.verticalAlign='middle'};
let liveAfter=null,liveBack=null;
async function liveStart(name){liveAfter=null;name=name.trim().replace(/^@+/,'');await api('live_start',{tiktok:name});liveMenu(name,'link')}
function liveMenu(name,game){openLive();liveRun++;liveBack=null;el('h1','เลือกเกม',liveView);
 for(const g in LIVE_GAMES){const b=el('button',LIVE_GAMES[g][0],liveView,()=>liveMenu(name,g));b.className=g===game?'on':''}
 el('button','⚙️ ตั้งค่า',liveView,()=>liveSettings(name,game));el('button','▶ เริ่มเล่น',liveView,()=>livePlay(name,game));
 el('button','⬅ ออกจากโหมดไลฟ์',liveView,async()=>{await api('live_stop');prof()})}
// ระบบกลางของไลฟ์: เกมใน LIVE_GAMES คืน act(คำสั่ง,จำนวน,user), done() และ chat(user,text) ถ้าอ่านแชท
const LIVE_GAMES={link:['🔗 โยงเส้น',linkLive,['shuffle','addpair','unpair','hint','reset']],sudoku:['🔢 ซูโดกุ 9×9',sudokuLive,['reveal','hide','reset']]};
const POP={winup:n=>'+'+n+' วิน',windown:n=>'-'+n+' วิน',addtime:n=>'😈 ไลฟ์นานขึ้น '+n+' วิ',subtime:n=>'😇 ลดเวลาไลฟ์ '+n+' วิ',freeze:n=>'❄️ แช่แข็ง '+n+' วิ',dark:n=>'🌑 ไฟดับ '+n+' วิ',
 shuffle:()=>'🔀 สลับตำแหน่ง',addpair:n=>'🧩 เติม '+n+' คู่',unpair:n=>'✂️ เอาออก '+n+' คู่',hint:()=>'🔎 ใบ้คู่',reveal:n=>'💡 เปิดเฉลย '+n+' ช่อง',hide:n=>'🪨 ลบคำตอบ '+n+' ช่อง',reset:()=>'🔄 กระดานใหม่'};
const EACH={winup:1,windown:1,addtime:60,subtime:60,freeze:10,dark:10,shuffle:1,addpair:1,unpair:1,hint:1,reveal:1,hide:1,reset:1};
const popups={};
function pop(key,text,count){let p=popups[key];if(!p){p=popups[key]={n:0,e:el('div','',document.body)};p.e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);z-index:9;pointer-events:none;width:max-content;max-width:90vw;background:#b8294af2;border:3px solid #ffd76a;border-radius:18px;padding:8px 18px;font-weight:700;font-size:1.3rem'}
 p.n+=count;p.e.textContent=text+(p.n>1?' × '+p.n+' ครั้ง':'');p.e.style.top=(18+Object.keys(popups).indexOf(key)%5*11)+'%';clearTimeout(p.t);p.t=setTimeout(()=>{p.e.remove();delete popups[key]},4000)}
const cfgKey=()=>'xmas-live-'+uid;
const cfgLoad=()=>{let o;try{o=JSON.parse(kept(cfgKey())||kept(cfgKey()+'-sudoku'))}catch(e){}const c=Object.assign({gifts:false,mode:o?.win?'win':'none',wins:0,goal:0,minutes:60,left:null,rules:[]},o);return c};
const cfgSave=c=>keepIt(cfgKey(),JSON.stringify(c));
const acts=(game,c)=>[...(c.mode==='win'?['winup','windown']:c.mode==='time'?['addtime','subtime']:[]),'freeze','dark',...LIVE_GAMES[game][2]];
const num_=(label,value,parent,set)=>{el('div',label,parent);const i=el('input','',parent);i.type='number';i.min=0;i.value=value;i.onchange=()=>set(Math.max(0,Math.round(+i.value)||0));return i};
function liveSettings(name,game){openLive();const c=cfgLoad(),redo=()=>{cfgSave(c);liveSettings(name,game)};el('h1','⚙️ ตั้งค่า',liveView);
 if(c.saved)el('div','🔒 มีของค้างจากไลฟ์ก่อน ต้องทำให้จบก่อนจึงจะเปลี่ยนโหมดได้',liveView);
 else{const r=el('div','',liveView);r.className='row';for(const[k,t]of[['win','🏆 วิน'],['time','⏱ เวลา'],['none','ไม่ใช้']])el('button',t,r,()=>{c.mode=k;c.wins=0;c.left=null;redo()}).className=c.mode===k?'on':'';
  if(c.mode==='win')num_('เป้าวิน (0 = ไม่จำกัด)',c.goal,liveView,v=>{c.goal=v;cfgSave(c)});
  if(c.mode==='time')num_('เวลาไลฟ์ (นาที)',c.minutes,liveView,v=>{c.minutes=v||1;c.left=null;cfgSave(c)})}
 check('เปิดของขวัญ',c.gifts,liveView,v=>{c.gifts=v;redo()});
 if(c.gifts){c.rules.forEach((r,i)=>{const row=el('div','',liveView);row.className='pl';giftImg(r.img,row);el('span',r.gift+' → '+POP[r.act](r.n),row);el('em','',row);el('button','ลบ',row,()=>{c.rules.splice(i,1);redo()})});
  el('div','เลือกสิ่งที่จะโดน แล้วเลือกของขวัญ',liveView);const g=el('div','',liveView);g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
  for(const a of acts(game,c))el('button',POP[a](EACH[a]),g,()=>pickGift(name,game,a))}
 el('button','✅ เสร็จ',liveView,()=>(liveBack||(()=>liveMenu(name,game)))())}
async function pickGift(name,game,act){openLive();el('h1','เลือกของขวัญ',liveView);const amount=num_('จำนวนต่อ 1 ชิ้น',EACH[act],liveView,()=>{});
 const q=el('input','',liveView);q.placeholder='ค้นหาชื่อของขวัญ';const info=el('div','กำลังโหลด...',liveView),list=el('div','',liveView);
 el('button','🔄 โหลดใหม่',liveView,()=>pickGift(name,game,act));el('button','⬅ กลับ',liveView,()=>liveSettings(name,game));
 const save_=g=>{const c=cfgLoad();c.rules=c.rules.filter(r=>r.gift!==g.name);c.rules.push({gift:g.name,img:g.img||'',act,n:Math.max(1,Math.round(+amount.value)||1)});cfgSave(c);liveSettings(name,game)};
 const all=(await api('live_gifts')).gifts;
 const paint=()=>{list.textContent='';const found=all.filter(g=>g.name.toLowerCase().includes(q.value.toLowerCase()));
  info.textContent=all.length?'พบ '+found.length+' รายการ':'ยังไม่มีรายการจาก TikTok พิมพ์ชื่อเองได้';
  if(!found.length&&q.value.trim())el('button','ใช้ชื่อ "'+q.value.trim()+'"',list,()=>save_({name:q.value.trim()}));
  for(const g of found){const b=el('button','',list,()=>save_(g));b.style.width='100%';giftImg(g.img,b);el('span',' '+g.name+' · '+g.coin+' 💎',b)}};
 q.oninput=paint;paint()}
function livePlay(name,game){openLive();const id=++liveRun,c=cfgLoad(),KEY='xmas-board-'+uid+'-'+game;
 const status=el('div','กำลังเชื่อมต่อ...',liveView),head=el('h1','',liveView),count=el('h1','',liveView),box=el('div','',liveView),note=el('div','',liveView);box.style.position='relative';
 let count10=0,ice=0,dark=0,over=false,g=null;const say=t=>note.textContent=t;
 if(c.mode==='time'&&c.left==null)c.left=c.minutes*60;
 const hud=()=>{head.textContent=c.mode==='win'?'🏆 วิน '+c.wins+(c.goal?'/'+c.goal:''):c.mode==='time'?'⏱ '+(c.left/60|0)+':'+String(c.left%60).padStart(2,'0'):'';
  if(ice)head.textContent+=' ❄️'+ice;if(dark)head.textContent+=' 🌑'+dark;box.style.visibility=dark?'hidden':'';box.style.pointerEvents=ice||over?'none':'';box.style.filter=ice?'sepia(1) hue-rotate(170deg) saturate(3)':'';cfgSave(c)};
 const full=()=>c.mode==='win'&&c.goal>0&&c.wins>=c.goal;
 const win=d=>{c.wins=Math.max(0,c.wins+d);if(c.goal)c.wins=Math.min(c.wins,c.goal);
  if(full()&&!count10){count10=10;count.textContent='⏳ 10'}else if(!full()&&count10){count10=0;count.textContent='';say('✋ หยุดนับ! กระดานใหม่');g.act('reset')}hud()};
 const timeUp=()=>{count.textContent=g.done()?'หมดเวลาแล้ว กดจบไลฟ์ได้ 😴':'หมดเวลา! เล่นกระดานนี้ให้จบก่อน'};
 const onDone=()=>{if(!g||over)return;if(c.mode==='time'&&c.left<=0)return timeUp();beep(1200);if(c.mode==='win'){win(1);if(count10)return}say('🎉 ครบกระดาน!');g.act('reset')};
 g=LIVE_GAMES[game][1](box,KEY,onDone);
 const apply=(act,each,times,user)=>{if(over||!acts(game,c).includes(act))return;const n=each*times;pop(act+each,POP[act](each),times);
  if(act==='winup')win(n);else if(act==='windown')win(-n);
  else if(act==='addtime'||act==='subtime'){const was=c.left;c.left=Math.max(0,c.left+(act==='addtime'?n:-n));
   if(!c.left)timeUp();else{count.textContent='';if(!was&&g.done())g.act('reset')}}
  else if(!count10){if(act==='freeze')ice+=n;else if(act==='dark')dark+=n;else{if(act==='reset')ice=dark=0;g.act(act,n,user)}}hud()};
 const gift=(user,gname,times)=>{say('🎁 '+user+' ส่ง '+gname+' x'+times);const r=c.gifts&&c.rules.find(r=>r.gift.toLowerCase()===gname.toLowerCase());if(r)apply(r.act,r.n,times,user)};
 const chat=(user,text)=>{if(g.chat&&!ice&&!count10&&!over)g.chat(user,text,say)};
 const tick=()=>{if(over)return;if(count10){if(--count10){count.textContent='⏳ '+count10;beep(500)}else{over=true;ice=dark=0;count.textContent='เกมจบแล้ว ขอบคุณสำหรับการสนับสนุน 🙏';beep(1200);c.wins=0;c.saved=false;hud();head.textContent='🎉'}return}
  if(ice)ice--;if(dark)dark--;if(c.mode==='time'&&c.left>0&&!--c.left){c.saved=false;timeUp()}hud()};
 const test=el('input','',liveView);test.placeholder='ทดลอง: ชื่อของขวัญ'+(game==='sudoku'?' หรือ B5 7':'');test.onkeydown=e=>{if(e.key!=='Enter')return;const v=test.value.trim();c.rules.some(r=>r.gift.toLowerCase()===v.toLowerCase())?gift('ทดสอบ',v,1):chat('ทดสอบ',v);test.value=''};
 const leave=async keepIt_=>{if(!keepIt_&&!confirm('จบไลฟ์โดยไม่บันทึกวินและเวลา ใช่ไหม'))return;const pending=!over&&((c.mode==='win'&&c.wins>0)||(c.mode==='time'&&c.left>0));
  c.saved=keepIt_&&pending;if(!c.saved){c.wins=0;c.left=null}cfgSave(c);liveRun++;await api('live_stop');prof()};
 const gear=el('button','⚙️',liveView,()=>{const o=el('div','',liveView);o.style.cssText='position:fixed;inset:0;z-index:8;overflow-y:auto;padding:calc(16px + env(safe-area-inset-top,0px)) 16px 24px;background:#171d45f7;display:flex;flex-direction:column;gap:10px';
  el('h1','⚙️ ระหว่างไลฟ์',o);el('button','▶ กลับไปเล่น',o,()=>o.remove());const times=num_('กดใช้เอง · จำนวนครั้ง',1,o,()=>{});
  const grid=el('div','',o);grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
  for(const a of acts(game,c))el('button',POP[a](EACH[a]),grid,()=>{apply(a,EACH[a],Math.max(1,Math.min(100,+times.value||1)),'สตรีมเมอร์');o.remove()});
  el('button','🎁 ตั้งค่าของขวัญ / โหมด',o,()=>{liveBack=()=>livePlay(name,game);liveRun++;liveSettings(name,game)});
  el('button','💾 จบไลฟ์ บันทึกล่าสุด',o,()=>leave(true));el('button','⏹ จบไลฟ์ (ไม่บันทึก)',o,()=>leave(false))});
 gear.style.cssText='position:fixed;left:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:7;padding:6px 12px';gear.setAttribute('aria-label','ตั้งค่า');
 if(c.saved)pop('saved','📌 มีของค้างจากไลฟ์ก่อน ทำให้จบก่อนนะ',1);
 hud();if(c.mode==='time'&&!c.left)timeUp();else if(g.done())onDone();if(full())win(0);
 const clock=setInterval(()=>id===liveRun?tick():clearInterval(clock),1000);
 let after=liveAfter??0,first=liveAfter===null;(async function loop(){if(id!==liveRun)return;
  try{const r=await api('live_events',{after});if(id!==liveRun)return;
   if(!r.on){await api('live_start',{tiktok:name});after=0;liveAfter=null}
   else{status.textContent='@'+name+' · '+r.status;for(const e of r.events){after=liveAfter=e.n;if(first)continue;e.kind==='chat'?chat(e.user,e.text):gift(e.user,e.text,e.count)}first=false;liveAfter=after}
  }catch(e){status.textContent=e.message}setTimeout(loop,1200)})()}
const boardLoad=k=>{try{return JSON.parse(kept(k))}catch(e){return null}};
function linkLive(box,KEY,onDone){let ui;const grid=el('div','',box);grid.style.cssText='display:grid;grid-template-columns:repeat(6,1fr);gap:4px;position:relative';
 const B=Array.from({length:48},()=>{const b=el('button','',grid);b.style.cssText='padding:2px 0;font-size:1.6rem;border-radius:10px';return b});
 const start=a=>{ui=linkUI(grid,B,a,()=>{keepIt(KEY,JSON.stringify(a));if(!a.some(Boolean))setTimeout(onDone,400)});keepIt(KEY,JSON.stringify(a))};
 start(boardLoad(KEY)||linkDeck());
 return{done:()=>ui.done(),act(act,n){act==='reset'?start(linkDeck()):ui.act(act,n)}}}
function sudokuLive(box,KEY,onDone){const make=()=>{const order=()=>shuf([0,1,2]).flatMap(b=>shuf([0,1,2]).map(i=>b*3+i)),R=order(),C=order(),N=shuf([1,2,3,4,5,6,7,8,9]);
  const sol=R.flatMap(r=>C.map(k=>N[(r*3+(r/3|0)+k)%9])),holes=new Set(shuf([...sol.keys()]).slice(0,40));return{sol,now:sol.map((v,i)=>holes.has(i)?0:v),by:{},top:{}}};
 let s=boardLoad(KEY)||make();const cool={},done=()=>!s.now.includes(0);
 const grid=el('div','',box);grid.style.cssText='display:grid;grid-template-columns:repeat(10,1fr);text-align:center;font-weight:700';
 const top=el('div','',box);el('div','คนดูพิมพ์: แถว คอลัมน์ เลข เช่น B5 7',box);
 function paint(){grid.textContent='';el('span','',grid);for(let k=1;k<=9;k++)el('span',k,grid).style.color='#ffd76a';
  s.now.forEach((v,i)=>{const r=i/9|0,k=i%9;if(!k)el('span','ABCDEFGHI'[r],grid).style.color='#ffd76a';
   const d=el('span',v||'·',grid);d.style.cssText='aspect-ratio:1;display:grid;place-items:center;border:1px solid #fff5';d.style.background=((r/3|0)+(k/3|0))%2?'#ffffff33':'#00000033';if(s.by[i])d.style.color='#7dffb2'});
  top.textContent='🏆 '+(Object.entries(s.top).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,p])=>n+' '+p).join(' · ')||'ยังไม่มีคนตอบถูก');keepIt(KEY,JSON.stringify(s))}
 const fill=(i,user)=>{s.now[i]=s.sol[i];s.by[i]=user;paint();if(done())onDone()};
 paint();
 return{done,chat(user,text,say){const m=String(text).trim().match(/^([a-i])\s*([1-9])[\s=:]*([1-9])$/i);if(!m||Date.now()<(cool[user]||0))return;
   const i=(m[1].toUpperCase().charCodeAt(0)-65)*9+ +m[2]-1;if(s.now[i])return;
   if(s.sol[i]===+m[3]){s.top[user]=(s.top[user]||0)+1;say('✅ '+user+' ตอบถูก');beep(900);fill(i,user)}else{cool[user]=Date.now()+5000;say('❌ '+user+' ยังไม่ถูก')}},
  act(act,n,user){if(act==='reset'){s=make();return paint()}
   for(let k=Math.min(n,20);k>0;k--){const list=act==='reveal'?[...s.now.keys()].filter(i=>!s.now[i]):Object.keys(s.by);if(!list.length)break;const i=list[rnd(list.length)];if(act==='reveal')fill(+i,user);else{s.now[i]=0;delete s.by[i]}}paint()}}}
