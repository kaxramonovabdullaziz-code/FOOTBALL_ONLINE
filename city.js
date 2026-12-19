// ===== city.js — stadion tomi (qobiq), maydoncha, yo'llar va tungi shahar =====
// Eslatma: bu fayl stadium.js va game.js DAN KEYIN ulanadi.

let CITY_WIN_TEX = null;

function cityRand(seed) {
  let s = seed >>> 0;
  return function () {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Deraza tekstura (yonib turgan oynalar)
function cityWinTex() {
  if (CITY_WIN_TEX) return CITY_WIN_TEX;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#10151f'; g.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 4; r++) {
    for (let q = 0; q < 4; q++) {
      const lit = Math.random() < .5;
      g.fillStyle = lit ? (Math.random() < .5 ? '#ffd98a' : '#ffeec0') : '#1c2536';
      g.fillRect(q * 32 + 8, r * 32 + 8, 16, 16);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  CITY_WIN_TEX = t;
  return t;
}

// Yumaloq burchakli to'rtburchak chizish
function cityRR(p, hx, hz, r) {
  p.moveTo(-hx + r, -hz);
  p.lineTo(hx - r, -hz);
  p.quadraticCurveTo(hx, -hz, hx, -hz + r);
  p.lineTo(hx, hz - r);
  p.quadraticCurveTo(hx, hz, hx - r, hz);
  p.lineTo(-hx + r, hz);
  p.quadraticCurveTo(-hx, hz, -hx, hz - r);
  p.lineTo(-hx, -hz + r);
  p.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
}

// Halqa (ichi bo'sh yumaloq to'rtburchak). h=0 bo'lsa yassi, h>0 bo'lsa balandlikka cho'ziladi
function cityRing(parent, ox, oz, or, ix, iz, ir, h, y, color) {
  const sh = new THREE.Shape();
  cityRR(sh, ox, oz, or);
  const hole = new THREE.Path();
  cityRR(hole, ix, iz, ir);
  sh.holes.push(hole);
  let geo;
  if (h > 0) geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 10 });
  else geo = new THREE.ShapeGeometry(sh, 10);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: color }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  parent.add(m);
  return m;
}

// Yarqiragan yozuv teksturasi
function cityText(txt, w, h, font, col, glow, blur) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = glow;
  g.shadowBlur = blur;
  g.fillStyle = col;
  g.fillText(txt, w / 2, h / 2);
  g.fillText(txt, w / 2, h / 2);
  return new THREE.CanvasTexture(c);
}
function cityTextMat(t) {
  return new THREE.MeshBasicMaterial({
    map: t, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
  });
}

// ---------- STADION QOBIG'I (tom + fasad) ----------
function cityShell(parent) {
  const OX = 82, OZ = 102, OR = 26, H = 33.4;

  // Fasad (shisha devor)
  cityRing(parent, OX, OZ, OR, OX - 1.4, OZ - 1.4, OR - 1.4, H, 0, 0x1a2b4a);
  // Yorug' belbog'lar
  [5, 11, 17, 23, 29].forEach(y => {
    cityRing(parent, OX + .12, OZ + .12, OR + .12, OX - .3, OZ - .3, OR - .3, .5, y, 0x8fd3ff);
  });
  // Tom (o'rtasi ochiq)
  cityRing(parent, OX, OZ, OR, 38, 58, 10, 1.2, H, 0x2f6a8c);
  // Tom hoshiyalari (tashqi va ichki)
  cityRing(parent, OX, OZ, OR, OX - 2, OZ - 2, OR - 2, .8, H + 1.2, 0xcfd9e8);
  cityRing(parent, 42, 62, 12, 38, 58, 10, .8, H + 1.2, 0xcfd9e8);

  // Tomdagi yarqiragan yozuv
  const tx = cityText('REAL MADRID', 1024, 256, 'bold 120px Arial', '#d8f6ff', '#38c8ff', 30);
  [[-61, -Math.PI / 2], [61, Math.PI / 2]].forEach(a => {
    const g = new THREE.PlaneGeometry(64, 16);
    g.rotateX(-Math.PI / 2);
    g.rotateY(a[1]);
    const m = new THREE.Mesh(g, cityTextMat(tx));
    m.position.set(a[0], H + 1.35, 0);
    parent.add(m);
  });

  // Fasaddagi yozuv
  const ft = cityText('ESTADIO SANTIAGO BERNAB\u00c9U', 1024, 128, 'bold 64px Arial', '#ffffff', '#7fb8ff', 10);
  [[OZ + .6, 0], [-OZ - .6, Math.PI]].forEach(a => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 5.75), cityTextMat(ft));
    m.position.set(0, 9, a[0]);
    m.rotation.y = a[1];
    parent.add(m);
  });
}

