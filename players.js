/* ============================================================
   players.js — futbolchilar modeli, kiyimlar, jamoa tuzish, animatsiyalar
   Bu fayl game.js dagi global o'zgaruvchilardan foydalanadi
   (scene, homeColor, awayColor, selectedTeam, formation, ...).
   ============================================================ */

let _matCache={}, _geoCache={}, _texCache={}, _blobMat=null;
// HAQIQIY FUTBOLCHI MODELI
let footballerGLB = null;
let footballerLoading = false;

function loadFootballerModel(){
  if(footballerGLB || footballerLoading) return;
  footballerLoading = true;

  const loader = new THREE.GLTFLoader();

  loader.load(
    'https://raw.githubusercontent.com/kaxramonovabdullaziz-code/FOOTBALL_ONLINE/main/footballer.glb',
    gltf => {
      footballerGLB = gltf;
      console.log('Haqiqiy futbolchi modeli yuklandi!');
applyFootballerModels();
    },
    undefined,
    error => {
      footballerLoading = false;
      console.error('Futbolchi modeli yuklanmadi:', error);
    }
  );
}
// HAQIQIY MODELNI FUTBOLCHILARGA ULASH
function applyFootballerModels(){
  if(!footballerGLB) return;

  const allPlayers = homePlayers.concat(awayPlayers);
  if(referee) allPlayers.push(referee);

  allPlayers.forEach(player=>{
    const u = player.userData;
    if(u.realModel) return;

    const model = THREE.SkeletonUtils
      ? THREE.SkeletonUtils.clone(footballerGLB.scene)
      : footballerGLB.scene.clone(true);

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const scale = 3.3 / Math.max(size.y, 0.01);
    model.scale.setScalar(scale);
    model.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    player.add(model);
    u.realModel = model;
     // 3D FUTBOLCHI ANIMATSIYASI
const mixer = new THREE.AnimationMixer(model);
u.modelMixer = mixer;
u.modelActions = {};

footballerGLB.animations.forEach(clip=>{
  const name = clip.name.toLowerCase();
  const action = mixer.clipAction(clip);

  if(name.includes('idle')){
    u.modelActions.idle = action;
  }else if(name.includes('walk')){
    u.modelActions.walk = action;
  }else if(name.includes('run')){
    u.modelActions.run = action;
  }
});

if(u.modelActions.idle){
  u.modelActions.idle.play();
}

    // Eski odam shaklidagi qismlarni yashirish
    ['legL','legR','upper'].forEach(key=>{
      if(u[key]) u[key].visible = false;
    });

    player.children.forEach(child=>{
      if(child !== model && child.geometry &&
         child.geometry.type !== 'CircleGeometry'){
        child.visible = false;
      }
    });
  });

  console.log('Haqiqiy futbolchilar maydonga joylandi!');
}
function mat(c,r){
  const k=c+'_'+(r||.75);
  return _matCache[k]||(_matCache[k]=new THREE.MeshStandardMaterial({color:c,roughness:r||.75}));
}
function geo(k,f){return _geoCache[k]||(_geoCache[k]=f());}
function lum(c){return (((c>>16)&255)*299+((c>>8)&255)*587+(c&255)*114)/255000;}
function darken(c,f){
  return (Math.floor(((c>>16)&255)*f)<<16)|(Math.floor(((c>>8)&255)*f)<<8)|Math.floor((c&255)*f);
}
function numMat(n,col){
  const k=n+'_'+col;
  if(_texCache[k])return _texCache[k];
  const cv=document.createElement('canvas');
  cv.width=64;cv.height=64;
  const g=cv.getContext&&cv.getContext('2d');
  if(!g)return null;
  g.clearRect(0,0,64,64);
  g.fillStyle='#'+('000000'+col.toString(16)).slice(-6);
  g.font='bold 46px Arial';
  g.textAlign='center';
  g.textBaseline='middle';
  g.fillText(String(n),32,36);
  const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true});
  _texCache[k]=m;
  return m;
}
function stripeMat(c1,c2,pat){
  const k='st_'+c1+'_'+c2+'_'+pat;
  if(_matCache[k])return _matCache[k];
  const cv=document.createElement('canvas');
  cv.width=128;cv.height=64;
  const g=cv.getContext('2d');
  const h6=c=>'#'+('000000'+c.toString(16)).slice(-6);
  g.fillStyle=h6(c1);g.fillRect(0,0,128,64);
  g.fillStyle=h6(c2);
  if(pat==='v'){for(let i=0;i<128;i+=32)g.fillRect(i,0,16,64);}
  else{for(let j=0;j<64;j+=16)g.fillRect(0,j,128,8);}
  return _matCache[k]=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),roughness:.75});
}
function nameMat(txt,col){
  const k='nm_'+txt+'_'+col;
  if(_texCache[k])return _texCache[k];
  const cv=document.createElement('canvas');
  cv.width=256;cv.height=48;
  const g=cv.getContext('2d');
  g.fillStyle='#'+('000000'+col.toString(16)).slice(-6);
  g.textAlign='center';g.textBaseline='middle';
  let fs=34;
  g.font='bold '+fs+'px Arial';
  while(g.measureText(txt).width>240&&fs>12){fs-=2;g.font='bold '+fs+'px Arial';}
  g.fillText(txt,128,26);
  return _texCache[k]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true});
}
function addName(g,txt){
  const u=g.userData;
  if(!u.upper||!txt)return;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.95,.18),nameMat(txt.toUpperCase(),u.numColor));
  m.position.set(0,1.22,.385);
  u.upper.add(m);
}
function getBlobMat(){
  return _blobMat||(_blobMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28}));
}

