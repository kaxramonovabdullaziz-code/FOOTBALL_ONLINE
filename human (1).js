/* ============================================================
   human.js — haqiqiy odam modeli (player.glb) ni futbolchilarga kiydirish
   - players.js dagi createPlayer va animatePlayers ni o'rab oladi
   - model yuklanmasa, eski futbolchilar o'z holicha qoladi
   - forma / shorti / paypoq / butsa ranglari jamoaga qarab shader orqali beriladi
   ============================================================ */
(function(){
  if(typeof THREE==='undefined'||!THREE.GLTFLoader||!THREE.SkeletonUtils){
    console.warn('human.js: GLTFLoader yoki SkeletonUtils yo\'q');
    return;
  }
  var HUMAN=null;             // yuklangan model (shablon)
  var SCALE=1.36;             // model bo'yi 1.81 -> o'yin o'lchamiga
  var matCache={};
  var Y_AXIS=new THREE.Vector3(0,1,0);

  var BONES={
    spine_01:'sp1',spine_02:'sp2',spine_03:'sp3',
    thigh_l:'thL',calf_l:'caL',thigh_r:'thR',calf_r:'caR',
    upperarm_l:'uaL',lowerarm_l:'faL',upperarm_r:'uaR',lowerarm_r:'faR',
    Head:'head'
  };

  // ---------- Kiyim shaderi ----------
  function c3(h){return new THREE.Color(h||0);}
  function bodyMat(o){
    var key=[o.kit,o.accent,o.shorts,o.socks,o.boot,o.stripe,o.sleeve,o.glove,o.skin].join('_');
    if(matCache[key])return matCache[key];
    var m=new THREE.MeshStandardMaterial({map:HUMAN.skinTex,roughness:.8,metalness:0});
    m.skinning=true;                 // r128 da skinned mesh uchun majburiy
    var u={
      uKit:{value:c3(o.kit)},uAcc:{value:c3(o.accent)},uShorts:{value:c3(o.shorts)},
      uSock:{value:c3(o.socks)},uBoot:{value:c3(o.boot)},uStripe:{value:c3(o.stripe)},
      uSleeve:{value:c3(o.sleeve||o.kit)},uGlove:{value:c3(o.glove)},
      uStripeOn:{value:o.stripe?1:0},uGk:{value:o.glove?1:0},
      uSkin:{value:skinTint(o.skin)}
    };
    m.userData.u=u;
    m.onBeforeCompile=function(sh){
      for(var k in u)sh.uniforms[k]=u[k];
      sh.vertexShader=sh.vertexShader
        .replace('#include <common>','#include <common>\nvarying vec3 vRest;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
      sh.fragmentShader=sh.fragmentShader
        .replace('#include <common>',
          '#include <common>\nvarying vec3 vRest;\n'+
          'uniform vec3 uKit,uAcc,uShorts,uSock,uBoot,uStripe,uSleeve,uGlove,uSkin;\n'+
          'uniform float uStripeOn,uGk;')
        .replace('#include <map_fragment>',
          '#include <map_fragment>\n'+
          '{\n'+
          ' vec3 tex=diffuseColor.rgb;\n'+
          ' float lu=dot(tex,vec3(.3,.59,.11));\n'+
          ' float shade=clamp(.55+lu*.75,.62,1.12);\n'+
          ' vec3 p=vRest; float ax=abs(p.x);\n'+
          ' vec3 col=tex*uSkin;\n'+
          ' float legs=step(ax,.30)*step(p.y,1.0);\n'+
          // butsa
          ' float boot=step(p.y,.105)*legs;\n'+
          // paypoq
          ' float sock=step(p.y,.515)*legs;\n'+
          ' float sockBand=step(.44,p.y)*step(p.y,.475);\n'+
          // shorti
          ' float shorts=step(.66,p.y)*legs;\n'+
          ' float shortHem=0.;\n'+
          ' float sideStripe=step(.085,ax)*step(ax,.115)*step(p.y,.97)*shorts;\n'+
          // forma (tana + yengi)
          ' float torso=step(.985,p.y)*step(ax,.58);\n'+
          ' float neckCut=step(1.505,p.y);\n'+
          ' float vneck=step(0.,p.z+.03)*step(1.405+ax*1.3,p.y);\n'+
          ' float jersey=torso*(1.-neckCut)*(1.-vneck);\n'+
          ' float armPart=step(.30,ax)*step(1.2,p.y);\n'+
          ' float sleeveEnd=mix(.40,.62,uGk);\n'+
          ' jersey*=mix(1.,step(ax,sleeveEnd),armPart);\n'+
          ' float cuff=armPart*step(sleeveEnd-.035,ax)*step(ax,sleeveEnd)*jersey;\n'+
          ' float glove=uGk*armPart*step(.63,ax)*step(1.2,p.y);\n'+
          ' float collar=torso*step(1.465,p.y)*step(p.y,1.505)*jersey;\n'+
          // ranglar
          ' vec3 kit=uKit;\n'+
          ' float st=step(0.,sin(p.x*70.))*uStripeOn*step(ax,.30);\n'+
          ' kit=mix(kit,uStripe,st);\n'+
          ' vec3 slv=mix(kit,uSleeve,armPart);\n'+
          ' col=mix(col,slv*shade,jersey);\n'+
          ' col=mix(col,uAcc,max(cuff,collar));\n'+
          ' col=mix(col,uShorts*shade,shorts);\n'+
          ' col=mix(col,uAcc,max(sideStripe,shortHem*.0));\n'+
          ' col=mix(col,uSock*shade,sock);\n'+
          ' col=mix(col,uAcc,sockBand*sock);\n'+
          ' col=mix(col,uBoot,boot);\n'+
          ' col=mix(col,uGlove,glove);\n'+
          ' diffuseColor.rgb=col;\n'+
          '}');
    };
    m.customProgramCacheKey=function(){return 'humanKit_v1';};
    return matCache[key]=m;
  }
  function skinTint(hex){
    // asl tekstura o'rtacha och teri; qora tanlilar uchun ko'paytiriladi
    var ref=[0xf1/255,0xc2/255,0x7d/255], c=c3(hex||0xe0ac69);
    return new THREE.Vector3(Math.min(1.15,c.r/ref[0]),Math.min(1.15,c.g/ref[1]),Math.min(1.25,c.b/ref[2]));
  }

  // ---------- Qo'shimcha: soch ----------
  function hairMeshes(o){
    var hs=o.hairStyle||0, col=new THREE.Color(o.hair||0x2b1b10);
    var m=new THREE.MeshStandardMaterial({color:col,roughness:.9});
    var out=[];
    function sph(r,ws,hs2,a,b,cx,cy,cz,sx,sy,sz){
      var g=new THREE.SphereGeometry(r,ws,hs2,0,Math.PI*2,a,b);
      var me=new THREE.Mesh(g,m);me.userData.at=[cx,cy,cz];me.scale.set(sx||1,sy||1,sz||1);out.push(me);
    }
    // bosh: x ±.09, z ±.10, tepasi y=1.81, markazi (0,1.705,0)
    if(hs===1){sph(.1,16,10,0,Math.PI/3.4,0,1.71,0,.97,1.0,1.02);}
    else if(hs===2){sph(.128,14,10,0,Math.PI/2.1,0,1.72,0,1,.82,1);}
    else{
      sph(.1,16,10,0,Math.PI/2.55,0,1.708,-.004,.97,1.0,1.04);
      if(hs===3){var g=new THREE.BoxGeometry(.03,.06,.15);var me=new THREE.Mesh(g,m);me.userData.at=[0,1.835,-.004];out.push(me);}
      if(hs===4){var bn=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),m);bn.userData.at=[0,1.83,.075];out.push(bn);}
    }
    return out;
  }

  // ---------- Modelni yuklash ----------
  var loader=new THREE.GLTFLoader();
  loader.load('player.glb?v=1',function(gl){
    HUMAN={root:gl.scene};
    gl.scene.traverse(function(n){
      if(n.isSkinnedMesh){
        n.frustumCulled=false;
        if(/SuperHero/i.test(n.name)){
          HUMAN.skinTex=n.material.map;
          if(HUMAN.skinTex){HUMAN.skinTex.encoding=THREE.LinearEncoding;HUMAN.skinTex.needsUpdate=true;}
        }else if(/Eyes/i.test(n.name)){
          if(n.material.map){n.material.map.encoding=THREE.LinearEncoding;n.material.map.needsUpdate=true;}
        }
      }
    });
    // mavjud futbolchilarni (agar allaqachon yaratilgan bo'lsa) kiydirib chiqamiz
    try{
      var all=[].concat(window.homePlayers||[],window.awayPlayers||[]);
      if(window.referee)all.push(window.referee);
      all.forEach(function(g){dress(g);});
    }catch(e){}
    window.__humanReady=true;
  },null,function(e){console.warn('player.glb yuklanmadi',e);});

  // ---------- Futbolchini kiydirish ----------
  function dress(g){
    if(!HUMAN||!g||!g.userData||g.userData.human||!g.userData.style)return;
    var o=g.userData.style;
    var holder=new THREE.Group();
    var model=THREE.SkeletonUtils.clone(HUMAN.root);
    holder.rotation.y=Math.PI;          // model +z ga qaraydi, bizda old tomon -z
    holder.scale.setScalar(SCALE);
    holder.add(model);
    // materiallar
    model.traverse(function(n){
      if(!n.isSkinnedMesh)return;
      n.frustumCulled=false;
      if(/SuperHero/i.test(n.name))n.material=bodyMat(o);
      else if(/Eyebrow/i.test(n.name)){
        n.material=n.material.clone();
        n.material.color=new THREE.Color(o.hair||0x2b1b10).lerp(new THREE.Color(0x000000),.2);
        n.material.map=null;
        n.material.skinning=true;
      }
    });
    // eski (kubik) futbolchini yashirish (soya va raqam qoladi)
    g.traverse(function(n){
      if(n.isMesh&&n.geometry&&n.geometry.type!=='CircleGeometry'&&n.geometry.type!=='PlaneGeometry')n.visible=false;
    });
    // orqadagi raqam: odam orqasiga (g fazosida z=+, bel-yelka balandligida)
    g.traverse(function(n){
      if(n.isMesh&&n.geometry&&n.geometry.type==='PlaneGeometry'){
        n.position.set(0,.34,.21);n.scale.set(.72,.72,.72);
      }
    });
    g.add(holder);
    holder.updateMatrixWorld(true);

    // suyaklar (holat guruh fazosida saqlanadi)
    var gq0=new THREE.Quaternion();g.getWorldQuaternion(gq0);gq0.invert();
    var B={};
    model.traverse(function(n){
      if(n.isBone&&BONES[n.name]){
        var wq=new THREE.Quaternion();n.getWorldQuaternion(wq);
        wq.premultiply(gq0);
        var wp=new THREE.Vector3();n.getWorldPosition(wp);
        B[BONES[n.name]]={bone:n,wRest:wq,pos:g.worldToLocal(wp)};
      }
    });
    // soch
    try{
      var head=B.head.bone, hwq=new THREE.Quaternion(), mwq=new THREE.Quaternion();
      head.getWorldQuaternion(hwq);hwq.invert();
      model.getWorldQuaternion(mwq);
      hairMeshes(o).forEach(function(me){
        var at=me.userData.at;
        var wpt=model.localToWorld(new THREE.Vector3(at[0],at[1],at[2]));
        me.position.copy(head.worldToLocal(wpt));
        me.quaternion.copy(hwq.clone().multiply(mwq));
        head.add(me);
      });
    }catch(e){console.warn('soch',e);}
    // qo'llar uchun "pastga tushirish" burilishi
    function down(a,f,side){
      var d=new THREE.Vector3().subVectors(B[f].pos,B[a].pos).normalize();
      var s=B[a].pos.x>0?1:-1;
      var t=new THREE.Vector3(s*.10,-1,0).normalize();
      return new THREE.Quaternion().setFromUnitVectors(d,t);
    }
    B.uaL.down=down('uaL','faL');B.uaR.down=down('uaR','faR');
    // qaysi tomon qaysi proxy ga to'g'ri kelishini guruh fazosidagi x ishorasi bo'yicha aniqlaymiz
    g.userData.human={B:B,holder:holder,model:model};
  }

  var Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Gq=new THREE.Quaternion(),Pq=new THREE.Quaternion();
  var QI=new THREE.Quaternion();
  function eul(r){return new THREE.Quaternion().setFromEuler(r);}
  function setWorld(info,Rcum,Gw){
    // kerakli dunyo yo'nalishi = G * Rcum * wRest
    Q.copy(Gw).multiply(Rcum).multiply(info.wRest);
    info.bone.parent.getWorldQuaternion(Pq);
    info.bone.quaternion.copy(Pq.invert().multiply(Q));
    info.bone.updateMatrixWorld(true);
  }
  function sync(p){
    var u=p.userData,h=u.human;
    if(!h||!u.legL)return;
    p.updateMatrixWorld(true);
    p.getWorldQuaternion(Gq);
    var B=h.B,gw=Gq.clone();
    // gavda
    var Ru=eul(u.upper.rotation);
    QI.identity();
    setWorld(B.sp1,QI.clone().slerp(Ru,.34),gw);
    setWorld(B.sp2,QI.clone().slerp(Ru,.67),gw);
    setWorld(B.sp3,Ru,gw);
    // oyoqlar (leg proxy: legL guruh fazosida -x da)
    var sides=[['thL','caL','legL'],['thR','caR','legR']];
    sides.forEach(function(s){
      var pr=u[s[2]],Rl=eul(pr.rotation);
      setWorld(B[s[0]],Rl,gw);
      var rx=pr.rotation.x;
      var flex=.12+Math.max(0,-rx)*.85+Math.max(0,rx)*.05;
      var Rk=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-flex);
      setWorld(B[s[1]],Rk.multiply(Rl),gw);
    });
    // qo'llar
    var arms=[['uaL','faL','armL'],['uaR','faR','armR']];
    arms.forEach(function(s){
      var pr=u[s[2]],Ra=eul(pr.rotation).multiply(B[s[0]].down);
      setWorld(B[s[0]],Ra,gw);
      var rx=pr.rotation.x;
      var flex=.35+Math.abs(rx)*.45;
      var Re=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),flex);
      setWorld(B[s[1]],Re.multiply(Ra),gw);
    });
  }

  // ---------- createPlayer / animatePlayers ni o'rash ----------
  var _create=createPlayer;
  createPlayer=function(x,z,o){
    var g=_create(x,z,o);
    g.userData.style=o;
    try{dress(g);}catch(e){console.error('human dress',e);}
    return g;
  };
  var _anim=animatePlayers;
  animatePlayers=function(dt){
    _anim(dt);
    if(!HUMAN)return;
    try{
      var all=[].concat(homePlayers||[],awayPlayers||[]);
      if(referee)all.push(referee);
      for(var i=0;i<all.length;i++)sync(all[i]);
    }catch(e){if(!window.__humanErr){window.__humanErr=1;console.error('human sync',e);}}
  };
})();
