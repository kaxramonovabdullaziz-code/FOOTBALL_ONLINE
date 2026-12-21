// ===== controls.js v2 — FC Mobile uslubidagi tugmalar, surish harakatlari, zarba turlari =====
// Eslatma: bu fayl game.js DAN KEYIN ulanadi. Aniq paslar uchun rules.js ham kerak.
//
// ZARBA tugmasi:   bosib turib qo'yib yuborish = kuchli zarba (kuch to'planadi)
//   ↑ CHIP (osib)      ↗ TRIVELA (butsaning tashqi tomoni bilan burama)
//   ← POWER (kuchli)   ↖ LOW DRIVEN (pastdan tez)
//   → FINESSE (burama) ↘ KNUCKLE (tebranuvchi)
//   ↓ FAKE (aldov)     ↙ TOE POKE (tez, qisqa)
//   To'p havoda bo'lsa: zarba = VOLEY (ko'krak/tizza) yoki BOSH BILAN ZARBA
// PAS tugmasi:     bosish = yerdan aniq pas, ↑ osma pas, ↖↗ KROSS (burchakdan),
//                  ←→ tez pas, ↓ eng yaqin o'rtoqqa xavfsiz pas
// UZATMA tugmasi:  bosish = oldinga uzatma, ↑↖↗ osma uzatma
// YUGURISH:        ← → yon hiyla, ↑ portlash, ↓ orqaga burilish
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
  let wobT = 0, wobPh = 0, wobX = 0, wobZ = 0; // knuckle tebranishi
  let burstT = 0, burstX = 0, burstZ = 0;   // hiyla: tez siljish
  let tmP = null;                           // jamoadosh press
  let prevZ = false;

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
  function hasFO() { return !!(window.FO && FO.homePass); }

  // rivoj darvoza tomon yo'nalishni biroz to'g'rilash (telefonda aniq nishonlash uchun)
  function assist(d) {
    const gx = 0, gz = 52.5;
    const vx = gx - controlled.position.x, vz = gz - controlled.position.z;
    const dist = Math.hypot(vx, vz);
    if (dist > 42 || dist < 3) return d;
    const gl = { x: vx / dist, z: vz / dist };
    const dot = clamp(d.x * gl.x + d.z * gl.z, -1, 1);
    const ang = Math.acos(dot);
    if (ang > .45) return d;
    const k = .5 * (1 - ang / .45);
    const nx = d.x * (1 - k) + gl.x * k, nz = d.z * (1 - k) + gl.z * k;
    const l = Math.hypot(nx, nz) || 1;
    return { x: nx / l, z: nz / l };
  }

  // ---------- SURISH HARAKATLARINI ANIQLASH (8 yo'nalish) ----------
  const SW = 26;
  function dir8(dx, dy) {
    let a = Math.atan2(dy, dx) * 180 / Math.PI;      // 0 = o'ng, 90 = pastga
    if (a < 0) a += 360;
    if (a < 30 || a >= 330) return 'right';
    if (a < 60) return 'downright';
    if (a < 120) return 'down';
    if (a < 150) return 'downleft';
    if (a < 210) return 'left';
    if (a < 240) return 'upleft';
    if (a < 300) return 'up';
    return 'upright';
  }
  document.querySelectorAll('.act').forEach(function (b) {
    const k = b.dataset.act;
    let sx = 0, sy = 0, down = false, fired = false, t0 = 0;
    b.addEventListener('pointerdown', function (e) {
      sx = e.clientX; sy = e.clientY; down = true; fired = false; t0 = performance.now();
      try { b.setPointerCapture(e.pointerId); } catch (_) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (!down || fired) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) < SW) return;
      fired = true;
      actions[k] = false;
      prevAct[k] = false;
      charge = 0;
      b.classList.remove('down');
      queue.push({ k: k, dir: dir8(dx, dy) });
    });
    const end = function () {
      // PAS va UZATMA oddiy bosilganda: surish emasligi aniq bo'lgach ishlaydi
      if (down && !fired && cur === 'att' && (k === 'pas' || k === 'uzatma') &&
          performance.now() - t0 < 600) {
        queue.push({ k: k, dir: 'tap' });
      }
      down = false;
    };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', function () { down = false; });
  });

  // ---------- HUJUM HARAKATLARI ----------
  function shootGesture(d) {
    if (d === 'down') { controlled.userData.kickT = .28; return; }          // FAKE SHOT
    if (!canKick()) return;
    const dir = assist(aimDir());
    const sh = sMul('shoot'), u = controlled.userData;
    if (d === 'up') {                                                        // CHIP SHOT
      kickBall(dir.x, dir.z, 19 * sh, 8.5);
      u.kickKind = 'chip';
    } else if (d === 'left') {                                               // POWER SHOT
      kickBall(dir.x, dir.z, 40 * sh, 1.2);
      u.kickKind = 'power';
    } else if (d === 'right') {                                              // FINESSE SHOT
      const side = controlled.position.x > 0 ? -1 : 1;
      const v = rot(dir, side * .16);
      kickBall(v.x, v.z, 27 * sh, 3.2);
      const L = rot(dir, Math.PI / 2);
      curveX = -side * L.x * 7; curveZ = -side * L.z * 7; curveT = .8;
      u.kickKind = 'finesse';
    } else if (d === 'upright') {                                            // TRIVELA
      const side = controlled.position.x > 0 ? -1 : 1;
      const v = rot(dir, -side * .24);
      kickBall(v.x, v.z, 31 * sh, 3.0);
      const L = rot(dir, Math.PI / 2);
      curveX = side * L.x * 11; curveZ = side * L.z * 11; curveT = .95;
      u.kickKind = 'trivela'; u.kickSide = side;
    } else if (d === 'upleft') {                                             // LOW DRIVEN
      kickBall(dir.x, dir.z, 42 * sh, .25);
      u.kickKind = 'power';
    } else if (d === 'downright') {                                          // KNUCKLE
      kickBall(dir.x, dir.z, 35 * sh, 2.0);
      const L = rot(dir, Math.PI / 2);
      wobX = L.x; wobZ = L.z; wobT = .9; wobPh = Math.random() * 6.28;
      u.kickKind = 'power';
    } else if (d === 'downleft') {                                           // TOE POKE
      kickBall(dir.x, dir.z, 30 * sh, .6);
      u.kickKind = 'poke';
    }
  }

  // to'p havoda: ko'krak balandligida VOLEY, yuqorida BOSH BILAN
  function aerialShot(pw) {
    const dir = assist(aimDir());
    const sh = sMul('shoot'), u = controlled.userData;
    if (ball.position.y <= 2.2) {
      kickBall(dir.x, dir.z, (30 + pw * 14) * sh, 1.0 + pw * 2);
      u.kickKind = 'volley';
    } else {
      kickBall(dir.x, dir.z, (21 + pw * 8) * sh, .4);
      u.kickKind = 'header';
    }
  }

  function passGesture(d) {
    if (!hasFO()) return;
    if (d === 'tap') FO.homePass('ground');
    else if (d === 'up') FO.homePass('lob');
    else if (d === 'upleft' || d === 'upright') FO.homePass('cross');
    else if (d === 'left' || d === 'right') FO.homePass('driven');
    else if (d === 'down' || d === 'downleft' || d === 'downright') FO.homeShort();
  }
  function throughGesture(d) {
    if (!hasFO()) return;
    if (d === 'up' || d === 'upleft' || d === 'upright') FO.homePass('lobthrough');
    else FO.homePass('through');
  }

  function skillGesture(d) {
    const f = facingVec();
    if (d === 'left' || d === 'right' || d === 'upleft' || d === 'upright') {
      dashDir = (d === 'right' || d === 'upright') ? 1 : -1;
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
    else if (k === 'pas') passGesture(d);
    else if (k === 'uzatma') throughGesture(d);
    else if (k === 'yugurish') skillGesture(d);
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

    // burama va tebranuvchi zarbalar
    if (curveT > 0) {
      curveT -= dt;
      if (!held) { bv.x += curveX * dt; bv.z += curveZ * dt; }
    }
    if (wobT > 0) {
      wobT -= dt;
      if (!held && ball.position.y > .75) {
        const w = Math.sin(wobT * 22 + wobPh) * 13;
        bv.x += wobX * w * dt; bv.z += wobZ * w * dt;
      }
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

    if (hold) { idleFrame(dt); prevZ = actions.zarba; return; }
    if (cur === 'def') { defFrame(dt); prevZ = actions.zarba; return; }

    // havodagi to'pga zarba (voley / bosh bilan)
    const rel = prevZ && !actions.zarba;
    prevZ = actions.zarba;
    if (rel && !held && kickLock === 0 && ball.position.y > 1.15 && ball.position.y < 3.8 && ballDist() < 3.0) {
      aerialShot(clamp(charge / .8, 0, 1));
      charge = 0;
    }

    // PAS / UZATMA: tugma bosilganda emas, qo'yib yuborilganda (surish emasligi aniq bo'lgach)
    // rules.js bor bo'lsa, eski pas kodi o'chiriladi (aniq pas rules.js da)
    let sp, su;
    const mask = hasFO() && !held;
    if (mask) { sp = actions.pas; su = actions.uzatma; actions.pas = false; actions.uzatma = false; }
    _ha(dt, moving);
    if (mask) { actions.pas = sp; actions.uzatma = su; }
  };

  // Yangi o'yin boshlanganda hammasi tozalanadi
  if (typeof beginMatch === 'function') {
    const _bm = beginMatch;
    beginMatch = function () {
      cur = 'att'; hold = false; slideT = 0;
      queue.length = 0; curveT = 0; wobT = 0; burstT = 0; tmP = null; prevZ = false;
      setLabels('att');
      _bm.apply(this, arguments);
    };
  }

  setLabels('att');
})();