// ---------- YORDAMCHI: egri profilli shakllar va teksturalar ----------
function hx(c){return '#'+('000000'+c.toString(16)).slice(-6);}

// pts: [[t,radius],...] (t: 0 pastki .. 1 yuqori). Pastdan yuqoriga qarab nuqtalar beradi
function profile(pts,y0,y1,N){
  const out=[];
  for(let k=0;k<N;k++){
    const t=k/(N-1);
    let r=pts[pts.length-1][1];
    for(let i=0;i<pts.length-1;i++){
      if(t<=pts[i+1][0]){
        const a=pts[i], b=pts[i+1];
        r=a[1]+(b[1]-a[1])*((t-a[0])/((b[0]-a[0])||1));
        break;
      }
    }
    out.push(new THREE.Vector2(r,y0+(y1-y0)*t));
  }
  return out;
}
function latheGeo(key,pts,y0,y1,N,seg,cap){
  return geo(key,()=>{
    const p=profile(pts,y0,y1,N);
    if(cap)p.push(new THREE.Vector2(.001,y1));
    return new THREE.LatheGeometry(p,seg);
  });
}
function canvasMat(key,w,h,draw,rough){
  if(_matCache[key])return _matCache[key];
  const cv=document.createElement('canvas');
  cv.width=w;cv.height=h;
  const g=cv.getContext('2d');
  draw(g,w,h);
  const t=new THREE.CanvasTexture(cv);
  return _matCache[key]=new THREE.MeshStandardMaterial({map:t,roughness:rough||.78});
}

