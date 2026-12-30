/* ============================================================
   game.js — o'yin mexanikasi: holatlar, boshqaruv, to'p, AI,
   qoidalar (aut, burchak, shtraf, penalti), turnir, kartalar, HUD.
   Boshqa fayllar: stadium.js (stadion), players.js (futbolchilar).
   ============================================================ */

let selectedTeam = "REAL MADRID";
let scene, camera, renderer, animationId;
let bv={x:0,y:0,z:0}, kickLock=0, charge=0, prevAct={}, dashT=0, dashDir=1, mark=null, shadow=null;
let ball, controlled=null, homePlayers=[], awayPlayers=[], matchActive=false, lastTime=0, camLook=null;
let aimArrow=null;
let homeScore = 0;
let awayScore = 0;
let matchTime = 0;
let half = 1;
// === 4-YANGILANISH: aut, burchak, shtraf, penalti, hakam ===
let gameMin=1, lastKicker=null, prevScreen='home', formation='4-4-2', mode='quick', oppName='AI JAMOA', held=null, homeAll=[], awayAll=[], T=null, offFree=0;
let lastTeam='home', foulCD=0, spKind='', spTeam='', spTaker=null, referee=null;

// === 2-YANGILANISH: yangi o'zgaruvchilar ===
let HALF_REAL = 150;          // 1 yarim = 150 soniya (o'yinda 45 daqiqa)
let state = 'play';          // play | start | goal | break | end | setp 
let matchPaused = false;
let freezeT = 0, stamina = 1;
let aiLock = 0, aiTackleCD = 0, aiDecideT = 0, noSwitchT = 0, switchT = 0;
let difficulty = 1, soundOn = true, coins = 10000, actx = null;
let homeColor = 0xf4f4f4, awayColor = 0x1f2f55;
const DIFF_NAMES = ['OSON','O‘RTA','QIYIN'];
const TEAM_COLORS = {
  'REAL MADRID':0xf4f4f4,'BARCELONA':0xa50044,'MANCHESTER CITY':0x6cabdd,
  'LIVERPOOL':0xc8102e,'ARSENAL':0xef0107,'BAYERN MUNICH':0xdc052d
};
const FORMS = {
 '4-4-2':[[0,-48],[-22,-36],[-8,-38],[8,-38],[22,-36],[-22,-20],[-8,-22],[8,-22],[22,-20],[-8,-6],[8,-6]],
 '4-3-3':[[0,-48],[-22,-36],[-8,-38],[8,-38],[22,-36],[-14,-22],[0,-24],[14,-22],[-18,-8],[0,-5],[18,-8]],
 '3-5-2':[[0,-48],[-16,-37],[0,-39],[16,-37],[-26,-22],[-12,-24],[0,-20],[12,-24],[26,-22],[-8,-6],[8,-6]]
};
const ROLE_CNT = {'4-4-2':[4,4,2],'4-3-3':[4,3,3],'3-5-2':[3,5,2]};
const ROLES = {};
Object.keys(ROLE_CNT).forEach(f=>{
  const c=ROLE_CNT[f], r=['gk'];
  for(let i=0;i<c[0];i++)r.push('def');
  for(let i=0;i<c[1];i++)r.push('mid');
  for(let i=0;i<c[2];i++)r.push('fwd');
  ROLES[f]=r;
});

function show(id){
  const cur0=document.querySelector('.screen.active');
  if(cur0&&cur0.id!==id)prevScreen=cur0.id;
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function soon(t){
  document.getElementById('soonTitle').textContent=t;
  show('soon');
}

function pickTeam(team){
  selectedTeam=team;
  homeColor = TEAM_COLORS[team] || 0xc9a13a;
  awayColor = (homeColor===0xf4f4f4) ? 0x1f2f55 : 0xf1f1f1;
  document.getElementById('chosenTeam').textContent=team;
  oppName='AI JAMOA';
  document.getElementById('goBtn').textContent=mode==='tour'?'🏆 TURNIRNI BOSHLASH':'🤖 AI JAMOA';
  show('opponents');
}

function start3D(){
  show('lineup');
  document.getElementById('matchInfo').textContent=selectedTeam+" VS "+oppName;
  setTimeout(createStadium,100);
}

// ---------- OVOZ ----------
function beep(f,d,type,v){
  if(!soundOn)return;
  try{
    if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended')actx.resume();
    const o=actx.createOscillator(), g=actx.createGain();
    o.type=type||'sine';
    o.frequency.value=f;
    o.connect(g); g.connect(actx.destination);
    const t=actx.currentTime, vol=v||.08;
    g.gain.setValueAtTime(vol,t);
    g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.start(t); o.stop(t+d);
  }catch(e){}
}
function sfx(n){
  if(n==='kick')beep(180,.12,'square',.07);
  else if(n==='save')beep(120,.16,'sawtooth',.06);
  else if(n==='whistle'){beep(2200,.35,'sine',.06);setTimeout(()=>beep(2400,.35,'sine',.06),380);}
  else if(n==='goal'){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.35,'triangle',.09),i*140));}
}

// ---------- SOZLAMALAR ----------
function refreshSettingsUI(){
  const a=document.getElementById('btnSound'), b=document.getElementById('btnDiff');
  if(a)a.textContent='OVOZ: '+(soundOn?'YOQIQ':'O‘CHIQ');
  if(b)b.textContent='QIYINLIK: '+DIFF_NAMES[difficulty];
}
function saveSettings(){
  try{localStorage.setItem('fo_settings',JSON.stringify({soundOn:soundOn,difficulty:difficulty}));}catch(e){}
}
function toggleSound(){soundOn=!soundOn;saveSettings();refreshSettingsUI();}
function cycleDiff(){difficulty=(difficulty+1)%3;saveSettings();refreshSettingsUI();}
function updateCoins(){
  const pc=document.getElementById('packCoins');
  if(pc)pc.textContent='Tangalar: '+coins+' 🪙';
  const el=document.querySelector('.coins');
  if(el)el.textContent='🪙 '+String(coins).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
}
function loadSettings(){
  try{
    const s=JSON.parse(localStorage.getItem('fo_settings')||'null');
    if(s){soundOn=s.soundOn!==false;difficulty=[0,1,2].indexOf(s.difficulty)>=0?s.difficulty:1;}
    const c=parseInt(localStorage.getItem('fo_coins'));
    if(!isNaN(c))coins=c;
    const oc=JSON.parse(localStorage.getItem('fo_cards')||'null');
    if(oc&&oc.length)owned=oc.filter(i=>POOL[i]);
  }catch(e){}
  refreshSettingsUI();
  updateCoins();
}
window.onerror=function(msg,src,line,col,error){
  const box=document.getElementById('stadium');
  if(box){
    box.innerHTML='<div style="color:white;padding:20px;background:#300">XATOLIK: '+msg+'<br>QATOR: '+line+'</div>';
  }
  return false;
};
function createStadium(){
  const holder=document.getElementById('stadium');
  holder.innerHTML='';
  if(typeof THREE==='undefined'){
    holder.innerHTML='<p style="padding:40px">3D yuklanmadi. Internetni tekshiring.</p>';
    return;
  }

  if(animationId){
    cancelAnimationFrame(animationId);
    animationId=null;
  }
  if(renderer){
    renderer.dispose();
    renderer=null;
  }

  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x07111c);
  scene.fog=new THREE.Fog(0x07111c,180,520);

  if(!holder.clientWidth || !holder.clientHeight){
    holder.innerHTML="STADION O‘LCHAMI ANIQLANMADI";
    return;
  }

  camera=new THREE.PerspectiveCamera(42,holder.clientWidth/holder.clientHeight,0.1,600);
  previewCam();

  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(holder.clientWidth,holder.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  holder.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff,0x34552b,2));
  const light=new THREE.DirectionalLight(0xffffff,2);
  light.position.set(20,50,20);
  scene.add(light);

  // Stadion (stadium.js) va jamoalar (players.js)
  buildStadium();
  buildTeams();

  const ballTex=cvs(256,128,(g,w,h)=>{
    g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
    g.fillStyle='#15171c';
    const pts=[[32,32],[96,32],[160,32],[224,32],[0,64],[64,64],[128,64],[192,64],[32,96],[96,96],[160,96],[224,96],[128,10],[128,118]];
    pts.forEach(p=>{
      g.beginPath();
      for(let i=0;i<5;i++){
        const a=i/5*Math.PI*2-Math.PI/2;
        const x=p[0]+Math.cos(a)*13, y=p[1]+Math.sin(a)*13;
        if(i)g.lineTo(x,y);else g.moveTo(x,y);
      }
      g.closePath();g.fill();
    });
  });
  ball=new THREE.Mesh(
    new THREE.SphereGeometry(.35,20,16),
    new THREE.MeshStandardMaterial({map:ballTex,roughness:.5})
  );
  ball.position.set(0,.8,0);
  scene.add(ball);
   aimArrow=new THREE.ArrowHelper(
  new THREE.Vector3(0,0,-1),
  new THREE.Vector3(0,1,0),
  8,0xffd54a,1.5,0.9
);
aimArrow.visible=false;
scene.add(aimArrow);
  bv={x:0,y:0,z:0};
  kickLock=0;charge=0;dashT=0;
  shadow=new THREE.Mesh(
    new THREE.CircleGeometry(.6,16),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35})
  );
  shadow.rotation.x=-Math.PI/2;
  shadow.position.set(0,.06,0);
  scene.add(shadow);

  function animate(){
    animationId=requestAnimationFrame(animate);
    const now=performance.now();
    const dt=Math.min(.05,(now-(lastTime||now))/1000);
    lastTime=now;
    crowdUpdate(now,dt);
    updateGame(dt);
    renderer.render(scene,camera);
  }
  animate();
}

// ---------- O'YIN HOLATLARI ----------
function showBanner(t,sub){
  const b=document.getElementById('banner');
  if(!b)return;
  b.innerHTML='<div>'+t+'</div>'+(sub?'<small>'+sub+'</small>':'');
  b.classList.add('show');
}
function hideBanner(){
  const b=document.getElementById('banner');
  if(b)b.classList.remove('show');
  const gc=document.getElementById('goalCard'), gb=document.getElementById('goalBar');
  if(gc)gc.classList.remove('show');
  if(gb)gb.classList.remove('show');
}

