let token=null,room=null,data=null,invites={},friends=[],started=0,racing=false,seen='';
const api=async(a,o={})=>{let r;try{r=await(await fetch('api',{method:'POST',body:JSON.stringify({a,token,...o})})).json()}catch(e){throw new Error('เชื่อมต่อบอทไม่ได้')}if(r.error){if(r.error==='auth'){alert('เซิร์ฟเวอร์รีสตาร์ต กรุณาเข้าสู่ระบบใหม่');location.reload()}throw new Error(r.error)}return r};
const el=(tag,text,parent,click)=>{const e=parent.appendChild(document.createElement(tag));e.textContent=text;if(click)e.onclick=()=>Promise.resolve(click()).catch(x=>alert(x.message));return e};
db={};
store=()=>{if(uid)api('save',{user:db[uid]}).catch(()=>{})};
const refresh=async()=>{db=(await api('users')).users};
const drawBoard=board_;board_=async()=>{await refresh();drawBoard()};
$('go').onclick=async()=>{const name=$('name').value,pw=$('pw').value,nick=$('nick').value;
 if(reg&&pw!==$('pw2').value)return $('msg').textContent='รหัสยืนยันไม่ตรงกัน';
 try{const r=await api(reg?'register':'login',{name,pw,nick});token=r.token;db=r.users;uid=r.uid;
  save=Object.assign({coin:0,magnet:0,shield:0,heart:0,value:0},db[uid].sled);$('pw').value=$('pw2').value='';home();poll()
 }catch(e){$('msg').textContent=e.message}};
$('sp').onclick=async()=>{const m=t=>$('pm').textContent=t,n=$('new1').value;if(n!==$('new2').value)return m('รหัสใหม่ไม่ตรงกัน');
 try{await api('password',{old:$('old').value,new:n});m('เปลี่ยนรหัสแล้ว')}catch(e){m(e.message)}};
$('out').onclick=()=>location.reload();

const panel=document.body.appendChild(document.createElement('main'));panel.id='party';panel.hidden=true;
const oldShow=show;show=id=>{panel.hidden=true;oldShow(id)};
el('button','👥 เพื่อนและห้องแข่ง',$('home'),()=>party());
async function party(){await refresh();show('party');panel.hidden=false;draw()}
function draw(){panel.textContent='';el('h1','👥 ปาร์ตี้',panel);
 if(room){el('div','รหัสห้อง '+room+' · '+GAMES[data.game][1],panel);
  const low=data.game==='memory',val=p=>p.score??(low?1e9:-1),list=el('ol','',panel);
  Object.values(data.players).sort((a,b)=>low?val(a)-val(b):val(b)-val(a)).forEach(p=>el('li',p.nick+' : '+(p.score??'รอคะแนน'),list));
  if(data.host===uid)el('button','▶ เริ่มแข่งพร้อมกัน',panel,()=>api('start',{room}));
  for(const f of friends)if(db[f])el('button','ชวน '+db[f].nick,panel,()=>api('invite',{room,to:f}));
  el('button','ออกจากห้อง',panel,async()=>{await api('leave',{room});room=data=null;draw()});
 }else{
  for(const id in GAMES)el('button','สร้างห้อง '+GAMES[id][1],panel,()=>enter('create',{game:id}));
  const code=el('input','',panel);code.placeholder='รหัสห้อง';el('button','เข้าห้อง',panel,()=>enter('join',{room:code.value.trim()}));
  for(const v of Object.values(invites))el('button','📩 '+v.nick+' ชวนเข้าห้อง '+v.room,panel,()=>enter('join',{room:v.room}));
  const name=el('input','',panel);name.placeholder='ชื่อจริง (ชื่อเข้าไอดี) ของเพื่อน';
  el('button','เพิ่มเพื่อน',panel,async()=>{await api('friend',{name:name.value});await refresh();friends=(await api('poll')).friends;draw()});
  el('div','เพื่อน: '+(friends.map(f=>db[f]?.nick).join(', ')||'ยังไม่มี'),panel)}
 el('button','⬅ กลับ',panel,home)}
async function enter(a,o){const r=await api(a,o);room=r.room;data=r.data;started=data.start;draw()}
async function poll(){try{const at=room,r=await api('poll',{room});if(at===room){
  invites=r.invites;friends=r.friends;if(room){data=r.data;if(!data)room=null}
  if(data&&data.start>started){started=data.start;racing=true;await refresh();GAMES[data.game][4]();begin(data.game);gid=data.game}
  const now=JSON.stringify([room,data,invites,friends]);if(now!==seen){seen=now;if(!panel.hidden)draw()}}
 }catch(e){}setTimeout(poll,1500)}
const oldFinish=finish;finish=v=>{const game=sess?.id;oldFinish(v);if(racing&&v!==null&&room&&game===data.game){racing=false;api('score',{room,score:v}).catch(()=>{})}};
