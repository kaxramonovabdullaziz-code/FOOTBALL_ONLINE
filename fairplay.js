/* ============================================================
   fairplay.js — shtraf zarbasi va penalti: TARTIB + TAYYORGARLIK EMOTSIYASI
   1) Zarba tepilguncha raqib futbolchilar to'pga 9.15 m dan yaqin kelolmaydi
      (penaltida hamma jarima maydonchasidan tashqarida turadi). Shuning uchun
      to'qnashuv, "halaqit" va takroriy faul bo'lmaydi.
   2) Bir faul ortidan darrov yangi faul chaqirilmaydi (kamida 8 soniya tanaffus).
   3) Zarbadan oldin zarba beruvchi tayyorlanadi: to'pga qaraydi, darvozani ko'rsatadi,
      chuqur nafas oladi, oyoqlarini silkitadi. Penaltida darvozabon ham kutib turadi.
      Tayyorlanish vaqtida (3.5 s) hamma kutadi, keyin zarba beraverasiz.
   4) Zarba tayyorlanayotganda (banner turganda) ham raqib va boshqalar zarba beruvchiga yopishib turmaydi.
   - index.html da ENG OXIRGI qatorlardan biri (bigfield.js dan keyin) ulanadi.
   - Xato bo'lsa, o'yin eskicha ishlayveradi.
   ============================================================ */
