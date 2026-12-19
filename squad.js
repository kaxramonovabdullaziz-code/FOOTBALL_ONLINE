/* ============================================================
   squad.js — FC Mobile uslubidagi TARKIB ekrani:
   futbolchi kartalari maydonda formatsiya bo'yicha joylashadi,
   pastda zaxira kartalari. game.js dagi renderSquad() ni almashtiradi,
   shuning uchun index.html da game.js dan KEYIN ulanishi kerak.
   Stillar shu fayl ichida (alohida CSS kerak emas).
   ============================================================ */

(function(){
  if(document.getElementById('sqStyle'))return;
  const st=document.createElement('style');
  st.id='sqStyle';
  st.textContent=
'.sq-forms{display:flex;gap:8px;justify-content:center;margin:0 0 10px}'+
'.sq-chip{padding:8px 14px;border-radius:20px;border:1px solid #c9a13a;color:#edc45c;font-weight:bold;font-size:13px;background:#0c0f1c;cursor:pointer;user-select:none}'+
'.sq-chip.on{background:linear-gradient(180deg,#edc45c,#c9a13a);color:#111}'+
'.sq-pitch{position:relative;width:min(100%,520px);margin:0 auto;aspect-ratio:3/4;border-radius:14px;overflow:hidden;border:2px solid #c9a13a;'+
 'background:repeating-linear-gradient(180deg,#3e9b2b 0,#3e9b2b 8.33%,#358d25 8.33%,#358d25 16.66%)}'+
'.sq-pitch:before{content:"";position:absolute;left:50%;top:-14%;width:42%;aspect-ratio:1;border:2px solid rgba(255,255,255,.55);border-radius:50%;transform:translateX(-50%)}'+
'.sq-pitch:after{content:"";position:absolute;left:25%;bottom:0;width:50%;height:16%;border:2px solid rgba(255,255,255,.55);border-bottom:0}'+
'.sq-card{position:absolute;width:15.5%;aspect-ratio:3/4.1;transform:translate(-50%,-50%);border:2px solid var(--c);border-radius:8% 8% 14% 14%;'+
 'background:linear-gradient(170deg,#1f4a9a,#0b1630 75%);box-shadow:0 0 8px var(--c),0 3px 6px rgba(0,0,0,.6);'+
 'display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:4% 2%;box-sizing:border-box;color:#fff;overflow:hidden}'+
'.sq-card b{font-size:clamp(12px,3.8vw,19px);line-height:1;color:var(--c)}'+
'.sq-card i{font-style:normal;font-size:clamp(7px,2.1vw,11px);color:#cfd6ee;line-height:1}'+
'.sq-card .sq-ic{font-size:clamp(12px,4vw,22px);line-height:1}'+
'.sq-card em{font-style:normal;font-weight:bold;font-size:clamp(6px,1.9vw,10px);width:100%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'+
 'background:rgba(0,0,0,.45);border-radius:3px;padding:1px 0}'+
'.sq-sum{text-align:center;color:#edc45c;font-weight:bold;margin:12px 0 6px;font-size:14px}'+
'.sq-h{color:#edc45c;font-weight:bold;margin:14px 0 8px;font-size:14px}'+
'.sq-bench{display:flex;flex-wrap:wrap;gap:8px}'+
'.sq-bn{width:62px;border:2px solid var(--c);border-radius:8px;background:linear-gradient(170deg,#1f4a9a,#0b1630 75%);padding:4px 2px;text-align:center;color:#fff;box-sizing:border-box}'+
'.sq-bn b{display:block;color:var(--c);font-size:16px;line-height:1.1}'+
'.sq-bn i{display:block;font-style:normal;font-size:9px;color:#cfd6ee}'+
'.sq-bn em{display:block;font-style:normal;font-size:9px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  document.head.appendChild(st);
})();