function resetPositions(){
  if(!homePlayers.length||!ball)return;
  try{clearCeleb();}catch(e){}
  homePlayers.forEach(g=>{
    g.position.set(g.userData.bx,0,g.userData.bz);
    g.rotation.y=Math.PI;
    g.rotation.x=0;
    g.userData.lx=undefined;
  });
  awayPlayers.forEach(g=>{
    g.position.set(g.userData.bx,0,g.userData.bz);
    g.rotation.y=0;
    g.rotation.x=0;
    g.userData.lx=undefined;
  });
  homePlayers.concat(awayPlayers).forEach(g=>{g.userData.throwing=false;});
  held=null;offFree=3;
  switchTo(homePlayers[Math.min(9,homePlayers.length-1)]);
  ball.position.set(0,.8,0);
  bv={x:0,y:0,z:0};
  kickLock=.3;aiLock=.6;charge=0;dashT=0;stamina=1;noSwitchT=0;
}

function updateTimerText(){
  const el=document.querySelector('.timer');
  if(!el)return;
  const gs=Math.floor(matchTime/HALF_REAL*2700)+(half-1)*2700;
  const mm=Math.floor(gs/60), ss=gs%60;
  gameMin=mm+1;
  el.textContent=String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');
}

function startBreak(){
  state='break';
  freezeT=3.2;
  showBanner('1-YARIM TUGADI',homeScore+' : '+awayScore);
  sfx('whistle');
}

function endMatch(){

  // Hisob teng bo‘lsa penalti seriyasi
  if(homeScore === awayScore &&
     (mode === 'league' || mode === 'tour')){

    state = 'end';
    freezeT = 0;
    stopAmbience();
    hideBanner();

    startPenaltyShootout();
    return;
  }

  state='end';
  freezeT=0;
  stopAmbience();
  hideBanner();

  let res,reward;

  if(homeScore>awayScore){
    res='G‘ALABA!';
    reward=500;
  }
  else if(homeScore<awayScore){
    res='MAG‘LUBIYAT';
    reward=100;
  }
  else{
    res='DURANG';
    reward=200;
  }

  coins+=reward;

  if(mode==='tour') tourRecord(homeScore,awayScore);
  if(mode==='league') recordLeagueResult(homeScore,awayScore);

  try{
    localStorage.setItem('fo_coins',String(coins));
  }catch(e){}

  updateCoins();

  document.getElementById('endTitle').textContent=res;
  document.getElementById('endScore').textContent=
    selectedTeam+'  '+homeScore+' : '+awayScore+'  '+oppName;

  document.getElementById('endReward').textContent=
    '+'+reward+' 🪙'+(mode==='tour'&&T&&T.note?'  '+T.note:'');

  const next=document.getElementById('endNext');

  if(next){
    next.style.display=(mode==='tour'||mode==='league')?'block':'none';
    next.textContent=mode==='league'?'JADVALGA QAYTISH':'DAVOM ETISH';

    next.onclick=function(){
      if(mode==='league') show('season');
      else if(mode==='tour') tourContinue();
    };
  }

  document.getElementById('endPanel').classList.add('show');
  sfx('whistle');
}

  document.getElementById('endPanel').classList.add('show');
  sfx('whistle');
}


function afterFreeze(){
  homePlayers.concat(awayPlayers).forEach(p=>{p.rotation.x=0;});
  offFree=3;
  if(state==='setp'){
    hideBanner();
    state='play';
    if(spTeam==='away'&&spTaker)aiTake();
    return;
  }
  if(state==='goal'){
    resetPositions();
  }else if(state==='break'){
    half=2;
    matchTime=0;
    resetPositions();
    sfx('whistle');
    updateTimerText();
  }
  hideBanner();
  state='play';
}

// ---------- FUTBOLCHI ANIMATSIYASI ----------
function kickAnim(){
  let b=null,bd=3.5;
  homePlayers.concat(awayPlayers).forEach(p=>{
    const d=Math.hypot(p.position.x-ball.position.x,p.position.z-ball.position.z);
    if(d<bd){bd=d;b=p;}
  });
  if(b){b.userData.kickT=.28;lastTeam=b.userData.team;lastKicker=b;}
}

// ---------- ASOSIY SIKL ----------
function previewCam(){
  camera.position.set(-95,70,0);
  camera.lookAt(0,0,0);
}

function followCamera(dt){
  const cg=(celeb&&state==='goal');
  const fp=cg?celeb.p:controlled, fb=cg?celeb.p.position:ball.position;
  const cx=Math.max(-18,Math.min(18,(fp.position.x+fb.x)/2));
  let tz=(fp.position.z+fb.z)/2+(cg?0:bv.z*.15);
  tz=Math.max(-30,Math.min(30,tz));
  if(!camLook)camLook=new THREE.Vector3(cx,0,tz);
  const k=1-Math.exp(-dt*3.5);
  camLook.x+=(cx-camLook.x)*k;
  camLook.z+=(tz-camLook.z)*k;
  camera.position.set(-38+camLook.x*.9,19,camLook.z-7);
  camera.lookAt(-6+camLook.x*.9,0,camLook.z+6);
  updateTags();
}

function drawRadar(){
  const c=document.getElementById('radar');
  if(!c||!c.getContext)return;
  const g=c.getContext('2d');
  if(!g)return;
  const W=c.width, H=c.height;
  g.clearRect(0,0,W,H);
  g.fillStyle='rgba(30,90,30,.45)';
  g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(255,255,255,.55)';
  g.lineWidth=1;
  g.strokeRect(.5,.5,W-1,H-1);
  g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.stroke();
  g.beginPath();g.arc(W/2,H/2,H*.17,0,Math.PI*2);g.stroke();
  g.strokeRect(.5,H*.2,W*.16,H*.6);
  g.strokeRect(W*.84-.5,H*.2,W*.16,H*.6);
  function px(o){return (o.position.z+52.5)/105*W;}
  function py(o){return (1-(o.position.x+34)/68)*H;}
  g.fillStyle='#2b2b3a';
  awayPlayers.forEach(o=>{
    const x=px(o), y=py(o);
    g.beginPath();g.moveTo(x,y-3.5);g.lineTo(x+3,y+2.5);g.lineTo(x-3,y+2.5);g.closePath();g.fill();
  });
  g.fillStyle='#fff';
  homePlayers.forEach(o=>{
    g.beginPath();g.arc(px(o),py(o),2.6,0,Math.PI*2);g.fill();
  });
  if(controlled){
    g.strokeStyle='#ffd02a';g.lineWidth=1.6;
    g.beginPath();g.arc(px(controlled),py(controlled),5,0,Math.PI*2);g.stroke();
  }
  if(ball){
    g.fillStyle='#ffd02a';
    g.beginPath();g.arc(px(ball),py(ball),1.8,0,Math.PI*2);g.fill();
  }
}

function updateGame(dt){
  if(!matchActive||!controlled)return;
if(matchPaused)return;

  if(state!=='play'){
    if(state==='intro'){
      introStep(dt);
      animatePlayers(dt);
      previewCam();
      drawRadar();
      return;
    }
    if(state==='goal')celebStep(dt);
    if(state!=='end'){
      freezeT-=dt;
      if(freezeT<=0)afterFreeze();
    }
    animatePlayers(dt);
    followCamera(dt);
    drawRadar();
    return;
  }

  // Taymer
  matchTime += dt;
  if(matchTime>=HALF_REAL){
    matchTime=HALF_REAL;
    updateTimerText();
    if(half===1)startBreak();
    else endMatch();
    animatePlayers(dt);
    followCamera(dt);
    drawRadar();
    return;
  }
  updateTimerText();

  const m=Math.hypot(joy.x,joy.y);
  const moving=m>0.12;
  const sprint=actions.yugurish && moving && stamina>.03;

  if(sprint)stamina=Math.max(0,stamina-.22*dt);
  else stamina=Math.min(1,stamina+.12*dt);
  const sf=document.getElementById('stamFill');
  if(sf)sf.style.width=(stamina*100)+'%';

  if(moving){
    const dx=-joy.y/m, dz=joy.x/m;
    const speed=(sprint?15:9)*Math.min(1,m)*sMul('pace');
    controlled.position.x=Math.max(-32,Math.min(32,controlled.position.x+dx*speed*dt));
    controlled.position.z=Math.max(-50,Math.min(50,controlled.position.z+dz*speed*dt));

    const target=Math.atan2(-dx,-dz);
    let diff=target-controlled.rotation.y;
    diff=Math.atan2(Math.sin(diff),Math.cos(diff));
    controlled.rotation.y+=diff*Math.min(1,dt*12);

    controlled.position.y=Math.abs(Math.sin(performance.now()/(sprint?80:110)))*.22;
  }else{
    controlled.position.y=0;
  }

  handleActions(dt,moving);
  updateBall(dt,moving);
  if(state==='play'){
    updateTeams(dt);
    autoSwitch(dt);
  }

  animatePlayers(dt);
  followCamera(dt);
  drawRadar();
}

// === 10-YANGILANISH: tunneldan chiqish va gol emotsalari ===
let intro=null, celeb=null, crowdE=.15, ambSrc=null, ambG=null;
function startAmbience(){
  stopAmbience();
  if(!soundOn)return;
  try{
    if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended')actx.resume();
    const n=actx.sampleRate*2, buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0);
    let last=0;
    for(let i=0;i<n;i++){last=last*.97+(Math.random()*2-1)*.03;d[i]=last*6;}
    ambSrc=actx.createBufferSource();ambSrc.buffer=buf;ambSrc.loop=true;
    const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=900;
    ambG=actx.createGain();ambG.gain.value=.03;
    ambSrc.connect(f);f.connect(ambG);ambG.connect(actx.destination);
    ambSrc.start();
  }catch(e){ambSrc=null;ambG=null;}
}
function stopAmbience(){
  try{if(ambSrc)ambSrc.stop();}catch(e){}
  ambSrc=null;ambG=null;
}
const LINE_X=27;
function roar(dur,vol){
  if(!soundOn)return;
  try{
    if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended')actx.resume();
    const n=Math.floor(actx.sampleRate*dur), buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    const src=actx.createBufferSource();src.buffer=buf;
    const f=actx.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;
    const g=actx.createGain(), t=actx.currentTime;
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(vol||.12,t+dur*.25);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.connect(f);f.connect(g);g.connect(actx.destination);
    src.start(t);
  }catch(e){}
}

