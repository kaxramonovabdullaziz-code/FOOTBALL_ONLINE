/* ============================================================
   stats.js — gollar, g'alabalar va boshqa natijalarni SAQLASH
   - Har o'yin oxirida (yakka, jamoa, turnir) natija telefonda saqlanadi (localStorage 'fo_stats').
   - KOLLEKSIYA ekranida "📊 STATISTIKA" bo'limi chiqadi.
   - O'yin oxiri oynasida "sizning gollaringiz" qatori chiqadi.
   - index.html da cup.js DAN KEYIN ulanadi. Boshqa fayllarga tegmaydi.
   ============================================================ */
(function(){
  var KEY='fo_stats';
  function load(){
    var d=null;try{d=JSON.parse(localStorage.getItem(KEY));}catch(e){}
    d=d||{};
    var z={m:0,w:0,d:0,l:0,gf:0,ga:0,my:0,hat:0,best:0,cs:0,streak:0,bestStreak:0,biggest:0,hist:[],modes:{}};
    for(var k in z)if(d[k]===undefined)d[k]=z[k];
    return d;
  }
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  var myGoals=0,recorded=false;

  function modeName(){
    if(window.FOSolo&&FOSolo.on)return 'Yakka '+FOSolo.n+'v'+FOSolo.n;
    if(typeof mode!=='undefined'&&mode==='cup')return 'Turnir';
    return 'Jamoa';
  }
  function isMine(k){
    if(!k||!k.userData||k.userData.team!=='home')return false;
    if(window.FOSolo&&FOSolo.on)return k===FOSolo.me;
    try{return k===controlled;}catch(e){return false;}
  }

  var _sg=scoreGoal;
  scoreGoal=function(who){
    var ok=(state==='play'&&who==='home'),k=null;
    try{k=lastKicker;}catch(e){}
    var r=_sg.apply(this,arguments);
    if(ok){try{if(isMine(k))myGoals++;}catch(e){}}
    return r;
  };

  var _bm=beginMatch;
  beginMatch=function(){
    myGoals=0;recorded=false;
    return _bm.apply(this,arguments);
  };

  function record(){
    var hs=homeScore,as=awayScore,d=load();
    d.m++;d.gf+=hs;d.ga+=as;d.my+=myGoals;
    if(myGoals>=3)d.hat++;
    if(myGoals>d.best)d.best=myGoals;
    if(as===0)d.cs++;
    if(hs>as){d.w++;d.streak++;if(d.streak>d.bestStreak)d.bestStreak=d.streak;if(hs-as>d.biggest)d.biggest=hs-as;}
    else if(hs===as){d.d++;d.streak=0;}
    else{d.l++;d.streak=0;}
    var mn=modeName();
    var mo=d.modes[mn]||(d.modes[mn]={m:0,w:0,g:0});
    mo.m++;mo.g+=myGoals;if(hs>as)mo.w++;
    var opp='';try{opp=oppName||'';}catch(e){}
    d.hist.push({t:Date.now(),mode:mn,opp:opp,hs:hs,as:as,my:myGoals});
    if(d.hist.length>25)d.hist=d.hist.slice(-25);
    save(d);return d;
  }

  var _em=endMatch;
  endMatch=function(){
    var r=_em.apply(this,arguments);
    if(!recorded){
      recorded=true;
      try{
        var d=record();
        var sc=document.getElementById('endScore');
        if(sc&&sc.parentNode){
          var old=document.getElementById('stEnd');if(old)old.remove();
          var e=document.createElement('div');e.id='stEnd';
          e.style.cssText='text-align:center;color:#edc45c;font-size:13px;margin:6px 0';
          e.textContent='⚽ Sizning gollaringiz: '+myGoals+'  •  jami: '+d.my+'  •  g‘alabalar: '+d.w;
          sc.parentNode.insertBefore(e,sc.nextSibling);
        }
      }catch(e){console.error('stats',e);}
    }
    return r;
  };

  /* ---------- KOLLEKSIYA ichiga bo'lim ---------- */
  function block(){
    var d=load(),pct=d.m?Math.round(d.w*100/d.m):0;
    function card(i,t,n,s,got){return '<div class="colCard'+(got?' got':'')+'"><i>'+i+'</i><b>'+t+'</b><em>'+n+'</em><small>'+s+'</small></div>';}
    var modes=Object.keys(d.modes).map(function(k){var m=d.modes[k];
      return '<div><b>'+esc(k)+'</b> • '+m.m+' o‘yin, '+m.w+' g‘alaba<span>'+m.g+' gol</span></div>';}).join('')||'<div><span>Hozircha bo‘sh</span></div>';
    var hist=d.hist.slice().reverse().slice(0,10).map(function(x){
      var dt=new Date(x.t),ds=dt.getDate()+'.'+(dt.getMonth()+1);
      var res=x.hs>x.as?'✅':(x.hs===x.as?'➖':'❌');
      return '<div>'+res+' <b>'+x.hs+' : '+x.as+'</b> '+esc(x.mode)+(x.opp?' • '+esc(x.opp):'')+'<span>⚽'+x.my+' • '+ds+'</span></div>';}).join('')||'<div><span>Hozircha bo‘sh</span></div>';
    return '<div id="stBlock"><div class="cupLab">📊 STATISTIKA</div><div class="colGrid">'+
      card('🎮','O‘YINLAR',d.m,d.w+' g‘alaba • '+d.d+' durang • '+d.l+' mag‘lub',d.m)+
      card('⚽','MENING GOLLARIM',d.my,'eng ko‘p: '+d.best+' (bir o‘yinda)',d.my)+
      card('🏆','G‘ALABA FOIZI',pct+'%','ketma-ket eng ko‘p: '+d.bestStreak,d.w)+
      card('🎩','XET-TRIK',d.hat,'3 va undan ko‘p gol',d.hat)+
      card('🧤','QURUQ O‘YIN',d.cs,'gol o‘tkazmagan',d.cs)+
      card('💥','ENG KATTA G‘ALABA',d.biggest?('+'+d.biggest):'0','gollar farqi',d.biggest)+
      '</div><div class="cupLab">JAMOA GOLLARI</div><div class="colList"><div><b>Urilgan</b><span>'+d.gf+'</span></div><div><b>O‘tkazilgan</b><span>'+d.ga+'</span></div></div>'+
      '<div class="cupLab">REJIMLAR BO‘YICHA</div><div class="colList">'+modes+'</div>'+
      '<div class="cupLab">OXIRGI O‘YINLAR</div><div class="colList">'+hist+'</div></div>';
  }
  function inject(){
    var s=document.getElementById('collection');
    if(!s||document.getElementById('stBlock'))return;
    var back=document.getElementById('coBack');
    if(!back)return;
    var w=document.createElement('div');w.innerHTML=block();
    s.insertBefore(w.firstChild,back);
  }
  try{new MutationObserver(inject).observe(document.body,{childList:true,subtree:true});}catch(e){}
  window.FOStats={get:load};
})();