// ---------- BINOLAR (hammasi bitta geometriya) ----------
function cityBuildings(parent) {
  const rnd = cityRand(20261219);
  const P = [], U = [], C = [];

  function addBox(x, z, w, h, d, k) {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    g.translate(x, h / 2, z);
    const p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      P.push(p.getX(i), p.getY(i), p.getZ(i));
      const face = Math.floor(i / 6);
      if (face === 2 || face === 3) {
        U.push(.01, .01); // tom va pol: oynasiz
      } else {
        const hs = (face < 2) ? d : w;
        U.push(u.getX(i) * hs / 8, u.getY(i) * h / 12.8);
      }
      C.push(k, k, k);
    }
    g.dispose();
  }

  for (let i = -7; i <= 6; i++) {
    for (let j = -7; j <= 7; j++) {
      const cx = i * 44, cz = j * 44;
      if (Math.abs(cx) < 140 && Math.abs(cz) < 160) continue; // stadion atrofi bo'sh
      const dist = Math.max(Math.abs(cx), Math.abs(cz) * .85);
      for (let a = 0; a < 2; a++) {
        for (let b = 0; b < 2; b++) {
          if (rnd() < .15) continue; // ba'zi joylar bo'sh (bog')
          const w = 9 + rnd() * 5, d = 9 + rnd() * 5;
          const px = cx + (a ? 8 : -8) + (rnd() - .5) * 2;
          const pz = cz + (b ? 8 : -8) + (rnd() - .5) * 2;
          const h = 9 + rnd() * 14 + Math.max(0, dist - 150) * .09;
          addBox(px, pz, w, h, d, .6 + rnd() * .4);
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  parent.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cityWinTex(), vertexColors: true })));
}

// ---------- YO'LLAR VA KO'CHA CHIROQLARI ----------
function cityRoads(parent) {
  const P = [], L = [];
  const R = 300, Y = .15, HW = 6;

  function quad(x1, z1, x2, z2) {
    P.push(x1, Y, z1, x1, Y, z2, x2, Y, z2, x1, Y, z1, x2, Y, z2, x2, Y, z1);
  }
  function roadV(x, z1, z2) {
    quad(x - HW, z1, x + HW, z2);
    for (let z = z1; z <= z2; z += 14) L.push(x - HW - .5, 2.6, z, x + HW + .5, 2.6, z);
  }
  function roadH(z, x1, x2) {
    quad(x1, z - HW, x2, z + HW);
    for (let x = x1; x <= x2; x += 14) L.push(x, 2.6, z - HW - .5, x, 2.6, z + HW + .5);
  }

  for (let k = -7; k <= 6; k++) {
    const v = (k + .5) * 44;
    if (Math.abs(v) < 130) { roadV(v, 138, R); roadV(v, -R, -138); }
    else roadV(v, -R, R);
    if (Math.abs(v) < 150) { roadH(v, 120, R); roadH(v, -R, -120); }
    else roadH(v, -R, R);
  }

  // Yo'llar
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  parent.add(new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0x151a24, side: THREE.DoubleSide })));

  // Maydoncha atrofidagi chiroqlar
  for (let t = -100; t <= 100; t += 11) { L.push(t, 2.2, 130, t, 2.2, -130); }
  for (let t = -120; t <= 120; t += 11) { L.push(110, 2.2, t, -110, 2.2, t); }

  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
  parent.add(new THREE.Points(lg, new THREE.PointsMaterial({
    color: 0xffc878, size: 2.6, sizeAttenuation: true, transparent: true, opacity: .95, depthWrite: false
  })));
}

// ---------- DARAXTLAR ----------
function cityTrees(parent) {
  const pos = [];
  for (let z = -82; z <= 82; z += 9) { pos.push([-103, z], [103, z]); }
  for (let x = -62; x <= 62; x += 9) { pos.push([x, -123], [x, 123]); }

  const crown = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(2.4, 0),
    new THREE.MeshBasicMaterial({ color: 0x1d5a33 }), pos.length);
  const trunk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(.35, .45, 3.2, 6),
    new THREE.MeshBasicMaterial({ color: 0x4a3524 }), pos.length);
  const m = new THREE.Matrix4();
  pos.forEach((p, i) => {
    const x = p[0] + Math.sin(i * 7) * 1.2, z = p[1] + Math.cos(i * 5) * 1.2;
    m.makeTranslation(x, 4.2 + Math.sin(i * 3) * .6, z);
    crown.setMatrixAt(i, m);
    m.makeTranslation(x, 1.6, z);
    trunk.setMatrixAt(i, m);
  });
  parent.add(crown);
  parent.add(trunk);
}

// ---------- BUTUN SHAHAR ----------
function buildCity() {
  const city = new THREE.Group();
  scene.add(city);

  // Yer
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ color: 0x0b0f17 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.3;
  city.add(ground);

  // Yoritilgan maydoncha va aylana yo'l
  cityRing(city, 108, 128, 40, 82, 102, 26, 0, .15, 0x3b6f9a);
  cityRing(city, 122, 142, 46, 108, 128, 40, 0, .15, 0x14181f);

  cityShell(city);
  cityRoads(city);
  cityBuildings(city);
  cityTrees(city);
}

// ---------- ULASH: buildStadium oxirida shahar chiqadi, oldindan ko'rish kamerasi yangilanadi ----------
(function () {
  const orig = window.buildStadium;
  if (typeof orig === 'function') {
    window.buildStadium = function () {
      orig.apply(this, arguments);
      try { buildCity(); } catch (e) { console.error('city:', e); }
    };
  }
  window.previewCam = function () {
    camera.position.set(-150, 135, 170);
    camera.lookAt(0, 10, 0);
  };
})();