function clearCeleb(){
  celeb=null;
  homeAll.concat(awayAll).forEach(resetPose);
}

// ---------- GOL SEVINCHI ----------
function celebStart(who){
  const list=who==='home'?homePlayers:awayPlayers;
  const sc=(lastKicker&&lastKicker.userData.team===who&&list.indexOf(lastKicker)>=0)?lastKicker:nearestTo(list,ball.position.x,ball.position.z,null).p;
  if(!sc)return;
  const hz=-(sc.position.z>=0?1:-1)*.25;
  const mates=list.filter(g=>g!==sc&&g.userData.role!=='gk');
  const dd=g=>Math.hypot(g.position.x-sc.position.x,g.position.z-sc.position.z);
  mates.sort((a,b)=>dd(a)-dd(b));
  const near=mates.slice(0,5);
  near.forEach(g=>{g.userData.cheer=true;});
  celeb={p:sc,kind:emoteFor(sc),t:0,hx:-1,hz:hz,heading:Math.atan2(1,-hz),mates:near};
  roar(4,.16);
  crowdE=1;
}

function celebStep(dt){
  const C=celeb;
  if(!C)return;
  C.t+=dt;
  const p=C.p, t=C.t, k=C.kind, RUN=1.3, s=t-RUN;
  function mv(hx,hz,sp){
    p.position.x=Math.max(-32,Math.min(32,p.position.x+hx*sp*dt));
    p.position.z=Math.max(-50,Math.min(50,p.position.z+hz*sp*dt));
  }
  if(s<0){
    mv(C.hx,C.hz,11*(1-t/RUN*.55));
    turnTo(p,C.heading,dt,12);
  }else if(k==='knee'){
    if(s<.9)mv(C.hx,C.hz,8*(1-s/.9));
    else turnTo(p,Math.PI/2,dt,6);
  }else if(k==='run'){
    C.heading+=dt*1.7;
    mv(-Math.sin(C.heading),-Math.cos(C.heading),7);
    turnTo(p,C.heading,dt,12);
  }else if(s<.5){
    turnTo(p,Math.PI/2,dt,10);
  }
  C.mates.forEach(g=>{
    const dx=p.position.x-g.position.x, dz=p.position.z-g.position.z, d=Math.hypot(dx,dz);
    if(d>2.8&&t<3.2){
      const sp=Math.min(10,d*3)*dt;
      g.position.x+=dx/d*sp;g.position.z+=dz/d*sp;
      turnTo(g,Math.atan2(-dx,-dz),dt,10);
    }else if(d>.01)turnTo(g,Math.atan2(-dx,-dz),dt,6);
  });
}

// ---------- TUNNELDAN CHIQISH ----------
function startIntro(){
  intro=null;
  try{
    if(!homePlayers.length||!awayPlayers.length||!ball||!referee)throw new Error('intro');
    hideBanner();
    const items=[];
    function addIt(p,delay,path,face,speed){
      p.visible=false;
      items.push({p:p,delay:delay,path:path,i:0,face:face,speed:speed,shown:false});
    }
    addIt(referee,.2,[[40.6,0],[35.5,0],[0,6]],0,8);
    for(let k=0;k<11;k++){
      const hp=homePlayers[k], ap=awayPlayers[k];
      const off=1.2+1.35*k, dl=.4+k*.18;
      if(hp)addIt(hp,dl,[[40.6,-1],[35.5,-1],[LINE_X,-off]],Math.PI/2,8);
      if(ap)addIt(ap,dl,[[40.6,1],[35.5,1],[LINE_X,off]],Math.PI/2,8);
    }
    intro={t:0,camT:0,phase:0,hold:0,items:items};
    state='intro';
    freezeT=1e9;
    camLook=null;
    const b=document.getElementById('skipIntro');
    if(b)b.classList.add('show');
    roar(8,.1);
    crowdE=.7;
  }catch(e){
    intro=null;
    state='start';
    freezeT=1.4;
    showBanner('O‘YIN BOSHLANDI',selectedTeam+' VS '+oppName);
    sfx('whistle');
    startAmbience();
  }
}


function introStep(dt){
  const I=intro;
  if(!I){finishIntro();return;}
  I.t+=dt;

  // 1. Kamera 6 soniya aylanadi
  if(I.phase===0){
    I.camT=I.t*2.4;
    if(I.t>=2.5){
      I.phase=1;
      I.t=0;
    }
    return;
  }

  // 2. Kamera stadion ichiga yaqinlashadi
  if(I.phase===1){
    I.camT=6+Math.min(1,I.t/.9)*2;
    if(I.t>=.9){
      I.phase=2;
      I.t=0;
    }
    return;
  }

  let busy=false;

  I.items.forEach(it=>{
    const p=it.p;

    if(I.t<it.delay){busy=true;return;}

    if(!it.shown){
      it.shown=true;
      p.visible=true;
      p.position.set(it.path[0][0],0,it.path[0][1]);
      p.rotation.y=Math.PI/2;
      p.userData.lx=undefined;
      it.i=1;
    }

    if(it.i<it.path.length){
      busy=true;
      const w=it.path[it.i];
      const dx=w[0]-p.position.x;
      const dz=w[1]-p.position.z;
      const d=Math.hypot(dx,dz);
      const st=it.speed*dt;

      if(d<=st){
        p.position.x=w[0];
        p.position.z=w[1];
        it.i++;
      }else{
        p.position.x+=dx/d*st;
        p.position.z+=dz/d*st;
        turnTo(p,Math.atan2(-dx,-dz),dt,10);
      }
    }else{
      turnTo(p,it.face,dt,6);
    }
  });

  if(!busy){
    if(I.phase===2){
      I.hold+=dt;
      if(I.hold>1.2){
        I.phase=3;
        I.items.forEach(it=>{
          const u=it.p.userData;
          if(u.team){
            it.path=[
              [it.p.position.x,it.p.position.z],
              [u.bx,u.bz]
            ];
            it.i=1;
            it.speed=15;
            it.face=u.team==='home'?Math.PI:0;
          }
        });
      }
    }else{
      finishIntro();
    }
  }
}



function previewCam(){
  if(state==='intro' && intro){

    // Stadion atrofida aylanish
    if(intro.phase < 2){
      const t=intro.camT || 0;
      const angle=Math.PI*Math.min(1,t/6);
      const radius=95;

      let x=-Math.cos(angle)*radius;
      let y=72;
      let z=Math.sin(angle)*radius;

      if(t>6){
        const k=Math.min(1,(t-6)/2);
        x*=1-k;
        z*=1-k;
        y=72-45*k;
      }

      camera.position.set(x,y,z);
      camera.lookAt(0,0,0);
      return;
    }

    // Futbolchilar tunneldan chiqayotganda
    // kamera stadion ichida turadi
    camera.position.set(15,12,0);
    camera.lookAt(39,2,0);
    return;
  }

  camera.position.set(-95,72,0);
  camera.lookAt(0,0,0);
}

function finishIntro(){
  intro=null;
  const b=document.getElementById('skipIntro');
  if(b)b.classList.remove('show');
  homeAll.concat(awayAll).forEach(p=>{p.visible=true;});
  resetPositions();
  if(referee){
    referee.visible=true;
    referee.position.set(0,0,6);
    referee.rotation.y=0;
    referee.userData.lx=undefined;
  }
  state='start';
  freezeT=1.2;
  camLook=null;
  startAmbience();
  showBanner('O‘YIN BOSHLANDI',selectedTeam+' VS '+oppName);
  sfx('whistle');
}

function skipIntro(){
  if(state==='intro')finishIntro();
}

function cancelIntro(){
  stopAmbience();
  const b=document.getElementById('skipIntro');
  if(b)b.classList.remove('show');
  if(state==='intro'||intro){
    intro=null;
    homeAll.concat(awayAll).forEach(p=>{p.visible=true;});
    if(referee){referee.visible=true;referee.position.set(0,0,6);}
    resetPositions();
    state='start';
  }
  clearCeleb();
}

const FRICTION=1.1;

function facingVec(){
  return {x:-Math.sin(controlled.rotation.y),z:-Math.cos(controlled.rotation.y)};
}

function ballDist(){
  return Math.hypot(ball.position.x-controlled.position.x,ball.position.z-controlled.position.z);
}

function kickBall(dx,dz,speed,lift){
  kickAnim();
  const l=Math.hypot(dx,dz)||1;
  bv.x=dx/l*speed;
  bv.z=dz/l*speed;
  bv.y=lift;
  kickLock=.35;
  sfx('kick');
}

function switchTo(g){
  if(!g||g===controlled)return;
  controlled=g;
  g.add(mark);
  updatePlName();
}

function bestMate(dx0,dz0,maxAng){
  let best=null,bs=1e9;
  homePlayers.forEach(g=>{
    if(g===controlled)return;
    if(g.userData.role==='gk')return;
    const dx=g.position.x-controlled.position.x;
    const dz=g.position.z-controlled.position.z;
    const d=Math.hypot(dx,dz);
    if(d<4)return;
    const c=(dx*dx0+dz*dz0)/d;
    if(c<Math.cos(maxAng))return;
    const score=d*(2-c);
    if(score<bs){bs=score;best=g;}
  });
  return best;
}

