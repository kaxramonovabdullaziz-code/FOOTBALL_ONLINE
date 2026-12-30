/* ==================================================
   LOBBY v1 — PUBG uslubidagi bosh menyu (LOBBY)
   - Markazda: sizning 3D futbolchingiz (player-create.js chizadi)
   - Yuqori chap: profil (ism, pozitsiya, OVR)    Yuqori o'ng: tangalar, tahrirlash
   - Pastki chap: tanlangan rejim kartasi + katta SARIQ "BOSHLASH" tugmasi
   - Pastki o'ng: FUTBOLCHI / STADION / ONLINE tugmalari
   - Futbolchini bossangiz ham rejimlar ro'yxati ochiladi
   Eski fayllarga tegmaydi: faqat eski menyu elementlarini yashiradi.
================================================== */
(function () {
  var MODE_KEY = 'fo_lobby_mode';
  var MODES = {
    team:   { icon: '🏆', name: 'JAMOA BILAN O‘YNASH', sub: function () { return '11v11 • APL va LA LIGA'; }, grad: 'linear-gradient(135deg,#7a1f2a,#2a0a12)' },
    solo:   { icon: '⚽', name: 'YAKKA FUTBOLCHI',    sub: function (n) { return n + 'v' + n + ' • faqat o‘zingiz boshqarasiz'; }, grad: 'linear-gradient(135deg,#0f3d6b,#0a1c2e)' },
    cup:    { icon: '🥇', name: 'TURNIR (KUBOK)',      sub: function () { return (window.FOCup && FOCup.hasActive()) ? 'Davom etayotgan turnir • 1/16 • 1/8 • 1/4' : '1/16 • 1/8 • 1/4 • kubok va mukofotlar'; }, grad: 'linear-gradient(135deg,#6b4a0f,#2a1d08)' },
    online: { icon: '🌐', name: 'ONLINE O‘YNASH',     sub: function () { return 'Dost bilan ulanib o‘ynang'; }, grad: 'linear-gradient(135deg,#0f6b3a,#0a2a24)' }
  };
  var ORDER = ['team', 'solo', 'cup', 'online'];
  var sel = { m: 'team', n: 3 };

  function loadSel() {
    try {
      var s = JSON.parse(localStorage.getItem(MODE_KEY));
      if (s && MODES[s.m]) { sel.m = s.m; if (s.n >= 1 && s.n <= 5) sel.n = s.n; }
    } catch (e) { }
  }
  function saveSel() { try { localStorage.setItem(MODE_KEY, JSON.stringify(sel)); } catch (e) { } }
  function getP() { try { return window.getCreatedPlayer && window.getCreatedPlayer(); } catch (e) { return null; } }
  function hex(c) { return '#' + ('000000' + ((c >>> 0) & 0xffffff).toString(16)).slice(-6); }
  function coinsNow() {
    try { if (typeof coins !== 'undefined') return coins; } catch (e) { }
    var c = parseInt(localStorage.getItem('fo_coins')); return isNaN(c) ? 0 : c;
  }
  function homeActive() { var h = document.getElementById('home'); return !!(h && h.classList.contains('active')); }
  function landscape() { try { if (typeof window.goLandscape === 'function') window.goLandscape(); } catch (e) { } }

  /* ---------------- CSS ---------------- */
  var css = document.createElement('style');
  css.textContent =
    '#home .playMain,#mpCardBox,#mpHintBox,#mpEditBtn{display:none !important}' +
    '#lobby{position:absolute;left:0;top:0;right:0;bottom:0;z-index:6;pointer-events:none;font-family:Arial,Helvetica,sans-serif;color:#fff;' +
    'padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box}' +
    '#lobby.hide{display:none}' +
    '#lobby button{pointer-events:auto;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#lobby button:active{transform:scale(.96)}' +
    /* tepa chiziq */
    '.lbTop{position:absolute;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));display:flex;justify-content:space-between;align-items:flex-start;gap:10px}' +
    '.lbProf{pointer-events:auto;display:flex;align-items:center;gap:9px;padding:5px 16px 5px 5px;border-radius:40px;background:linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35));border:1px solid rgba(237,196,92,.55);max-width:46vw}' +
    '.lbAva{width:46px;height:46px;border-radius:50%;border:2px solid #edc45c;background:#101826;flex:none;display:block}' +
    '.lbProf b{display:block;font-size:15px;letter-spacing:1px;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34vw}' +
    '.lbProf small{display:flex;gap:6px;align-items:center;margin-top:3px;font-size:11px;color:#cfd6e6}' +
    '.lbProf small i{font-style:normal;background:#edc45c;color:#111;font-weight:bold;padding:1px 7px;border-radius:4px}' +
    '.lbProf small em{font-style:normal;color:#7fe08a;font-weight:bold}' +
    '.lbRight{display:flex;gap:8px;align-items:center}' +
    '.lbCoin{pointer-events:auto;display:flex;align-items:center;gap:6px;padding:6px 14px;border-radius:30px;background:rgba(0,0,0,.65);border:1px solid rgba(237,196,92,.55);font-weight:bold;font-size:15px;color:#ffe18a}' +
    '.lbCoin span{font-size:17px}' +
    '.lbRound{width:42px;height:42px;border-radius:50%;border:1px solid #edc45c;background:rgba(0,0,0,.65);color:#edc45c;font-size:19px;padding:0}' +
    /* pastki chap */
    '.lbLeft{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;width:min(46vw,270px)}' +
    '.lbMode{display:flex;align-items:center;gap:10px;text-align:left;color:#fff;border:1px solid rgba(255,255,255,.28);border-radius:12px;padding:9px 12px;position:relative;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.6)}' +
    '.lbMode i{font-style:normal;font-size:26px;flex:none}' +
    '.lbMode b{display:block;font-size:13px;letter-spacing:.6px}' +
    '.lbMode small{display:block;font-size:10.5px;color:#dfe5f4;margin-top:2px;line-height:1.25}' +
    '.lbMode u{margin-left:auto;text-decoration:none;font-size:24px;color:#ffe18a;flex:none}' +
    '.lbStart{height:58px;border:0;border-radius:6px;background:linear-gradient(180deg,#ffe36e,#f2b705);color:#111;font-weight:900;font-size:25px;letter-spacing:3px;' +
    'box-shadow:0 0 22px rgba(255,214,60,.5),inset 0 -4px 0 rgba(0,0,0,.18);transform:skewX(-6deg)}' +
    '.lbStart span{display:inline-block;transform:skewX(6deg)}' +
    '.lbStart:active{transform:skewX(-6deg) scale(.96) !important}' +
    /* pastki o'ng */
    '.lbBR{position:absolute;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:8px;align-items:flex-end}' +
    '.lbIcon{min-width:68px;padding:9px 8px 7px;border-radius:11px;background:rgba(0,0,0,.66);border:1px solid rgba(237,196,92,.5);color:#fff;text-align:center}' +
    '.lbIcon i{display:block;font-style:normal;font-size:22px;line-height:1}' +
    '.lbIcon b{display:block;font-size:10.5px;letter-spacing:.8px;margin-top:4px;color:#ffe18a}' +
    '.lbIcon small{display:block;font-size:9px;color:#aeb8cf;margin-top:1px;max-width:84px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    /* rejim tanlash oynasi */
    '#lbPick{position:absolute;left:0;top:0;right:0;bottom:0;z-index:7;display:none;align-items:center;justify-content:center;background:rgba(2,5,12,.72);pointer-events:auto}' +
    '#lbPick.on{display:flex}' +
    '.lbBox{width:min(92vw,520px);max-height:92vh;overflow-y:auto;background:linear-gradient(160deg,#171b27,#0a0d15);border:1px solid #edc45c;border-radius:16px;padding:14px;box-shadow:0 10px 40px #000}' +
    '.lbBox h3{margin:0 0 10px;color:#edc45c;font-size:15px;letter-spacing:2px;text-align:center}' +
    '.lbOpt{display:flex;align-items:center;gap:12px;width:100%;margin-bottom:8px;padding:11px 14px;border-radius:12px;color:#fff;text-align:left;border:2px solid transparent}' +
    '.lbOpt.on{border-color:#ffe36e;box-shadow:0 0 14px rgba(255,227,110,.45)}' +
    '.lbOpt i{font-style:normal;font-size:28px}' +
    '.lbOpt b{display:block;font-size:14px;letter-spacing:.7px}' +
    '.lbOpt small{display:block;font-size:11px;color:#dfe5f4;margin-top:2px}' +
    '.lbSizes{display:none;gap:7px;justify-content:center;margin:2px 0 10px}' +
    '.lbSizes.on{display:flex}' +
    '.lbSizes button{flex:1;padding:11px 0;border-radius:9px;background:#151b28;border:1px solid #2a3550;color:#cfd6e6;font-weight:bold;font-size:15px}' +
    '.lbSizes button.on{background:#edc45c;color:#111;border-color:#fff3c4}' +
    '.lbOk{width:100%;padding:13px;border:0;border-radius:10px;background:linear-gradient(90deg,#b58a2d,#ffe18a);color:#111;font-weight:bold;font-size:14px;letter-spacing:1px}' +
    '@media (orientation:portrait){.lbLeft{width:min(70vw,300px)}.lbBR{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 130px);right:max(12px,env(safe-area-inset-right));flex-direction:column;align-items:flex-end}}' +
    '@media (max-height:380px){.lbStart{height:48px;font-size:21px}.lbAva{width:38px;height:38px}.lbIcon{padding:6px}.lbMode{padding:6px 10px}}';
  document.head.appendChild(css);

  /* ---------------- profil rasmi (blocky yuz) ---------------- */
  function drawFace(cv, p) {
    var g = cv.getContext('2d'), s = cv.width;
    g.fillStyle = '#16233a'; g.fillRect(0, 0, s, s);
    var u = s / 16;
    g.fillStyle = hex(p.kit != null ? p.kit : 0x171717); g.fillRect(0, 13 * u, s, 3 * u);
    g.fillStyle = hex(p.skin != null ? p.skin : 0xe0ac69); g.fillRect(3 * u, 2 * u, 10 * u, 11 * u);
    g.fillStyle = hex(p.hair != null ? p.hair : 0x2b1b10);
    g.fillRect(3 * u, 1 * u, 10 * u, 3.2 * u); g.fillRect(2.4 * u, 2 * u, 1.6 * u, 4 * u); g.fillRect(12 * u, 2 * u, 1.6 * u, 4 * u);
    g.fillStyle = '#fff'; g.fillRect(4.5 * u, 6.2 * u, 2.6 * u, 1.6 * u); g.fillRect(8.9 * u, 6.2 * u, 2.6 * u, 1.6 * u);
    g.fillStyle = '#24407a'; g.fillRect(5.6 * u, 6.2 * u, 1.4 * u, 1.6 * u); g.fillRect(10 * u, 6.2 * u, 1.4 * u, 1.6 * u);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(7.2 * u, 9 * u, 1.6 * u, 1.4 * u); g.fillRect(6.4 * u, 11 * u, 3.2 * u, .6 * u);
  }

  /* ---------------- qurish ---------------- */
  var root, lastKey = '', lastCoins = -1;

  function build() {
    var home = document.getElementById('home'); if (!home || document.getElementById('lobby')) return;
    root = document.createElement('div'); root.id = 'lobby';
    root.innerHTML =
      '<div class="lbTop">' +
        '<button type="button" class="lbProf" id="lbProf"><canvas class="lbAva" id="lbAva" width="64" height="64"></canvas><div><b id="lbName">FUTBOLCHI</b><small><i id="lbPos">ST</i><span>OVR <em id="lbOvr">70</em></span></small></div></button>' +
        '<div class="lbRight"><div class="lbCoin"><span>🪙</span><b id="lbCoins">0</b></div><button type="button" class="lbRound" id="lbEdit" title="Futbolchini o‘zgartirish">✏️</button></div>' +
      '</div>' +
      '<div class="lbLeft">' +
        '<button type="button" class="lbMode" id="lbMode"><i id="lbModeIc">🏆</i><div><b id="lbModeNm"></b><small id="lbModeSb"></small></div><u>›</u></button>' +
        '<button type="button" class="lbStart" id="lbStart"><span>▶ BOSHLASH</span></button>' +
      '</div>' +
      '<div class="lbBR">' +
        '<button type="button" class="lbIcon" id="lbPlayer"><i>👕</i><b>FUTBOLCHI</b><small>yaratish / tahrir</small></button>' +
        '<button type="button" class="lbIcon" id="lbCol"><i>🏅</i><b>KOLLEKSIYA</b><small>kubok va mukofotlar</small></button>' +
        '<button type="button" class="lbIcon" id="lbStad"><i>🏟</i><b>STADION</b><small id="lbStadNm">tanlash</small></button>' +
        '<button type="button" class="lbIcon" id="lbOnline"><i>🌐</i><b>ONLINE</b><small>dost bilan</small></button>' +
      '</div>';
    home.appendChild(root);

    var pick = document.createElement('div'); pick.id = 'lbPick';
    pick.innerHTML = '<div class="lbBox"><h3>O‘YIN REJIMI</h3><div id="lbOpts"></div>' +
      '<div class="lbSizes" id="lbSizes"></div><button type="button" class="lbOk" id="lbOk">TANLASH</button></div>';
    home.appendChild(pick);

    $('lbProf').onclick = $('lbEdit').onclick = $('lbPlayer').onclick = openEdit;
    $('lbMode').onclick = openPick;
    $('lbStart').onclick = start;
    $('lbOk').onclick = closePick;
    pick.addEventListener('pointerdown', function (e) { if (e.target === pick) closePick(); });
    $('lbCol').onclick = function () { landscape(); if (window.FOCup) FOCup.collection(); };
    $('lbOnline').onclick = function () { landscape(); if (typeof openOnline === 'function') openOnline(); };
    $('lbStad').onclick = function () {
      var b = document.getElementById('stdBtn');
      if (b) b.click();
    };

    renderMode();
  }
  function attachStage() {
    var stage = document.getElementById('menuStage');
    if (!stage || stage.__lb) return;
    stage.__lb = 1;
    // futbolchini bosganda — rejim oynasi (eski "darhol ochish" o'rniga)
    stage.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      var ov = document.getElementById('cpOverlay');
      if (ov && ov.classList.contains('on')) return;
      if (getP()) openPick();
    }, true);
  }
  function $(id) { return document.getElementById(id); }

  function openEdit() {
    if (window.FOMenu && FOMenu.openCreate) FOMenu.openCreate(!!getP());
  }
  function renderMode() {
    var m = MODES[sel.m];
    $('lbModeIc').textContent = m.icon;
    $('lbModeNm').textContent = m.name;
    $('lbModeSb').textContent = m.sub(sel.n);
    $('lbMode').style.background = m.grad;
  }
  function renderPick() {
    var o = $('lbOpts'); o.innerHTML = '';
    ORDER.forEach(function (k) {
      var m = MODES[k], b = document.createElement('button');
      b.type = 'button'; b.className = 'lbOpt' + (sel.m === k ? ' on' : ''); b.style.background = m.grad;
      b.innerHTML = '<i>' + m.icon + '</i><div><b>' + m.name + '</b><small>' + m.sub(sel.n) + '</small></div>';
      b.onclick = function () { sel.m = k; saveSel(); renderPick(); renderMode(); };
      o.appendChild(b);
    });
    var z = $('lbSizes'); z.innerHTML = '';
    z.className = 'lbSizes' + (sel.m === 'solo' ? ' on' : '');
    for (var n = 1; n <= 5; n++) (function (n) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = n + 'v' + n;
      if (sel.n === n) b.className = 'on';
      b.onclick = function () { sel.n = n; saveSel(); renderPick(); renderMode(); };
      z.appendChild(b);
    })(n);
  }
  function openPick() { renderPick(); $('lbPick').classList.add('on'); }
  function closePick() { $('lbPick').classList.remove('on'); }

  function start() {
    if (!getP()) { openEdit(); return; }
    landscape();
    if (sel.m === 'team') { if (typeof show === 'function') show('leagues'); }
    else if (sel.m === 'solo') {
      if (typeof window.startSolo === 'function') window.startSolo(sel.n);
      else if (typeof show === 'function') show('solo');
    }
    else if (sel.m === 'cup') { if (window.FOCup) FOCup.open(); }
    else if (sel.m === 'online') { if (typeof openOnline === 'function') openOnline(); }
  }

  /* ---------------- yangilab turish ---------------- */
  function tick() {
    if (!root) { build(); if (!root) return; }
    attachStage();
    var ov = document.getElementById('cpOverlay');
    var hide = !homeActive() || !!(ov && ov.classList.contains('on'));
    root.classList.toggle('hide', hide);
    if (hide) { closePick(); return; }
    var p = getP(), key = p ? JSON.stringify(p) : 'none';
    if (key !== lastKey) {
      lastKey = key;
      var f = p || {};
      $('lbName').textContent = f.name || 'FUTBOLCHI';
      $('lbPos').textContent = f.position || '—';
      $('lbOvr').textContent = f.ovr || 70;
      drawFace($('lbAva'), f);
    }
    var c = coinsNow();
    if (c !== lastCoins) { lastCoins = c; $('lbCoins').textContent = c; }
    var sn = $('lbStadNm');
    try { if (window.currentStadium) sn.textContent = window.currentStadium().name; } catch (e) { }
  }

  function setup() {
    loadSel();
    build();
    tick();
    setInterval(tick, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();

  window.FOLobby = { start: start, pick: openPick };
})();
