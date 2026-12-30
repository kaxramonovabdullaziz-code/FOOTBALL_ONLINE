/* ==================================================
   SOLOCAM v1 — YAKKA FUTBOLCHI rejimi uchun kameralar
   🎥 tugmasi (yuqorida) bosilganda almashadi:
     1) ORQADAN — futbolchi orqasida (3-shaxs ko'rinishi)  [boshlang'ich]
     2) YON     — oldingi yon tomondan ko'rinish
     3) KO'Z    — futbolchining o'z ko'zi bilan (1-shaxs)
   Orqadan va ko'z kameralarida joystick KAMERAGA nisbatan ishlaydi:
     tepaga = oldinga, o'ngga = o'ngga. Joystickni yon tomonga tutsangiz kamera ham buriladi.
   Tanlangan kamera eslab qolinadi. Faqat yakka rejimda ishlaydi.
================================================== */
(function () {
  if (typeof followCamera !== 'function' || typeof updateGame !== 'function') return;
  var KEY = 'fo_solocam', NAMES = ['ORQADAN', 'YON', 'KO‘Z'];
  var mode = 0;
  try { var sv = parseInt(localStorage.getItem(KEY)); if (sv >= 0 && sv < 3) mode = sv; } catch (e) { }
  var yaw = 0, inited = false, cpos = null, clook = null, hidden = null;
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };

  function me() { return window.FOSolo && FOSolo.on && FOSolo.me ? FOSolo.me : null; }
  function replay() { try { return !!(window.FOReplay && FOReplay.active && FOReplay.active()); } catch (e) { return false; } }
  function act() { return !!me() && mode !== 1 && (state === 'play' || state === 'start') && !replay(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---- joystick: kameraga nisbatan ---- */
  var _ug = updateGame;
  updateGame = function (dt) {
    if (!act()) { inited = false; return _ug.apply(this, arguments); }
    var p = me();
    if (!inited) { yaw = isFinite(p.rotation.y) ? p.rotation.y : Math.PI; inited = true; }
    var jx = joy.x, jy = joy.y, m = Math.hypot(jx, jy);
    if (m > .15) yaw -= (mode === 2 ? 2.7 : 2.1) * jx * Math.min(1, dt) ;
    var up = -jy, rt = jx;
    var fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    var wx = fx * up + rx * rt, wz = fz * up + rz * rt;
    joy.x = wz; joy.y = -wx;
    try { return _ug.apply(this, arguments); }
    finally { joy.x = jx; joy.y = jy; }
  };

  /* ---- kamera ---- */
  var _fc = followCamera;
  followCamera = function (dt) {
    if (hidden && (!act() || mode !== 2)) { hidden.visible = true; hidden = null; }
    if (!act()) { cpos = null; clook = null; return _fc.apply(this, arguments); }
    try {
      if (document.body.classList.contains('cine') && !replay()) document.body.classList.remove('cine');
      var p = me(), m = p.position, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      var bx = ball.position.x, bz = ball.position.z, fov, P, L;
      if (mode === 0) {
        P = V(clamp(m.x - fx * 7.2, -33.5, 33.5), 3.7, clamp(m.z - fz * 7.2, -57, 57));
        L = V(m.x + fx * 12, 1.4, m.z + fz * 12);
        L.x += (bx - L.x) * .22; L.z += (bz - L.z) * .22;
        fov = 62;
        if (!cpos) { cpos = P.clone(); clook = L.clone(); }
        cpos.lerp(P, 1 - Math.exp(-dt * 7)); clook.lerp(L, 1 - Math.exp(-dt * 9));
      } else {
        P = V(m.x + fx * .4, 1.72 + (m.y || 0), m.z + fz * .4);
        L = V(m.x + fx * 14, 1.1, m.z + fz * 14);
        L.x += (bx - L.x) * .12; L.z += (bz - L.z) * .12;
        fov = 80;
        if (!cpos) { cpos = P.clone(); clook = L.clone(); }
        cpos.copy(P); clook.lerp(L, 1 - Math.exp(-dt * 14));
        if (!hidden) { p.visible = false; hidden = p; }
      }
      camera.position.copy(cpos); camera.lookAt(clook);
      if (Math.abs(camera.fov - fov) > .05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
    } catch (e) { console.error('solocam', e); return _fc.apply(this, arguments); }
  };

  /* ---- 🎥 tugmasi ---- */
  var btn = null;
  function say(t) {
    try { showBanner('KAMERA: ' + t, ''); setTimeout(function () { try { hideBanner(); } catch (e) { } }, 900); } catch (e) { }
  }
  function setMode(i) {
    mode = i; cpos = null; clook = null;
    try { localStorage.setItem(KEY, String(mode)); } catch (e) { }
    say(NAMES[mode]);
  }
  function addBtn() {
    if (btn && document.body.contains(btn)) return;
    var hb = document.querySelectorAll('.hud-btn'); if (!hb.length) return;
    var pb = hb[hb.length - 1];
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'scBtn'; btn.className = 'hud-btn'; btn.textContent = '🎥'; btn.style.display = 'none';
    btn.onclick = function () { setMode((mode + 1) % 3); };
    pb.parentNode.insertBefore(btn, pb);
  }
  addBtn(); document.addEventListener('DOMContentLoaded', addBtn);
  setInterval(function () {
    addBtn();
    var s = !!(window.FOSolo && FOSolo.on), cb = document.getElementById('camBtn');
    if (btn) btn.style.display = s ? '' : 'none';
    if (cb) cb.style.display = s ? 'none' : '';
  }, 500);

  window.FOSoloCam = { mode: setMode };
})();
