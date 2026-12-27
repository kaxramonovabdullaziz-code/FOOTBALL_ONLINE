// setpieces.js — burchak zarbasida tortishuv, shtraf devori, qizil kartadan keyin maydondan chiqish
(function(){
  var lastS='',T=0,wall=[],pairs=[],taker=null,ghosts=[];
  function wrap(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
  function face(p,tx,tz,dt,k){var a=Math.atan2(-(tx-p.position.x),-(tz-p.position.z));p.rotation.y+=wrap(a-p.rotation.y)*Math.min(1,dt*(k||10));}
  function rig(u){u.armL.rotation.set(0,0,.1);u.armR.rotation.set(0,0,-.1);u.upper.rotation.set(0,0,0);u.headG.rotation.set(0,0,0);}
  function walkTo(p,tx,tz,sp,dt){
    var dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz);
    if(d<.05)return true;var m=Math.min(d,sp*dt);p.position.x+=dx/d*m;p.position.z+=dz/d*m;face(p,tx,tz,dt,8);return d-m<.05;
  }
  function ok(p){return p&&p.userData&&p.userData.armL&&p.visible;}

  function begin(){
    wall=[];pairs=[];taker=null;T=0;
    var kind=spKind,team=spTeam;
    var bx=ball.position.x,bz=ball.position.z;
    var att=team==='home'?homePlayers:awayPlayers,def=team==='home'?awayPlayers:homePlayers;
    var goalZ=team==='home'?52.5:-52.5;
    taker=(team==='home')?controlled:spTaker;
    if(kind==='free'){
      var dg=Math.hypot(bx,goalZ-bz);
      if(dg<38&&dg>14){
        var ux=-bx/dg,uz=(goalZ-bz)/dg;           // to'p -> darvoza yo'nalishi (x ni markazga)
        var gx=0-bx,gz=goalZ-bz,gl=Math.hypot(gx,gz);ux=gx/gl;uz=gz/gl;
        var cand=def.filter(function(p){return p.userData.role!=='gk';}).sort(function(a,b){
          return Math.hypot(a.position.x-bx,a.position.z-bz)-Math.hypot(b.position.x-bx,b.position.z-bz);}).slice(0,4);
        cand.forEach(function(p,i){
          var off=(i-1.5)*.85;
          p.position.set(bx+ux*9.4-uz*off,0,bz+uz*9.4+ux*off);
          p.userData.lx=undefined;wall.push(p);
        });
      }
    }
    if(kind==='corner'){
      var sg=Math.sign(goalZ);
      var ins=att.filter(function(p){return p!==taker&&p.userData.role!=='gk'&&Math.abs(p.position.x)<20&&p.position.z*sg>34;});
      ins.sort(function(a,b){return Math.abs(a.position.x)-Math.abs(b.position.x);});
      var used={};
      ins.slice(0,3).forEach(function(a){
        var best=null,bd=99;
        def.forEach(function(d){if(used[d.userData.idx+d.userData.team]||d.userData.role==='gk')return;var dd=Math.hypot(d.position.x-a.position.x,d.position.z-a.position.z);if(dd<bd){bd=dd;best=d;}});
        if(best&&bd<14){used[best.userData.idx+best.userData.team]=1;pairs.push({a:a,b:best,ph:Math.random()*6});}
      });
    }
  }
  function step(dt){
    T+=dt;
    var bx=ball.position.x,bz=ball.position.z;
    wall.forEach(function(p){if(!ok(p))return;rig(p.userData);face(p,bx,bz,dt,14);
      p.userData.armL.rotation.set(.55,0,.55);p.userData.armR.rotation.set(.55,0,-.55);});
    pairs.forEach(function(r){
      var A=r.a,B=r.b;if(!ok(A)||!ok(B))return;
      face(A,B.position.x,B.position.z,dt,12);face(B,A.position.x,A.position.z,dt,12);
      var dx=A.position.x-B.position.x,dz=A.position.z-B.position.z,d=Math.hypot(dx,dz)||1;
      if(d>1.1)walkTo(B,A.position.x,A.position.z,4,dt);
      var j=Math.sin(T*14+r.ph)*.04;A.position.x+=j;B.position.z-=j;
      var ua=A.userData,ub=B.userData;rig(ua);rig(ub);
      ua.armL.rotation.set(1.15,0,.25);ua.armR.rotation.set(1.0,0,-.3);
      ub.armL.rotation.set(1.1,0,.3);ub.armR.rotation.set(1.2,0,-.2);
      ua.upper.rotation.x=-.12;ub.upper.rotation.x=-.12;
    });
    if(taker&&ok(taker)&&spKind==='corner'&&T<1.6){
      var u=taker.userData;u.armR.rotation.set(0,0,2.6+Math.sin(T*8)*.15);
    }
  }
  function release(){
    wall.concat(pairs.map(function(r){return r.a;}),pairs.map(function(r){return r.b;}),taker?[taker]:[]).forEach(function(p){if(ok(p))rig(p.userData);});
    wall=[];pairs=[];taker=null;
  }

  // ---- qizil karta: maydondan chiqish ----
  function stepGhost(h,dt){
    var g=h.g,u=g.userData;h.t+=dt;
    rig(u);
    var sw;
    if(h.t<1.2){
      u.armL.rotation.set(.5,0,-1.3);u.armR.rotation.set(.5,0,1.3);u.headG.rotation.y=Math.sin(h.t*7)*.5;
      face(g,h.fx,h.fz,dt,6);
      return;
    }
    var done=walkTo(g,38.5,h.tz,2.8,dt);
    h.ph+=dt*6;sw=Math.sin(h.ph)*.5;
    u.legL.rotation.x=sw;u.legR.rotation.x=-sw;
    u.armR.rotation.set(2.5,0,-.4);u.armL.rotation.set(-sw*.6,0,.1);
    u.headG.rotation.x=.45;u.upper.rotation.x=-.1;
    if(done||g.position.x>38){h.dead=true;scene.remove(g);}
  }
  window.__spGhosts=function(){return ghosts;};
  var _so=sendOff;
  sendOff=function(p){
    var info=null;
    try{
      var u=p.userData;
      if(u&&u.style&&u.legL)info={x:p.position.x,z:p.position.z,style:u.style,name:u.pname,sc:p.scale.clone(),ry:p.rotation.y};
    }catch(e){}
    var r=_so.apply(this,arguments);
    try{
      if(info){
        var g=createPlayer(info.x,info.z,info.style);g.position.set(info.x,0,info.z);g.rotation.y=info.ry;g.visible=true;
        if(info.name)try{addName(g,info.name);}catch(e){}
        ghosts.push({g:g,t:0,ph:0,fx:ball.position.x,fz:ball.position.z,tz:(Math.random()-.5)*4});
      }
    }catch(e){console.warn('sendOff ghost',e);}
    return r;
  };

  var _ap=animatePlayers;
  animatePlayers=function(dt){
    _ap.apply(this,arguments);
    try{
      if(dt<=0)return;
      if(state!==lastS){
        if(state==='setp')begin();
        else if(lastS==='setp')release();
        lastS=state;
      }
      if(state==='setp')step(dt);
      for(var i=ghosts.length-1;i>=0;i--){stepGhost(ghosts[i],dt);if(ghosts[i].dead)ghosts.splice(i,1);}
    }catch(e){if(!window.__spErr){window.__spErr=e;console.warn('setpieces',e);}}
  };
  var _bt=buildTeams;
  buildTeams=function(){wall=[];pairs=[];taker=null;lastS='';ghosts.forEach(function(h){try{scene.remove(h.g);}catch(e){}});ghosts=[];return _bt.apply(this,arguments);};
})();
