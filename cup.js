/* ==================================================
   CUP v1 — TURNIR (kubok) rejimi + KOLLEKSIYA
   - Hajm: 1/16 (32 jamoa, Chempionlar ligasi), 1/8 (16 jamoa, Evropa ligasi), 1/4 (8 jamoa, Konferensiya ligasi)
   - Jamoa bilan (11v11) YOKI yakka futbolchi (1v1..5v5) bilan o'ynash mumkin
   - Sizning o'yinlaringiz haqiqiy o'ynaladi, qolganlari hisoblab chiqiladi
   - Oxirida: KUBOK, OLTIN TO'P (eng yaxshi futbolchi), OLTIN BUTSA (eng ko'p gol)
   - KOLLEKSIYA: yutgan kubok va mukofotlaringiz saqlanadi (localStorage)
================================================== */
(function () {
  var KEY = 'fo_cup', HKEY = 'fo_cup_hist';
  var SIZES = [
    { n: 32, label: '1/16', cup: 'CHEMPIONLAR LIGASI', icon: '🏆', prize: 5000, col: '#1a4fd0', desc: '32 jamoa • 5 bosqich' },
    { n: 16, label: '1/8',  cup: 'EVROPA LIGASI',      icon: '🥇', prize: 3000, col: '#e8731a', desc: '16 jamoa • 4 bosqich' },
    { n: 8,  label: '1/4',  cup: 'KONFERENSIYA LIGASI', icon: '🥈', prize: 1500, col: '#1f9d55', desc: '8 jamoa • 3 bosqich' }
  ];
  var RN = { 32: '1/16 FINAL', 16: '1/8 FINAL', 8: 'CHORAK FINAL', 4: 'YARIM FINAL', 2: 'FINAL' };
  var C = null;          // joriy turnir
  var setup = { mode: 'team', n: 3, size: 16, league: 'APL', club: null };
  var play = null;       // hozir o'ynalayotgan o'yin {r,i}

  /* ---------------- yordamchilar ---------------- */
  function $(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function saveC() { try { if (C) localStorage.setItem(KEY, JSON.stringify(C)); else localStorage.removeItem(KEY); } catch (e) { } }
  function hist() { return load(HKEY, []); }
  function saveH(h) { try { localStorage.setItem(HKEY, JSON.stringify(h)); } catch (e) { } }
  function landscape() { try { if (typeof window.goLandscape === 'function') window.goLandscape(); } catch (e) { } }
  function sizeOf(n) { return SIZES.filter(function (s) { return s.n === n; })[0]; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function poisson(l) { var L = Math.exp(-l), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L && k < 12); return k - 1; }
  function allClubs() { var L = window.LEAGUE_TEAMS || (typeof LEAGUE_TEAMS !== 'undefined' ? LEAGUE_TEAMS : {}); return (L.APL || []).concat(L['LA LIGA'] || []); }
  function leagueClubs(l) { var L = typeof LEAGUE_TEAMS !== 'undefined' ? LEAGUE_TEAMS : {}; return L[l] || []; }
  function createdPlayer() { try { return window.getCreatedPlayer && window.getCreatedPlayer(); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function colorOf(name) {
    var up = String(name).toUpperCase(), tc = (typeof TEAM_COLORS !== 'undefined' && TEAM_COLORS[up]);
    if (tc) return '#' + ('000000' + tc.toString(16)).slice(-6);
    var h = 0; for (var i = 0; i < up.length; i++) h = (h * 31 + up.charCodeAt(i)) % 360;
    return 'hsl(' + h + ',60%,42%)';
  }
  function initials(name) { var w = String(name).split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : String(name).slice(0, 3)).toUpperCase(); }
  function badge(name, sz) {
    return '<span class="cpBd" style="width:' + (sz || 22) + 'px;height:' + (sz || 22) + 'px;background:' + colorOf(name) + ';font-size:' + Math.round((sz || 22) * .4) + 'px">' + esc(initials(name)) + '</span>';
  }

  /* ---------------- jamoa kuchi va hisoblash ---------------- */
  function rosterOf(club) {
    var R = typeof CLUB_ROSTERS !== 'undefined' ? CLUB_ROSTERS : {};
    var up = String(club).toUpperCase();
    if (R[up]) return R[up];
    var ks = Object.keys(R);
    for (var i = 0; i < ks.length; i++) if (ks[i].indexOf(up) >= 0 || up.indexOf(ks[i]) >= 0) return R[ks[i]];
    return null;
  }
  var strCache = {};
  function strength(club) {
    if (strCache[club] != null) return strCache[club];
    var r = rosterOf(club), v = 76;
    if (r) {
      var o = r.filter(function (p) { return p[1] !== 'GK'; }).map(function (p) { return p[2]; }).sort(function (a, b) { return b - a; }).slice(0, 12);
      if (o.length) v = o.reduce(function (a, b) { return a + b; }, 0) / o.length;
    }
    return (strCache[club] = v);
  }
  function scorerPool(club) {
    var r = rosterOf(club);
    if (!r) return [{ n: club + ' hujumchisi', pos: 'FWD', ovr: 75, w: 6 }, { n: club + ' yarim himoyachisi', pos: 'MID', ovr: 74, w: 3 }];
    return r.filter(function (p) { return p[1] !== 'GK'; }).map(function (p) {
      return { n: p[0], pos: p[1], ovr: p[2], w: (p[1] === 'FWD' ? 6 : p[1] === 'MID' ? 2.5 : .6) * Math.pow(p[2] / 80, 6) };
    });
  }
  function pickW(pool, not) {
    var arr = pool.filter(function (p) { return p.n !== not; }), t = 0, i;
    for (i = 0; i < arr.length; i++) t += arr[i].w;
    var x = Math.random() * t;
    for (i = 0; i < arr.length; i++) { x -= arr[i].w; if (x <= 0) return arr[i]; }
    return arr[arr.length - 1];
  }
  function stat(name, club, pos, ovr) {
    var k = name + '|' + club, s = C.pl[k];
    if (!s) s = C.pl[k] = { n: name, c: club, pos: pos || 'FWD', ovr: ovr || 75, g: 0, a: 0 };
    return s;
  }
  function addGoal(club, scorer, assist) {
    if (scorer) stat(scorer.n, club, scorer.pos, scorer.ovr).g++;
    if (assist) stat(assist.n, club, assist.pos, assist.ovr).a++;
  }
  function simGoals(club, n) {
    var pool = scorerPool(club);
    for (var i = 0; i < n; i++) {
      var s = pickW(pool), a = Math.random() < .7 ? pickW(pool, s.n) : null;
      addGoal(club, s, a);
    }
  }
  function simMatch(m) {
    var sa = strength(m.a), sb = strength(m.b);
    m.ga = Math.min(7, poisson(Math.max(.3, Math.min(3.6, 1.3 * Math.exp((sa - sb) / 12)))));
    m.gb = Math.min(7, poisson(Math.max(.3, Math.min(3.6, 1.3 * Math.exp((sb - sa) / 12)))));
    simGoals(m.a, m.ga); simGoals(m.b, m.gb);
    finishMatch(m);
  }
  function finishMatch(m) {
    if (m.ga === m.gb) {
      var pa = .5 + (strength(m.a) - strength(m.b)) / 70;
      var aw = Math.random() < Math.max(.25, Math.min(.75, pa));
      m.pa = aw ? 5 : 3 + rnd(2); m.pb = aw ? 3 + rnd(2) : 5;
      if (aw && m.pa === m.pb) m.pa = 5; if (!aw && m.pa === m.pb) m.pb = 5;
      m.w = aw ? m.a : m.b;
    } else m.w = m.ga > m.gb ? m.a : m.b;
    m.done = true;
    var win = m.w; C.wins[win] = (C.wins[win] || 0) + 1;
  }

  /* ---------------- turnir tuzish ---------------- */
  function newCup() {
    var sz = sizeOf(setup.size), pool = shuffle(allClubs().filter(function (c) { return c !== setup.club; }));
    var teams = shuffle([setup.club].concat(pool.slice(0, sz.n - 1)));
    C = { size: sz.n, mode: setup.mode, n: setup.n, me: setup.club, r: 0, rounds: [], pl: {}, wins: {}, over: false, out: false, date: Date.now(), id: Date.now() };
    C.rounds.push(makeRound(teams));
    saveC();
  }
  function makeRound(teams) {
    var r = [];
    for (var i = 0; i < teams.length; i += 2) r.push({ a: teams[i], b: teams[i + 1], ga: 0, gb: 0, done: false });
    return r;
  }
  function myIdx() {
    var rd = C.rounds[C.r];
    for (var i = 0; i < rd.length; i++) if ((rd[i].a === C.me || rd[i].b === C.me) && !rd[i].done) return i;
    return -1;
  }
  function advance() {
    // joriy bosqichning qolgan o'yinlarini hisoblab, keyingisini tuzadi
    while (true) {
      var rd = C.rounds[C.r];
      rd.forEach(function (m) { if (!m.done) simMatch(m); });
      if (rd.length === 1) { endCup(); return; }
      var w = rd.map(function (m) { return m.w; });
      C.rounds.push(makeRound(w)); C.r++;
      if (!C.out) break;     // siz hali o'yindasiz — keyingi bosqichda to'xtaymiz
    }
    saveC();
  }
  function recordMine(m, hs, as) {
    // m: o'yin; hs/as — siz (home) va raqib (away) hisobi
    var meA = m.a === C.me;
    m.ga = meA ? hs : as; m.gb = meA ? as : hs;
    finishMatch(m);
    if (m.w !== C.me) C.out = true;
    advance();
  }

  /* ---------------- mukofotlar ---------------- */
  function ratingOf(s) {
    var cw = (C.wins[s.c] || 0);
    return s.g * 2 + s.a * 1.5 + cw * 1.2 + (s.c === C.champion ? 3 : 0) + s.ovr / 40;
  }
  function endCup() {
    var fin = C.rounds[C.rounds.length - 1][0];
    C.champion = fin.w; C.over = true;
    var list = Object.keys(C.pl).map(function (k) { return C.pl[k]; });
    // Agar hech kim gol urmagan bo'lsa ham egasi bo'lishi uchun
    var boot = list.slice().sort(function (a, b) { return b.g - a.g || b.a - a.a || b.ovr - a.ovr; })[0] || null;
    var ball = list.slice().sort(function (a, b) { return ratingOf(b) - ratingOf(a); })[0] || null;
    C.boot = boot && boot.g > 0 ? { n: boot.n, c: boot.c, g: boot.g } : null;
    C.ball = ball ? { n: ball.n, c: ball.c, g: ball.g, a: ball.a } : null;
    C.top = list.sort(function (a, b) { return b.g - a.g || b.a - a.a; }).slice(0, 5).map(function (s) { return { n: s.n, c: s.c, g: s.g, a: s.a }; });
    // mening natijam: eng uzoq yetgan bosqich
    var rd = 0; C.rounds.forEach(function (R, i) { R.forEach(function (m) { if (m.a === C.me || m.b === C.me) rd = i; }); });
    C.myRound = rd;
    C.won = C.champion === C.me;
    var sz = sizeOf(C.size), reward = 0;
    if (C.won) reward = sz.prize; else if (C.myRound === C.rounds.length - 1) reward = Math.round(sz.prize * .4);
    C.reward = reward;
    if (reward) { try { coins += reward; localStorage.setItem('fo_coins', String(coins)); updateCoins(); } catch (e) { } }
    var h = hist();
    h.push({ id: C.id, date: Date.now(), size: C.size, cup: sz.cup, label: sz.label, mode: C.mode, me: C.me, champion: C.champion, won: C.won, round: roundName(C.myRound), boot: C.boot, ball: C.ball, player: C.mode === 'solo' ? ((createdPlayer() || {}).name || '') : '' });
    saveH(h);
    saveC();
  }
  function roundName(i) { var n = C.size / Math.pow(2, i); return RN[n] || n + ''; }

  /* ---------------- CSS ---------------- */
  var css = document.createElement('style');
  css.textContent =
    '.cupScr{background:radial-gradient(ellipse at 50% -10%,#1d2540 0%,#080b14 60%);color:#fff;font-family:Arial,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch}' +
    '.cupScr h2{color:#edc45c;border-bottom:1px solid #70551e;margin:4px 0 8px;font-size:18px;letter-spacing:1.5px}' +
    '.cupScr .cpBd{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font-weight:bold;flex:none;border:1px solid #fff5;vertical-align:middle;text-shadow:0 1px 2px #000}' +
    '.cupBtn{display:block;width:100%;padding:13px;border:0;border-radius:9px;background:linear-gradient(90deg,#b58a2d,#ffe18a);color:#111;font-weight:bold;font-size:15px;letter-spacing:1px;margin-top:10px}' +
    '.cupBtn.sec{background:#22283a;color:#cfd6e6;border:1px solid #3a4560}' +
    '.cupBtn:disabled{opacity:.4}' +
    '.cupRow{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}' +
    '.cupChip{flex:1;min-width:92px;padding:10px 8px;border-radius:10px;background:#151b28;border:2px solid #2a3550;color:#cfd6e6;font-weight:bold;font-size:13px;text-align:center}' +
    '.cupChip small{display:block;font-weight:normal;font-size:10px;color:#9aa6bd;margin-top:2px}' +
    '.cupChip.on{border-color:#ffe36e;background:#2b2410;color:#fff}' +
    '.cupSize b{display:block;font-size:22px;color:#edc45c}' +
    '.cupLab{color:#edc45c;font-size:11px;letter-spacing:1.5px;margin:10px 0 2px}' +
    '.cupClubs{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px;max-height:34vh;overflow-y:auto}' +
    '.cupClub{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:8px;background:#151b28;border:2px solid #2a3550;color:#fff;font-size:11px;text-align:left}' +
    '.cupClub.on{border-color:#ffe36e;background:#2b2410}' +
    '.cupBar{display:flex;align-items:center;gap:8px}' +
    '.cupBar .cupBtn{margin-top:0;width:auto;padding:9px 14px;font-size:12px}' +
    '.cupBracket{display:flex;gap:14px;overflow-x:auto;padding:6px 2px 12px;align-items:stretch}' +
    '.cupCol{min-width:150px;display:flex;flex-direction:column;justify-content:space-around;gap:7px}' +
    '.cupCol h4{margin:0;text-align:center;font-size:11px;color:#9aa6bd;letter-spacing:1px}' +
    '.cupCol.cur h4{color:#ffe36e}' +
    '.cupM{background:#121829;border:1px solid #2a3550;border-radius:8px;overflow:hidden;font-size:11px}' +
    '.cupM.mine{border-color:#ffe36e;box-shadow:0 0 10px rgba(255,227,110,.3)}' +
    '.cupT{display:flex;align-items:center;gap:5px;padding:5px 7px}' +
    '.cupT span.nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cupT b{min-width:14px;text-align:right}' +
    '.cupT.w{background:rgba(237,196,92,.14);font-weight:bold}' +
    '.cupT.l{opacity:.55}' +
    '.cupNext{background:linear-gradient(135deg,#2b2410,#121829);border:1px solid #edc45c;border-radius:12px;padding:10px 12px;margin:6px 0;display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}' +
    '.cupNext div{font-size:13px}.cupNext small{display:block;color:#9aa6bd;font-size:11px;margin-top:2px}' +
    '.cupAw{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin-top:8px}' +
    '.cupAwd{border-radius:14px;padding:12px 10px;text-align:center;background:linear-gradient(160deg,#2b2410,#0d111d);border:1px solid #edc45c}' +
    '.cupAwd i{font-style:normal;font-size:40px;display:block}' +
    '.cupAwd small{display:block;color:#edc45c;font-size:10px;letter-spacing:1.5px;margin-top:3px}' +
    '.cupAwd b{display:block;font-size:15px;margin-top:4px}' +
    '.cupAwd span{font-size:11px;color:#cfd6e6}' +
    '.cupTop{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px}.cupTop td{padding:5px 6px;border-bottom:1px solid #222a40}' +
    '.colGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin:6px 0}' +
    '.colCard{border-radius:14px;padding:12px 10px;text-align:center;background:linear-gradient(160deg,#1b2338,#0b0f1a);border:1px solid #2a3550}' +
    '.colCard i{font-style:normal;font-size:44px;display:block;filter:grayscale(1) brightness(.45)}' +
    '.colCard.got{border-color:#edc45c;box-shadow:0 0 14px rgba(237,196,92,.25)}.colCard.got i{filter:none}' +
    '.colCard b{display:block;font-size:12px;margin-top:5px;letter-spacing:.5px}' +
    '.colCard em{font-style:normal;font-size:22px;color:#edc45c;font-weight:bold;display:block;margin-top:2px}' +
    '.colCard small{display:block;color:#9aa6bd;font-size:10px}' +
    '.colList{font-size:12px;margin:6px 0}.colList div{padding:7px 9px;border-bottom:1px solid #222a40;display:flex;justify-content:space-between;gap:8px}' +
    '.colList span{color:#9aa6bd}';
  document.head.appendChild(css);

  /* ---------------- ekranlarni yaratish ---------------- */
  function screen(id) {
    var s = $(id);
    if (!s) {
      s = document.createElement('section'); s.id = id; s.className = 'screen cupScr';
      var host = $('modes') || document.body; host.parentNode.insertBefore(s, host.nextSibling);
    }
    return s;
  }
  function go(id) { if (typeof show === 'function') show(id); }

  /* ----- 1) sozlash ----- */
  function openSetup() {
    var p = createdPlayer();
    var s = screen('cupSetup');
    var soloOk = !!p;
    s.innerHTML =
      '<h2>🏆 YANGI TURNIR</h2>' +
      '<div class="cupLab">1. REJIM</div><div class="cupRow" id="cuMode"></div>' +
      '<div class="cupRow" id="cuN" style="display:none"></div>' +
      '<div class="cupLab">2. TURNIR KATTALIGI</div><div class="cupRow" id="cuSize"></div>' +
      '<div class="cupLab">3. KLUBINGIZNI TANLANG</div><div class="cupRow" id="cuLg"></div><div class="cupClubs" id="cuClubs"></div>' +
      '<button type="button" class="cupBtn" id="cuGo">TURNIRNI BOSHLASH</button>' +
      '<button type="button" class="cupBtn sec" id="cuBack">← ORTGA</button><div style="height:20px"></div>';
    function draw() {
      var m = $('cuMode'); m.innerHTML = '';
      [['team', 'JAMOA BILAN', '11v11'], ['solo', 'YAKKA FUTBOLCHI', soloOk ? '1v1 – 5v5' : 'avval futbolchi yarating']].forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cupChip' + (setup.mode === x[0] ? ' on' : '');
        b.innerHTML = x[1] + '<small>' + x[2] + '</small>';
        b.onclick = function () { if (x[0] === 'solo' && !soloOk) return; setup.mode = x[0]; draw(); };
        m.appendChild(b);
      });
      var nn = $('cuN'); nn.style.display = setup.mode === 'solo' ? 'flex' : 'none'; nn.innerHTML = '';
      for (var i = 1; i <= 5; i++) (function (i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cupChip' + (setup.n === i ? ' on' : ''); b.textContent = i + 'v' + i;
        b.onclick = function () { setup.n = i; draw(); }; nn.appendChild(b);
      })(i);
      var z = $('cuSize'); z.innerHTML = '';
      SIZES.forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cupChip cupSize' + (setup.size === x.n ? ' on' : '');
        b.innerHTML = '<b>' + x.label + '</b>' + x.icon + ' ' + x.cup + '<small>' + x.desc + '</small>';
        b.onclick = function () { setup.size = x.n; draw(); }; z.appendChild(b);
      });
      var lg = $('cuLg'); lg.innerHTML = '';
      ['APL', 'LA LIGA'].forEach(function (l) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cupChip' + (setup.league === l ? ' on' : ''); b.textContent = l;
        b.onclick = function () { setup.league = l; draw(); }; lg.appendChild(b);
      });
      var cl = $('cuClubs'); cl.innerHTML = '';
      leagueClubs(setup.league).forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cupClub' + (setup.club === c ? ' on' : '');
        b.innerHTML = badge(c, 24) + '<span>' + esc(c) + '</span>';
        b.onclick = function () { setup.club = c; draw(); }; cl.appendChild(b);
      });
      $('cuGo').disabled = !setup.club;
      $('cuGo').textContent = setup.club ? 'TURNIRNI BOSHLASH • ' + setup.club.toUpperCase() : 'AVVAL KLUBNI TANLANG';
    }
    draw();
    $('cuGo').onclick = function () { if (!setup.club) return; newCup(); openBracket(); };
    $('cuBack').onclick = function () { go('home'); };
    go('cupSetup');
  }

  /* ----- 2) setka ----- */
  function matchHtml(m, mine) {
    function row(t, g, p, win, lose) {
      return '<div class="cupT' + (win ? ' w' : '') + (lose ? ' l' : '') + '">' + badge(t, 18) + '<span class="nm">' + esc(t) + '</span>' +
        '<b>' + (m.done ? g + (p != null ? '<sup style="color:#edc45c">' + p + '</sup>' : '') : '') + '</b></div>';
    }
    return '<div class="cupM' + (mine ? ' mine' : '') + '">' +
      row(m.a, m.ga, m.pa, m.done && m.w === m.a, m.done && m.w !== m.a) +
      row(m.b, m.gb, m.pb, m.done && m.w === m.b, m.done && m.w !== m.b) + '</div>';
  }
  function openBracket() {
    if (!C) { openSetup(); return; }
    if (C.over) { openEnd(); return; }
    var sz = sizeOf(C.size), s = screen('cupBracket'), idx = myIdx();
    var cols = C.rounds.map(function (R, i) {
      return '<div class="cupCol' + (i === C.r ? ' cur' : '') + '"><h4>' + roundName(i) + '</h4>' +
        R.map(function (m) { return matchHtml(m, m.a === C.me || m.b === C.me); }).join('') + '</div>';
    }).join('');
    var next = '';
    if (idx >= 0) {
      var m = C.rounds[C.r][idx], opp = m.a === C.me ? m.b : m.a;
      next = '<div class="cupNext"><div><b>' + roundName(C.r) + '</b><small>' + badge(C.me, 18) + ' ' + esc(C.me) + '  VS  ' + badge(opp, 18) + ' ' + esc(opp) + '</small></div>' +
        '<button type="button" class="cupBtn" id="cbPlay" style="width:auto;margin:0">▶ O‘YNASH</button></div>';
    }
    s.innerHTML =
      '<div class="cupBar"><h2 style="flex:1;margin:0">' + sz.icon + ' ' + sz.cup + ' <span style="color:#9aa6bd;font-size:12px">' + sz.label + ' • ' + (C.mode === 'solo' ? 'YAKKA ' + C.n + 'v' + C.n : 'JAMOA 11v11') + '</span></h2>' +
      '<button type="button" class="cupBtn sec" id="cbExit">MENYU</button></div>' + next +
      '<div class="cupBracket" id="cbBr">' + cols + '</div>';
    $('cbExit').onclick = function () { go('home'); };
    if ($('cbPlay')) $('cbPlay').onclick = playMine;
    go('cupBracket');
    var cur = s.querySelector('.cupCol.cur'); if (cur) setTimeout(function () { $('cbBr').scrollLeft = Math.max(0, cur.offsetLeft - 20); }, 50);
  }

  /* ----- 3) yakun ----- */
  function openEnd() {
    var sz = sizeOf(C.size), s = screen('cupEnd');
    var head = C.won ? '🎉 TABRIKLAYMIZ! SIZ CHEMPION!' : (C.myRound === C.rounds.length - 1 ? 'FINALDA YUTQAZDINGIZ' : 'TURNIRDAN CHIQDINGIZ — ' + roundName(C.myRound));
    s.innerHTML =
      '<h2>' + sz.icon + ' ' + sz.cup + ' — YAKUNLAR</h2>' +
      '<div style="text-align:center;font-weight:bold;color:#ffe36e;margin:4px 0">' + head + '</div>' +
      '<div class="cupAw">' +
      '<div class="cupAwd"><i>' + sz.icon + '</i><small>KUBOK EGASI</small><b>' + esc(C.champion) + '</b><span>' + sz.cup + '</span></div>' +
      (C.ball ? '<div class="cupAwd"><i>🏅</i><small>OLTIN TO‘P</small><b>' + esc(C.ball.n) + '</b><span>' + esc(C.ball.c) + ' • ' + C.ball.g + ' gol, ' + C.ball.a + ' assist</span></div>' : '') +
      (C.boot ? '<div class="cupAwd"><i>👟</i><small>OLTIN BUTSA</small><b>' + esc(C.boot.n) + '</b><span>' + esc(C.boot.c) + ' • ' + C.boot.g + ' gol</span></div>' : '') +
      '</div>' +
      (C.reward ? '<div style="text-align:center;margin:10px 0;color:#edc45c;font-weight:bold">+' + C.reward + ' 🪙 mukofot</div>' : '') +
      '<div class="cupLab">ENG KO‘P GOL URGANLAR</div><table class="cupTop">' +
      (C.top || []).map(function (t, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(t.n) + '</td><td style="color:#9aa6bd">' + esc(t.c) + '</td><td><b>' + t.g + '</b> ⚽ ' + t.a + ' 🅰</td></tr>'; }).join('') + '</table>' +
      '<button type="button" class="cupBtn" id="ceCol">🏅 KOLLEKSIYANI KO‘RISH</button>' +
      '<button type="button" class="cupBtn sec" id="ceBr">TURNIR SETKASI</button>' +
      '<button type="button" class="cupBtn sec" id="ceNew">YANGI TURNIR</button>' +
      '<button type="button" class="cupBtn sec" id="ceMenu">ASOSIY MENYU</button><div style="height:20px"></div>';
    $('ceCol').onclick = openCollection;
    $('ceBr').onclick = function () { var o = C.over; C.over = false; openBracket(); C.over = o; };
    $('ceNew').onclick = function () { C = null; saveC(); openSetup(); };
    $('ceMenu').onclick = function () { go('home'); };
    go('cupEnd');
  }

  /* ----- 4) KOLLEKSIYA ----- */
  function openCollection() {
    var h = hist(), s = screen('collection');
    var won = h.filter(function (x) { return x.won; });
    var played = h.length;
    var cards = SIZES.map(function (z) {
      var n = won.filter(function (x) { return x.size === z.n; }).length;
      return '<div class="colCard' + (n ? ' got' : '') + '"><i>' + z.icon + '</i><b>' + z.cup + '</b><em>' + n + '</em><small>' + (n ? 'marta g‘olib' : 'hali yutilmagan') + ' • ' + z.label + '</small></div>';
    }).join('');
    var boots = h.filter(function (x) { return x.boot; }), balls = h.filter(function (x) { return x.ball; });
    var myBoots = boots.filter(function (x) { return x.boot.c === x.me || (x.player && x.boot.n === x.player); });
    var myBalls = balls.filter(function (x) { return x.ball.c === x.me || (x.player && x.ball.n === x.player); });
    function lst(arr, fn) { return arr.length ? arr.slice().reverse().map(function (x) { return '<div>' + fn(x) + '</div>'; }).join('') : '<div><span>Hozircha bo‘sh</span></div>'; }
    s.innerHTML =
      '<h2>🏅 KOLLEKSIYA</h2>' +
      '<div class="cupLab">KUBOKLAR</div><div class="colGrid">' + cards + '</div>' +
      '<div class="colGrid">' +
      '<div class="colCard' + (myBoots.length ? ' got' : '') + '"><i>👟</i><b>OLTIN BUTSA</b><em>' + myBoots.length + '</em><small>sizning jamoangizdan</small></div>' +
      '<div class="colCard' + (myBalls.length ? ' got' : '') + '"><i>🏅</i><b>OLTIN TO‘P</b><em>' + myBalls.length + '</em><small>sizning jamoangizdan</small></div>' +
      '<div class="colCard' + (played ? ' got' : '') + '"><i>📊</i><b>TURNIRLAR</b><em>' + played + '</em><small>' + won.length + ' ta kubok</small></div></div>' +
      '<div class="cupLab">TURNIRLAR TARIXI</div><div class="colList">' +
      lst(h, function (x) {
        var d = new Date(x.date), ds = d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
        return '<b>' + (x.won ? '🏆 ' : '') + esc(x.cup) + ' ' + x.label + '</b> • ' + esc(x.me) + ' — ' + (x.won ? 'CHEMPION' : esc(x.round)) + '<span>' + ds + '</span>';
      }) + '</div>' +
      '<div class="cupLab">OLTIN TO‘PLAR</div><div class="colList">' + lst(balls, function (x) { return '🏅 <b>' + esc(x.ball.n) + '</b> (' + esc(x.ball.c) + ')<span>' + esc(x.cup) + '</span>'; }) + '</div>' +
      '<div class="cupLab">OLTIN BUTSALAR</div><div class="colList">' + lst(boots, function (x) { return '👟 <b>' + esc(x.boot.n) + '</b> (' + esc(x.boot.c) + ') — ' + x.boot.g + ' gol<span>' + esc(x.cup) + '</span>'; }) + '</div>' +
      '<button type="button" class="cupBtn sec" id="coBack">← ORTGA</button><div style="height:20px"></div>';
    $('coBack').onclick = function () { go('home'); };
    go('collection');
  }

  /* ---------------- o'yinni boshlash ---------------- */
  function playMine() {
    var idx = myIdx(); if (idx < 0) return;
    var m = C.rounds[C.r][idx], opp = m.a === C.me ? m.b : m.a;
    play = { r: C.r, i: idx, opp: opp };
    landscape();
    if (C.mode === 'solo' && typeof window.startSolo === 'function') {
      window.startSolo(C.n);          // rejim: friendly, raqib: BOT JAMOA
      oppName = opp; mode = 'cup';
      awayColor = (typeof TEAM_COLORS !== 'undefined' && TEAM_COLORS[opp.toUpperCase()]) || 0x1f2f55;
    } else {
      selectedTeam = C.me.toUpperCase();
      homeColor = (typeof TEAM_COLORS !== 'undefined' && TEAM_COLORS[selectedTeam]) || 0xc9a13a;
      awayColor = (typeof TEAM_COLORS !== 'undefined' && TEAM_COLORS[opp.toUpperCase()]) || 0x1f2f55;
      if (awayColor === homeColor) awayColor = 0x1f2f55;
      oppName = opp; mode = 'cup';
      start3D();
    }
  }

  /* ---------------- o'yin bilan bog'lash ---------------- */
  function cupOn() { return !!(play && C && mode === 'cup'); }

  var _sg = scoreGoal;
  scoreGoal = function (who) {
    var ok = cupOn() && state === 'play', k = lastKicker;
    var r = _sg.apply(this, arguments);
    if (ok) {
      try {
        var club = who === 'home' ? C.me : play.opp, u = k && k.userData;
        if (u && u.team === who) {
          var name = null, pos = 'FWD', ovr = 75;
          if (window.FOSolo && FOSolo.on) { if (who === 'home' && k === FOSolo.me) { var P = createdPlayer(); name = P && P.name; ovr = (P && P.ovr) || 70; pos = (P && P.position) || 'ST'; } }
          else if (u.card) { name = u.card[0]; pos = u.card[1] || 'FWD'; ovr = u.card[2] || 75; }
          if (name) addGoal(club, { n: name, pos: pos, ovr: ovr });
        }
      } catch (e) { console.error('cup goal', e); }
    }
    return r;
  };

  var _bm = beginMatch;
  beginMatch = function () {
    var r = _bm.apply(this, arguments);
    if (cupOn()) { try { HALF_REAL = 90; } catch (e) { } }
    return r;
  };

  var _em = endMatch;
  endMatch = function () {
    var r = _em.apply(this, arguments);
    var again = $('endAgain');
    if (again && !cupOn()) { again.style.display = ''; }
    if (!cupOn()) return r;
    try {
      var rd = C.rounds[C.r], m = rd[play.i], hs = homeScore, as = awayScore;
      var wasDraw = hs === as;
      recordMine(m, hs, as);
      var iWon = m.w === C.me, note = '';
      if (wasDraw) note = ' (penaltilar ' + (m.a === C.me ? m.pa + ':' + m.pb : m.pb + ':' + m.pa) + ')';
      $('endTitle').textContent = C.over ? (C.won ? 'CHEMPION! 🏆' : (iWon ? 'FINALDA G‘ALABA' : 'FINALDA YUTQAZDINGIZ')) : (iWon ? 'KEYINGI BOSQICHGA CHIQDINGIZ!' : 'TURNIRDAN CHIQDINGIZ');
      $('endScore').textContent = C.me + '  ' + hs + ' : ' + as + '  ' + play.opp + note;
      if (again) again.style.display = 'none';
      var nx = $('endNext');
      if (nx) {
        nx.style.display = 'block';
        nx.textContent = C.over ? 'NATIJALARNI KO‘RISH' : (iWon ? 'KEYINGI BOSQICH' : 'TURNIR NATIJALARI');
        nx.onclick = function () {
          play = null;
          leaveMatch('home');
          setTimeout(function () { openBracket(); }, 60);
        };
      }
    } catch (e) { console.error('cup end', e); }
    return r;
  };

  var _lm = leaveMatch;
  leaveMatch = function () {
    if (mode === 'cup') { mode = 'quick'; }
    play = null;
    return _lm.apply(this, arguments);
  };

  /* ---------------- kirish nuqtasi ---------------- */
  function open() {
    C = load(KEY, null);
    if (C && !C.over) { openBracket(); return; }
    if (C && C.over) { openEnd(); return; }
    openSetup();
  }
  window.FOCup = {
    open: open, setup: function () { C = null; saveC(); openSetup(); }, collection: openCollection,
    hasActive: function () { var c = load(KEY, null); return !!(c && !c.over); }
  };
})();
