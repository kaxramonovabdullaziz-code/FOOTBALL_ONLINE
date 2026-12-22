/* ============================================================
   lighting.js — TABIIY YORUG'LIK VA SOYALAR
   game.js, players.js, human.js, rules.js DAN KEYIN ulanadi (eng oxirida).

   - Quyosh nuri tananing shakli va muskullarini ko'rsatadi (oldin hamma narsa yassi edi)
   - Futbolchilar va to'p maydonga HAQIQIY soya tashlaydi
   - Orqadan sovuq rangli nur futbolchilarni maysadan ajratib turadi
   - Sifat darajasi: YUQORI / O'RTA / PAST (soyasiz). Telefon sekin ishlasa,
     o'yin o'zi sifatni pasaytiradi. Sozlamalarda "YORUG'LIK" tugmasi paydo bo'ladi.
   - Xato bo'lsa, o'yin eski yorug'lik bilan ishlayveradi.
   Tezkor sozlash: pastdagi PRESET dagi raqamlarni o'zgartiring.
   Brauzer manzilida ?light=low | mid | high yozib ham sinab ko'rish mumkin.
   ============================================================ */
(function(){
  if(typeof buildTeams!=='function'||typeof updateGame!=='function'||typeof THREE==='undefined'){
    console.warn('lighting.js: game.js topilmadi');
    return;
  }

  // ---------- SOZLAMALAR (kerak bo'lsa shu raqamlarni o'zgartiring) ----------
  var PRESET={
    // maysa yorug'likka javob beradigan material bo'lsa (ko'pincha shunday)
    lit:  {hemi:1.35,sun:1.55,rim:.55,hero:.74},
    // maysa yorug'likka javob bermasa
    unlit:{hemi:.75, sun:1.25,rim:.5, hero:.95}
  };
  var SKY=0xdde8ff, GROUND=0x3d5a30;     // yarim shar yorug'ligi rangi
  var SUN_COLOR=0xfff3dc;                // quyosh nuri (iliq oq)
  var RIM_COLOR=0x9ec5ff;                // orqadan nur (sovuq ko'k)
  var SUN_OFFSET=[-10,52,-22];           // quyosh holati (nishonga nisbatan)
  var SHADOW_OPACITY=.4;                 // soya qoraligi (0..1)

  var LEVELS=['past','o\'rta','yuqori'];
  var LS={sun:null,hemi:null,rim:null,catcher:null,q:1,lit:true,frames:0,acc:0,n:0,low:0,done:false,scn:null};

  // dastlabki sifat: manzildagi ?light=, saqlangan tanlov, aks holda o'rta
  function initialQuality(){
    try{
      var m=/[?&]light=(low|mid|high)/.exec(location.search);
      if(m)return {low:0,mid:1,high:2}[m[1]];
      var v=localStorage.getItem('fo_light');
      if(v!==null&&+v>=0&&+v<=2)return +v;
    }catch(e){}
    return 1;
  }
  LS.q=initialQuality();

  // ---------- maysa materiali yorug'likka javob beradimi? ----------
  function pitchIsLit(scene){
    var res=null;
    scene.traverse(function(o){
      if(res!==null||!o.isMesh||!o.geometry||o.geometry.type!=='PlaneGeometry')return;
      var p=o.geometry.parameters||{};
      if(Math.max(p.width||0,p.height||0)>=60&&Math.abs(o.rotation.x+Math.PI/2)<.2&&o.position.y<1){
        var m=Array.isArray(o.material)?o.material[0]:o.material;
        res=!!(m&&!m.isMeshBasicMaterial);
      }
    });
    return res===null?true:res;
  }

  // ---------- yorug'likni o'rnatish (har bir yangi sahnada) ----------
  function setup(){
    var scn=(typeof scene!=='undefined')?scene:null;
    if(!scn||(LS.scn===scn&&LS.done))return;
    LS.scn=scn;LS.done=true;
    var hemi=null,sun=null;
    scn.children.forEach(function(c){
      if(c.isHemisphereLight&&!hemi)hemi=c;
      else if(c.isDirectionalLight&&!sun)sun=c;
    });
    if(!hemi){hemi=new THREE.HemisphereLight(SKY,GROUND,1);scn.add(hemi);}
    if(!sun){sun=new THREE.DirectionalLight(SUN_COLOR,1);scn.add(sun);}
    LS.hemi=hemi;LS.sun=sun;
    LS.lit=pitchIsLit(scn);
    var P=LS.lit?PRESET.lit:PRESET.unlit;
    hemi.color.setHex(SKY);hemi.groundColor.setHex(GROUND);hemi.intensity=P.hemi;
    sun.color.setHex(SUN_COLOR);sun.intensity=P.sun;
    window.HERO_EXP=P.hero;
    scn.traverse(function(n){var m=n.material;if(m&&m.userData&&m.userData.u&&m.userData.u.uExp)m.userData.u.uExp.value=P.hero;});
    scn.add(sun.target);

    // orqadan sovuq nur (soyasiz)
    var rim=new THREE.DirectionalLight(RIM_COLOR,P.rim);
    rim.position.set(60,36,26);
    scn.add(rim);LS.rim=rim;

    // soya tushadigan ko'rinmas qatlam: maysa qanday material bo'lmasin ishlaydi
    var cm=new THREE.ShadowMaterial({opacity:SHADOW_OPACITY});
    cm.polygonOffset=true;cm.polygonOffsetFactor=-2;cm.polygonOffsetUnits=-2;
    var c=new THREE.Mesh(new THREE.PlaneGeometry(84,120),cm);
    c.rotation.x=-Math.PI/2;c.position.y=.05;c.receiveShadow=true;c.renderOrder=2;
    scn.add(c);LS.catcher=c;

    // quyosh soyasi
    var sh=sun.shadow,cam=sh.camera;
    cam.left=-36;cam.right=36;cam.top=36;cam.bottom=-36;cam.near=8;cam.far=140;
    cam.updateProjectionMatrix();
    sh.bias=-.0006;sh.normalBias=.05;sh.radius=2.2;
    if(typeof renderer!=='undefined'&&renderer){
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    }
    applyQuality();
    mark(true);
    addSettingsButton();
  }

  // ---------- sifat darajasi ----------
  function applyQuality(){
    var sun=LS.sun;if(!sun)return;
    var q=LS.q,on=q>0;
    sun.castShadow=on;
    if(LS.catcher)LS.catcher.visible=on;
    var size=q>=2?2048:1024;
    if(sun.shadow.mapSize.x!==size){
      sun.shadow.mapSize.set(size,size);
      if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
    }
    // haqiqiy soya bor bo'lsa, eski dumaloq dog'larni yashiramiz
    setBlobs(!on);
    mark(true);
    refreshButton();
  }
  function setBlobs(vis){
    var all=[].concat(typeof homePlayers!=='undefined'?homePlayers:[],typeof awayPlayers!=='undefined'?awayPlayers:[]);
    if(typeof referee!=='undefined'&&referee)all.push(referee);
    all.forEach(function(g){
      g.traverse(function(n){
        if(n.isMesh&&n.geometry&&n.geometry.type==='CircleGeometry')n.visible=vis;
      });
    });
    if(typeof shadow!=='undefined'&&shadow)shadow.visible=vis;
  }

  // futbolchilar va to'p soya tashlaydi
  function mark(force){
    var on=LS.q>0,self=LS.q>=2;
    var all=[];
    if(typeof homePlayers!=='undefined')all=all.concat((typeof homeAll!=='undefined'&&homeAll.length)?homeAll:homePlayers);
    if(typeof awayPlayers!=='undefined')all=all.concat((typeof awayAll!=='undefined'&&awayAll.length)?awayAll:awayPlayers);
    if(typeof referee!=='undefined'&&referee)all.push(referee);
    all.forEach(function(g){
      g.traverse(function(n){
        if(!n.isMesh||n.geometry&&n.geometry.type==='CircleGeometry')return;
        if(n.isSprite)return;
        var wantCast=on&&n.visible!==false&&!(n.geometry&&n.geometry.type==='PlaneGeometry');
        if(n.castShadow!==wantCast)n.castShadow=wantCast;
        var wantRecv=self&&n.isSkinnedMesh&&/SuperHero/i.test(n.name||'');
        if(n.receiveShadow!==wantRecv){n.receiveShadow=wantRecv;if(n.material)n.material.needsUpdate=true;}
      });
    });
    if(typeof ball!=='undefined'&&ball){ball.castShadow=on;}
    if(!on||force)setBlobs(!on);
  }

  // ---------- har kadrda: quyosh nishonni kuzatadi, tezlikni nazorat qilish ----------
  var _ug=updateGame;
  updateGame=function(dt){
    _ug(dt);
    try{
      var scn=(typeof scene!=='undefined')?scene:null;
      if(scn&&(LS.scn!==scn||!LS.done)){LS.done=false;setup();}
      if(!LS.sun)return;
      var t=null;
      if(typeof ball!=='undefined'&&ball){
        t={x:ball.position.x,z:ball.position.z};
        if(typeof controlled!=='undefined'&&controlled){
          t.x=(t.x+controlled.position.x)/2;t.z=(t.z+controlled.position.z)/2;
        }
      }
      if(t){
        t.x=Math.max(-14,Math.min(14,t.x));t.z=Math.max(-26,Math.min(26,t.z));
        LS.sun.target.position.set(t.x,0,t.z);
        LS.sun.position.set(t.x+SUN_OFFSET[0],SUN_OFFSET[1],t.z+SUN_OFFSET[2]);
        LS.sun.target.updateMatrixWorld();
      }
      LS.frames++;
      if(LS.frames%45===0)mark(false);
      // tezlik nazorati: sekin bo'lsa soyani avtomatik kamaytiramiz
      if(typeof state!=='undefined'&&state==='play'&&dt>0&&LS.q>0){
        LS.acc+=dt;LS.n++;
        if(LS.acc>=2.5){
          var fps=LS.n/LS.acc;
          if(fps<27)LS.low++;else LS.low=0;
          LS.acc=0;LS.n=0;
          if(LS.low>=2){LS.q=Math.max(0,LS.q-1);LS.low=0;applyQuality();console.log('lighting: sekin, sifat pasaytirildi ->',LEVELS[LS.q]);}
        }
      }
    }catch(e){if(!LS.err){LS.err=1;console.error('lighting',e);}}
  };

  // yangi jamoalar yaratilganda (har bir yangi o'yin)
  var _bt=buildTeams;
  buildTeams=function(){
    _bt.apply(this,arguments);
    try{LS.done=false;LS.acc=0;LS.n=0;LS.low=0;setup();}catch(e){console.error('lighting setup',e);}
  };

  // ---------- Sozlamalardagi tugma ----------
  var btn=null;
  function refreshButton(){
    if(btn)btn.textContent='YORUG\'LIK: '+LEVELS[LS.q].toUpperCase();
  }
  function addSettingsButton(){
    try{
      if(btn&&btn.isConnected){refreshButton();return;}
      var ref=document.getElementById('btnDiff')||document.getElementById('btnSound');
      if(!ref||!ref.parentNode)return;
      btn=document.createElement('button');
      btn.type='button';btn.id='btnLight';btn.className=ref.className;
      btn.onclick=function(){
        LS.q=(LS.q+1)%3;LS.low=0;
        try{localStorage.setItem('fo_light',String(LS.q));}catch(e){}
        applyQuality();
      };
      ref.parentNode.insertBefore(btn,ref.nextSibling);
      refreshButton();
    }catch(e){}
  }
  addSettingsButton();
  window.LIGHT={set:function(q){LS.q=q;applyQuality();},state:LS};
  console.log('lighting.js yuklandi');
})();
