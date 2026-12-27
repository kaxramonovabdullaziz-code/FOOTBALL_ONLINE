// solo.js — YAKKA FUTBOLCHI rejimlari: 1v1 … 5v5 (faqat o'zim yaratgan futbolchini boshqaraman)
(function(){
  var SOLO={on:false,n:0,me:null,back:0};
  window.FOSolo=SOLO;
  var SKINS=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0x6b4423],HAIRS=[0x111111,0x2b1b10,0x4a2f1b,0x9c7a3c,0xd9b45a,0xb5391c];
  var SLOTS={1:['fwd'],2:['def','fwd'],3:['def','mid','fwd'],4:['def','def','mid','fwd'],5:['def','def','mid','mid','fwd']};
  var ZROW={gk:-48,def:-34,mid:-20,fwd:-6};

  function lum(c){return (c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11;}
  function dark(c,k){return (((c>>16&255)*k)<<16)|(((c>>8&255)*k)<<8)|((c&255)*k);}
  function created(){try{return window.getCreatedPlayer&&window.getCreatedPlayer();}catch(e){return null;}}
  function roleOfPos(pos){
    if(pos==='ST'||pos==='LW'||pos==='RW')return 'fwd';
    if(pos==='CAM'||pos==='CM'||pos==='CDM')return 'mid';
    return 'def';
  }
  function kitStyle(p,extra){
    var k=p.kit!=null?p.kit:0x171717;
    var st={kit:k,accent:lum(k)<60?0xe3bd55:0xffffff,shorts:lum(k)<60?0x111111:dark(k,.55),socks:k,boot:p.boot!=null?p.boot:0xe3bd55,
      skin:p.skin!=null?p.skin:SKINS[1],hair:p.hair!=null?p.hair:HAIRS[1],hairStyle:p.hairStyle||0,num:p.num||10,
      numColor:lum(k)>140?0x111111:0xffffff,glove:0,pat:0};
    if(extra)for(var q in extra)st[q]=extra[q];
    return st;
  }
  function reskin(g,style){
    var keep=(typeof mark!=='undefined'&&mark&&mark.parent===g)?mark:null;
    var n=createPlayer(0,0,style);scene.remove(n);
    while(g.children.length)g.remove(g.children[0]);
    while(n.children.length)g.add(n.children[0]);
    var u=g.userData,nu=n.userData;
    ['legL','legR','armL','armR','upper','headG','numColor','style','blocky'].forEach(function(k){u[k]=nu[k];});
    g.scale.copy(n.scale);
    if(keep)g.add(keep);
  }
  function rowX(i,m){return m===1?0:(i-(m-1)/2)*Math.min(18,44/m);}

  function reshape(n){
    var P=created()||{name:'FUTBOLCHI',position:'ST',kit:0x171717,num:10};
    var role=roleOfPos(P.position);
    var gkH=homePlayers.filter(function(g){return g.userData.role==='gk';})[0];
    var gkA=awayPlayers.filter(function(g){return g.userData.role==='gk';})[0];
    var fH=homePlayers.filter(function(g){return g.userData.role!=='gk';});
    var fA=awayPlayers.filter(function(g){return g.userData.role!=='gk';});
    var roles=SLOTS[n].slice();
    // o'yinchining o'rni
    var ui=roles.lastIndexOf(role);if(ui<0)ui=roles.length-1;
    var cnt={},idxIn={};
    roles.forEach(function(r){cnt[r]=(cnt[r]||0)+1;});
    var seen={},slots=roles.map(function(r,i){seen[r]=(seen[r]||0);var s={role:r,x:rowX(seen[r],cnt[r]),z:ZROW[r],me:i===ui};seen[r]++;return s;});
    var mine=slots.splice(ui,1)[0];slots.push(mine);
    var keepH=[gkH],keepA=[gkA];
    var i;
    // uy
    var meG=null;
    for(i=0;i<n;i++){
      var g=fH[i];if(!g)continue;
      var s=slots[i];
      Object.assign(g.userData,{role:s.role,bx:s.x,bz:s.z,idx:i+1,lock:0});
      g.position.set(s.x,0,s.z);
      keepH.push(g);if(s.me)meG=g;
      var a=fA[i];
      Object.assign(a.userData,{role:s.role,bx:s.x,bz:-s.z,idx:i+1,lock:0});
      a.position.set(s.x,0,-s.z);
      keepA.push(a);
    }
    gkH.userData.bx=0;gkH.userData.bz=-48;gkA.userData.bx=0;gkA.userData.bz=48;
    fH.slice(n).concat(fA.slice(n)).forEach(function(g){try{scene.remove(g);}catch(e){}g.visible=false;g.position.set(0,0,200);});
    homePlayers=keepH;awayPlayers=keepA;homeAll=keepH.slice();awayAll=keepA.slice();
    // ko'rinishlar
    homeAll.forEach(function(g,k){
      var me=(g===meG);
      var st=me?kitStyle(P):kitStyle(P,{skin:SKINS[(k*2+1)%5],hair:HAIRS[(k*3)%6],hairStyle:(k*5+2)%12,num:[1,4,6,8,7,9][k%6]});
      if(g.userData.role==='gk'){st=kitStyle(P,{kit:0x2bb673,accent:0xffffff,shorts:0x1a7a4f,socks:0x1a7a4f,numColor:0xffffff,num:1,glove:1,skin:SKINS[1]});}
      reskin(g,st);
      g.userData.card=me?[P.name,P.position,P.ovr||70,P.num||10]:null;
      try{g.userData.st=statsOf(g.userData.card||[ 'X',(g.userData.role==='gk'?'GK':'CM'),68,k+1 ]);}catch(e){}
      g.userData.pname=me?P.name:'';
      if(me){try{addName(g,P.name);}catch(e){}}
    });
    SOLO.me=meG;
    controlled=meG;
    try{meG.add(mark);}catch(e){}
    try{updatePlName();}catch(e){}
    try{if(window.FOBench)FOBench.clear();}catch(e){}
  }

  var _bt=buildTeams;
  buildTeams=function(){
    if(!SOLO.on)return _bt.apply(this,arguments);
    var keep=selectedTeam;
    selectedTeam='REAL MADRID';
    try{_bt.apply(this,arguments);}finally{selectedTeam=keep;}
    try{reshape(SOLO.n);}catch(e){console.error('solo reshape',e);SOLO.err=e;}
  };

  // boshqaruv faqat o'zimda
  var _st=switchTo;
  switchTo=function(g){
    if(SOLO.on&&SOLO.me&&g!==SOLO.me&&state!=='setp')return;
    return _st.apply(this,arguments);
  };
  var _as=autoSwitch;
  autoSwitch=function(){if(SOLO.on)return;return _as.apply(this,arguments);};
  var _ms=manualSwitch;
  manualSwitch=function(){if(SOLO.on)return;return _ms.apply(this,arguments);};
  var _ap=animatePlayers;
  animatePlayers=function(dt){
    _ap.apply(this,arguments);
    try{
      if(SOLO.on&&SOLO.me&&state==='play'&&controlled!==SOLO.me){
        SOLO.back+=dt;if(SOLO.back>1.0){SOLO.back=0;_st(SOLO.me);}
      }else SOLO.back=0;
    }catch(e){}
  };
  var _lm=leaveMatch;
  leaveMatch=function(){SOLO.on=false;setUi(false);return _lm.apply(this,arguments);};
  var _pt=pickTeam;
  pickTeam=function(){SOLO.on=false;return _pt.apply(this,arguments);};

  // ---- kamera: mening futbolchimni kuzatadi (boshqaruv ekran bo'yicha qoladi) ----
  var _fc=followCamera, cpos=null, clook=null, baseFov=0;
  followCamera=function(dt){
    if(!(SOLO.on&&SOLO.me&&(state==='play'||state==='start'))){cpos=null;clook=null;
      if(baseFov&&Math.abs(camera.fov-baseFov)>.05&&state!=='goal'){camera.fov=baseFov;camera.updateProjectionMatrix();}
      return _fc.apply(this,arguments);}
    try{
      if(document.body.classList.contains('cine')&&!(window.FOReplay&&FOReplay.active()))document.body.classList.remove('cine');
      if(!baseFov)baseFov=camera.fov;
      var m=SOLO.me.position,n=SOLO.n;
      var h=12+n*1.2,back=20+n*2.4;
      var bx=ball.position.x,bz=ball.position.z;
      var tx=m.x-back,tz=m.z;
      var lx=m.x+5+(bx-m.x)*.25,lz=m.z+(bz-m.z)*.3;
      var P=new THREE.Vector3(tx,h,tz),L=new THREE.Vector3(lx,.5,lz);
      if(!cpos){cpos=P.clone();clook=L.clone();}
      var k=1-Math.exp(-dt*4);
      cpos.lerp(P,k);clook.lerp(L,1-Math.exp(-dt*6));
      camera.position.copy(cpos);camera.lookAt(clook);
      if(Math.abs(camera.fov-46)>.05){camera.fov+=(46-camera.fov)*Math.min(1,dt*5);camera.updateProjectionMatrix();}
    }catch(e){return _fc.apply(this,arguments);}
  };

  // tanishtiruv (TV tarkib): men + BOT lar
  var _si=startIntro;
  startIntro=function(){
    if(!(SOLO.on&&SOLO.me&&typeof FORMS!=='undefined'))return _si.apply(this,arguments);
    var ord={gk:0,def:1,mid:2,fwd:3},lab={gk:'GK',def:'DEF',mid:'MID',fwd:'FWD'};
    var arr=homeAll.slice().sort(function(a,b){return ord[a.userData.role]-ord[b.userData.role]||a.userData.bx-b.userData.bx;});
    var P=arr.map(function(g){return [g.userData.bx,g.userData.bz];});
    var c=[0,0,0];arr.forEach(function(g){var r=g.userData.role;if(r==='def')c[0]++;else if(r==='mid')c[1]++;else if(r==='fwd')c[2]++;});
    var me=created()||{name:'FUTBOLCHI',position:'ST',num:10};
    var home=arr.map(function(g,i){
      return g===SOLO.me?[String(me.name).toUpperCase(),lab[g.userData.role],me.ovr||70,me.num||10]:['BOT',lab[g.userData.role],60,i===0?1:i+1];
    });
    var away=arr.map(function(g,i){return ['BOT',lab[g.userData.role],60,i===0?1:i+1];});
    FORMS.solo=P;ROLE_CNT.solo=c;window.__soloXI={form:'solo',home:home,away:away};
    try{return _si.apply(this,arguments);}
    finally{delete FORMS.solo;delete ROLE_CNT.solo;window.__soloXI=null;}
  };

  function setUi(on){
    ['subBtnH','subBtnP'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display=on?'none':'';});
    document.querySelectorAll('.hud-btn').forEach(function(b){
      var o=b.getAttribute('onclick')||'';
      if(o.indexOf('manualSwitch')>=0)b.style.display=on?'none':'';
    });
    var f=document.getElementById('hudForm');if(f&&on)f.textContent=SOLO.n+'v'+SOLO.n;
  }

  function overlay(on){
    var o=document.getElementById('soloLoad');
    if(!o){o=document.createElement('div');o.id='soloLoad';
      o.style.cssText='position:fixed;inset:0;z-index:99998;background:#04070f;color:#edc45c;display:none;align-items:center;justify-content:center;font:bold 20px Arial;letter-spacing:2px';
      o.textContent='STADION YUKLANMOQDA…';document.body.appendChild(o);}
    o.style.display=on?'flex':'none';
  }

  window.startSolo=function(n){
    var P=created();
    if(!P){if(window.FOMenu)FOMenu.openCreate(false);return;}
    n=Math.max(1,Math.min(5,n|0));
    SOLO.on=true;SOLO.n=n;SOLO.me=null;SOLO.back=0;SOLO.err=null;
    selectedTeam=String(P.name).toUpperCase();
    oppName='BOT JAMOA';mode='friendly';
    homeColor=P.kit!=null?P.kit:0x171717;
    awayColor=(lum(homeColor)>150)?0x1f2f55:0xf1f1f1;
    overlay(true);
    try{start3D();}catch(e){overlay(false);SOLO.on=false;alert('Xato: '+e.message);return;}
    var tries=0;
    (function wait(){
      tries++;
      if(SOLO.me&&homeAll.length&&ball){
        try{
          beginMatch();
          HALF_REAL=120;
          setUi(true);
        }catch(e){console.error('solo begin',e);}
        setTimeout(function(){overlay(false);},400);
        return;
      }
      if(tries>80){overlay(false);SOLO.on=false;alert('Stadion yuklanmadi. Qayta urinib ko‘ring.');return;}
      setTimeout(wait,150);
    })();
  };
})();
