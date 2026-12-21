/* ============================================================
   stadium-pick.js — o'yin oldidan stadion tanlash
   - "STADION" ekranida (O'YINNI BOSHLASH tugmasi yonida) "🏟 STADION" tugmasi chiqadi
   - bosilganda 5 ta stadion kartasi ochiladi, tanlansa 3D ko'rinish yangilanadi
   - tanlov eslab qolinadi (localStorage 'fo_stadium')
   - TV boshlanish (intro) dagi stadion nomi ham tanlanganga moslanadi
   index.html da stadiums.js DAN KEYIN ulanadi.
   ============================================================ */
(function(){
  if(!window.STADIUMS||!window.setStadium)return;

  var css=document.createElement('style');
  css.textContent=
    '#stdBtn{display:flex;align-items:center;justify-content:space-between;gap:8px}'+
    '#stdBtn small{opacity:.8;font-weight:400}'+
    '#stdPick{position:fixed;inset:0;z-index:9000;background:rgba(3,6,12,.94);display:none;flex-direction:column;'+
    'align-items:center;justify-content:center;padding:12px;gap:10px}'+
    '#stdPick.on{display:flex}'+
    '#stdPick h3{margin:0;color:#edc45c;letter-spacing:2px;font-size:16px}'+
    '#stdList{display:flex;gap:10px;overflow-x:auto;max-width:100%;padding:6px 4px;-webkit-overflow-scrolling:touch}'+
    '.stdCard{flex:0 0 150px;border:2px solid #4a3a14;border-radius:14px;padding:10px;background:#0d1320;color:#fff;'+
    'text-align:left;display:flex;flex-direction:column;gap:6px;min-height:150px;justify-content:space-between}'+
    '.stdCard.sel{border-color:#edc45c;box-shadow:0 0 14px rgba(237,196,92,.45)}'+
    '.stdCard .sw{height:46px;border-radius:8px}'+
    '.stdCard b{font-size:13px;line-height:1.15}'+
    '.stdCard span{font-size:11px;opacity:.75}'+
    '#stdClose{min-height:40px;padding:0 22px;border-radius:10px;border:1px solid #555;background:#1b1b1b;color:#ccc;font-size:13px}';
  document.head.appendChild(css);

  var SW={ // rang chiziqlari (kartochka rasmi o'rniga)
    bernabeu:'linear-gradient(90deg,#1a2b4a,#38c8ff,#1a2b4a)',
    campnou:'linear-gradient(90deg,#1d3f9c 0 33%,#a50044 33% 66%,#1d3f9c 66%)',
    etihad:'linear-gradient(90deg,#3d4859,#6cabdd,#d7dde6)',
    allianz:'linear-gradient(90deg,#c9cfd9,#ff2b3d,#c9cfd9)',
    anfield:'linear-gradient(90deg,#8a2e24,#c8102e,#e9edf2)'
  };

  var ov=document.createElement('div');
  ov.id='stdPick';
  ov.innerHTML='<h3>STADIONNI TANLANG</h3><div id="stdList"></div><button type="button" id="stdClose">YOPISH</button>';
  document.body.appendChild(ov);
  var list=ov.querySelector('#stdList');

  function curId(){var s=window.currentStadium&&window.currentStadium();return s?s.id:'bernabeu';}
  function render(){
    list.innerHTML='';
    window.STADIUM_ORDER.forEach(function(id){
      var s=window.STADIUMS[id];
      var c=document.createElement('button');
      c.type='button';c.className='stdCard'+(id===curId()?' sel':'');
      c.innerHTML='<div class="sw" style="background:'+SW[id]+'"></div><b>'+s.name+'</b><span>'+s.place+'</span>';
      c.onclick=function(){choose(id);};
      list.appendChild(c);
    });
  }
  function label(){
    var b=document.getElementById('stdBtn');
    if(b)b.innerHTML='<span>🏟 STADION</span><small>'+window.currentStadium().name+'</small>';
  }
  function choose(id){
    window.setStadium(id);
    ov.classList.remove('on');
    label();
    // 3D ko'rinishni yangilash (createStadium eski holatni o'zi tozalaydi)
    try{if(typeof createStadium==='function')createStadium();}catch(e){console.error('stadium-pick',e);}
  }
  ov.querySelector('#stdClose').onclick=function(){ov.classList.remove('on');};

  // tugmani STADION ekraniga qo'shamiz
  function addBtn(){
    var panel=document.querySelector('#lineup .panel');
    if(!panel||document.getElementById('stdBtn'))return;
    var b=document.createElement('button');
    b.type='button';b.id='stdBtn';
    b.onclick=function(){render();ov.classList.add('on');};
    panel.insertBefore(b,panel.firstChild);
    label();
  }
  addBtn();

  // TV intro dagi stadion nomi
  var mo=new MutationObserver(function(){
    var v=document.querySelector('.tv-venue');
    if(!v||v.dataset.std===curId())return;
    var s=window.currentStadium();
    v.dataset.std=s.id;
    v.innerHTML=s.name+'<small>'+s.place+'</small>';
  });
  mo.observe(document.body,{childList:true,subtree:true});
})();
