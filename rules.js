/* ============================================================
   rules.js — ANIQ PASLAR + HAQIQIY FUTBOL QOIDALARI + HAKAM ISHORALARI
   game.js, controls.js, blocky.js DAN KEYIN ulanadi (eng oxirida).

   1) Aniq paslar: to'p nishonga tezligi hisoblab yuboriladi, qabul qiluvchi
      o'zi to'pga yuguradi va to'pni "o'zlashtiradi" (FC Mobile kabi).
      Pas nishoni: qabul qiluvchi tepasida ko'k uchburchak.
   2) O'rtadagi yozuvlar (GOL!, OFSAYD...) o'chirildi. Buning o'rniga hakam
      qo'li bilan ishora qiladi, sariq/qizil kartani ko'rsatadi.
   3) Qoidalar: o'yinni markazdan boshlash (gol yedirgan jamoa), 2-bo'lim
      markazdan boshqa jamoa, darvozabon to'pni ushlaydi (orqaga pasni
      ushlay olmaydi), raqib to'pni olishga urinadi va qoida buzadi
      (shtraf, penalti, kartalar).
   Xato bo'lsa, o'yin eski holida ishlayveradi.
   ============================================================ */
(function(){
  if(typeof updateGame!=='function'||typeof kickBall!=='function'||typeof setPiece!=='function'||typeof updateTeams!=='function'){
    console.warn('rules.js: game.js funksiyalari topilmadi');
    return;
  }
  var FO=window.FO={version:2};
  var rnd=Math.random;
  function clamp(v,a,b){return v<a?a:(v>b?b:v);}
  function hyp(a,b){return Math.sqrt(a*a+b*b);}
  function ok(fn){return function(){try{return fn.apply(this,arguments);}catch(e){if(!FO._err){FO._err=1;console.error('rules.js',e);}}};}

  // ---------- 1) O'rtadagi yozuvlarni o'chirish ----------
  showBanner=function(){};
  if(typeof showGoalCard==='function')showGoalCard=function(){};

  // ---------- Futbolchilar tezligini kuzatish ----------
  function track(dt){
    var all=homePlayers.concat(awayPlayers);
    for(var i=0;i<all.length;i++){
      var p=all[i],u=p.userData;
      if(u._tx===undefined){u._tx=p.position.x;u._tz=p.position.z;u.vx=0;u.vz=0;continue;}
      var vx=(p.position.x-u._tx)/dt,vz=(p.position.z-u._tz)/dt;
      if(hyp(vx,vz)>30){vx=0;vz=0;}
      u.vx+=(vx-u.vx)*Math.min(1,dt*6);
      u.vz+=(vz-u.vz)*Math.min(1,dt*6);
      u._tx=p.position.x;u._tz=p.position.z;
    }
  }

  // ---------- 2) ANIQ PAS ----------
  // Yerdan: to'p oxirida vEnd tezlikda keladi. Havodan: aniq tushish vaqti.
  function groundT(D,vEnd){return Math.log(1+D*FRICTION/vEnd)/FRICTION;}
  function lobT(D){return clamp(.55+D/32,.7,1.7);}
  var VEND={ground:9,through:9,driven:16};

  function plan(from,to,kind){
    var fx=from.position.x,fz=from.position.z,tu=to.userData;
    var atk=from.userData.team==='home'?1:-1;
    var air=(kind==='lob'||kind==='lobthrough'||kind==='cross');
    var tx=to.position.x,tz=to.position.z,D=0,T=1;
    var vm=hyp(tu.vx||0,tu.vz||0);
    var rdx=vm>2?tu.vx/vm:0,rdz=vm>2?tu.vz/vm:atk;
    var thr=(kind==='through'||kind==='lobthrough');
    var rs=thr?12:(vm>2?Math.min(vm,10)*.85:0);        // qabul qiluvchi yuguradigan tezlik
    for(var i=0;i<4;i++){
      D=hyp(tx-fx,tz-fz);
      T=air?lobT(D):groundT(D,VEND[kind]||9);
      tx=to.position.x+rdx*rs*T;
      tz=to.position.z+rdz*rs*T;
      if(thr&&vm<=2)tz=to.position.z+atk*rs*T;
      tx=clamp(tx,-31,31);tz=clamp(tz,-50,50);
    }
    D=Math.max(D,3);
    var sp,lift;
    if(air){sp=D/T;lift=13*T;}
    else{sp=(VEND[kind]||9)+D*FRICTION;lift=0;}
    return {tx:tx,tz:tz,D:D,T:T,speed:Math.min(sp,air?30:44),lift:lift};
  }

  // pas berish (barcha jamoalar uchun)
  FO.kick=function(from,to,kind,opt){
    if(!from||!to)return false;
    var pl=plan(from,to,kind);
    if(pl.D>31){
      if(kind==='ground'||kind==='driven')kind='lob';
      else if(kind==='through')kind='lobthrough';
      if(kind==='lob'||kind==='lobthrough')pl=plan(from,to,kind);
    }
    // pas aniqligi (futbolchi pas ko'rsatkichiga qarab, juda kichik xato)
    var st=from.userData.st, skill=st?st.pass:(from.userData.team==='home'?70:[62,72,82][difficulty]);
    var er=(100-skill)/100*.09*Math.min(1,pl.D/25)*(rnd()*2-1);
    var dx=pl.tx-from.position.x,dz=pl.tz-from.position.z;
    var c=Math.cos(er),s=Math.sin(er),ex=dx*c-dz*s,ez=dx*s+dz*c;
    from.rotation.y=Math.atan2(-ex,-ez);
    kickBall(ex,ez,pl.speed,pl.lift);
    FO.pass={from:from,to:to,team:from.userData.team,tx:pl.tx,tz:pl.tz,T:pl.T,t:0,kind:kind};
    if(opt&&opt.sw&&from.userData.team==='home'){switchTo(to);noSwitchT=1.6;}
    return true;
  };

  // ---------- Qabul qiluvchi: to'pga yuguradi va to'pni oladi ----------
  function steer(p,P,dt,spd){
    var bd=hyp(ball.position.x-p.position.x,ball.position.z-p.position.z);
    var gx=P.tx,gz=P.tz;
    if(bd<5){gx=ball.position.x+bv.x*.12;gz=ball.position.z+bv.z*.12;}
    moveTo(p,gx,gz,spd,dt);
  }
  var trapping=0;
  function tryTrap(dt){
    var P=FO.pass;if(!P)return;
    P.t+=dt;
    var to=P.to;
    if(!to||(homePlayers.indexOf(to)<0&&awayPlayers.indexOf(to)<0)){FO.pass=null;return;}
    if(lastTeam!==P.team&&P.t>.2){FO.pass=null;return;}
    var d=hyp(ball.position.x-to.position.x,ball.position.z-to.position.z);
    var sp=hyp(bv.x,bv.z);
    if(P.t>.12&&d<2.1&&ball.position.y<2.7){
      var f=sp>28?.35:.12;
      bv.x*=f;bv.z*=f;bv.y=0;
      var fx=-Math.sin(to.rotation.y),fz=-Math.cos(to.rotation.y);
      ball.position.x=to.position.x+fx*1.05;
      ball.position.z=to.position.z+fz*1.05;
      ball.position.y=.8;
      lastTeam=P.team;lastKicker=to;
      kickLock=Math.max(kickLock,.12);
      if(P.team==='home'&&to!==controlled){switchTo(to);}
      FO.pass=null;
      return;
    }
    if(P.t>P.T+2.4||(sp<1.2&&P.t>.7))FO.pass=null;
  }
  function autopilot(dt){
    var P=FO.pass;
    if(!P||state!=='play'||P.team!=='home'||P.to!==controlled)return;
    if(hyp(joy.x,joy.y)>.18)return;            // o'yinchi o'zi boshqarsa, aralashmaymiz
    var spd=(P.kind==='through'||P.kind==='lobthrough')?14:9.5;
    steer(controlled,P,dt,spd);
  }
   var offsideReturn=null;

  // ---------- AI paslari ----------
  aiPass=function(p){
    var best=null,bs=-1e9;
    awayPlayers.forEach(function(m){
      if(m===p||m.userData.role==='gk')return;
      var dx=m.position.x-p.position.x,dz=m.position.z-p.position.z,d=hyp(dx,dz);
      if(d<6||d>36)return;
      if(isOffside('away',m)&&rnd()<.7)return;
      var open=1e9;
      homePlayers.forEach(function(h){
        var hd=hyp(h.position.x-m.position.x,h.position.z-m.position.z);
        if(hd<open)open=hd;
      });
      if(open<4)return;
      var sc=-m.position.z+open*1.5-d*.3;
      if(sc>bs){bs=sc;best=m;}
    });
    if(!best)return false;
    if(isOffside('away',best)){
  setPiece('free','home',best.position.x,best.position.z,'OFSAYD');
  offsideReturn={p:best,z:3};
  return true;
    }
    var d2=hyp(best.position.x-p.position.x,best.position.z-p.position.z);
    FO.kick(p,best,d2>30?'lob':'ground');
    aiLock=.6;
    return true;
  };

  // AI qabul qiluvchi uchun harakat (updateTeams dan keyin)
  function aiReceive(dt){
    var P=FO.pass;
    if(!P||P.team!=='away'||state!=='play')return;
    steer(P.to,P,dt,8.5);
  }

  // ---------- Nishon (ko'k uchburchak) ----------
  var mk=null;
  function marker(){
    if(!mk){
      mk=new THREE.Mesh(new THREE.ConeGeometry(.5,.9,3),new THREE.MeshBasicMaterial({color:0x00e5ff}));
      mk.rotation.x=Math.PI;
    }
    if(mk.parent!==scene)scene.add(mk);
    return mk;
  }
  function aimDir(){
    var m=hyp(joy.x,joy.y);
    if(m>.2)return {x:-joy.y/m,z:joy.x/m};
    return facingVec();
  }
  function updateMarker(){
    var m=marker(),show=false;
    if(state==='play'&&!held&&lastTeam==='home'&&controlled&&ballDist()<3.2){
      var d=aimDir(),mate=FO.pickMate(d.x,d.z,1.1,'ground');
      if(mate){
        show=true;
        m.position.set(mate.position.x,3.6+Math.sin(performance.now()/170)*.2,mate.position.z);
      }
    }
    m.visible=show;
  }

  // ---------- Pas uchun o'rtoq tanlash ----------
  FO.pickMate=function(dx0,dz0,maxAng,kind){
    var best=null,bs=1e9,cx=controlled.position.x,cz=controlled.position.z;
    var lob=(kind==='lob'||kind==='lobthrough'||kind==='cross');
    homePlayers.forEach(function(g){
      if(g===controlled||g.userData.role==='gk')return;
      var dx=g.position.x-cx,dz=g.position.z-cz,d=hyp(dx,dz);
      if(d<4||d>48)return;
      var c=(dx*dx0+dz*dz0)/d;
      if(c<Math.cos(maxAng))return;
      var sc=Math.acos(Math.min(1,c))*14+d*.35;
      if(!lob){
        var blocked=false;
        awayPlayers.forEach(function(o){
          var t=clamp(((o.position.x-cx)*dx+(o.position.z-cz)*dz)/(d*d),0,1);
          var px=cx+dx*t,pz=cz+dz*t;
          if(t>.1&&t<.95&&hyp(o.position.x-px,o.position.z-pz)<1.8)blocked=true;
        });
        if(blocked)sc+=18;
      }
      if(isOffside('home',g))sc+=30;
      if(kind==='through'||kind==='lobthrough')sc-=(g.position.z-cz)*.25;
      var open=1e9;
      awayPlayers.forEach(function(o){
        var od=hyp(o.position.x-g.position.x,o.position.z-g.position.z);
        if(od<open)open=od;
      });
      if(open<4)sc+=(4-open)*3;
      if(sc<bs){bs=sc;best=g;}
    });
    return best;
  };

  // o'yinchi bosganda pas
  FO.homePass=function(kind,dir){
    if(held||kickLock>0||ballDist()>=2.6||ball.position.y>=2.2||!controlled)return false;
    var d=dir||aimDir();
    var maxA=(kind==='through'||kind==='lobthrough')?1.3:1.1;
    var mate=FO.pickMate(d.x,d.z,maxA,kind);
    if(!mate){
      if(kind==='ground'||kind==='driven')kickBall(d.x,d.z,16,0);
      else kickBall(d.x,d.z,22,8);
      return true;
    }
    if(isOffside('home',mate)){
  setPiece('free','away',mate.position.x,mate.position.z,'OFSAYD');
  offsideReturn={p:mate,z:-3};
  return true;
    }
    FO.kick(controlled,mate,kind,{sw:true});
    return true;
  };
  // eng yaqin o'rtoqqa qisqa xavfsiz pas
  FO.homeShort=function(){
    if(held||kickLock>0||ballDist()>=2.6||ball.position.y>=2.2)return false;
    var best=null,bd=1e9;
    homePlayers.forEach(function(g){
      if(g===controlled||g.userData.role==='gk')return;
      var d=hyp(g.position.x-controlled.position.x,g.position.z-controlled.position.z);
      if(d>4&&d<bd&&!isOffside('home',g)){bd=d;best=g;}
    });
    if(!best)return false;
    FO.kick(controlled,best,'ground',{sw:true});
    return true;
  };

  // ---------- 3) HAKAM ISHORALARI ----------
  var RS={seq:[],cur:null,t:0,tx:null,tz:null};
  FO.refPlay=function(seq,tx,tz){
    RS.seq=seq.slice();RS.cur=null;RS.t=0;RS.tx=tx;RS.tz=tz;
    if(referee)referee.userData.refSig=null;
  };
  function stepRef(dt){
    if(!referee)return;
    var u=referee.userData;
    if(!RS.cur&&RS.seq.length){RS.cur=RS.seq.shift();RS.t=0;}
    if(RS.cur){
      RS.t+=dt;
      u.refSig={kind:RS.cur.kind,card:RS.cur.card,t:RS.t,dur:RS.cur.dur};
      if(RS.cur.dx!==undefined||RS.cur.dz!==undefined){
        var hd=Math.atan2(-RS.cur.dx,-RS.cur.dz);
        turnTo(referee,hd,dt,8);
      }
      if(RS.t>=RS.cur.dur){RS.cur=null;u.refSig=null;}
    }else u.refSig=null;
  }
  function moveRef(dt){
    if(!referee||RS.tx===null)return;
    if(state==='play'){RS.tx=null;return;}
    if(hyp(RS.tx-referee.position.x,RS.tz-referee.position.z)>1.1)moveTo(referee,RS.tx,RS.tz,9,dt);
  }
  function seqFor(kind,team,x,z,txt,sub,rx,rz){
    var s=[{kind:'whistle',dur:.65}];
    if(txt==='OFSAYD')s.push({kind:'up',dur:1.0});
    var cards=[];
    sub=String(sub||'');
    if(/IKKINCHI/.test(sub))cards=['yellow','red'];
    else if(/QIZIL/.test(sub))cards=['red'];
    else if(/SARIQ/.test(sub))cards=['yellow'];
    cards.forEach(function(c){s.push({kind:'card',card:c,dur:1.5});});
    var atk=team==='home'?1:-1;
    if(kind==='pen')s.push({kind:'spot',dur:1.4,dx:x-rx,dz:z-rz});
    else if(kind==='corner')s.push({kind:'point',dur:1.4,dx:x-rx,dz:z-rz});
    else s.push({kind:'point',dur:1.4,dx:0,dz:atk});
    return s;
  }
  var _sp=setPiece;
  setPiece=function(kind,team,x,z,txt,sub,vic){
    _sp.apply(this,arguments);
    try{
      var sz=Math.sign(z)||1,sx=Math.sign(x)||1;
      var rx=clamp(x-sx*5,-30,30),rz=clamp(z-sz*3,-49,49);
      var seq=seqFor(kind,team,x,z,txt,sub,rx,rz),tot=0;
      seq.forEach(function(q){tot+=q.dur;});
      FO.refPlay(seq,rx,rz);
      if(state==='setp')freezeT=Math.max(freezeT,tot+.3);
    }catch(e){console.error('rules setPiece',e);}
  };
  // qizil karta: o'yinchi hakam ko'rsatgandan keyin maydondan chiqadi
  var later=[];
  FO.later=function(sec,fn){later.push({t:sec,fn:fn});};
  var _so=sendOff;
  sendOff=function(p){
    FO.later(2.6,function(){try{_so(p);}catch(e){}});
  };

  var _sg=scoreGoal;
  scoreGoal=function(who){
    var was=state;
    _sg(who);
    if(was==='play'&&state==='goal'){
      FO.lastScorer=who;
      FO.refPlay([{kind:'whistle',dur:.7},{kind:'center',dur:2.4,dx:0,dz:0}],0,4);
    }
  };
  var _sb=startBreak;
  startBreak=function(){
    _sb();
    FO.refPlay([{kind:'whistle',dur:.8},{kind:'up',dur:1.6}],referee?referee.position.x:0,referee?referee.position.z:0);
  };
  var _em=endMatch;
  endMatch=function(){
    _em();
    FO.refPlay([{kind:'whistle',dur:.9},{kind:'up',dur:2}],referee?referee.position.x:0,referee?referee.position.z:0);
  };

  // ---------- 4) MARKAZDAN BOSHLASH ----------
  var K=null;
  var _af=afterFreeze;
  afterFreeze=function(){
    var prev=state;
    _af.apply(this,arguments);
    try{
      if(state==='play'&&(prev==='start'||prev==='goal'||prev==='break'))beginKickoff(prev);
    }catch(e){console.error('rules kickoff',e);}
  };
  function beginKickoff(prev){
    var team;
    if(prev==='start'){team='home';FO.firstKick='home';}
    else if(prev==='goal')team=FO.lastScorer==='home'?'away':'home';
    else team=FO.firstKick==='home'?'away':'home';
    var list=team==='home'?homePlayers:awayPlayers,taker=null;
    if(team==='home')taker=controlled;
    else{
      list.forEach(function(p){if(p.userData.role==='fwd')taker=p;});
      if(!taker)taker=list[list.length-1];
    }
    if(!taker)return;
    taker.position.set(0,0,team==='home'?-1.3:1.3);
    taker.rotation.y=team==='home'?Math.PI:0;
    taker.userData.lx=undefined;
    ball.position.set(0,.8,0);bv={x:0,y:0,z:0};
    if(team==='home'){noSwitchT=3;}
    K={team:team,taker:taker,t:0,active:true};
  }
  var _ut=updateTeams;
  updateTeams=function(dt){
         if(offsideReturn){
      var R=offsideReturn;
      if(!R.p||!R.p.position){
        offsideReturn=null;
      }else{
        moveTo(R.p,R.p.position.x,R.z,8,dt);
        if(Math.abs(R.p.position.z-R.z)<0.8){
          offsideReturn=null;
        }
      }
         }
    if(K&&K.active){
      K.t+=dt;
      if(hyp(ball.position.x,ball.position.z)>1.2||K.t>9)K.active=false;
      else if(K.team==='away'&&K.t>1.2){
        K.active=false;aiLock=0;kickLock=0;
        if(!aiPass(K.taker))kickBall(0,8,12,0);
      }
      return;
    }
    _ut(dt);
  };

  // ---------- 5) DARVOZABON TO'PNI USHLAYDI ----------
  var _kp=keeper;
  keeper=function(gk,dt){
    var u=gk.userData;
    if(FO.gk){if(FO.gk.p===gk)return;}
    else if(state==='play'&&!held&&lastTeam!==u.team&&(u.lock||0)<=0){
      var home=u.team==='home';
      var inBox=Math.abs(ball.position.x)<20&&(home?ball.position.z<-36:ball.position.z>36);
      var sp=hyp(bv.x,bv.z);
      var d=hyp(ball.position.x-gk.position.x,ball.position.z-gk.position.z);
      var toward=home?bv.z<-2:bv.z>2;
      if(inBox&&d<2.3&&ball.position.y<3.2&&sp<19&&(toward||sp<5)){
        FO.gk={p:gk,t:0,hold:1+rnd()*.9};
        bv={x:0,y:0,z:0};
        sfx('save');
        gk.rotation.y=home?Math.PI:0;
        return;
      }
    }
    _kp(gk,dt);
  };
  var _ub=updateBall;
  updateBall=function(dt,m){
    var G=FO.gk;
    if(G){
      var gk=G.p,f=-Math.sin(gk.rotation.y),g2=-Math.cos(gk.rotation.y);
      ball.position.set(gk.position.x+f*.5,2.1,gk.position.z+g2*.5);
      bv={x:0,y:0,z:0};
      kickLock=Math.max(kickLock,.4);
      lastTeam=gk.userData.team;
      if(shadow){shadow.position.x=ball.position.x;shadow.position.z=ball.position.z;}
      return;
    }
    _ub(dt,m);
  };
  function gkStep(dt){
    var G=FO.gk;if(!G)return;
    if(state!=='play'){FO.gk=null;return;}
    G.t+=dt;
    if(G.t<G.hold)return;
    var gk=G.p,home=gk.userData.team==='home',list=home?homePlayers:awayPlayers;
    var best=null,bs=-1e9;
    list.forEach(function(m){
      if(m===gk||m.userData.role==='gk')return;
      var dx=m.position.x-gk.position.x,dz=m.position.z-gk.position.z,d=hyp(dx,dz);
      if(d<8||d>46)return;
      var opp=home?awayPlayers:homePlayers,open=1e9;
      opp.forEach(function(o){var od=hyp(o.position.x-m.position.x,o.position.z-m.position.z);if(od<open)open=od;});
      var sc=open*2+(home?m.position.z:-m.position.z)*.3-d*.2;
      if(sc>bs){bs=sc;best=m;}
    });
    FO.gk=null;
    kickLock=0;aiLock=0;
    if(best)FO.kick(gk,best,hyp(best.position.x-gk.position.x,best.position.z-gk.position.z)>26?'lob':'ground',{sw:true});
    else kickBall(0,home?1:-1,24,8);
    lastTeam=gk.userData.team;
    gk.userData.lock=1;
  }

  // ---------- 6) RAQIB TO'PNI OLISHGA URINADI, QOIDA BUZADI ----------
  var tkCD=0;
  function aiDefend(dt){
    tkCD=Math.max(0,tkCD-dt);
    if(!controlled||held||state!=='play'||lastTeam!=='home'||ballDist()>2.4||K&&K.active)return;
    var n=nearestTo(awayPlayers,controlled.position.x,controlled.position.z,null);
    if(!n.p||n.d>1.7||tkCD>0)return;
    tkCD=[2,1.5,1.1][difficulty];
    var r=rnd(),win=[.14,.22,.32][difficulty],fl=[.07,.1,.13][difficulty];
    n.p.userData.kickT=.28;
    if(r<win){
      var dx=n.p.position.x-ball.position.x,dz=n.p.position.z-ball.position.z,l=hyp(dx,dz)||1;
      bv.x=dx/l*7;bv.z=dz/l*7;bv.y=0;
      kickLock=.35;aiLock=0;lastTeam='away';
      sfx('save');
    }else if(r<win+fl){
      foulCall('away',controlled.position.x,controlled.position.z,controlled);
    }
  }

  // ---------- Asosiy sikl ----------
  var _ug=updateGame;
  updateGame=function(dt){
    if(matchActive&&controlled&&!matchPaused){
      try{
        track(dt);
        for(var i=later.length-1;i>=0;i--){
          later[i].t-=dt;
          if(later[i].t<=0){var fn=later[i].fn;later.splice(i,1);fn();}
        }
        if(state==='intro'){K=null;FO.pass=null;FO.gk=null;}
        else{
          stepRef(dt);
          if(state==='play'){tryTrap(dt);autopilot(dt);gkStep(dt);}
          else{FO.pass=null;if(state!=='goal')FO.gk=null;moveRef(dt);}
        }
      }catch(e){if(!FO._err){FO._err=1;console.error('rules pre',e);}}
    }
    _ug(dt);
    if(matchActive&&controlled&&!matchPaused){
      try{
        if(state==='play'){aiReceive(dt);aiDefend(dt);updateMarker();}
        else if(mk)mk.visible=false;
      }catch(e){if(!FO._err){FO._err=1;console.error('rules post',e);}}
    }
  };

  // yangi o'yin boshlanganda hammasi tozalanadi
  var _bm=beginMatch;
  beginMatch=function(){
    K=null;FO.pass=null;FO.gk=null;later.length=0;tkCD=0;RS.seq=[];RS.cur=null;RS.tx=null;
    _bm.apply(this,arguments);
  };
  console.log('rules.js yuklandi');
})();
