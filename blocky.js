/* ============================================================
   blocky.js — MINECRAFT USLUBIDAGI FUTBOLCHILAR (yagona uslub)
   players.js va game.js DAN KEYIN, rules.js va lighting.js DAN OLDIN ulanadi.
   (human.js, player.glb va GLTFLoader endi KERAK EMAS.)

   - Har bir futbolchi bloklardan yasalgan: bosh, tana, qo'llar, oyoqlar, butsa.
     Pikselli teksturalar: yuz, soch, forma (yoqa, gerb, orqada raqam),
     shorti, paypoq, butsa, darvozabon qo'lqopi.
   - Forma ranglari jamoaga qarab o'zi beriladi (homeColor / awayColor).
   - Gol sevinchlari, hakam ishoralari, karta ko'rsatish ishlaydi.
   - Zarba turlari (volley, bosh bilan, trivela...) o'z harakatiga ega.
   ============================================================ */
(function(){
  if(typeof createPlayer!=='function'||typeof THREE==='undefined'){
    console.warn('blocky.js: players.js topilmadi');
    return;
  }
  var U=.085;                                  // 1 piksel = .085 birlik (futbolchi bo'yi 32 piksel = 2.72)
  var geos={},mats={};
  function H(c){return '#'+('000000'+(c>>>0).toString(16)).slice(-6);}
  function shade(c,f){
    var r=Math.min(255,Math.round(((c>>16)&255)*f)),g=Math.min(255,Math.round(((c>>8)&255)*f)),b=Math.min(255,Math.round((c&255)*f));
    return (r<<16)|(g<<8)|b;
  }
  function lumOf(c){return (((c>>16)&255)*299+((c>>8)&255)*587+(c&255)*114)/255000;}
  function box(w,h,d){var k=w+'_'+h+'_'+d;return geos[k]||(geos[k]=new THREE.BoxGeometry(w,h,d));}

  // pikselli tekstura yasash (w x h piksel, har bir piksel aniq ko'rinadi)
  function tex(w,h,draw){
    var cv=document.createElement('canvas');cv.width=w;cv.height=h;
    var g=cv.getContext('2d');
    var P=function(x,y,col){g.fillStyle=H(col);g.fillRect(x,y,1,1);};
    var R=function(x,y,ww,hh,col){g.fillStyle=H(col);g.fillRect(x,y,ww,hh);};
    draw(P,R,w,h);
    var t=new THREE.CanvasTexture(cv);
    t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
    return t;
  }
  function stdMat(t,color){
    var m=new THREE.MeshStandardMaterial(t?{map:t,roughness:.95,metalness:0}:{color:color,roughness:.95,metalness:0});
    m.userData.baseColor=t?new THREE.Color(1,1,1):new THREE.Color(color);
    m.color.copy(m.userData.baseColor).multiplyScalar(window.BLOCK_EXP||1);
    (window.BLOCK_MATS=window.BLOCK_MATS||[]).push(m);
    return m;
  }

  // 3x5 piksel raqamlar
  var DIG={
    0:['111','101','101','101','111'],1:['010','110','010','010','111'],2:['111','001','111','100','111'],
    3:['111','001','111','001','111'],4:['101','101','111','001','001'],5:['111','100','111','001','111'],
    6:['111','100','111','101','111'],7:['111','001','001','001','001'],8:['111','101','111','101','111'],
    9:['111','101','111','001','111']
  };

  // ---------- materiallar to'plami (bir xil ko'rinish uchun bitta marta yasaladi) ----------
  function kitFor(o){
    var key=[o.kit,o.accent,o.shorts,o.socks,o.boot,o.skin,o.hair,o.hairStyle,o.num,o.numColor,o.stripe,o.sleeve,o.glove,o.pat,o.shoulder,o.shStripe,o.shHem,o.sockBand,o.shTwo].join('_');
    if(mats[key])return mats[key];
    var skin=o.skin||0xe0ac69,skinD=shade(skin,.82),hair=o.hair||0x2b1b10,hs=o.hairStyle||0;
    var kit=o.kit,acc=o.accent,sh=o.shorts,so=o.socks,bt=o.boot,gk=!!o.glove,glove=o.glove||0;
    var slv=o.sleeve||kit,stripe=o.stripe||0;
    var pat=o.pat||0,pc=o.stripe||0,shd=o.shoulder||0,hem=o.shHem||0;
    var shS=(o.shStripe!=null)?o.shStripe:acc;               // shorti yon chizig'i
    var skB=(o.sockBand!=null)?o.sockBand:acc;               // paypoq chizig'i
    // forma naqshi: 1 vertikal, 2 gorizontal, 3 yarmi, 4 diagonal, 5 ko'krak lentasi, 6 ingichka
    var paint=function(R,w,h){
      R(0,0,w,h,kit);
      if(!pat||!pc)return;
      var x,y;
      if(pat===1){for(x=0;x<w;x++){var m=x%4;if(m===1||m===2)R(x,0,1,h,pc);}}
      else if(pat===6){for(x=1;x<w;x+=2)R(x,0,1,h,pc);}
      else if(pat===2){for(y=0;y<h;y++){var mm=y%4;if(mm===2||mm===3)R(0,y,w,1,pc);}}
      else if(pat===3){R(0,0,Math.floor(w/2),h,pc);}
      else if(pat===4){for(y=0;y<h;y++){var cx=Math.round(y*(w-2)/(h-1));R(cx,y,2,1,pc);}}
      else if(pat===5){R(0,3,w,3,pc);}
    };
    var beard=((skin+hair)%5===0)&&hs===0;
    var M={};

    // ----- BOSH -----
    var face=tex(8,8,function(P,R){
      R(0,0,8,8,skin);
      // soch (old tomonda peshona qismi)
      if(hs===8){}
      else if(hs===1)R(0,0,8,1,hair);
      else if(hs===3){R(3,0,2,1,hair);}
      else if(hs===2){R(0,0,8,2,hair);P(0,2,hair);P(7,2,hair);}
      else{R(0,0,8,2,hair);P(0,2,hair);P(7,2,hair);P(1,1,shade(hair,.9));}
      if(hs===4){R(0,1,8,1,acc);}                             // bosh bandi
      // qosh, ko'z, burun, og'iz
      R(1,3,2,1,shade(hair,.8));R(5,3,2,1,shade(hair,.8));
      R(1,4,2,1,0xffffff);R(5,4,2,1,0xffffff);
      P(2,4,0x2a3a7a);P(5,4,0x2a3a7a);
      R(3,5,2,1,skinD);
      R(3,6,2,1,shade(skin,.6));
      if(beard){R(0,5,1,3,hair);R(7,5,1,3,hair);R(1,7,6,1,hair);R(2,6,1,1,hair);R(5,6,1,1,hair);}
    });
    var side=tex(8,8,function(P,R){
      R(0,0,8,8,skin);
      if(hs!==8)R(0,0,8,2,hair);if(hs===1||hs===3)R(0,1,8,1,skin);
      if(hs===0||hs===2||hs===4||hs===6||hs===7||hs===11)R(0,2,3,2,hair);
      if(hs===5||hs===9||hs===10)R(3,0,5,8,hair);
      P(4,4,skinD);                                              // quloq
      if(beard)R(4,5,4,3,hair);
    });
    var back=tex(8,8,function(P,R){
      R(0,0,8,8,hair);
      if(hs===1||hs===3){R(0,4,8,4,skin);R(0,3,8,1,hair);}
      if(hs===0||hs===6||hs===7||hs===11){R(1,6,6,2,skin);}
      if(hs===8)R(0,0,8,8,skin);
    });
    var top=tex(8,8,function(P,R){
      R(0,0,8,8,hair);
      if(hs===3){R(3,0,2,8,shade(hair,1.25));}
      if(hs===8)R(0,0,8,8,skin);
    });
    var chin=tex(8,8,function(P,R){R(0,0,8,8,skin);});
    // BoxGeometry tartibi: +x, -x, +y, -y, +z, -z. Old tomon (o'yinda) = -z
    M.head=[stdMat(side),stdMat(side),stdMat(top),stdMat(chin),stdMat(back),stdMat(face)];

    // ----- TANA (forma) -----
    var tFront=tex(8,12,function(P,R,w,h){
      paint(R,w,h);
      if(shd)R(0,0,w,1,shd);
      // yoqa (V shaklida)
      R(2,0,4,1,acc);R(3,1,2,1,acc);P(3,0,skin);P(4,0,skin);
      P(3,1,skin);P(4,1,skin);P(4,2,acc);P(3,2,acc);
      // gerb va yon soya
      R(5,3,2,2,acc);P(5,3,shade(acc,1.2));
      R(0,10,w,2,shade(kit,.85));
      R(0,0,1,h,shade(kit,.88));R(7,0,1,h,shade(kit,.88));
      if(hem)R(0,11,w,1,hem);
      if(gk){R(0,0,w,1,acc);}
    });
    var tBack=tex(8,12,function(P,R,w,h){
      paint(R,w,h);
      R(0,10,w,2,shade(kit,.85));R(0,0,1,h,shade(kit,.88));R(7,0,1,h,shade(kit,.88));
      if(shd)R(0,0,w,1,shd);
      if(hem)R(0,11,w,1,hem);
      R(2,0,4,1,acc);
      var s=String(o.num===undefined||o.num===null?'':o.num);
      if(s){
        var tw=s.length*3+(s.length-1),x0=Math.floor((8-tw)/2);
        for(var d=0;d<s.length;d++){
          var pat=DIG[s[d]];if(!pat)continue;
          for(var r=0;r<5;r++)for(var c=0;c<3;c++)if(pat[r][c]==='1')P(x0+d*4+c,4+r,o.numColor);
        }
      }
    });
    var tSide=tex(4,12,function(P,R,w,h){
      paint(R,w,h);
      R(0,10,w,2,shade(kit,.85));
      if(shd)R(0,0,w,1,shd);
      if(hem)R(0,11,w,1,hem);
    });
    var tTop=tex(8,4,function(P,R,w,h){R(0,0,w,h,kit);R(2,0,4,2,skin);});
    var tBot=tex(8,4,function(P,R,w,h){R(0,0,w,h,sh);});
    M.torso=[stdMat(tSide),stdMat(tSide),stdMat(tTop),stdMat(tBot),stdMat(tBack),stdMat(tFront)];

    // ----- QO'L -----
    var armSide=tex(4,12,function(P,R,w,h){
      if(gk){R(0,0,w,h,slv);R(0,9,w,3,glove);R(0,8,w,1,shade(slv,.8));}
      else{
        R(0,0,w,h,skin);
        if(!o.sleeve&&pat&&pc){                                   // yeng ham forma naqshida
          var sx,sy;
          if(pat===1||pat===6){R(0,0,w,4,kit);for(sx=(pat===6?1:1);sx<w;sx+=(pat===6?2:2))R(sx,0,1,4,pc);}
          else if(pat===2){R(0,0,w,4,kit);R(0,2,w,1,pc);}
          else if(pat===3||pat===4||pat===5){R(0,0,w,4,kit);R(0,0,2,4,pc);}
          else R(0,0,w,4,slv);
        }else R(0,0,w,4,slv);
        if(shd)R(0,0,w,1,shd);
        R(0,4,w,1,acc);P(0,5,skinD);
      }
    });
    var armTop=tex(4,4,function(P,R,w,h){R(0,0,w,h,shd||slv);});
    var armBot=tex(4,4,function(P,R,w,h){R(0,0,w,h,gk?glove:skin);});
    M.arm=[stdMat(armSide),stdMat(armSide),stdMat(armTop),stdMat(armBot),stdMat(armSide),stdMat(armSide)];

    // ----- OYOQ (shorti, tizza, paypoq, butsa) -----
    var legSide=tex(4,12,function(P,R,w,h){
      R(0,0,w,h,skin);
      R(0,0,w,4,sh);R(0,3,w,1,shade(sh,.85));
      R(0,5,w,1,skB);R(0,6,w,4,so);R(0,8,w,1,shade(so,.88));
      R(0,10,w,2,bt);R(0,11,w,1,shade(bt,.6));
    });
    var legOut=tex(4,12,function(P,R,w,h){                       // tashqi yon: shorti chizig'i
      R(0,0,w,h,skin);
      R(0,0,w,4,sh);R(1,0,1,4,shS);if(o.shTwo)R(2,0,1,4,shS);
      R(0,5,w,1,skB);R(0,6,w,4,so);R(0,8,w,1,shade(so,.88));
      R(0,10,w,2,bt);R(0,11,w,1,shade(bt,.6));
    });
    var legTop=tex(4,4,function(P,R,w,h){R(0,0,w,h,sh);});
    var legBot=tex(4,4,function(P,R,w,h){R(0,0,w,h,shade(bt,.5));});
    M.legL=[stdMat(legSide),stdMat(legOut),stdMat(legTop),stdMat(legBot),stdMat(legSide),stdMat(legSide)];
    M.legR=[stdMat(legOut),stdMat(legSide),stdMat(legTop),stdMat(legBot),stdMat(legSide),stdMat(legSide)];

    M.toe=stdMat(null,bt);
    M.hair=stdMat(null,hair);
    M.acc=stdMat(null,acc);
    return mats[key]=M;
  }

  // ---------- Futbolchi yasash ----------
  function buildBlocky(x,z,o){
    var M=kitFor(o),gk=!!o.glove,hs=o.hairStyle||0;
    var group=new THREE.Group();
    group.position.set(x,0,z);
    scene.add(group);
    function mesh(par,g,m,px,py,pz){
      var me=new THREE.Mesh(g,m);me.position.set(px,py,pz);par.add(me);return me;
    }
    // yuqori tana (belda egiladi)
    var upper=new THREE.Group();upper.position.set(0,12*U,0);group.add(upper);
    mesh(upper,box(8*U,12*U,4*U),M.torso,0,6*U,0);

    // bosh (bo'yinda aylanadi)
    var headG=new THREE.Group();headG.position.set(0,12*U,0);upper.add(headG);
    mesh(headG,box(8*U,8*U,8*U),M.head,0,4*U,0);
    if(hs===2){mesh(headG,box(10.4*U,5*U,10.4*U),M.hair,0,8.4*U,.4*U);}                // afro
    if(hs===3){mesh(headG,box(1.6*U,2.4*U,8.4*U),M.hair,0,9.2*U,0);}                   // mohawk
    if(hs===4){mesh(headG,box(2.4*U,2.4*U,2.4*U),M.hair,0,8.6*U,4.6*U);}                // tugun
    if(hs===0||hs===1||hs===5||hs===6||hs===7||hs===9||hs===10){mesh(headG,box(8.6*U,1.2*U,8.6*U),M.hair,0,8.2*U,0);}   // soch qalinligi
    if(hs===5){mesh(headG,box(8.8*U,10*U,2*U),M.hair,0,1*U,4.7*U);}                    // uzun soch
    if(hs===6){mesh(headG,box(8.6*U,2.6*U,4*U),M.hair,0,9.4*U,-2.4*U);}                // kokil
    if(hs===7){mesh(headG,box(2.4*U,2.4*U,2.4*U),M.hair,-3.2*U,9.2*U,0);mesh(headG,box(2.4*U,2.4*U,2.4*U),M.hair,3.2*U,9.2*U,0);}  // ikki tugun
    if(hs===9){mesh(headG,box(7*U,6*U,2*U),M.hair,0,1.5*U,4.7*U);}                      // mallet
    if(hs===10){for(var di=-2;di<=2;di++)mesh(headG,box(1.5*U,7*U,1.5*U),M.hair,di*1.9*U,2.5*U,4.7*U);
      mesh(headG,box(1.5*U,6*U,1.5*U),M.hair,-4.7*U,3*U,2*U);mesh(headG,box(1.5*U,6*U,1.5*U),M.hair,4.7*U,3*U,2*U);}  // dreadlok
    if(hs===11){mesh(headG,box(9*U,2.2*U,9*U),M.acc,0,8.5*U,0);mesh(headG,box(8*U,.7*U,4.4*U),M.acc,0,7.9*U,-6.2*U);}  // kepka

    // qo'llar (yelkadan aylanadi)
    function mkArm(side){
      var g=new THREE.Group();g.position.set(6*U*side,11*U,0);upper.add(g);
      mesh(g,box(4*U,12*U,4*U),M.arm,0,-5*U,0);
      g.rotation.z=.1*side;
      return g;
    }
    var armL=mkArm(-1),armR=mkArm(1);

    // oyoqlar (sondan aylanadi) va butsa
    function mkLeg(side){
      var g=new THREE.Group();g.position.set(2*U*side,12*U,0);group.add(g);
      mesh(g,box(4*U,12*U,4*U),side<0?M.legL:M.legR,0,-6*U,0);
      mesh(g,box(4.2*U,2*U,2.6*U),M.toe,0,-11*U,-3.2*U);                                // butsa uchi
      return g;
    }
    var legL=mkLeg(-1),legR=mkLeg(1);

    // yerdagi soya
    var blob=new THREE.Mesh(new THREE.CircleGeometry(.85,16),(typeof getBlobMat==='function')?getBlobMat():new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.28}));
    blob.rotation.x=-Math.PI/2;blob.position.y=.04;group.add(blob);

    if(o.height||o.build){var hb=o.build||1;group.scale.set(hb,o.height||1,hb);}
    group.userData={legL:legL,legR:legR,armL:armL,armR:armR,upper:upper,headG:headG,kickT:0,ph:0,sw:0,numColor:o.numColor,style:o,blocky:true};
    return group;
  }

  createPlayer=function(x,z,o){return buildBlocky(x,z,o);};

  // ism yozuvi tananing orqasida, raqam tepasida
  if(typeof addName==='function'){
    var _an=addName;
    addName=function(g,txt){
      _an(g,txt);
      try{
        var u=g.userData;
        if(!u.blocky||!u.upper)return;
        u.upper.children.forEach(function(c){
          if(c.isMesh&&c.geometry&&c.geometry.type==='PlaneGeometry'&&c.geometry.parameters.width>.9){
            c.position.set(0,10.2*U,2.15*U);c.scale.set(.78,.78,.78);
          }
        });
      }catch(e){}
    };
  }

  // ---------- Qo'shimcha harakatlar (animatePlayers dan keyin) ----------
  function clamp(v,a,b){return v<a?a:(v>b?b:v);}
  var cardSp={};
  function cardSprite(ref,col){
    var u=ref.userData;
    if(cardSp[col]&&cardSp[col].parent===u.armR)return cardSp[col];
    var cv=document.createElement('canvas');cv.width=64;cv.height=88;
    var g=cv.getContext('2d');
    g.fillStyle='#111';g.fillRect(0,0,64,88);
    g.fillStyle=col==='red'?'#e01616':'#ffd500';g.fillRect(4,4,56,80);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv)}));
    sp.scale.set(.46,.64,1);sp.position.set(0,-12*U-.3,0);sp.visible=false;
    u.armR.add(sp);cardSp[col]=sp;
    return sp;
  }
  var REFPOSE={whistle:[2.2,.08],up:[3.05,.12],card:[3.05,.14],spot:[1.1,.04],center:[1.25,.04],point:[1.57,.04]};
  function post(p,dt){
    var u=p.userData;
    if(!u.blocky)return;
    // bosh to'pga qaraydi
    if(u.headG&&typeof ball!=='undefined'&&ball){
      var bx=ball.position.x-p.position.x,bz=ball.position.z-p.position.z,yaw=0;
      if(Math.hypot(bx,bz)>2&&Math.abs(p.rotation.x)<.3){
        var rel=Math.atan2(-bx,-bz)-p.rotation.y;
        rel=Math.atan2(Math.sin(rel),Math.cos(rel));
        yaw=clamp(rel,-.9,.9)*.7;
      }
      u.headG.rotation.y+=(yaw-u.headG.rotation.y)*Math.min(1,dt*8);
    }
    // zarba turlari
    var kk=u.kickKind;
    if(u.kickT>0){
      var t=1-u.kickT/.28,f=Math.sin(Math.PI*clamp(t*1.3+.12,0,1));
      if(kk==='header'){
        u.upper.rotation.x=-.55*f;u.legL.rotation.x=.4*f;u.legR.rotation.x=.3*f;
        u.armL.rotation.z=-1.1*f;u.armR.rotation.z=1.1*f;
        p.position.y=.6*Math.sin(Math.PI*clamp(t,0,1));
      }else if(kk){
        var hi=kk==='volley'?2.0:(kk==='poke'?.9:(kk==='chip'?1.15:1.5));
        u.legR.rotation.x=hi*f;u.legL.rotation.x=-.2*f;
        u.upper.rotation.x=(kk==='volley'?.35:.08)*f;
        if(kk==='trivela')u.legR.rotation.z=.45*f;
        if(kk==='volley')p.position.y=.3*Math.sin(Math.PI*clamp(t,0,1));
        u.armL.rotation.x=.5*f;u.armR.rotation.x=-.6*f;
      }
    }else if(kk)u.kickKind=null;
    // hakam ishoralari
    if(p===referee){
      var sg=u.refSig;
      if(sg&&REFPOSE[sg.kind]){
        var rp=REFPOSE[sg.kind];
        u.armR.rotation.x=rp[0];u.armR.rotation.z=rp[1];
      }
      var showCard=!!(sg&&sg.kind==='card'&&sg.t>.3);
      ['yellow','red'].forEach(function(c){
        var sp=cardSprite(p,c);
        sp.visible=showCard&&((sg.card==='red')===(c==='red'));
      });
    }
  }
  var _anim=animatePlayers;
  animatePlayers=function(dt){
    _anim(dt);
    if(!(dt>0))return;
    try{
      var all=[].concat(homePlayers||[],awayPlayers||[]);
      if(referee)all.push(referee);
      for(var i=0;i<all.length;i++)post(all[i],dt);
    }catch(e){if(!window.__blkErr){window.__blkErr=1;console.error('blocky post',e);}}
  };
  // yangi o'yin: materiallarni qayta ishlatish uchun to'plamni saqlab qolamiz
  console.log('blocky.js yuklandi: Minecraft uslubi');

})();