// Forma: V-yoqa, yon/ko'ks chizig'i, mato to'qimasi (old tomon = teksturaning o'rtasi)
function jerseyMat(kit,accent,stripe,skin,gk){
  return canvasMat('jy_'+kit+'_'+accent+'_'+stripe+'_'+skin+'_'+(gk?1:0),256,256,(g,w,h)=>{
    g.fillStyle=hx(kit);g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=2;
    for(let i=-h;i<w;i+=9){g.beginPath();g.moveTo(i,h);g.lineTo(i+h*.55,0);g.stroke();}
    if(stripe){
      g.fillStyle=hx(stripe);
      for(let i=1;i<8;i+=2)g.fillRect(i*32,0,32,h);
    }else if(!gk){
      g.fillStyle=hx(accent);
      g.beginPath();g.moveTo(98,0);g.lineTo(130,0);g.lineTo(178,h);g.lineTo(146,h);g.closePath();g.fill();
      g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=5;
      g.beginPath();g.moveTo(130,0);g.lineTo(178,h);g.stroke();
      g.beginPath();g.moveTo(98,0);g.lineTo(146,h);g.stroke();
    }
    // V-yoqa
    g.fillStyle=hx(skin);
    g.beginPath();g.moveTo(112,0);g.lineTo(144,0);g.lineTo(128,40);g.closePath();g.fill();
    g.strokeStyle=hx(gk?0x111111:accent);g.lineWidth=6;g.lineJoin='round';
    g.beginPath();g.moveTo(109,0);g.lineTo(128,44);g.lineTo(147,0);g.stroke();
  });
}
function sleeveMat(base,accent){
  return canvasMat('sl_'+base+'_'+accent,64,64,(g,w,h)=>{
    g.fillStyle=hx(base);g.fillRect(0,0,w,h);
    g.fillStyle=hx(accent);g.fillRect(0,h*.76,w,h*.24);
    g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,h*.72,w,3);
  });
}
// Shorti: yon tomonda chiziq (side -1 chap oyoq, +1 o'ng oyoq)
function shortsMat(base,accent,side){
  return canvasMat('sh_'+base+'_'+accent+'_'+side,128,128,(g,w,h)=>{
    g.fillStyle=hx(base);g.fillRect(0,0,w,h);
    const cx=(side<0?.75:.25)*w;
    g.fillStyle=hx(accent);g.fillRect(cx-12,0,24,h);
    g.fillStyle='rgba(0,0,0,.45)';g.fillRect(cx-14,0,3,h);g.fillRect(cx+11,0,3,h);
    g.fillStyle=hx(accent);g.fillRect(0,h-6,w,6);
  });
}
// Paypoq: yuqorida ikkita chiziq
function sockMat(base,accent){
  return canvasMat('sk_'+base+'_'+accent,64,128,(g,w,h)=>{
    g.fillStyle=hx(base);g.fillRect(0,0,w,h);
    g.fillStyle=hx(accent);g.fillRect(0,12,w,10);g.fillRect(0,30,w,10);
    g.fillStyle='rgba(255,255,255,.06)';
    for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);
  });
}

