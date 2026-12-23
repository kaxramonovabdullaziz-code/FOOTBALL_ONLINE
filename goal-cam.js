/* ============================================================
   goal-cam.js — GOL SEVINCHI KAMERASI
   Kamera futbolchini juda yaqin ko'rsatmaydi.
   Futbolchi va atrofidagi jamoadoshlar ko'rinadi.
   ============================================================ */
(function(){
  if(typeof followCamera!=='function')return;

  var css=document.createElement('style');
  css.textContent=
    'body.cine::before,body.cine::after{content:"";position:fixed;left:0;right:0;height:9%;background:#000;z-index:6;pointer-events:none}'+
    'body.cine::before{top:0}body.cine::after{bottom:0}'+
    'body.cine #controls,body.cine #radar,body.cine #banner,body.cine #plTri,body.cine #plTag{visibility:hidden !important}';
  document.head.appendChild(css);

  var _follow=followCamera;
  var baseFov=0,wantPos=null,wantLook=null,wantFov=0,lastCelebId=null,fwd=null;
  var V=function(x,y,z){return new THREE.Vector3(x,y,z);};

  function leaveCine(){
    document.body.classList.remove('cine');
    if(baseFov&&Math.abs(camera.fov-baseFov)>.01){
      camera.fov=baseFov;
      camera.updateProjectionMatrix();
    }
    wantPos=null;
    wantLook=null;
    fwd=null;
    lastCelebId=null;
  }

  followCamera=function(dt){
    var C=(typeof celeb!=='undefined')?celeb:null;
    var cine=!!(C&&state==='goal'&&C.p);

    if(!cine){
      if(document.body.classList.contains('cine'))leaveCine();
      return _follow(dt);
    }

    try{
      if(!baseFov)baseFov=camera.fov;
      document.body.classList.add('cine');

      var p=C.p,t=C.t,P=p.position;
      var ax=-Math.sin(p.rotation.y);
      var az=-Math.cos(p.rotation.y);
      var fx,fz;

      if(t<1.7||C.kind==='run'){
        fx=ax;fz=az;
      }else{
        fx=-1;fz=0;
      }

      if(!fwd)fwd=V(fx,0,fz);
      fwd.x+=(fx-fwd.x)*Math.min(1,dt*5);
      fwd.z+=(fz-fwd.z)*Math.min(1,dt*5);

      var len=Math.hypot(fwd.x,fwd.z)||1;
      var f=V(fwd.x/len,0,fwd.z/len);
      var r=V(-f.z,0,f.x);

      var pos,look,fov;

      // 1. Futbolchi yugurib keladi — uzoqroq kamera
      if(t<1.4){
        pos=V(
          P.x+f.x*10+r.x*4,
          3.2,
          P.z+f.z*10+r.z*4
        );
        look=V(P.x,P.y+1.5,P.z);
        fov=48;

      // 2. Sevinch — yuz va tana to'liqroq ko'rinadi
      }else if(t<2.7){
        var o=Math.min(1,(t-1.4)/1.3)*.4;
        var cx=Math.cos(o),sx=Math.sin(o);
        var dx=f.x*cx+r.x*sx;
        var dz=f.z*cx+r.z*sx;

        pos=V(
          P.x+dx*7,
          P.y+3.5,
          P.z+dz*7
        );
        look=V(P.x,P.y+1.5,P.z);
        fov=45;

      // 3. Orqadan — futbolchi va jamoadoshlar ko'rinadi
      }else{
        var o2=Math.min(1,(t-2.7)/1.7)*.35;
        var c2=Math.cos(o2),s2=Math.sin(o2);
        var bx=-f.x*c2+r.x*s2;
        var bz=-f.z*c2+r.z*s2;

        pos=V(
          P.x+bx*9,
          P.y+5.5,
          P.z+bz*9
        );
        look=V(P.x,P.y+1.8,P.z);
        fov=48;
      }

      pos.y=Math.max(1.5,pos.y);

      if(!wantPos||lastCelebId!==C){
        wantPos=pos.clone();
        wantLook=look.clone();
        wantFov=fov;
        lastCelebId=C;
        camera.position.copy(pos);
      }

      var k=1-Math.exp(-dt*4);
      wantPos.lerp(pos,k);
      wantLook.lerp(look,Math.min(1,k*1.4));
      wantFov+=(fov-wantFov)*k;

      camera.position.copy(wantPos);
      camera.lookAt(wantLook);

      if(Math.abs(camera.fov-wantFov)>.05){
        camera.fov=wantFov;
        camera.updateProjectionMatrix();
      }

      if(typeof updateTags==='function')updateTags();

    }catch(e){
      console.error('goal-cam',e);
      leaveCine();
      return _follow(dt);
    }
  };
})();
