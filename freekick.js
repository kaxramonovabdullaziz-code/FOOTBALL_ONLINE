/* ============================================================
   freekick.js — SHTRAF VA PENALTI QO'LDA URILADI
   - Shtraf yoki penalti berilganda hech kim yaqinlashmaydi: hamma o'z joyida
     turadi, jonli devor (setpieces.js yasaydi) to'pdan 9 metrda.
   - Sizga yuqoridan kamera: to'p ortidan darvozaga qarab.
     Barmog'ingiz bilan TO'PDAN DARVOZAGACHA CHIZING:
        * chiziq tugagan joy = zarba nishoni (darvoza ichida yoki tashqarisida!)
        * chiziq egri bo'lsa (devor atrofidan aylantirib) to'p ham egri uchadi
        * to'g'ri chizsangiz, to'p devor ustidan oshib tushadi
     Barmoqni qo'yib yuborganingizda futbolchi yugurib kelib uradi.
   - Darvozabon sakrab ushlashga urinadi. Burchakka aniq urilgan to'pni ushlay olmaydi.
     Devor, ustun va ko'ndalang to'singa tegish ham bor.
   - Raqib shtraf/penalti tepsa: bu yerda ham devor, yugurib kelish, darvozabon sakrashi
     va to'p parvozi aynan shunday.
   Eng oxirgi skript sifatida ulanadi. Xato bo'lsa, eski usul ishlayveradi.
   ============================================================ */
