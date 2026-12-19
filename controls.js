// ===== controls.js — FC Mobile uslubidagi tugmalar va surish harakatlari =====
// Eslatma: bu fayl game.js DAN KEYIN ulanadi.
(function () {
  if (typeof handleActions !== 'function') return;
  const _ha = handleActions;

  const LBL = {
    att: { zarba: 'SHOOT', uzatma: 'THROUGH', pas: 'PASS', yugurish: 'SPRINT' },
    def: { zarba: 'SLIDE', uzatma: 'PRESS', pas: 'SWITCH', yugurish: 'SPRINT' }
  };
  let cur = 'att', hold = false, slideT = 0, slideCD = 0, slideHit = false;
  let queue = [];
  let curveT = 0, curveX = 0, curveZ = 0;   // burama zarba
  let burstT = 0, burstX = 0, burstZ = 0;   // hiyla: tez siljish
  let tmP = null;                           // jamoadosh press

  function setLabels(m) {
    Object.keys(LBL[m]).forEach(function (k) {
      const b = document.querySelector('.act[data-act="' + k + '"]');
      if (b) b.textContent = LBL[m][k];
    });
    const f = document.querySelector('.act[data-act="fint"]');
    if (f) f.style.visibility = 'hidden';   // FINT endi SPRINT ichidagi hiylalar
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rot(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return { x: v.x * c - v.z * s, z: v.x * s + v.z * c };
  }
  function aimDir() {
    const f = facingVec();
    const m = Math.hypot(joy.x, joy.y);
    return m > .2 ? { x: -joy.y / m, z: joy.x / m } : f;
  }
  function canKick() {
    return !held && kickLock === 0 && ballDist() < 2.6 && ball.position.y < 2.2;
  }
  function defending() {
    if (state !== 'play' || held || !controlled || !ball) return false;
    return lastTeam === 'away' && ballDist() > 3.2;
  }

  // ---------- SURISH HARAKATLARINI ANIQLASH ----------
  const SW = 26;
  document.querySelectorAll('.act').forEach(function (b) {
    const k = b.dataset.act;
    let sx = 0, sy = 0, down = false, fired = false;
    b.addEventListener('pointerdown', function (e) {
      sx = e.clientX; sy = e.clientY; down = true; fired = false;
      try { b.setPointerCapture(e.pointerId); } catch (_) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (!down || fired) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) < SW) return;
      fired = true;
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      actions[k] = false;
      prevAct[k] = false;
      charge = 0;
      b.classList.remove('down');
      queue.push({ k: k, dir: dir });
    });
    const end = function () { down = false; };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
  });

  // ---------- HUJUM HARAKATLARI ----------
  function shootGesture(d) {
    const dir = aimDir();
    if (d === 'down') { controlled.userData.kickT = .28; return; }          // FAKE SHOT
    if (!canKick()) return;
    if (d === 'up') {                                                        // CHIP SHOT
      kickBall(dir.x, dir.z, 19 * sMul('shoot'), 8.5);
    } else if (d === 'left') {                                               // POWER SHOT
      kickBall(dir.x, dir.z, 40 * sMul('shoot'), 1.2);
    } else {                                                                 // FINESSE SHOT
      const side = controlled.position.x > 0 ? -1 : 1;
      const v = rot(dir, side * .16);
      kickBall(v.x, v.z, 27 * sMul('shoot'), 3.2);
      const L = rot(dir, Math.PI / 2);
      curveX = -side * L.x * 7;
      curveZ = -side * L.z * 7;
      curveT = .8;
    }
  }

  function lobTo(through) {
    if (!canKick()) return;
    const dir = aimDir();
    const mate = bestMate(dir.x, dir.z, through ? 1.3 : 1.1);
    if (mate) {
      if (isOffside('home', mate)) {
        setPiece('free', 'away', mate.position.x, mate.position.z, 'OFSAYD');
        return;
      }
      const tx = mate.position.x;
      const tz = through ? Math.min(48, mate.position.z + 9) : mate.position.z;
      const dx = tx - controlled.position.x, dz = tz - controlled.position.z;
      const dd = Math.hypot(dx, dz);
      const jj = jit(dx, dz);
      kickBall(jj[0], jj[1], Math.min(40, Math.max(12, dd / .69)), 9);
      switchTo(mate);
      noSwitchT = 1.3;
    } else {
      kickBall(dir.x, dir.z, 22, 8);
    }
  }

  function skillGesture(d) {
    const f = facingVec();
    if (d === 'left' || d === 'right') {
      dashDir = (d === 'right') ? 1 : -1;
      dashT = .22;                              // yon tomonga o'tish
    } else if (d === 'up') {
      burstT = .3; burstX = f.x; burstZ = f.z;  // oldinga portlash
    } else {
      controlled.rotation.y += Math.PI;         // orqaga burilish
      const g = facingVec();
      burstT = .25; burstX = g.x; burstZ = g.z;
    }
  }

  function attGesture(k, d) {
    if (k === 'zarba') shootGesture(d);
    else if (k === 'pas' && d === 'up') lobTo(false);      // LOB PASS
    else if (k === 'uzatma' && d === 'up') lobTo(true);    // LOB THROUGH
    else if (k === 'yugurish') skillGesture(d);            // SKILL MOVES
  }

  // ---------- MUDOFAA ----------
  function defGesture(k, d) {
    if (k === 'uzatma' && d === 'up') {                    // TEAMMATE PRESS
      const n = nearestTo(homePlayers, ball.position.x, ball.position.z, controlled);
      if (n.p) tmP = { p: n.p, t: 4 };
    }
  }

  function idleFrame(dt) {
    kickLock = Math.max(0, kickLock - dt);
    if (dashT > 0) dashT -= dt;
    charge = 0;
    if (aimArrow) aimArrow.visible = false;
    const pf = document.getElementById('powerFill');
    if (pf) pf.style.width = '0%';
    prevAct = Object.assign({}, actions);
  }

  function defFrame(dt) {
    const A = actions, P = prevAct;
    slideCD = Math.max(0, slideCD - dt);

    if (A.pas && !P.pas) manualSwitch();                                   // SWITCH

    if (A.uzatma && slideT <= 0) {                                         // PRESS
      moveTo(controlled, ball.position.x, ball.position.z, 8.5, dt);
    }

    if (A.zarba && !P.zarba && slideT <= 0 && slideCD <= 0) {              // SLIDE
      slideT = .45; slideCD = 1.3; slideHit = false;
      controlled.userData.slideT = .45;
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
          bv.x = f.x * 8; bv.z = f.z * 8; bv.y = 0;
          kickLock = .4; aiLock = 1.4; lastTeam = 'home';
          sfx('save');
        } else if (Math.random() < .35) {
          slideT = 0;
          foulCall('home', o.p.position.x, o.p.position.z, o.p);
        }
      }
    }
    idleFrame(dt);
  }

  // Jamoadosh press: tanlangan futbolchi to'p tomon boradi
  if (typeof formTarget === 'function') {
    const _ft = formTarget;
    formTarget = function (p) {
      if (tmP && tmP.p === p && state === 'play') return [ball.position.x, ball.position.z];
      return _ft(p);
    };
  }

  // ---------- ASOSIY ----------
  handleActions = function (dt, moving) {
    const want = defending() ? 'def' : 'att';
    if (want !== cur) {
      cur = want;
      setLabels(cur);
      hold = true;
      slideT = 0;
      queue.length = 0;
    }
    if (hold && !(actions.zarba || actions.uzatma || actions.pas || actions.fint)) hold = false;

    while (queue.length) {
      const g = queue.shift();
      if (hold) continue;
      if (cur === 'att') attGesture(g.k, g.dir);
      else defGesture(g.k, g.dir);
    }

    if (curveT > 0) {
      curveT -= dt;
      if (!held) { bv.x += curveX * dt; bv.z += curveZ * dt; }
    }
    if (burstT > 0) {
      burstT -= dt;
      controlled.position.x = clamp(controlled.position.x + burstX * 19 * dt, -32, 32);
      controlled.position.z = clamp(controlled.position.z + burstZ * 19 * dt, -50, 50);
    }
    if (tmP) {
      tmP.t -= dt;
      if (tmP.t <= 0 || cur !== 'def') tmP = null;
    }

    if (hold) { idleFrame(dt); return; }
    if (cur === 'def') { defFrame(dt); return; }
    _ha(dt, moving);
  };

  // Yangi o'yin boshlanganda hammasi tozalanadi
  if (typeof beginMatch === 'function') {
    const _bm = beginMatch;
    beginMatch = function () {
      cur = 'att'; hold = false; slideT = 0;
      queue.length = 0; curveT = 0; burstT = 0; tmP = null;
      setLabels('att');
      _bm.apply(this, arguments);
    };
  }

  setLabels('att');
})();