function handleActions(dt,moving){
  const A=actions,P=prevAct;
  kickLock=Math.max(0,kickLock-dt);
  const can=kickLock===0 && ballDist()<2.6 && ball.position.y<2.2;

  const f=facingVec();
  const m=Math.hypot(joy.x,joy.y);
  const dir=m>.2?{x:-joy.y/m,z:joy.x/m}:f;
   if(aimArrow){
  aimArrow.visible=can && A.zarba;
  aimArrow.position.set(ball.position.x,0.9,ball.position.z);
  aimArrow.setDirection(new THREE.Vector3(dir.x,0,dir.z).normalize());
  aimArrow.setLength(7+charge*8,1.5,0.9);
   }

  if(held){
    if(held===controlled && ((A.pas&&!P.pas)||(A.uzatma&&!P.uzatma)||(A.zarba&&!P.zarba))){
      const mt=bestMate(dir.x,dir.z,1.4);
      const th=held;
      releaseThrow(th,mt?mt.position.x-th.position.x:dir.x*10,mt?mt.position.z-th.position.z:dir.z*10);
      if(mt){switchTo(mt);noSwitchT=1.3;}
    }
    charge=0;
    prevAct={...actions};
    return;
  }

  if(A.zarba)charge=Math.min(.8,charge+dt);
  if(P.zarba && !A.zarba){
    if(can){
      const pw=charge/.8;
      kickBall(dir.x,dir.z,(21+pw*23)*sMul('shoot'),1.5+pw*6);
    }
    charge=0;
  }

  if(A.pas && !P.pas && can){
    const mate=bestMate(dir.x,dir.z,1.1);
    if(mate){
      if(isOffside('home',mate)){setPiece('free','away',mate.position.x,mate.position.z,'OFSAYD');prevAct={...actions};return;}
      const dx=mate.position.x-controlled.position.x;
      const dz=mate.position.z-controlled.position.z;
      const d=Math.hypot(dx,dz);
      {const jj=jit(dx,dz);kickBall(jj[0],jj[1],Math.min(40,Math.max(14,d*FRICTION*1.6)),0);}
      switchTo(mate);
      noSwitchT=1.3;
    }else{
      kickBall(dir.x,dir.z,16,0);
    }
  }

  if(A.uzatma && !P.uzatma && can){
    const mate=bestMate(dir.x,dir.z,1.3);
    if(mate){
      if(isOffside('home',mate)){setPiece('free','away',mate.position.x,mate.position.z,'OFSAYD');prevAct={...actions};return;}
      const tx=mate.position.x;
      const tz=Math.min(48,mate.position.z+9);
      const dx=tx-controlled.position.x;
      const dz=tz-controlled.position.z;
      const d=Math.hypot(dx,dz);
      {const jj=jit(dx,dz);kickBall(jj[0],jj[1],Math.min(44,Math.max(15,d*FRICTION*1.7)),0);}
      switchTo(mate);
      noSwitchT=1.3;
    }else{
      kickBall(dir.x,dir.z,20,0);
    }
  }

  if(A.fint && !P.fint && dashT<=0){
    dashT=.22;
    dashDir*=-1;
  }
  if(dashT>0){
    dashT-=dt;
    const px=-f.z*dashDir, pz=f.x*dashDir;
    controlled.position.x=Math.max(-32,Math.min(32,controlled.position.x+px*17*dt));
    controlled.position.z=Math.max(-50,Math.min(50,controlled.position.z+pz*17*dt));
  }

  document.getElementById('powerFill').style.width=(charge/.8*100)+'%';
  prevAct={...actions};
}

function updateBall(dt,moving){
  if(held){
    ball.position.set(held.position.x,3.4,held.position.z);
    bv={x:0,y:0,z:0};
    if(shadow){
      shadow.position.x=ball.position.x;
      shadow.position.z=ball.position.z;
    }
    return;
  }

  if(kickLock===0 && ball.position.y<1.2 && ballDist()<2 && (moving||dashT>0)){
    lastTeam='home';
    const f=facingVec();
    const tx=controlled.position.x+f.x*1.5;
    const tz=controlled.position.z+f.z*1.5;
    bv.x=(tx-ball.position.x)*10;
    bv.z=(tz-ball.position.z)*10;
  }

  ball.position.x+=bv.x*dt;
  ball.position.z+=bv.z*dt;
  bv.y-=26*dt;
  ball.position.y+=bv.y*dt;

  if(ball.position.y<=.7){
    ball.position.y=.7;
    bv.y=bv.y<-3?-bv.y*.5:0;
  }

  if(ball.position.y<=.72){
    const k=Math.exp(-FRICTION*dt);
    bv.x*=k;
    bv.z*=k;
    if(Math.hypot(bv.x,bv.z)<.05){
      bv.x=0;
      bv.z=0;
    }
  }

  const isPenalty =
    penShootout &&
    !penShootout.finished &&
    state==='setp' &&
    spKind==='pen';

  if(Math.abs(ball.position.x)>33.5){
    if(isPenalty){
      onPenaltyResult(false);
      return;
    }
    outBall();
    return;
  }

  const goalHalf=4.7;
  const goalH=3.1;

  if(ball.position.z>52 && Math.abs(ball.position.x)<goalHalf && ball.position.y<goalH){
    if(isPenalty){
      onPenaltyResult(true);
      return;
    }
    scoreGoal('home');
  }
  else if(ball.position.z< -52 && Math.abs(ball.position.x)<goalHalf && ball.position.y<goalH){
    if(isPenalty){
      onPenaltyResult(true);
      return;
    }
    scoreGoal('away');
  }
  else if(Math.abs(ball.position.z)>52){
    if(isPenalty){
      onPenaltyResult(false);
      return;
    }
    outBall();
    return;
  }

  ball.rotation.x+=bv.z*dt/.7;
  ball.rotation.z-=bv.x*dt/.7;

  if(shadow){
    shadow.position.x=ball.position.x;
    shadow.position.z=ball.position.z;
    const sc=Math.max(.4,1-ball.position.y*.08);
    shadow.scale.set(sc,sc,sc);
  }
}

// ---------- AI VA JAMOA HARAKATI ----------
function nearestTo(list,x,z,excl){
  let b=null,bd=1e9;
  list.forEach(g=>{
    if(g===excl||g.userData.role==='gk')return;
    const d=Math.hypot(g.position.x-x,g.position.z-z);
    if(d<bd){bd=d;b=g;}
  });
  return {p:b,d:bd};
}

function moveTo(p,tx,tz,speed,dt){
  const dx=tx-p.position.x, dz=tz-p.position.z, d=Math.hypot(dx,dz);
  let moved=0;
  if(d>.5){
    const s=Math.min(speed*dt,d);
    p.position.x+=dx/d*s;
    p.position.z+=dz/d*s;
    moved=1;
    const target=Math.atan2(-dx,-dz);
    let diff=target-p.rotation.y;
    diff=Math.atan2(Math.sin(diff),Math.cos(diff));
    p.rotation.y+=diff*Math.min(1,dt*10);
  }
  p.position.x=Math.max(-32,Math.min(32,p.position.x));
  p.position.z=Math.max(-50.5,Math.min(50.5,p.position.z));
  p.position.y=moved?Math.abs(Math.sin(performance.now()/110+p.userData.idx))*.18:0;
}

function formTarget(p){
  const u=p.userData, s=u.team==='home'?1:-1;
  const rng=u.role==='def'?30:(u.role==='mid'?46:72);
  const prog=Math.max(0,Math.min(1,(ball.position.z*s+52.5)/105));
  let sh=(prog-.5)*rng;
  if(sh<0)sh*=.4;
  const tz=Math.max(-46,Math.min(46,u.bz*s+sh))*s;
  const tx=Math.max(-30,Math.min(30,u.bx+ball.position.x*.25));
  return [tx,tz];
}

function keeper(gk,dt){
  const u=gk.userData, isHome=u.team==='home';
  const gz=isHome?-49.5:49.5;
  const tx=Math.max(-3.2,Math.min(3.2,ball.position.x*.55));

  moveTo(gk,tx,gz,[5,6.2,7.4][difficulty],dt);

  gk.rotation.y=Math.atan2(
    -(ball.position.x-gk.position.x),
    -(ball.position.z-gk.position.z)
  );

  u.lock=Math.max(0,(u.lock||0)-dt);

  const dBall=Math.hypot(
    ball.position.x-gk.position.x,
    ball.position.z-gk.position.z
  );

  const sp=Math.hypot(bv.x,bv.z);
  const toward=isHome?bv.z<-3:bv.z>3;

  if(u.lock<=0 && dBall<2.1 && ball.position.y<3 && (toward||sp<7)){
    u.lock=.7;
    lastTeam=u.team;

    const outZ=isHome?1:-1;

    if(sp>=14){
      const chance=isHome
        ?(u.st?(.4+u.st.def/100*.4):.6)
        :[.45,.6,.75][difficulty];

      if(Math.random()<chance){
        bv.z=outZ*(7+Math.random()*8);
        bv.x=(Math.random()*2-1)*9;
        bv.y=2+Math.random()*3;
        sfx('save');

        if(penShootout && !penShootout.finished &&
           state==='setp' && spKind==='pen'){
          onPenaltyResult(false);
          return;
        }
      }
    }else if(sp<7 && Math.abs(ball.position.z)>40){
      bv.z=outZ*24;
      bv.x=(Math.random()*2-1)*8;
      bv.y=4;
      sfx('kick');
    }
  }
}
function aiPass(p){
  let best=null,bs=-1e9;
  awayPlayers.forEach(m=>{
    if(m===p||m.userData.role==='gk')return;
    const dx=m.position.x-p.position.x, dz=m.position.z-p.position.z;
    const d=Math.hypot(dx,dz);
    if(d<6||d>32)return;
    if(isOffside('away',m)&&Math.random()<.7)return;
    let open=1e9;
    homePlayers.forEach(h=>{
      const hd=Math.hypot(h.position.x-m.position.x,h.position.z-m.position.z);
      if(hd<open)open=hd;
    });
    if(open<4)return;
    const score=-m.position.z+open*1.5-d*.3;
    if(score>bs){bs=score;best=m;}
  });
  if(!best)return false;
  if(isOffside('away',best)){setPiece('free','home',best.position.x,best.position.z,'OFSAYD');return true;}
  const dx=best.position.x-p.position.x, dz=best.position.z-p.position.z;
  const d=Math.hypot(dx,dz);
  kickBall(dx,dz,Math.min(32,Math.max(11,d*FRICTION*1.3)),0);
  aiLock=.6;
  return true;
}

