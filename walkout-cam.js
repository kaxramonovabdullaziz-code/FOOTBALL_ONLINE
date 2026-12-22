/* ============================================================
   walkout-cam.js — o'yin boshida futbolchilar tunneldan chiqishi:
   1) tunnel oldidan kamera (futbolchilar kameraga qarab chiqadi)
   2) ikkala darvozabon yuzi yaqin planda
   3) ikki jamoa saf tortgani — keng ko'rinish
   game.js ning previewCam va followCamera funksiyalarini o'raydi.
   ============================================================ */
(function(){
  if(typeof previewCam!=='function'||typeof followCamera!=='function')return;
  var css=document.createElement('style');
  css.textContent=
    'body.wcine::before,body.wcine::after{content:"";position:fixed;left:0;right:0;height:9%;background:#000;z-index:6;pointer-events:none}'+
    'body.wcine::before{top:0}body.wcine::after{bottom:0}'+
    'body.wcine #controls,body.wcine #radar,body.wcine #banner,body.wcine #plTri,body.wcine #plTag{visibility:hidden !important}';
  document.head.appendChild(css);

  var _pc=previewCam,_fc=followCamera,active=false,baseFov=0;
  var LX=(typeof LINE_X!=='undefined')?LINE_X:27;
  function setFov(f){if(Math.abs(camera.fov-f)>.05){camera.fov=f;camera.updateProjectionMatrix();}}
  function leave(){
    if(!active)return;
    active=false;
    document.body.classList.remove('wcine');
    if(baseFov)setFov(baseFov);
  }
  function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}

  previewCam=function(){
    try{
      if(typeof intro!=='undefined'&&intro&&state==='intro'&&intro.phase===1){
        if(!active){active=true;baseFov=camera.fov;document.body.classList.add('wcine');}
        var t=intro.t,hp=homePlayers[0],ap=awayPlayers[0];
        if(t<3.2){                       // 1) tunnel oldidan
          var k=t/3.2;
          camera.position.set(LX-8+k*2.5,2.1,.8);
          camera.lookAt(LX+7,2.0,0);
          setFov(40);
        }else if(t<5.4){                 // 2) ikki darvozabon yuzi
          var k2=(t-3.2)/2.2;
          camera.position.set(LX-4.2+k2*.9,2.35,0);
          camera.lookAt(LX,2.3,0);
          setFov(30);
        }else{                           // 3) saf tortgan jamoalar
          var k3=ease((t-5.4)/3);
          camera.position.set(LX-10.5-k3*2.5,2.4+k3*.9,0);
          camera.lookAt(LX,1.8,0);
          setFov(54);
        }
        return;
      }
    }catch(e){}
    leave();_pc();
  };
  followCamera=function(dt){
    leave();
    return _fc(dt);
  };
})();
