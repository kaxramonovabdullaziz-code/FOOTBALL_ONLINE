/* ============================================================
   stadiumpitch.js — har stadionning O'Z MAYDON RANGI va o't naqshi
   Bernabéu: klassik yo'l-yo'l | Camp Nou: ko'ndalang keng yo'llar | Etihad: romb naqsh
   Allianz: yorqin keng yo'llar | Anfield: ingichka to'q yo'llar | Old Trafford: zich yo'llar
   Emirates: doira naqsh | San Siro: quruq o't + eskirgan joylar | Wembley: ideal yorqin
   Dortmund: diagonal yo'llar | Metropolitano: katakli | Stamford Bridge: to'q ko'kimtir
   Marakana: tropik yorqin + eskirgan joylar
   - index.html da stadiums.js, stadiums2.js, bigfield.js DAN KEYIN ulanadi (oxirgi qatorlardan biri).
   - Chiziqlar, darvoza va o'yin qoidalariga tegmaydi, faqat o't rasmi o'zgaradi.
   ============================================================ */
(function(){
  if(typeof buildStadium!=='function'||typeof window.currentStadium!=='function'){console.warn('stadiumpitch.js: stadiums.js topilmadi');return;}

  // type: h=bo'ylama yo'llar, v=ko'ndalang, chk=katak, dia=romb, dgl=diagonal, ring=doira
  var LOOK={
    bernabeu:    {a:'#319b32',b:'#247c28',t:'h',  n:14,apron:0x2c7a22},
    campnou:     {a:'#34a038',b:'#268a2c',t:'v',  n:10,apron:0x2a7a26},
    etihad:      {a:'#2f9a38',b:'#23812e',t:'dia',n:9, apron:0x287a2a},
    allianz:     {a:'#3cab3e',b:'#2c9334',t:'h',  n:8, apron:0x2f8a2e},
    anfield:     {a:'#258a2c',b:'#1b7223',t:'h',  n:20,apron:0x1f6b22},
    oldtrafford: {a:'#2a8a2a',b:'#1c6f22',t:'h',  n:22,apron:0x1f6422},
    emirates:    {a:'#2fa13a',b:'#258a32',t:'ring',n:11,apron:0x287a2c},
    sansiro:     {a:'#5a9a30',b:'#4a8628',t:'v',  n:8, apron:0x467a26,wear:true},
    wembley:     {a:'#38b040',b:'#279a36',t:'h',  n:16,apron:0x2c8a30},
    dortmund:    {a:'#2c8f2c',b:'#21742a',t:'dgl',n:10,apron:0x236a25},
    metropolitano:{a:'#35a23a',b:'#28892f',t:'chk',n:8, apron:0x2a7a2b},
    stamford:    {a:'#1f7a3a',b:'#17652f',t:'h',  n:14,apron:0x185a2c},
    maracana:    {a:'#4aaa30',b:'#36922a',t:'v',  n:12,apron:0x3a8a26,wear:true}
  };
  var W=68,L=105;

  function paint(im,lk){
    var g=im.getContext('2d'),cw=im.width,ch=im.height;
    g.setTransform(cw/W,0,0,ch/L,0,0);                     // metrlarda chizamiz
    g.fillStyle=lk.b;g.fillRect(0,0,W,L);
    g.fillStyle=lk.a;
    var n=lk.n,i,j;
    if(lk.t==='h'){for(i=0;i<n;i+=2)g.fillRect(0,i*L/n,W,L/n+.05);}
    else if(lk.t==='v'){var vn=Math.round(n*W/L*1.6)||6;for(i=0;i<vn;i+=2)g.fillRect(i*W/vn,0,W/vn+.05,L);}
    else if(lk.t==='chk'){
      var cs=W/n,rows=Math.ceil(L/cs);
      for(i=0;i<n;i++)for(j=0;j<rows;j++)if((i+j)%2===0)g.fillRect(i*cs,j*cs,cs+.05,cs+.05);
    }else if(lk.t==='dia'||lk.t==='dgl'){
      g.save();g.translate(W/2,L/2);g.rotate(Math.PI/4);
      var sw=lk.t==='dia'?6:7;
      for(i=-30;i<30;i+=2)g.fillRect(i*sw/2,-150,sw/2,300);
      if(lk.t==='dia'){g.globalAlpha=.55;for(i=-30;i<30;i+=2)g.fillRect(-150,i*sw/2,300,sw/2);}
      g.restore();
    }else if(lk.t==='ring'){
      for(i=n;i>=0;i--){g.fillStyle=(i%2)?lk.a:lk.b;g.beginPath();g.ellipse(W/2,L/2,i*5.2,i*5.2,0,0,7);g.fill();}
      g.fillStyle=lk.a;
    }
    // eskirgan joylar: darvoza oldi va penalti nuqtasi
    if(lk.wear){
      [-1,1].forEach(function(s){
        [[L/2+s*(L/2-8),11,7],[L/2+s*(L/2-3),6,3.6]].forEach(function(e){
          var gr=g.createRadialGradient(W/2,e[0],1,W/2,e[0],e[1]);
          gr.addColorStop(0,'rgba(140,105,50,.55)');gr.addColorStop(1,'rgba(140,105,50,0)');
          g.fillStyle=gr;g.save();g.translate(W/2,e[0]);g.scale(1,e[2]/e[1]*1.6);g.translate(-W/2,-e[0]);
          g.fillRect(W/2-e[1],e[0]-e[1]*2,e[1]*2,e[1]*4);g.restore();
        });
      });
    }
    // o't tolalari
    g.setTransform(1,0,0,1,0,0);
    for(i=0;i<16000;i++){
      var x=Math.random()*cw,y=Math.random()*ch;
      g.fillStyle=Math.random()>.5?'rgba(180,230,120,.10)':'rgba(0,35,0,.12)';
      g.fillRect(x,y,1,Math.random()*5+1);
    }
  }

  function apply(){
    var S=window.currentStadium();if(!S)return;
    var lk=LOOK[S.id];if(!lk)return;
    scene.children.forEach(function(o){
      if(!o.isMesh||!o.geometry||o.geometry.type!=='PlaneGeometry')return;
      var p=o.geometry.parameters,m=o.material;
      if(p.width===W&&p.height===L){
        if(m.map&&m.map.image&&m.map.image.getContext&&!m.transparent){
          paint(m.map.image,lk);m.map.needsUpdate=true;
        }else if(m.transparent){o.visible=false;}       // bigfield.js ning eski yo'l-yo'l qatlami
      }else if(p.width===130&&p.height===180&&!m.map&&!m.transparent){
        m.color.setHex(lk.apron);
      }
    });
  }
  var _b=window.buildStadium;
  window.buildStadium=function(){
    var r=_b.apply(this,arguments);
    try{apply();}catch(e){console.error('stadiumpitch',e);}
    return r;
  };
  window.FOStadiumPitch={looks:LOOK};
})();
