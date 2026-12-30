/* ==================================================
   MOVES v1 — HAQIQIYROQ HARAKATLAR (1-qadam: YUGURISH va TO'P OLIB YURISH)
   - Yugurish: tezlikka qarab tana oldinga engashadi, qadam kattalashadi,
     qo'llar tirsakdan bukilgandek oldinga-orqaga, yelka burilishi, sakrash
   - Burilishda tana burilish tomonga og'adi
   - To'xtaganda tana orqaga yengil og'adi (tormoz)
   - To'p oyoqda: qadam qisqa, qo'llar muvozanat uchun yonga, bosh to'pga qaraydi
   - Turganda: nafas olish va yengil tebranish
   Faqat o'yin (play) paytida ishlaydi; zarba, sirpanish, yiqilish, sevinch,
   reprey va boshqa maxsus harakatlarga tegmaydi.
================================================== */
(function () {
  if (typeof animatePlayers !== 'function') return;
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function angd(a, b) { var d = a - b; return Math.atan2(Math.sin(d), Math.cos(d)); }
  var T = 0;

  function special(p, u) {
    return u.kickT > 0 || u.slideT > 0 || u.throwing || u.throwT > 0 || u.fallT > 0 || u.cheer ||
      Math.abs(p.rotation.x) > .05 || (u.diveT > 0);
  }

  function pose(p, dt) {
    var u = p.userData;
    if (!u.legL || !u.upper) return;
    // o'z tezligimizni hisoblaymiz
    if (u.mvx === undefined) { u.mvx = p.position.x; u.mvz = p.position.z; u.mv = 0; u.mry = p.rotation.y; u.mrate = 0; u.brake = 0; }
    var dx = p.position.x - u.mvx, dz = p.position.z - u.mvz;
    u.mvx = p.position.x; u.mvz = p.position.z;
    var vraw = Math.min(24, Math.hypot(dx, dz) / dt), vprev = u.mv;
    u.mv += (vraw - u.mv) * Math.min(1, dt * 9);
    var rate = angd(p.rotation.y, u.mry) / dt; u.mry = p.rotation.y;
    u.mrate += (clamp(rate, -9, 9) - u.mrate) * Math.min(1, dt * 8);
    if (vprev > 5 && vprev - u.mv > 30 * dt * 2.2) u.brake = .28;
    else u.brake = Math.max(0, u.brake - dt);
    if (special(p, u)) return;

    var v = u.mv, run = clamp(v / 9, 0, 1), sprint = clamp((v - 9) / 6, 0, 1);
    var cyc = Math.sin(u.ph);
    var idx = (u.idx || 0) * 1.7;

    // to'p oyoqdami?
    var dribble = false;
    if (typeof ball !== 'undefined' && ball && v > 1.2) {
      var bdx = ball.position.x - p.position.x, bdz = ball.position.z - p.position.z;
      dribble = ball.position.y < .9 && Math.hypot(bdx, bdz) < 1.7 &&
        (typeof held === 'undefined' || !held);
    }

    if (v < .6) {
      // TURISH: nafas va tebranish
      var br = Math.sin(T * 1.9 + idx) * .02, sw = Math.sin(T * .8 + idx) * .03;
      u.upper.rotation.x = br - .02;
      u.upper.rotation.z = sw;
      u.upper.rotation.y = Math.sin(T * .6 + idx) * .05;
      u.armL.rotation.x = .05 + br; u.armR.rotation.x = .05 - br;
      u.armL.rotation.z = -.1 - br; u.armR.rotation.z = .1 + br;
      u.legL.rotation.x = u.legR.rotation.x = 0;
      u.legL.rotation.z = -.03; u.legR.rotation.z = .03;
      if (u.headG) u.headG.rotation.x += (0 - u.headG.rotation.x) * Math.min(1, dt * 6);
      return;
    }

    var amp = (.3 + .6 * run + .3 * sprint) * (dribble ? .72 : 1);
    var l = cyc * amp * (cyc > 0 ? 1.18 : .78);      // oldinga ko'proq, orqaga kamroq
    var r = -cyc * amp * (-cyc > 0 ? 1.18 : .78);
    u.legL.rotation.x = l; u.legR.rotation.x = r;
    u.legL.rotation.z = -.03 * run; u.legR.rotation.z = .03 * run;

    // qo'llar: oyoqqa teskari, tirsak bukilgandek oldinga ko'tarilgan
    var aamp = (.4 + .7 * run + .3 * sprint) * (dribble ? .55 : 1);
    var arm = cyc * aamp, fwd = .18 + .32 * sprint + .1 * run;
    u.armL.rotation.x = -arm * (arm < 0 ? 1.15 : .8) + fwd * (-arm > 0 ? 1 : .6);
    u.armR.rotation.x = arm * (arm > 0 ? 1.15 : .8) + fwd * (arm > 0 ? 1 : .6);
    u.armL.rotation.z = -.1 - (dribble ? .3 : .05 * run);
    u.armR.rotation.z = .1 + (dribble ? .3 : .05 * run);

    // tana: oldinga engashish, yelka burilishi, burilishga og'ish
    var lean = -(.05 + .2 * run + .16 * sprint) - (dribble ? .06 : 0);
    lean += u.brake > 0 ? .34 * (u.brake / .28) : 0;
    u.upper.rotation.x = lean;
    u.upper.rotation.y = -cyc * (.1 + .16 * run);
    u.upper.rotation.z = clamp(u.mrate * .03 * (.4 + run), -.28, .28) + cyc * .025 * run;

    // sakrash (qadam urishi)
    p.position.y = Math.abs(Math.sin(u.ph * 2)) * (.05 + .05 * run + .03 * sprint);

    // bosh: to'pga qaraydi
    if (u.headG) {
      var hp = dribble ? -.3 : (-.04 * run - .05 * sprint);
      u.headG.rotation.x += (hp - u.headG.rotation.x) * Math.min(1, dt * 8);
    }
  }

  var _ap = animatePlayers;
  animatePlayers = function (dt) {
    _ap.apply(this, arguments);
    if (!(dt > 0)) return;
    T += dt;
    try {
      if (typeof state === 'undefined' || state !== 'play') return;
      if (window.FOReplay && FOReplay.active && FOReplay.active()) return;
      var a = (homePlayers || []).concat(awayPlayers || []);
      for (var i = 0; i < a.length; i++) pose(a[i], dt);
    } catch (e) { if (!window.__mvErr) { window.__mvErr = 1; console.error('moves', e); } }
  };
  window.FOMoves = { v: 1 };
})();
