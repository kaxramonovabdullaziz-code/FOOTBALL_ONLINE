/* ============================================================
   tifo.js — uy jamoasi muxlislarining ulkan baneri (tifo).
   1) Agar tifo_KLUB_NOMI_1.jpg (1..4) rasmlari yuklangan bo'lsa, shular chiqadi.
      Masalan: tifo_REAL_MADRID_1.jpg
   2) Aks holda o'yin klub rangida qo'rqinchli baner chizadi.
   stadium.js ga tegmaydi: buildStadium() ni o'rab oladi.
   ============================================================ */

const TIFO_SLOGANS = {
  'REAL MADRID': 'HALA MADRID',
  'BARCELONA': 'MES QUE UN CLUB',
  'LIVERPOOL': 'YOU’LL NEVER WALK ALONE',
  'MANCHESTER UNITED': 'GLORY GLORY',
  'MANCHESTER CITY': 'BLUE MOON RISING',
  'ARSENAL': 'NORTH LONDON FOREVER',
  'CHELSEA': 'KEEP THE BLUE FLAG FLYING',
  'ATLETICO MADRID': 'AUPA ATLETI',
  'JUVENTUS': 'FINO ALLA FINE',
  'MILAN': 'FORZA MILAN',
  'INTER': 'FORZA INTER',
  'BAYERN': 'MIA SAN MIA',
  'PSG': 'ICI C’EST PARIS'
};

function tifoHex(c) {
  return '#' + ('000000' + c.toString(16)).slice(-6);
}

function tifoMix(c, t) {
  // c ni qora tomonga t (0..1) ga suradi
  const r = ((c >> 16) & 255) * (1 - t), g = ((c >> 8) & 255) * (1 - t), b = (c & 255) * (1 - t);
  return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
}

function tifoBolt(g, x, y, len, w) {
  g.beginPath();
  g.moveTo(x, y);
  let cx = x, cy = y;
  const steps = 9;
  for (let i = 0; i < steps; i++) {
    cx += (Math.random() - 0.5) * len * 0.35;
    cy += len / steps;
    g.lineTo(cx, cy);
  }
  g.lineWidth = w;
  g.stroke();
}

function tifoDraw(g, W, H, team, logoImg) {
  let col = (typeof TEAM_COLORS !== 'undefined' && TEAM_COLORS[team]) || 0x2a4bd8;
  if (col === 0xf4f4f4 || col === 0xffffff) col = 0x2b3f8f;
  const bright = tifoHex(col);

  // fon: klub rangidagi bo'ron
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, tifoMix(col, 0.35));
  bg.addColorStop(0.55, tifoMix(col, 0.7));
  bg.addColorStop(1, '#050508');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // chaqmoqlar
  g.shadowColor = '#bcd6ff';
  g.shadowBlur = 18;
  g.strokeStyle = 'rgba(220,235,255,.85)';
  for (let i = 0; i < 5; i++) tifoBolt(g, W * (0.08 + i * 0.21) + Math.random() * 40, 0, H * 0.55, 3 + Math.random() * 3);
  g.shadowBlur = 0;

  // qo'rqinchli kapyushonli siluet
  g.fillStyle = 'rgba(6,6,10,.94)';
  g.beginPath();
  g.moveTo(W * 0.5, H * 0.04);
  g.bezierCurveTo(W * 0.66, H * 0.06, W * 0.72, H * 0.38, W * 0.84, H * 0.78);
  g.lineTo(W * 0.84, H * 0.9);
  g.lineTo(W * 0.16, H * 0.9);
  g.lineTo(W * 0.16, H * 0.78);
  g.bezierCurveTo(W * 0.28, H * 0.38, W * 0.34, H * 0.06, W * 0.5, H * 0.04);
  g.closePath();
  g.fill();
  // yuz bo'shlig'i
  g.fillStyle = '#000';
  g.beginPath();
  g.ellipse(W * 0.5, H * 0.34, W * 0.1, H * 0.2, 0, 0, Math.PI * 2);
  g.fill();
  // yonib turgan ko'zlar
  g.shadowColor = '#ffffff';
  g.shadowBlur = 22;
  g.fillStyle = '#ffffff';
  [-1, 1].forEach(s => {
    g.beginPath();
    g.moveTo(W * 0.5 + s * W * 0.03, H * 0.31);
    g.lineTo(W * 0.5 + s * W * 0.075, H * 0.27);
    g.lineTo(W * 0.5 + s * W * 0.07, H * 0.33);
    g.closePath();
    g.fill();
  });
  g.shadowBlur = 0;

  // ko'krakdagi gerb
  const cx = W * 0.5, cy = H * 0.68, R = H * 0.19;
  g.shadowColor = bright;
  g.shadowBlur = 40;
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.beginPath(); g.arc(cx, cy, R * 1.15, 0, Math.PI * 2); g.fill();
  g.shadowBlur = 0;
  if (logoImg && logoImg.complete && logoImg.naturalWidth) {
    const k = Math.min((R * 2) / logoImg.naturalWidth, (R * 2) / logoImg.naturalHeight);
    const lw = logoImg.naturalWidth * k, lh = logoImg.naturalHeight * k;
    g.drawImage(logoImg, cx - lw / 2, cy - lh / 2, lw, lh);
  } else {
    g.fillStyle = bright;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.font = 'bold ' + (R * 0.9) + 'px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(team.charAt(0), cx, cy + 4);
  }

  // qonli panja izlari
  g.strokeStyle = 'rgba(190,20,20,.85)';
  g.lineWidth = 10;
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(W * 0.06 + i * 26, H * 0.12);
    g.quadraticCurveTo(W * 0.1 + i * 26, H * 0.3, W * 0.07 + i * 30, H * 0.55);
    g.stroke();
    g.beginPath();
    g.moveTo(W * 0.94 - i * 26, H * 0.12);
    g.quadraticCurveTo(W * 0.9 - i * 26, H * 0.3, W * 0.93 - i * 30, H * 0.55);
    g.stroke();
  }

  // shior (tepada) va klub nomi (pastda lenta)
  const slogan = TIFO_SLOGANS[team] || 'BU BIZNING UY';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + (H * 0.095) + 'px Arial';
  g.lineWidth = 8;
  g.strokeStyle = '#000';
  g.strokeText(slogan, W * 0.5, H * 0.09);
  g.fillStyle = '#ffffff';
  g.fillText(slogan, W * 0.5, H * 0.09);

  g.fillStyle = bright;
  g.fillRect(0, H * 0.9, W, H * 0.1);
  g.fillStyle = '#ffffff';
  g.font = 'bold ' + (H * 0.075) + 'px Arial';
  g.fillText(team + '  •  BU BIZNING UY  •  ' + team, W * 0.5, H * 0.95);
}