(function(){
  var RING=9.15,PREP=3.5,GAP=8000;
  var P=null,E=null,lastFoul=-1e9;

  function ok(p){return p&&p.userData&&p.userData.armL&&p.visible;}
  function wrap(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
  function rig(u){
    u.armL.rotation.set(0,0,.1);u.armR.rotation.set(0,0,-.1);
    u.upper.rotation.set(0,0,0);u.headG.rotation.set(0,0,0);
    u.legL.rotation.x=0;u.legR.rotation.x=0;
  }
  function now(){return (window.performance||Date).now();}

  /* ---------- zarba boshlanishi ---------- */
  var _sp=setPiece;
  setPiece=function(kind,team){
    var r=_sp.apply(this,arguments);
    try{
      P=null;E=null;
      if(kind==='free'||kind==='pen'){
        var tk=(team==='home')?controlled:spTaker;
        P={kind:kind,team:team,x:ball.position.x,z:ball.position.z,t0:now(),taker:tk};
        if(ok(tk)){
          E={t:0,p:tk,x0:tk.position.x,z0:tk.position.z,kind:kind,
             gk:(team==='home'?awayPlayers:homePlayers).filter(function(q){return q.userData&&q.userData.role==='gk';})[0]};
        }
        freezeT=Math.max(freezeT,PREP);
        // jabrlangan futbolchi to'p ustida emas, yonida yotadi va o'zi turadi
        var vic=arguments[6];
        if(ok(vic)&&vic!==tk){
          var sx=P.x>0?-1:1;
          vic.position.x=Math.max(-32,Math.min(32,P.x+sx*2.4));
          vic.rotation.x=0;
          var vu=vic.userData;vu.fallDur=PREP;vu.fallT=PREP;vu.fallDir=1;
        }
      }
    }catch(e){console.warn('fairplay setPiece',e);}
    return r;
  };

  var _fc=foulCall;
  foulCall=function(){
    if(state!=='play')return;
    if(P||now()-lastFoul<GAP)return;      // zarba oldidan yoki yaqinda faul bo'lgan
    lastFoul=now();
    return _fc.apply(this,arguments);
  };

  function protectOver(){
    if(!P)return true;
    if(state!=='play'&&state!=='setp')return true;
    if(state==='play'){
      var d=Math.hypot(ball.position.x-P.x,ball.position.z-P.z);
      if(d>1.8)return true;
      if(now()-P.t0>20000)return true;
    }
    return false;
  }

  /* ---------- raqibni uzoqroq tutish ---------- */
  function keepAway(){
    if(!P||(state!=='play'&&state!=='setp'))return;
    var sg=Math.sign(P.z)||1,spot={x:P.x,z:P.z};
    var all=homePlayers.concat(awayPlayers);
    all.forEach(function(p){
      if(!ok(p)||p===P.taker||p.userData.role==='gk')return;
      var u=p.userData;
      if(P.kind==='free'){
        if(u.team!==P.team){
          var dx=p.position.x-spot.x,dz=p.position.z-spot.z,d=Math.hypot(dx,dz)||.01;
          if(d<RING){p.position.x=spot.x+dx/d*RING;p.position.z=spot.z+dz/d*RING;}
        }
      }else{
        // penalti: hamma jarima maydonchasidan va 9.15 yoydan tashqarida
        if(Math.abs(p.position.x)<22&&p.position.z*sg>34.8)p.position.z=sg*34.8;
        var ex=p.position.x-spot.x,ez=p.position.z-spot.z,e=Math.hypot(ex,ez)||.01;
        if(e<RING){p.position.x=spot.x+ex/e*RING;p.position.z=spot.z+ez/e*RING;}
      }
      // hech kim zarba beruvchiga yopishib turmasin
      if(P.taker&&p!==P.taker){
        var tx=p.position.x-P.taker.position.x,tz=p.position.z-P.taker.position.z,td=Math.hypot(tx,tz)||.01;
        if(td<1.7&&!(p.userData.fallT>0)){p.position.x=P.taker.position.x+tx/td*1.7;p.position.z=P.taker.position.z+tz/td*1.7;}
      }
      p.position.x=Math.max(-33,Math.min(33,p.position.x));
      p.position.z=Math.max(-52,Math.min(52,p.position.z));
    });
  }

  var _ug=updateGame;
  updateGame=function(dt){
    try{
      if(P&&protectOver()){P=null;}
      if(P&&state==='play')foulCD=Math.max(foulCD,1);   // collision.js faul chaqirmasin
      if(now()-lastFoul<GAP)foulCD=Math.max(foulCD,1);
    }catch(e){}
    var r=_ug.apply(this,arguments);
    try{keepAway();}catch(e){}
    return r;
  };

  /* ---------- tayyorlanish emotsiyasi ---------- */
  function finish(){
    if(!E)return;
    try{if(ok(E.p))rig(E.p.userData);if(E.gk&&ok(E.gk)){rig(E.gk.userData);}}catch(e){}
    E=null;
  }
  function pose(dt){
    var p=E.p,u=p.userData,t=E.t,gz=(P&&P.team==='home')?52.5:-52.5;
    rig(u);
    var ball_=Math.atan2(-(ball.position.x-p.position.x),-(ball.position.z-p.position.z));
    var goal_=Math.atan2(-(0-p.position.x),-(gz-p.position.z));
    var look=wrap(goal_-ball_);
    if(t<.9){                           // to'pga qaraydi
      u.upper.rotation.x=-.18;u.headG.rotation.x=.45;
    }else if(t<1.9){                    // darvozani ko'rsatadi
      var k=Math.min(1,(t-.9)/.3);
      u.headG.rotation.y=-look*.7*k;u.headG.rotation.x=.05;
      u.armR.rotation.set(1.55*k,0,-.12);u.armL.rotation.set(.0,0,.2);
      u.upper.rotation.x=-.05;
    }else if(t<2.8){                    // chuqur nafas, qo'llar belda
      var b=Math.sin((t-1.9)/.9*Math.PI);
      u.armL.rotation.set(0,0,.9);u.armR.rotation.set(0,0,-.9);
      u.upper.rotation.x=.08*b-.04;u.headG.rotation.x=-.25*b;
    }else{                              // oyoqlarini silkitadi va tayyor turadi
      var s=Math.sin((t-2.8)*16)*.3*Math.max(0,1-(t-2.8)/.8);
      u.legL.rotation.x=s;u.legR.rotation.x=-s;
      u.upper.rotation.x=-.2;u.headG.rotation.x=.35;
      u.armL.rotation.set(.3,0,.5);u.armR.rotation.set(.3,0,-.5);
    }
    // penalti: darvozabon kutadi
    var g=E.gk;
    if(E.kind==='pen'&&g&&ok(g)&&state==='setp'){
      var gu=g.userData;rig(gu);
      var w=Math.sin(t*5);
      gu.armL.rotation.set(0,0,1.25);gu.armR.rotation.set(0,0,-1.25);
      gu.legL.rotation.x=w*.4;gu.legR.rotation.x=-w*.4;
      gu.upper.rotation.x=-.1;
      g.position.x=Math.max(-3.5,Math.min(3.5,Math.sin(t*2.2)*.9));
    }
  }
  var _ap=animatePlayers;
  animatePlayers=function(dt){
    var r=_ap.apply(this,arguments);
    try{
      if(!(dt>0)||!E)return r;
      if(state!=='setp'&&state!=='play'){finish();return r;}
      if(!ok(E.p)){finish();return r;}
      // o'yinchi harakat qilsa / zarbaga tayyorlansa — tugaydi
      if(state==='play'){
        var moved=Math.hypot(E.p.position.x-E.x0,E.p.position.z-E.z0)>.25;
        var stick=(typeof joy!=='undefined')&&Math.hypot(joy.x||0,joy.y||0)>.25;
        var chg=(typeof charge!=='undefined')&&charge>0;
        if(moved||stick||chg||!P||E.p.userData.kickT>0){finish();return r;}
      }
      E.t+=dt;
      pose(dt);
    }catch(e){if(!window.__fpErr){window.__fpErr=e;console.warn('fairplay',e);}}
    return r;
  };
  var _bt=buildTeams;
  buildTeams=function(){P=null;E=null;return _bt.apply(this,arguments);};
  window.FOFairPlay={on:true};
})();
