/* ==================================================
   DEFENSE v1 — HAQIQIYROQ HARAKATLAR (4-qadam: HIMOYA va DARVOZABON)
   1) DARVOZABON: aniq zarba kelayotganini oldindan ko'radi va to'pga
      SAKRAYDI — yonga tashlanadi (qo'llar cho'zilgan) yoki yuqoriga sakraydi.
      Sakrab erishgan to'pni qaytaradi (ba'zan qaytara olmaydi — masofa va zarba kuchiga qarab).
   2) SIRPANIB TUSHISH (slide): futbolchi orqaga yotib, oyoqlarini oldinga cho'zib sirpanadi
      (oldin yonga qiyshayib ketardi). Yiqilish ham yuzga qarab to'g'ri yiqiladi.
   3) TO'P OLISH (UZATMA tugmasini bosib turganda, himoyada): oyoq oldinga cho'ziladi
================================================== */
(function () {
  if (typeof keeper !== 'function' || typeof animatePlayers !== 'function') return;
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sm(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var DT = .95;           // sakrash davomiyligi

  /* ---------- 1) DARVOZABON ---------- */
  function startDive(gk, tz, xp, yp) {
    var u = gk.userData, gap = xp - gk.position.x;
    var high = yp > 1.9 && Math.abs(gap) < 1.6;
    var r = gk.rotation.y;
    var side = (gap * Math.cos(r) >= 0) ? 1 : -1;            // 1 = o'zining o'ng tomoni
    u.dv = {
      t: 0, kind: high ? 'jump' : 'dive', side: side, res: false,
      x0: gk.position.x, x1: gk.position.x + clamp(gap, -3.8, 3.8) * (high ? .5 : 1), yp: yp
    };
    u.diveT = 1;
  }
  function endDive(gk) {
    var u = gk.userData;
    u.dv = null; u.diveT = 0;
    gk.rotation.z = 0; gk.position.y = 0;
    gk.rotation.order = 'XYZ';
  }
  function resolve(gk) {
    var u = gk.userData, D = u.dv, isHome = u.team === 'home';
    var dx = ball.position.x - gk.position.x, dz = ball.position.z - gk.position.z;
    var reach = D.kind === 'jump' ? 2.1 : 2.3;
    if (Math.abs(dx) > reach || Math.abs(dz) > 2.3 || ball.position.y > 3.6) return false;
    var sp = Math.hypot(bv.x, bv.z);
    var base = isHome ? (u.st ? (.4 + u.st.def / 100 * .4) : .6) : [.45, .6, .75][difficulty];
    var ch = clamp(base * (1 - .35 * clamp(Math.abs(dx) / reach, 0, 1)) * (sp > 32 ? .82 : 1) + .08, .1, .92);
    D.res = true;
    if (Math.random() < ch) {
      var outZ = isHome ? 1 : -1;
      bv.z = outZ * (6 + Math.random() * 8);
      bv.x = (dx >= 0 ? 1 : -1) * (3 + Math.random() * 8);
      bv.y = 2 + Math.random() * 3;
      lastTeam = u.team; u.lock = .7;
      try { sfx('save'); } catch (e) { }
      return true;
    }
    return false;
  }
  function tryStart(gk) {
    var u = gk.userData, isHome = u.team === 'home';
    if ((u.lock || 0) > 0 || u.dv || held || (window.FO && FO.gk)) return;
    var sp = Math.hypot(bv.x, bv.z);
    if (sp < 9 || lastTeam === u.team) return;
    var toward = isHome ? bv.z < -6 : bv.z > 6;
    if (!toward) return;
    var gz = isHome ? -49.5 : 49.5, dz = Math.abs(gz - ball.position.z);
    if ((isHome ? ball.position.z < gz : ball.position.z > gz)) return;      // allaqachon o'tib ketgan
    var tz = dz / (Math.abs(bv.z) * .85);
    if (tz > .6 || tz < .08) return;
    var xp = ball.position.x + bv.x * .85 * tz;
    var yp = ball.position.y + bv.y * tz - 13 * tz * tz;
    if (Math.abs(xp) > 4.7 || yp > 3.1 || yp < -.4) return;                  // darvozaga emas
    if (Math.abs(xp - gk.position.x) < .7 && yp < 1.7) return;               // o'zi turib ushlaydi
    startDive(gk, tz, xp, yp);
  }

  var _k = keeper;
  keeper = function (gk, dt) {
    var u = gk.userData;
    if (state !== 'play') { if (u.dv) endDive(gk); return _k.apply(this, arguments); }
    if (u.dv) {
      var D = u.dv;
      D.t += dt;
      gk.position.x = D.x0 + (D.x1 - D.x0) * sm(D.t / .3);
      if (!D.res && D.t > .1 && D.t < .55) resolve(gk);
      if (D.t >= DT) endDive(gk);
      else if (D.t < .7) return;               // havoda/yotganda boshqa harakat yo'q
      else return _k.apply(this, arguments);
    }
    if (typeof FO !== 'undefined' && FO.gk && FO.gk.p === gk) return _k.apply(this, arguments);
    tryStart(gk);
    return _k.apply(this, arguments);
  };

  function divePose(gk) {
    var u = gk.userData, D = u.dv; if (!D) return;
    var t = D.t, up = sm(t / .28), down = 1 - sm((t - .62) / .33), k = up * down;
    if (D.kind === 'jump') {
      gk.position.y = .9 * Math.sin(Math.PI * clamp(t / .62, 0, 1));
      gk.rotation.z = 0; gk.rotation.order = 'XYZ';
      u.upper.rotation.x = .12 * k; u.upper.rotation.z = 0;
      u.armL.rotation.x = u.armR.rotation.x = 2.8 * k;
      u.armL.rotation.z = -.15 - .2 * k; u.armR.rotation.z = .15 + .2 * k;
      u.legL.rotation.x = .5 * k; u.legR.rotation.x = -.35 * k;
    } else {
      gk.rotation.order = 'XYZ';
      gk.rotation.z = -D.side * 1.38 * k;                       // yon tomonga yotadi
      gk.position.y = (.55 * Math.sin(Math.PI * clamp(t / .6, 0, 1)) + .18 * k) ;
      u.upper.rotation.x = 0; u.upper.rotation.z = 0;
      u.armL.rotation.x = u.armR.rotation.x = 2.7 * k;           // qo'llar to'pga cho'ziladi
      u.armL.rotation.z = -.1 - .1 * k; u.armR.rotation.z = .1 + .1 * k;
      u.legL.rotation.x = .25 * k; u.legR.rotation.x = -.3 * k;
      u.legL.rotation.z = -.1 * k; u.legR.rotation.z = .1 * k;
    }
    if (u.headG) u.headG.rotation.x = -.15 * k;
  }

  /* ---------- 2) SLIDE, YIQILISH va 3) TO'P OLISH ---------- */
  function slidePose(p, u) {
    var k = clamp(u.slideT / .12, 0, 1);
    p.rotation.order = 'YXZ';                                 // X o'qi endi futbolchining o'ziga nisbatan
    p.rotation.x = 1.2 * k;                                   // orqaga yotadi
    p.position.y = .12 * k;
    u.upper.rotation.x = -.35 * k;                            // boshni ko'taradi
    u.legR.rotation.x = 1.45 * k;                             // oyoq oldinga cho'zilgan
    u.legL.rotation.x = .55 * k;
    u.legL.rotation.z = -.12 * k; u.legR.rotation.z = .08 * k;
    u.armL.rotation.x = -.5 * k; u.armR.rotation.x = -.5 * k;
    u.armL.rotation.z = -.1 - .9 * k; u.armR.rotation.z = .1 + .9 * k;
  }
  function lungePose(p, u) {
    // himoyada to'p yonida UZATMA tugmasi bosiladi: oyoq to'pga cho'ziladi
    var s = .6 + .4 * Math.sin(performance.now() / 120);
    u.legR.rotation.x = 1.0 * s;
    u.legL.rotation.x = -.35;
    u.upper.rotation.x = -.2;
    u.armL.rotation.z = -.5; u.armR.rotation.z = .5;
    u.armL.rotation.x = -.4; u.armR.rotation.x = .3;
    if (u.headG) u.headG.rotation.x = -.25;
  }

  var _ap = animatePlayers;
  animatePlayers = function (dt) {
    _ap.apply(this, arguments);
    if (!(dt > 0)) return;
    try {
      var all = (homePlayers || []).concat(awayPlayers || []);
      var rep = window.FOReplay && FOReplay.active && FOReplay.active();
      for (var i = 0; i < all.length; i++) {
        var p = all[i], u = p.userData;
        if (!u || !u.legR) continue;
        if (rep) continue;
        if (u.dv) { divePose(p); continue; }
        if (u.slideT > 0) { slidePose(p, u); continue; }
        if (u.fallT > 0) { p.rotation.order = 'YXZ'; continue; }
        if (p.rotation.order !== 'XYZ') p.rotation.order = 'XYZ';
        if (state === 'play' && p === controlled && typeof actions !== 'undefined' && actions.uzatma &&
            typeof lastTeam !== 'undefined' && lastTeam !== u.team && !(u.kickT > 0) &&
            Math.hypot(ball.position.x - p.position.x, ball.position.z - p.position.z) < 2.0 && ball.position.y < 1.2) lungePose(p, u);
      }
    } catch (e) { if (!window.__dfErr) { window.__dfErr = 1; console.error('defense', e); } }
  };
  window.FODefense = { v: 1 };
})();
