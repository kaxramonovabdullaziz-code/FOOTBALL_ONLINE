/* ============================================================
   orbit-intro.js — O'YIN BOSHIDA STADION ATROFIDA KAMERA AYLANISHI (3 soniya)
   Dron kadri uslubida: baland joydan stadion atrofida aylanadi, keyin
   odatdagi umumiy ko'rinishga silliq o'tadi. Shundan so'ng futbolchilar
   tunneldan chiqadi.
   Eng oxirida ulanadi (lighting.js dan keyin). Xato bo'lsa, o'yin eski holida ishlaydi.
   "O'TKAZISH" tugmasi aylanishni ham o'tkazib yuboradi.
   Sozlash: pastdagi DUR (soniya), SWEEP (aylanish burchagi), R0/H0 (boshlang'ich
   masofa va balandlik).
   ============================================================ */
(function(){
  if(typeof startIntro!=='function'||typeof introStep!=='function'||typeof updateGame!=='function'||typeof THREE==='undefined'){
    console.warn('orbit-intro.js: game.js topilmadi');
    return;
  }
  var DUR=3.0;          // aylanish vaqti (soniya)
  var SWEEP=2.2;        // aylanish burchagi (radian, 2.2 = taxminan 126 daraja)
  var R0=175;           // boshlang'ich masofa stadion markazidan
  var H0=70;            // boshlang'ich balandlik

  var O=null;
  function sm(x){x=x<0?0:(x>1?1:x);return x*x*(3-2*x);}
  function lerp(a,b,t){return a+(b-a)*t;}
  function cine(on){
    try{document.body.classList[on?'add':'remove']('cine');}catch(e){}
  }
  function endOrbit(){
    if(!O)return;
    O=null;
    cine(false);
  }

  // o'yin boshlanganda: odatdagi umumiy kamera joyini yodda saqlaymiz (aylanish shu yerda tugaydi)
  var _si=startIntro;
  startIntro=function(){
    _si.apply(this,arguments);
    try{
      if(state!=='intro'||!camera)return;
      previewCam();
      camera.updateMatrixWorld(true);
      var E=camera.position.clone();
      var dir=new THREE.Vector3();camera.getWorldDirection(dir);
      var look=new THREE.Vector3(0,10,0);
      if(dir.y<-.05){                                  // kamera qaragan nuqta (yer sathidan 10 birlik balandlikda)
        var t=(10-E.y)/dir.y;
        look=E.clone().add(dir.clone().multiplyScalar(t));
      }
      var r1=Math.hypot(E.x,E.z);
      O={t:0,E:E,look:look,r1:r1,a1:Math.atan2(E.z,E.x),y1:E.y,
         r0:Math.max(r1*.8,R0),h0:Math.min(E.y,H0)};
      if(O.r0>r1*1.1)O.r0=Math.min(O.r0,r1*1.1);
      cine(true);
    }catch(e){O=null;console.error('orbit start',e);}
  };

  // aylanish paytida futbolchilar tunneldan chiqmaydi
  var _is=introStep;
  introStep=function(dt){
    if(O)return;
    _is(dt);
  };

  // "O'TKAZISH" bosilsa aylanish ham tugaydi
  if(typeof finishIntro==='function'){
    var _fi=finishIntro;
    finishIntro=function(){endOrbit();_fi.apply(this,arguments);};
  }
  if(typeof cancelIntro==='function'){
    var _ci=cancelIntro;
    cancelIntro=function(){endOrbit();_ci.apply(this,arguments);};
  }

  // har kadrda kamerani aylantirish (boshqa hamma skriptlardan KEYIN, shuning uchun oxirgi so'z bizniki)
  var _ug=updateGame;
  updateGame=function(dt){
    _ug(dt);
    if(!O)return;
    try{
      if(!matchActive||state!=='intro'){endOrbit();return;}
      if(matchPaused)return;
      O.t+=dt;
      var u=sm(O.t/DUR);
      var ang=O.a1-(1-u)*SWEEP;
      var r=lerp(O.r0,O.r1,u),y=lerp(O.h0,O.y1,u);
      camera.position.set(Math.cos(ang)*r,y,Math.sin(ang)*r);
      camera.lookAt(lerp(0,O.look.x,u),lerp(8,O.look.y,u),lerp(0,O.look.z,u));
      if(O.t>=DUR){
        camera.position.copy(O.E);
        camera.lookAt(O.look);
        endOrbit();
      }
    }catch(e){console.error('orbit',e);endOrbit();}
  };
  console.log('orbit-intro.js yuklandi');
})();