// ---------- FUTBOLCHI MODELI ----------
function createPlayer(x,z,o){
  const group=new THREE.Group();
  group.position.set(x,0,z);
  scene.add(group);

  const acc=mat(o.accent,.6), skin=mat(o.skin,.62), hair=mat(o.hair,.9);
  const boot=mat(o.boot,.35), sole=mat(0x161616,.6), dark=mat(0x111111,.5);
  function add(par,g,m,px,py,pz){
    const me=new THREE.Mesh(g,m);
    me.position.set(px,py,pz);
    par.add(me);
    return me;
  }
  const gk=!!o.glove;

  // ----- Yuqori tana (belda egiladi) -----
  const upper=new THREE.Group();
  upper.position.set(0,1.4,0);
  group.add(upper);

  const torso=add(upper,
    latheGeo('torso2',[[0,.43],[.2,.43],[.45,.52],[.7,.63],[.86,.68],[.95,.58],[1,.25]],-.67,.7,15,24,true),
    jerseyMat(o.kit,o.accent,o.stripe||0,o.skin,gk),0,.82,0);
  torso.scale.set(1,1,.58);
  add(upper,geo('neck2',()=>new THREE.CylinderGeometry(.15,.19,.34,12)),skin,0,1.6,-.01);

  // ----- Bosh -----
  const head=add(upper,geo('head2',()=>new THREE.SphereGeometry(.37,24,18)),skin,0,2.06,0);
  head.scale.set(.96,1.12,.98);
  const jaw=add(upper,geo('jaw',()=>new THREE.SphereGeometry(.27,16,12)),skin,0,1.9,-.05);
  jaw.scale.set(1,.82,.92);
  const hs=o.hairStyle||0;
  if(hs===1){
    add(upper,geo('hair1',()=>new THREE.SphereGeometry(.395,18,10,0,Math.PI*2,0,Math.PI/2.7)),hair,0,2.13,.02);
  }else if(hs===2){
    const af=add(upper,geo('hair2',()=>new THREE.SphereGeometry(.47,16,10,0,Math.PI*2,0,Math.PI/2)),hair,0,2.12,.1);
    af.scale.set(1,.9,1);
  }else{
    // qisqa, ustki qismi to'qimali soch (fade)
    const h0=add(upper,geo('hair',()=>new THREE.SphereGeometry(.4,18,10,0,Math.PI*2,0,Math.PI/2.1)),hair,0,2.1,.02);
    h0.scale.set(.99,.93,1.02);
    if(hs===3)add(upper,geo('mohawk',()=>new THREE.BoxGeometry(.12,.22,.55)),hair,0,2.57,.02);
    if(hs===4){
      add(upper,geo('bun',()=>new THREE.SphereGeometry(.13,10,8)),hair,0,2.6,.14);
      const hb=add(upper,geo('band',()=>new THREE.TorusGeometry(.39,.035,6,18)),acc,0,2.22,0);
      hb.rotation.x=Math.PI/2;
    }
  }
  [-1,1].forEach(sd=>{
    add(upper,geo('eye',()=>new THREE.SphereGeometry(.045,8,8)),dark,.13*sd,2.05,-.35);
    const br=add(upper,geo('brow',()=>new THREE.BoxGeometry(.14,.032,.03)),hair,.13*sd,2.14,-.345);
    br.rotation.z=-.12*sd;
    add(upper,geo('ear',()=>new THREE.SphereGeometry(.07,8,8)),skin,.37*sd,2.02,0);
  });
  add(upper,geo('nose',()=>new THREE.SphereGeometry(.05,8,8)),skin,0,1.98,-.375);

  // Orqadagi raqam va ism
  const nm=numMat(o.num,o.numColor);
  if(nm)add(upper,geo('numPlane',()=>new THREE.PlaneGeometry(.62,.62)),nm,0,.85,.385);

  // ----- Qo'llar (yelkadan aylanadi) -----
  const slvBase=o.sleeve||o.kit;
  function mkArm(side){
    const g=new THREE.Group();
    g.position.set(.78*side,1.32,0);
    upper.add(g);
    const dl=add(g,geo('delt',()=>new THREE.SphereGeometry(.17,14,10)),sleeveMat(slvBase,o.accent),0,-.02,0);
    dl.scale.set(1,1.05,1);
    add(g,latheGeo('sleeve2',[[0,.15],[.6,.17],[1,.19]],-.44,0,6,14),sleeveMat(slvBase,o.accent),0,0,0);
    add(g,latheGeo('fore2',[[0,.075],[.3,.105],[.6,.115],[1,.11]],-.92,-.44,6,12),skin,0,0,0);
    add(g,geo('hand2',()=>new THREE.SphereGeometry(.1,10,8)),skin,0,-.98,0).scale.set(.9,1.15,.6);
    if(gk)add(g,geo('glove',()=>new THREE.SphereGeometry(.16,10,8)),mat(o.glove,.5),0,-1.0,0);
    g.rotation.z=.1*side;
    return g;
  }
  const armL=mkArm(-1), armR=mkArm(1);

  // ----- Belbog' va shorti -----
  const pelvis=add(group,geo('pelvis2',()=>new THREE.CylinderGeometry(.5,.54,.5,20)),mat(o.shorts),0,1.38,0);
  pelvis.scale.z=.72;
  const belt=add(group,geo('belt2',()=>new THREE.CylinderGeometry(.56,.56,.07,20)),acc,0,1.6,0);
  belt.scale.z=.72;

  // ----- Oyoqlar (sondan aylanadi) -----
  function mkLeg(side){
    const g=new THREE.Group();
    g.position.set(.27*side,1.2,0);
    group.add(g);
    // shorti oyog'i (yon chiziq bilan)
    add(g,latheGeo('shortLeg2',[[0,.245],[1,.3]],-.46,0,4,16),shortsMat(o.shorts,o.accent,side),0,0,0);
    // son va tizza (teri)
    add(g,geo('knee2',()=>new THREE.CylinderGeometry(.16,.175,.2,12)),skin,0,-.56,0);
    // paypoq (boldir bilan, ikkita chiziq)
    add(g,latheGeo('sock2',[[0,.115],[.25,.13],[.55,.19],[.8,.18],[1,.155]],-1.18,-.64,9,16),sockMat(o.socks,o.accent),0,0,0);
    // butsa
    const bt=add(g,geo('boot2',()=>new THREE.SphereGeometry(.16,14,10)),boot,0,-1.1,-.12);
    bt.scale.set(1,.72,1.95);
    add(g,geo('sole2',()=>new THREE.BoxGeometry(.28,.05,.62)),sole,0,-1.19,-.12);
    return g;
  }
  const legL=mkLeg(-1), legR=mkLeg(1);

  // Yerdagi soya
  const blob=add(group,geo('blob',()=>new THREE.CircleGeometry(.85,16)),getBlobMat(),0,.04,0);
  blob.rotation.x=-Math.PI/2;

  group.userData={legL:legL,legR:legR,armL:armL,armR:armR,upper:upper,kickT:0,ph:0,sw:0,numColor:o.numColor};
  return group;
}

