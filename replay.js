// replay.js — GOL REPREYI: gol bo'lgach oxirgi ~6 soniya sekin va boshqa burchakdan qayta ko'rsatiladi
(function(){
  var KEEP=6.2, buf=[], acc=0, replaying=false, done=false, R=null, sgn=1;
  var V=function(x,y,z){return new THREE.Vector3(x,y,z);};
  var camPos=null,camLook=null,baseFov=0;

  var css=document.createElement('style');
  css.textContent='#rpTag{position:fixed;left:14px;top:12%;z-index:9;background:#d4161c;color:#fff;font:bold 15px Arial;padding:5px 12px;border-radius:6px;display:none;letter-spacing:2px}'+
  '#rpTag.on{display:block;animation:rpb 1s infinite}@keyframes rpb{50%{opacity:.55}}'+
  '#rpSkip{position:fixed;right:16px;bottom:14%;z-index:9;background:rgba(0,0,0,.65);color:#fff;border:1px solid #edc45c;font:bold 13px Arial;padding:9px 14px;border-radius:8px;display:none}'+
  '#rpSkip.on{display:block}';
  document.head.appendChild(css);
  var tag=document.createElement('div');tag.id='rpTag';tag.textContent='🔁 REPREY';
  var skip=document.createElement('button');skip.id='rpSkip';skip.textContent='O‘TKAZIB YUBORISH ▶▶';
  function mount(){if(!tag.parentNode&&document.body){document.body.appendChild(tag);document.body.appendChild(skip);}}
  mount();document.addEventListener('DOMContentLoaded',mount);
  skip.onclick=function(){stop();};

  function actors(){return homeAll.concat(awayAll);}
  function snap(){
    var A=actors(),n=A.length,f=new Float32Array(4+n*12+3);
    var k=0;
    f[k++]=ball.position.x;f[k++]=ball.position.y;f[k++]=ball.position.z;f[k++]=0;
    for(var i=0;i<n;i++){
      var g=A[i],u=g.userData;
      f[k++]=g.position.x;f[k++]=g.position.y;f[k++]=g.position.z;f[k++]=g.rotation.y;f[k++]=g.rotation.x;
      f[k++]=u.legL?u.legL.rotation.x:0;f[k++]=u.legR?u.legR.rotation.x:0;
      f[k++]=u.armL?u.armL.rotation.x:0;f[k++]=u.armR?u.armR.rotation.x:0;
      f[k++]=u.armL?u.armL.rotation.z:0;f[k++]=u.armR?u.armR.rotation.z:0;
      f[k++]=g.visible?1:0;
    }
    if(typeof referee!=='undefined'&&referee){f[k++]=referee.position.x;f[k++]=referee.position.z;f[k++]=referee.rotation.y;}
    return f;
  }
  function apply(f){
    var A=actors(),n=A.length,k=4;
    ball.position.set(f[0],f[1],f[2]);
    for(var i=0;i<n;i++){
      var g=A[i],u=g.userData;
      g.position.set(f[k],f[k+1],f[k+2]);g.rotation.y=f[k+3];g.rotation.x=f[k+4];
      if(u.legL){u.legL.rotation.x=f[k+5];u.legR.rotation.x=f[k+6];u.armL.rotation.x=f[k+7];u.armR.rotation.x=f[k+8];u.armL.rotation.z=f[k+9];u.armR.rotation.z=f[k+10];}
      g.visible=f[k+11]>.5;k+=12;
    }
    if(typeof referee!=='undefined'&&referee){referee.position.x=f[k];referee.position.z=f[k+1];referee.rotation.y=f[k+2];}
  }
  function lerpFrame(a,b,w){
    var o=new Float32Array(a.length);
    for(var i=0;i<a.length;i++)o[i]=a[i]+(b[i]-a[i])*w;
    // ko'rinish bayrog'i va burilish (yaqin burchaklar farqi katta bo'lmaydi)
    return o;
  }
  function start(){
    if(buf.length<20)return false;
    R={frames:buf.slice(),t:0};
    R.T=R.frames[R.frames.length-1].t-R.frames[0].t;
    R.speed=1;
    var last=R.frames[R.frames.length-1].f;
    sgn=last[2]>=0?1:-1;
    replaying=true;done=false;camPos=null;camLook=null;
    try{hideBanner();}catch(e){}
    document.body.classList.add('cine');
    tag.classList.add('on');skip.classList.add('on');
    freezeT=1e9;
    return true;
  }
  function stop(){
    if(!replaying)return;
    replaying=false;done=true;R=null;
    tag.classList.remove('on');skip.classList.remove('on');
    document.body.classList.remove('cine');
    if(baseFov){camera.fov=baseFov;camera.updateProjectionMatrix();}
    freezeT=0;
  }

  var _ap=animatePlayers;
  animatePlayers=function(dt){
    _ap.apply(this,arguments);
    try{
      if(dt<=0)return;
      if(replaying&&R){
        R.t+=dt*R.speed*(R.t>R.T-1.2?.6:1);
        if(R.t>=R.T+.4){stop();return;}
        var tt=R.frames[0].t+Math.min(R.t,R.T),fr=R.frames,i=0;
        while(i<fr.length-2&&fr[i+1].t<tt)i++;
        var a=fr[i],b=fr[Math.min(i+1,fr.length-1)],w=b.t>a.t?Math.min(1,Math.max(0,(tt-a.t)/(b.t-a.t))):0;
        apply(lerpFrame(a.f,b.f,w));
        return;
      }
      if(state==='play'&&!matchPaused&&typeof ball!=='undefined'&&ball){
        acc+=dt;
        if(acc>=1/30){
          acc=0;
          var now=(buf.length?buf[buf.length-1].t:0)+1/30;
          buf.push({t:now,f:snap()});
          while(buf.length&&buf[buf.length-1].t-buf[0].t>KEEP)buf.shift();
        }
      }
    }catch(e){if(!window.__rpErr){window.__rpErr=e;console.warn('replay',e);}}
  };

  var _af=afterFreeze;
  afterFreeze=function(){
    try{
      var skipIt=(typeof onlineMatch!=='undefined'&&onlineMatch);
      if(state==='goal'&&!done&&!replaying&&!skipIt&&start())return;
    }catch(e){console.warn('replay start',e);}
    done=false;
    return _af.apply(this,arguments);
  };

  var _fc=followCamera;
  followCamera=function(dt){
    if(!replaying||!R)return _fc.apply(this,arguments);
    try{
      if(!baseFov)baseFov=camera.fov;
      var bx=ball.position.x,bz=ball.position.z,by=ball.position.y;
      var left=R.T-R.t,p,l=V(bx,Math.max(.8,by),bz),fov=50;
      if(left>2.4){
        p=V(bx-26,8.5,bz-sgn*5);fov=46;
      }else{
        p=V(bx*.5,2.6,sgn*60);l=V(bx,1.4,bz);fov=60;
      }
      if(!camPos){camPos=p.clone();camLook=l.clone();}
      var k=1-Math.exp(-dt*3);
      camPos.lerp(p,k);camLook.lerp(l,1-Math.exp(-dt*6));
      camera.position.copy(camPos);camera.lookAt(camLook);
      if(Math.abs(camera.fov-fov)>.05){camera.fov+=(fov-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}
    }catch(e){if(!window.__rpErr){window.__rpErr=e;console.warn('replay cam',e);}}
  };

  var _bt=buildTeams;
  buildTeams=function(){buf=[];replaying=false;done=false;R=null;tag.classList.remove('on');skip.classList.remove('on');return _bt.apply(this,arguments);};
  window.FOReplay={active:function(){return replaying;},skip:stop};
})();
