/* ============================================================
   stadiums2.js — +8 ta mashhur stadion (jami 13 ta)
   OLD TRAFFORD, EMIRATES, SAN SIRO, WEMBLEY, SIGNAL IDUNA PARK,
   WANDA METROPOLITANO, STAMFORD BRIDGE, MARAKANA
   - index.html da stadiums.js va stadium-pick.js DAN KEYIN,
     bigstadium.js DAN OLDIN ulanadi.
   - Boshqa fayllarga tegmaydi. Xato bo'lsa eski 5 stadion ishlayveradi.
   ============================================================ */
(function(){
  if(!window.STADIUMS||!window.STADIUM_ORDER||typeof buildStadium!=='function'){console.warn('stadiums2.js: stadiums.js topilmadi');return;}
  var ST=window.STADIUMS;

  /* ---------- tasvir yordamchilari ---------- */
  function rnd(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
  function windows(g,w,h,r,cols,rows,wc,lit){
    for(var j=0;j<rows;j++)for(var i=0;i<cols;i++){
      g.fillStyle=r()<.5?lit:wc;g.fillRect(i*(w/cols)+4,h*.12+j*(h*.76/rows),w/cols-8,h*.76/rows-8);}
  }
  var FAC={
    oldtrafford:function(g,w,h){
      g.fillStyle='#4a1712';g.fillRect(0,0,w,h);var r=rnd(5),bw=32,bh=14;
      for(var y=0,row=0;y<h;y+=bh,row++)for(var x=-(row%2)*bw/2;x<w;x+=bw){
        var l=.8+r()*.4;g.fillStyle='rgb('+(186*l|0)+','+(40*l|0)+','+(34*l|0)+')';g.fillRect(x+1,y+1,bw-2,bh-2);}
      for(var yy=h*.22;yy<h*.8;yy+=h*.3)for(var xx=10;xx<w;xx+=44){
        g.fillStyle='#160a0a';g.fillRect(xx,yy,20,34);g.fillStyle=r()<.5?'#ffe3a0':'#2a1a1c';g.fillRect(xx+3,yy+3,14,28);}
      g.fillStyle='#f3efe6';g.fillRect(0,0,w,7);
    },
    emirates:function(g,w,h){
      g.fillStyle='#c9ced6';g.fillRect(0,0,w,h);var r=rnd(11);
      for(var x=0;x<w;x+=16){g.fillStyle='#a9b0bb';g.fillRect(x,0,2,h);}
      for(var y=h*.1;y<h*.8;y+=h*.17)for(var x2=0;x2<w;x2+=16){
        g.fillStyle=r()<.45?'#ffe9a8':'#33415c';g.fillRect(x2+3,y,10,h*.1);}
      g.fillStyle='#ef0107';g.fillRect(0,h*.88,w,h*.12);g.fillStyle='#ffffff';g.fillRect(0,h*.86,w,3);
    },
    sansiro:function(g,w,h){
      g.fillStyle='#a8a59c';g.fillRect(0,0,w,h);var r=rnd(3);
      for(var x=0;x<w;x+=32){g.fillStyle='#c4c0b4';g.fillRect(x,0,8,h);g.fillStyle='#6a675f';g.fillRect(x+8,0,3,h);}
      for(var y=h*.14;y<h*.86;y+=h*.14)for(var x2=13;x2<w;x2+=32){
        g.fillStyle='#1b1d24';g.fillRect(x2,y,15,h*.07);if(r()<.4){g.fillStyle='#ffcf70';g.fillRect(x2+2,y+2,11,h*.07-4);}}
      g.fillStyle='#c0262d';g.fillRect(0,h*.93,w,h*.07);
    },
    wembley:function(g,w,h){
      g.fillStyle='#eef1f5';g.fillRect(0,0,w,h);g.strokeStyle='#b7bfca';g.lineWidth=2;
      for(var i=0;i<w;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();}
      for(var j=0;j<h;j+=26){g.beginPath();g.moveTo(0,j);g.lineTo(w,j);g.stroke();}
      var r=rnd(8);for(var y=h*.3;y<h*.8;y+=h*.25)for(var x=4;x<w;x+=32){g.fillStyle=r()<.5?'#9fb4d6':'#33425e';g.fillRect(x,y,24,h*.12);}
      g.fillStyle='#1b3f8f';g.fillRect(0,h*.92,w,h*.08);
    },
    dortmund:function(g,w,h){
      g.fillStyle='#22252b';g.fillRect(0,0,w,h);var r=rnd(6);
      for(var x=0;x<w;x+=32){g.fillStyle='#34383f';g.fillRect(x,0,6,h);}
      for(var y=h*.15;y<h*.8;y+=h*.18)for(var x2=10;x2<w;x2+=32){
        g.fillStyle=r()<.5?'#ffd23a':'#12141a';g.fillRect(x2,y,16,h*.08);}
      g.fillStyle='#fde100';g.fillRect(0,h*.9,w,h*.1);g.fillStyle='#000';g.fillRect(0,h*.88,w,4);
    },
    metropolitano:function(g,w,h){
      g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
      for(var x=0;x<w;x+=32){g.fillStyle='#cb3524';g.fillRect(x,0,16,h);}
      var r=rnd(4);for(var y=h*.15;y<h*.8;y+=h*.2)for(var x2=2;x2<w;x2+=32){g.fillStyle=r()<.5?'#ffe3a0':'#1f2b4d';g.fillRect(x2+16+2,y,12,h*.1);}
      g.fillStyle='#272e61';g.fillRect(0,h*.92,w,h*.08);
    },
    stamford:function(g,w,h){
      g.fillStyle='#16203a';g.fillRect(0,0,w,h);var r=rnd(2),bw=32,bh=14;
      for(var y=0,row=0;y<h;y+=bh,row++)for(var x=-(row%2)*bw/2;x<w;x+=bw){
        var l=.8+r()*.35;g.fillStyle='rgb('+(118*l|0)+','+(64*l|0)+','+(56*l|0)+')';g.fillRect(x+1,y+1,bw-2,bh-2);}
      for(var yy=h*.2;yy<h*.8;yy+=h*.3)for(var xx=8;xx<w;xx+=40){
        g.fillStyle='#0b1020';g.fillRect(xx,yy,20,34);g.fillStyle=r()<.5?'#ffe3a0':'#1a2540';g.fillRect(xx+3,yy+3,14,28);}
      g.fillStyle='#034694';g.fillRect(0,0,w,8);
    },
    maracana:function(g,w,h){
      g.fillStyle='#f4f1e8';g.fillRect(0,0,w,h);
      for(var x=0;x<w;x+=32){g.fillStyle='#dcd7c8';g.fillRect(x,0,5,h);}
      var r=rnd(12);for(var y=h*.16;y<h*.8;y+=h*.16)for(var x2=10;x2<w;x2+=32){g.fillStyle=r()<.4?'#ffe3a0':'#3a4a52';g.fillRect(x2,y,14,h*.08);}
      g.fillStyle='#009c3b';g.fillRect(0,h*.9,w,h*.05);g.fillStyle='#ffdf00';g.fillRect(0,h*.95,w,h*.05);
    }
  };
  function roofDraw(c1,c2,mode){
    return function(g,w,h){
      g.fillStyle=c1;g.fillRect(0,0,w,h);g.strokeStyle=c2;g.lineWidth=3;
      if(mode==='x'){for(var x=-h;x<w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x+h,h);g.moveTo(x+h,0);g.lineTo(x,h);g.stroke();}}
      else if(mode==='stripe'){for(var i=0;i<w;i+=32){g.fillStyle=c2;g.fillRect(i,0,16,h);}}
      else{for(var a=0;a<=w;a+=32){g.beginPath();g.moveTo(a,0);g.lineTo(a,h);g.stroke();}
           for(var b=0;b<=h;b+=32){g.beginPath();g.moveTo(0,b);g.lineTo(w,b);g.stroke();}}
    };
  }

  /* ---------- yangi stadionlar ---------- */
  function T2(){return [[0,15,.3,10],[17,31,12,25.5]];}
  function T3(){return [[0,15,.3,10],[17,31,12,25.5],[33.5,46,28,43]];}
  function mk(o){ST[o.id]=o;window.STADIUM_ORDER.push(o.id);}

  mk({id:'oldtrafford',name:'OLD TRAFFORD',place:'MANCHESTER • INGLIZ',club:'MANCHESTER UNITED',
    banner:{bg:'#da291c',fg:'#ffffff',text:'OLD TRAFFORD  •  THEATRE OF DREAMS  •  OLD TRAFFORD'},
    board:{bg:'#da291c',fg:'#fbe122',text:'FOOTBALL ONLINE  •  GLORY GLORY  •'},
    fans:['#da291c','#da291c','#da291c','#ffffff','#fbe122','#111111','#da291c','#e8ecff'],
    crowdBg:'#3a0b0b',flags:[0xda291c,0xfbe122,0xffffff,0xda291c,0x111111],
    bowl:{tiers:T3(),tunnelX:43},
    shell:{style:'anfield',off:1.6,roof:{color:0xc9ced6,hole:19,tex:'panel',h:1.4},rim:{color:0xffffff,w:1.6,h:.8},
      text:'MANCHESTER UNITED',textCol:'#ffffff',textGlow:'#ff3b30',text2:'OLD TRAFFORD'},
    fac:'oldtrafford',roofCol:['#d7dbe2','#9aa2ae','grid'],floodlights:true,city:{kind:'anfield'}});

  mk({id:'emirates',name:'EMIRATES STADIUM',place:'LONDON • INGLIZ',club:'ARSENAL',
    banner:{bg:'#ffffff',fg:'#ef0107',text:'EMIRATES STADIUM  •  COME ON YOU GUNNERS  •  EMIRATES'},
    board:{bg:'#ef0107',fg:'#ffffff',text:'FOOTBALL ONLINE  •  NORTH LONDON  •'},
    fans:['#ef0107','#ef0107','#ffffff','#ffffff','#063672','#9c824a','#ef0107','#e8ecff'],
    crowdBg:'#3a0a0c',flags:[0xef0107,0xffffff,0x063672,0xef0107,0x9c824a],
    bowl:{tiers:T2(),tunnelX:43},
    shell:{style:'etihad',off:1.6,roof:{color:0xd7dde6,hole:16,tex:'panel',h:1.6},rim:{color:0xef0107,w:1.8,h:.9},
      text:'ARSENAL FC',textCol:'#ffffff',textGlow:'#ff2a2a',text2:'EMIRATES STADIUM'},
    fac:'emirates',roofCol:['#e6e9ee','#b7bec9','grid'],floodlights:true,city:{kind:'etihad'}});

  mk({id:'sansiro',name:'SAN SIRO',place:'MILAN • ITALIYA',club:'INTER / MILAN',
    banner:{bg:'#0a0a0a',fg:'#ffffff',text:'SAN SIRO  •  GIUSEPPE MEAZZA  •  SAN SIRO'},
    board:{bg:'#c0262d',fg:'#ffffff',text:'FOOTBALL ONLINE  •  MILANO  •'},
    fans:['#0a58a8','#0a58a8','#111111','#111111','#d3141c','#d3141c','#ffffff','#0a58a8'],
    crowdBg:'#101826',flags:[0x0a58a8,0x111111,0xd3141c,0xffffff,0x0a58a8],
    bowl:{tiers:T3(),tunnelX:43},
    shell:{style:'camp',off:1.6,roof:null,rim:{color:0xc9c4b6,w:2.6,h:1.2},strip:true,
      text:'SAN SIRO',textCol:'#ffffff',textGlow:'#c0262d',text2:'GIUSEPPE MEAZZA'},
    fac:'sansiro',lattice:true,floodlights:true,cornerTowers:0xc0262d,city:{kind:'camp'}});

  mk({id:'wembley',name:'WEMBLEY STADIUM',place:'LONDON • INGLIZ',club:'ANGLIYA MILLIY',
    banner:{bg:'#ffffff',fg:'#1b3f8f',text:'WEMBLEY  •  HOME OF FOOTBALL  •  WEMBLEY'},
    board:{bg:'#1b3f8f',fg:'#ffffff',text:'FOOTBALL ONLINE  •  THREE LIONS  •'},
    fans:['#ffffff','#ffffff','#ffffff','#d3141c','#d3141c','#1b3f8f','#e8ecff','#ffffff'],
    crowdBg:'#1a2038',flags:[0xffffff,0xd3141c,0x1b3f8f,0xffffff,0xd3141c],
    bowl:{tiers:T3(),tunnelX:43},
    shell:{style:'allianz',off:1.6,roof:{color:0xeef1f5,hole:20,tex:'diamond',h:1.6},rim:{color:0xffffff,w:1.6,h:.8},
      text:'WEMBLEY',textCol:'#ffffff',textGlow:'#5b8bff',text2:'WEMBLEY STADIUM'},
    fac:'wembley',roofCol:['#f3f5f8','#b9c2d0','x'],arch:true,floodlights:true,city:{kind:'etihad'}});

  mk({id:'dortmund',name:'SIGNAL IDUNA PARK',place:'DORTMUND • GERMANIYA',club:'BORUSSIA DORTMUND',
    banner:{bg:'#fde100',fg:'#000000',text:'SIGNAL IDUNA PARK  •  DIE GELBE WAND  •  BVB 09'},
    board:{bg:'#000000',fg:'#fde100',text:'FOOTBALL ONLINE  •  ECHTE LIEBE  •'},
    fans:['#fde100','#fde100','#fde100','#fde100','#111111','#111111','#ffffff','#fde100'],
    crowdBg:'#2a2400',flags:[0xfde100,0x111111,0xfde100,0xffffff,0x111111],
    bowl:{tiers:[[0,12,.3,12],[13,25,13,30],[26.5,41,31,54]],tunnelX:43},
    shell:{style:'camp',off:1.6,roof:{color:0x2a2d33,hole:19,tex:'panel',h:1.6},rim:{color:0xfde100,w:1.6,h:.9},
      text:'BORUSSIA DORTMUND',textCol:'#fde100',textGlow:'#fde100',text2:'SIGNAL IDUNA PARK'},
    fac:'dortmund',roofCol:['#2d3037','#1a1c20','grid'],floodlights:true,towers:false,city:{kind:'allianz'}});

  mk({id:'metropolitano',name:'WANDA METROPOLITANO',place:'MADRID • ISPANIYA',club:'ATLETICO MADRID',
    banner:{bg:'#cb3524',fg:'#ffffff',text:'METROPOLITANO  •  ATLETI  •  METROPOLITANO'},
    board:{bg:'#272e61',fg:'#ffffff',text:'FOOTBALL ONLINE  •  AUPA ATLETI  •'},
    fans:['#cb3524','#ffffff','#cb3524','#ffffff','#272e61','#cb3524','#ffffff','#cb3524'],
    crowdBg:'#2a1020',flags:[0xcb3524,0xffffff,0x272e61,0xcb3524,0xffffff],
    bowl:{tiers:T3(),tunnelX:43},
    shell:{style:'etihad',off:1.6,roof:{color:0xf2f3f6,hole:17,tex:'panel',h:1.6},rim:{color:0xcb3524,w:1.6,h:.9},
      text:'ATLETICO MADRID',textCol:'#ffffff',textGlow:'#cb3524',text2:'METROPOLITANO'},
    fac:'metropolitano',roofCol:['#f4f5f8','#cb3524','stripe'],floodlights:true,city:{kind:'etihad'}});

  mk({id:'stamford',name:'STAMFORD BRIDGE',place:'LONDON • INGLIZ',club:'CHELSEA',
    banner:{bg:'#034694',fg:'#ffffff',text:'STAMFORD BRIDGE  •  KEEP THE BLUE FLAG FLYING HIGH'},
    board:{bg:'#034694',fg:'#ffffff',text:'FOOTBALL ONLINE  •  BLUES  •'},
    fans:['#034694','#034694','#034694','#ffffff','#d1d3d4','#034694','#dba111','#034694'],
    crowdBg:'#0a1a3a',flags:[0x034694,0xffffff,0xdba111,0x034694,0xd1d3d4],
    bowl:{tiers:T2(),tunnelX:43},
    shell:{style:'anfield',off:1.6,roof:{color:0x9fb0c8,hole:14,tex:'truss',h:1.4},rim:{color:0x034694,w:1.4,h:.8},
      text:'CHELSEA FC',textCol:'#ffffff',textGlow:'#2f7bff',text2:'STAMFORD BRIDGE'},
    fac:'stamford',roofCol:['#c9d6ea','#5c78a6','x'],floodlights:true,city:{kind:'anfield'}});

  mk({id:'maracana',name:'MARAKANA',place:'RIO-DE-JANEYRO • BRAZILIYA',club:'BRAZILIYA',
    banner:{bg:'#009c3b',fg:'#ffdf00',text:'MARACANA  •  BRASIL  •  MARACANA'},
    board:{bg:'#ffdf00',fg:'#002776',text:'FOOTBALL ONLINE  •  JOGO BONITO  •'},
    fans:['#ffdf00','#ffdf00','#009c3b','#009c3b','#002776','#ffffff','#ffdf00','#009c3b'],
    crowdBg:'#0b2a14',flags:[0x009c3b,0xffdf00,0x002776,0xffffff,0x009c3b],
    bowl:{tiers:T3(),tunnelX:43},
    shell:{style:'camp',off:1.6,roof:{color:0xf4f1e8,hole:22,tex:'truss',h:1.2},rim:{color:0xffffff,w:1.4,h:.8},
      text:'MARAKANA',textCol:'#ffdf00',textGlow:'#009c3b',text2:'RIO DE JANEIRO'},
    fac:'maracana',roofCol:['#f6f3ea','#c9c3b0','x'],floodlights:true,city:{kind:'camp'}});

  /* ---------- karta rasmlari ---------- */
  var SWX={
    oldtrafford:'linear-gradient(90deg,#4a1712,#da291c,#fbe122)',
    emirates:'linear-gradient(90deg,#c9ced6,#ef0107,#ffffff)',
    sansiro:'linear-gradient(90deg,#0a58a8,#111 50%,#d3141c)',
    wembley:'linear-gradient(90deg,#eef1f5,#1b3f8f,#d3141c)',
    dortmund:'linear-gradient(90deg,#111,#fde100,#111)',
    metropolitano:'linear-gradient(90deg,#cb3524,#fff,#272e61)',
    stamford:'linear-gradient(90deg,#16203a,#034694,#dba111)',
    maracana:'linear-gradient(90deg,#009c3b,#ffdf00,#002776)'
  };
  function paintCards(){
    var cards=document.querySelectorAll('#stdList .stdCard');
    for(var i=0;i<cards.length;i++){
      var b=cards[i].querySelector('b'),sw=cards[i].querySelector('.sw');
      if(!b||!sw)continue;
      for(var k in SWX){if(ST[k]&&ST[k].name===b.textContent){sw.style.background=SWX[k];}}
    }
  }
  try{new MutationObserver(paintCards).observe(document.body,{childList:true,subtree:true});}catch(e){}

  /* ---------- qurilgandan keyin: fasad, tom, yo'l-yo'l, yoy, minoralar ---------- */
  function cityGroup(){
    var found=null;
    scene.children.forEach(function(o){
      if(found||!o.isGroup)return;
      o.children.forEach(function(c){
        var p=c.geometry&&c.geometry.parameters;
        if(p&&c.geometry.type==='PlaneGeometry'&&p.width>=800)found=o;
      });
    });
    return found;
  }
  function repaint(S){
    var city=cityGroup();if(!city)return;
    var H=S._H||40;
    city.traverse(function(m){
      var im=m.material&&m.material.map&&m.material.map.image;
      if(!m.isMesh||!im||!im.getContext||im.width!==256||im.height!==256||im.__s2)return;
      var geo=m.geometry;if(!geo||geo.type!=='BufferGeometry'||!geo.attributes.position)return;
      geo.computeBoundingBox();var bb=geo.boundingBox;
      var g=im.getContext('2d');
      if(bb.min.y<.5&&Math.abs(bb.max.y-H)<1){            // fasad
        im.__s2=1;FAC[S.fac](g,256,256);m.material.map.needsUpdate=true;
      }else if(S.roofCol&&Math.abs(bb.min.y-H)<1){        // tom
        im.__s2=1;roofDraw(S.roofCol[0],S.roofCol[1],S.roofCol[2])(g,256,256);m.material.map.needsUpdate=true;
      }
    });
  }
  function extras(S){
    var H=S._H||40,hx=S._hx||85,hz=S._hz||104;
    var BM=function(o){return new THREE.MeshBasicMaterial(o);};
    if(S.arch){                                   // Wembley yoyi
      var R=hz*.98;
      var arch=new THREE.Mesh(new THREE.TorusGeometry(R,1.4,8,64,Math.PI),BM({color:0xffffff}));
      arch.rotation.y=Math.PI/2;arch.scale.y=.62;arch.position.y=H*.6;scene.add(arch);
      var cab=BM({color:0xdfe6f2});
      for(var i=-4;i<=4;i++){
        if(!i)continue;
        var a=Math.PI/2+i*.17,px=0,pz=Math.cos(a)*R*-1,py=Math.sin(a)*R*.62+H*.6;
        var len=py-H;
        var c=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,len,5),cab);
        c.position.set(0,H+len/2,-pz*1);scene.add(c);
      }
    }
    if(S.cornerTowers){                           // San Siro burchak minoralari
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){
        var t=new THREE.Mesh(new THREE.CylinderGeometry(6,6.4,H+8,16),BM({color:0xb8b4a8}));
        t.position.set(q[0]*(hx-3),(H+8)/2,q[1]*(hz-3));scene.add(t);
        var cap=new THREE.Mesh(new THREE.CylinderGeometry(6.6,6.6,1.6,16),BM({color:S.cornerTowers}));
        cap.position.set(q[0]*(hx-3),H+8.8,q[1]*(hz-3));scene.add(cap);
      });
    }
  }
  var _b=window.buildStadium;
  window.buildStadium=function(){
    _b.apply(this,arguments);
    var S=window.currentStadium&&window.currentStadium();
    if(!S||!S.fac)return;
    try{repaint(S);}catch(e){console.error('stadiums2 repaint',e);}
    try{extras(S);}catch(e){console.error('stadiums2 extras',e);}
  };
  window.FOStadiums2={ids:['oldtrafford','emirates','sansiro','wembley','dortmund','metropolitano','stamford','maracana']};
})();