function aiCarry(p,dt,sp){
  const dxg=0-p.position.x, dzg=-52.5-p.position.z;
  const dg=Math.hypot(dxg,dzg)||1;
  let rx=0,rz=0;
  homePlayers.forEach(h=>{
    const ex=p.position.x-h.position.x, ez=p.position.z-h.position.z;
    const d=Math.hypot(ex,ez);
    if(d<7&&d>.1){rx+=ex/(d*d);rz+=ez/(d*d);}
  });
  let vx=dxg/dg+rx*5, vz=dzg/dg+rz*5;
  const vl=Math.hypot(vx,vz)||1;
  vx/=vl;vz/=vl;

  p.position.x=Math.max(-32,Math.min(32,p.position.x+vx*sp*dt));
  p.position.z=Math.max(-50.5,Math.min(50.5,p.position.z+vz*sp*dt));
  const target=Math.atan2(-vx,-vz);
  let diff=target-p.rotation.y;
  diff=Math.atan2(Math.sin(diff),Math.cos(diff));
  p.rotation.y+=diff*Math.min(1,dt*10);
  p.position.y=Math.abs(Math.sin(performance.now()/110+p.userData.idx))*.18;

  lastTeam='away';
  const tx=p.position.x+vx*1.5, tz=p.position.z+vz*1.5;
  bv.x=(tx-ball.position.x)*10;
  bv.z=(tz-ball.position.z)*10;

  aiDecideT-=dt;
  if(aiDecideT<=0){
    aiDecideT=.6+Math.random()*.5;
    if(dg<27 && Math.random()<[.5,.7,.85][difficulty]){
      const sx=(Math.random()*2-1)*3;
      kickBall(sx-p.position.x,-53.5-p.position.z,[26,32,38][difficulty],1.2+Math.random()*2.5);
      aiLock=.9;
      return;
    }
    let pressed=false;
    homePlayers.forEach(h=>{
      if(Math.hypot(h.position.x-p.position.x,h.position.z-p.position.z)<4.5)pressed=true;
    });
    if(Math.random()<(pressed?.7:.12))aiPass(p);
  }
}

function updateTeams(dt){
  aiLock=Math.max(0,aiLock-dt);
  aiTackleCD=Math.max(0,aiTackleCD-dt);
  foulCD=Math.max(0,foulCD-dt);
  offFree=Math.max(0,offFree-dt);
  noSwitchT=Math.max(0,noSwitchT-dt);
  const bx=ball.position.x, bz=ball.position.z;
  const spA=[5.2,6.3,7.4][difficulty];
   const nA=nearestTo(awayPlayers,bx,bz,null);

  const aiCan = nA.p && nA.d<2.2 && ball.position.y<1.6 && aiLock<=0 && (ballDist()>=2.2 || kickLock>0);
  const chase1=nA.p;
  const chase2=nearestTo(awayPlayers,bx,bz,chase1).p;

  awayPlayers.forEach(p=>{
    if(p.userData.role==='gk'){keeper(p,dt);return;}
    if(aiCan && p===chase1){aiCarry(p,dt,[5.4,6.6,7.8][difficulty]);return;}
    if(p===chase1){moveTo(p,bx,bz,spA+.8,dt);return;}
    if(p===chase2){moveTo(p,bx,Math.min(48,bz+4),spA,dt);return;}
    const t=formTarget(p);
    moveTo(p,t[0],t[1],spA*.8,dt);
  });

  // Hakam
  if(referee)moveTo(referee,Math.max(-28,Math.min(28,bx+9)),Math.max(-46,Math.min(46,bz-7)),5.5,dt);

  // O'z jamoadoshlar
  const hc1=(ballDist()>6)?nearestTo(homePlayers,bx,bz,controlled).p:null;
  homePlayers.forEach(p=>{
    if(p===controlled)return;
    if(p.userData.role==='gk'){keeper(p,dt);return;}
    if(p===hc1){moveTo(p,bx,bz,7.2,dt);return;}
    const t=formTarget(p);
    moveTo(p,t[0],t[1],6.2,dt);
  });

  // Futbolchilar bir-biriga kirib ketmasligi uchun
  const all=homePlayers.concat(awayPlayers);
  for(let i=0;i<all.length;i++){
    for(let j=i+1;j<all.length;j++){
      const a=all[i], b=all[j];
      const dx=a.position.x-b.position.x, dz=a.position.z-b.position.z;
      const d=Math.hypot(dx,dz);
      if(d<1.4 && d>.001){
        const push=(1.4-d)/2, nx=dx/d, nz=dz/d;
        if(a!==controlled){a.position.x+=nx*push;a.position.z+=nz*push;}
        if(b!==controlled){b.position.x-=nx*push;b.position.z-=nz*push;}
      }
    }
  }
}

function autoSwitch(dt){
  switchT-=dt;
  if(switchT>0)return;
  switchT=.35;
  if(noSwitchT>0||held)return;
  const n=nearestTo(homePlayers,ball.position.x,ball.position.z,null);
  if(n.p && n.p!==controlled && n.d<ballDist()-6)switchTo(n.p);
}

// ---------- 4-YANGILANISH: AUT, BURCHAK, SHTRAF, PENALTI ----------
function outBall(){
  if(state!=='play')return;
  const bx=ball.position.x, bz=ball.position.z;
  const other=lastTeam==='home'?'away':'home';
  if(Math.abs(bx)>33.5 && Math.abs(bz)<=52){
    setPiece('throw',other,Math.sign(bx)*33,bz,'AUT');
    return;
  }
  const s=Math.sign(bz)||1;
  const defender=s>0?'away':'home';
  if(lastTeam===defender){
    setPiece('corner',s>0?'home':'away',(Math.sign(bx)||1)*32.5,s*51.5,'BURCHAK ZARBASI');
  }else{
    setPiece('goalkick',defender,0,s*47,'DARVOZADAN ZARBA');
  }
}

function foulCall(team,x,z,vic){
  if(state!=='play')return;
  const vt=team==='home'?'away':'home';
  const own=team==='home'?-1:1;
  const inBox=Math.abs(x)<20 && z*own>36;
  const fl=nearestTo(team==='home'?homePlayers:awayPlayers,x,z,null).p;
  let sub='',red=false;
  const r=Math.random();
  if(fl){
    const u=fl.userData;
    if(r<.05){sub='QIZIL KARTA 🟥';red=true;}
    else if(r<.35){
      u.yc=(u.yc||0)+1;
      if(u.yc>=2){sub='IKKINCHI SARIQ: QIZIL KARTA 🟥';red=true;}
      else sub='SARIQ KARTA 🟨';
    }
  }
  if(inBox)setPiece('pen',vt,0,own*41.5,'PENALTI',sub,vic);
  else setPiece('free',vt,Math.max(-32,Math.min(32,x)),Math.max(-50,Math.min(50,z)),'SHTRAF ZARBASI',sub,vic);
  if(red)sendOff(fl);
}

function setPiece(kind,team,x,z,txt,sub,vic){
  held=null;
  state='setp';
  freezeT=2;
  spKind=kind;spTeam=team;
  ball.position.set(x,.8,z);
  bv={x:0,y:0,z:0};
  kickLock=.3;charge=0;dashT=0;
  if(shadow)shadow.position.set(x,.06,z);
  const list=team==='home'?homePlayers:awayPlayers;
  const t=kind==='goalkick'?list[0]:(nearestTo(list,x,z,vic).p||list[5]);
  const sg=Math.sign(z)||1;
  const all=homePlayers.concat(awayPlayers);
  all.forEach(p=>{
    p.userData.lx=undefined;
    if(p===t||p.userData.role==='gk')return;
    const dx=p.position.x-x, dz=p.position.z-z, d=Math.hypot(dx,dz)||1;
    if(kind==='pen'){
      if(Math.abs(p.position.x)<22 && p.position.z*sg>33)p.position.z=sg*31;
    }else{
      const R=kind==='throw'?4:9;
      if(d<R){
        p.position.x=Math.max(-32,Math.min(32,x+dx/d*R));
        p.position.z=Math.max(-50,Math.min(50,z+dz/d*R));
      }
    }
  });
  const cl=Math.hypot(x,z)||1;
  t.position.set(
    Math.max(-32,Math.min(32,x-x/cl*1.4)),0,
    Math.max(-50.5,Math.min(50.5,z-z/cl*1.4))
  );
  t.rotation.y=Math.atan2(-(x-t.position.x),-(z-t.position.z));
  if(kind==='throw'){
    t.rotation.y=Math.atan2(t.position.x,t.position.z);
    held=t;t.userData.throwing=true;
    ball.position.set(t.position.x,3.4,t.position.z);
  }
  if(vic)vic.rotation.x=-1.4;   // yiqilgan futbolchi
  if(team==='home'){switchTo(t);noSwitchT=3;spTaker=null;}
  else spTaker=t;
  showBanner(txt,sub||'');
  sfx('whistle');
}

function aiTake(){
  const t=spTaker;
  if(!t)return;
  spTaker=null;
  aiLock=.8;kickLock=0;
  if(spKind==='throw'){
    let m=null,bd=1e9;
    awayPlayers.forEach(g=>{
      if(g===t||g.userData.role==='gk')return;
      const d=Math.hypot(g.position.x-t.position.x,g.position.z-t.position.z);
      if(d>7&&d<26&&d<bd){bd=d;m=g;}
    });
    releaseThrow(t,m?m.position.x-t.position.x:-Math.sign(t.position.x)*10,m?m.position.z-t.position.z:0);
    return;
  }
  const near=Math.abs(t.position.z+52.5)<30;
  if(spKind==='pen'){
  const power = 26 + Math.random()*12;
  kickBall((Math.random()-0.5)*4,-53.5-t.position.z,power,1.2+Math.random()*1.5);
}else if(spKind==='free'&&near){
    kickBall((Math.random()*2-1)*3-t.position.x,-53.5-t.position.z,[26,32,38][difficulty],1+Math.random()*2);
  }else if(!aiPass(t)){
    kickBall(-t.position.x*.5,-22,24,3);
  }
}

function isOffside(team,mate){
  if(offFree>0)return false;
  const s=team==='home'?1:-1, opp=team==='home'?awayPlayers:homePlayers;
  const zs=opp.map(o=>o.position.z*s).sort((a,b)=>b-a);
  const sec=zs.length>1?zs[1]:zs[0];
  const mz=mate.position.z*s;
  return mz>0 && mz>ball.position.z*s+.5 && mz>sec+.2;
}

function sendOff(p){
  const L=p.userData.team==='home'?homePlayers:awayPlayers;
  if(p===controlled){
    const n=nearestTo(homePlayers,p.position.x,p.position.z,p).p;
    if(n)switchTo(n);
  }
  const i=L.indexOf(p);
  if(i>=0)L.splice(i,1);
  p.visible=false;
  p.position.set(0,0,200);
}

function restoreTeams(){
  homePlayers=homeAll.slice();
  awayPlayers=awayAll.slice();
  homeAll.concat(awayAll).forEach(p=>{
    p.visible=true;p.rotation.x=0;
    p.userData.yc=0;p.userData.throwing=false;
  });
  held=null;
}

function releaseThrow(p,dx,dz){
  held=null;
  p.userData.throwing=false;
  p.userData.throwT=.3;
  const d=Math.hypot(dx,dz)||1;
  const sp=Math.min(24,Math.max(11,d));
  bv.x=dx/d*sp;bv.z=dz/d*sp;bv.y=6;
  kickLock=.5;
  lastTeam=p.userData.team;
  sfx('kick');
}

