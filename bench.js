// bench.js — texnik zona: zaxira o'rindiqlari, murabbiylar, almashtirish animatsiyasi
(function(){
  var SX=35.3, SEATY=.5, NSEAT=9, ZC={home:-15,away:15};
  var objs=[], members=[], coaches=[], ghosts=[], prevH=0, prevA=0, T=0, evT={home:0,away:0,hk:'',ak:''}, built=false;
  function rnd(a){return a[Math.floor(Math.random()*a.length)];}
  function wrap(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
  function clamp(v,a,b){return v<a?a:v>b?b:v;}

  function clear(){
    objs.forEach(function(o){try{scene.remove(o);}catch(e){}});
    objs=[];members=[];coaches=[];ghosts=[];built=false;
  }
  function addObj(o){scene.add(o);objs.push(o);}
  function hideBlob(g,v){g.children.forEach(function(c){if(c.geometry&&c.geometry.type==='CircleGeometry')c.visible=v;});}

  function styleForBench(idx,team,card){
    var L=window.__lastLU, fake=null, st;
    if(team==='home'&&L&&card){fake=L.slice();fake[5]=card;window.__lastLU=fake;}
    try{st=styleFor(5,team,card?card[3]:20+idx);}finally{if(fake)window.__lastLU=L;}
    st=Object.assign({},st);
    if(team==='away'){st.skin=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0x6b4423][(idx*2+1)%5];st.hairStyle=[0,1,3,0,4,1,0,5,1][idx%9];}
    st.glove=0;
    return st;
  }
  function suitStyle(team){
    var c=team==='home'?0x1b2538:0x2d2d33;
    return {kit:c,accent:0xffffff,shorts:0x14161c,socks:0x14161c,boot:0x0a0a0a,skin:team==='home'?0xe0ac69:0xf1c27d,
      hair:team==='home'?0x777777:0x2b1b10,num:'',numColor:c,stripe:0,pattern:'v',sleeve:0,glove:0,hairStyle:team==='home'?8:1};
  }
  function make(x,z,st,face){
    var g=createPlayer(x,0,st);g.position.set(x,0,z);g.rotation.y=face;g.visible=true;return g;
  }
  function benchFurniture(zc){
    var grp=new THREE.Group();
    var seat=new THREE.Mesh(new THREE.BoxGeometry(.8,.12,NSEAT*1.1+.8),new THREE.MeshStandardMaterial({color:0x2a2f3a}));
    seat.position.set(SX,SEATY-.08,zc);grp.add(seat);
    var back=new THREE.Mesh(new THREE.BoxGeometry(.12,1.0,NSEAT*1.1+.8),new THREE.MeshStandardMaterial({color:0x1c2029}));
    back.position.set(SX+.62,SEATY+.45,zc);grp.add(back);
    var leg=new THREE.Mesh(new THREE.BoxGeometry(.5,.4,NSEAT*1.1+.6),new THREE.MeshStandardMaterial({color:0x111111}));
    leg.position.set(SX,.2,zc);grp.add(leg);
    return grp;
  }
  function build(){
    clear();
    if(typeof homePlayers==='undefined'||!homePlayers.length)return;
    var hb=[];
    try{
      var ros=getClubRoster()||[],names={};
      (window.__lastLU||[]).forEach(function(c){if(c)names[c[0]]=1;});
      hb=ros.filter(function(c){return c&&!names[c[0]];}).sort(function(a,b){return (b[2]||0)-(a[2]||0);}).slice(0,14).slice(0,NSEAT);
    }catch(e){}
    ['home','away'].forEach(function(team){
      var zc=ZC[team];
      addObj(benchFurniture(zc));
      for(var i=0;i<NSEAT;i++){
        var card=team==='home'?hb[i]:null;
        if(team==='home'&&!card)continue;
        var z=zc-(NSEAT-1)*.55+i*1.1;
        var g=make(SX,z,styleForBench(i,team,card),Math.PI/2);
        if(card){try{addName(g,card[0]);}catch(e){}}
        addObj(g);
        members.push({g:g,team:team,sx:SX,sz:z,name:card?card[0]:'',s:0,mode:'sit',t:0,ph:Math.random()*6,idle:3+Math.random()*6,idleK:'',idleT:0,look:0,out:false});
      }
      var cg=make(SX-.9,zc,suitStyle(team),Math.PI/2);addObj(cg);
      coaches.push({g:cg,team:team,z:zc,tz:zc,wait:1,gest:'',gt:0,gnext:2,mode:'',mt:0,ph:Math.random()*6,sp:0,lz:zc,hold:0,ox:SX-.9});
    });
    built=true;
  }

  function ballLook(g){
    try{
      var dx=ball.position.x-g.position.x,dz=ball.position.z-g.position.z;
      return clamp(wrap(Math.atan2(-dx,-dz)-g.rotation.y),-1.1,1.1);
    }catch(e){return 0;}
  }
  function resetRig(u){
    u.armL.rotation.set(0,0,.1);u.armR.rotation.set(0,0,-.1);
    u.legL.rotation.set(0,0,0);u.legR.rotation.set(0,0,0);
    u.upper.rotation.set(0,0,0);u.headG.rotation.set(0,0,0);
  }

  // ---- o'tiruvchi zaxira ----
  function stepMember(m,dt){
    var g=m.g,u=g.userData;if(!u.armL)return;
    if(m.out){g.visible=false;return;}
    var cheer=evT[m.team]>0&&evT['k'+m.team]==='cheer';
    var sad=evT[m.team]>0&&evT['k'+m.team]==='sad';
    var tgt=cheer?1:0;
    m.s+=(tgt-m.s)*Math.min(1,dt*7);
    m.t+=dt;
    resetRig(u);
    var s=m.s;
    g.position.y=-.52*(1-s)+(cheer?Math.abs(Math.sin(m.t*9+m.ph))*.2*s:0);
    u.legL.rotation.x=1.45*(1-s);u.legR.rotation.x=1.45*(1-s);
    hideBlob(g,s>.5);
    var look=ballLook(g);
    u.headG.rotation.y+=(look-u.headG.rotation.y);
    if(cheer){
      var w=Math.sin(m.t*10+m.ph)*.25;
      u.armL.rotation.set(0,0,-2.7+w);u.armR.rotation.set(0,0,2.7-w);
      u.headG.rotation.x=-.25;
    }else if(sad){
      u.armL.rotation.set(2.6,0,.45);u.armR.rotation.set(2.6,0,-.45);
      u.upper.rotation.x=-.3;u.headG.rotation.x=.45;
    }else{
      u.armL.rotation.set(.9,0,.15);u.armR.rotation.set(.9,0,-.15);
      m.idle-=dt;
      if(m.idle<=0){m.idleK=rnd(['clap','lean','point','rest']);m.idleT=1.6;m.idle=4+Math.random()*7;}
      if(m.idleT>0){
        m.idleT-=dt;var q=Math.sin(m.t*12);
        if(m.idleK==='clap'){u.armL.rotation.set(1.5,0,-.1+q*.1);u.armR.rotation.set(1.5,0,.1-q*.1);u.armL.rotation.x=1.5+q*.15;}
        else if(m.idleK==='lean'){u.upper.rotation.x=-.28;u.armL.rotation.set(1.1,0,.3);u.armR.rotation.set(1.1,0,-.3);}
        else if(m.idleK==='point'){u.armR.rotation.set(1.6,0,-.2);}
      }
    }
  }

  // ---- murabbiy ----
  function stepCoach(c,dt){
    var g=c.g,u=g.userData;if(!u.armL)return;
    c.t=(c.t||0)+dt;
    var cheer=evT[c.team]>0&&evT['k'+c.team]==='cheer';
    var sad=evT[c.team]>0&&evT['k'+c.team]==='sad';
    if(c.meetOn){
      var home=c.team==='home', mz=(home?-1:1)*.8, mdz=mz-c.z, mmv=clamp(mdz,-2.2*dt,2.2*dt);
      c.z+=mmv;g.position.z=c.z;
      c.ox+=(33.8-c.ox)*Math.min(1,dt*1.5);g.position.x=c.ox;g.position.y=0;
      resetRig(u);
      c.ph+=Math.abs(mmv)*1.6;var msw=Math.sin(c.ph)*(Math.abs(mmv)>0?1:0)*.5;
      u.legL.rotation.x=msw;u.legR.rotation.x=-msw;
      if(Math.abs(mdz)>.08){g.rotation.y+=wrap((mmv>0?Math.PI:0)-g.rotation.y)*Math.min(1,dt*6);}
      else{g.rotation.y+=wrap((home?Math.PI:0)-g.rotation.y)*Math.min(1,dt*8);
        var q2=Math.sin(c.t*9);u.armR.rotation.set(1.5+q2*.12,0,-.15);u.armL.rotation.set(.5,0,.1);u.headG.rotation.x=.12;}
      return;
    }
    g.rotation.y+=wrap(Math.PI/2-g.rotation.y)*Math.min(1,dt*6);
    // yurish
    c.wait-=dt;
    if(c.mode==='greet'){
      // ghost bilan ko'rishish: to'xtab turadi
    }else if(c.wait<=0&&Math.abs(c.z-c.tz)<.1){
      c.tz=ZC[c.team]+(Math.random()-.5)*8;c.wait=2+Math.random()*4;
    }
    var dz=c.tz-c.z,mv=clamp(dz,-1.4*dt,1.4*dt);
    if(c.mode==='greet')mv=0;
    c.z+=mv;g.position.z=c.z;g.position.x=c.ox;
    var sp=Math.abs(mv)/Math.max(dt,1e-4);
    c.sp+=(Math.min(1,sp/1.4)-c.sp)*Math.min(1,dt*8);
    c.ph+=sp*dt*1.6;
    resetRig(u);
    var sw=Math.sin(c.ph)*c.sp*.5;
    u.legL.rotation.x=sw;u.legR.rotation.x=-sw;
    u.armL.rotation.x=-sw*.7;u.armR.rotation.x=sw*.7;
    // qarash va burilish
    var look=ballLook(g);
    u.headG.rotation.y+=(look-u.headG.rotation.y)*Math.min(1,dt*6);
    g.position.y=0;
    c.gnext-=dt;
    if(c.mode==='greet'){
      c.mt-=dt;
      var k=Math.min(1,(1.4-c.mt)*3);
      u.armR.rotation.set(1.5*k,0,-.15);u.armL.rotation.set(.6*k,0,.1);
      u.upper.rotation.x=-.12*k;
      if(c.mt<=0)c.mode='';
      return;
    }
    if(cheer){
      var j=Math.abs(Math.sin(c.t*8));
      g.position.y=j*.28;
      u.armL.rotation.set(0,0,-2.7);u.armR.rotation.set(1.2+Math.sin(c.t*14)*.5,0,2.4);
      u.headG.rotation.x=-.2;return;
    }
    if(sad){
      u.armL.rotation.set(2.6,0,.45);u.armR.rotation.set(2.6,0,-.45);
      u.upper.rotation.x=-.2;u.headG.rotation.x=.3;
      u.headG.rotation.y+=Math.sin(c.t*5)*.35;return;
    }
    if(c.gnext<=0&&!c.gest){
      c.gest=rnd(['point','wide','clap','hands','call']);c.gt=1.8;c.gnext=3+Math.random()*6;
    }
    if(c.gest){
      c.gt-=dt;var q=Math.sin(c.t*11);
      if(c.gest==='point'){u.armR.rotation.set(1.6,0,-.25);u.armL.rotation.set(.3,0,.3);}
      else if(c.gest==='wide'){u.armL.rotation.set(.4,0,-1.35);u.armR.rotation.set(.4,0,1.35);u.upper.rotation.x=-.08;}
      else if(c.gest==='clap'){u.armL.rotation.set(1.5+q*.1,0,-.1);u.armR.rotation.set(1.5-q*.1,0,.1);}
      else if(c.gest==='hands'){u.armL.rotation.set(2.5,0,.4);u.armR.rotation.set(2.5,0,-.4);u.headG.rotation.x=.2;}
      else if(c.gest==='call'){u.armR.rotation.set(0,0,2.4+q*.15);u.armL.rotation.set(.8,0,.2);}
      if(c.gt<=0)c.gest='';
    }
  }

  // ---- almashtirilgan futbolchi (arvoh): maydondan chiqadi ----
  function startGhost(info){
    var side='home',z0=info.pos.z,x0=info.pos.x;
    var g=createPlayer(x0,z0,info.style);g.position.set(x0,0,z0);g.visible=true;scene.add(g);
    if(info.oldName)try{addName(g,info.oldName);}catch(e){}
    var c=coaches[0];
    var slot=null;
    members.forEach(function(m){if(m.team==='home'&&m.name===info.inName){slot=m;m.out=true;}});
    var spot=slot?{x:slot.sx,z:slot.sz}:{x:SX,z:ZC.home};
    ghosts.push({g:g,stage:0,t:0,ph:0,sp:0,spot:spot,slot:slot,old:info.oldName,style:info.style});
  }
  function stepGhost(h,dt){
    var g=h.g,u=g.userData,c=coaches[0];
    if(!u.armL)return;
    h.t+=dt;
    var tx,tz,speed=3.4,done=false;
    if(h.stage===0){tx=SX-1.6;tz=c.z+1.2;}
    else if(h.stage===1){tx=g.position.x;tz=g.position.z;speed=0;}
    else{tx=h.spot.x-.3;tz=h.spot.z;speed=2.6;}
    var dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
    var mvd=Math.min(d,speed*dt);
    if(d>.05){g.position.x+=dx/d*mvd;g.position.z+=dz/d*mvd;
      var ty=Math.atan2(-dx,-dz);g.rotation.y+=wrap(ty-g.rotation.y)*Math.min(1,dt*8);}
    h.sp+=(Math.min(1,mvd/dt/3)-h.sp)*Math.min(1,dt*8);
    h.ph+=mvd*1.4;
    resetRig(u);
    var sw=Math.sin(h.ph)*h.sp*.7;
    u.legL.rotation.x=sw;u.legR.rotation.x=-sw;
    var q=Math.sin(h.t*12);
    if(h.stage===0){
      u.armL.rotation.set(0,0,-2.6+q*.2);u.armR.rotation.set(0,0,2.6-q*.2);u.headG.rotation.x=.15;
      if(d<.3){h.stage=1;h.t=0;c.mode='greet';c.mt=1.4;c.tz=c.z;
        g.rotation.y=Math.PI/2*-1; }
    }else if(h.stage===1){
      var k=Math.min(1,h.t*3);
      g.rotation.y+=wrap(-Math.PI/2-g.rotation.y)*Math.min(1,dt*8);
      u.armL.rotation.set(.6*k,0,.1);u.armR.rotation.set(1.5*k,0,-.15);u.headG.rotation.x=.3;
      if(h.t>1.4){h.stage=2;h.t=0;}
    }else{
      u.armL.rotation.set(1.0,0,.2);u.armR.rotation.set(1.0,0,-.2);u.headG.rotation.x=.35;
      if(d<.2){
        // o'tiradi
        scene.remove(g);
        h.dead=true;
        if(h.slot){
          var m=h.slot;m.out=false;m.s=0;m.name=h.old||'';
          reskin(m.g,h.style);
          if(h.old)try{addName(m.g,h.old);}catch(e){}
          m.g.visible=true;
        }
      }
    }
  }

  function reskin(g,style){
    var n=createPlayer(0,0,style);scene.remove(n);
    while(g.children.length)g.remove(g.children[0]);
    while(n.children.length)g.add(n.children[0]);
    var u=g.userData,nu=n.userData;
    ['legL','legR','armL','armR','upper','headG','numColor','style','blocky'].forEach(function(k){u[k]=nu[k];});
    g.scale.copy(n.scale);
  }

  // o'yin chaqiruvi
  var api={
    meet:function(on){coaches.forEach(function(c){c.meetOn=!!on;if(!on)c.ox=SX-.9;});},
    entry:function(){return {x:SX-1.4,z:ZC.home};},
    onSub:function(info){
      if(!built)return;
      startGhost(info);
    }
  };
  api.clear=function(){clear();};
  window.FOBench=api;

  var _ap=animatePlayers;
  animatePlayers=function(dt){
    _ap.apply(this,arguments);
    try{
      if(!built||dt<=0)return;
      if(typeof homeScore!=='undefined'){
        if(homeScore>prevH){evT.home=4;evT.khome='cheer';evT.away=4;evT.kaway='sad';}
        if(awayScore>prevA){evT.away=4;evT.kaway='cheer';evT.home=4;evT.khome='sad';}
        prevH=homeScore;prevA=awayScore;
      }
      evT.home=Math.max(0,evT.home-dt);evT.away=Math.max(0,evT.away-dt);
      members.forEach(function(m){stepMember(m,dt);});
      coaches.forEach(function(c){stepCoach(c,dt);});
      for(var i=ghosts.length-1;i>=0;i--){stepGhost(ghosts[i],dt);if(ghosts[i].dead)ghosts.splice(i,1);}
    }catch(e){if(!window.__benchErr){window.__benchErr=e;console.warn('bench',e);}}
  };

  var _bt=buildTeams;
  buildTeams=function(){
    var r=_bt.apply(this,arguments);
    try{build();prevH=0;prevA=0;evT.home=0;evT.away=0;}catch(e){console.warn('bench build',e);}
    return r;
  };
})();
