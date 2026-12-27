// timebreak.js — taym/o'yin tugashida va qoidabuzarlikda futbolchilar emotsiyasi:
// tortishuv, turtish, quchoqlashish, qo'l olishish, muxlislarga qarsak, tunnelga ketish
(function(){
  var pairs=[], fouls=[], lastState='', T=0, tunnel=0;
  function wrap(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
  function rnd(n){return Math.random()*n;}
  function all(){return homePlayers.concat(awayPlayers);}
  function face(p,tx,tz,dt,k){
    var a=Math.atan2(-(tx-p.position.x),-(tz-p.position.z));
    p.rotation.y+=wrap(a-p.rotation.y)*Math.min(1,dt*(k||10));
  }
  function rig(u){
    u.armL.rotation.z=.1;u.armR.rotation.z=-.1;
    u.upper.rotation.set(0,0,0);u.headG.rotation.set(0,0,0);
  }
  function dist(a,b){return Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);}
  function walkTo(p,tx,tz,sp,dt){
    var dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz);
    if(d<.05)return true;
    var m=Math.min(d,sp*dt);p.position.x+=dx/d*m;p.position.z+=dz/d*m;
    face(p,tx,tz,dt,8);return d-m<.05;
  }

  // ---------- taym / o'yin tugashi ----------
  function begin(kind){
    pairs=[];T=0;tunnel=0;
    var hs=homePlayers.slice(),as=awayPlayers.slice(),used={};
    hs.sort(function(){return Math.random()-.5;});
    var res=[];
    hs.forEach(function(h){
      var best=null,bd=99;
      as.forEach(function(a,i){if(used[i])return;var d=dist(h,a);if(d<bd){bd=d;best=i;}});
      if(best!==null&&bd<30){used[best]=1;res.push({a:h,b:as[best]});}
      else res.push({a:h,b:null});
    });
    as.forEach(function(a,i){if(!used[i])res.push({a:a,b:null});});
    var nArg=kind==='end'?1:2, ai=0;
    res.forEach(function(r){
      if(!r.b){r.kind='solo';}
      else if(ai<nArg&&Math.random()<.6){r.kind='argue';ai++;}
      else{var x=Math.random();r.kind=x<.35?'hug':x<.7?'shake':'walk';}
      if(r.kind==='argue'&&ai===0)ai++;
      r.stage='meet';r.t=0;r.mt=0;
      if(r.b){r.mx=(r.a.position.x+r.b.position.x)/2;r.mz=(r.a.position.z+r.b.position.z)/2;
        var dx=r.b.position.x-r.a.position.x,dz=r.b.position.z-r.a.position.z,d=Math.hypot(dx,dz)||1;
        r.ux=dx/d;r.uz=dz/d;r.gap=r.kind==='argue'?.95:r.kind==='hug'?.65:1.05;}
      r.shoveT=.8+Math.random()*.5;
      pairs.push(r);
    });
    if(kind==='break')freezeT=Math.max(freezeT,7);
    pairs.kind=kind;
    try{if(kind==='end'&&window.FOBench)FOBench.meet(true);}catch(e){}
  }
  function mood(p,dt,kind){
    var u=p.userData;if(!u||!u.armL)return;
    var hw=homeScore>awayScore,aw=awayScore>homeScore,team=u.team;
    var win=(team==='home'&&hw)||(team==='away'&&aw),lose=(team==='home'&&aw)||(team==='away'&&hw);
    if(kind!=='end')return;
    if(win){var q=Math.sin(T*10+(u.idx||0));u.armL.rotation.set(0,0,-2.6+q*.2);u.armR.rotation.set(0,0,2.6-q*.2);u.headG.rotation.x=-.2;}
    else if(lose){u.headG.rotation.x=.45;u.upper.rotation.x=-.12;}
  }
  function stepPairs(dt){
    T+=dt;tunnel+=dt;
    var kind=pairs.kind;
    pairs.forEach(function(r){
      r.t+=dt;
      var ps=r.b?[r.a,r.b]:[r.a];
      if(r.stage==='meet'&&r.b){
        var ta=[r.mx-r.ux*r.gap/2,r.mz-r.uz*r.gap/2],tb=[r.mx+r.ux*r.gap/2,r.mz+r.uz*r.gap/2];
        var da=walkTo(r.a,ta[0],ta[1],3.4,dt),db=walkTo(r.b,tb[0],tb[1],3.4,dt);
        if((da&&db)||r.t>2.4){r.stage='act';r.t=0;}
        return;
      }
      if(r.stage==='meet'){r.stage='walk';r.t=0;}
      if(r.stage==='act'){
        var A=r.a,B=r.b,ua=A.userData,ub=B.userData;
        face(A,B.position.x,B.position.z,dt,12);face(B,A.position.x,A.position.z,dt,12);
        rig(ua);rig(ub);
        var s=Math.sin(r.t*10);
        if(r.kind==='argue'){
          ua.armR.rotation.set(1.2+.7*s,0,-.2);ua.armL.rotation.set(.6,0,-.9-.4*Math.sin(r.t*8));
          ub.armL.rotation.set(1.2-.7*s,0,.2);ub.armR.rotation.set(.6,0,.9+.4*Math.sin(r.t*8+2));
          ua.upper.rotation.x=-.2;ub.upper.rotation.x=-.15;
          ua.headG.rotation.y=Math.sin(r.t*7)*.4;ub.headG.rotation.y=Math.sin(r.t*6+1)*.4;
          if(r.t>r.shoveT&&r.t<r.shoveT+.5){
            ua.armL.rotation.set(1.6,0,-.1);ua.armR.rotation.set(1.6,0,.1);
            ub.upper.rotation.x=.35;
            B.position.x+=r.ux*dt*1.6;B.position.z+=r.uz*dt*1.6;
          }
        }else if(r.kind==='hug'){
          ua.armL.rotation.set(1.3,0,.55);ua.armR.rotation.set(1.3,0,-.55);
          ub.armL.rotation.set(1.3,0,.55);ub.armR.rotation.set(1.3,0,-.55);
          ua.headG.rotation.z=.15;ub.headG.rotation.z=-.15;
        }else{
          ua.armR.rotation.set(1.5+.12*s,0,-.15);ub.armR.rotation.set(1.5-.12*s,0,-.15);
          ua.headG.rotation.x=.15;ub.headG.rotation.x=.15;
        }
        if(r.t>(r.kind==='argue'?2.6:1.8)){r.stage='walk';r.t=0;rig(ua);rig(ub);}
        return;
      }
      // tunnelga yurish
      ps.forEach(function(p,i){
        var u=p.userData;if(!u.armL)return;
        var tz=((u.idx||0)-5)*.45+(u.team==='home'?-1.2:1.2);
        if(p.position.x<38.2)walkTo(p,38.5,tz,2.6,dt);
        mood(p,dt,kind);
      });
    });
    // hakam
    try{if(referee&&referee.userData.legL&&tunnel>1.5){walkTo(referee,38.5,2.5,2.4,dt);}}catch(e){}
  }

  // ---------- qoidabuzarlik tortishuvi ----------
  function startFoul(team,x,z,vic){
    fouls=[];
    var fl=null,bd=99;
    (team==='home'?homePlayers:awayPlayers).forEach(function(p){var d=Math.hypot(p.position.x-x,p.position.z-z);if(d<bd){bd=d;fl=p;}});
    if(!fl)return;
    var opp=(team==='home'?awayPlayers:homePlayers).slice().sort(function(a,b){return Math.hypot(a.position.x-x,a.position.z-z)-Math.hypot(b.position.x-x,b.position.z-z);});
    var mates=(team==='home'?homePlayers:awayPlayers).slice().sort(function(a,b){return Math.hypot(a.position.x-x,a.position.z-z)-Math.hypot(b.position.x-x,b.position.z-z);});
    var v=vic||opp[0];
    fouls.push({p:fl,q:v,k:'protest',t:0});
    fouls.push({p:v,q:fl,k:Math.random()<.5?'argue':'protest',t:0});
    if(opp[1]&&mates[1]&&opp[1]!==v&&mates[1]!==fl){
      fouls.push({p:opp[1],q:mates[1],k:'argue',t:0});
      fouls.push({p:mates[1],q:opp[1],k:'argue',t:0});
    }
    if(Math.random()<.35&&mates[2]&&opp[2])fouls.push({p:opp[2],q:null,k:'protest',t:0});
  }
  function stepFouls(dt){
    fouls.forEach(function(f){
      var p=f.p,u=p.userData;if(!u||!u.armL)return;
      f.t+=dt;
      if(f.q){
        var d=dist(p,f.q);
        if(f.k==='argue'&&d>1.3)walkTo(p,f.q.position.x,f.q.position.z,2.4,dt);
        else face(p,f.q.position.x,f.q.position.z,dt,10);
      }
      rig(u);
      var s=Math.sin(f.t*9+(u.idx||0));
      if(f.k==='argue'){
        u.armR.rotation.set(1.2+.7*s,0,-.2);u.armL.rotation.set(.6,0,-.9-.4*Math.sin(f.t*8));
        u.upper.rotation.x=-.18;u.headG.rotation.y=Math.sin(f.t*7)*.4;
      }else{
        u.armL.rotation.set(.5,0,-1.3);u.armR.rotation.set(.5,0,1.3);
        u.headG.rotation.y=Math.sin(f.t*5)*.45;
      }
    });
  }

  var _ap=animatePlayers;
  animatePlayers=function(dt){
    _ap.apply(this,arguments);
    try{
      if(dt<=0||typeof state==='undefined')return;
      if(state!==lastState){
        if(state==='break')begin('break');
        else if(state==='end')begin('end');
        else if(lastState==='break'||lastState==='end'){
          pairs.forEach(function(r){[r.a,r.b].forEach(function(p){if(p&&p.userData&&p.userData.armL)rig(p.userData);});});
          pairs=[];try{if(window.FOBench)FOBench.meet(false);}catch(e){}
        }
        if(lastState==='setp'&&state!=='setp'){fouls.forEach(function(f){if(f.p.userData&&f.p.userData.armL)rig(f.p.userData);});fouls=[];}
        lastState=state;
      }
      if(state==='break'||state==='end')stepPairs(dt);
      if(state==='setp'&&fouls.length)stepFouls(dt);
    }catch(e){if(!window.__tbErr){window.__tbErr=e;console.warn('timebreak',e);}}
  };

  if(typeof foulCall==='function'){
    var _fc=foulCall;
    foulCall=function(team,x,z,vic){
      var st=state;var r=_fc.apply(this,arguments);
      try{if(st==='play'&&state==='setp')startFoul(team,x,z,vic);}catch(e){}
      return r;
    };
  }
  if(typeof buildTeams==='function'){
    var _bt=buildTeams;
    buildTeams=function(){pairs=[];fouls=[];lastState='';return _bt.apply(this,arguments);};
  }
})();
