/* ============================================================
   tv-cam.js — o'yin kamerasi: baland va keng "TV" ko'rinish
   followCamera ni o'raydi. Gol kamerasi (goal-cam.js) ga tegmaydi.
   Sozlash: pastdagi CAM raqamlarini o'zgartiring.
   ============================================================ */
(function(){
  if(typeof followCamera!=='function')return;
  var CAM={h:22,back:40,look:-3,ahead:3.5,fov:0}; // balandlik, uzoqlik, qarash, oldinga
  var _prev=followCamera,ax=0;
  followCamera=function(dt){
    _prev(dt);
    try{
      if(typeof celeb!=='undefined'&&celeb&&typeof state!=='undefined'&&state==='goal')return;
      if(typeof camLook==='undefined'||!camLook)return;
      // to'p yo'nalishi bo'yicha biroz oldinga qarash (silliq)
      var bz=(typeof bv!=='undefined'&&bv)?bv.z:0;
      ax+=((Math.max(-1,Math.min(1,bz/18)))*CAM.ahead-ax)*Math.min(1,dt*1.5);
      var x=camLook.x*.9, z=camLook.z+ax;
      camera.position.set(-CAM.back+x,CAM.h,z-6);
      camera.lookAt(CAM.look+x,0,z+4);
    }catch(e){}
  };
})();
