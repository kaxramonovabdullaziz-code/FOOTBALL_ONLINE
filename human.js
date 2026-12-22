/* ============================================================
   human.js — haqiqiy odam modeli (player.glb) ni futbolchilarga kiydirish
   - players.js dagi createPlayer va animatePlayers ni o'rab oladi
   - model yuklanmasa, eski futbolchilar o'z holicha qoladi
   - forma / shorti / paypoq / butsa ranglari jamoaga qarab shader orqali beriladi
   - v2: TABIIY HARAKAT. Yugurish sikli (tizza va tirsak bukiladi, tana va
         son qarama-qarshi buriladi, oyoq kafti yerga mos, bosh to'pga qaraydi),
         zarba, sirpanish, aut otish va gol sevinchlari odamga moslab qayta yozilgan.
   ============================================================ */
(function(){
  if(typeof THREE==='undefined'||!THREE.GLTFLoader||!THREE.SkeletonUtils){
    console.warn('human.js: GLTFLoader yoki SkeletonUtils yo\'q');
    return;
  }
  var HUMAN=null;             // yuklangan model (shablon)
  var SCALE=1.36;             // model bo'yi 1.81 -> o'yin o'lchamiga
  var matCache={};

  // suyak nomi (kichik harfda) -> qisqa kalit
  var BONEMAP={
    pelvis:'pel',spine_01:'sp1',spine_02:'sp2',spine_03:'sp3',neck_01:'neck',head:'head',
    clavicle_l:'clL',upperarm_l:'uaL',lowerarm_l:'faL',
    clavicle_r:'clR',upperarm_r:'uaR',lowerarm_r:'faR',
    thigh_l:'thL',calf_l:'caL',foot_l:'ftL',
    thigh_r:'thR',calf_r:'caR',foot_r:'ftR',hand_r:'haR'
  };
  var NEED=['pel','sp1','sp2','sp3','head','clL','uaL','faL','clR','uaR','faR','thL','caL','ftL','thR','caR','ftR'];

  // ---------- Kiyim shaderi ----------
  function c3(h){return new THREE.Color(h||0);}
  function bodyMat(o){
    var key=[o.kit,o.accent,o.shorts,o.socks,o.boot,o.stripe,o.sleeve,o.glove,o.skin,o.pat,o.patW,o.shoulder,o.shStripe,o.shHem,o.sockBand,o.shTwo].join('_');
    if(matCache[key])return matCache[key];
    var m=new THREE.MeshStandardMaterial({map:HUMAN.skinTex,roughness:.8,metalness:0});
    m.skinning=true;                 // r128 da skinned mesh uchun majburiy
    var u={
      uKit:{value:c3(o.kit)},uAcc:{value:c3(o.accent)},uShorts:{value:c3(o.shorts)},
      uSock:{value:c3(o.socks)},uBoot:{value:c3(o.boot)},uStripe:{value:c3(o.stripe)},
      uSleeve:{value:c3(o.sleeve||o.kit)},uGlove:{value:c3(o.glove)},
      uStripeOn:{value:o.stripe?1:0},uGk:{value:o.glove?1:0},uExp:{value:(window.HERO_EXP||1)},
      uSkin:{value:skinTint(o.skin)},
      uPat:{value:(o.pat!=null?o.pat:(o.stripe?1:0))},uPatW:{value:o.patW||70},
      uShoulder:{value:c3(o.shoulder)},uShoulderOn:{value:o.shoulder?1:0},
      uShStripe:{value:c3(o.shStripe!=null?o.shStripe:o.accent)},uShHem:{value:c3(o.shHem||o.shorts)},uShHemOn:{value:o.shHem?1:0},
      uShTwo:{value:o.shTwo?1:0},uSockBand:{value:c3(o.sockBand!=null?o.sockBand:o.accent)},uSockBandOn:{value:(o.sockBand!=null||!o.pat)?1:0}
    };
    m.userData.u=u;
    m.onBeforeCompile=function(sh){
      for(var k in u)sh.uniforms[k]=u[k];
      sh.vertexShader=sh.vertexShader
        .replace('#include <common>','#include <common>\nvarying vec3 vRest;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;')
        .replace('#include <skinning_vertex>','#include <skinning_vertex>\n'+
          '{ float ry=position.y, rax=abs(position.x);\n'+
          '  float legsM=step(rax,.30);\n'+
          '  float shM=smoothstep(.60,.68,ry)*(1.-smoothstep(1.0,1.05,ry))*legsM;\n'+
          '  float shFlare=shM*(1.+1.6*(1.-smoothstep(.66,.95,ry)));\n'+
          '  float tM=smoothstep(.97,1.02,ry)*(1.-smoothstep(1.42,1.52,ry))*step(.30,.30+(.58-rax));\n'+
          '  float tLoose=tM*(1.+.6*(1.-smoothstep(1.0,1.35,ry)));\n'+
          '  float sleeve=step(.30,rax)*step(ry,1.62)*step(1.2,ry)*(1.-smoothstep(.34,.42,rax)*0.)*smoothstep(.30,.36,rax);\n'+
          '  float amt=shFlare*.02+tLoose*.012+sleeve*.006;\n'+
          '  transformed+=normalize(objectNormal)*amt; }');
      sh.fragmentShader=sh.fragmentShader
        .replace('#include <common>',
          '#include <common>\nvarying vec3 vRest;\n'+
          'uniform vec3 uKit,uAcc,uShorts,uSock,uBoot,uStripe,uSleeve,uGlove,uSkin;\n'+
          'uniform vec3 uShoulder,uShStripe,uShHem,uSockBand;\n'+
          'uniform float uStripeOn,uGk,uExp,uPat,uPatW,uShoulderOn,uShHemOn,uShTwo,uSockBandOn;')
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
          ' float shortHem=step(p.y,.70)*shorts*uShHemOn;\n'+
          ' float sideStripe=(step(.085,ax)*step(ax,.115)+uShTwo*step(.125,ax)*step(ax,.145))*step(p.y,.97)*shorts;\n'+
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
          ' float arm=armPart;\n'+
          ' float coord=mix(ax,abs(p.z)*1.6,arm);\n'+
          ' float st=0.;\n'+
          ' if(uPat<1.5&&uPat>.5)st=step(0.,sin(coord*uPatW));\n'+
          ' else if(uPat<2.5&&uPat>1.5)st=step(0.,sin(p.y*uPatW));\n'+
          ' else if(uPat<3.5&&uPat>2.5)st=step(0.,p.x);\n'+
          ' else if(uPat<4.5&&uPat>3.5)st=step(abs(p.y-1.26-p.x*.85),.075)*step(0.,p.z)*(1.-arm);\n'+
          ' else if(uPat<5.5&&uPat>4.5)st=step(abs(p.y-1.27),.06)*(1.-arm);\n'+
          ' else if(uPat<6.5&&uPat>5.5)st=step(.8,sin(coord*uPatW));\n'+
          ' st*=jersey;\n'+
          ' kit=mix(kit,uStripe,st);\n'+
          ' vec3 slv=mix(kit,uSleeve,armPart);\n'+
          ' float shl=uShoulderOn*armPart*step(1.34,p.y)*step(ax,.50)*jersey*(step(abs(p.z+.045),.016)+step(abs(p.z-.005),.016));\n'+
          ' float shl2=uShoulderOn*(1.-armPart)*step(.12,ax)*step(1.36,p.y)*step(p.y,1.5)*jersey*(step(abs(p.z+.07-(ax-.12)*0.),.02)+step(abs(p.z-.0),.015));\n'+
          ' col=mix(col,slv*shade,jersey);\n'+
          ' col=mix(col,uShoulder*shade,max(shl,shl2));\n'+
          ' col=mix(col,uAcc,max(cuff,collar));\n'+
          ' col=mix(col,uShorts*shade,shorts);\n'+
          ' col=mix(col,uShStripe,sideStripe);\n'+
          ' col=mix(col,uShHem,shortHem);\n'+
          ' col=mix(col,uSock*shade,sock);\n'+
          ' col=mix(col,uSockBand,sockBand*sock*uSockBandOn);\n'+
          ' col=mix(col,uBoot,boot);\n'+
          ' col=mix(col,uGlove,glove);\n'+
          ' diffuseColor.rgb=col*uExp;\n'+
          '}');
    };
    m.customProgramCacheKey=function(){return 'humanKit_v4';};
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
      var all=[];
      if(typeof homePlayers!=='undefined')all=all.concat(homePlayers);
      if(typeof awayPlayers!=='undefined')all=all.concat(awayPlayers);
      if(typeof referee!=='undefined'&&referee)all.push(referee);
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
    // orqadagi raqam: odam orqasiga (yuqori tana fazosida, yelka pastida)
    g.traverse(function(n){
      if(n.isMesh&&n.geometry&&n.geometry.type==='PlaneGeometry'){
        n.position.set(0,.2,.25);n.scale.set(.72,.72,.72);
      }
    });
    g.add(holder);
    holder.updateMatrixWorld(true);

    // suyaklar (barcha burchaklar guruh fazosida saqlanadi)
    var gq0=new THREE.Quaternion();g.getWorldQuaternion(gq0);gq0.invert();
    var B={};
    model.traverse(function(n){
      if(!n.isBone)return;
      var k=BONEMAP[n.name.toLowerCase()];
      if(!k)return;
      var wq=new THREE.Quaternion();n.getWorldQuaternion(wq);
      wq.premultiply(gq0);
      var wp=new THREE.Vector3();n.getWorldPosition(wp);
      B[k]={bone:n,wRest:wq,pos:g.worldToLocal(wp)};
      if(k==='pel'&&n.parent){
        var pq=new THREE.Quaternion();n.parent.getWorldQuaternion(pq);
        pq.premultiply(gq0);B[k].parentRest=pq;
      }
    });
    for(var i=0;i<NEED.length;i++){
      if(!B[NEED[i]]){
        console.warn('human.js: suyak topilmadi:',NEED[i],'- animatsiya o\'chirildi');
        g.userData.human={B:null,holder:holder,model:model};
        return;
      }
    }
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
    // qo'llarni T-holatdan "pastga tushirish" burilishi
    function down(a,f){
      var d=new THREE.Vector3().subVectors(B[f].pos,B[a].pos).normalize();
      var s=B[a].pos.x>0?1:-1;
      var t=new THREE.Vector3(s*.10,-1,0).normalize();
      return new THREE.Quaternion().setFromUnitVectors(d,t);
    }
    B.uaL.down=down('uaL','faL');B.uaR.down=down('uaR','faR');
    var T={};
    NEED.forEach(function(k){T[k]=new THREE.Quaternion();});
    g.userData.human={B:B,T:T,holder:holder,model:model};
    g.userData.H={P:{},S:null};
    g.userData.upper.rotation.order='YXZ';
  }

  // ---------- Pozani suyaklarga qo'llash ----------
  var _e=new THREE.Euler();
  var Rp=new THREE.Quaternion(),Rc=new THREE.Quaternion(),Rs=new THREE.Quaternion(),Rh=new THREE.Quaternion();
  var Rl=new THREE.Quaternion(),Rk=new THREE.Quaternion(),Rf=new THREE.Quaternion(),Ra=new THREE.Quaternion();
  var Rw=new THREE.Quaternion(),Rd=new THREE.Quaternion(),Rx=new THREE.Quaternion(),Qi=new THREE.Quaternion(),Qa=new THREE.Quaternion();
  var QI=new THREE.Quaternion();
  var AX=new THREE.Vector3(1,0,0);
  function qE(out,x,y,z,ord){_e.set(x,y,z,ord||'XYZ');return out.setFromEuler(_e);}
  function put(B,T,k,parentQ){
    Qi.copy(parentQ).invert();
    B[k].bone.quaternion.copy(Qi).multiply(T[k]);
  }

  function applyPose(h,P){
    var B=h.B,T=h.T;
    qE(Rp,P.px,P.py,P.pz,'YXZ');
    qE(Rc,P.cx,P.cy,P.cz,'YXZ');

    // chanoq va umurtqa (chanoqdan ko'krakka silliq o'tadi)
    T.pel.copy(Rp).multiply(B.pel.wRest);
    put(B,T,'pel',B.pel.parentRest||QI);
    Rs.slerpQuaternions(Rp,Rc,1/3);T.sp1.copy(Rs).multiply(B.sp1.wRest);put(B,T,'sp1',T.pel);
    Rs.slerpQuaternions(Rp,Rc,2/3);T.sp2.copy(Rs).multiply(B.sp2.wRest);put(B,T,'sp2',T.sp1);
    T.sp3.copy(Rc).multiply(B.sp3.wRest);put(B,T,'sp3',T.sp2);

    // bosh: tananing egilishiga to'liq ergashmaydi, to'pga qaraydi
    qE(Rh,P.hx,P.hy,P.hz,'YXZ');
    T.head.copy(Rh).multiply(B.head.wRest);
    Qa.copy(T.sp3);
    if(B.neck)Qa.multiply(B.neck.bone.quaternion);
    put(B,T,'head',Qa);

    // qo'llar
    var sides=[['clL','uaL','faL',P.alx,P.alz,P.eL],['clR','uaR','faR',P.arx,P.arz,P.eR]];
    for(var i=0;i<2;i++){
      var s=sides[i],cl=s[0],ua=s[1],fa=s[2];
      var raise=Math.max(0,Math.min(1,(Math.abs(s[4])-.5)/1.2));
      Rd.identity().slerp(B[ua].down,.3*(1-raise));
      Rw.copy(Rc).multiply(Rd);
      T[cl].copy(Rw).multiply(B[cl].wRest);put(B,T,cl,T.sp3);
      qE(Ra,s[3],0,s[4],'XYZ');
      Rw.copy(Rc).multiply(Ra).multiply(B[ua].down);
      T[ua].copy(Rw).multiply(B[ua].wRest);put(B,T,ua,T[cl]);
      Rx.setFromAxisAngle(AX,s[5]);
      Rw.copy(Rc).multiply(Ra).multiply(Rx).multiply(B[ua].down);
      T[fa].copy(Rw).multiply(B[fa].wRest);put(B,T,fa,T[ua]);
    }

    // oyoqlar: son, boldir (tizza), oyoq kafti
    var legs=[['thL','caL','ftL',P.ltx,P.ltz,P.kL],['thR','caR','ftR',P.rtx,P.rtz,P.kR]];
    for(var j=0;j<2;j++){
      var l=legs[j];
      qE(Rl,l[3],0,l[4],'XYZ');
      Rw.copy(Rp).multiply(Rl);
      T[l[0]].copy(Rw).multiply(B[l[0]].wRest);put(B,T,l[0],T.pel);
      Rk.setFromAxisAngle(AX,-l[5]);
      Rw.copy(Rp).multiply(Rl).multiply(Rk);
      T[l[1]].copy(Rw).multiply(B[l[1]].wRest);put(B,T,l[1],T[l[0]]);
      Rf.setFromAxisAngle(AX,-(l[3]-l[5])*.6);
      Rw.multiply(Rf);
      T[l[2]].copy(Rw).multiply(B[l[2]].wRest);put(B,T,l[2],T[l[1]]);
    }
  }

  // ---------- Poza parametrlari ----------
  var KEYS=['px','py','pz','cx','cy','cz','hx','hy','hz','ltx','ltz','rtx','rtz','kL','kR','alx','alz','arx','arz','eL','eR','dy'];
  function clamp(v,a,b){return v<a?a:(v>b?b:v);}
  function lerp(a,b,t){return a+(b-a)*t;}
  function sm01(x){x=clamp(x,0,1);return x*x*(3-2*x);}
  function bl(P,k,v,d){P[k]=P[k]+(v-P[k])*d;}          // P[k] ni v ga d (0..1) miqdorda yaqinlashtirish
  function neutral(P){
    for(var i=0;i<KEYS.length;i++)P[KEYS[i]]=0;
    P.alz=-.12;P.arz=.12;P.eL=.25;P.eR=.25;
    return P;
  }

  // yurish / yugurish sikli
  function gaitPose(P,H,amp,s,c,tm){
    var br=Math.sin(tm*1.8);
    P.ltx=amp*(s+.18);P.rtx=amp*(-s+.18);
    P.kL=.08+.28*amp+amp*1.35*Math.pow(Math.max(0,c),1.2);
    P.kR=.08+.28*amp+amp*1.35*Math.pow(Math.max(0,-c),1.2);
    P.alx=-amp*.95*s;P.arx=amp*.95*s;
    P.alz=-.1-amp*.15;P.arz=.1+amp*.15;
    P.eL=.3+amp*1.0+amp*.25*Math.max(0,-s);
    P.eR=.3+amp*1.0+amp*.25*Math.max(0,s);
    P.cx=-(.05+amp*.16)+br*.012*(1-amp);
    P.px=-(.03+amp*.05);
    P.cy=amp*.30*s;P.py=-amp*.20*s;
    P.pz=amp*.05*s;P.cz=-amp*.04*s;
    // burilishda ichkariga engashish
    var lean=clamp(H.yr*.02*Math.min(1,H.hv/8),-.14,.14);
    P.cz+=lean;P.pz+=lean*.5;
  }

  function poseKick(P,u,p){
    var t=1-u.kickT/.28,kk=u.kickKind||'';
    var w=t<.55?1:1-(t-.55)/.45;w=clamp(w,0,1);
    var ease=1-Math.pow(1-Math.min(1,t/.4),2);
    var hop=Math.sin(Math.PI*clamp(t,0,1));
    if(kk==='header'){
      // bosh bilan zarba: sakrab, tana oldinga
      bl(P,'cx',-.55,w);bl(P,'px',-.1,w);bl(P,'hx',-.35,w);
      bl(P,'ltx',.5,w);bl(P,'rtx',.35,w);bl(P,'kL',.9,w);bl(P,'kR',.9,w);
      bl(P,'alx',-.5,w);bl(P,'arx',-.5,w);bl(P,'alz',-1.1,w);bl(P,'arz',1.1,w);
      bl(P,'eL',.5,w);bl(P,'eR',.5,w);
      p.position.y=.55*hop;
      return;
    }
    var hi=(kk==='volley')?1.95:((kk==='poke')?.85:((kk==='chip')?.95:1.35));
    bl(P,'rtx',lerp(.35,hi,ease),w);bl(P,'kR',(kk==='volley'?.9:.45)-.3*ease,w);
    if(kk==='trivela')bl(P,'rtz',.42*(u.kickSide>0?1:1),w);
    bl(P,'ltx',-.18,w);bl(P,'kL',.35,w);
    bl(P,'cx',kk==='volley'?.42:.10,w);bl(P,'px',.04,w);
    bl(P,'alx',.4,w);bl(P,'alz',-.95,w);bl(P,'arx',-.7,w);bl(P,'arz',.45,w);
    bl(P,'eL',.4,w);bl(P,'eR',.4,w);
    bl(P,'cy',0,w);bl(P,'py',0,w);
    if(kk==='volley')p.position.y=.3*hop;
  }
  function poseSlide(P,p,u){
    var k=Math.min(1,u.slideT/.12);
    P.px=1.1*k;P.cx=1.25*k;P.hx=.55*k;
    P.rtx=.4*k;P.kR=.05;
    P.ltx=.95*k;P.kL=1.3*k;P.ltz=-.25*k;
    P.alx=.5*k;P.arx=.5*k;P.alz=-1.1*k-.1*(1-k);P.arz=1.1*k+.1*(1-k);
    P.eL=P.eR=.3;
    P.cy=P.py=0;
    P.dy=-1.0*k;
    p.rotation.x=0;p.position.y=0;      // players.js dagi eski yiqilish burilishini bekor qilamiz
  }
  function poseThrow(P,u){
    if(u.throwing){
      P.alx=P.arx=2.95;P.alz=-.18;P.arz=.18;P.eL=P.eR=-.4;
      P.ltx=.3;P.rtx=-.35;P.kL=P.kR=.3;
      P.cx=.18;P.hx=.15;
    }else{
      var k=1-u.throwT/.3;
      P.alx=P.arx=2.95-2.6*k;P.alz=-.18;P.arz=.18;P.eL=P.eR=-.4+1.0*k;
      P.ltx=.3-.5*k;P.rtx=-.35+.5*k;P.kL=.3;P.kR=.3;
      P.cx=.18-.5*k;
    }
  }

  // gol sevinchi: gol urgan futbolchi
  function armsUp(P,w,eb){
    P.alx=-.15;P.arx=-.15;P.alz=-2.45+w;P.arz=2.45-w;P.eL=P.eR=eb;
  }
  function poseCeleb(p,u,H,P,C){
    var t=C.t,RUN=1.3,s=t-RUN,ps=Math.max(0,s-.4),k=C.kind;
    if(s<0){                                   // yugurib borish: qo'llar tepada
      armsUp(P,Math.sin(t*9)*.15,.3);
      P.cx=.1;P.hx=.12;P.cy*=.3;P.py*=.3;
      return;
    }
    if(k==='siu'){
      var j=Math.min(1,ps/.8);
      if(j<1){
        if(ps<.12){P.ltx=P.rtx=.75;P.kL=P.kR=1.2;P.cx=-.2;armsUp(P,.7,.3);}
        else{P.ltx=P.rtx=.6;P.kL=P.kR=.9;armsUp(P,.25,.25);P.cx=0;}
      }else{
        P.ltx=P.rtx=.05;P.ltz=-.28;P.rtz=.28;P.kL=P.kR=.25;
        P.alx=P.arx=-.1;P.alz=-1.35;P.arz=1.35;P.eL=P.eR=.15;P.cx=.12;P.hx=.15;
      }
    }else if(k==='cross'){
      P.alx=.3;P.arx=.3;P.alz=.35;P.arz=-.35;P.eL=P.eR=1.95;
      P.ltz=-.08;P.rtz=.08;P.ltx=P.rtx=0;P.kL=P.kR=.12;
      P.cx=.06;P.hx=.1;P.cy=P.py=0;
    }else if(k==='meditate'){
      var d=sm01(ps/.5);
      bl(P,'ltx',1.4,d);bl(P,'rtx',1.4,d);bl(P,'ltz',-.55,d);bl(P,'rtz',.55,d);
      bl(P,'kL',2.2,d);bl(P,'kR',2.2,d);
      bl(P,'alx',.9,d);bl(P,'arx',.9,d);bl(P,'alz',-.3,d);bl(P,'arz',.3,d);
      bl(P,'eL',.5,d);bl(P,'eR',.5,d);bl(P,'cx',0,d);bl(P,'cy',0,d);bl(P,'py',0,d);
    }else if(k==='knee'){
      var dk=sm01(s/.2);
      bl(P,'ltx',-.05,dk);bl(P,'rtx',-.05,dk);bl(P,'kL',1.65,dk);bl(P,'kR',1.65,dk);
      P.alx=P.arx=-.15;P.alz=-2.5+Math.sin(ps*8)*.2;P.arz=2.5-Math.sin(ps*8)*.2;P.eL=P.eR=.3;
      P.cx=.22;P.hx=.25;P.cy=P.py=0;
    }else if(k==='flip'){
      var jf=Math.min(1,ps/1.1);
      if(jf<1){
        P.ltx=P.rtx=1.55;P.kL=P.kR=2.2;
        P.alx=P.arx=1.3;P.alz=-.3;P.arz=.3;P.eL=P.eR=1.5;P.cx=-.5;
      }else{armsUp(P,.15,.3);P.cx=.1;}
    }else if(k==='samba'){
      var w=Math.sin(ps*11);
      P.py=w*.5;P.cy=-w*.4;P.pz=w*.12;
      P.ltx=w*.4;P.rtx=-w*.4;P.kL=P.kR=.45+.35*Math.abs(w);
      P.alx=1.1+.4*w;P.arx=1.1-.4*w;P.alz=-.5;P.arz=.5;P.eL=P.eR=1.2;
      P.cx=.05;
    }else if(k==='wide'){
      P.alx=P.arx=0;P.alz=-1.57;P.arz=1.57;P.eL=P.eR=.05;
      P.cx=.08;P.hx=.1;
    }else if(k==='run'){
      armsUp(P,Math.sin(t*9)*.25,.3);
      P.cx=.1;P.hx=.1;
    }else if(k==='shush'){
      P.arx=1.0;P.arz=.1;P.eR=2.45;
      P.alx=.1;P.alz=-.15;P.eL=.6;
      P.cx=.0;P.hx=.05;P.cy=P.py=0;
    }
  }
  // gol urgan jamoadoshlar: sakrab, qo'l ko'tarib
  function poseCheer(p,u,H,P,C){
    var wob=Math.sin(C.t*8+(u.idx||0));
    P.alx=P.arx=-.15;P.alz=-2.4+.2*wob;P.arz=2.4-.2*wob;
    P.eL=P.eR=.35;P.cx=.08;P.hx=.1;
    if(H.hv<2){
      var yy=clamp(1-p.position.y/.35,0,1);
      P.kL=P.kR=.2+.5*yy;P.ltx=P.rtx=.1;
    }
  }
  // hakam ishoralari
  function poseRef(P,sig){
    var k=sig.kind;
    if(k==='whistle'){P.arx=1.0;P.arz=.1;P.eR=2.45;P.alx=.1;P.hx=.05;}
    else if(k==='up'){P.arx=3.0;P.arz=.12;P.eR=.1;P.hx=.1;}
    else if(k==='card'){P.arx=3.05;P.arz=.15;P.eR=.1;P.hx=.15;P.cx=.04;}
    else if(k==='spot'){P.arx=1.15;P.arz=.04;P.eR=.05;P.cx=.05;}
    else if(k==='center'){P.arx=1.2;P.arz=.04;P.eR=.05;P.cx=.04;}
    else{P.arx=1.55;P.arz=.04;P.eR=.05;P.cx=.03;}      // point
    P.alz=-.12;P.alx=P.alx||0;
    P.cy*=.3;P.py*=.3;
  }
  // gol yedirgan jamoa: boshi egik
  function poseSlump(P){
    P.cx=-.25;P.hx=-.4;P.alx=P.arx=.12;P.eL=P.eR=.2;
  }

  // ---------- Har bir kadr uchun poza tuzish ----------
  function buildPose(p,u,H,dt){
    var P=neutral(H.P);
    if(H.hx===undefined){
      H.hx=p.position.x;H.hz=p.position.z;H.ry=p.rotation.y;
      H.hv=0;H.yr=0;H.ph=Math.random()*6.28;H.tm=Math.random()*6;
    }
    var dx=p.position.x-H.hx,dz=p.position.z-H.hz;
    H.hx=p.position.x;H.hz=p.position.z;
    var sp=Math.hypot(dx,dz)/dt;
    if(sp>30)sp=0;                          // teleport (qayta joylashtirish)
    sp=Math.min(sp,22);
    H.hv+=(sp-H.hv)*Math.min(1,dt*7);
    var dr=p.rotation.y-H.ry;
    dr=Math.atan2(Math.sin(dr),Math.cos(dr));
    H.ry=p.rotation.y;
    var yr=Math.abs(dr)>1.5?0:dr/dt;
    H.yr+=(yr-H.yr)*Math.min(1,dt*6);
    H.tm+=dt;

    if(u.kickT<=0&&u.kickKind)u.kickKind=null;
    if(u.refSig)u.refSig.t=(u.refSig.t||0);
    var hv=H.hv;
    var om=5+hv*.52;                        // qadam chastotasi (rad/s)
    var amp=Math.min(1.05,hv/(om*1.15));    // qadam kengligi tezlikka moslanadi
    H.ph+=om*dt;
    var s=Math.sin(H.ph),c=Math.cos(H.ph);
    gaitPose(P,H,amp,s,c,H.tm);

    // bosh to'pga qaraydi
    if(typeof ball!=='undefined'&&ball){
      var bx=ball.position.x-p.position.x,bz=ball.position.z-p.position.z;
      if(Math.hypot(bx,bz)>2){
        var rel=Math.atan2(-bx,-bz)-p.rotation.y;
        rel=Math.atan2(Math.sin(rel),Math.cos(rel));
        P.hy=clamp(rel,-.8,.8)*.6;
      }
    }

    var C=(typeof celeb!=='undefined'&&celeb&&typeof state!=='undefined'&&state==='goal')?celeb:null;
    var mode='gait';
    if(u.slideT>0)mode='slide';
    else if(u.throwing||u.throwT>0)mode='throw';
    else if(C&&C.p===p)mode='celeb';
    else if(u.refSig)mode='ref';
    else if(C&&u.cheer)mode='cheer';
    else if(u.kickT>0)mode='kick';
    else if(C&&C.p.userData.team!==u.team&&u.team)mode='slump';

    if(mode==='slide'){poseSlide(P,p,u);P.hy=0;}
    else if(mode==='throw')poseThrow(P,u);
    else if(mode==='celeb'){poseCeleb(p,u,H,P,C);}
    else if(mode==='cheer')poseCheer(p,u,H,P,C);
    else if(mode==='kick')poseKick(P,u,p);
    else if(mode==='ref')poseRef(P,u.refSig);
    else if(mode==='slump')poseSlump(P);

    if(mode==='gait'||mode==='slump'){
      p.position.y=amp*.065*Math.abs(c);    // yugurishdagi sakrash
    }
    return mode;
  }

  function smoothInto(H,dt){
    var P=H.P;
    if(!H.S){H.S={};for(var i=0;i<KEYS.length;i++)H.S[KEYS[i]]=P[KEYS[i]];return H.S;}
    var f=1-Math.exp(-dt*32),S=H.S;
    for(var j=0;j<KEYS.length;j++){var k=KEYS[j];S[k]+=(P[k]-S[k])*f;}
    return S;
  }

  var _cardTex={};
  function cardSprite(g,col){
    var u=g.userData;
    u.cardS=u.cardS||{};
    if(u.cardS[col])return u.cardS[col];
    var cv=document.createElement('canvas');cv.width=64;cv.height=88;
    var c=cv.getContext('2d');
    c.fillStyle='#111';c.fillRect(0,0,64,88);
    c.fillStyle=col==='red'?'#e01616':'#ffd500';c.fillRect(4,4,56,80);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:true}));
    sp.scale.set(.46,.64,1);sp.visible=false;
    g.add(sp);u.cardS[col]=sp;return sp;
  }
  var _hv=new THREE.Vector3();
  function updateCard(p,u,h){
    var sig=u.refSig,show=sig&&sig.kind==='card'&&sig.t>.3;
    if(u.cardS){for(var c in u.cardS)u.cardS[c].visible=false;}
    if(!show||!h.B.haR)return;
    var sp=cardSprite(p,sig.card==='red'?'red':'yellow');
    h.model.updateMatrixWorld(true);
    h.B.haR.bone.getWorldPosition(_hv);
    p.worldToLocal(_hv);
    sp.position.set(_hv.x,_hv.y+.36,_hv.z);
    sp.visible=true;
  }

  function sync(p,dt){
    var u=p.userData,h=u.human;
    if(!h||!h.B||!u.legL)return;
    var H=u.H;
    buildPose(p,u,H,dt);
    var S=smoothInto(H,dt);
    applyPose(h,S);
    h.holder.position.y=S.dy;
    if(p.userData.style&&p.userData.refSig!==undefined||p.userData.cardS)updateCard(p,u,h);
    // orqadagi raqam/ism tanaga ergashishi uchun
    u.upper.rotation.set(S.cx,S.cy,S.cz);
  }

  // ---------- createPlayer / animatePlayers / addName ni o'rash ----------
  var _create=createPlayer;
  createPlayer=function(x,z,o){
    var g=_create(x,z,o);
    g.userData.style=o;
    try{dress(g);}catch(e){console.error('human dress',e);}
    return g;
  };
  var _addName=addName;
  addName=function(g,txt){
    _addName(g,txt);
    try{
      var u=g.userData;
      if(!u.human||!u.upper)return;
      u.upper.children.forEach(function(c){
        if(c.isMesh&&c.geometry&&c.geometry.type==='PlaneGeometry'&&c.geometry.parameters.width>.9){
          c.position.set(0,.5,.25);c.scale.set(.8,.8,.8);
        }
      });
    }catch(e){}
  };
  var _anim=animatePlayers;
  animatePlayers=function(dt){
    _anim(dt);
    if(!HUMAN||!(dt>0))return;
    try{
      var all=[].concat(homePlayers||[],awayPlayers||[]);
      if(referee)all.push(referee);
      for(var i=0;i<all.length;i++)sync(all[i],dt);
    }catch(e){if(!window.__humanErr){window.__humanErr=1;console.error('human sync',e);}}
  };
})();