function setFormation(f){
  formation=f;
  squadSelected=null;

  ['4-4-2','4-3-3','3-5-2'].forEach((n,i)=>{
    const b=document.getElementById('fm'+i);
    if(b)b.textContent=(n===f?'✔ ':'')+n;
  });

  renderSquad();
}

function goStart(){
  if(mode==='tour')startTournament();
  else{oppName='AI JAMOA';start3D();}
}

// ---------- TURNIR: 2 guruh, yarim final, final ----------
const TNAMES=['REAL MADRID','BARCELONA','MANCHESTER CITY','LIVERPOOL','ARSENAL','BAYERN MUNICH'];
const TSTR={'REAL MADRID':.9,'BARCELONA':.85,'MANCHESTER CITY':.95,'LIVERPOOL':.85,'ARSENAL':.8,'BAYERN MUNICH':.88};
function simScore(a,b){
  const sa=TSTR[a]||.8, sb=TSTR[b]||.8;
  let x=0,y=0;
  for(let i=0;i<6;i++){
    if(Math.random()<.24*sa/sb)x++;
    if(Math.random()<.24*sb/sa)y++;
  }
  return [x,y];
}
function simWinner(a,b){
  const r=simScore(a,b);
  return r[0]>r[1]?a:(r[1]>r[0]?b:(Math.random()<.5?a:b));
}
function trec(a,b,ga,gb){
  if(ga===undefined){const r=simScore(a,b);ga=r[0];gb=r[1];}
  const ta=T.tab[a], tb=T.tab[b];
  ta.p++;tb.p++;ta.gf+=ga;ta.ga+=gb;tb.gf+=gb;tb.ga+=ga;
  if(ga>gb)ta.pt+=3;else if(gb>ga)tb.pt+=3;else{ta.pt++;tb.pt++;}
}
function trank(g){
  return g.slice().sort((x,y)=>{
    const a=T.tab[x], b=T.tab[y];
    return b.pt-a.pt||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
  });
}
function startTournament(){
  const o=TNAMES.filter(n=>n!==selectedTeam).sort(()=>Math.random()-.5);
  T={stage:'group',A:[selectedTeam,o[0],o[1]],B:[o[2],o[3],o[4]],tab:{},queue:[o[0],o[1]],cur:null,otherSemi:null,note:''};
  TNAMES.forEach(n=>{T.tab[n]={p:0,gf:0,ga:0,pt:0};});
  trec(o[0],o[1]);trec(o[2],o[3]);trec(o[2],o[4]);trec(o[3],o[4]);
  T.cur=T.queue.shift();
  renderTour();
  show('tour');
}
function renderTour(){
  const btn=document.getElementById('tourBtn');
  function tbl(g){
    return trank(g).map((n,i)=>(i+1)+'. '+n+(n===selectedTeam?' ★':'')+'  '+T.tab[n].pt+' ochko ('+T.tab[n].gf+':'+T.tab[n].ga+')').join('\n');
  }
  const names={group:'GURUH BOSQICHI',semi:'PLEY-OFF: YARIM FINAL',final:'PLEY-OFF: FINAL',out:'TURNIR TUGADI',champ:'CHEMPION!'};
  document.getElementById('tourTitle').textContent=names[T.stage];
  let s='A GURUH\n'+tbl(T.A)+'\n\nB GURUH\n'+tbl(T.B)+'\n\n';
  if(T.note)s+=T.note+'\n\n';
  if(T.cur&&T.stage!=='out'&&T.stage!=='champ'){
    s+='KEYINGI O‘YIN: '+selectedTeam+' VS '+T.cur;
    btn.style.display='';
  }else btn.style.display='none';
  document.getElementById('tourInfo').textContent=s;
}
function tourRecord(hs,as){
  T.note='';
  if(T.stage==='group'){
    trec(selectedTeam,T.cur,hs,as);
    T.cur=T.queue.length?T.queue.shift():null;
    if(!T.cur){
      const rA=trank(T.A), rB=trank(T.B);
      if(rA.indexOf(selectedTeam)>1){
        T.stage='out';T.note='GURUHDAN CHIQA OLMADINGIZ';
      }else{
        T.stage='semi';
        const pairs=[[rA[0],rB[1]],[rB[0],rA[1]]];
        const mine=pairs.filter(p=>p.indexOf(selectedTeam)>=0)[0];
        const other=pairs.filter(p=>p!==mine)[0];
        T.cur=mine.filter(n=>n!==selectedTeam)[0];
        T.otherSemi=simWinner(other[0],other[1]);
      }
    }
  }else if(T.stage==='semi'||T.stage==='final'){
    let win;
    if(hs!==as)win=hs>as;
    else{win=Math.random()<.5;T.note=win?'PENALTILARDA YUTDINGIZ':'PENALTILARDA YUTQAZDINGIZ';}
    if(!win){T.stage='out';T.note=(T.note?T.note+' • ':'')+'TURNIRDAN CHIQDINGIZ';}
    else if(T.stage==='semi'){T.stage='final';T.cur=T.otherSemi;}
    else{
      T.stage='champ';coins+=2000;T.note='CHEMPION! +2000 🪙';
      try{localStorage.setItem('fo_coins',String(coins));}catch(e){}
      updateCoins();
    }
  }
}
function tourPlayNext(){
  oppName=T.cur;
  awayColor=TEAM_COLORS[oppName]||0x1f2f55;
  const h=homeColor,a=awayColor;
  const dist=Math.abs((h>>16&255)-(a>>16&255))+Math.abs((h>>8&255)-(a>>8&255))+Math.abs((h&255)-(a&255));
  if(dist<150)awayColor=((h>>16&255)*.3+(h>>8&255)*.59+(h&255)*.11)>150?0x1f2f55:0xf1f1f1;
  start3D();
}
function tourContinue(){
  leaveMatch('tour');
  stop3D();
  renderTour();
}

// ---------- 5-YANGILANISH: KARTALAR VA PACKLAR ----------
const POOL=[
 ['Akbar T.','GK',62],['Bobur K.','DEF',61],['Jasur M.','DEF',62],['Aziz N.','DEF',60],['Otabek S.','DEF',61],
 ['Dilshod A.','MID',63],['Rustam Q.','MID',62],['Sherzod B.','MID',63],['Anvar Y.','MID',61],['Hamza J.','FWD',64],['Umid Z.','FWD',63],
 ['Farhod L.','GK',58],['Sanjar E.','DEF',64],['Nodir V.','DEF',66],['Ravshan D.','DEF',65],['Bekzod H.','MID',66],['Lazizbek O.','MID',65],
 ['Azizbek P.','MID',67],['Mirzo G.','MID',64],['Jamshid F.','FWD',66],['Temur R.','FWD',67],['Doston U.','FWD',65],
 ['Shomurodov','FWD',74],['Masharipov','MID',72],['Fayzullaev','MID',73],['Nico Williams','FWD',79],['Gakpo','FWD',78],['Havertz','FWD',78],
 ['Gündoğan','MID',78],['Tchouaméni','MID',79],['Gavi','MID',78],['Zubimendi','MID',78],['Konaté','DEF',78],['Koundé','DEF',78],
 ['Walker','DEF',79],['Stones','DEF',78],['Raya','GK',79],['Onana','GK',77],
 ['Rodrygo','FWD',82],['Salah','FWD',87],['Kane','FWD',87],['Lewandowski','FWD',86],['Lautaro','FWD',86],['Saka','FWD',86],['Raphinha','FWD',85],
 ['De Bruyne','MID',87],['Foden','MID',87],['Valverde','MID',86],['Musiala','MID',86],['Ødegaard','MID',86],['Kimmich','MID',85],['Modrić','MID',84],['Camavinga','MID',83],
 ['Dias','DEF',87],['Rüdiger','DEF',85],['Hakimi','DEF',85],['Alexander-Arnold','DEF',85],['Carvajal','DEF',84],['Gvardiol','DEF',84],
 ['Alisson','GK',87],['Ter Stegen','GK',86],
 ['Mbappé','FWD',91],['Haaland','FWD',91],['Vinícius Jr','FWD',90],['Yamal','FWD',89],['Bellingham','MID',90],['Rodri','MID',89],['Pedri','MID',88],
 ['Van Dijk','DEF',89],['Saliba','DEF',88],['Courtois','GK',89]
];
const RAR_NAMES=['BRONZE','SILVER','GOLD','LEGEND'];
const RAR_COL=['#b07a3c','#c0c6d0','#edc45c','#b46bff'];
const RAR_ICON=['🥉','🥈','🥇','💎'];
const SELL=[50,150,500,2000];
const PACKS=[
 {p:500,w:[80,18,2,0]},{p:1500,w:[30,58,11,1]},{p:4000,w:[0,40,52,8]},{p:10000,w:[0,10,55,35]}
];
let owned=[0,1,2,3,4,5,6,7,8,9,10];

function rarityOf(r){return r>=88?3:(r>=80?2:(r>=70?1:0));}

function statsOf(c){
  const r=c[2];
  let h=0;
  for(let i=0;i<c[0].length;i++)h=(h*31+c[0].charCodeAt(i))%9;
  const v=h-4;
  const t={FWD:[3,5,-8,-30],MID:[-3,-8,5,-10],DEF:[-5,-25,-5,6],GK:[-20,-35,-10,5]}[c[1]];
  const cl=x=>Math.max(30,Math.min(99,x));
  return {pace:cl(r+t[0]+v),shoot:cl(r+t[1]-v),pass:cl(r+t[2]+v),def:cl(r+t[3]-v)};
}

function getClubRoster(){
  const key=String(selectedTeam||'').toUpperCase();
  return CLUB_ROSTERS[key] || owned.map(id=>POOL[id]);
}