(function(){
  if(typeof setPiece!=='function'||typeof updateBall!=='function'||typeof updateGame!=='function'||
     typeof updateTeams!=='function'||typeof THREE==='undefined'){
    console.warn('freekick.js: game.js topilmadi');
    return;
  }
  var GLINE=52.05, GOALX=4.7, GOALH=3.1, WALLR=9.4;
  var SP=window.SP={};
  var S=null;          // joriy shtraf/penalti
  var FL=null;         // to'p parvozi
  var GA=null;         // darvozabon harakati
  var UI={cv:null,pts:[],down:false,on:false,need:false};

  function hyp(a,b){return Math.sqrt(a*a+b*b);}
  function clamp(v,a,b){return v<a?a:(v>b?b:v);}
  function lerp(a,b,t){return a+(b-a)*t;}
  function rnd(){return Math.random();}
  function gauss(){return (rnd()+rnd()+rnd()-1.5)/.5;}
  function sm(x){x=clamp(x,0,1);return x*x*(3-2*x);}
  function isGK(p){return p&&p.userData&&p.userData.role==='gk';}

  // ---------- 1) QOIDA BUZILGANDA: tayyorgarlik ----------
  var _sp=setPiece;
  setPiece=function(kind,team,x,z,txt,sub,vic){
    _sp.apply(this,arguments);
    try{prepare(kind,team,txt);}catch(e){console.error('freekick prepare',e);S=null;}
  };

  function prepare(kind,team,txt){
    clearAll();
    if(typeof ball==='undefined'||!ball)return;
    var bx=ball.position.x,bz=ball.position.z,gs=team==='home'?1:-1;
    var pen=(kind==='pen');
    var dg=hyp(bx,52.5*gs-bz);
    var fk=(kind==='free'&&txt!=='OFSAYD'&&dg<34&&bz*gs>10);
    if(!pen&&!fk)return;
    var taker=team==='home'?controlled:spTaker;
    if(!taker)return;
    var defs=team==='home'?awayPlayers:homePlayers;
    var gk=null;defs.forEach(function(p){if(isGK(p))gk=p;});
    var dx=-bx,dz=52.5*gs-bz,dl=hyp(dx,dz)||1,d={x:dx/dl,z:dz/dl};
    var perp={x:-d.z,z:d.x};
    S={kind:pen?'pen':'free',team:team,gs:gs,taker:taker,gk:gk,phase:'wait',t:0,aim:(team==='home'),
       bx:bx,bz:bz,dg:dg,d:d,perp:perp,wall:[],camInit:false};
    // kutuvchi to'pdan biroz orqada turadi
    var back=pen?3.6:3.4;
    taker.position.set(clamp(bx-d.x*back+perp.x*1.3,-32,32),0,clamp(bz-d.z*back+perp.z*1.3,-50,50));
    taker.rotation.y=Math.atan2(-(bx-taker.position.x),-(bz-taker.position.z));
    taker.userData.lx=undefined;
    // hech kim yaqinlashmasin
    var others=homePlayers.concat(awayPlayers).filter(function(p){return p!==taker&&!isGK(p);});
    if(pen){
      var k=0;
      others.forEach(function(p){
        var inBox=Math.abs(p.position.x)<21&&p.position.z*gs>34;
        var dd=hyp(p.position.x-bx,p.position.z-bz);
        if(inBox||dd<12){
          p.position.x=clamp(-19+(k++%8)*5.4,-30,30);
          p.position.z=gs*28.5;
          p.userData.lx=undefined;
          p.rotation.y=Math.atan2(-(bx-p.position.x),-(bz-p.position.z));
        }
      });
    }else{
      others.forEach(function(p){
        var ddx=p.position.x-bx,ddz=p.position.z-bz,dd=hyp(ddx,ddz);
        var isWall=Math.abs(dd-WALLR)<1.0;      // setpieces.js yasagan devor
        if(!isWall&&dd<10.6){
          var m=dd||1;
          p.position.x=clamp(bx+ddx/m*10.8,-32,32);
          p.position.z=clamp(bz+ddz/m*10.8,-50.5,50.5);
          p.userData.lx=undefined;
        }
      });
    }
    // darvozabon chiziqda, to'pga qaraydi
    if(gk){
      gk.position.set(pen?0:clamp(bx*.35,-2.2,2.2),0,gs*(pen?51.2:50.2));
      gk.rotation.y=Math.atan2(-(bx-gk.position.x),-(bz-gk.position.z));
      gk.userData.lx=undefined;
    }
    ensureUI();
  }

  // devor a'zolari: to'pdan ~9.4 m masofadagi, darvozaga qaragan chiziqdagi himoyachilar
  function findWall(){
    var res=[];
    if(!S||S.kind!=='free')return res;
    var defs=S.team==='home'?awayPlayers:homePlayers;
    defs.forEach(function(p){
      if(isGK(p))return;
      var rx=p.position.x-S.bx,rz=p.position.z-S.bz,dd=hyp(rx,rz);
      if(Math.abs(dd-WALLR)>1.1)return;
      var along=rx*S.d.x+rz*S.d.z,lat=rx*S.perp.x+rz*S.perp.z;
      if(along>0&&Math.abs(lat)<5)res.push({p:p,lat:lat});
    });
    return res;
  }

  // ---------- 2) CHIZISH OYNASI ----------
  var cssDone=false;
  function ensureUI(){
    if(!cssDone){
      cssDone=true;
      try{
        var st=document.createElement('style');
        st.textContent='body.aiming #controls{visibility:hidden !important}'+
          '#aimLayer{position:fixed;left:0;top:0;width:100%;height:100%;z-index:14;touch-action:none;display:none}';
        document.head.appendChild(st);
      }catch(e){}
    }
    if(UI.cv)return;
    try{
      var cv=document.createElement('canvas');
      cv.id='aimLayer';
      document.body.appendChild(cv);
      UI.cv=cv;
      cv.addEventListener('pointerdown',function(e){
        if(!UI.on)return;
        try{cv.setPointerCapture(e.pointerId);}catch(_){}
        UI.down=true;UI.pts=[{x:e.clientX,y:e.clientY}];
        e.preventDefault();
      });
      cv.addEventListener('pointermove',function(e){
        if(!UI.on||!UI.down)return;
        var l=UI.pts[UI.pts.length-1];
        if(hyp(e.clientX-l.x,e.clientY-l.y)>5)UI.pts.push({x:e.clientX,y:e.clientY});
        e.preventDefault();
      });
      var up=function(e){
        if(!UI.on||!UI.down)return;
        UI.down=false;
        if(e&&e.clientX!==undefined){
          var l=UI.pts[UI.pts.length-1];
          if(hyp(e.clientX-l.x,e.clientY-l.y)>1)UI.pts.push({x:e.clientX,y:e.clientY});
        }
        var pts=UI.pts.slice();UI.pts=[];
        SP.fire(pts);
      };
      cv.addEventListener('pointerup',up);
      cv.addEventListener('pointercancel',function(){UI.down=false;UI.pts=[];});
    }catch(e){console.warn('freekick UI',e);}
  }
  function setUI(on){
    if(UI.on===on)return;
    UI.on=on;
    try{
      if(UI.cv)UI.cv.style.display=on?'block':'none';
      document.body.classList[on?'add':'remove']('aiming');
    }catch(e){}
    if(!on){UI.down=false;UI.pts=[];}
  }
  function drawUI(){
    var cv=UI.cv;if(!cv||!UI.on)return;
    var w=window.innerWidth||800,h=window.innerHeight||400;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    var g=cv.getContext('2d');
    g.clearRect(0,0,w,h);
    g.textAlign='center';g.font='bold 15px Arial';
    g.fillStyle='rgba(0,0,0,.45)';g.fillText(S&&S.kind==='pen'?'PENALTI: darvozaga barmoq bilan chizing':'SHTRAF: to\'pdan darvozaga chizing (egri chizsangiz, to\'p aylanadi)',w/2+1,h*.12+1);
    g.fillStyle='#fff';g.fillText(S&&S.kind==='pen'?'PENALTI: darvozaga barmoq bilan chizing':'SHTRAF: to\'pdan darvozaga chizing (egri chizsangiz, to\'p aylanadi)',w/2,h*.12);
    var p=UI.pts;
    if(p.length){
      g.lineCap='round';g.lineJoin='round';
      g.strokeStyle='rgba(255,213,74,.28)';g.lineWidth=14;
      g.beginPath();g.moveTo(p[0].x,p[0].y);for(var i=1;i<p.length;i++)g.lineTo(p[i].x,p[i].y);g.stroke();
      g.strokeStyle='#ffd54a';g.lineWidth=4.5;
      g.beginPath();g.moveTo(p[0].x,p[0].y);for(var j=1;j<p.length;j++)g.lineTo(p[j].x,p[j].y);g.stroke();
      var e=p[p.length-1];
      g.strokeStyle='#fff';g.lineWidth=2.5;
      g.beginPath();g.arc(e.x,e.y,16,0,Math.PI*2);g.moveTo(e.x-22,e.y);g.lineTo(e.x+22,e.y);g.moveTo(e.x,e.y-22);g.lineTo(e.x,e.y+22);g.stroke();
    }
  }

  // ---------- 3) EKRANDAGI CHIZIQNI DUNYO KOORDINATALARIGA AYLANTIRISH ----------
  function toWorld(pts){
    var el=(typeof renderer!=='undefined'&&renderer&&renderer.domElement)?renderer.domElement:null;
    var rect=el&&el.getBoundingClientRect?el.getBoundingClientRect():{left:0,top:0,width:window.innerWidth||800,height:window.innerHeight||400};
    if(!rect.width)rect={left:0,top:0,width:window.innerWidth||800,height:window.innerHeight||400};
    camera.updateMatrixWorld(true);
    var rc=new THREE.Raycaster(),nd=new THREE.Vector2();
    function ray(p){
      nd.set(((p.x-rect.left)/rect.width)*2-1,-((p.y-rect.top)/rect.height)*2+1);
      rc.setFromCamera(nd,camera);return rc.ray;
    }
    var last=pts[pts.length-1],r=ray(last),hit=new THREE.Vector3(),T=null;
    var gp=new THREE.Plane(new THREE.Vector3(0,0,1),-S.gs*GLINE);
    if(r.intersectPlane(gp,hit)&&Math.abs(hit.x)<16&&hit.y>-1){
      T={x:hit.x,y:clamp(hit.y,.25,6)};
    }
    var ground=new THREE.Plane(new THREE.Vector3(0,1,0),0),gh=new THREE.Vector3();
    if(!T){
      if(r.intersectPlane(ground,gh)){
        var ddx=gh.x-S.bx,ddz=gh.z-S.bz,k=(S.gs*GLINE-S.bz)/(ddz||1e-6);
        if(!(k>0))k=1;
        T={x:S.bx+ddx*k,y:1.0};
      }else T={x:0,y:1.0};
    }
    // egrilik: chiziqning yer tekisligidagi og'ishi
    var lx=T.x-S.bx,lz=S.gs*GLINE-S.bz,ll=hyp(lx,lz)||1,ux=lx/ll,uz=lz/ll,px=-uz,pz=ux;
    var sum=0,n=0;
    for(var i=0;i<pts.length;i++){
      if(r&&ray(pts[i]).intersectPlane(ground,gh)){
        var rx=gh.x-S.bx,rz=gh.z-S.bz,u=(rx*ux+rz*uz)/ll;
        if(u>.12&&u<.88){sum+=rx*px+rz*pz;n++;}
      }
    }
    var off=n>=3?clamp(sum/n,-9,9):0;
    return {x:T.x,y:T.y,off:off};
  }

  // ---------- 4) ZARBA: chizilgan chiziqdan parvoz yaratish ----------
  SP.fire=function(pts){
    if(!S||!S.aim||S.phase!=='aim'||!pts||!pts.length)return;
    if(pts.length<2)pts.push({x:pts[0].x+.1,y:pts[0].y});
    var plan=toWorld(pts);
    SP.lastRaw={x:plan.x,y:plan.y,off:plan.off};
    launch(plan);
  };
  SP.fireWorld=function(plan){          // (sinov uchun) dunyo koordinatalarida
    if(!S||S.phase==='runup'||S.phase==='flight')return false;
    S.phase='aim';launch(plan);return true;
  };

  function launch(plan){
    var sig=[.2,.32,.5][difficulty]*(S.kind==='pen'?1:1+S.dg/28);
    plan={x:plan.x+gauss()*sig*.6,y:Math.max(.25,plan.y+gauss()*sig*.45),off:plan.off||0};
    S.plan=plan;S.phase='runup';S.runT=0;
    // o'yin boshlanadi: hamma joyida qotib turadi, faqat kutuvchi yuguradi
    S.wall=findWall();
    state='play';freezeT=0;
    try{hideBanner();}catch(e){}
    homePlayers.concat(awayPlayers).forEach(function(p){p.rotation.x=0;});
    offFree=3;noSwitchT=3;
    lastTeam=S.team;
    setUI(false);
  }

  // AI (yoki o'yinchi 14 soniya ichida chizmasa) o'zi uradi
  function autoPlan(){
    var side=rnd()<.5?-1:1,low=rnd()<.6;
    var xt=side*(2.4+rnd()*1.9),yt=low?(.35+rnd()*.7):(2.0+rnd()*.7);
    return {x:xt,y:yt,off:S.kind==='free'?(rnd()<.5?-1:1)*(S.wall.length?(1.5+rnd()*2.5):0):0};
  }
  var _at=aiTake;
  aiTake=function(){
    if(S&&S.team==='away'&&S.phase==='wait'){
      spTaker=null;
      launch(autoPlan());
      return;
    }
    return _at.apply(this,arguments);
  };

  // parvoz egri chizig'ini qurish
  function build(){
    var p=S.plan,gs=S.gs,P0={x:ball.position.x,z:ball.position.z};
    var Tg={x:p.x,z:gs*GLINE},Lx=Tg.x-P0.x,Lz=Tg.z-P0.z,Ld=hyp(Lx,Lz)||1;
    var lx=Lx/Ld,lz=Lz/Ld,px=-lz,pz=lx;
    var C={x:(P0.x+Tg.x)/2+px*p.off*2,z:(P0.z+Tg.z)/2+pz*p.off*2};
    var wall=S.wall,hasWall=S.kind==='free'&&wall.length>0;
    var uw=hasWall?clamp(WALLR/Ld,.08,.9):0,aexp;
    if(S.kind==='pen')aexp=.8;
    else if(hasWall){
      if(Math.abs(p.off)<1.6){
        var need=(3.6-lerp(.72,p.y,uw))/(4*uw*(1-uw));
        aexp=clamp(need,.6,9);
      }else aexp=.7;
    }else aexp=Math.min(2.2,Ld*.05);
    var N=90,pos=[],cum=[0],i;
    for(i=0;i<=N;i++){
      var u=i/N,q=1-u;
      var gx=q*q*P0.x+2*q*u*C.x+u*u*Tg.x,gz=q*q*P0.z+2*q*u*C.z+u*u*Tg.z;
      var h=lerp(.72,p.y,u)+4*aexp*u*(1-u);
      pos.push({x:gx,y:Math.max(.5,h),z:gz});
      if(i>0){var a=pos[i-1],b=pos[i];cum.push(cum[i-1]+Math.sqrt((b.x-a.x)*(b.x-a.x)+(b.y-a.y)*(b.y-a.y)+(b.z-a.z)*(b.z-a.z)));}
    }
    var v=S.kind==='pen'?31:clamp(20+Ld*.55,26,38);
    return {pos:pos,cum:cum,v:v,N:N};
  }
  function at(F,s){
    var cum=F.cum,N=F.N;
    if(s<=0)return F.pos[0];
    if(s>=cum[N])return F.pos[N];
    var lo=0,hi=N;
    while(hi-lo>1){var m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m;}
    var f=(s-cum[lo])/((cum[hi]-cum[lo])||1),a=F.pos[lo],b=F.pos[hi];
    return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),z:lerp(a.z,b.z,f)};
  }

  // zarba nuqtasi: yugurib kelib to'pga tegish
  function contact(){
    var F=build(),p=S.plan,gs=S.gs,end=F.N,fate='goal';
    // devor
    var wallHit=-1;
    if(S.kind==='free'&&S.wall.length){
      var wc={x:S.bx+S.d.x*WALLR,z:S.bz+S.d.z*WALLR};
      var half=Math.max.apply(null,S.wall.map(function(w){return Math.abs(w.lat);}))+.5;
      for(var i=1;i<=F.N;i++){
        var q=F.pos[i];
        if(hyp(q.x-S.bx,q.z-S.bz)>=WALLR){
          var lat=(q.x-wc.x)*S.perp.x+(q.z-wc.z)*S.perp.z;
          if(Math.abs(lat)<half+.2&&q.y<3.1){wallHit=i;}
          break;
        }
      }
    }
    var gk=S.gk,ga=null;
    var tEnd=F.cum[F.N]/F.v;
    if(wallHit>0){fate='wall';end=wallHit;}
    else{
      var ax=Math.abs(p.x);
      if((Math.abs(ax-GOALX)<.22&&p.y<3.3)||(Math.abs(p.y-GOALH)<.22&&ax<GOALX+.2))fate='post';
      else if(ax<GOALX&&p.y<GOALH)fate='goal';
      else fate='miss';
      if(gk){
        var gk0=gk.position.x;
        var pc=(S.kind==='pen'?[.25,.33,.45]:[.3,.4,.55])[difficulty];
        var right=rnd()<pc,xd;
        if(right)xd=clamp(p.x+gauss()*.6,-4.2,4.2);
        else if(rnd()<.18)xd=gk0;                                   // joyida qotib qoladi
        else{                                                      // noto'g'ri tomonga sakraydi (ba'zan tasodifan to'g'ri)
          var side=Math.abs(p.x)<.5?(rnd()<.5?-1:1):(rnd()<.15?(p.x>0?1:-1):(p.x>0?-1:1));
          xd=side*(1.6+rnd()*2.6);
        }
        // penaltida darvozabon zarba bilan birga sakraydi (oldindan qaror qilgan), shtrafda keyinroq
        var react=(S.kind==='pen'?[.10,.05,.0]:[.3,.22,.15])[difficulty],diveT=(S.kind==='pen'?.38:.5);
        ga={gk:gk,x0:gk0,xd:xd,react:react,diveT:diveT,t:0,lean:0};
        var gx=gk0+(xd-gk0)*sm((tEnd-react)/diveT);
        var reach=(Math.abs(xd-gk0)>1.2?2.1:1.35)-Math.max(0,p.y-1.8)*1.1;
        reach=Math.max(.5,reach);
        if(fate==='goal'&&Math.abs(p.x-gx)<reach&&p.y<3.0){
          fate='save';
          ga.catchIt=(Math.abs(p.x-gx)<.9&&F.v<30&&p.y<1.8);
        }
      }
    }
    FL={F:F,fate:fate,end:end,t:0,gs:gs,ga:ga,endS:F.cum[end]};
    SP.lastFate=fate;
    S.phase='flight';
    // zarba
    try{
      S.taker.userData.kickKind=(S.kind==='pen'||p.off!==0)?'power':'power';
      kickAnim();
    }catch(e){}
    sfx('kick');
    kickLock=.35;
    lastTeam=S.team;
    S.wall.forEach(function(w){
      if(rnd()<.7){w.p.userData.wJump=.5;}
    });
    if(ga)GA=ga;
  }

  // ---------- 5) TO'P PARVOZI (updateBall o'rniga) ----------
  var _ub=updateBall;
  updateBall=function(dt,m){
    if(FL){stepFlight(dt);return;}
    if(S&&(S.phase==='runup')){          // yugurib kelish paytida to'p joyida
      ball.position.set(S.bx,.8,S.bz);bv={x:0,y:0,z:0};
      if(shadow){shadow.position.x=S.bx;shadow.position.z=S.bz;}
      return;
    }
    _ub(dt,m);
  };
  function placeShadow(){
    if(shadow){
      shadow.position.x=ball.position.x;shadow.position.z=ball.position.z;
      var sc=Math.max(.4,1-ball.position.y*.08);shadow.scale.set(sc,sc,sc);
    }
  }
  function endFlight(){
    FL=null;
    if(S)S.phase='done';
    setTimeout(function(){},0);
  }
  function stepFlight(dt){
    FL.t+=dt;
    var F=FL.F,s=Math.min(FL.endS,F.v*FL.t),q=at(F,s);
    ball.position.set(q.x,q.y,q.z);
    var q2=at(F,Math.min(F.cum[F.N],s+.3)),inv=1/(Math.max(.001,.3/F.v));
    var tv={x:(q2.x-q.x)*inv,y:(q2.y-q.y)*inv,z:(q2.z-q.z)*inv};
    bv={x:tv.x,y:tv.y,z:tv.z};
    ball.rotation.x+=bv.z*dt/.7;ball.rotation.z-=bv.x*dt/.7;
    placeShadow();
    if(s<FL.endS-1e-6)return;
    // oxiriga yetdi
    var fate=FL.fate,gs=FL.gs;
    endFlight();
    if(fate==='wall'){
      var sp=7+rnd()*4;
      bv={x:-S.d.x*sp*.7+(rnd()-.5)*8,y:2.5+rnd()*3,z:-S.d.z*sp*.7};
      sfx('save');
    }else if(fate==='post'){
      bv={x:(rnd()-.5)*10,y:2+rnd()*2,z:-gs*(8+rnd()*6)};
      ball.position.z=gs*(GLINE-.5);
      sfx('save');
    }else if(fate==='save'){
      var G=S&&S.gk;
      if(G&&typeof FO!=='undefined'&&FO&&GA&&GA.catchIt){
        bv={x:0,y:0,z:0};
        ball.position.z=gs*(GLINE-1.2);
        FO.gk={p:G,t:0,hold:1.2+rnd()*.8};
      }else{
        bv={x:(rnd()<.5?-1:1)*(5+rnd()*6),y:2+rnd()*3,z:-gs*(7+rnd()*7)};
        ball.position.z=gs*(GLINE-1.2);
      }
      sfx('save');
    }else if(fate==='goal'){
      ball.position.z=gs*(GLINE+.2);
      bv={x:bv.x*.2,y:0,z:gs*6};
      scoreGoal(S.team);
    }else{                                   // miss: darvozadan tashqari yoki ustidan
      ball.position.z=gs*(GLINE+.3);
      outBall();
    }
    kickLock=.2;
  }

  // ---------- 6) HAR KADR ----------
  var _ug=updateGame;
  updateGame=function(dt){
    var live=matchActive&&controlled&&!matchPaused;
    if(live){
      try{if(S)pre(dt);stepGA(dt);}catch(e){if(!SP._e){SP._e=1;console.error('freekick pre',e);}}
    }
    _ug(dt);
    if(live){
      try{post(dt);}catch(e){if(!SP._e){SP._e=1;console.error('freekick post',e);}}
    }
  };
  function pre(dt){
    if(S.phase==='wait'||S.phase==='aim'){
      if(state!=='setp'&&state!=='play'){clearAll();return;}
      S.t+=dt;
      if(S.aim){
        if(state==='setp')freezeT=1e9;
        if(S.t>.7&&S.phase==='wait')S.phase='aim';
        if(S.phase==='aim'&&S.t>14){launch(autoPlan());}
      }
    }else if(S.phase==='runup'){
      S.runT+=dt;
      var tk=S.taker,dd=hyp(tk.position.x-S.bx,tk.position.z-S.bz);
      if(dd>1.4&&S.runT<1.2)moveTo(tk,S.bx,S.bz,10,dt);
      else contact();
    }
  }
  function stepGA(dt){
    if(!GA)return;
    GA.t+=dt;
    var u=sm((GA.t-GA.react)/GA.diveT);
    if(GA.u===undefined||GA.u<1)GA.gk.position.x=lerp(GA.x0,GA.xd,u);   // sakrash tugagach joyida qoladi
    GA.u=u;
  }
  function post(dt){
    if(S&&(S.phase==='wait'||S.phase==='aim'||S.phase==='runup'||S.phase==='flight')){
      shotCamera(dt);
      var show=!!(S.aim&&S.phase==='aim'&&state==='setp'&&!matchPaused);
      ensureUI();setUI(show);
      if(show)drawUI();
    }else if(UI.on)setUI(false);
    // darvozabon holatini tozalash
    if(GA&&!FL&&state==='play'&&(GA.t>(GA.react+GA.diveT+1.0))){
      try{GA.gk.rotation.z=0;GA.gk.position.y=0;}catch(e){}
      GA=null;
    }
    if(S&&S.phase==='done'&&!FL&&state==='play'&&S.doneT===undefined)S.doneT=0;
    if(S&&S.doneT!==undefined){S.doneT+=dt;if(S.doneT>1.5)S=null;}
  }

  // kamera: to'p ortidan darvoza tomonga
  function shotCamera(dt){
    var gs=S.gs,pen=S.kind==='pen';
    var back=pen?10:13,up=pen?4.8:6.6,side=pen?2.3:3.3;
    var des={x:S.bx-S.d.x*back+S.perp.x*side,y:up,z:S.bz-S.d.z*back+S.perp.z*side};
    des.x=clamp(des.x,-36,36);des.z=clamp(des.z,-54,54);
    var look={x:0,y:1.4,z:gs*52};
    if(S.phase==='flight'&&FL){
      look={x:lerp(0,ball.position.x,.45),y:lerp(1.4,ball.position.y,.4),z:lerp(gs*52,ball.position.z,.4)};
    }
    if(!S.camInit){camera.position.set(des.x,des.y,des.z);S.camInit=true;}
    else{var k=1-Math.exp(-dt*5);camera.position.x+=(des.x-camera.position.x)*k;camera.position.y+=(des.y-camera.position.y)*k;camera.position.z+=(des.z-camera.position.z)*k;}
    camera.lookAt(look.x,look.y,look.z);
  }

  // devor sakrashi va darvozabon sakrashi (animatePlayers dan keyin)
  var _ap=animatePlayers;
  animatePlayers=function(dt){
    _ap.apply(this,arguments);
    if(!(dt>0))return;
    try{
      // devor sakrashi
      var all=homePlayers.concat(awayPlayers);
      for(var i=0;i<all.length;i++){
        var u=all[i].userData;
        if(u.wJump>0){
          u.wJump=Math.max(0,u.wJump-dt);
          var k=1-u.wJump/.5;
          all[i].position.y=Math.sin(Math.PI*k)*.8;
          u.armL.rotation.z=-2.4*Math.sin(Math.PI*k);u.armR.rotation.z=2.4*Math.sin(Math.PI*k);
        }
      }
      // darvozabon
      if(GA){
        var g=GA.gk,ud=GA.u||0,dirx=GA.xd-GA.x0;
        var lx=Math.cos(g.rotation.y);                       // yerli x o'qining dunyo x dagi tarkibi
        var lean=(Math.abs(dirx)>1.0)?Math.min(1.25,Math.abs(dirx)*.34)*Math.sin(Math.PI*.5*Math.min(1,ud*1.4)):0;
        var sgn=(dirx*lx>0)?-1:1;
        g.rotation.z=sgn*lean;
        g.position.y=(Math.abs(dirx)>1.0)?Math.sin(Math.PI*Math.min(1,ud))*.7:0;
        g.userData.armL.rotation.z=-2.2*Math.min(1,ud*1.5);g.userData.armR.rotation.z=2.2*Math.min(1,ud*1.5);
      }
    }catch(e){if(!SP._e2){SP._e2=1;console.error('freekick anim',e);}}
  };

  // ---------- 7) TOZALASH ----------
  function clearAll(){
    FL=null;
    if(GA){try{GA.gk.rotation.z=0;GA.gk.position.y=0;}catch(e){}GA=null;}
    S=null;
    setUI(false);
  }
  var _bm=beginMatch;
  beginMatch=function(){clearAll();return _bm.apply(this,arguments);};
  if(typeof leaveMatch==='function'){
    var _lm=leaveMatch;
    leaveMatch=function(){clearAll();return _lm.apply(this,arguments);};
  }
  // parvoz paytida hamma qotib turadi
  var _ut=updateTeams;
  updateTeams=function(dt){
    if(S&&(S.phase==='runup'||S.phase==='flight'))return;
    _ut.apply(this,arguments);
  };

  SP.state=function(){return S?{kind:S.kind,team:S.team,phase:S.phase,wall:S.wall.length}:null;};
  SP.fate=function(){return FL?FL.fate:null;};
  console.log('freekick.js yuklandi');
})();