// ---------- KIYIM USLUBI ----------
const NUMS=[1,2,4,5,3,7,8,10,6,9,11];

function styleFor(i,team){
  const gk=i===0, isHome=team==='home';
  const kit=gk?(isHome?0x2fb34a:0xf5a623):(isHome?homeColor:awayColor);
  let accent,shorts,socks,boot;
  if(gk){accent=0x111111;shorts=0x1a1a1a;socks=0x1a1a1a;boot=0xd4ff00;}
  else{
    accent=isHome?0xc9a13a:(lum(kit)>.6?0x1f1f1f:0xffffff);
    shorts=lum(kit)>.7?0xf0f0f0:darken(kit,.7);
    socks=kit;
    boot=[0x111111,0x111111,0xffffff,0xd4ff00,0xff7a00][(i*2+(isHome?0:1))%5];
  }
  return {
    kit:kit,accent:accent,shorts:shorts,socks:socks,boot:boot,
    skin:[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0x6b4423][(i*3+(isHome?0:2))%5],
    hair:[0x111111,0x2b1b10,0x4a2f1b,0x9c7a3c,0x1a1a1a][(i*2+(isHome?1:3))%5],
    num:NUMS[i],
    numColor:lum(kit)>.55?0x14161c:0xffffff,
    stripe:(isHome&&!gk&&selectedTeam==='BARCELONA')?0x004d98:0,
    pattern:'v',
    sleeve:(isHome&&!gk&&selectedTeam==='ARSENAL')?0xf4f4f4:0,
    glove:gk?0xd4ff00:0,
    hairStyle:(i*3+(isHome?1:2))%5
  };
}

function roleOf(i,f){return ROLES[f][i];}

// ---------- JAMOALARNI VA HAKAMNI YARATISH ----------
// createStadium() ichidan chaqiriladi (scene tayyor bo'lgandan keyin)
function buildTeams(){
  _matCache={};_geoCache={};_texCache={};_blobMat=null;

  homePlayers=[];
  awayPlayers=[];
  FORMS[formation].forEach((p,i)=>{
    const g=createPlayer(p[0],p[1],styleFor(i,'home'));
    g.rotation.y=Math.PI;
    Object.assign(g.userData,{team:'home',idx:i,role:roleOf(i,formation),bx:p[0],bz:p[1],lock:0});
    homePlayers.push(g);
  });
  FORMS['4-4-2'].forEach((p,i)=>{
    const g=createPlayer(p[0],-p[1],styleFor(i,'away'));
    Object.assign(g.userData,{team:'away',idx:i,role:roleOf(i,'4-4-2'),bx:p[0],bz:-p[1],lock:0});
    awayPlayers.push(g);
  });

  const lu=buildLineup(formation);
  homePlayers.forEach((g,i)=>{
    g.userData.card=lu[i];
    g.userData.st=statsOf(lu[i]);
    try{addName(g,lu[i][0]);}catch(e){}
  });
  homeAll=homePlayers.slice();
  awayAll=awayPlayers.slice();

  controlled=homePlayers[9];
  mark=new THREE.Mesh(
    new THREE.RingGeometry(1.1,1.4,32),
    new THREE.MeshBasicMaterial({color:0xedc45c,side:THREE.DoubleSide})
  );
  mark.rotation.x=-Math.PI/2;
  mark.position.y=.12;
  controlled.add(mark);

  // Hakam
  referee=createPlayer(0,6,{kit:0xf2e600,accent:0x111111,skin:0xe0ac69,hair:0x2b1b10,shorts:0x111111,socks:0x111111,boot:0x111111,num:'',numColor:0x000000});
  referee.userData.idx=20;
   loadFootballerModel();
applyFootballerModels();
}

