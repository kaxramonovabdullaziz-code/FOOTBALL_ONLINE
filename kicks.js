/* ==================================================
   KICKS v1 — HAQIQIYROQ HARAKATLAR (2-qadam: ZARBA va PAS)
   - ZARBA tugmasini bosib turganda futbolchi oyog'ini orqaga tortadi
     (zarba kuchi to'lgan sari ko'proq) — haqiqiy "zamax"
   - Zarba paytida: oyoq to'pga tegib, oldinga-yuqoriga davom etadi (follow-through),
     tayanch oyog'i orqada, tana orqaga og'adi va buriladi, qo'llar muvozanat uchun ochiladi
   - Zarba kuchiga qarab harakat kattaligi o'zgaradi (kuchli zarba — katta harakat, pas — qisqa)
   - Turi: kuchli, pas, chip (ko'tarma), finesse (buramali), trivela (tashqi tepki), tepki uchi
   - Voley va bosh bilan urish — eski (blocky.js) harakati qoladi
================================================== */
(function () {
  if (typeof animatePlayers !== 'function') return;
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  // zarba egri chizig'i: t=0 tegish, tez ko'tariladi, sekin tushadi
  function ff(t) {
    t = clamp(t, 0, 1);
    return t < .32 ? Math.sin(t / .32 * Math.PI / 2) : Math.cos((t - .32) / .68 * Math.PI / 2);
  }

  var SHAPE = {
    //            oyoq(boshl, oshishi)  o'tirish  tana-orqaga  burilish  yelka(qo'l oldinga/orqaga)  oyoq-yon
    power:    { l0: .45, l1: 1.15, back: .22, twist: .26, arm: .9, spread: .5, z: 0 },
    pass:     { l0: .30, l1: .55,  back: .05, twist: .08, arm: .35, spread: .15, z: -.12 },
    poke:     { l0: .25, l1: .6,   back: .0,  twist: .05, arm: .3, spread: .1, z: 0 },
    chip:     { l0: .10, l1: 1.05, back: .34, twist: .12, arm: .5, spread: .6, z: 0 },
    finesse:  { l0: .30, l1: .95,  back: .12, twist: .34, arm: .7, spread: .4, z: -.38 },
    trivela:  { l0: .30, l1: .95,  back: .2,  twist: .2,  arm: .7, spread: .45, z: .5 }
  };

  function kickPose(p, u, dt) {
    var kk = u.kickKind;
    if (kk === 'header' || kk === 'volley') return;           // eski harakat
    // zarba kuchini birinchi kadrda eslab qolamiz
    if (!u._kk) {
      u._kk = 1;
      var sp = typeof bv !== 'undefined' ? Math.hypot(bv.x, bv.z) : 25;
      u.kpw = clamp((sp - 12) / 32, 0, 1);
    }
    var key = kk === 'power' ? 'power' : (kk && SHAPE[kk] ? kk : (u.kpw > .45 ? 'power' : 'pass'));
    var S = SHAPE[key], pw = (key === 'power' || key === 'pass') ? (.55 + .6 * u.kpw) : 1;
    var t = 1 - u.kickT / .28, f = ff(t), lift = Math.sin(clamp(t * 1.6, 0, 1) * Math.PI);
    var lean = key === 'pass' || key === 'poke' ? 0 : 1;

    u.legR.rotation.x = S.l0 + S.l1 * pw * f;
    u.legR.rotation.z = (S.z || 0) * f;
    u.legL.rotation.x = -.28 * f * (1 - (key === 'pass' ? .5 : 0));     // tayanch oyoq orqada
    u.legL.rotation.z = -.05;
    u.upper.rotation.x = S.back * pw * f * lean;
    u.upper.rotation.y = S.twist * pw * f;
    u.upper.rotation.z = .08 * f * lean;
    u.armL.rotation.x = -S.arm * f;                        // chap qo'l oldinga
    u.armR.rotation.x = S.arm * .7 * f;                    // o'ng qo'l orqaga
    u.armL.rotation.z = -.1 - S.spread * f;
    u.armR.rotation.z = .1 + S.spread * f;
    if (key === 'power' || key === 'chip') p.position.y = .10 * lift * pw;
    if (u.headG) u.headG.rotation.x += (-.25 - u.headG.rotation.x) * Math.min(1, dt * 10);   // bosh to'pga
  }

  function windUp(p, u, dt) {
    // ZARBA tugmasi bosib turilibdi: oyoq orqaga tortiladi
    var w = clamp(charge / .8, 0, 1);
    u.wind = u.wind || 0;
    u.wind += (w - u.wind) * Math.min(1, dt * 14);
    var k = u.wind;
    u.legR.rotation.x = -.15 - 1.05 * k;                   // oyoq orqaga (manfiy = orqaga)
    u.legL.rotation.x = .1 * k;
    u.legL.rotation.z = -.05; u.legR.rotation.z = .04;
    u.upper.rotation.x = -.1 * k;                          // biroz oldinga engashadi
    u.upper.rotation.y = -.22 * k;                         // zarba tomonga burilish uchun teskari
    u.armL.rotation.x = -.5 * k; u.armR.rotation.x = .35 * k;
    u.armL.rotation.z = -.1 - .55 * k; u.armR.rotation.z = .1 + .55 * k;
    if (u.headG) u.headG.rotation.x += (-.3 - u.headG.rotation.x) * Math.min(1, dt * 10);
  }

  var _ap = animatePlayers;
  animatePlayers = function (dt) {
    _ap.apply(this, arguments);
    if (!(dt > 0)) return;
    try {
      if (typeof state === 'undefined' || !(state === 'play' || state === 'setp' || state === 'start')) return;
      if (window.FOReplay && FOReplay.active && FOReplay.active()) return;
      var all = (homePlayers || []).concat(awayPlayers || []);
      for (var i = 0; i < all.length; i++) {
        var p = all[i], u = p.userData;
        if (!u.legR || !u.upper || u.fallT > 0 || u.slideT > 0 || u.throwing || u.throwT > 0 || Math.abs(p.rotation.x) > .05) continue;
        if (u.kickT > 0) { kickPose(p, u, dt); u.wind = 0; }
        else {
          u._kk = 0;
          if (p === controlled && state === 'play' && actions.zarba && charge > .04 && ballDist() < 3.2 && !held) windUp(p, u, dt);
          else u.wind = 0;
        }
      }
    } catch (e) { if (!window.__kkErr) { window.__kkErr = 1; console.error('kicks', e); } }
  };
  window.FOKicks = { v: 1 };
})();
