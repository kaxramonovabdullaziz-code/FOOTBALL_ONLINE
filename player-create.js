/* ==================================================
   PLAYER CREATE v3 — BOSH MENYU: tungi stadion + o'zim yaratgan 3D futbolchi
   - Birinchi kirishda futbolchi yaratiladi (ism, pozitsiya, teri, soch, forma, raqam, butsa)
   - Saqlanadi (localStorage: fo_created_player), qayta yaratish shart emas
   - Futbolchini bosganda o'yin rejimlari ochiladi
================================================== */
(function () {
  var KEY = 'fo_created_player';
  var POS = [
    ['ST', 'Hujumchi'], ['LW', 'Chap qanot'], ['RW', 'O‘ng qanot'], ['CAM', 'Hujumkor yarim himoya'],
    ['CM', 'Yarim himoya'], ['CDM', 'Tayanch yarim himoya'], ['LB', 'Chap himoyachi'],
    ['CB', 'Markaziy himoyachi'], ['RB', 'O‘ng himoyachi'], ['GK', 'Darvozabon']
  ];
  var SKINS = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0x6b4423];
  var HAIRS = [0x111111, 0x2b1b10, 0x4a2f1b, 0x9c7a3c, 0xd9b45a, 0xb5391c];
  var KITS = [0x171717, 0xd42a2a, 0x1b4fd8, 0x1f8f3a, 0xf4f4f4, 0xf0c020, 0x7a2bbd, 0x00a7b5];
  var BOOTS = [0xe3bd55, 0xffffff, 0x111111, 0xff5a1f, 0x2bd4ff];
  var NHAIR = 12;

  function hex(c) { return '#' + ('000000' + (c >>> 0).toString(16)).slice(-6); }
  function lum(c) { return ((c >> 16 & 255) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11); }
  function dark(c, k) { return (((c >> 16 & 255) * k) << 16) | (((c >> 8 & 255) * k) << 8) | ((c & 255) * k); }

  function getPlayer() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function defaults() {
    return { name: '', position: 'ST', skin: SKINS[1], hair: HAIRS[1], hairStyle: 0, num: 10, kit: KITS[0], boot: BOOTS[0], ovr: 70 };
  }
  function full(p) {
    var d = defaults(), o = {};
    for (var k in d) o[k] = (p && p[k] != null) ? p[k] : d[k];
    if (p && p.name) o.name = p.name;
    return o;
  }
  function styleOf(p) {
    var k = p.kit;
    return {
      kit: k, accent: lum(k) < 60 ? 0xe3bd55 : 0xffffff,
      shorts: lum(k) < 60 ? 0x111111 : dark(k, .55), socks: k, boot: p.boot,
      skin: p.skin, hair: p.hair, hairStyle: p.hairStyle, num: p.num,
      numColor: lum(k) > 140 ? 0x111111 : 0xffffff, glove: 0, pat: 0
    };
  }

  /* ---------------- CSS ---------------- */
  var css = document.createElement('style');
  css.textContent =
    '#menuPlayer3D{display:none !important}' +
    '#menuStage{position:absolute;left:0;top:0;right:0;bottom:0;z-index:0;overflow:hidden;background:#04070f}' +
    '#menuStage canvas{display:block;width:100%;height:100%;touch-action:manipulation}' +
    '#home{position:relative;overflow:hidden}' +
    '#home .playMain{z-index:6}' +
    '.mpCard{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:7%;z-index:5;pointer-events:none;color:#fff;font-family:Arial,sans-serif;' +
    'background:linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,0));padding:10px 40px 10px 14px;border-left:4px solid #edc45c;border-radius:4px}' +
    '.mpCard b{display:block;font-size:24px;letter-spacing:1px;text-transform:uppercase;text-shadow:0 2px 6px #000}' +
    '.mpCard .row{display:flex;align-items:center;gap:8px;margin-top:5px}' +
    '.mpCard .pos{background:#edc45c;color:#111;font-weight:bold;font-size:15px;padding:2px 10px;border-radius:5px}' +
    '.mpCard .ovr{font-size:13px;color:#cfd6e6}.mpCard .ovr em{font-style:normal;color:#7fe08a;font-weight:bold;font-size:16px}' +
    '.mpHint{position:absolute;left:50%;top:7%;transform:translateX(-50%);z-index:5;pointer-events:none;color:#edc45c;font:bold 13px Arial;letter-spacing:2px;' +
    'background:rgba(0,0,0,.55);padding:6px 14px;border-radius:20px;border:1px solid rgba(237,196,92,.5);animation:mpPulse 1.6s infinite}' +
    '@keyframes mpPulse{50%{opacity:.45;transform:translateX(-50%) scale(.97)}}' +
    '.mpEdit{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:7;width:42px;height:42px;border-radius:50%;' +
    'border:1px solid #edc45c;background:rgba(0,0,0,.6);color:#edc45c;font-size:19px}' +
    '#cpOverlay{position:fixed;left:0;top:0;right:0;bottom:0;z-index:99990;display:none;pointer-events:none}' +
    '#cpOverlay.on{display:flex}' +
    '#cpPanel{pointer-events:auto;width:min(52%,460px);height:100%;overflow-y:auto;box-sizing:border-box;color:#fff;font-family:Arial,sans-serif;' +
    'background:linear-gradient(90deg,rgba(4,7,15,.96) 75%,rgba(4,7,15,.0));padding:12px 18px 14px max(16px,env(safe-area-inset-left));-webkit-overflow-scrolling:touch}' +
    '#cpPanel h1{margin:0;color:#edc45c;font-size:19px;letter-spacing:1px}' +
    '#cpPanel p{margin:3px 0 8px;color:#9aa6bd;font-size:12px}' +
    '#cpPanel label{display:block;margin:9px 0 4px;color:#edc45c;font-size:11px;letter-spacing:1px}' +
    '#cpName{width:100%;box-sizing:border-box;padding:11px;background:#151b28;border:1px solid #80672e;border-radius:8px;color:#fff;font-size:16px}' +
    '.cpRow{display:flex;flex-wrap:wrap;gap:6px}' +
    '.cpChip{padding:7px 11px;border-radius:7px;background:#151b28;border:1px solid #2a3550;color:#cfd6e6;font-size:13px;font-weight:bold}' +
    '.cpChip.on{background:#edc45c;color:#111;border-color:#fff3c4}' +
    '.cpSw{width:32px;height:32px;border-radius:50%;border:2px solid #2a3550}' +
    '.cpSw.on{border-color:#fff;box-shadow:0 0 0 2px #edc45c}' +
    '#cpNum{width:80px;padding:9px;background:#151b28;border:1px solid #80672e;border-radius:8px;color:#fff;font-size:16px;text-align:center}' +
    '.cpBtns{display:flex;gap:8px;margin-top:14px;position:sticky;bottom:0;padding:8px 0 2px;background:linear-gradient(0deg,rgba(4,7,15,1) 70%,rgba(4,7,15,0))}' +
    '.cpBtns button{flex:1;padding:13px;border:0;border-radius:9px;font-weight:bold;font-size:14px}' +
    '#cpSave{background:linear-gradient(90deg,#b58a2d,#ffe18a);color:#111}' +
    '#cpCancel{background:#2a3550;color:#fff;flex:.5 !important}' +
    '#cpToast{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:99999;background:#0b3d1f;color:#fff;padding:9px 18px;border-radius:20px;font:bold 14px Arial;display:none}';
  document.head.appendChild(css);

  /* ---------------- 3D SAHNA ---------------- */
  var S = { renderer: null, scene: null, camera: null, fig: null, raf: 0, t: 0, fx: 0, tfx: 0, ready: false, ray: null };

  function canvasTex(w, h, fn, rx, ry) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1);
    return t;
  }
  function glowTex() {
    return canvasTex(64, 64, function (g) {
      var r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(.3, 'rgba(255,240,200,.5)'); r.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    });
  }
  function buildWorld(sc) {
    sc.background = new THREE.Color(0x050914);
    sc.fog = new THREE.Fog(0x050914, 35, 120);
    sc.add(new THREE.HemisphereLight(0xa8bcff, 0x1b2a18, .8));
    var d = new THREE.DirectionalLight(0xfff2dd, 1.15); d.position.set(4, 9, 7); sc.add(d);
    var rim = new THREE.DirectionalLight(0x5b86ff, .7); rim.position.set(-7, 4, -6); sc.add(rim);

    // maysa
    var grass = canvasTex(256, 256, function (g, w, h) {
      for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#134a21' : '#175a29'; g.fillRect(0, i * h / 8, w, h / 8); }
    }, 1, 8);
    var pitch = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }));
    pitch.rotation.x = -Math.PI / 2; sc.add(pitch);
    var ring = new THREE.Mesh(new THREE.RingGeometry(9, 9.2, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, .02, -22); sc.add(ring);
    var line = new THREE.Mesh(new THREE.PlaneGeometry(120, .22), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }));
    line.rotation.x = -Math.PI / 2; line.position.set(0, .02, -22); sc.add(line);

    // tribuna
    var crowd = canvasTex(512, 128, function (g, w, h) {
      g.fillStyle = '#0a0f1d'; g.fillRect(0, 0, w, h);
      for (var y = 0; y < h; y += 8) {
        g.fillStyle = y % 16 ? '#101830' : '#0c1426'; g.fillRect(0, y, w, 8);
        for (var x = 0; x < w; x += 4) {
          if (Math.random() < .8) {
            var c = ['#d9c9a8', '#c0392b', '#2e86de', '#f1c40f', '#ecf0f1', '#7f8c8d', '#e67e22'][Math.floor(Math.random() * 7)];
            g.fillStyle = c; g.globalAlpha = .55 + Math.random() * .4; g.fillRect(x + 1, y + 2, 2, 3); g.globalAlpha = 1;
          }
        }
      }
    }, 6, 1);
    var bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(70, 96, 34, 48, 1, true),
      new THREE.MeshBasicMaterial({ map: crowd, side: THREE.BackSide, fog: true })
    );
    bowl.position.y = 16; sc.add(bowl);
    // tom chetida yorug' chiziq
    var rimTop = new THREE.Mesh(new THREE.CylinderGeometry(70.5, 70.5, .8, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x15305c, side: THREE.BackSide }));
    rimTop.position.y = 33.5; sc.add(rimTop);

    // reklama taxtasi
    var ads = canvasTex(512, 32, function (g, w, h) {
      g.fillStyle = '#0b1b3a'; g.fillRect(0, 0, w, h);
      var N = ['UZ SPORT', 'TURBO ENERGY', 'SUPER GOL', 'MEGA CUP'];
      g.font = 'bold 20px Arial'; g.fillStyle = '#ffd24d';
      for (var i = 0; i < 4; i++) g.fillText(N[i], 12 + i * 128, 23);
    }, 6, 1);
    var board = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 1.5, 64, 1, true), new THREE.MeshBasicMaterial({ map: ads, side: THREE.BackSide }));
    board.position.y = .75; sc.add(board);

    // projektorlar
    var gt = glowTex();
    [[-50, 45], [50, 45], [-62, -10], [62, -10], [-34, -52], [34, -52]].forEach(function (p) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
      sp.position.set(p[0], 38, p[1]); sp.scale.set(26, 26, 1); sc.add(sp);
      var pan = new THREE.Mesh(new THREE.PlaneGeometry(9, 4), new THREE.MeshBasicMaterial({ color: 0xfffbe8, fog: false }));
      pan.position.set(p[0] * .96, 36, p[1] * .96); pan.lookAt(0, 8, 0); sc.add(pan);
    });
    // darvoza (orqada)
    var post = new THREE.MeshStandardMaterial({ color: 0xffffff });
    var gx = new THREE.Group();
    [[-3.6, 1.2], [3.6, 1.2]].forEach(function (q) { var m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.4, 8), post); m.position.set(q[0], q[1], 0); gx.add(m); });
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 7.3, 8), post); bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.4, 0); gx.add(bar);
    var net = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .12, side: THREE.DoubleSide }));
    net.position.set(0, 1.2, -1.4); gx.add(net);
    gx.position.set(0, 0, -44); sc.add(gx);
  }
  function initStage() {
    if (S.ready) return true;
    if (typeof THREE === 'undefined' || typeof createPlayer !== 'function') return false;
    var home = document.getElementById('home'); if (!home) return false;
    var box = document.createElement('div'); box.id = 'menuStage'; home.insertBefore(box, home.firstChild);
    try {
      S.renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch (e) { box.remove(); return false; }
    S.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    box.appendChild(S.renderer.domElement);
    S.scene = new THREE.Scene();
    buildWorld(S.scene);
    S.camera = new THREE.PerspectiveCamera(32, 2, .1, 300);
    S.ray = new THREE.Raycaster();
    // to'p
    var ball = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }));
    ball.position.set(.85, .22, .7); S.scene.add(ball); S.ball = ball;
    function resize() {
      var w = box.clientWidth || window.innerWidth, h = box.clientHeight || window.innerHeight;
      S.renderer.setSize(w, h, true);
      S.camera.aspect = w / h; S.camera.updateProjectionMatrix();
    }
    resize(); window.addEventListener('resize', resize); window.addEventListener('orientationchange', function () { setTimeout(resize, 300); });
    S.resize = resize;
    S.renderer.domElement.addEventListener('pointerdown', onTap);
    S.ready = true;
    return true;
  }
  function buildFigure(p) {
    if (!S.ready) return;
    if (S.fig) { S.scene.remove(S.fig); S.fig = null; }
    var old = scene, tmp = new THREE.Scene();
    scene = tmp;
    var g;
    try { g = createPlayer(0, 0, styleOf(full(p))); } finally { scene = old; }
    tmp.remove(g);
    g.position.set(S.fx, 0, 0); g.rotation.y = Math.PI;
    S.scene.add(g); S.fig = g;
  }
  function ovOn() { var o = document.getElementById('cpOverlay'); return !!(o && o.classList.contains('on')); }
  function onTap(ev) {
    if (ovOn()) return;
    if (!S.fig || !getPlayer()) return;
    var r = S.renderer.domElement.getBoundingClientRect();
    var nx = ((ev.clientX - r.left) / r.width) * 2 - 1, ny = -((ev.clientY - r.top) / r.height) * 2 + 1;
    S.ray.setFromCamera({ x: nx, y: ny }, S.camera);
    var hit = S.ray.intersectObject(S.fig, true).length > 0 || Math.abs(nx) < .2;
    if (hit) openModes();
  }
  function openModes() {
    try { if (typeof window.goLandscape === 'function') window.goLandscape(); } catch (e) { }
    if (typeof show === 'function') show('modes');
  }
  function loop(now) {
    if (!S.running) return;
    S.raf = requestAnimationFrame(loop);
    var t = now / 1000, dt = Math.min(.05, t - (S.last || t)); S.last = t; S.t += dt;
    var cam = S.camera, ov = ovOn();
    S.tfx = ov ? 2.1 : 0;
    S.fx += (S.tfx - S.fx) * Math.min(1, dt * 4);
    cam.position.set(Math.sin(S.t * .25) * .6, 1.5, 8.6);
    cam.lookAt(ov ? .8 : 0, 1.05, 0);
    var g = S.fig;
    if (g) {
      var u = g.userData;
      g.position.x = S.fx;
      g.rotation.y = Math.PI + Math.sin(S.t * .6) * (ov ? .55 : .3);
      var br = Math.sin(S.t * 2) * .03;
      if (u.armL) { u.armL.rotation.set(br, 0, .12 + br); u.armR.rotation.set(-br, 0, -.12 - br); }
      if (u.upper) u.upper.rotation.x = br * .4;
      if (u.headG) u.headG.rotation.y = Math.sin(S.t * .5) * .15;
    }
    S.renderer.render(S.scene, cam);
  }
  function startLoop() {
    if (!initStage()) return;
    if (!S.fig) buildFigure(getPlayer() || defaults());
    if (S.running) return;
    S.running = true; S.last = 0; S.resize();
    S.raf = requestAnimationFrame(loop);
  }
  function stopLoop() { S.running = false; cancelAnimationFrame(S.raf); }

  /* ---------------- MENYU KARTASI ---------------- */
  function renderCard() {
    var home = document.getElementById('home'); if (!home) return;
    ['mpCardBox', 'mpHintBox', 'mpEditBtn'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    var p = getPlayer(); if (!p) return;
    p = full(p);
    var c = document.createElement('div'); c.className = 'mpCard'; c.id = 'mpCardBox';
    var nm = document.createElement('b'); nm.textContent = p.name;
    c.appendChild(nm);
    var row = document.createElement('div'); row.className = 'row';
    row.innerHTML = '<span class="pos">' + p.position + '</span><span class="ovr">OVR <em>' + (p.ovr || 70) + '</em></span>';
    c.appendChild(row);
    home.appendChild(c);
    var h = document.createElement('div'); h.className = 'mpHint'; h.id = 'mpHintBox'; h.textContent = '👆 FUTBOLCHINI BOSING';
    home.appendChild(h);
    var e = document.createElement('button'); e.className = 'mpEdit'; e.id = 'mpEditBtn'; e.type = 'button'; e.textContent = '✏️';
    e.onclick = function () { openCreate(true); };
    home.appendChild(e);
  }
  function toast(t) {
    var d = document.getElementById('cpToast');
    if (!d) { d = document.createElement('div'); d.id = 'cpToast'; document.body.appendChild(d); }
    d.textContent = t; d.style.display = 'block'; setTimeout(function () { d.style.display = 'none'; }, 2500);
  }

  /* ---------------- YARATISH OYNASI ---------------- */
  var cur = defaults(), editing = false;
  function swatches(arr, key, rowId) {
    var row = document.getElementById(rowId); row.innerHTML = '';
    arr.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cpSw' + (cur[key] === c ? ' on' : '');
      b.style.background = hex(c);
      b.onclick = function () { cur[key] = c; swatches(arr, key, rowId); preview(); };
      row.appendChild(b);
    });
  }
  function chips() {
    var row = document.getElementById('cpPos'); row.innerHTML = '';
    POS.forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cpChip' + (cur.position === p[0] ? ' on' : ''); b.textContent = p[0]; b.title = p[1];
      b.onclick = function () { cur.position = p[0]; chips(); document.getElementById('cpPosName').textContent = p[1]; };
      row.appendChild(b);
    });
    document.getElementById('cpPosName').textContent = (POS.filter(function (p) { return p[0] === cur.position; })[0] || [0, ''])[1];
    var hr = document.getElementById('cpHair'); hr.innerHTML = '';
    for (var i = 0; i < NHAIR; i++) (function (i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cpChip' + (cur.hairStyle === i ? ' on' : ''); b.textContent = (i + 1);
      b.onclick = function () { cur.hairStyle = i; chips(); preview(); };
      hr.appendChild(b);
    })(i);
  }
  function preview() { buildFigure(cur); }
  function buildOverlay() {
    if (document.getElementById('cpOverlay')) return;
    var o = document.createElement('div'); o.id = 'cpOverlay';
    o.innerHTML =
      '<div id="cpPanel">' +
      '<h1>FUTBOLCHINGNI YARAT</h1><p>O‘zingning futbolchingni yarat — u bosh menyuda turadi va maydonga tushadi.</p>' +
      '<label>ISMI</label><input id="cpName" type="text" maxlength="18" placeholder="Futbolchi ismi" autocomplete="off">' +
      '<label>POZITSIYASI — <span id="cpPosName"></span></label><div class="cpRow" id="cpPos"></div>' +
      '<label>TERI RANGI</label><div class="cpRow" id="cpSkin"></div>' +
      '<label>SOCH TURI</label><div class="cpRow" id="cpHair"></div>' +
      '<label>SOCH RANGI</label><div class="cpRow" id="cpHairC"></div>' +
      '<label>FORMA RANGI</label><div class="cpRow" id="cpKit"></div>' +
      '<label>BUTSA RANGI</label><div class="cpRow" id="cpBoot"></div>' +
      '<label>FORMA RAQAMI (1–99)</label><input id="cpNum" type="number" min="1" max="99" value="10">' +
      '<div class="cpBtns"><button id="cpCancel" type="button">BEKOR</button><button id="cpSave" type="button">FUTBOLCHINI SAQLASH</button></div>' +
      '</div>';
    document.body.appendChild(o);
    document.getElementById('cpNum').oninput = function () {
      var v = parseInt(this.value, 10); if (v >= 1 && v <= 99) { cur.num = v; preview(); }
    };
    document.getElementById('cpCancel').onclick = function () { closeCreate(); };
    document.getElementById('cpSave').onclick = save;
  }
  function openCreate(edit) {
    buildOverlay();
    editing = !!edit;
    cur = full(edit ? getPlayer() : null);
    document.getElementById('cpName').value = cur.name || '';
    document.getElementById('cpNum').value = cur.num;
    document.getElementById('cpCancel').style.display = (edit ? '' : 'none');
    chips();
    swatches(SKINS, 'skin', 'cpSkin'); swatches(HAIRS, 'hair', 'cpHairC'); swatches(KITS, 'kit', 'cpKit'); swatches(BOOTS, 'boot', 'cpBoot');
    document.getElementById('cpOverlay').classList.add('on');
    var hb = document.getElementById('mpHintBox'); if (hb) hb.style.display = 'none';
    startLoop(); preview();
  }
  function closeCreate() {
    var o = document.getElementById('cpOverlay'); if (o) o.classList.remove('on');
    var hb = document.getElementById('mpHintBox'); if (hb) hb.style.display = '';
    var p = getPlayer(); buildFigure(p || defaults());
  }
  function save() {
    var name = document.getElementById('cpName').value.trim();
    if (!name) { alert('Futbolchi ismini yozing!'); return; }
    cur.name = name;
    var old = getPlayer();
    cur.createdAt = (old && old.createdAt) || Date.now();
    localStorage.setItem(KEY, JSON.stringify(cur));
    closeCreate(); renderCard();
    toast('✅ ' + name + ' yaratildi! Uni bosing — o‘yin rejimlari ochiladi');
    if (typeof window.showMenuPlayer === 'function') { try { window.showMenuPlayer(); } catch (e) { } }
  }

  /* ---------------- ISHGA TUSHIRISH ---------------- */
  function homeActive() { var h = document.getElementById('home'); return h && h.classList.contains('active'); }
  function sync() { if (homeActive()) startLoop(); else stopLoop(); }

  function setup() {
    var playButton = document.querySelector('#home .playMain');
    if (playButton) {
      playButton.onclick = function () {
        try { if (typeof window.goLandscape === 'function') window.goLandscape(); } catch (e) { }
        if (getPlayer()) openModes(); else openCreate(false);
      };
    }
    renderCard();
    sync();
    var home = document.getElementById('home');
    if (home) new MutationObserver(sync).observe(home, { attributes: true, attributeFilter: ['class'] });
    if (!getPlayer()) setTimeout(function () { if (!getPlayer() && homeActive()) openCreate(false); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();

  window.getCreatedPlayer = getPlayer;
  window.showMenuPlayer = function () { renderCard(); if (S.ready) buildFigure(getPlayer()); };
  window.FOMenu = { openCreate: openCreate, openModes: openModes };
})();
