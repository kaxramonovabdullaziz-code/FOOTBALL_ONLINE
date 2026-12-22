/* ============================================================
   kits.js  —  HAR BIR KLUBNING O'Z FORMASI
   Qo'shilishi: players.js, human.js va game.js dan KEYIN.
   Klub gerblari / homiy yozuvlari chizilmaydi: faqat rang va naqsh.
   Naqsh: 0 oddiy, 1 vertikal yo'l, 2 gorizontal yo'l, 3 yarmi,
          4 diagonal lenta, 5 ko'krak lentasi, 6 ingichka yo'l
   ============================================================ */
(function(){
  'use strict';
  function K(o){return o;}
  var V=1,H=2,HALF=3,SASH=4,BAND=5,PIN=6;
  var W=0xf4f4f4, BK=0x15161b;

  var KITS={
  // ---------- REAL MADRID (foydalanuvchi rasmidagi forma) ----------
  'REAL MADRID':{
    h:K({m:W,tr:0x0c4a45,shd:0xb0245f,sh:W,ss:0xb0245f,two:1,hem:0x0c4a45,so:W,sb:0x0c4a45}),
    a:K({m:0x23202e,tr:0xb0245f,shd:0xb0245f,sh:0x23202e,ss:0xb0245f,so:0x23202e,sb:0xb0245f})},
  'BARCELONA':{
    h:K({m:0xa50044,pat:V,pc:0x004d98,pw:27,tr:0xedbb00,sh:0x0a1d4a,ss:0xa50044,so:0x0a1d4a,sb:0xedbb00}),
    a:K({m:0xf1d000,tr:0x0a1d4a,sh:0x0a1d4a,ss:0xf1d000,so:0xf1d000,sb:0x0a1d4a})},
  'MANCHESTER CITY':{
    h:K({m:0x6cabdd,tr:W,sh:W,ss:0x6cabdd,so:0x6cabdd,sb:W}),
    a:K({m:0x24242c,tr:0x6cabdd,sh:0x24242c,ss:0x6cabdd,so:0x24242c,sb:0x6cabdd})},
  'LIVERPOOL':{
    h:K({m:0xc8102e,tr:0xf4f4f4,sh:0xc8102e,ss:W,so:0xc8102e,sb:W}),
    a:K({m:0xe8e2cf,tr:0x1d7a5a,sh:0xe8e2cf,ss:0x1d7a5a,so:0x1d7a5a,sb:W})},
  'ARSENAL':{
    h:K({m:0xef0107,sl:W,tr:0x8a0006,sh:W,ss:0xef0107,so:0xef0107,sb:W}),
    a:K({m:0x142a52,tr:0xe8b923,sh:0x142a52,ss:0xe8b923,so:0x142a52,sb:0xe8b923})},
  'BAYERN MUNICH':{
    h:K({m:0xdc052d,tr:W,sh:0xdc052d,ss:W,so:0xdc052d,sb:W}),
    a:K({m:0x1c1d26,tr:0xdc052d,shd:0xdc052d,sh:0x1c1d26,ss:0xdc052d,so:0x1c1d26,sb:0xdc052d})},

  // ---------- INGLIZ PREMYER-LIGASI ----------
  'ASTON VILLA':{
    h:K({m:0x7b1d3c,sl:0x95c9ec,tr:0x95c9ec,sh:W,ss:0x7b1d3c,so:0x95c9ec,sb:0x7b1d3c}),
    a:K({m:0xf2f2ee,tr:0x7b1d3c,sh:0x7b1d3c,ss:0x95c9ec,so:0xf2f2ee,sb:0x7b1d3c})},
  'BOURNEMOUTH':{
    h:K({m:0xd7141a,pat:V,pc:BK,pw:34,tr:BK,sh:BK,ss:0xd7141a,so:0xd7141a,sb:BK}),
    a:K({m:0x1f8fa0,tr:W,sh:0x1f8fa0,ss:W,so:0x1f8fa0,sb:W})},
  'BRENTFORD':{
    h:K({m:0xe30613,pat:V,pc:W,pw:34,tr:BK,sh:BK,ss:0xe30613,so:W,sb:BK}),
    a:K({m:0x1a2a4a,tr:0xe30613,sh:0x1a2a4a,ss:0xe30613,so:0x1a2a4a,sb:0xe30613})},
  'BRIGHTON':{
    h:K({m:0x0057b8,pat:V,pc:W,pw:30,tr:W,sh:W,ss:0x0057b8,so:W,sb:0x0057b8}),
    a:K({m:0xf0d400,tr:0x0057b8,sh:0xf0d400,ss:0x0057b8,so:0xf0d400,sb:0x0057b8})},
  'CHELSEA':{
    h:K({m:0x034694,tr:W,sh:0x034694,ss:W,so:0x034694,sb:W}),
    a:K({m:0xf2f2ee,tr:0x034694,sh:0xf2f2ee,ss:0x034694,so:0xf2f2ee,sb:0x034694})},
  'COVENTRY CITY':{
    h:K({m:0x6fc2ee,tr:W,sh:0x6fc2ee,ss:W,so:0x6fc2ee,sb:W}),
    a:K({m:0x1b2430,tr:0x6fc2ee,sh:0x1b2430,ss:0x6fc2ee,so:0x1b2430,sb:0x6fc2ee})},
  'CRYSTAL PALACE':{
    h:K({m:0x1b458f,pat:V,pc:0xc4122e,pw:30,tr:0xc4122e,sh:0x1b458f,ss:0xc4122e,so:0x1b458f,sb:0xc4122e}),
    a:K({m:W,tr:0x1b458f,sh:0x1b458f,ss:0xc4122e,so:W,sb:0x1b458f})},
  'EVERTON':{
    h:K({m:0x003399,tr:W,sh:W,ss:0x003399,so:0x003399,sb:W}),
    a:K({m:0xf0f0f0,tr:0x003399,sh:0x003399,ss:W,so:W,sb:0x003399})},
  'FULHAM':{
    h:K({m:W,tr:BK,sh:BK,ss:W,so:W,sb:BK}),
    a:K({m:0x1e1e24,tr:W,sh:0x1e1e24,ss:W,so:0x1e1e24,sb:W})},
  'HULL CITY':{
    h:K({m:0xf5a81c,pat:V,pc:BK,pw:30,tr:BK,sh:BK,ss:0xf5a81c,so:0xf5a81c,sb:BK}),
    a:K({m:BK,tr:0xf5a81c,sh:BK,ss:0xf5a81c,so:BK,sb:0xf5a81c})},
  'IPSWICH TOWN':{
    h:K({m:0x2459b8,tr:W,sh:W,ss:0x2459b8,so:0x2459b8,sb:W}),
    a:K({m:0xf0f0f0,tr:0x2459b8,sh:0x2459b8,ss:W,so:W,sb:0x2459b8})},
  'LEEDS UNITED':{
    h:K({m:W,tr:0x2a4fa0,sh:W,ss:0xf0c400,so:W,sb:0xf0c400}),
    a:K({m:0x1a2c66,tr:0xf0c400,sh:0x1a2c66,ss:0xf0c400,so:0x1a2c66,sb:0xf0c400})},
  'MANCHESTER UNITED':{
    h:K({m:0xda291c,tr:BK,sh:W,ss:0xda291c,so:BK,sb:0xda291c}),
    a:K({m:0x1d2e57,tr:0xf0c400,sh:0x1d2e57,ss:0xf0c400,so:0x1d2e57,sb:0xf0c400})},
  'NEWCASTLE UNITED':{
    h:K({m:BK,pat:V,pc:W,pw:27,tr:BK,sh:BK,ss:W,so:BK,sb:W}),
    a:K({m:0x2a9d9a,tr:W,sh:0x2a9d9a,ss:W,so:0x2a9d9a,sb:W})},
  'NOTTINGHAM FOREST':{
    h:K({m:0xd0122d,tr:W,sh:W,ss:0xd0122d,so:0xd0122d,sb:W}),
    a:K({m:0x1a2a52,tr:0xd0122d,sh:0x1a2a52,ss:0xd0122d,so:0x1a2a52,sb:0xd0122d})},
  'SUNDERLAND':{
    h:K({m:0xe2231a,pat:V,pc:W,pw:27,tr:BK,sh:BK,ss:0xe2231a,so:0xe2231a,sb:W}),
    a:K({m:0x1c1d22,tr:0xe2231a,sh:0x1c1d22,ss:0xe2231a,so:0x1c1d22,sb:0xe2231a})},
  'TOTTENHAM':{
    h:K({m:W,tr:0x132257,sh:0x132257,ss:W,so:W,sb:0x132257}),
    a:K({m:0x132257,tr:0xd8e83a,sh:0x132257,ss:0xd8e83a,so:0x132257,sb:0xd8e83a})},

  // ---------- LA LIGA ----------
  'ALAVES':{
    h:K({m:0x0a3d91,pat:V,pc:W,pw:30,tr:W,sh:0x0a3d91,ss:W,so:0x0a3d91,sb:W}),
    a:K({m:0xf0d400,tr:0x0a3d91,sh:0xf0d400,ss:0x0a3d91,so:0xf0d400,sb:0x0a3d91})},
  'ATHLETIC BILBAO':{
    h:K({m:0xd8122a,pat:V,pc:W,pw:27,tr:BK,sh:BK,ss:0xd8122a,so:0xd8122a,sb:W}),
    a:K({m:0x23242b,tr:0xd8122a,sh:0x23242b,ss:0xd8122a,so:0x23242b,sb:0xd8122a})},
  'ATLETICO MADRID':{
    h:K({m:0xd4202c,pat:V,pc:W,pw:27,tr:0x1c2a6b,sh:0x1c2a6b,ss:0xd4202c,so:0x1c2a6b,sb:0xd4202c}),
    a:K({m:0x1c2a6b,tr:0xd4202c,sh:0x1c2a6b,ss:0xd4202c,so:0x1c2a6b,sb:0xd4202c})},
  'CELTA VIGO':{
    h:K({m:0x8cc8ee,tr:0xd8122a,sh:0x8cc8ee,ss:W,so:0x8cc8ee,sb:W}),
    a:K({m:0x23242b,tr:0x8cc8ee,sh:0x23242b,ss:0x8cc8ee,so:0x23242b,sb:0x8cc8ee})},
  'DEPORTIVO':{
    h:K({m:0x1a4fb0,pat:V,pc:W,pw:30,tr:W,sh:0x1a4fb0,ss:W,so:0x1a4fb0,sb:W}),
    a:K({m:0xf2e800,tr:0x1a4fb0,sh:0xf2e800,ss:0x1a4fb0,so:0xf2e800,sb:0x1a4fb0})},
  'ELCHE':{
    h:K({m:W,pat:SASH,pc:0x0b8f3c,tr:0x0b8f3c,sh:W,ss:0x0b8f3c,so:W,sb:0x0b8f3c}),
    a:K({m:0x0b8f3c,tr:W,sh:0x0b8f3c,ss:W,so:0x0b8f3c,sb:W})},
  'ESPANYOL':{
    h:K({m:0x1a56b3,pat:V,pc:W,pw:30,tr:W,sh:W,ss:0x1a56b3,so:0x1a56b3,sb:W}),
    a:K({m:0x23242b,tr:0x1a56b3,sh:0x23242b,ss:0x1a56b3,so:0x23242b,sb:0x1a56b3})},
  'GETAFE':{
    h:K({m:0x1c4aa0,tr:W,sh:0x1c4aa0,ss:W,so:0x1c4aa0,sb:W}),
    a:K({m:0xf0f0f0,tr:0x1c4aa0,sh:0xf0f0f0,ss:0x1c4aa0,so:0xf0f0f0,sb:0x1c4aa0})},
  'LEVANTE':{
    h:K({m:0x8a1c3a,pat:V,pc:0x1c3f8f,pw:30,tr:0x1c3f8f,sh:0x1c3f8f,ss:0x8a1c3a,so:0x1c3f8f,sb:0x8a1c3a}),
    a:K({m:0xf2f2ee,tr:0x8a1c3a,sh:0xf2f2ee,ss:0x1c3f8f,so:0xf2f2ee,sb:0x8a1c3a})},
  'MALAGA':{
    h:K({m:0x4aa3e0,tr:W,sh:W,ss:0x4aa3e0,so:0x4aa3e0,sb:W}),
    a:K({m:0x1c2b4a,tr:0x4aa3e0,sh:0x1c2b4a,ss:0x4aa3e0,so:0x1c2b4a,sb:0x4aa3e0})},
  'OSASUNA':{
    h:K({m:0xc8102e,tr:0x14235a,sh:0x14235a,ss:0xc8102e,so:0x14235a,sb:0xc8102e}),
    a:K({m:0x14235a,tr:0xc8102e,sh:0x14235a,ss:0xc8102e,so:0x14235a,sb:0xc8102e})},
  'RACING SANTANDER':{
    h:K({m:0x0b8f3c,tr:W,sh:W,ss:0x0b8f3c,so:0x0b8f3c,sb:W}),
    a:K({m:0xf0f0f0,tr:0x0b8f3c,sh:0x0b8f3c,ss:W,so:W,sb:0x0b8f3c})},
  'RAYO VALLECANO':{
    h:K({m:W,pat:SASH,pc:0xd8122a,tr:0xd8122a,sh:W,ss:0xd8122a,so:W,sb:0xd8122a}),
    a:K({m:0x23242b,pat:SASH,pc:0xd8122a,tr:0xd8122a,sh:0x23242b,ss:0xd8122a,so:0x23242b,sb:0xd8122a})},
  'REAL BETIS':{
    h:K({m:0x0a8f3a,pat:V,pc:W,pw:27,tr:0xd8b43a,sh:W,ss:0x0a8f3a,so:0x0a8f3a,sb:W}),
    a:K({m:0x1c1d22,tr:0x0a8f3a,sh:0x1c1d22,ss:0x0a8f3a,so:0x1c1d22,sb:0x0a8f3a})},
  'REAL SOCIEDAD':{
    h:K({m:0x1b5fb8,pat:V,pc:W,pw:30,tr:W,sh:W,ss:0x1b5fb8,so:0x1b5fb8,sb:W}),
    a:K({m:0x23242b,tr:0x1b5fb8,sh:0x23242b,ss:0x1b5fb8,so:0x23242b,sb:0x1b5fb8})},
  'SEVILLA':{
    h:K({m:W,tr:0xd8122a,sh:W,ss:0xd8122a,so:W,sb:0xd8122a}),
    a:K({m:0x23242b,tr:0xd8122a,sh:0x23242b,ss:0xd8122a,so:0x23242b,sb:0xd8122a})},
  'VALENCIA':{
    h:K({m:W,tr:BK,sh:BK,ss:0xf08a00,so:BK,sb:0xf08a00}),
    a:K({m:0x23242b,tr:0xf08a00,sh:0x23242b,ss:0xf08a00,so:0x23242b,sb:0xf08a00})},
  'VILLARREAL':{
    h:K({m:0xf4d800,tr:0x0a3d91,sh:0xf4d800,ss:0x0a3d91,so:0xf4d800,sb:0x0a3d91}),
    a:K({m:0x0a3d91,tr:0xf4d800,sh:0x0a3d91,ss:0xf4d800,so:0x0a3d91,sb:0xf4d800})}
  };

  var ALIAS={'BAYERN':'BAYERN MUNICH','MAN CITY':'MANCHESTER CITY','MAN UNITED':'MANCHESTER UNITED',
    'SPURS':'TOTTENHAM','ATLETICO':'ATLETICO MADRID','ATHLETIC CLUB':'ATHLETIC BILBAO','BETIS':'REAL BETIS',
    'NEWCASTLE':'NEWCASTLE UNITED','LEEDS':'LEEDS UNITED','COVENTRY':'COVENTRY CITY','IPSWICH':'IPSWICH TOWN',
    'HULL':'HULL CITY','CELTA':'CELTA VIGO','RAYO':'RAYO VALLECANO','RACING':'RACING SANTANDER'};
  function norm(n){
    n=String(n||'').toUpperCase();
    try{n=n.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}
    n=n.replace(/[^A-Z ]/g,' ').replace(/\s+/g,' ').trim();
    return ALIAS[n]||n;
  }
  function find(n){return KITS[norm(n)]||null;}
  window.CLUB_KITS=KITS;window.kitOf=find;

  function dist(a,b){
    var ar=a>>16&255,ag=a>>8&255,ab=a&255,br=b>>16&255,bg=b>>8&255,bb=b&255;
    return Math.sqrt((ar-br)*(ar-br)+(ag-bg)*(ag-bg)+(ab-bb)*(ab-bb));
  }
  function lumOf(c){return ((c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11)/255;}

  // Tanlangan (uy) va qarshi jamoa formalarini aniqlash
  function pickKits(){
    var hk=find(typeof selectedTeam!=='undefined'?selectedTeam:''), ok=find(typeof oppName!=='undefined'?oppName:'');
    var H=hk?hk.h:null, A=null;
    if(ok){
      A=ok.h;
      var hm=H?H.m:(typeof homeColor!=='undefined'?homeColor:0xc9a13a);
      if(dist(A.m,hm)<110||(H&&A.pat&&H.pat&&dist(A.pc,H.pc)<60&&dist(A.m,H.m)<150))A=ok.a;
    }
    return {h:H,a:A};
  }

  function apply(style,k,isHome){
    style.kit=k.m;
    style.accent=k.tr!=null?k.tr:k.m;
    style.shorts=k.sh!=null?k.sh:k.m;
    style.socks=k.so!=null?k.so:k.m;
    style.sleeve=(k.sl!=null&&k.sl!==k.m)?k.sl:0;
    style.pat=k.pat||0;
    style.stripe=k.pat?k.pc:0;
    style.patW=k.pw||70;
    style.shoulder=k.shd||0;
    style.shStripe=k.ss!=null?k.ss:style.accent;
    style.shHem=k.hem||0;
    style.shTwo=k.two?1:0;
    style.sockBand=k.sb!=null?k.sb:style.accent;
    style.numColor=(lumOf(k.m)>.55&&!k.pat)?0x14161c:(k.pat&&lumOf(k.pc)>.6&&lumOf(k.m)>.4?0x14161c:(lumOf(k.m)>.55?0x14161c:0xffffff));
    return style;
  }

  var _old=(typeof styleFor==='function')?styleFor:null;
  if(!_old)return;
  var cache=null,cacheKey='';
  window.styleFor=styleFor=function(i,team,num){
    var s=_old(i,team,num);
    var key=(typeof selectedTeam!=='undefined'?selectedTeam:'')+'|'+(typeof oppName!=='undefined'?oppName:'');
    if(!cache||cacheKey!==key||i===0&&team==='home'){cache=pickKits();cacheKey=key;
      try{
        if(cache.h)homeColor=cache.h.m;
        if(cache.a)awayColor=cache.a.m;
      }catch(e){}
    }
    var gk=(i===0);
    var k=team==='home'?cache.h:cache.a;
    if(!k)return s;
    if(gk){ // darvozabon: o'z kiti qoladi, faqat rangi forma bilan to'qnashmasin
      return s;
    }
    return apply(s,k,team==='home');
  };
})();
