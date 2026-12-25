const V='https://www.gstatic.com/firebasejs/10.12.0/firebase-';
const {initializeApp}=await import(V+'app.js'),A=await import(V+'auth.js'),D=await import(V+'database.js');
// วางค่าจาก Firebase Console ตรงนี้
const config={apiKey:'PASTE',authDomain:'PASTE',databaseURL:'PASTE',projectId:'PASTE',appId:'PASTE'};
const app=initializeApp(config),auth=A.getAuth(app),base=D.getDatabase(app);
const R=p=>D.ref(base,p),get=async p=>(await D.get(R(p))).val(),set=(p,v)=>D.set(R(p),v);
const hex=n=>[...new TextEncoder().encode(n.trim().toLowerCase())].map(b=>b.toString(16).padStart(2,'0')).join('');
const mail=n=>hex(n)+'@xmas.example';
const el=(tag,text,parent,click)=>{const e=parent.appendChild(document.createElement(tag));e.textContent=text;if(click)e.onclick=click;return e};
db={};
store=()=>{if(uid)set('users/'+uid,db[uid])};
async function refresh(){db=await get('users')||{};for(const u of Object.values(db))u.stats=u.stats||{}}
const drawBoard=board_;board_=async()=>{await refresh();drawBoard()};
$('go').onclick=async()=>{const n=$('name').value.trim(),p=$('pw').value,nick=$('nick').value.trim(),err=t=>$('msg').textContent=t;
 if(!n||n.length>30||p.length<6)return err('ใส่ชื่อ (ไม่เกิน 30 ตัว) และรหัส 6 ตัวขึ้นไป');
 if(reg&&(!nick||p!==$('pw2').value))return err('ใส่ชื่อเล่น และยืนยันรหัสให้ตรงกัน');
 try{const c=reg?await A.createUserWithEmailAndPassword(auth,mail(n),p):await A.signInWithEmailAndPassword(auth,mail(n),p);
  if(reg){await set('users/'+c.user.uid,{nick,av:'🎅'});await set('names/'+hex(n),c.user.uid)}
  await refresh();uid=c.user.uid;save=Object.assign({coin:0,magnet:0,shield:0,heart:0,value:0},db[uid].sled);$('pw').value=$('pw2').value='';home();listen()
 }catch(e){err(reg?'สมัครไม่ได้ ชื่ออาจซ้ำ':'ชื่อหรือรหัสไม่ถูกต้อง')}};
$('sp').onclick=async()=>{const m=t=>$('pm').textContent=t,n=$('new1').value;if(n.length<6||n!==$('new2').value)return m('รหัสใหม่ต้อง 6 ตัวขึ้นไปและตรงกัน');
 try{await A.reauthenticateWithCredential(auth.currentUser,A.EmailAuthProvider.credential(auth.currentUser.email,$('old').value));await A.updatePassword(auth.currentUser,n);m('เปลี่ยนรหัสแล้ว')}catch(e){m('รหัสเดิมไม่ถูกต้อง')}};
$('out').onclick=()=>location.reload();

// เพื่อนและห้อง
const panel=document.createElement('main');panel.id='party';panel.hidden=true;document.body.appendChild(panel);
const oldShow=show;show=id=>{panel.hidden=true;oldShow(id)};
el('button','👥 เพื่อนและห้องแข่ง',$('home'),()=>party());
let room=null,slot=null,data=null,invites={},started=0,off=null,racing=false;
function listen(){D.onValue(R('invites/'+uid),s=>{invites=s.val()||{};if(!panel.hidden)party()})}
async function party(){show('party');panel.hidden=false;const friends=Object.keys(await get('friends/'+uid)||{});await refresh();panel.textContent='';
 el('h1','👥 ปาร์ตี้',panel);
 if(room){el('div','รหัสห้อง '+room+' · '+GAMES[data?.game||'catch'][1],panel);
  const list=el('ol','',panel);Object.values(data?.players||{}).sort((a,b)=>(data.game==='memory'?1:-1)*((a.score??(data.game==='memory'?999:-1))-(b.score??(data.game==='memory'?999:-1)))).forEach(p=>el('li',p.nick+' : '+(p.score??'รอคะแนน'),list));
  if(data?.host===uid)el('button','▶ เริ่มแข่งพร้อมกัน',panel,()=>set(`rooms/${room}/start`,Date.now()));
  for(const f of friends)if(db[f])el('button','ชวน '+db[f].nick,panel,()=>set(`invites/${f}/${uid}`,{room,nick:db[uid].nick}));
  el('button','ออกจากห้อง',panel,leave);
 }else{
  for(const id in GAMES)el('button','สร้างห้อง '+GAMES[id][1],panel,()=>create(id));
  const code=el('input','',panel);code.placeholder='รหัสห้อง';el('button','เข้าห้อง',panel,()=>join(code.value.trim()));
  for(const v of Object.values(invites))el('button','📩 '+v.nick+' ชวนเข้าห้อง '+v.room,panel,()=>join(v.room));
  const name=el('input','',panel);name.placeholder='ชื่อจริงของเพื่อน';
  el('button','เพิ่มเพื่อน',panel,async()=>{const f=await get('names/'+hex(name.value||' '));if(!f||f===uid)return alert('ไม่พบเพื่อน');await set(`friends/${uid}/${f}`,true);party()});
  el('div','เพื่อน: '+(friends.map(f=>db[f]?.nick).join(', ')||'ยังไม่มี'),panel)}
 el('button','⬅ กลับ',panel,home)}
async function create(game){const code=String(Math.floor(100000+Math.random()*900000));await set('rooms/'+code,{host:uid,game,start:0});join(code)}
async function join(code){if(!/^\d{6}$/.test(code))return alert('รหัสห้อง 6 หลัก');const r=await get('rooms/'+code);if(!r)return alert('ไม่พบห้อง');
 for(let i=0;i<5;i++){const p=r.players?.['p'+i];if(p&&p.uid!==uid)continue;
  try{await set(`rooms/${code}/players/p${i}`,{uid,nick:db[uid].nick})}catch(e){continue}
  room=code;slot='p'+i;started=r.start;D.onDisconnect(R(`rooms/${code}/players/${slot}`)).remove();
  off=D.onValue(R('rooms/'+code),s=>{data=s.val();if(data.start>started){started=data.start;racing=true;set(`rooms/${room}/players/${slot}/score`,null);GAMES[data.game][4]();begin(data.game);gid=data.game}else if(!panel.hidden)party()});return}
 alert('ห้องเต็ม (5 คน)')}
async function leave(){off();await set(`rooms/${room}/players/${slot}`,null);room=data=null;party()}
const oldFinish=finish;finish=v=>{const game=sess?.id;oldFinish(v);if(racing&&v!==null&&room&&game===data.game){racing=false;set(`rooms/${room}/players/${slot}/score`,v)}};