function renderSquad(){
  const el=document.getElementById('squadInfo');
  if(!el)return;
  // eski <pre> bo'lsa ham to'g'ri ko'rinishi uchun
  el.style.whiteSpace='normal';
  el.style.fontFamily='inherit';
  el.style.fontSize='inherit';
  el.style.lineHeight='1.3';

  const lu=buildLineup(formation), pos=FORMS[formation];
  const inXI={};
  let sum=0;

  // formatsiya tanlash
  let h='<div class="sq-forms">'+['4-4-2','4-3-3','3-5-2'].map(f=>
    '<div class="sq-chip'+(f===formation?' on':'')+'" onclick="setFormation(\''+f+'\');renderSquad()">'+f+'</div>'
  ).join('')+'</div>';

  // maydon: hujumchilar tepada, darvozabon pastda
  h+='<div class="sq-pitch">';
  lu.forEach((c,i)=>{
    sum+=c[2];
    inXI[POOL.indexOf(c)]=1;
    const p=pos[i];
    const left=50+p[0]*1.5;
    const top=8+(-5-p[1])/43*76;
    const col=RAR_COL[rarityOf(c[2])];
    h+='<div class="sq-card" onclick="sqSelectStarter('+POOL.indexOf(c)+')" style="--c:'+col+';left:'+left.toFixed(1)+'%;top:'+top.toFixed(1)+'%">'+
       '<b>'+c[2]+'</b><i>'+c[1]+'</i>' +
(PLAYER_IMAGES[c[0]]
? '<img src="'+PLAYER_IMAGES[c[0]]+'" style="width:85%;height:48%;object-fit:contain" onerror="this.style.display=\'none\'">'
: '<span class="sq-ic">⚽</span>') +
'<em>'+c[0]+'</em></div>';
  });
  h+='</div>';

  h+='<div class="sq-sum">JAMOA REYTINGI: '+Math.round(sum/11)+' • KARTALAR: '+owned.length+' / '+POOL.length+'</div>';

  // zaxira
  const bench=owned.filter(id=>!inXI[id]).sort((a,b)=>POOL[b][2]-POOL[a][2]);
  h+='<div class="sq-h">🪑 ZAXIRA ('+bench.length+')</div><div class="sq-bench">';
  if(!bench.length)h+='<span style="color:#aaa">Zaxira bo‘sh.</span>';
  bench.forEach(id=>{
    const c=POOL[id], col=RAR_COL[rarityOf(c[2])];
    h+='<div class="sq-bn" onclick="sqSwapBench('+id+')" style="--c:'+col+';cursor:pointer"><b>'+c[2]+'</b><i>'+c[1]+'</i>'+
(PLAYER_IMAGES[c[0]]
? '<img src="'+PLAYER_IMAGES[c[0]]+'" style="width:90%;height:48px;object-fit:contain" onerror="this.style.display=\'none\'">'
: '')+
'<em>'+c[0]+'</em></div>';
  });
  h+='</div>';

  el.innerHTML=h;
}
// ===== ASOSIY TARKIB VA ZAXIRA ALMASHTIRISH =====
let sqSelectedStarter = null;

function sqSelectStarter(id){
  sqSelectedStarter = id;
  renderSquad();
}

function sqSwapBench(id){
  if(sqSelectedStarter === null){
    alert('Avval asosiy tarkibdan futbolchini tanlang!');
    return;
  }

  const indices = getLineupIndices(formation);
  const starterIndex = indices.indexOf(sqSelectedStarter);

  if(starterIndex < 0) return;

  indices[starterIndex] = id;

  localStorage.setItem(
    'fo_lineup_' + selectedTeam + '_' + formation,
    JSON.stringify(indices)
  );

  sqSelectedStarter = null;
  renderSquad();
}
// ===== TOTY KARTALAR DIZAYNI =====
(function(){
  const css = document.createElement('style');
  css.textContent = `
    .sq-card{
      width:17%;
      aspect-ratio:3/4.2;
      border:2px solid #f5d36b;
      border-radius:12px;
      background:
        radial-gradient(circle at 50% 35%,#2379e8,#10265d 65%,#06152f);
      box-shadow:0 0 12px #168cff,0 0 5px #ffd76b;
      padding:5% 2%;
    }

    .sq-card b{
      font-size:clamp(15px,4.5vw,23px);
      color:#ffe58a;
      text-shadow:0 0 5px #ffd700;
    }

    .sq-card i{
      color:white;
      font-weight:bold;
    }

    .sq-card img{
      width:95%;
      height:52%;
      object-fit:contain;
      filter:drop-shadow(0 2px 4px #000);
    }

    .sq-card em{
      color:#fff;
      font-size:clamp(7px,2vw,11px);
      background:linear-gradient(90deg,#09275b,#174e9a,#09275b);
      border:1px solid #d8b64e;
      padding:3px 1px;
    }

    .sq-bn{
      border:2px solid #e9c65e;
      background:linear-gradient(150deg,#2468bd,#071b3d);
      box-shadow:0 0 8px #167bff;
    }
  `;
  document.head.appendChild(css);
})();
const totyFix = document.createElement('style');
totyFix.textContent = `
#squadInfo .sq-card {
  width: 18% !important;
  border: 2px solid #ffe28a !important;
  background: linear-gradient(160deg,#2686ff,#12366f 65%,#07152f) !important;
  box-shadow: 0 0 12px #168cff, 0 0 8px #ffd76b !important;
  border-radius: 12px !important;
}

#squadInfo .sq-card b {
  color: #ffe28a !important;
  font-size: 20px !important;
}

#squadInfo .sq-card em {
  color: white !important;
  border: 1px solid #e9c65e !important;
}
`;
document.head.appendChild(totyFix);
