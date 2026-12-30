/* ==================================================
   SKILLS v1 — HAQIQIYROQ HARAKATLAR (3-qadam: FINT va TEXNIKA)
   O'yin mantiqiga tegmaydi, faqat ko'rinishini haqiqiyroq qiladi (sizning futbolchingiz):
   - FINT / yonga o'tish: tana yonga og'adi, oyoq yonga qadam tashlaydi,
     to'p yonida bo'lsa — "step-over" (oyoq to'p ustidan aylanib o'tadi)
   - Orqaga burilish (SPRINT tugmasini pastga surish): cho'kib, tana burilib qaytadi
   - Soxta zarba (ZARBA tugmasini pastga surish): oyoq orqaga tortiladi, lekin urilmaydi
   - Hujumga chiqish (SPRINT ni tepaga surish): kuchli oldinga engashish
================================================== */
(function () {
  if (typeof animatePlayers !== 'function') return;
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function angd(a, b) { var d = a - b; return Math.atan2(Math.sin(d), Math.cos(d)); }
  var last = { p: null, ry: 0, x: 0, z: 0 };

  function ballNear(p) {
    return typeof ball !== 'undefined' && ball &&
      Math.hypot(ball.position.x - p.position.x, ball.position.z - p.position.z) < 2.4 && ball.position.y < 1;
  }

  function dashPose(p, u) {
    var k = clamp(1 - dashT / .22, 0, 1), dd = dashDir >= 0 ? 1 : -1;
    var s = Math.sin(k * Math.PI);                        // 0 -> 1 -> 0
    var lead = dd > 0 ? u.legR : u.legL, trail = dd > 0 ? u.legL : u.legR;
    var out = dd;                                          // tashqariga: o'ng oyoq +, chap oyoq -
    u.upper.rotation.z = -dd * .34 * s;                    // yon tomonga og'adi
    u.upper.rotation.y = -dd * .3 * s;
    u.upper.rotation.x = -.14 * s;
    p.position.y = -.07 * s;                               // sal cho'kadi
    if (ballNear(p)) {
      // STEP-OVER: oyoq to'p ustidan ichkariga, keyin tashqariga aylanadi
      var sw = k < .5 ? -.75 * (k / .5) : -.75 + 1.4 * ((k - .5) / .5);
      lead.rotation.x = .85 * s;
      lead.rotation.z = out * sw;
      trail.rotation.x = -.15 * s;
      trail.rotation.z = -out * .12 * s;
    } else {
      lead.rotation.z = out * .55 * s;                     // yon qadam
      lead.rotation.x = .2 * s;
      trail.rotation.z = out * .25 * s;
      trail.rotation.x = -.2 * s;
    }
    u.armL.rotation.z = -.1 - .45 * s; u.armR.rotation.z = .1 + .45 * s;
    u.armL.rotation.x = u.armR.rotation.x = -.2 * s;
    if (u.headG) u.headG.rotation.x += (-.25 - u.headG.rotation.x) * .3;
  }

  function turnPose(p, u, dt) {
    u.turnT = Math.max(0, u.turnT - dt);
    var k = u.turnT / .34, e = 1 - k, s = Math.sin(e * Math.PI);
    u.upper.rotation.y = (u.turnSide || 1) * 1.25 * k;     // tana burilishdan keyin qoladi, so'ng yoziladi
    u.upper.rotation.x = -.22 * s;
    u.upper.rotation.z = 0;
    p.position.y = -.12 * s;                               // cho'kib oladi
    u.legL.rotation.x = -.35 * s; u.legR.rotation.x = .45 * s;
    u.legL.rotation.z = -.28 * s; u.legR.rotation.z = .28 * s;
    u.armL.rotation.z = -.1 - .7 * s; u.armR.rotation.z = .1 + .7 * s;
    u.armL.rotation.x = u.armR.rotation.x = 0;
  }

  function fakePose(p, u, dt) {
    var t = 1 - u.kickT / .28;
    var s = Math.sin(clamp(t * 1.5, 0, 1) * Math.PI);      // orqaga tortib qaytadi
    u.legR.rotation.x = -1.0 * s;
    u.legL.rotation.x = .12 * s;
    u.legR.rotation.z = u.legL.rotation.z = 0;
    u.upper.rotation.x = -.2 * s;
    u.upper.rotation.y = -.25 * s;
    u.upper.rotation.z = 0;
    u.armL.rotation.x = -.5 * s; u.armR.rotation.x = .4 * s;
    u.armL.rotation.z = -.1 - .5 * s; u.armR.rotation.z = .1 + .5 * s;
    p.position.y = 0;
    if (u.headG) u.headG.rotation.x += (-.3 - u.headG.rotation.x) * .3;
  }

  var _ap = animatePlayers;
  animatePlayers = function (dt) {
    _ap.apply(this, arguments);
    if (!(dt > 0)) return;
    try {
      if (typeof state === 'undefined' || state !== 'play') { last.p = null; return; }
      if (window.FOReplay && FOReplay.active && FOReplay.active()) return;
      var p = controlled; if (!p || !p.userData || !p.userData.legR) return;
      var u = p.userData;
      if (last.p !== p) { last.p = p; last.ry = p.rotation.y; last.x = p.position.x; last.z = p.position.z; u.turnT = 0; return; }
      // 180 daraja burilishni aniqlaymiz (SPRINT pastga)
      var dr = angd(p.rotation.y, last.ry); last.ry = p.rotation.y;
      var moved = Math.hypot(p.position.x - last.x, p.position.z - last.z); last.x = p.position.x; last.z = p.position.z;
      if (Math.abs(dr) > 2.6 && moved < 2 && !(u.turnT > 0) && !(u.kickT > 0) && !(u.kickT === 0 && kickLock > .2)) { u.turnT = .34; u.turnSide = dr > 0 ? 1 : -1; }
      // soxta zarba: kickT bor, lekin zarba bo'lmadi
      if (u.kickT > .26 && !u._fk && !(u.slideT > 0)) {
        u._fk = 1;
        u._fake = (typeof kickLock !== 'undefined' && kickLock < .2);
      }
      if (!(u.kickT > 0)) { u._fk = 0; u._fake = false; }

      if (u.fallT > 0 || u.slideT > 0 || u.throwing || Math.abs(p.rotation.x) > .05) return;
      if (u._fake && u.kickT > 0) fakePose(p, u, dt);
      else if (u.turnT > 0 && !(u.kickT > 0)) turnPose(p, u, dt);
      else if (typeof dashT !== 'undefined' && dashT > 0 && !(u.kickT > 0)) dashPose(p, u);
    } catch (e) { if (!window.__skErr) { window.__skErr = 1; console.error('skills', e); } }
  };
  window.FOSkills = { v: 1 };
})();
