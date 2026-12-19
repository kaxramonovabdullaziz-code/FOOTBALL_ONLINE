// ===== controls.js — hujum va mudofaa tugmalari (FC Mobile uslubi) =====
// Eslatma: bu fayl game.js DAN KEYIN ulanadi.
(function () {
  if (typeof handleActions !== 'function') return;
  const _ha = handleActions;

  const LBL = {
    att: { zarba: 'ZARBA', uzatma: 'UZATMA', pas: 'PAS', yugurish: 'YUGURISH' },
    def: { zarba: 'SLAYD', uzatma: 'PRESS', pas: 'ALMASH', yugurish: 'YUGURISH' }
  };
  let cur = 'att', hold = false, slideT = 0, slideCD = 0, slideHit = false;

  function setLabels(m) {
    Object.keys(LBL[m]).forEach(function (k) {
      const b = document.querySelector('.act[data-act="' + k + '"]');
      if (b) b.textContent = LBL[m][k];
    });
    const f = document.querySelector('.act[data-act="fint"]');
    if (f) f.style.visibility = (m === 'def') ? 'hidden' : '';
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // To'p raqibda va bizdan uzoqda bo'lsa: mudofaa
  function defending() {
    if (state !== 'play' || held || !controlled || !ball) return false;
    return lastTeam === 'away' && ballDist() > 3.2;
  }

  // Oddiy kadr: hech qanday harakat qilmaydi, faqat hisoblagichlarni yangilaydi
  function idleFrame(dt) {
    kickLock = Math.max(0, kickLock - dt);
    if (dashT > 0) dashT -= dt;
    charge = 0;
    if (aimArrow) aimArrow.visible = false;
    const pf = document.getElementById('powerFill');
    if (pf) pf.style.width = '0%';
    prevAct = Object.assign({}, actions);
  }

  // Mudofaa kadri
  function defFrame(dt) {
    const A = actions, P = prevAct;
    slideCD = Math.max(0, slideCD - dt);

    // ALMASH: to'pga eng yaqin futbolchiga o'tish
    if (A.pas && !P.pas) manualSwitch();

    // PRESS: to'p tomon avtomatik yugurish
    if (A.uzatma && slideT <= 0) {
      moveTo(controlled, ball.position.x, ball.position.z, 8.5, dt);
    }

    // SLAYD: oldinga sirpanish
    if (A.zarba && !P.zarba && slideT <= 0 && slideCD <= 0) {
      slideT = .45; slideCD = 1.3; slideHit = false;
      controlled.userData.kickT = .28;
      sfx('kick');
    }
    if (slideT > 0) {
      slideT -= dt;
      const f = facingVec();
      controlled.position.x = clamp(controlled.position.x + f.x * 17 * dt, -32, 32);
      controlled.position.z = clamp(controlled.position.z + f.z * 17 * dt, -50, 50);

      const o = nearestTo(awayPlayers, ball.position.x, ball.position.z, null);
      if (!slideHit && o.p && o.d < 2.6 && ball.position.y < 1.8 &&
          Math.hypot(o.p.position.x - controlled.position.x, o.p.position.z - controlled.position.z) < 2.6) {
        slideHit = true;
        if (Math.random() < Math.min(.9, .55 * tackM() + .15)) {
          // To'p olindi
          bv.x = f.x * 8; bv.z = f.z * 8; bv.y = 0;
          kickLock = .4; aiLock = 1.4; lastTeam = 'home';
          sfx('save');
        } else if (Math.random() < .35) {
          // Qoidabuzarlik
          slideT = 0;
          foulCall('home', o.p.position.x, o.p.position.z, o.p);
        }
      }
    }
    idleFrame(dt);
  }

  // handleActions ni o'rab olamiz: mudofaada o'z kodimiz, hujumda eski kod ishlaydi
  handleActions = function (dt, moving) {
    const want = defending() ? 'def' : 'att';
    if (want !== cur) {
      cur = want;
      setLabels(cur);
      hold = true;      // tugmalar qo'yib yuborilguncha tasodifiy zarba bo'lmasin
      slideT = 0;
    }
    if (hold && !(actions.zarba || actions.uzatma || actions.pas || actions.fint)) hold = false;
    if (hold) { idleFrame(dt); return; }
    if (cur === 'def') { defFrame(dt); return; }
    _ha(dt, moving);
  };

  // Yangi o'yin boshlanganda tugmalar hujum holatiga qaytadi
  if (typeof beginMatch === 'function') {
    const _bm = beginMatch;
    beginMatch = function () {
      cur = 'att'; hold = false; slideT = 0;
      setLabels('att');
      _bm.apply(this, arguments);
    };
  }
})();
