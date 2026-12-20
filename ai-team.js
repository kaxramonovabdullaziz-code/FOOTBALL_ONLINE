/* ============================================================
   ai-team.js — hamma futbolchilar harakatlanadi (jamoaviy o'yin)
   - to'p yuqoriga ketganda himoyachilar, yarim himoyachilar va hujumchilar
     birgalikda oldinga siljiydi, to'p yo'qolganda birga orqaga qaytadi
   - to'p o'zimizda bo'lsa jamoa kengayadi, hujumchilar to'siq orqasiga yuguradi
   - to'p raqibda bo'lsa jamoa siqiladi, 3 ta futbolchi to'pga bosim o'tkazadi
   - hamma biroz o'rnida "tebranib" turadi (qotib qolmaydi)
   game.js ga tegmaydi, uning updateTeams va formTarget funksiyalarini almashtiradi.
   ============================================================ */
(function(){
  if(typeof updateTeams!=='function'||typeof formTarget!=='function')return;

  function clamp(v,a,b){return v<a?a:(v>b?b:v);}

  // ---------- Jamoa tuzilishi: har bir futbolchining kerakli joyi ----------
  function myForm(p){
    var u=p.userData, s=(u.team==='home')?1:-1;
    var T=performance.now()/1000, ph=(u.idx||0)*1.7+(s>0?0:.9);
    var rb=ball.position.z*s;                         // to'pning "hujum yo'nalishi" bo'yicha joyi
    var prog=clamp((rb+52.5)/105,0,1);
    var poss=(lastTeam===u.team);
    var role=u.role;
    var base=u.bz*s;                                  // o'z yarim maydonida (manfiy)
    var shift,lo,hi;
    if(role==='def'){shift=prog*34+(poss?5:0);lo=rb-28;hi=rb+16;}
    else if(role==='mid'){shift=prog*42+(poss?8:0);lo=rb-22;hi=rb+18;}
    else{shift=prog*46+(poss?10:-3);lo=rb-16;hi=rb+24;}
    var r=base+shift+Math.cos(T*.55+ph)*2.4;
    if(role==='fwd'&&poss)r+=5*(.5+.5*Math.sin(T*.6+ph));   // to'siq orqasiga yugurish
    r=clamp(r,lo,hi);
    r=clamp(r,-46,role==='def'?30:46);
    var x=u.bx*(poss?1.15:.8)+ball.position.x*(poss?.15:.4)+Math.sin(T*.7+ph)*2.2;
    x=clamp(x,-30,30);
    return [x,r*s];
  }
  var _prev=formTarget;
  formTarget=function(p){
    var t=_prev(p);
    // controls.js: tanlangan jamoadosh to'pga bosim qilsa, o'sha holat o'zgarmaydi
    if(t[0]===ball.position.x&&t[1]===ball.position.z)return t;
    return myForm(p);
  };

  // ---------- Jamoalarni boshqarish ----------
  updateTeams=function(dt){
    aiLock=Math.max(0,aiLock-dt);
    aiTackleCD=Math.max(0,aiTackleCD-dt);
    foulCD=Math.max(0,foulCD-dt);
    offFree=Math.max(0,offFree-dt);
    noSwitchT=Math.max(0,noSwitchT-dt);
    var bx=ball.position.x, bz=ball.position.z;
    var spA=[5.2,6.3,7.4][difficulty];
    var nA=nearestTo(awayPlayers,bx,bz,null);
    var aiCan=nA.p&&nA.d<2.2&&ball.position.y<1.6&&aiLock<=0&&(ballDist()>=2.2||kickLock>0);
    var chase1=nA.p;
    var chase2=nearestTo(awayPlayers,bx,bz,chase1).p;
    var chase3=null;
    if(lastTeam==='home'){                // raqibda to'p bo'lsa, uchinchi futbolchi ham yopadi
      var c3=nearestTo(awayPlayers,bx,bz,chase1);
      var tmp=awayPlayers.filter(function(g){return g!==chase1&&g!==chase2&&g.userData.role!=='gk';});
      chase3=nearestTo(tmp,bx,bz,null).p;
    }

    function go(p,tx,tz,base,dt2){
      var d=Math.hypot(tx-p.position.x,tz-p.position.z);
      moveTo(p,tx,tz,base*(.85+Math.min(.6,d/28)),dt2);   // uzoqda bo'lsa tezroq yetib boradi
    }

    awayPlayers.forEach(function(p){
      if(p.userData.fallT>0)return;
      if(p.userData.role==='gk'){keeper(p,dt);return;}
      if(aiCan&&p===chase1){aiCarry(p,dt,[5.4,6.6,7.8][difficulty]);return;}
      if(p===chase1){moveTo(p,bx,bz,spA+.8,dt);return;}
      if(p===chase2){moveTo(p,bx,Math.min(48,bz+4),spA,dt);return;}
      if(p===chase3){go(p,bx*.6,Math.min(46,bz+9),spA,dt);return;}
      var t=formTarget(p);
      go(p,t[0],t[1],spA,dt);
    });

    if(referee)moveTo(referee,clamp(bx+9,-28,28),clamp(bz-7,-46,46),5.5,dt);

    // o'z jamoadoshlar (AI boshqaradi)
    var far=ballDist()>6;
    var hc1=far?nearestTo(homePlayers,bx,bz,controlled).p:null;
    var hc2=null;
    if(far&&lastTeam==='away'){
      var rest=homePlayers.filter(function(g){return g!==controlled&&g!==hc1&&g.userData.role!=='gk';});
      hc2=nearestTo(rest,bx,bz,null).p;
    }
    homePlayers.forEach(function(p){
      if(p===controlled)return;
      if(p.userData.fallT>0)return;
      if(p.userData.role==='gk'){keeper(p,dt);return;}
      if(p===hc1){moveTo(p,bx,bz,7.2,dt);return;}
      if(p===hc2){go(p,bx*.7,clamp(bz-8,-46,46),6.4,dt);return;}
      var t=formTarget(p);
      go(p,t[0],t[1],6.4,dt);
    });

    // bir-biriga kirib ketmaslik
    var all=homePlayers.concat(awayPlayers);
    for(var i=0;i<all.length;i++){
      for(var j=i+1;j<all.length;j++){
        var a=all[i],b=all[j];
        var dx=a.position.x-b.position.x,dz=a.position.z-b.position.z;
        var d=Math.hypot(dx,dz);
        if(d<1.4&&d>.001){
          var push=(1.4-d)/2,nx=dx/d,nz=dz/d;
          if(a!==controlled){a.position.x+=nx*push;a.position.z+=nz*push;}
          if(b!==controlled){b.position.x-=nx*push;b.position.z-=nz*push;}
        }
      }
    }
  };
})();
