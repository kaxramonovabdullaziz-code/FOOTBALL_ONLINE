/* ============================================================
   bigfield.js — maydon KATTA va HAQIQIY ko'rinadi, darvoza katta ko'rinadi
   - Futbolchilar avval haqiqiy o'lchamdan ~1.5 marta katta edi (3 metr!). Endi ~0.74 ga kichraytiriladi.
     Shunda maydon ham, darvoza ham (9.4 x 3.1) futbolchiga nisbatan KATTA ko'rinadi.
   - Maydon chiziqlari, darvoza va o'yin qoidalari (koordinatalar) O'ZGARMAYDI — hech narsa buzilmaydi.
   - Maydon atrofi: o't yo'llari (mowing), fotograflar, baland burchak bayroqlari, darvoza orqasida to'r soyasi, yon skameykalar yoni.
   - index.html da cup.js va stats.js DAN KEYIN (eng oxirgi qatorlardan biri) ulanadi.
   - O'chirish: shu qatorni olib tashlash kifoya.
   ============================================================ */
(function(){
  var S=0.74;                       // futbolchi masshtabi
  window.FOBigField={scale:S};

  /* ---------- futbolchilarni kichraytirish ---------- */
  function shrink(p){
    if(!p||!p.scale)return;
    var u=p.userData||(p.userData={}),b=u._bf;
    if(!b||Math.abs(p.scale.y-b.ap)>1e-4||Math.abs(p.scale.x-b.ax)>1e-4){
      b=u._bf={bx:p.scale.x,by:p.scale.y,bz:p.scale.z};
    }
    p.scale.set(b.bx*S,b.by*S,b.bz*S);
    b.ap=p.scale.y;b.ax=p.scale.x;
  }
  var _ap=animatePlayers;
  animatePlayers=function(){
    var r=_ap.apply(this,arguments);
    try{
      homePlayers.forEach(shrink);awayPlayers.forEach(shrink);
      if(typeof referee!=='undefined'&&referee)shrink(referee);
    }catch(e){}
    return r;
  };
  // animatePlayers hamma kadrda chaqirilmasa, updateGame orqali ham
  if(typeof updateGame==='function'){
    var _ug=updateGame;
    updateGame=function(){
      var r=_ug.apply(this,arguments);
      try{homePlayers.forEach(shrink);awayPlayers.forEach(shrink);}catch(e){}
      return r;
    };
  }

  /* ---------- maydon atrofi ---------- */
  var extra=[];
  function add(o){scene.add(o);extra.push(o);return o;}
  function clear(){extra.forEach(function(o){scene.remove(o);});extra=[];}
  function cvs(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
    var t=new THREE.CanvasTexture(c);return t;}
  var BM=function(o){return new THREE.MeshBasicMaterial(o);};

  function stripes(){
    // o't yo'llari: maydon ustidan yarim shaffof
    var t=cvs(64,512,function(g,w,h){
      var n=14;for(var i=0;i<n;i++){g.fillStyle=(i%2)?'rgba(0,40,0,.14)':'rgba(190,255,150,.06)';g.fillRect(0,i*h/n,w,h/n);}
    });
    var m=new THREE.Mesh(new THREE.PlaneGeometry(68,105),BM({map:t,transparent:true,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.rotation.z=0;m.position.y=.03;add(m);
    // maydondan tashqari o't (apron) ham yo'l-yo'l
    var t2=cvs(64,256,function(g,w,h){var n=8;for(var i=0;i<n;i++){g.fillStyle=(i%2)?'rgba(0,50,0,.18)':'rgba(0,0,0,0)';g.fillRect(0,i*h/n,w,h/n);}});
    var a=new THREE.Mesh(new THREE.PlaneGeometry(130,180),BM({map:t2,transparent:true,depthWrite:false}));
    a.rotation.x=-Math.PI/2;a.position.y=-.02;add(a);
  }
  function photographers(){
    var cols=[0xe8c547,0x3b6fd8,0xd94a3a,0x3a3a3a,0x2fa36b];
    function photog(x,z,face,i){
      var g=new THREE.Group();
      var body=new THREE.Mesh(new THREE.BoxGeometry(.55,.7,.4),BM({color:cols[i%cols.length]}));body.position.y=.55;g.add(body);
      var head=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),BM({color:0xe0ac69}));head.position.y=1.05;g.add(head);
      var cam=new THREE.Mesh(new THREE.BoxGeometry(.32,.25,.55),BM({color:0x151515}));cam.position.set(0,1.0,.4);g.add(cam);
      var lens=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.4,8),BM({color:0x2a2a2a}));lens.rotation.x=Math.PI/2;lens.position.set(0,1.0,.75);g.add(lens);
      var leg=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.35),BM({color:0x222222}));leg.position.y=.15;g.add(leg);
      g.position.set(x,0,z);g.rotation.y=face;add(g);
    }
    // darvoza orqasida
    [-1,1].forEach(function(s,k){
      for(var i=0;i<7;i++){
        var x=-18+i*6+((i+k)%2?1.2:-1.2);
        if(Math.abs(x)<5)x+=Math.sign(x||1)*4;
        photog(x,s*54.7,s>0?Math.PI:0,i+k);
      }
    });
    // yon chiziq bo'ylab (burchak oldi)
    [-1,1].forEach(function(s){
      [-44,-30,30,44].forEach(function(z,i){photog(s*35.4,z,s>0?-Math.PI/2:Math.PI/2,i);});
    });
  }
  function flags(){
    // eski past bayroqlarni yashirib, baland yangilarini qo'yamiz
    scene.traverse(function(o){
      var gp=o.geometry&&o.geometry.parameters;
      if(o.isMesh&&gp&&o.geometry.type==='CylinderGeometry'&&gp.height===1.6&&gp.radiusTop===.06)o.visible=false;
      if(o.isMesh&&gp&&o.geometry.type==='BoxGeometry'&&gp.width===.05&&gp.height===.4&&gp.depth===.6)o.visible=false;
    });
    [[-34,-52.5],[-34,52.5],[34,-52.5],[34,52.5]].forEach(function(c){
      var pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.6,6),BM({color:0xffffff}));
      pole.position.set(c[0],1.3,c[1]);add(pole);
      var fl=new THREE.Mesh(new THREE.BoxGeometry(.05,.7,1),BM({color:0xffd24a,side:THREE.DoubleSide}));
      fl.position.set(c[0],2.2,c[1]+(c[1]>0?-.5:.5));add(fl);
    });
  }
  function build(){
    clear();
    stripes();photographers();flags();
  }

  var _bs=window.buildStadium;
  window.buildStadium=function(){
    var r=_bs.apply(this,arguments);
    try{build();}catch(e){console.error('bigfield',e);}
    return r;
  };
})();