function getLineupIndices(f){
  const roster=getClubRoster();
  const key='fo_lineup_'+String(selectedTeam)+'_'+f;

  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved) &&
       saved.length===(FORMS[f]||[]).length &&
       new Set(saved).size===saved.length &&
       saved.every(i=>Number.isInteger(i)&&i>=0&&i<roster.length)){
      return saved;
    }
  }catch(e){}

  const roles=ROLES[f];
  const P={gk:'GK',def:'DEF',mid:'MID',fwd:'FWD'};
  const used={};
  const res=[];

  roles.forEach(rl=>{
    let best=-1;

    roster.forEach((p,i)=>{
      if(used[i] || p[1]!==P[rl])return;
      if(best<0 || p[2]>roster[best][2])best=i;
    });

    if(best<0){
      roster.forEach((p,i)=>{
        if(used[i])return;
        if(best<0 || p[2]>roster[best][2])best=i;
      });
    }

    if(best>=0){
      used[best]=1;
      res.push(best);
    }
  });

  try{localStorage.setItem(key,JSON.stringify(res));}catch(e){}
  return res;
}

function buildLineup(f){
  const roster=getClubRoster();
  return getLineupIndices(f).map(i=>roster[i]);
}

function sMul(k){
  const s=controlled&&controlled.userData.st;
  return s?(.85+s[k]/100*.3):1;
}
function tackM(){
  const s=controlled&&controlled.userData.st;
  return s?(1.25-s.def/100*.5):1;
}
function jit(dx,dz){
  const s=controlled.userData.st;
  const e=(s?(100-s.pass)/100:.4)*.22*(Math.random()*2-1);
  const c=Math.cos(e), n=Math.sin(e);
  return [dx*c-dz*n,dx*n+dz*c];
}
function updatePlName(){
  const el=document.getElementById('plName');
  if(!el)return;
  const c=controlled&&controlled.userData.card;
  el.textContent=c?c[0]+'  '+c[2]:'';
  const tn=document.getElementById('plTagName');
  if(tn)tn.textContent=c?c[0]:'';
}

function saveCards(){
  try{
    localStorage.setItem('fo_cards',JSON.stringify(owned));
    localStorage.setItem('fo_coins',String(coins));
  }catch(e){}
}

function openPack(k){
  const pk=PACKS[k], msg=document.getElementById('packMsg');
  if(coins<pk.p){msg.textContent='TANGA YETARLI EMAS';return;}
  msg.textContent='';
  coins-=pk.p;
  let refund=0;
  const res=[];
  for(let i=0;i<3;i++){
    const r=Math.random()*100;
    let tier=0,acc=0;
    for(let t=0;t<4;t++){acc+=pk.w[t];if(r<acc){tier=t;break;}}
    const cand=[];
    POOL.forEach((c,id)=>{if(rarityOf(c[2])===tier)cand.push(id);});
    const id=cand[(Math.random()*cand.length)|0];
    const dup=owned.indexOf(id)>=0;
    if(dup)refund+=SELL[tier];
    else owned.push(id);
    res.push({id:id,dup:dup,tier:tier});
  }
  coins+=refund;
  saveCards();
  updateCoins();
  const box=document.getElementById('packCards');
  box.innerHTML=res.map((x,i)=>{
    const c=POOL[x.id];
    return '<div class="pcard" style="--c:'+RAR_COL[x.tier]+';animation-delay:'+(i*.55)+'s"><b>'+c[2]+'</b><span>'+c[1]+' • '+RAR_NAMES[x.tier]+'</span><em>'+c[0]+'</em><small>'+(x.dup?'TAKROR +'+SELL[x.tier]+' 🪙':'YANGI! ✨')+'</small></div>';
  }).join('');
  document.getElementById('packInfo').textContent=refund?'Takror kartalar tangaga almashtirildi: +'+refund+' 🪙':'';
  document.getElementById('packOverlay').classList.add('show');
}
function closePack(){
  document.getElementById('packOverlay').classList.remove('show');
}


let squadSelected=null;

function renderSquad(){
  const roster=getClubRoster();
  const indices=getLineupIndices(formation);
  const positions=FORMS[formation]||FORMS['4-4-2'];
  const inXI={};

  let players='';

  indices.forEach((id,i)=>{
    const p=roster[id];
    if(!p)return;

    const pos=positions[i]||[0,-20];
    const x=Math.max(8,Math.min(92,50+pos[0]*1.25));
    const y=Math.max(9,Math.min(91,90-(48+pos[1])*1.45));
    inXI[id]=1;

    players+=`
      <div class="pitch-player"
        data-player-index="${id}"
        onclick="selectSquadPlayer(${id})"
        style="left:${x}%;top:${y}%;cursor:pointer;
        ${squadSelected===id?'outline:3px solid gold;':''}">
        <div class="pitch-shirt">${p[3]||i+1}</div>
        <div class="pitch-name">${p[0]}</div>
        <div class="pitch-role">${p[1]}</div>
      </div>
    `;
  });

  const bench=roster.map((p,i)=>({p,i}))
    .filter(v=>!inXI[v.i])
    .sort((a,b)=>b.p[2]-a.p[2]);

  document.getElementById('squadInfo').innerHTML=`
    <div class="squad-top">
      <b>${selectedTeam}</b>
      <span>TAKTIKA: ${formation}</span>
    </div>
    <div class="squad-layout">
      <div class="pitch-area">
        <div class="football-pitch">
          <div class="pitch-half"></div>
          <div class="pitch-center"></div>
          <div class="pitch-circle"></div>
          <div class="pitch-box top"></div>
          <div class="pitch-box bottom"></div>
          ${players}
        </div>
      </div>
      <aside class="bench-area">
        <h3>🪑 ZAXIRA</h3>
        <div class="bench-list">
          ${bench.map(v=>`
            <div class="bench-player"
              onclick="swapSquadPlayer(${v.i})"
              style="cursor:pointer">
              <b>${v.p[3]||'—'}</b>
              <span>${v.p[0]}<small>${v.p[1]}</small></span>
              <strong>${v.p[2]}</strong>
            </div>
          `).join('')}
        </div>
      </aside>
    </div>
    <div class="squad-footer">
      ASOSIY: ${indices.length} · ZAXIRA: ${bench.length} · JAMI: ${roster.length}
      <br>${squadSelected!==null?'Endi zaxiradan futbolchini tanlang':'Almashtirish uchun maydondagi futbolchini bosing'}
    </div>
  `;
}

function selectSquadPlayer(id){
  squadSelected=id;
  renderSquad();
}

function swapSquadPlayer(id){
  if(squadSelected===null){
    alert('Avval maydondagi futbolchini tanlang!');
    return;
  }

  const indices=getLineupIndices(formation);
  const slot=indices.indexOf(squadSelected);

  if(slot<0)return;

  indices[slot]=id;

  const key='fo_lineup_'+String(selectedTeam)+'_'+formation;

  try{
    localStorage.setItem(key,JSON.stringify(indices));
  }catch(e){}

  squadSelected=null;
  renderSquad();
}


// ---------- 8-YANGILANISH: FC Mobile HUD ----------
function abbr(n){
  return {'REAL MADRID':'RMA','BARCELONA':'FCB','MANCHESTER CITY':'MCI','LIVERPOOL':'LIV','ARSENAL':'ARS','BAYERN MUNICH':'BAY'}[n]||(n==='AI JAMOA'?'AI':n.slice(0,3));
}
function hex6(c){return '#'+('000000'+c.toString(16)).slice(-6);}

function updateTags(){
  const tri=document.getElementById('plTri'), tag=document.getElementById('plTag');
  if(!tri||!tag||!camera||!controlled||!renderer)return;
  camera.updateMatrixWorld();
  const cw=renderer.domElement.clientWidth, ch=renderer.domElement.clientHeight;
  function scr(x,y,z){
    const v=new THREE.Vector3(x,y,z).project(camera);
    return [(v.x*.5+.5)*cw,(-v.y*.5+.5)*ch];
  }
  const p=controlled.position;
  const a=scr(p.x,3.1+p.y,p.z), b=scr(p.x,0,p.z);
  tri.style.transform='translate('+(a[0]-8)+'px,'+(a[1]-18)+'px)';
  tag.style.transform='translate('+(b[0]-30)+'px,'+(b[1]+4)+'px)';
}

function manualSwitch(){
  if(state!=='play'||held)return;
  const n=nearestTo(homePlayers,ball.position.x,ball.position.z,controlled);
  if(n.p){switchTo(n.p);noSwitchT=1;}
}

function showGoalCard(who){
  const card=document.getElementById('goalCard'), bar=document.getElementById('goalBar');
  if(!card||!bar)return;
  const list=who==='home'?homePlayers:awayPlayers;
  const sc=(lastKicker&&lastKicker.userData.team===who)?lastKicker:nearestTo(list,ball.position.x,ball.position.z,null).p;
  const c=sc&&sc.userData.card;
  const col=hex6(who==='home'?homeColor:awayColor);
  const name=c?c[0].toUpperCase():(who==='home'?selectedTeam:oppName);
  if(c){
    card.style.setProperty('--c',RAR_COL[rarityOf(c[2])]);
    card.innerHTML='<b>'+c[2]+'</b><span>'+c[1]+'</span><em>'+c[0]+'</em>';
    card.classList.add('show');
  }else card.classList.remove('show');
  bar.innerHTML='<i style="display:inline-block;width:14px;height:14px;border-radius:50%;background:'+col+';border:2px solid #fff;vertical-align:middle;margin-right:8px"></i>'+name+'<span>'+gameMin+"'</span>";
  bar.classList.add('show');
}

function stop3D(){
  if(animationId)cancelAnimationFrame(animationId);
  animationId=null;
  if(renderer){
    renderer.dispose();
    renderer=null;
  }
}

function fitStadium(){
  const holder=document.getElementById('stadium');
  if(renderer && camera && holder.clientWidth && holder.clientHeight){
    camera.aspect=holder.clientWidth/holder.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(holder.clientWidth,holder.clientHeight);
  }
}
window.addEventListener('resize',fitStadium);

const joy={x:0,y:0};
const actions={pas:false,uzatma:false,zarba:false,yugurish:false,fint:false};

