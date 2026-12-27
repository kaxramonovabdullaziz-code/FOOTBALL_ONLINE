// cams.js — qo'shimcha kameralar: burchak zarbasi, shtraf/penalti kamerasi, hakam kamerasi, yuqori kamera
// Tugma: 🎥 (kamera rejimi: AVTO → HAKAM → YUQORI). AVTO: oddiy TV kamera + burchak/shtraf zarbasida maxsus kamera.
(function(){
  if(typeof followCamera!=='function')return;
  var _prev=followCamera;
  var mode=0, MODES=['AVTO','HAKAM','YUQORI'];
  var V=function(x,y,z){return new THREE.Vector3(x,y,z);};
  var pos=null, look=null, active=false, rel=0, tAct=0, blend=0, base=0, fromQ=null, fromP=null, lastKey='';
  var _q=new THREE.Quaternion(), _m=new THREE.Matrix4();

  function setFov(f){
    if(!base)base=camera.fov;
    if(Math.abs(camera.fov-f)>.05){camera.fov=f;camera.updateProjectionMatrix();}
  }
  function endCam(){
    active=false;
  }
  function desired(){
    var bx=ball.position.x,bz=ball.position.z;
    var team=spTeam,goalZ=team==='home'?52.5:-52.5;
    if(spKind==='corner'){
      var sx=Math.sign(bx)||1,sz=Math.sign(bz)||1;
      var k=Math.min(1,tAct/3);
      return {p:V(bx+sx*(6-k*1.2),2.4-k*.3,bz+sz*(4.5-k*1)),l:V(sx*-4,2.6,bz-sz*7),f:58};
    }
    if(spKind==='free'||spKind==='pen'){
      var dx=0-bx,dz=goalZ-bz,d=Math.hypot(dx,dz)||1;
      if(d>46&&spKind==='free')return null;
      var back=spKind==='pen'?10:8.5;
      var ux=dx/d,uz=dz/d,k2=Math.min(1,tAct/3);
      return {p:V(bx-ux*(back-k2*1.5)+uz*1.2,2.5,bz-uz*(back-k2*1.5)-ux*1.2),l:V(0,1.8,goalZ),f:52};
    }
    return null;
  }
  function refCam(dt){
    if(typeof referee==='undefined'||!referee)return false;
    var r=referee;r.visible=false;
    var hx=r.position.x,hz=r.position.z;
    var p=V(hx,1.85,hz);
    var tgt=V(ball.position.x,1.2,ball.position.z);
    if(!look)look=tgt.clone();else look.lerp(tgt,1-Math.exp(-dt*4));
    camera.position.copy(p);camera.lookAt(look);
    setFov(68);
    return true;
  }
  function topCam(dt){
    var cx=camLook?camLook.x:ball.position.x*.6,cz=camLook?camLook.z:ball.position.z;
    var p=V(cx,70,cz-14),l=V(cx,0,cz);
    if(!pos)pos=p.clone();else pos.lerp(p,1-Math.exp(-dt*3));
    camera.position.copy(pos);camera.lookAt(l);setFov(50);
  }

  followCamera=function(dt){
    try{
      var m=mode;
      if(typeof referee!=='undefined'&&referee&&(m!==1||state==='goal')&&!referee.visible&&state!=='intro'&&state!=='start'&&homePlayers.length)referee.visible=true;
      if(typeof state!=='undefined'&&state!=='intro'&&typeof ball!=='undefined'&&ball){
        if(m===1&&state!=='goal'){if(refCam(dt)){try{updateTags();}catch(e){}return;}}
        if(m===2&&state!=='goal'){_prev(dt);topCam(dt);return;}
        if(m===0){
          var sp=(state==='setp')&&(spKind==='corner'||spKind==='free'||spKind==='pen');
          if(sp){
            var key=spKind+'|'+spTeam+'|'+Math.round(ball.position.x)+'|'+Math.round(ball.position.z);
            if(key!==lastKey){lastKey=key;active=true;rel=0;tAct=0;pos=null;look=null;}
          }
          if(active){
            tAct+=dt;
            var inPlay=(state==='play');
            if(!sp&&!inPlay)endCam();
            if(inPlay){
              var bs=Math.hypot(bv.x,bv.z);
              if(bs>3)rel+=dt;
              if(rel>.9||tAct>9)endCam();
            }
            var D=desired();
            if(!D)endCam();
            if(active&&D){
              _prev(dt);                                    // oddiy kamera (qaytish uchun)
              if(blend<1){blend=Math.min(1,blend+dt*2.5);}
              if(!pos){pos=camera.position.clone();look=D.l.clone();}
              var k=1-Math.exp(-dt*4);
              pos.lerp(D.p,k);look.lerp(D.l,k);
              camera.position.copy(pos);camera.lookAt(look);setFov(D.f);
              return;
            }
          }
          if(!active&&base&&Math.abs(camera.fov-base)>.05){
            camera.fov+=(base-camera.fov)*Math.min(1,dt*6);camera.updateProjectionMatrix();
          }
          blend=0;
        }
      }
    }catch(e){if(!window.__camErr){window.__camErr=e;console.warn('cams',e);}}
    if(base&&mode!==1&&Math.abs(camera.fov-base)>.05&&!active){camera.fov=base;camera.updateProjectionMatrix();}
    _prev(dt);
  };

  function btn(){
    if(document.getElementById('camBtn'))return;
    var hb=document.querySelectorAll('.hud-btn');if(!hb.length)return;
    var pb=hb[hb.length-1];
    var b=document.createElement('button');b.type='button';b.id='camBtn';b.className='hud-btn';b.textContent='🎥';
    b.onclick=function(){
      mode=(mode+1)%3;pos=null;look=null;active=false;
      if(mode!==1&&typeof referee!=='undefined'&&referee)referee.visible=true;
      if(typeof showBanner==='function'){try{showBanner('KAMERA: '+MODES[mode],'');setTimeout(function(){try{hideBanner();}catch(e){}},900);}catch(e){}}
      if(mode===0&&base){camera.fov=base;camera.updateProjectionMatrix();}
    };
    pb.parentNode.insertBefore(b,pb);
  }
  btn();document.addEventListener('DOMContentLoaded',btn);
  window.FOCams={mode:function(m){mode=m;pos=null;look=null;active=false;}};
})();
