/* ============================================================
   stadiums.js — 5 ta stadion: BERNABÉU, CAMP NOU, ETIHAD, ALLIANZ ARENA, ANFIELD
   - index.html da city.js DAN KEYIN ulanadi.
   - stadium.js, city.js, game.js ga TEGMAYDI. buildStadium, cityShell, cityBuildings
     va cityTrees funksiyalarini o'raydi. Xato bo'lsa, o'yin eskicha ishlayveradi.
   - Tanlangan stadion: window.STADIUM_ID (yoki localStorage 'fo_stadium').
     BERNABÉU tanlansa, hech narsa o'zgarmaydi (eski ko'rinish).
   ============================================================ */
(function(){
  if(typeof buildStadium!=='function'||typeof cityShell!=='function'||typeof cityBuildings!=='function'){
    console.warn('stadiums.js: kerakli funksiyalar topilmadi');
    return;
  }

  // ---------- STADIONLAR MA'LUMOTI ----------
  var STADIUMS={
    bernabeu:{id:'bernabeu',name:'SANTIAGO BERNABÉU',place:'MADRID • ISPANIYA',club:'REAL MADRID'},
    campnou:{
      id:'campnou',name:'CAMP NOU',place:'BARSELONA • ISPANIYA',club:'FC BARCELONA',
      banner:{bg:'#ffffff',fg:'#a50044',text:'CAMP NOU  •  VISCA BARÇA  •  CAMP NOU'},
      board:{bg:'#a50044',fg:'#ffd24a',text:'FOOTBALL ONLINE  •  VISCA BARÇA  •'},
      fans:['#1d3f9c','#1d3f9c','#a50044','#a50044','#a50044','#edc45c','#e8ecff','#1d3f9c'],
      crowdBg:'#16204a',flags:[0xa50044,0x1d3f9c,0xedc45c,0xa50044,0xffffff],
      bowl:{tiers:[[0,15,.3,10],[17,31,12,25.5],[33.5,46,28,43]],tunnelX:43},
      shell:{style:'camp',off:1.6,roof:null,rim:{color:0xd8d0bc,w:2.6,h:1.2},strip:true,
             text:'FC BARCELONA',textCol:'#ffe27a',textGlow:'#a50044',text2:'CAMP NOU'},
      lattice:true,floodlights:true,
      city:{kind:'camp'}
    },
    etihad:{
      id:'etihad',name:'ETIHAD STADIUM',place:'MANCHESTER • INGLIZ',club:'MANCHESTER CITY',
      banner:{bg:'#ffffff',fg:'#1c5fa8',text:'ETIHAD STADIUM  •  CITIZENS  •  ETIHAD STADIUM'},
      board:{bg:'#6cabdd',fg:'#ffffff',text:'FOOTBALL ONLINE  •  CITIZENS  •'},
      fans:['#6cabdd','#6cabdd','#6cabdd','#9bc8ee','#1c2c5b','#e8ecff','#ffffff','#6cabdd'],
      crowdBg:'#142a4a',flags:[0x6cabdd,0xffffff,0x1c2c5b,0x6cabdd,0xffffff],
      bowl:{tiers:[[0,15,.3,10],[17,31,12,25.5]],tunnelX:43},
      shell:{style:'etihad',off:1.6,roof:{color:0x8a94a2,hole:17,tex:'panel',h:1.4},
             rim:{color:0xd7dde6,w:1.6,h:.8},text:'MANCHESTER CITY',textCol:'#e9f7ff',textGlow:'#6cabdd',
             text2:'ETIHAD STADIUM'},
      towers:true,
      city:{kind:'etihad'}
    },
    allianz:{
      id:'allianz',name:'ALLIANZ ARENA',place:'MYUNXEN • GERMANIYA',club:'FC BAYERN',
      banner:{bg:'#ffffff',fg:'#dc052d',text:'ALLIANZ ARENA  •  MIA SAN MIA  •  ALLIANZ ARENA'},
      board:{bg:'#dc052d',fg:'#ffffff',text:'FOOTBALL ONLINE  •  MIA SAN MIA  •'},
      fans:['#dc052d','#dc052d','#dc052d','#ffffff','#ffffff','#0066b2','#e8ecff','#dc052d'],
      crowdBg:'#3a0a16',flags:[0xdc052d,0xffffff,0x0066b2,0xdc052d,0xffffff],
      bowl:{tiers:[[0,15,.3,10],[17,31,12,25.5]],tunnelX:43},
      shell:{style:'allianz',off:1.6,roof:{color:0xb9c0cc,hole:13,tex:'diamond',h:1.6},
             rim:{color:0xffe1e4,w:1.2,h:.7},redRing:true,text:'FC BAYERN',textCol:'#ffffff',textGlow:'#ff4a5c',
             text2:'ALLIANZ ARENA'},
      city:{kind:'allianz'}
    },
    anfield:{
      id:'anfield',name:'ANFIELD',place:'LIVERPOOL • INGLIZ',club:'LIVERPOOL FC',
      banner:{bg:'#c8102e',fg:'#ffffff',text:'THIS IS ANFIELD  •  YNWA  •  THIS IS ANFIELD'},
      board:{bg:'#c8102e',fg:'#ffffff',text:'FOOTBALL ONLINE  •  YNWA  •'},
      fans:['#c8102e','#c8102e','#c8102e','#ffffff','#ffffff','#f6eb61','#00b2a9','#c8102e'],
      crowdBg:'#3a0c12',flags:[0xc8102e,0xffffff,0xf6eb61,0xc8102e,0xffffff],
      stand:{kx:1.1,px:43,kz:.92,pz:61,tunnelX:38.8,noRoof:true,noWall:true},
      shell:{style:'anfield',OX:76,OZ:88,textCol:'#ffffff',textGlow:'#ff3b4d',text:'LIVERPOOL FC',text2:'THIS IS ANFIELD'},
      city:{kind:'anfield'}
    }
  };
  window.STADIUMS=STADIUMS;
  window.STADIUM_ORDER=['bernabeu','campnou','etihad','allianz','anfield'];

  function curId(){
    var id=window.STADIUM_ID;
    if(!id){try{id=localStorage.getItem('fo_stadium');}catch(e){}}
    return STADIUMS[id]?id:'bernabeu';
  }
  function cur(){return STADIUMS[curId()];}
  window.currentStadium=cur;
  window.setStadium=function(id){
    if(!STADIUMS[id])return;
    window.STADIUM_ID=id;
    try{localStorage.setItem('fo_stadium',id);}catch(e){}
  };

  // ---------- Yordamchilar ----------
  function cvsT(w,h,fn){
    var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
    var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
  }
  function rnd(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
  var BM=function(o){return new THREE.MeshBasicMaterial(o);};

  var FACADE={
    camp:{u:36,v:40,draw:function(g,w,h){
      g.fillStyle='#b4a890';g.fillRect(0,0,w,h);
      for(var x=0;x<w;x+=32){g.fillStyle='#d6cbb2';g.fillRect(x,0,10,h);g.fillStyle='#7d725f';g.fillRect(x+10,0,3,h);}
      var r=rnd(7);
      for(var y=h*.12;y<h*.9;y+=h*.18){
        for(var x2=14;x2<w;x2+=32){g.fillStyle='#1d2430';g.fillRect(x2,y,14,h*.09);
          if(r()<.5){g.fillStyle='#ffd98a';g.fillRect(x2+2,y+2,10,h*.09-4);}}
      }
      g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,h*.92,w,h*.08);
    }},
    etihad:{u:36,v:34,draw:function(g,w,h){
      g.fillStyle='#3d4859';g.fillRect(0,0,w,h);
      for(var x=0;x<w;x+=16){g.fillStyle='#7f8ea3';g.fillRect(x,0,2,h);}
      var r=rnd(9);
      for(var y=h*.1;y<h*.85;y+=h*.16){for(var x2=0;x2<w;x2+=16){
        g.fillStyle=r()<.5?'#ffe9a8':'#1b2433';g.fillRect(x2+3,y,10,h*.1);}}
      g.fillStyle='#6cabdd';g.fillRect(0,h*.93,w,h*.07);
    }},
    allianz:{u:26,v:26,draw:function(g,w,h){
      g.fillStyle='#ff2b3d';g.fillRect(0,0,w,h);
      var s=64;
      for(var y=-s;y<h+s;y+=s){for(var x=-s;x<w+s;x+=s){
        var ox=((y/s)%2===0)?0:s/2;
        g.beginPath();g.moveTo(x+ox+s/2,y);g.lineTo(x+ox+s,y+s/2);g.lineTo(x+ox+s/2,y+s);g.lineTo(x+ox,y+s/2);g.closePath();
        var gr=g.createRadialGradient(x+ox+s/2,y+s/2,2,x+ox+s/2,y+s/2,s/2);
        gr.addColorStop(0,'#ff7480');gr.addColorStop(1,'#d3182b');
        g.fillStyle=gr;g.fill();g.strokeStyle='#ffd3d8';g.lineWidth=2.5;g.stroke();
      }}
    }},
    anfield:{u:32,v:30,draw:function(g,w,h){
      g.fillStyle='#3a1a16';g.fillRect(0,0,w,h);
      var r=rnd(3),bw=32,bh=14;
      for(var y=0,row=0;y<h;y+=bh,row++){for(var x=-(row%2)*bw/2;x<w;x+=bw){
        var l=.85+r()*.3;g.fillStyle='rgb('+(165*l|0)+','+(62*l|0)+','+(46*l|0)+')';g.fillRect(x+1,y+1,bw-2,bh-2);}}
      for(var yy=h*.2;yy<h*.85;yy+=h*.32){for(var xx=10;xx<w;xx+=48){
        g.fillStyle='#1a0f10';g.fillRect(xx,yy,22,36);g.fillStyle=r()<.5?'#ffd98a':'#2a2024';g.fillRect(xx+3,yy+3,16,30);}}
      g.fillStyle='#e9d9c0';g.fillRect(0,0,w,6);
    }}
  };
  var ROOFTEX={
    panel:{u:24,draw:function(g,w,h){g.fillStyle='#8a94a2';g.fillRect(0,0,w,h);g.strokeStyle='#6e7886';g.lineWidth=2;
      for(var i=0;i<=w;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();}
      for(var j=0;j<=h;j+=32){g.beginPath();g.moveTo(0,j);g.lineTo(w,j);g.stroke();}}},
    diamond:{u:22,draw:function(g,w,h){g.fillStyle='#c9cfd9';g.fillRect(0,0,w,h);g.strokeStyle='#8f98a8';g.lineWidth=2;var s=32;
      for(var y=-s;y<h+s;y+=s){for(var x=-s;x<w+s;x+=s){var ox=((y/s)%2===0)?0:s/2;
        g.beginPath();g.moveTo(x+ox+s/2,y);g.lineTo(x+ox+s,y+s/2);g.lineTo(x+ox+s/2,y+s);g.lineTo(x+ox,y+s/2);g.closePath();g.stroke();}}}},
    truss:{u:20,draw:function(g,w,h){g.fillStyle='#e9edf2';g.fillRect(0,0,w,h);g.strokeStyle='#8a94a2';g.lineWidth=3;
      for(var x=-h;x<w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x+h,h);g.moveTo(x+h,0);g.lineTo(x,h);g.stroke();}}}
  };

  // ---------- Perimetr (har bir halqada nuqtalar soni bir xil) ----------
  var NA=22,NB=30,NC=12;
  function perim(hx,hz,r){
    r=Math.max(.5,Math.min(r,hx-.3,hz-.3));
    var pts=[],P=Math.PI;
    function line(x1,z1,x2,z2,n){for(var i=0;i<n;i++)pts.push([x1+(x2-x1)*i/n,z1+(z2-z1)*i/n]);}
    function arc(cx,cz,a0,a1){for(var i=0;i<NC;i++){var a=a0+(a1-a0)*i/NC;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r]);}}
    line(-hx+r,-hz,hx-r,-hz,NA);arc(hx-r,-hz+r,-P/2,0);
    line(hx,-hz+r,hx,hz-r,NB);arc(hx-r,hz-r,0,P/2);
    line(hx-r,hz,-hx+r,hz,NA);arc(-hx+r,hz-r,P/2,P);
    line(-hx,hz-r,-hx,-hz+r,NB);arc(-hx+r,-hz+r,P,P*1.5);
    return pts;
  }
  // ikki halqa orasidagi lenta (a: [hx,hz,r,y], b: [hx,hz,r,y])
  function strip(parent,A,B,tex,uUnits,vUnits,color){
    var pa=perim(A[0],A[1],A[2]),pb=perim(B[0],B[1],B[2]),n=pa.length;
    var pos=[],uv=[],idx=[],len=0;
    var slope=Math.hypot(B[0]-A[0],B[3]-A[3]);
    for(var i=0;i<=n;i++){
      var a=pa[i%n],b=pb[i%n];
      if(i>0){var q=pa[(i-1)%n];len+=Math.hypot(a[0]-q[0],a[1]-q[1]);}
      pos.push(a[0],A[3],a[1],b[0],B[3],b[1]);
      uv.push(len/uUnits,0,len/uUnits,slope/vUnits);
      if(i>0){var k=(i-1)*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    var m=new THREE.Mesh(g,BM(tex?{map:tex,side:THREE.DoubleSide}:{color:color,side:THREE.DoubleSide}));
    parent.add(m);return m;
  }

  // ---------- Oval tosh (tribunalar halqasi) ----------
  var IN={hx:41,hz:58.5,r:5};
  function buildBowl(S){
    var B=S.bowl,T=B.tiers,root=new THREE.Group();scene.add(root);
    var crowd=(typeof crowdTexs!=='undefined'&&crowdTexs.length)?crowdTexs[0]:null;
    var ban=null;
    scene.traverse(function(o){var im=o.material&&o.material.map&&o.material.map.image;
      if(!ban&&im&&im.width===1024&&im.height===64)ban=o.material.map;});
    T.forEach(function(t,i){
      var A=[IN.hx+t[0],IN.hz+t[0],IN.r+t[0],t[2]],Bb=[IN.hx+t[1],IN.hz+t[1],IN.r+t[1],t[3]];
      var tx=null;
      if(crowd){tx=crowd.clone();tx.needsUpdate=true;tx.repeat.set(1,1);crowdTexs.push(tx);}
      // yo'l-yo'l ranglar (o'rindiqlar)
      var m=strip(root,A,Bb,tx,10,6,0x203060);
      // old tomondagi devor (keyingi qavat ostida)
      if(i+1<T.length){
        var n=T[i+1];
        var C=[IN.hx+t[1],IN.hz+t[1],IN.r+t[1],t[3]],D=[IN.hx+n[0],IN.hz+n[0],IN.r+n[0],n[2]];
        var bt=ban?ban.clone():null;if(bt){bt.needsUpdate=true;}
        strip(root,C,[IN.hx+t[1]+.01,IN.hz+t[1]+.01,IN.r+t[1]+.01,n[2]],bt,70,Math.max(1,n[2]-t[3]),0x16203e);
        // gorizontal yo'lak
        strip(root,[IN.hx+t[1],IN.hz+t[1],IN.r+t[1],n[2]],[IN.hx+n[0],IN.hz+n[0],IN.r+n[0],n[2]],null,10,6,0x2a3042);
      }
    });
    // pastki chegara (maydon yoni)
    strip(root,[IN.hx,IN.hz,IN.r,0],[IN.hx,IN.hz,IN.r,T[0][2]],null,10,6,0x16203e);
    return root;
  }

  // ---------- Qobiq (fasad + tom) ----------
  var shellRoot=null;
  function ringMesh(parent,hx,hz,r,hhx,hhz,hr,h,y,color,tex,tu){
    var m=cityRing(parent,hx,hz,r,hhx,hhz,hr,h,y,color);
    if(tex){tex.repeat.set(1/tu,1/tu);m.material=BM({map:tex});}
    return m;
  }
  function labelRoof(parent,str,col,glow,cx,y,wd){
    var tx=cityText(str,1024,256,'bold 120px Arial',col,glow,30);
    [[-cx,-Math.PI/2],[cx,Math.PI/2]].forEach(function(a){
      var g=new THREE.PlaneGeometry(wd,wd/4);g.rotateX(-Math.PI/2);g.rotateY(a[1]);
      var m=new THREE.Mesh(g,cityTextMat(tx));m.position.set(a[0],y,0);parent.add(m);
    });
  }
  function labelWall(parent,str,hx,hz,y,wd,ht,col,glow,font){
    var tx=cityText(str,1024,128,font||'bold 64px Arial',col,glow,10);
    [[hx+.6,Math.PI/2],[-hx-.6,-Math.PI/2]].forEach(function(a){
      var m=new THREE.Mesh(new THREE.PlaneGeometry(wd,ht),cityTextMat(tx));
      m.position.set(a[0],y,0);m.rotation.y=a[1];parent.add(m);
    });
  }
  function buildOvalShell(parent,S){
    var C=S.shell,T=S.bowl.tiers,top=T[T.length-1],d=top[1]+C.off;
    var hx=IN.hx+d,hz=IN.hz+d,r=IN.r+d,H=top[3]+3;
    var f=FACADE[C.style],tex=cvsT(256,256,f.draw);
    strip(parent,[hx,hz,r,0],[hx,hz,r,H],tex,f.u,f.v);
    // plaza halqasi
    if(hx<82)cityRing(parent,82,102,26,hx,hz,r,0,.15,0x3b6f9a);
    var yTop=H;
    if(C.roof){
      var R=C.roof,hd=IN.hx+R.hole,hzd=IN.hz+R.hole,hr=IN.r+R.hole;
      var rt=cvsT(256,256,ROOFTEX[R.tex].draw);
      ringMesh(parent,hx,hz,r,hd,hzd,hr,R.h,H,R.color,rt,ROOFTEX[R.tex].u);
      yTop=H+R.h;
      if(C.rim){
        ringMesh(parent,hx,hz,r,hx-C.rim.w,hz-C.rim.w,Math.max(2,r-C.rim.w),C.rim.h,yTop,C.rim.color);
        ringMesh(parent,hd+C.rim.w,hzd+C.rim.w,hr+C.rim.w,hd,hzd,hr,C.rim.h,yTop,C.rim.color);
      }
      if(C.redRing)ringMesh(parent,hd+.1,hzd+.1,hr+.1,hd-.4,hzd-.4,hr-.4,5,H-5,0xff3040);
      var band=hx-hd;
      labelRoof(parent,C.text,C.textCol,C.textGlow,(hx+hd)/2,yTop+C.rim.h*0+.2+(C.rim?C.rim.h:0),Math.min(64,band*1.5));
    }else{
      if(C.rim){
        ringMesh(parent,hx,hz,r,hx-C.rim.w,hz-C.rim.w,Math.max(2,r-C.rim.w),C.rim.h,H,C.rim.color);
      }
      if(C.strip){            // yorug' chiroqlar halqasi
        ringMesh(parent,hx-.2,hz-.2,r-.2,hx-1.4,hz-1.4,r-1.4,.5,H+C.rim.h,0xeaf6ff);
      }
      labelWall(parent,C.text,0,hz,H*.5,60,15,C.textCol,C.textGlow,'bold 100px Arial');
      // fasad oldidagi yozuv (z tomonlar)
      var tx=cityText(C.text,1024,256,'bold 120px Arial',C.textCol,C.textGlow,30);
      [[hz+.6,0],[-hz-.6,Math.PI]].forEach(function(a){
        var m=new THREE.Mesh(new THREE.PlaneGeometry(56,14),cityTextMat(tx));
        m.position.set(0,H*.55,a[0]);m.rotation.y=a[1];parent.add(m);
      });
    }
    labelWall(parent,C.text2,hx,hz,7,40,5,'#ffffff','#7fb8ff');
    shellRoot=parent;
    S._H=H;S._hx=hx;S._hz=hz;S._r=r;
  }

  // ---------- Anfield: to'rtburchak, g'isht fasad, ikki yonda oq tom ----------
  function buildAnfieldShell(parent,S){
    var C=S.shell,OX=C.OX,OZ=C.OZ,H=24;
    var f=FACADE.anfield,tex=cvsT(256,256,f.draw);
    strip(parent,[OX,OZ,5,0],[OX,OZ,5,H],tex,f.u,f.v);
    cityRing(parent,82,102,26,OX,OZ,5,0,.15,0x3b6f9a);
    // uzun tomonlar: balandroq devor + oq tom (po'lat fermalar bilan)
    var tt=cvsT(256,256,ROOFTEX.truss.draw);
    var rr=cvsT(256,256,function(g,w,h){g.fillStyle='#8e1a2b';g.fillRect(0,0,w,h);g.strokeStyle='#6c1220';g.lineWidth=3;
      for(var i=0;i<w;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();}});
    [-1,1].forEach(function(s){
      var wt=tex.clone();wt.needsUpdate=true;wt.repeat.set(OZ*2/f.u,34/f.v);
      var w=new THREE.Mesh(new THREE.BoxGeometry(1.2,34,OZ*2),BM({map:wt}));
      w.position.set(s*OX,17,0);parent.add(w);
      var tr=tt.clone();tr.needsUpdate=true;tr.repeat.set(OZ*2/20,40/20);
      var roof=new THREE.Mesh(new THREE.BoxGeometry(44,1.6,OZ*2),BM({map:tr}));
      roof.position.set(s*(OX-20),34.5,0);roof.rotation.z=s*.07;parent.add(roof);
      // po'lat ferma (yuqoridan ko'rinadigan)
      var tb=new THREE.Mesh(new THREE.BoxGeometry(2,5,OZ*2),BM({color:0xb5bcc8}));
      tb.position.set(s*(OX-38),38,0);parent.add(tb);
      // ichki chekka qizil
      var ed=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.6,OZ*2),BM({color:0xc8102e}));
      ed.position.set(s*(OX-42),33.5,0);parent.add(ed);
    });
    // uchlar: past qizil tom
    [-1,1].forEach(function(s){
      var tr2=rr.clone();tr2.needsUpdate=true;tr2.repeat.set(OX*2/20,22/20);
      var roof=new THREE.Mesh(new THREE.BoxGeometry(OX*2-44,1.4,22),BM({map:tr2}));
      roof.position.set(0,H+1,s*(OZ-11));parent.add(roof);
    });
    var tx=cityText(C.text,1024,256,'bold 120px Arial',C.textCol,C.textGlow,30);
    [[OZ+.7,0],[-OZ-.7,Math.PI]].forEach(function(a){
      var m=new THREE.Mesh(new THREE.PlaneGeometry(50,12.5),cityTextMat(tx));
      m.position.set(0,H*.62,a[0]);m.rotation.y=a[1];parent.add(m);
    });
    labelWall(parent,C.text2,OX+.6,OZ,8,40,5,'#ffffff','#ffcc88');
    S._H=34;S._hx=OX;S._hz=OZ;
  }

  var _cityShell=cityShell;
  cityShell=function(parent){
    var S=cur();
    if(S.id==='bernabeu')return _cityShell(parent);
    try{
      if(S.bowl)buildOvalShell(parent,S);
      else buildAnfieldShell(parent,S);
    }catch(e){console.error('stadiums shell',e);try{_cityShell(parent);}catch(e2){}}
  };

  // ---------- Atrof: shahar uslubi ----------
  var PARK_LOT=null;
  function lotTex(){
    if(PARK_LOT)return PARK_LOT;
    PARK_LOT=cvsT(128,128,function(g,w,h){g.fillStyle='#262d3b';g.fillRect(0,0,w,h);g.fillStyle='#8892a4';
      for(var x=6;x<w;x+=16)g.fillRect(x,8,2,50),g.fillRect(x,70,2,50);});
    return PARK_LOT;
  }
  function flat(parent,x,z,w,d,color,tex){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),BM(tex?{map:tex}:{color:color}));
    m.rotation.x=-Math.PI/2;m.position.set(x,.18,z);
    if(tex){var t=tex.clone();t.needsUpdate=true;t.repeat.set(w/16,d/16);m.material.map=t;}
    parent.add(m);return m;
  }
  var CITY={
    camp:{pitch:40,per:2,skip:.05,w:[11,15],h:[16,34],tint:[1,.82,.62],lots:true,trees:.5,dense:true},
    etihad:{pitch:52,per:1,skip:.38,w:[18,26],h:[7,11],tint:[.7,.78,.9],tower:.2,lots:true,trees:.8},
    allianz:{pitch:56,per:1,skip:.62,w:[14,20],h:[8,20],tint:[.9,.92,.96],lots:true,trees:2.4},
    anfield:{pitch:36,rows:true,skip:.16,h:[6,8.5],tint:[.9,.5,.38],trees:1.0}
  };
  var _cityBuildings=cityBuildings, _cityTrees=cityTrees;
  var greenList=[];
  cityBuildings=function(parent){
    var S=cur(),K=S.city&&CITY[S.city.kind];
    if(!K)return _cityBuildings(parent);
    try{
      var r=rnd(77+S.id.length*13),P=[],U=[],Cc=[];
      greenList=[];
      function addBox(x,z,w,h,d,k){
        var g=new THREE.BoxGeometry(w,h,d).toNonIndexed();g.translate(x,h/2,z);
        var p=g.attributes.position,u=g.attributes.uv;
        for(var i=0;i<p.count;i++){
          P.push(p.getX(i),p.getY(i),p.getZ(i));
          var face=Math.floor(i/6);
          if(face===2||face===3)U.push(.01,.01);
          else{var hs=(face<2)?d:w;U.push(u.getX(i)*hs/8,u.getY(i)*h/12.8);}
          Cc.push(K.tint[0]*k,K.tint[1]*k,K.tint[2]*k);
        }
        g.dispose();
      }
      var pitch=K.pitch,half=Math.ceil(330/pitch);
      for(var i=-half;i<=half;i++)for(var j=-half;j<=half;j++){
        var cx=i*pitch,cz=j*pitch;
        if(Math.abs(cx)<142&&Math.abs(cz)<162)continue;
        if(Math.abs(cx)>330||Math.abs(cz)>330)continue;
        var dist=Math.max(Math.abs(cx),Math.abs(cz)*.85);
        if(r()<K.skip){
          greenList.push([cx,cz,pitch*.8,pitch*.8]);
          if(K.lots&&r()<.55)flat(parent,cx,cz,pitch*.7,pitch*.6,0,lotTex());
          continue;
        }
        if(K.rows){            // g'isht uylar qatori (terrace)
          var alt=((i+j)&1)===0;
          for(var row=0;row<2;row++)for(var n=0;n<5;n++){
            var hw=5.2,hd=13,h=K.h[0]+r()*(K.h[1]-K.h[0]);
            var ox=alt?-12+row*14:-8+n*4.2*1.0;
            var px=alt?(cx-12+row*14):(cx-8.4+n*(hw+.3));
            var pz=alt?(cz-10.5+n*(hw+.3)):(cz-9+row*14);
            if(alt)addBox(px,pz,hd,h,hw,.75+r()*.3);else addBox(px,pz,hw,h,hd,.75+r()*.3);
          }
          continue;
        }
        if(K.tower&&r()<K.tower){addBox(cx,cz,10+r()*4,22+r()*14,10+r()*4,.8+r()*.3);continue;}
        for(var a=0;a<(K.per||1);a++)for(var b=0;b<(K.per||1);b++){
          if(K.per>1&&r()<.12)continue;
          var w=K.w[0]+r()*(K.w[1]-K.w[0]),d=K.w[0]+r()*(K.w[1]-K.w[0]);
          var off=K.per>1?pitch*.2:0;
          var h2=K.h[0]+r()*(K.h[1]-K.h[0])+(K.dense?Math.max(0,dist-170)*.07:0);
          addBox(cx+(a?off:-off)+(r()-.5)*2,cz+(b?off:-off)+(r()-.5)*2,w,h2,d,.6+r()*.4);
        }
      }
      var geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));
      parent.add(new THREE.Mesh(geo,BM({map:cityWinTex(),vertexColors:true})));
      // bog'lar
      greenList.forEach(function(q){ if(!K.lots||Math.random()<.5)flat(parent,q[0],q[1],q[2]*.85,q[3]*.85,0x123a1f); });
    }catch(e){console.error('stadiums city',e);try{_cityBuildings(parent);}catch(e2){}}
  };
  cityTrees=function(parent){
    var S=cur(),K=S.city&&CITY[S.city.kind];
    if(!K)return _cityTrees(parent);
    try{
      var r=rnd(555),pos=[];
      var hx=S._hx||82,hz=S._hz||102;
      // stadion atrofi
      for(var z=-hz-10;z<=hz+10;z+=9){pos.push([-hx-14,z],[hx+14,z]);}
      for(var x=-hx;x<=hx;x+=9){pos.push([x,-hz-14],[x,hz+14]);}
      // bog'lardagi daraxtlar
      greenList.forEach(function(q){
        var n=Math.round(K.trees*7);
        for(var t=0;t<n;t++)pos.push([q[0]+(r()-.5)*q[2]*.8,q[1]+(r()-.5)*q[3]*.8]);
      });
      var crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.4,0),BM({color:0x1d5a33}),pos.length);
      var trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,3.2,6),BM({color:0x4a3524}),pos.length);
      var m=new THREE.Matrix4();
      pos.forEach(function(p,i){
        var s=.9+r()*.9;
        m.makeScale(s,s,s);m.setPosition(p[0],3.8*s,p[1]);crown.setMatrixAt(i,m);
        m.makeTranslation(p[0],1.6,p[1]);trunk.setMatrixAt(i,m);
      });
      parent.add(crown);parent.add(trunk);
    }catch(e){console.error('stadiums trees',e);}
  };

  // ---------- buildStadium dan keyin: tribunalar, rang, yozuvlar ----------
  function repaintCrowd(S){
    if(!S.fans||typeof crowdTexs==='undefined'||!crowdTexs.length)return;
    var SK=['#f1c27d','#e0ac69','#c68642','#8d5524'];
    function fans(g,w,h,dens,bg){
      if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);}else g.clearRect(0,0,w,h);
      for(var y=0;y<h;y+=12)for(var x=0;x<w;x+=11){
        if(Math.random()>dens)continue;
        var cx=x+5+(Math.random()*3-1.5),cy=y+4;
        g.fillStyle=SK[(Math.random()*4)|0];g.beginPath();g.arc(cx,cy,3.5,0,Math.PI*2);g.fill();
        g.fillStyle='#24202a';g.beginPath();g.arc(cx,cy-2.5,3,Math.PI,Math.PI*2);g.fill();
        g.fillStyle=S.fans[(Math.random()*S.fans.length)|0];g.fillRect(cx-5,cy+4,10,9);
        g.strokeStyle=g.fillStyle;g.lineWidth=2;g.beginPath();
        g.moveTo(cx-4,cy+5);g.lineTo(cx-7,cy-1);g.moveTo(cx+4,cy+5);g.lineTo(cx+7,cy-1);g.stroke();
      }
    }
    var c1=crowdTexs[0].image,c2=(typeof crowdTexs2!=='undefined'&&crowdTexs2.length)?crowdTexs2[0].image:null;
    if(c1&&c1.getContext)fans(c1.getContext('2d'),c1.width,c1.height,.95,S.crowdBg);
    if(c2&&c2.getContext)fans(c2.getContext('2d'),c2.width,c2.height,.4,null);
    crowdTexs.forEach(function(t){t.needsUpdate=true;});
    if(typeof crowdTexs2!=='undefined')crowdTexs2.forEach(function(t){t.needsUpdate=true;});
  }
  function repaintTexts(S){
    scene.traverse(function(o){
      var m=o.material,map=m&&m.map,im=map&&map.image;
      if(!im||!im.getContext||im.__stadDone)return;
      var cfg=null;
      if(im.width===1024&&im.height===64)cfg=S.banner;
      else if(im.width===512&&im.height===32)cfg=S.board;
      if(!cfg)return;
      im.__stadDone=1;
      var g=im.getContext('2d');
      g.fillStyle=cfg.bg;g.fillRect(0,0,im.width,im.height);
      g.fillStyle=cfg.fg;g.textBaseline='middle';
      if(im.width===1024){g.font='bold 40px Arial';g.textAlign='center';g.fillText(cfg.text,im.width/2,im.height/2+2);}
      else{g.font='italic bold 20px Arial';g.textAlign='left';g.fillText(cfg.text,8,17);}
    });
    scene.traverse(function(o){
      var map=o.material&&o.material.map;
      if(map&&map.image&&map.image.__stadDone)map.needsUpdate=true;
    });
  }
  function reshapeStands(S){
    var groups=[];
    scene.children.forEach(function(o){
      if(o.isGroup&&Math.abs(o.scale.x-1.15)<.01&&
         ((Math.abs(Math.abs(o.position.x)-46)<.01&&Math.abs(o.position.z)<.01)||
          (Math.abs(Math.abs(o.position.z)-66)<.01&&Math.abs(o.position.x)<.01)))groups.push(o);
    });
    var st=S.stand;
    groups.forEach(function(g){
      if(S.bowl){g.visible=false;return;}
      if(!st)return;
      var xs=Math.abs(g.position.x)>1;
      var sx=Math.sign(g.position.x),sz=Math.sign(g.position.z);
      g.position.set(xs?sx*st.px:0,0,xs?0:sz*st.pz);
      g.scale.setScalar(xs?st.kx:st.kz);
      g.children.forEach(function(c){
        var p=c.geometry&&c.geometry.parameters;
        if(!p||c.geometry.type!=='BoxGeometry')return;
        if(st.noRoof&&Math.abs(p.height-1)<.01&&Math.abs(p.depth-36)<.01)c.visible=false;
        if(st.noWall&&Math.abs(p.height-28)<.01)c.visible=false;
      });
    });
    var tx=(S.bowl&&S.bowl.tunnelX)||(st&&st.tunnelX);
    if(tx)scene.children.forEach(function(o){
      if(o.isGroup&&Math.abs(o.position.x-39.2)<.01&&Math.abs(o.position.z)<.01)o.position.x=tx;
    });
  }
  function recolorFlags(S){
    if(!S.flags)return;
    var seen=[];
    scene.traverse(function(o){
      if(o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===1.5&&o.geometry.parameters.height===.9){
        var k=seen.indexOf(o.material);if(k<0){seen.push(o.material);k=seen.length-1;}
        o.material.color.setHex(S.flags[k%S.flags.length]);
      }
    });
  }
  function addExtras(S){
    var H=S._H||34,hx=S._hx||85,hz=S._hz||104;
    var lamp=BM({color:0xfff3c8}),steel=BM({color:0x8e98a8});
    if(S.floodlights){
      for(var i=0;i<14;i++){
        var a=i/14*Math.PI*2,x=Math.cos(a)*(hx-3)*Math.min(1,1),z=Math.sin(a)*(hz-3);
        var h=new THREE.Mesh(new THREE.BoxGeometry(5,1.6,1.2),lamp);h.position.set(x,H+1.5,z);h.lookAt(0,H-6,0);scene.add(h);
      }
    }
    if(S.lattice){          // g'arbiy tribuna ustidagi panjarali tom
      var lt=cvsT(256,256,ROOFTEX.truss.draw);lt.repeat.set(2,8);
      var m=new THREE.Mesh(new THREE.BoxGeometry(34,1.4,112),BM({map:lt}));
      m.position.set(-(hx-26),H-6,0);m.rotation.z=.12;scene.add(m);
    }
    if(S.towers){           // Etihad: 4 ta silindr minora va ustunlar
      var bt=cvsT(64,128,function(g,w,h){g.fillStyle='#f1f4f8';g.fillRect(0,0,w,h);
        for(var y=6;y<h;y+=16){g.fillStyle='#2f6fb8';g.fillRect(0,y,w,8);}});
      [-30,-10,10,30].forEach(function(x,i){
        var t=bt.clone();t.needsUpdate=true;t.repeat.set(3,1);
        var cy=new THREE.Mesh(new THREE.CylinderGeometry(7.5,7.5,17,20),BM({map:t}));
        cy.position.set(x,8.5,hz+10);scene.add(cy);
        var cap=new THREE.Mesh(new THREE.CylinderGeometry(7.8,7.8,1.6,20),BM({color:0xd7dde6}));
        cap.position.set(x,17.8,hz+10);scene.add(cap);
        var mast=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,46,6),steel);
        mast.position.set(x*.8,40,hz-2);mast.rotation.x=-.18;scene.add(mast);
        var tip=new THREE.Mesh(new THREE.SphereGeometry(.9,8,6),lamp);tip.position.set(x*.8,63,hz-10);scene.add(tip);
      });
    }
  }

  var _build=window.buildStadium;
  window.buildStadium=function(){
    var S=cur();
    S._H=S._hx=S._hz=null;
    _build.apply(this,arguments);       // (ichida cityShell -> bizning qobiq)
    if(S.id==='bernabeu')return;
    try{reshapeStands(S);}catch(e){console.error('stadiums stands',e);}
    try{repaintCrowd(S);}catch(e){console.error('stadiums crowd',e);}
    try{repaintTexts(S);}catch(e){console.error('stadiums texts',e);}
    try{if(S.bowl)buildBowl(S);}catch(e){console.error('stadiums bowl',e);}
    try{recolorFlags(S);}catch(e){console.error('stadiums flags',e);}
    try{addExtras(S);}catch(e){console.error('stadiums extras',e);}
  };
})();
