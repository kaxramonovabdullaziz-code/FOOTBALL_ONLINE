/* ============================================================
   realplay.js — futbolchilar HAQIQIYROQ: kamroq urishish, yiqilish va o'rnidan turish
   1) Raqib futbolchilar bir-birini "aylanib o'tadi" (yumshoq itarish), shuning uchun
      ular kamroq to'qnashadi va kamroq faul bo'ladi. Faul orasi kamida 18 soniya.
   2) Yiqilish: qoqilib yiqiladi -> yerda oyog'ini ushlab aylanadi -> qo'li bilan tayanib
      o'tiradi -> tizzasiga tayanib turadi -> chang qoqib, oyog'ini silkitadi.
   - index.html da ENG OXIRGI qatorlardan biri (stadiumpitch.js dan keyin) ulanadi.
   - Xato bo'lsa, o'yin eskicha ishlayveradi. O'chirish: qatorni olib tashlash.
   ============================================================ */
(function(){
  var SEP=2.1,FOUL_CD=18;

  function ok(p){return p&&p.userData&&p.userData.armL&&p.visible;}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function lerp(a,b,t){return a+(b-a)*clamp(t,0,1);}
  function down(p){return p.userData&&p.userData.fallT>0;}

  /* ---------- 1) bir-birini aylanib o'tish ---------- */
  function separate(dt){
    if(state!=='play'||!(dt>0))return;
    var H=homePlayers,A=awayPlayers;
    for(var i=0;i<H.length;i++){
      var a=H[i];if(!ok(a)||a.userData.role==='gk'||down(a))continue;
      for(var j=0;j<A.length;j++){
        var b=A[j];if(!ok(b)||b.userData.role==='gk'||down(b))continue;
        var dx=a.position.x-b.position.x,dz=a.position.z-b.position.z,d=Math.hypot(dx,dz);
        if(d>=SEP||d<.001)continue;
        var push=(SEP-d)*Math.min(1,dt*7);
        var ux=dx/d,uz=dz/d;
        var ac=(a===controlled),bc=(b===controlled);
        if(ac&&bc)continue;
        // boshqariladigan o'yinchi itarilmaydi (tackle uchun), faqat AI chetga chiqadi
        if(ac){b.position.x-=ux*push;b.position.z-=uz*push;}
        else if(bc){a.position.x+=ux*push;a.position.z+=uz*push;}
        else{a.position.x+=ux*push*.5;a.position.z+=uz*push*.5;b.position.x-=ux*push*.5;b.position.z-=uz*push*.5;}
      }
    }
  }
  var _fc=foulCall;
  foulCall=function(){
    var r=_fc.apply(this,arguments);
    try{foulCD=Math.max(foulCD,FOUL_CD);}catch(e){}
    return r;
  };

  /* ---------- 2) yiqilish / turish animatsiyasi ---------- */
  function fallPose(p){
    var u=p.userData;if(!(u.fallT>0)||!u.fallDur||!u.legL)return;
    var T=u.fallDur,el=T-u.fallT,rem=u.fallT,dir=u.fallDir||1,ph=(u.ph||0);
    var t=el,lie=1.45*dir,GET=Math.min(1.05,T*.5);
    p.rotation.order='YXZ';
    var legL=u.legL.rotation,legR=u.legR.rotation,aL=u.armL.rotation,aR=u.armR.rotation;
    if(el<.35){                                   // qoqilib yiqiladi
      var k=el/.35;
      p.rotation.x=lie*k;p.position.y=Math.sin(k*Math.PI)*.35;
      aL.set(-1.6*k,0,.9*k);aR.set(-1.6*k,0,-.9*k);
      legL.x=.7*k;legR.x=-.5*k;u.upper.rotation.x=0;u.headG.rotation.x=-.3*k;
    }else if(rem>GET){                            // yerda: oyog'ini ushlab aylanadi
      var w=Math.sin((el-.35)*7);
      p.rotation.x=lie;p.rotation.z=w*.12;p.position.y=0;
      legL.x=-1.2+w*.25;legR.x=-.2-w*.3;
      aR.set(-1.25,0,-.2);aL.set(-.6+w*.3,0,.6);      // bir qo'li to'pig'ida
      u.upper.rotation.x=-.25;u.headG.rotation.x=.25;
    }else{                                        // o'rnidan turadi
      var g=1-rem/GET;                            // 0..1
      p.rotation.z=0;p.position.y=0;
      if(g<.4){                                   // qo'lga tayanib o'tiradi
        var a1=g/.4;
        p.rotation.x=lie*lerp(1,.45,a1);
        aL.set(-1.2*(1-a1)+.9*a1,0,.5);aR.set(-1.2*(1-a1)+.9*a1,0,-.5);
        legL.x=lerp(-1.2,-1.1,a1);legR.x=lerp(-.2,.7,a1);
        u.upper.rotation.x=-.3;
      }else if(g<.75){                            // tizzaga tayanib
        var a2=(g-.4)/.35;
        p.rotation.x=lie*lerp(.45,.12,a2);
        aL.set(.7,0,.25);aR.set(.7,0,-.25);
        legL.x=lerp(-1.1,-.3,a2);legR.x=lerp(.7,.1,a2);
        u.upper.rotation.x=lerp(-.3,.5,a2);
      }else{                                      // tik turib, chang qoqadi
        var a3=(g-.75)/.25;
        p.rotation.x=lie*lerp(.12,0,a3);
        var s=Math.sin(g*40)*.35*(1-a3);
        legL.x=s;legR.x=-s;
        aL.set(.5*(1-a3)+Math.sin(g*30)*.3,0,.3);aR.set(.5*(1-a3)-Math.sin(g*30)*.3,0,-.3);
        u.upper.rotation.x=lerp(.4,0,a3);
      }
      u.headG.rotation.x=.2;
    }
  }
  function everyone(){
    var l=[];[homePlayers,awayPlayers].forEach(function(a){(a||[]).forEach(function(p){l.push(p);});});return l;
  }

  var _ug=updateGame;
  updateGame=function(dt){
    var r=_ug.apply(this,arguments);
    try{separate(dt);everyone().forEach(function(p){if(ok(p)&&down(p))fallPose(p);});}catch(e){}
    return r;
  };
  var _ap=animatePlayers;
  animatePlayers=function(dt){
    var r=_ap.apply(this,arguments);
    try{everyone().forEach(function(p){if(ok(p)&&down(p))fallPose(p);});}catch(e){}
    return r;
  };
  window.FORealPlay={on:true};
})();
