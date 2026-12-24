/* ============================================================
   custom.js — admin.html da saqlangan va players-custom.json dagi
   futbolchi sozlamalarini o'yinga qo'llaydi:
   forma ranglari, soch, teri, bo'y, semizlik, gol sevinchi / videodan olingan harakat.
   Ulanish: kits.js DAN KEYIN (index.html da). Xato bo'lsa o'yin o'zgarishsiz ishlaydi.
   ============================================================ */
(function(){
  var KEY='fo_custom';
  var REMOTE={players:{},clips:{}};
  function loc(){try{return JSON.parse(localStorage.getItem(KEY))||{players:{},clips:{}};}catch(e){return {players:{},clips:{}};}}
  var D={players:{},clips:{}};
  function merge(){
    var l=loc();
    D={players:Object.assign({},REMOTE.players,l.players||{}),clips:Object.assign({},REMOTE.clips,l.clips||{})};
  }
  merge();
  try{
    fetch('players-custom.json?t='+Math.floor(Date.now()/600000))
      .then(function(r){return r.ok?r.json():null;})
      .then(function(j){if(j){REMOTE={players:j.players||{},clips:j.clips||{}};merge();}})
      .catch(function(){});
  }catch(e){}
  window.addEventListener('storage',merge);

  var FIELDS=['kit','accent','shorts','socks','boot','hair','hairStyle','skin','height','build'];
  function patchOf(c){
    var p={};
    FIELDS.forEach(function(k){if(c[k]!==undefined&&c[k]!==null&&c[k]!=='')p[k]=c[k];});
    if(p.kit!==undefined){p.pat=0;p.stripe=0;p.shoulder=0;p.sleeve=0;}
    return p;
  }
  window.FOCustom={
    data:function(){return D;},
    reload:merge,
    patchOf:patchOf,
    setClips:function(c){D.clips=c;}
  };

  // 1) futbolchi ko'rinishi: ism bo'yicha (o'yin tarkibi buildLineup dan olinadi)
  if(typeof buildLineup==='function'){
    var _bl=buildLineup;
    buildLineup=function(){var r=_bl.apply(this,arguments);window.__lastLU=r;return r;};
  }
  if(typeof styleFor==='function'){
    var _sf=styleFor;
    styleFor=function(i,team,num){
      var s=_sf(i,team,num);
      try{
        // soch xilma-xilligi: 12 xil uslub (admin panelda tanlanmagan futbolchilar uchun)
        s=Object.assign({},s,{hairStyle:(i*7+(team==='home'?3:5)+(num||0))%12});
      }catch(e){}
      try{
        if(team==='home'&&window.__lastLU&&window.__lastLU[i]){
          var nm=window.__lastLU[i][0],c=D.players[nm];
          if(c){s=Object.assign({},s,patchOf(c));}
        }
      }catch(e){}
      return s;
    };
  }
  if(typeof addName==='function'){
    var _an=addName;
    addName=function(g,txt){_an(g,txt);try{g.userData.pname=txt;}catch(e){}};
  }

  // 2) gol sevinchi: tanlangan harakat yoki video klip
  if(typeof celebStart==='function'){
    var _cs=celebStart;
    celebStart=function(){
      var r=_cs.apply(this,arguments);
      try{
        if(celeb&&celeb.p){
          var u=celeb.p.userData,c=D.players[u.pname];
          u.clipId=null;
          if(c&&c.celeb){
            if(c.celeb.indexOf('clip:')===0){
              var id=c.celeb.slice(5);
              if(D.clips[id]){u.clipId=id;celeb.kind='clip';}
            }else celeb.kind=c.celeb;
          }
        }
      }catch(e){}
      return r;
    };
  }
  // klipni futbolchining bo'g'inlariga qo'llash (blocky: qo'l, oyoq, tana)
  function applyClip(p,u,s,cl){
    var n=cl.frames.length;if(!n)return;
    var f=(s*cl.fps)%n,i0=Math.floor(f),i1=(i0+1)%n,w=f-i0,A=cl.frames[i0],B=cl.frames[i1],K=cl.keys,v={};
    for(var i=0;i<K.length;i++)v[K[i]]=A[i]+(B[i]-A[i])*w;
    u.armL.rotation.set(v.alx||0,0,v.alz||0);
    u.armR.rotation.set(v.arx||0,0,v.arz||0);
    u.legL.rotation.set(v.ltx||0,0,v.ltz||0);
    u.legR.rotation.set(v.rtx||0,0,v.rtz||0);
    u.upper.rotation.set(v.cx||0,0,v.cz||0);
    p.position.y=Math.max(0,Math.min(1.6,(v.jy||0)));
  }
  window.FOCustom.applyClip=applyClip;
  if(typeof emotePose==='function'){
    var _ep=emotePose;
    emotePose=function(p,u,C){
      _ep(p,u,C);
      try{
        if(p===C.p&&C.kind==='clip'&&u.clipId&&C.t>=1.3){
          var cl=D.clips[u.clipId];
          if(cl)applyClip(p,u,C.t-1.3,cl);
        }
      }catch(e){}
    };
  }
})();
