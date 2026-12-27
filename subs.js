// subs.js — o'yin davomida futbolchi almashtirish (ALMASHTIRISH)
(function(){
  var MAXSUB=5, used=0, selField=-1, selBench=-1, benchList=[];
  var ov, css=document.createElement('style');
  css.textContent=
  '#subOv{position:fixed;inset:0;z-index:99999;background:rgba(5,10,20,.96);display:none;flex-direction:column;color:#fff;font-family:Arial,sans-serif;padding:8px 10px;box-sizing:border-box}'+
  '#subOv.show{display:flex}'+
  '#subOv h3{margin:0 0 6px;font-size:16px;text-align:center;color:#edc45c}'+
  '#subOv .cols{flex:1;display:flex;gap:8px;min-height:0}'+
  '#subOv .col{flex:1;overflow-y:auto;background:rgba(255,255,255,.05);border-radius:8px;padding:4px}'+
  '#subOv .col h4{margin:2px 4px 4px;font-size:12px;color:#9bb}'+
  '#subOv .row{display:flex;align-items:center;gap:6px;padding:6px 8px;margin:3px 0;border-radius:6px;background:rgba(255,255,255,.08);font-size:13px;border:2px solid transparent}'+
  '#subOv .row.sel{border-color:#edc45c;background:rgba(237,196,92,.22)}'+
  '#subOv .row b{width:26px;text-align:center;color:#edc45c}'+
  '#subOv .row span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  '#subOv .row small{color:#9bb;width:30px}'+
  '#subOv .row em{font-style:normal;font-weight:bold;color:#7fe08a;width:26px;text-align:right}'+
  '#subOv .bar{display:flex;gap:8px;margin-top:6px;align-items:center}'+
  '#subOv button{flex:1;padding:10px;font-size:14px;font-weight:bold;border:0;border-radius:8px;background:#edc45c;color:#111}'+
  '#subOv button.g{background:#445;color:#fff}'+
  '#subOv button:disabled{opacity:.4}'+
  '#subOv .info{font-size:12px;color:#9bb;flex:1;text-align:center}'+
  '#subToast{position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:100000;background:#0b3d1f;color:#fff;padding:8px 16px;border-radius:20px;font:bold 14px Arial;display:none}';
  document.head.appendChild(css);

  function lu(){return window.__lastLU||null;}
  function squad(){
    var L=lu(); if(!L)return null;
    return L;
  }
  function esc(s){return String(s==null?'':s).replace(/[<>&]/g,'');}
  function toast(t){
    var d=document.getElementById('subToast');
    if(!d){d=document.createElement('div');d.id='subToast';document.body.appendChild(d);}
    d.textContent=t;d.style.display='block';
    setTimeout(function(){d.style.display='none';},2200);
  }
  function computeBench(){
    var L=lu(), ros=[];
    try{ros=getClubRoster()||[];}catch(e){}
    var names={};L.forEach(function(c){if(c)names[c[0]]=1;});
    benchList=ros.filter(function(c){return c&&!names[c[0]];});
    benchList.sort(function(a,b){return (b[2]||0)-(a[2]||0);});
    benchList=benchList.slice(0,14);
  }
  function build(){
    if(ov)return;
    ov=document.createElement('div');ov.id='subOv';
    document.body.appendChild(ov);
  }
  function render(){
    var L=lu();
    var f=L.map(function(c,i){
      return '<div class="row'+(i===selField?' sel':'')+'" data-f="'+i+'"><b>'+esc(c&&c[3])+'</b><span>'+esc(c&&c[0])+'</span><small>'+esc(c&&c[1])+'</small><em>'+esc(c&&c[2])+'</em></div>';
    }).join('');
    var b=benchList.map(function(c,i){
      return '<div class="row'+(i===selBench?' sel':'')+'" data-b="'+i+'"><b>'+esc(c[3])+'</b><span>'+esc(c[0])+'</span><small>'+esc(c[1])+'</small><em>'+esc(c[2])+'</em></div>';
    }).join('')||'<div style="padding:10px;font-size:12px">Zaxira futbolchi yo‘q</div>';
    ov.innerHTML='<h3>🔄 ALMASHTIRISH ('+used+'/'+MAXSUB+')</h3>'+
      '<div class="cols"><div class="col"><h4>MAYDONDA — birini tanlang</h4>'+f+'</div>'+
      '<div class="col"><h4>ZAXIRADA — o‘rniga kiradigan</h4>'+b+'</div></div>'+
      '<div class="bar"><button class="g" id="subClose">ORQAGA</button><div class="info">'+
      (selField>=0&&selBench>=0?esc(L[selField][0])+' ⇄ '+esc(benchList[selBench][0]):'Maydondan va zaxiradan bittadan tanlang')+
      '</div><button id="subOk"'+((selField>=0&&selBench>=0&&used<MAXSUB)?'':' disabled')+'>ALMASHTIR</button></div>';
    ov.querySelectorAll('[data-f]').forEach(function(e){e.onclick=function(){selField=+e.getAttribute('data-f');render();};});
    ov.querySelectorAll('[data-b]').forEach(function(e){e.onclick=function(){selBench=+e.getAttribute('data-b');render();};});
    document.getElementById('subClose').onclick=close;
    document.getElementById('subOk').onclick=doSub;
  }
  function reskin(g,style){
    var n=createPlayer(0,0,style);
    scene.remove(n);
    var keep=(typeof mark!=='undefined'&&mark&&mark.parent===g)?mark:null;
    while(g.children.length)g.remove(g.children[0]);
    if(keep)g.add(keep);
    while(n.children.length)g.add(n.children[0]);
    var u=g.userData,nu=n.userData;
    ['legL','legR','armL','armR','upper','headG','numColor','style','blocky'].forEach(function(k){u[k]=nu[k];});
    u.kickT=0;u.sw=0;
    g.scale.copy(n.scale);
  }
  function doSub(){
    if(selField<0||selBench<0||used>=MAXSUB)return;
    var L=lu(), card=benchList[selBench], g=homePlayers[selField];
    if(!g)return;
    var oldCard=L[selField];
    try{if(window.FOBench)FOBench.onSub({pos:{x:g.position.x,z:g.position.z},style:g.userData.style,oldName:oldCard&&oldCard[0],inName:card[0]});}catch(e){console.warn(e);}
    L[selField]=card;
    var st=styleFor(selField,'home',card[3]);
    reskin(g,st);
    g.userData.card=card;
    try{g.userData.st=statsOf(card);}catch(e){}
    g.userData.pname=card[0];
    try{addName(g,card[0]);}catch(e){}
    try{if(window.FOBench&&typeof controlled!=='undefined'&&g!==controlled){var en=FOBench.entry();g.position.set(en.x,0,en.z);g.userData.lx=undefined;}}catch(e){}
    used++;
    toast('🔄 '+card[0]+' maydonga chiqdi');
    selField=-1;selBench=-1;
    computeBench();render();
  }
  function open(){
    if(typeof homePlayers==='undefined'||!homePlayers.length||!lu()){toast('Avval o‘yin boshlansin');return;}
    build();
    if(typeof matchActive!=='undefined'&&matchActive){matchPaused=true;}
    var pp=document.getElementById('pausePanel');if(pp)pp.classList.add('show');
    selField=-1;selBench=-1;computeBench();render();
    ov.classList.add('show');
  }
  function close(){if(ov)ov.classList.remove('show');}
  window.FOSubs={open:open,reset:function(){used=0;}};

  // o'yin boshlanganda hisobni nolga tushirish
  if(typeof buildTeams==='function'){
    var _bt=buildTeams;
    buildTeams=function(){used=0;return _bt.apply(this,arguments);};
  }

  function inject(){
    var pp=document.getElementById('pausePanel');
    if(pp&&!document.getElementById('subBtnP')){
      var b=document.createElement('button');b.id='subBtnP';b.textContent='🔄 ALMASHTIRISH';b.onclick=open;
      pp.insertBefore(b,pp.children[1]||null);
    }
    var hb=document.querySelectorAll('.hud-btn');
    for(var i=0;i<hb.length;i++){
      if((hb[i].getAttribute('onclick')||'').indexOf('pausePanel')>=0&&!document.getElementById('subBtnH')){
        var h=document.createElement('button');h.type='button';h.id='subBtnH';h.className='hud-btn';h.textContent='🔄';h.onclick=open;
        hb[i].parentNode.insertBefore(h,hb[i]);break;
      }
    }
  }
  inject();
  document.addEventListener('DOMContentLoaded',inject);
})();
