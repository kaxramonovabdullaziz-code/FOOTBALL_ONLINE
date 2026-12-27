// avatar.js — futbolchi kartalariga rasm: sizning player-images.js dagi rasm bo'lsa o'sha,
// bo'lmasa blok-futbolchining o'z yuzi (admin paneldagi soch/teri sozlamasi bilan) chiziladi.
(function(){
  var SK=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0x6b4423],HC=[0x111111,0x2b1b10,0x4a2f1b,0x9c7a3c,0x1a1a1a];
  var css=document.createElement('style');
  css.textContent='.av{position:relative;flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden;border:2px solid #edc45c;background:#222;box-sizing:border-box}'+
  '.av img{width:100%;height:100%;display:block;object-fit:cover;image-rendering:pixelated}'+
  '.av i{position:absolute;right:-1px;bottom:-1px;font:bold 8px Arial;font-style:normal;background:#edc45c;color:#111;border-radius:6px 0 0 0;padding:0 3px;line-height:11px}'+
  '.pitch-player .av{width:30px;height:30px}'+
  '.bench-player .av{width:30px;height:30px}'+
  '.pcard .av{width:64px;height:64px;margin:0 auto 4px;border-width:3px}'+
  '.pcard .av i{font-size:10px;line-height:14px}';
  document.head.appendChild(css);

  function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,'').trim();}
  function hash(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
  function hex(c){return '#'+('000000'+(c>>>0).toString(16)).slice(-6);}
  function shade(c,k){var r=(c>>16&255)*k,g=(c>>8&255)*k,b=(c&255)*k;return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')';}

  function look(name){
    var h=hash(norm(name)),o={skin:SK[h%5],hair:HC[(h>>3)%5],hs:(h>>5)%12};
    try{
      var d=window.FOCustom&&FOCustom.data().players[name];
      if(d){if(d.skin!=null)o.skin=d.skin;if(d.hair!=null)o.hair=d.hair;if(d.hairStyle!=null)o.hs=d.hairStyle;}
    }catch(e){}
    return o;
  }
  var cache={};
  function draw(name,shirt,tier){
    var key=name+'|'+shirt+'|'+tier;
    if(cache[key])return cache[key];
    var o=look(name),c=document.createElement('canvas');c.width=c.height=96;
    var g=c.getContext('2d'),P=6;
    function R(x,y,w,h,col){g.fillStyle=col;g.fillRect(x*P,y*P,w*P,h*P);}
    var bg=tier>=90?['#7a5b12','#e8c14a']:tier>=85?['#3a3f4f','#aab2c5']:['#2a1f17','#9a6b3a'];
    var gr=g.createLinearGradient(0,0,0,96);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);g.fillStyle=gr;g.fillRect(0,0,96,96);
    var skin=o.skin,sd=shade(skin,.82),hair=hex(o.hair),sk=hex(skin),hs=o.hs;
    R(1,12,14,4,hex(shirt));R(6,11,4,2,sd);R(6,12,4,1,'#ffffff55');
    R(4,3,8,8,sk);
    // yuz
    R(5,6,2,1,'#fff');R(9,6,2,1,'#fff');R(6,6,1,1,'#222');R(9,6,1,1,'#222');
    R(5,5,2,1,shade(o.hair,.8));R(9,5,2,1,shade(o.hair,.8));
    R(7,9,2,1,shade(skin,.6));R(7,7,2,1,sd);
    if(hs===0&&((skin+o.hair)%5===0)){R(5,9,6,2,hair);R(7,9,2,1,shade(skin,.6));}
    // soch
    if(hs===0||hs===1||hs===5||hs===6||hs===7||hs===9||hs===10||hs===4||hs===3||hs===2){R(4,2,8,2,hair);}
    if(hs===1){R(4,4,2,1,hair);R(10,4,2,1,hair);}
    if(hs===2){R(3,1,10,3,hair);R(3,4,1,3,hair);R(12,4,1,3,hair);}
    if(hs===3){R(7,0,2,3,hair);}
    if(hs===4){R(7,0,2,2,hair);}
    if(hs===5){R(3,3,1,9,hair);R(12,3,1,9,hair);R(4,3,1,2,hair);R(11,3,1,2,hair);}
    if(hs===6){R(7,0,2,2,hair);}
    if(hs===7){R(4,0,2,2,hair);R(10,0,2,2,hair);}
    if(hs===8){R(5,3,2,1,'#ffffff44');}
    if(hs===9){R(3,4,1,5,hair);R(12,4,1,5,hair);}
    if(hs===10){[4,6,8,10,11].forEach(function(x){R(x,4,1,6,hair);});R(3,3,1,5,hair);R(12,3,1,5,hair);}
    if(hs===11){R(3,2,10,2,'#1b4fd8');R(3,4,10,1,'#10338f');}
    var u=c.toDataURL('image/png');cache[key]=u;return u;
  }
  function imgFor(name){
    try{
      if(typeof PLAYER_IMAGES==='undefined')return null;
      var n=norm(name),first=n.split(' ')[0],last=n.split(' ').pop();
      for(var k in PLAYER_IMAGES){
        var kn=norm(k);if(!kn)continue;
        if(n===kn||n.indexOf(kn)>=0||kn.indexOf(last)===0&&last.length>3||kn.split(' ')[0]===first&&first.length>4)return PLAYER_IMAGES[k];
      }
    }catch(e){}
    return null;
  }
  function shirtCol(){
    try{if(typeof homeColor!=='undefined')return homeColor;}catch(e){}
    return 0x1b4fd8;
  }
  function make(name,num,rating,shirt){
    var d=document.createElement('div');d.className='av';
    var im=document.createElement('img');im.alt='';
    var fb=draw(name,shirt,rating||80),real=imgFor(name);
    im.onerror=function(){im.onerror=null;im.src=fb;};
    im.src=real||fb;
    d.appendChild(im);
    if(num!=null&&num!==''){var i=document.createElement('i');i.textContent=num;d.appendChild(i);}
    return d;
  }
  function enhance(){
    try{
      document.querySelectorAll('.pitch-player:not([data-av])').forEach(function(e){
        e.setAttribute('data-av','1');
        var nm=(e.querySelector('.pitch-name')||{}).textContent,num=(e.querySelector('.pitch-shirt')||{}).textContent;
        if(!nm)return;
        var s=e.querySelector('.pitch-shirt');if(s)s.style.display='none';
        e.insertBefore(make(nm,num,0,shirtCol()),e.firstChild);
      });
      document.querySelectorAll('.bench-player:not([data-av])').forEach(function(e){
        e.setAttribute('data-av','1');
        var sp=e.querySelector('span'),nm=sp&&sp.firstChild?sp.firstChild.textContent:'',num=(e.querySelector('b')||{}).textContent,rt=+((e.querySelector('strong')||{}).textContent)||0;
        if(!nm)return;
        var b=e.querySelector('b');if(b)b.style.display='none';
        e.insertBefore(make(nm,num,rt,shirtCol()),e.firstChild);
      });
      document.querySelectorAll('.pcard:not([data-av])').forEach(function(e){
        e.setAttribute('data-av','1');
        var nm=(e.querySelector('em')||{}).textContent,rt=+((e.querySelector('b')||{}).textContent)||0;
        if(!nm)return;
        e.insertBefore(make(nm,'',rt,0x1b4fd8),e.firstChild);
      });
    }catch(e){}
  }
  var busy=false;
  new MutationObserver(function(){if(busy)return;busy=true;setTimeout(function(){busy=false;enhance();},30);})
    .observe(document.documentElement,{childList:true,subtree:true});
  window.FOAvatar={make:make,draw:draw,enhance:enhance};
})();
