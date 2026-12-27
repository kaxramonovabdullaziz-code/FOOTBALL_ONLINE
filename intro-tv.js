/* ============================================================
   intro-tv.js — televizion uslubidagi o'yin oldi taqdimoti
   1) O'yin e'loni (jamoalar, liga, tur, stadion)
   2) Uy jamoasi boshlang'ich tarkibi (formatsiya, raqam, ism)
   3) Mehmon jamoa boshlang'ich tarkibi
   Keyin o'yinning o'z intro'si (tunneldan chiqish) davom etadi.
   Bu fayl game.js DAN KEYIN ulanadi va game.js ga tegmaydi.
   ============================================================ */
(function(){
  if(typeof startIntro!=='function'||typeof introStep!=='function'||typeof cancelIntro!=='function')return;

  var _start=startIntro, _step=introStep, _cancel=cancelIntro;
  var root=null, timer=null, slides=[], cur=0, lastKey='';
  window.__tvHold=false;

  // ---------- Stillar ----------
  var st=document.createElement('style');
  st.textContent=
'#tvIntro{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9998;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;color:#fff;overflow:hidden;-webkit-tap-highlight-color:transparent}'+
'#tvIntro:before,#tvIntro:after{content:"";position:absolute;left:0;right:0;height:7vh;background:#000;z-index:3}'+
'#tvIntro:before{top:0}#tvIntro:after{bottom:0}'+
'#tvIntro{background:radial-gradient(ellipse at 50% 50%,rgba(5,10,22,.35),rgba(5,10,22,.82))}'+
'#tvIntro.dim{background:radial-gradient(ellipse at 50% 50%,rgba(5,10,22,.72),rgba(5,10,22,.93))}'+
'body.tvOn #hud,body.tvOn #controls,body.tvOn #radar,body.tvOn #skipIntro,body.tvOn #plTri,body.tvOn #plTag,body.tvOn #banner{visibility:hidden !important}'+
'.tv-skip{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(7vh + 8px);z-index:5;background:#000a;color:#edc45c;border:1px solid #b99a4b;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:bold}'+
'.tv-dots{position:absolute;left:0;right:0;bottom:calc(7vh + 8px);z-index:5;display:flex;justify-content:center;gap:7px}'+
'.tv-dots i{width:8px;height:8px;border-radius:50%;background:#fff4}.tv-dots i.on{background:#edc45c}'+
'@keyframes tvUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}'+
'@keyframes tvFade{from{opacity:0}to{opacity:1}}'+
'.tv-crest{flex:none;width:clamp(44px,15vh,74px);aspect-ratio:.9;background:var(--c);color:var(--t);display:grid;place-items:center;font-weight:900;font-size:clamp(12px,4.2vh,20px);clip-path:polygon(8% 0,92% 0,88% 72%,50% 100%,12% 72%);text-shadow:0 1px 3px #0008}'+
/* e'lon kartochkasi */
'.tv-title{position:relative;z-index:2;width:min(88vw,740px);animation:tvUp .6s both;text-align:center}'+
'.tv-bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;background:linear-gradient(180deg,#0b1a2eee,#08111fee);border:1px solid #b99a4b;border-radius:10px;padding:clamp(8px,3vh,18px) clamp(10px,3vw,24px)}'+
'.tv-team{display:flex;align-items:center;gap:10px;min-width:0}'+
'.tv-team.away{flex-direction:row-reverse;text-align:right}'+
'.tv-team b{font-size:clamp(13px,4.4vh,24px);letter-spacing:1px;overflow-wrap:anywhere;line-height:1.1}'+
'.tv-team .ln{display:block;height:3px;margin-top:5px;background:var(--c)}'+
'.tv-mid{text-align:center;padding:0 6px}'+
'.tv-mid small{display:block;color:#edc45c;font-size:clamp(8px,2.4vh,12px);letter-spacing:2px;font-weight:bold}'+
'.tv-mid span{display:block;margin-top:5px;font-size:clamp(9px,2.6vh,13px);color:#cbd5e1;letter-spacing:1px}'+
'.tv-vs{font-size:clamp(14px,4.6vh,26px);font-weight:900;color:#edc45c;margin:4px 0}'+
'.tv-venue{margin-top:10px;background:#08111fcc;border:1px solid #b99a4b66;border-radius:8px;padding:8px;font-size:clamp(11px,3.4vh,18px);font-weight:900;letter-spacing:3px;color:#f2ce72;animation:tvFade 1s .5s both}'+
'.tv-venue small{display:block;margin-top:3px;font-size:clamp(8px,2.2vh,11px);letter-spacing:2px;color:#9fb0c4;font-weight:bold}'+
/* tarkib */
'.tv-lineup{position:relative;z-index:2;width:min(96vw,820px);max-height:84vh;animation:tvUp .55s both;background:linear-gradient(180deg,#0b1a2ef0,#08111ff0);border:1px solid #b99a4b;border-radius:12px;padding:clamp(6px,2vh,14px)}'+
'.tv-lhead{display:flex;align-items:center;gap:12px;margin-bottom:clamp(4px,1.6vh,10px)}'+
'.tv-lhead .tv-crest{width:clamp(34px,10vh,52px);font-size:clamp(8px,2.6vh,12px)}'+
'.tv-lhead div{flex:1;min-width:0}'+
'.tv-lhead small{display:block;color:#edc45c;letter-spacing:2px;font-size:clamp(8px,2.2vh,11px);font-weight:bold}'+
'.tv-lhead b{display:block;font-size:clamp(14px,4.6vh,24px);letter-spacing:1px;line-height:1.1}'+
'.tv-form{font-size:clamp(20px,8vh,40px);font-weight:900;color:#fff;letter-spacing:2px}'+
'.tv-lbody{display:flex;gap:clamp(8px,2vw,18px);align-items:stretch}'+
'.tv-rows{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:clamp(3px,1vh,7px)}'+
'.tv-row{display:flex;justify-content:center;gap:clamp(4px,1vw,9px)}'+
'.tv-card{flex:0 1 clamp(64px,22vh,112px);min-width:0;background:linear-gradient(180deg,#ffffff1a,#ffffff08);border-bottom:3px solid var(--c);border-radius:4px;padding:clamp(2px,.7vh,5px) 2px;text-align:center;animation:tvUp .45s both}'+
'.tv-card .n{display:block;font-size:clamp(14px,5vh,26px);font-weight:900;color:var(--c);line-height:1;text-shadow:0 0 6px #000}'+
'.tv-card .nm{display:block;font-size:clamp(8px,2.3vh,12px);font-weight:900;letter-spacing:.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.tv-card .rt{display:block;font-size:clamp(7px,2vh,10px);color:#edc45c;font-weight:bold}'+
'.tv-mini{position:relative;flex:none;width:clamp(86px,30vh,140px);border:2px solid #fff5;border-radius:4px;background:repeating-linear-gradient(180deg,#2d8a44 0,#2d8a44 12.5%,#267a3a 12.5%,#267a3a 25%)}'+
'.tv-mini:before{content:"";position:absolute;left:25%;right:25%;bottom:0;height:14%;border:1px solid #fff7;border-bottom:0}'+
'.tv-mini:after{content:"";position:absolute;left:0;right:0;top:0;height:0;border-top:1px solid #fff7}'+
'.tv-dot{position:absolute;transform:translate(-50%,-50%);width:clamp(13px,4.4vh,20px);aspect-ratio:1;border-radius:50%;background:var(--c);color:var(--t);border:1.5px solid #fff;display:grid;place-items:center;font-size:clamp(6px,2vh,10px);font-weight:900}';
  document.head.appendChild(st);

  // ---------- Yordamchilar ----------
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function hx(c){return '#'+('000000'+((c||0)>>>0).toString(16)).slice(-6);}
  function lum(c){return (((c>>16)&255)*299+((c>>8)&255)*587+(c&255)*114)/255000;}
  function txt(c){return lum(c)>.62?'#111':'#fff';}
  // To'q rangli jamoa uchun raqam rangini ochroq qilish (to'q fonda ko'rinishi uchun)
  function bright(c){
    if(lum(c)>=.42)return hx(c);
    var r=(c>>16)&255,g=(c>>8)&255,b=c&255;
    r=Math.round(r+(255-r)*.62);g=Math.round(g+(255-g)*.62);b=Math.round(b+(255-b)*.62);
    return hx((r<<16)|(g<<8)|b);
  }
  function logoUrl(name){
  var ids={
    'REAL MADRID':86,
    'BARCELONA':83,
    'ALAVES':96,
    'ATLETICO MADRID':1068,
    'ARSENAL':359,
    'LIVERPOOL':364,
    'MANCHESTER CITY':382,
    'CHELSEA':363,
    'MANCHESTER UNITED':360,
    'BAYERN MUNICH':132,
    'TOTTENHAM':367
  };
  var id=ids[String(name||'').toUpperCase()];
  return id?'https://a.espncdn.com/i/teamlogos/soccer/500/'+id+'.png':'';
}
function ab(n){
  n=String(n||'').toUpperCase();
  try{if(typeof abbr==='function')return abbr(n);}catch(e){}
  return n.slice(0,3);
}
function crest(name,color){
  var url=logoUrl(name);
  return url
    ? '<span class="tv-crest" style="--c:'+hx(color)+';--t:'+txt(color)+'"><img src="'+url+'" style="width:78%;height:78%;object-fit:contain" onerror="this.style.display=\'none\'"></span>'
    : '<span class="tv-crest" style="--c:'+hx(color)+';--t:'+txt(color)+'">'+esc(ab(name))+'</span>';
}
  function sur(n){
    var p=String(n).trim().split(/\s+/), l=p[p.length-1];
    if(p.length>1&&(/^(jr\.?|sr\.?|ii|iii)$/i.test(l)||l.length<=2))l=p[p.length-2]+' '+l;
    return l.toUpperCase();
  }
  function tcol(name,fallback){
    try{var k=String(name).toUpperCase();if(TEAM_COLORS&&TEAM_COLORS[k]!=null)return TEAM_COLORS[k];}catch(e){}
    return fallback;
  }
  function leagueName(){
    var l=(typeof selectedLeague!=='undefined')?selectedLeague:'';
    if(l==='APL')return 'PREMIER LEAGUE';
    if(l==='LA LIGA')return 'LALIGA';
    return 'FOOTBALL ONLINE';
  }
  function roundText(){
    try{
      if(typeof mode!=='undefined'&&mode==='league'&&typeof seasonRound!=='undefined'&&seasonRound>0)return 'JORNADA '+seasonRound;
    }catch(e){}
    return 'TEZKOR O‘YIN';
  }

  // Mehmon jamoa: eng kuchli 11 ta (1 GK, 4 DEF, 4 MID, 2 FWD) — o'yindagi 4-4-2 ga mos
  function awayXI(){
    try{
      var n=String(oppName||'').toUpperCase(), r=CLUB_ROSTERS[n];
      if(!r){
        var ks=Object.keys(CLUB_ROSTERS);
        for(var i=0;i<ks.length;i++){
          if(ks[i].indexOf(n)>=0||n.indexOf(ks[i])>=0){r=CLUB_ROSTERS[ks[i]];break;}
        }
      }
      if(!r)return null;
      var best=function(pos,n){return r.filter(function(c){return c[1]===pos;}).sort(function(a,b){return b[2]-a[2];}).slice(0,n);};
      var xi=best('GK',1).concat(best('DEF',4),best('MID',4),best('FWD',2));
      return xi.length===11?xi:null;
    }catch(e){return null;}
  }
  function homeXI(){
    try{var lu=buildLineup(formation);return (lu&&lu.length===11&&lu.every(Boolean))?lu:null;}catch(e){return null;}
  }

  // ---------- Slaydlar ----------
  function titleSlide(){
    var hc=(typeof homeColor!=='undefined')?homeColor:0xc9a13a;
    var ac=(typeof awayColor!=='undefined')?awayColor:0x1f2f55;
    var h=String(selectedTeam||'UY JAMOASI'), a=String(oppName||'AI JAMOA');
    var stadium='SANTIAGO BERNABÉU';
    return '<div class="tv-title"><div class="tv-bar">'+
      '<div class="tv-team home">'+crest(h,hc)+'<div><b>'+esc(h)+'</b><span class="ln" style="--c:'+hx(hc)+'"></span></div></div>'+
      '<div class="tv-mid"><small>'+esc(leagueName())+'</small><div class="tv-vs">VS</div><span>'+esc(roundText())+'</span></div>'+
      '<div class="tv-team away">'+crest(a,ac)+'<div><b>'+esc(a)+'</b><span class="ln" style="--c:'+hx(ac)+'"></span></div></div>'+
      '</div><div class="tv-venue">'+stadium+'<small>MADRID • ISPANIYA</small></div></div>';
  }

  function lineupSlide(name,color,xi,form){
    var P=FORMS[form], cnt=ROLE_CNT[form], d=cnt[0], m=cnt[1], f=cnt[2];
    var c=hx(color), t=txt(color), cc=bright(color), delay=0;
    function card(i){
      var p=xi[i];
      delay+=.06;
      return '<div class="tv-card" style="--c:'+cc+';animation-delay:'+delay.toFixed(2)+'s"><span class="n">'+(p[3]!=null?esc(p[3]):'')+'</span><span class="nm">'+esc(sur(p[0]))+'</span><span class="rt">'+esc(p[2])+'</span></div>';
    }
    function row(a,b){
      var arr=[];for(var i=a;i<b;i++)arr.push(i);
      arr.sort(function(x,y){return P[x][0]-P[y][0];});
      return '<div class="tv-row">'+arr.map(card).join('')+'</div>';
    }
    var rows=row(1+d+m,1+d+m+f)+row(1+d,1+d+m)+row(1,1+d)+row(0,1);
    var dots='';
    for(var i=0;i<P.length;i++){
      var L=50+P[i][0]*1.45, T=6+(Math.abs(P[i][1])-5)/43*88;
      dots+='<span class="tv-dot" style="--c:'+c+';--t:'+t+';left:'+L.toFixed(1)+'%;top:'+T.toFixed(1)+'%">'+esc(xi[i][3]!=null?xi[i][3]:'')+'</span>';
    }
    return '<div class="tv-lineup"><div class="tv-lhead"><span class="tv-crest" style="--c:'+c+';--t:'+t+'">'+esc(ab(name))+'</span>'+
      '<div><small>BOSHLANG‘ICH TARKIB</small><b>'+esc(String(name).toUpperCase())+'</b></div><span class="tv-form">'+esc((form==='solo'&&window.__soloXI)?((window.__soloXI.home.length-1)+'v'+(window.__soloXI.home.length-1)):form)+'</span></div>'+
      '<div class="tv-lbody"><div class="tv-rows">'+rows+'</div><div class="tv-mini">'+dots+'</div></div></div>';
  }

  // ---------- Boshqaruv ----------
  function stop(){
    if(timer){clearTimeout(timer);timer=null;}
    if(root&&root.parentNode)root.parentNode.removeChild(root);
    root=null;slides=[];
    window.__tvHold=false;
    document.body.classList.remove('tvOn');
  }
  function render(){
    if(!root)return;
    if(typeof state!=='undefined'&&state!=='intro'){stop();return;}
    var s=slides[cur];
    root.className=(cur===0)?'':'dim';
    root.innerHTML=s.html+
      '<button type="button" class="tv-skip">O‘TKAZISH ▸▸</button>'+
      '<div class="tv-dots">'+slides.map(function(_,i){return '<i class="'+(i===cur?'on':'')+'"></i>';}).join('')+'</div>';
    root.querySelector('.tv-skip').onclick=function(e){e.stopPropagation();stop();};
    if(timer)clearTimeout(timer);
    timer=setTimeout(next,s.ms);
  }
  function next(){
    cur++;
    if(cur>=slides.length){stop();return;}
    render();
  }
  function play(){
    var key=String(selectedTeam)+'|'+String(oppName)+'|'+((typeof seasonRound!=='undefined')?seasonRound:0)+'|'+(window.__soloXI?window.__soloXI.home.length:'');
    if(key===lastKey)return;              // "Qayta o'ynash" da taqdimot takrorlanmaydi
    lastKey=key;
    slides=[{html:titleSlide(),ms:3600}];
    var hx11=homeXI(), ax11=awayXI(), fH=formation, fA='4-4-2';
    if(window.__soloXI){hx11=window.__soloXI.home;ax11=window.__soloXI.away;fH=fA=window.__soloXI.form;}
    try{
      if(hx11)slides.push({html:lineupSlide(selectedTeam,homeColor,hx11,fH),ms:5200});
      if(ax11)slides.push({html:lineupSlide(oppName,awayColor,ax11,fA),ms:5200});
    }catch(e){}
    cur=0;
    root=document.createElement('div');
    root.id='tvIntro';
    root.onclick=next;
    document.body.appendChild(root);
    document.body.classList.add('tvOn');
    window.__tvHold=true;
    render();
  }

  // ---------- game.js funksiyalarini o'rash ----------
  startIntro=function(){
    _start();
    if(typeof state!=='undefined'&&state==='intro'&&typeof intro!=='undefined'&&intro){
      try{play();}catch(e){stop();}
    }
  };
  introStep=function(dt){
    if(window.__tvHold)return;           // taqdimot paytida futbolchilar chiqmaydi
    _step(dt);
  };
  cancelIntro=function(){
    stop();
    _cancel();
  };
})();