// ---------- FUTBOLCHI ANIMATSIYASI ----------
function animatePlayers(dt){
  if(dt<=0)return;
  homePlayers.concat(awayPlayers).concat(referee?[referee]:[]).forEach(p=>{
    const u=p.userData;
     
     }
    if(!u.legL)return;
    if(u.lx===undefined){u.lx=p.position.x;u.lz=p.position.z;}
    const dx=p.position.x-u.lx, dz=p.position.z-u.lz;
    u.lx=p.position.x;u.lz=p.position.z;
    const sp=Math.min(22,Math.hypot(dx,dz)/dt);
   // HAQIQIY FUTBOLCHI: YURISH VA YUGURISH
if(u.modelMixer){
  const actions=u.modelActions;
  let next = sp < 0.35 ? 'idle' : sp < 4.5 ? 'walk' : 'run';

  if(!actions[next]) next='idle';

  if(actions[next] && u.currentAction !== next){
    if(u.currentAction && actions[u.currentAction]){
      actions[u.currentAction].fadeOut(0.2);
    }
    actions[next].reset().fadeIn(0.2).play();
    u.currentAction=next;
  }

  u.modelMixer.update(dt);
  return;
}
    u.sw+=(Math.min(1,sp/9)-u.sw)*Math.min(1,dt*10);
    u.ph+=sp*dt*1.15;
    const s=Math.sin(u.ph)*u.sw*.95;
    u.legL.rotation.x=s;
    u.legR.rotation.x=-s;
    u.armL.rotation.x=-s*.9;
    u.armR.rotation.x=s*.9;
    u.upper.rotation.x=-u.sw*.12;
    if(u.throwing){u.armL.rotation.x=u.armR.rotation.x=2.9;u.upper.rotation.x=-.25;}
    else if(u.throwT>0){u.throwT=Math.max(0,u.throwT-dt);const k=1-u.throwT/.3;u.armL.rotation.x=u.armR.rotation.x=2.9-k*2.4;u.upper.rotation.x=.2*k;}
    if(u.kickT>0){
      u.kickT=Math.max(0,u.kickT-dt);
      const t=1-u.kickT/.28;
      u.legR.rotation.x=Math.sin(t*Math.PI)*1.3;
      u.upper.rotation.x=.1;
    }
    if(celeb&&state==='goal'){try{emotePose(p,u,celeb);}catch(e){}}
  });
}

// ---------- GOL SEVINCHI (poza va harakatlar) ----------
const SIG_EMO={'Mbappe':'cross','Haaland':'meditate','Vinicius Jr':'samba','Bellingham':'wide','Salah':'wide','Kane':'knee','Yamal':'flip','Rodrygo':'samba','Lautaro':'knee','Gakpo':'siu','Nico Williams':'flip','Musiala':'flip','Saka':'shush','Foden':'cross','Raphinha':'samba','Lewandowski':'shush','Havertz':'run','Modric':'wide','Shomurodov':'siu','Masharipov':'knee','Fayzullaev':'flip'};
const EMO_LIST=['siu','cross','knee','meditate','flip','samba','wide','run','shush'];

function plain(s){return s.normalize?s.normalize('NFD').replace(/[\u0300-\u036f]/g,''):s;}

function turnTo(p,tg,dt,r){
  let d=tg-p.rotation.y;
  d=Math.atan2(Math.sin(d),Math.cos(d));
  p.rotation.y+=d*Math.min(1,dt*r);
}

function emoteFor(p){
  const u=p.userData, c=u.card;
  const k=plain(c?c[0]:(u.team+'#'+u.idx));
  if(SIG_EMO[k])return SIG_EMO[k];
  let h=0;
  for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%997;
  return EMO_LIST[h%EMO_LIST.length];
}

function resetPose(p){
  const u=p.userData;
  if(!u||!u.legL)return;
  p.rotation.order='XYZ';
  p.position.y=0;p.rotation.x=0;p.rotation.z=0;
  u.upper.rotation.set(0,0,0);
  u.legL.rotation.set(0,0,0);u.legR.rotation.set(0,0,0);
  u.armL.rotation.set(0,0,-.1);u.armR.rotation.set(0,0,.1);
  u.cheer=false;
}

