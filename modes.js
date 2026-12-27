// modes.js — O'YIN REJIMLARI menyusi: JAMOA BILAN O'YNASH, YAKKA FUTBOLCHI (1v1–5v5), ONLINE
(function(){
  function css(){
    var s=document.createElement('style');
    s.textContent=
    '#modes .mdGrid{display:flex;gap:12px;justify-content:center;align-items:stretch;margin:10px auto 0;max-width:980px}'+
    '#modes .mdCard,#solo .soloBtn{position:relative;overflow:hidden;border:1px solid rgba(237,196,92,.45);border-radius:14px;color:#fff;text-align:left;cursor:pointer;font-family:Arial,sans-serif}'+
    '#modes .mdCard{flex:1;min-height:190px;padding:16px 14px;display:flex;flex-direction:column;justify-content:flex-end;box-shadow:0 8px 20px rgba(0,0,0,.55)}'+
    '#modes .mdCard:active,#solo .soloBtn:active{transform:scale(.97)}'+
    '#modes .mdCard i{position:absolute;right:10px;top:6px;font-size:38px;font-style:normal;opacity:.9}'+
    '#modes .mdCard b{font-size:16px;letter-spacing:1px;display:block;padding-right:34px}'+
    '#modes .mdCard small{display:block;margin-top:4px;font-size:11px;color:#d6dbea;line-height:1.35}'+
    '#modes .mdCard span.go{display:inline-block;margin-top:9px;padding:6px 14px;border-radius:20px;background:#edc45c;color:#111;font-weight:bold;font-size:12px;align-self:flex-start}'+
    '#solo .soloWrap{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px auto 0;max-width:900px}'+
    '#solo .soloBtn{width:150px;min-height:120px;padding:12px;background:linear-gradient(150deg,#0f3d6b,#0a1c2e);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}'+
    '#solo .soloBtn b{font-size:34px;color:#edc45c;letter-spacing:2px}'+
    '#solo .soloBtn small{font-size:11px;color:#cfd6e6;margin-top:4px}'+
    '#solo .soloNote{text-align:center;color:#9aa6bd;font-size:12px;margin-top:12px}';
    document.head.appendChild(s);
  }
  function player(){try{return window.getCreatedPlayer&&window.getCreatedPlayer();}catch(e){return null;}}
  function build(){
    var m=document.getElementById('modes');if(!m)return;
    var p=player(), who=p?(p.name+' • '+p.position):'';
    m.innerHTML=
      '<div class="league-heading"><div class="league-kicker">FOOTBALL ONLINE'+(who?' • '+who.toUpperCase():'')+'</div>'+
      '<h2>O‘YIN REJIMINI TANLANG</h2><p>Butun jamoa yoki faqat o‘z futbolchingiz bilan</p></div>'+
      '<div class="mdGrid">'+
      '<button type="button" class="mdCard" id="mdTeam" style="background:linear-gradient(150deg,#7a1f2a,#2a0a12)"><i>🏆</i><b>JAMOA BILAN O‘YNASH</b><small>11 ga 11 • butun jamoani boshqarasiz<br>APL va LA LIGA mavsumi</small><span class="go">TANLASH</span></button>'+
      '<button type="button" class="mdCard" id="mdSolo" style="background:linear-gradient(150deg,#0f3d6b,#0a1c2e)"><i>⚽</i><b>YAKKA FUTBOLCHI</b><small>1v1 dan 5v5 gacha<br>faqat o‘zingiz yaratgan futbolchi</small><span class="go">TANLASH</span></button>'+
      '<button type="button" class="mdCard" id="mdOnline" style="background:linear-gradient(150deg,#0f6b3a,#0a2a24)"><i>🌐</i><b>ONLINE O‘YNASH</b><small>dost bilan ulanib o‘ynang</small><span class="go">TANLASH</span></button>'+
      '</div>'+
      '<button type="button" class="back league-back" id="mdBack">← ORTGA</button>';
    document.getElementById('mdTeam').onclick=function(){show('leagues');};
    document.getElementById('mdSolo').onclick=function(){buildSolo();show('solo');};
    document.getElementById('mdOnline').onclick=function(){if(typeof openOnline==='function')openOnline();};
    document.getElementById('mdBack').onclick=function(){show('home');};
  }
  function buildSolo(){
    var s=document.getElementById('solo');
    if(!s){
      s=document.createElement('section');s.id='solo';s.className='screen league-screen';
      var host=document.getElementById('modes');host.parentNode.insertBefore(s,host.nextSibling);
    }
    var p=player();
    s.innerHTML=
      '<div class="league-heading"><div class="league-kicker">YAKKA FUTBOLCHI</div><h2>KATTALIGINI TANLANG</h2>'+
      '<p>'+(p?p.name+' ('+p.position+')':'Futbolchingiz')+' maydonga tushadi, qolganlarni AI boshqaradi</p></div>'+
      '<div class="soloWrap">'+[1,2,3,4,5].map(function(n){
        return '<button type="button" class="soloBtn" data-n="'+n+'"><b>'+n+'v'+n+'</b><small>'+(n===1?'yakkama-yakka':n+' ga '+n)+'</small></button>';
      }).join('')+'</div>'+
      '<div class="soloNote" id="soloNote"></div>'+
      '<button type="button" class="back league-back" id="soloBack">← ORTGA</button>';
    s.querySelectorAll('.soloBtn').forEach(function(b){
      b.onclick=function(){
        var n=+b.getAttribute('data-n');
        if(typeof window.startSolo==='function'){window.startSolo(n);}
        else{document.getElementById('soloNote').textContent=n+'v'+n+' rejimi tez orada qo‘shiladi.';}
      };
    });
    document.getElementById('soloBack').onclick=function(){show('modes');};
  }
  function setup(){css();build();buildSolo();
    var m=document.getElementById('modes');
    if(m)new MutationObserver(function(){if(m.classList.contains('active'))build();}).observe(m,{attributes:true,attributeFilter:['class']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