(function(){
  const base=document.getElementById('joyBase');
  const knob=document.getElementById('joyKnob');
  const MAX=37;
  let id=null;

  function move(e){
    const r=base.getBoundingClientRect();
    let dx=e.clientX-(r.left+r.width/2);
    let dy=e.clientY-(r.top+r.height/2);
    const d=Math.hypot(dx,dy);
    if(d>MAX){dx=dx/d*MAX;dy=dy/d*MAX;}
    knob.style.transform='translate('+dx+'px,'+dy+'px)';
    joy.x=dx/MAX;
    joy.y=dy/MAX;
  }
  function reset(){
    id=null;joy.x=0;joy.y=0;
    knob.style.transform='translate(0,0)';
  }

  base.addEventListener('pointerdown',e=>{
    id=e.pointerId;
    base.setPointerCapture(id);
    move(e);
  });
  base.addEventListener('pointermove',e=>{if(e.pointerId===id)move(e);});
  base.addEventListener('pointerup',e=>{if(e.pointerId===id)reset();});
  base.addEventListener('pointercancel',reset);

  document.querySelectorAll('.act').forEach(b=>{
    const k=b.dataset.act;
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();
      actions[k]=true;
      b.classList.add('down');
    });
    const up=()=>{actions[k]=false;b.classList.remove('down');};
    b.addEventListener('pointerup',up);
    b.addEventListener('pointercancel',up);
    b.addEventListener('pointerleave',up);
  });

  document.addEventListener('contextmenu',e=>{
    if(e.target.closest('#playing'))e.preventDefault();
  });
})();
function clubLogoUrl(name){
  const ids={
    'REAL MADRID':86,
    'BARCELONA':83,
    'ALAVES':96,
    'ATLETICO MADRID':1068,
    'ARSENAL':359,
    'LIVERPOOL':364,
    'MANCHESTER CITY':382,
    'CHELSEA':363,
    'MANCHESTER UNITED':360,
    'BAYERN MUNICH':132,
    'TOTTENHAM':367,
    'ASTON VILLA':362,
    'BOURNEMOUTH':349,
    'BRENTFORD':337,
    'BRIGHTON':331,
    'CRYSTAL PALACE':384,
    'EVERTON':368,
    'FULHAM':370,
    'LEEDS UNITED':357,
    'NEWCASTLE UNITED':361,
    'NOTTINGHAM FOREST':393,
    'ATHLETIC BILBAO':93,
    'CELTA VIGO':85,
    'ESPANYOL':88,
    'GETAFE':2922,
    'LEVANTE':1538,
    'OSASUNA':97,
    'RAYO VALLECANO':101,
    'REAL BETIS':244,
    'REAL SOCIEDAD':89,
    'SEVILLA':243,
    'VALENCIA':94,
    'VILLARREAL':102
  };
  const id=ids[String(name||'').toUpperCase()];
  return id?'https://a.espncdn.com/i/teamlogos/soccer/500/'+id+'.png':'';
}

function beginMatch(){
  restoreTeams();
  HALF_REAL=(mode==='tour')?90:150;
  document.getElementById('hudAway').textContent=abbr(oppName);
  document.getElementById('hudForm').textContent=formation+' Attack ▾';
  document.getElementById('crestH').style.background=hex6(homeColor);
document.getElementById('crestA').style.background=hex6(awayColor);

const hLogo=clubLogoUrl(selectedTeam);
const aLogo=clubLogoUrl(oppName);

document.getElementById('crestH').innerHTML=hLogo
  ? '<img src="'+hLogo+'" style="width:100%;height:100%;object-fit:contain">'
  : '';

document.getElementById('crestA').innerHTML=aLogo
  ? '<img src="'+aLogo+'" style="width:100%;height:100%;object-fit:contain">'
  : '';
  
  document.getElementById('endAgain').style.display=(mode==='tour')?'none':'';
  document.getElementById('endNext').style.display=(mode==='tour')?'':'none';
  resetScores();
  matchTime = 0;
  half = 1;
  lastTeam='home';
  document.getElementById('endPanel').classList.remove('show');
  const view=document.getElementById('matchView');
  const st=document.getElementById('stadium');
  view.insertBefore(st,view.firstChild);
  document.getElementById('hudHome').textContent=abbr(selectedTeam);
  resetPositions();
  state='start';
  freezeT=1.4;
  showBanner('O‘YIN BOSHLANDI',selectedTeam+' VS '+oppName);
  camLook=null;
  lastTime=0;
  matchActive=true;
matchPaused=false;
document.getElementById('pausePanel').classList.remove('show');
  show('playing');
  try{if(document.documentElement.requestFullscreen&&!document.fullscreenElement){document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{});}}catch(e){}
  updatePlName();
  setTimeout(fitStadium,100);
  updateTimerText();
  startIntro();
}

function leaveMatch(target){
  try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}
  try{cancelIntro();}catch(e){}
  const lineup=document.getElementById('lineup');
  const st=document.getElementById('stadium');
  lineup.insertBefore(st,lineup.querySelector('.panel'));
  matchActive=false;
   matchPaused=false;
document.getElementById('pausePanel').classList.remove('show');
  hideBanner();
  document.getElementById('endPanel').classList.remove('show');
  if(camera)previewCam();
  if(target==='home')stop3D();
  show(target);
  setTimeout(fitStadium,100);
}

function scoreGoal(who){

  // Penalti paytidagi gol
  if(state === 'penalty' || (state === 'setp' && spKind === 'pen')){
    onPenaltyResult(true);
    return;
  }

  if(state !== 'play') return;

  if(who === 'home') homeScore++;
  else awayScore++;

  const board = document.querySelector('.scoreboard b');
  if(board) board.textContent = homeScore + ' ▾ ' + awayScore;

  state = 'goal';
  freezeT = 4.4;

  showBanner('GOL!',who==='home'?selectedTeam:oppName);
  sfx('goal');
  showGoalCard(who);

  try{
    celebStart(who);
  }catch(e){
    celeb = null;
  }
}

function resetScores(){
  homeScore = 0;
  awayScore = 0;
  const board = document.querySelector('.scoreboard b');
  if(board) board.textContent = '0 ▾ 0';
}

loadSettings();
setFormation(formation);
updateCoins();
function pauseMatch(){
  if(!matchActive || matchPaused) return;
  matchPaused = true;
  document.getElementById('pausePanel').classList.add('show');
}

function resumeMatch(){
  if(!matchActive || !matchPaused) return;
  matchPaused = false;
  document.getElementById('pausePanel').classList.remove('show');
  lastTime = 0;
}

// ===== PENALTI SERIYASI =====
let penShootout = null;

function startPenaltyShootout(){
  penShootout = {
    home: 0,
    away: 0,
    taken: 0,
    turn: 'home',
    finished: false,
    maxRounds: 5   // 5-5 dan keyin sudden death
  };
  state = 'penalty';
  showBanner('PENALTI SERIYASI!', '');
  setTimeout(startNextPenalty, 1800);
}

function startNextPenalty(){
  if(!penShootout || penShootout.finished) return;

  const isHome=penShootout.turn==='home';
  const team=isHome?'home':'away';
  const z=isHome?41.5:-41.5;

  setPiece(
    'pen',
    team,
    0,
    z,
    isHome?selectedTeam+' zarba uradi':oppName+' zarba uradi',
    penShootout.home+' : '+penShootout.away
  );
}

  // Mavjud setPiece dan foydalanamiz
  setPiece('pen', team, 0, z, 
    isHome ? selectedTeam + ' zarba uradi' : oppName + ' zarba uradi', 
    (penShootout.home + ' : ' + penShootout.away)
  );

  // AI uchun avtomatik zarba
  if(!isHome){
    setTimeout(()=>{
      if(state === 'setp' && spKind === 'pen'){
        const power = 26 + Math.random()*12;
        const dirX = (Math.random()-0.5)*4;
        kickBall(dirX, -z - 1.2, power, 1.2 + Math.random()*1.5);
      }
    }, 2200);
  }
}

function onPenaltyResult(scored){
  if(!penShootout || penShootout.finished) return;

  if(scored){
    if(penShootout.turn==='home') penShootout.home++;
    else penShootout.away++;
  }

  penShootout.taken++;
  penShootout.turn =
    penShootout.turn==='home'?'away':'home';

  const banner=penShootout.home+' : '+penShootout.away;
  showBanner(scored?'GOL!':'SAQLANDI!',banner);

  const homeLeft=Math.max(
    0,5-Math.ceil(penShootout.taken/2)
  );

  const awayLeft=Math.max(
    0,5-Math.floor(penShootout.taken/2)
  );

  const earlyDecided=
    penShootout.taken<10 &&
    (
      penShootout.home>penShootout.away+awayLeft ||
      penShootout.away>penShootout.home+homeLeft
    );

  const suddenDeathDecided=
    penShootout.taken>=10 &&
    penShootout.taken%2===0 &&
    penShootout.home!==penShootout.away;

  if(earlyDecided || suddenDeathDecided){
    endPenaltyShootout();
  }else{
    setTimeout(startNextPenalty,2800);
  }
}

function endPenaltyShootout(){
  if(!penShootout || penShootout.finished) return;
  penShootout.finished=true;

  const homeWin=penShootout.home>penShootout.away;
  const res=homeWin?'G‘ALABA!':'MAG‘LUBIYAT';
  const score=penShootout.home+' : '+penShootout.away;
  const reward=homeWin?500:100;

  state='end';
  showBanner(res,'Penalti: '+score);

  coins+=reward;

  if(mode==='league'){
    recordLeagueResult(homeWin?1:0,homeWin?0:1);
  }else if(mode==='tour'){
    tourRecord(homeWin?1:0,homeWin?0:1);
  }

  try{
    localStorage.setItem('fo_coins',String(coins));
  }catch(e){}

  updateCoins();

  setTimeout(()=>{
    document.getElementById('endTitle').textContent=res;
    document.getElementById('endScore').textContent=
      selectedTeam+'  '+score+'  '+oppName;

    document.getElementById('endReward').textContent=
      '+'+reward+' 🪙';

    const next=document.getElementById('endNext');

    if(next){
      next.style.display=
        (mode==='tour'||mode==='league')?'block':'none';

      next.textContent=
        mode==='league'?'JADVALGA QAYTISH':'DAVOM ETISH';

      next.onclick=function(){
        if(mode==='league') show('season');
        else if(mode==='tour') tourContinue();
      };
    }

    document.getElementById('endPanel').classList.add('show');
  },2200);
}

  // Liga yoki kubok natijasini yozish
  if(mode === 'league'){
    recordLeagueResult(homeWin ? 1 : 0, homeWin ? 0 : 1);
  } else if(mode === 'tour'){
    tourRecord(homeWin ? 1 : 0, homeWin ? 0 : 1);
  }

  // End panelni ko‘rsatish
  setTimeout(()=>{
    document.getElementById('endTitle').textContent = res;
    document.getElementById('endScore').textContent = selectedTeam + '  ' + score + '  ' + oppName;
    document.getElementById('endPanel').classList.add('show');
  }, 2200);
}
