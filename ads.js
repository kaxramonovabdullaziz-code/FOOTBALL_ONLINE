/* ============================================================
   ads.js — maydon atrofidagi reklama taxtalari: yonib turuvchi (LED)
   Reklamalar har 3.5 soniyada almashadi. Hammasi o'ylab topilgan nomlar.
   createStadium dan keyin ishga tushadi. Xato bo'lsa, eski taxtalar qoladi.
   ============================================================ */
(function(){
  if(typeof createStadium!=='function'||typeof THREE==='undefined')return;
  var W=480,H=48;
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var g=cv.getContext('2d');
  var ADS=[
    {bg:'#1b4fd8',fg:'#ffffff',acc:'#ffd24a',t:'FOOTBALL ONLINE',s:'PLAY NOW'},
    {bg:'#111111',fg:'#ff8a00',acc:'#ffffff',t:'TURBO ENERGY',s:'FULL POWER'},
    {bg:'#0a8f3c',fg:'#ffffff',acc:'#d4ff00',t:'SUPER GOL',s:'HAR KUNI'},
    {bg:'#d8122a',fg:'#ffffff',acc:'#ffffff',t:'UZ SPORT',s:'TV'},
    {bg:'#5b2a9e',fg:'#ffd24a',acc:'#ffffff',t:'MEGA CUP',s:'2027'},
    {bg:'#ffd24a',fg:'#111111',acc:'#d8122a',t:'GOL BONUS',s:'+100'}
  ];
  var idx=0,tex=null;
  function hex6(c){return '#'+('000000'+(c>>>0).toString(16)).slice(-6);}
  function draw(){
    var a=ADS[idx%ADS.length];
    g.fillStyle=a.bg;g.fillRect(0,0,W,H);
    // yengil yo'l-yo'l effekt
    g.fillStyle='rgba(255,255,255,.07)';
    for(var x=-H;x<W;x+=46){g.beginPath();g.moveTo(x,H);g.lineTo(x+22,0);g.lineTo(x+40,0);g.lineTo(x+18,H);g.fill();}
    g.fillStyle=a.fg;g.textBaseline='middle';g.textAlign='left';
    g.font='italic 900 34px Arial Black, Arial';g.fillText(a.t,14,H/2+1);
    var tw=g.measureText(a.t).width;
    g.fillStyle=a.acc;g.font='italic bold 20px Arial';g.fillText('•  '+a.s,14+tw+10,H/2+2);
    if(tex)tex.needsUpdate=true;
  }
  function patch(){
    if(typeof scene==='undefined')return;
    if(!tex){tex=new THREE.CanvasTexture(cv);tex.wrapS=THREE.RepeatWrapping;tex.encoding=THREE.sRGBEncoding;draw();}
    var n=0;
    scene.traverse(function(o){
      if(!o.isMesh||!o.geometry||o.geometry.type!=='PlaneGeometry')return;
      var p=o.geometry.parameters;
      if(Math.abs(p.height-1.1)>.01||p.width<20)return;
      var m=o.material,im=m&&m.map&&m.map.image;
      if(!im||!(im.width===512&&im.height===32))return;
      var t=tex.clone();t.image=cv;t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;
      t.repeat.set(p.width/(1.1*W/H),1);
      m.map=t;m.needsUpdate=true;
      (patch.list=patch.list||[]).push(t);n++;
    });
  }
  var _cs=createStadium;
  createStadium=function(){
    patch.list=[];
    var r=_cs.apply(this,arguments);
    try{patch();}catch(e){console.warn('ads',e);}
    return r;
  };
  setInterval(function(){
    idx++;draw();
    try{patch();}catch(e){}
    if(patch.list)patch.list.forEach(function(t){t.needsUpdate=true;});
  },3500);
})();