function emotePose(p,u,C){
  const t=C.t;
  if(p!==C.p){
    if(u.cheer){
      u.armL.rotation.z=-2.5;u.armR.rotation.z=2.5;
      u.upper.rotation.x=-.12;
      const d=Math.hypot(p.position.x-C.p.position.x,p.position.z-C.p.position.z);
      p.position.y=d<4?Math.abs(Math.sin(t*10+u.idx*1.7))*.35:0;
    }
    return;
  }
  const RUN=1.3, s=t-RUN, k=C.kind;
  u.armL.rotation.z=-.1;u.armR.rotation.z=.1;
  u.legL.rotation.z=0;u.legR.rotation.z=0;u.upper.rotation.z=0;
  if(s<0){
    u.armL.rotation.z=-2.6;u.armR.rotation.z=2.6;
    u.upper.rotation.x=-.18;
    return;
  }
  const ps=Math.max(0,s-.4);
  p.position.y=0;p.rotation.x=0;
  if(k==='siu'){
    const j=Math.min(1,ps/.8);
    if(j<1){
      p.position.y=Math.sin(Math.PI*j)*1.7;
      p.rotation.y=Math.PI/2+j*Math.PI*2;
      u.legL.rotation.x=.5;u.legR.rotation.x=.5;
      u.armL.rotation.z=-2.7;u.armR.rotation.z=2.7;
    }else{
      p.rotation.y=Math.PI/2;
      u.armL.rotation.z=-1.35;u.armR.rotation.z=1.35;
      u.upper.rotation.x=-.22;
      u.legL.rotation.z=-.25;u.legR.rotation.z=.25;
    }
  }else if(k==='cross'){
    u.armL.rotation.x=1.25;u.armL.rotation.z=.85;
    u.armR.rotation.x=1.25;u.armR.rotation.z=-.85;
    u.upper.rotation.x=-.14;
    u.legL.rotation.z=-.12;u.legR.rotation.z=.12;
  }else if(k==='meditate'){
    const d=Math.min(1,ps/.5);
    p.position.y=-.95*d;
    u.legL.rotation.x=1.45*d;u.legR.rotation.x=1.45*d;
    u.legL.rotation.z=-.5*d;u.legR.rotation.z=.5*d;
    u.armL.rotation.x=.9*d;u.armR.rotation.x=.9*d;
    u.armL.rotation.z=-.3;u.armR.rotation.z=.3;
    u.upper.rotation.x=0;
  }else if(k==='knee'){
    p.position.y=-.6*Math.min(1,s/.2);
    u.legL.rotation.x=1.1;u.legR.rotation.x=1.1;
    u.upper.rotation.x=-.35;
    u.armL.rotation.z=-2.6+Math.sin(ps*8)*.2;
    u.armR.rotation.z=2.6-Math.sin(ps*8)*.2;
  }else if(k==='flip'){
    p.rotation.order='YXZ';
    const j=Math.min(1,ps/1.1);
    if(j<1){
      p.position.y=Math.sin(Math.PI*j)*4.2;
      p.rotation.x=j*Math.PI*2;
      u.legL.rotation.x=1.3;u.legR.rotation.x=1.3;
      u.armL.rotation.z=-1.2;u.armR.rotation.z=1.2;
    }else{
      p.rotation.x=0;
      u.armL.rotation.z=-2.6;u.armR.rotation.z=2.6;
      u.upper.rotation.x=-.2;
    }
  }else if(k==='samba'){
    const w=Math.sin(ps*11);
    p.rotation.y=Math.PI/2+Math.sin(ps*2)*.8;
    p.position.y=Math.abs(w)*.18;
    u.upper.rotation.z=w*.2;
    u.legL.rotation.x=w*.7;u.legR.rotation.x=-w*.7;
    u.armL.rotation.x=1.3+w*.5;u.armR.rotation.x=1.3-w*.5;
    u.armL.rotation.z=-.5;u.armR.rotation.z=.5;
  }else if(k==='wide'){
    p.rotation.y=Math.PI/2+Math.sin(ps*1.6)*.6;
    u.armL.rotation.z=-1.55;u.armR.rotation.z=1.55;
    u.upper.rotation.x=-.2;
    p.position.y=Math.abs(Math.sin(ps*5))*.12;
  }else if(k==='run'){
    u.armL.rotation.z=-2.6+Math.sin(t*9)*.25;
    u.armR.rotation.z=2.6-Math.sin(t*9)*.25;
    p.position.y=Math.abs(Math.sin(t*9))*.2;
  }else if(k==='shush'){
    u.armR.rotation.x=2.55;u.armR.rotation.z=.15;
    u.armL.rotation.x=.2;u.armL.rotation.z=-.6;
    u.upper.rotation.x=-.05;
  }
}