function tifoDrawImage(g, W, H, img) {
  // "cover": rasm banerni to'liq to'ldiradi (o'rtasidan kesiladi)
  const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
}

function tifoAdd() {
  if (typeof scene === 'undefined' || !scene) return;
  const team = (typeof selectedTeam === 'string' && selectedTeam) ? selectedTeam.toUpperCase() : '';
  if (!team) return;

  const W = 1024, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  tifoDraw(g, W, H, team, null);

  const tex = new THREE.CanvasTexture(cv);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;

  // gerbni yuklab, banerni qayta chizamiz
  const logoUrl = (typeof clubLogoUrl === 'function') ? clubLogoUrl(team) : null;
  let customOn = false;
  if (logoUrl) {
    const li = new Image();
    li.onload = () => {
      if (customOn) return;
      tifoDraw(g, W, H, team, li);
      tex.needsUpdate = true;
    };
    li.src = logoUrl;
  }

  // o'zingiz yuklagan tifo rasmlari: tifo_REAL_MADRID_1.jpg ... _4.jpg
  const base = 'tifo_' + team.replace(/[^A-Z0-9]+/g, '_');
  const found = [];
  for (let i = 1; i <= 4; i++) {
    const im = new Image();
    im.onload = () => { found.push(im); };
    im.src = base + '_' + i + '.jpg';
  }
  setTimeout(() => {
    if (!found.length) return;
    const pick = found[Math.floor(Math.random() * found.length)];
    customOn = true;
    tifoDrawImage(g, W, H, pick);
    tex.needsUpdate = true;
  }, 1800);

  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });

  // asosiy tribunalar: (46,0) — kamera qarshisidagi; (0,66) va (0,-66) — darvoza orqasi
  const spots = [
  { x: 46, z: 0, w: 46, h: 23 },
  { x: -46, z: 0, w: 46, h: 23 },
  { x: 0, z: 66, w: 34, h: 17 },
  { x: 0, z: -66, w: 34, h: 17 }
];
  const D = 12, Hh = 13;
  const sa = Math.atan2(D, Hh);

  spots.forEach(sp => {
    const stand = scene.children.find(o => o.isGroup &&
      Math.abs(o.position.x - sp.x) < 0.1 && Math.abs(o.position.z - sp.z) < 0.1);
    if (!stand) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.h), mat);
    m.rotation.x = -sa;
    m.position.set(0, 18.5 + Math.sin(sa) * 0.45, -22 + Math.cos(sa) * 0.45);
    stand.add(m);
  });
}

(function () {
  const origBuild = window.buildStadium;
  window.buildStadium = function () {
    origBuild();
    try { tifoAdd(); } catch (e) { console.log('tifo xato', e); }
  };
})();
