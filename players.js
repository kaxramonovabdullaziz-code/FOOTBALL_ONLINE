// ===== players.js — futbolchi modeli =====
// Eslatma: bu fayl three.js dan KEYIN ulanadi.

let matCache = {}, geoCache = {}, texCache = {};
function resetPlayerCaches() {
  matCache = {}; geoCache = {}; texCache = {};
}

function mat(c, r) {
  const k = c + '_' + (r || .75);
  return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r || .75 }));
}
function geo(k, f) { return geoCache[k] || (geoCache[k] = f()); }
function lum(c) {
  return (((c >> 16) & 255) * 299 + ((c >> 8) & 255) * 587 + (c & 255) * 114) / 255000;
}
function darken(c, f) {
  return (Math.floor(((c >> 16) & 255) * f) << 16) | (Math.floor(((c >> 8) & 255) * f) << 8) | Math.floor((c & 255) * f);
}

function numMat(n, col) {
  const k = n + '_' + col;
  if (texCache[k]) return texCache[k];
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const g = cv.getContext && cv.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 64, 64);
  g.fillStyle = '#' + ('000000' + col.toString(16)).slice(-6);
  g.font = 'bold 46px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(n), 32, 36);
  const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true });
  texCache[k] = m;
  return m;
}

function stripeMat(c1, c2, pat) {
  const k = 'st_' + c1 + '_' + c2 + '_' + pat;
  if (matCache[k]) return matCache[k];
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 64;
  const g = cv.getContext('2d');
  const h6 = c => '#' + ('000000' + c.toString(16)).slice(-6);
  g.fillStyle = h6(c1); g.fillRect(0, 0, 128, 64);
  g.fillStyle = h6(c2);
  if (pat === 'v') { for (let i = 0; i < 128; i += 32) g.fillRect(i, 0, 16, 64); }
  else { for (let j = 0; j < 64; j += 16) g.fillRect(0, j, 128, 8); }
  return matCache[k] = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cv), roughness: .75 });
}

function nameMat(txt, col) {
  const k = 'nm_' + txt + '_' + col;
  if (texCache[k]) return texCache[k];
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 48;
  const g = cv.getContext('2d');
  g.fillStyle = '#' + ('000000' + col.toString(16)).slice(-6);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 34;
  g.font = 'bold ' + fs + 'px Arial';
  while (g.measureText(txt).width > 240 && fs > 12) { fs -= 2; g.font = 'bold ' + fs + 'px Arial'; }
  g.fillText(txt, 128, 26);
  return texCache[k] = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true });
}

function addName(g, txt) {
  const u = g.userData;
  if (!u.upper || !txt) return;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.95, .18), nameMat(txt.toUpperCase(), u.numColor));
  m.position.set(0, 1.22, .33);
  u.upper.add(m);
}

const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28 });

// ---------- BITTA FUTBOLCHI ----------
function player(x, z, o) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const kit = mat(o.kit), acc = mat(o.accent, .6), skin = mat(o.skin, .8), hair = mat(o.hair, .9);
  const shorts = mat(o.shorts), socks = mat(o.socks), boot = mat(o.boot, .4);
  function add(par, g, m, px, py, pz) {
    const me = new THREE.Mesh(g, m);
    me.position.set(px, py, pz);
    par.add(me);
    return me;
  }

  // Yuqori tana (belda egiladi)
  const upper = new THREE.Group();
  upper.position.set(0, 1.4, 0);
  group.add(upper);

  const tkit = o.stripe ? stripeMat(o.kit, o.stripe, o.pattern || 'v') : kit;
  const slv = o.sleeve ? mat(o.sleeve) : kit;
  const torso = add(upper, geo('torso', () => new THREE.CylinderGeometry(.56, .47, 1.3, 16)), tkit, 0, .8, 0);
  torso.scale.z = .62;
  const sh = add(upper, geo('shoulders', () => new THREE.SphereGeometry(.6, 16, 10)), tkit, 0, 1.38, 0);
  sh.scale.set(1.05, .42, .62);
  const collar = add(upper, geo('collar', () => new THREE.TorusGeometry(.2, .05, 8, 16)), acc, 0, 1.55, -.02);
  collar.rotation.x = Math.PI / 2;
  add(upper, geo('neck', () => new THREE.CylinderGeometry(.16, .19, .3, 10)), skin, 0, 1.62, 0);
  const head = add(upper, geo('head', () => new THREE.SphereGeometry(.38, 16, 14)), skin, 0, 2.04, 0);
  head.scale.y = 1.08;
  const hs = o.hairStyle || 0;
  if (hs === 1) {
    add(upper, geo('hair1', () => new THREE.SphereGeometry(.395, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.7)), hair, 0, 2.11, .02);
  } else if (hs === 2) {
    const af = add(upper, geo('hair2', () => new THREE.SphereGeometry(.47, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2)), hair, 0, 2.1, .1);
    af.scale.set(1, .9, 1);
  } else {
    add(upper, geo('hair', () => new THREE.SphereGeometry(.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)), hair, 0, 2.12, .02);
    if (hs === 3) add(upper, geo('mohawk', () => new THREE.BoxGeometry(.12, .22, .55)), hair, 0, 2.55, .02);
    if (hs === 4) {
      add(upper, geo('bun', () => new THREE.SphereGeometry(.13, 10, 8)), hair, 0, 2.58, .14);
      const hb = add(upper, geo('band', () => new THREE.TorusGeometry(.39, .035, 6, 18)), acc, 0, 2.2, 0);
      hb.rotation.x = Math.PI / 2;
    }
  }
  const eyeM = mat(0x111111, .4);
  [-1, 1].forEach(sd => { add(upper, geo('eye', () => new THREE.SphereGeometry(.045, 8, 8)), eyeM, .13 * sd, 2.04, -.345); });
  add(upper, geo('nose', () => new THREE.SphereGeometry(.05, 8, 8)), skin, 0, 1.97, -.375);
  [-1, 1].forEach(sd => { add(upper, geo('ear', () => new THREE.SphereGeometry(.07, 8, 8)), skin, .38 * sd, 2.02, 0); });
  const crest = add(upper, geo('crest', () => new THREE.CircleGeometry(.09, 10)), acc, -.27, 1.05, -.33);
  crest.rotation.y = Math.PI;
  const nm = numMat(o.num, o.numColor);
  if (nm) {
    add(upper, geo('numPlane', () => new THREE.PlaneGeometry(.62, .62)), nm, 0, .85, .34);
  }

  // Qo'llar (yelkadan aylanadi)
  function mkArm(side) {
    const g = new THREE.Group();
    g.position.set(.68 * side, 1.33, 0);
    upper.add(g);
    add(g, geo('sleeve', () => new THREE.CylinderGeometry(.17, .15, .42, 10)), slv, 0, -.2, 0);
    add(g, geo('cuff', () => new THREE.CylinderGeometry(.155, .155, .07, 10)), acc, 0, -.43, 0);
    add(g, geo('fore', () => new THREE.CylinderGeometry(.11, .095, .4, 10)), skin, 0, -.66, 0);
    add(g, geo('hand', () => new THREE.SphereGeometry(.11, 8, 8)), skin, 0, -.9, 0);
    if (o.glove) add(g, geo('glove', () => new THREE.SphereGeometry(.16, 8, 8)), mat(o.glove, .5), 0, -.93, 0);
    g.rotation.z = .1 * side;
    return g;
  }
  const armL = mkArm(-1), armR = mkArm(1);

  // Belbog' va shorti
  const pelvis = add(group, geo('pelvis', () => new THREE.CylinderGeometry(.5, .54, .5, 14)), shorts, 0, 1.38, 0);
  pelvis.scale.z = .72;
  const belt = add(group, geo('belt', () => new THREE.CylinderGeometry(.56, .56, .07, 14)), acc, 0, 1.6, 0);
  belt.scale.z = .72;

  // Oyoqlar (sondan aylanadi)
  function mkLeg(side) {
    const g = new THREE.Group();
    g.position.set(.27 * side, 1.2, 0);
    group.add(g);
    add(g, geo('shortLeg', () => new THREE.CylinderGeometry(.25, .23, .42, 12)), shorts, 0, -.2, 0);
    add(g, geo('skinLeg', () => new THREE.CylinderGeometry(.16, .14, .32, 10)), skin, 0, -.55, 0);
    add(g, geo('sock', () => new THREE.CylinderGeometry(.165, .18, .5, 10)), socks, 0, -.92, 0);
    add(g, geo('sockBand', () => new THREE.CylinderGeometry(.185, .185, .07, 10)), acc, 0, -.72, 0);
    add(g, geo('boot', () => new THREE.BoxGeometry(.3, .2, .58)), boot, 0, -1.08, -.1);
    return g;
  }
  const legL = mkLeg(-1), legR = mkLeg(1);

  // Yerdagi soya
  const blob = add(group, geo('blob', () => new THREE.CircleGeometry(.85, 16)), blobMat, 0, .04, 0);
  blob.rotation.x = -Math.PI / 2;

  group.userData = { legL: legL, legR: legR, armL: armL, armR: armR, upper: upper, kickT: 0, ph: 0, sw: 0, numColor: o.numColor };
  return group;
}

// ---------- KIYIM VA KO'RINISH ----------
const NUMS = [1, 2, 4, 5, 3, 7, 8, 10, 6, 9, 11];

function styleFor(i, team) {
  const gk = i === 0, isHome = team === 'home';
  const kit = gk ? (isHome ? 0x2fb34a : 0xf5a623) : (isHome ? homeColor : awayColor);
  let accent, shorts, socks, boot;
  if (gk) { accent = 0x111111; shorts = 0x1a1a1a; socks = 0x1a1a1a; boot = 0xd4ff00; }
  else {
    accent = isHome ? 0xc9a13a : (lum(kit) > .6 ? 0x1f1f1f : 0xffffff);
    shorts = lum(kit) > .7 ? 0xf0f0f0 : darken(kit, .7);
    socks = kit;
    boot = [0x111111, 0x111111, 0xffffff, 0xd4ff00, 0xff7a00][(i * 2 + (isHome ? 0 : 1)) % 5];
  }
  return {
    kit: kit, accent: accent, shorts: shorts, socks: socks, boot: boot,
    skin: [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0x6b4423][(i * 3 + (isHome ? 0 : 2)) % 5],
    hair: [0x111111, 0x2b1b10, 0x4a2f1b, 0x9c7a3c, 0x1a1a1a][(i * 2 + (isHome ? 1 : 3)) % 5],
    num: NUMS[i],
    numColor: lum(kit) > .55 ? 0x14161c : 0xffffff,
    stripe: (isHome && !gk && selectedTeam === 'BARCELONA') ? 0x004d98 : 0,
    pattern: 'v',
    sleeve: (isHome && !gk && selectedTeam === 'ARSENAL') ? 0xf4f4f4 : 0,
    glove: gk ? 0xd4ff00 : 0,
    hairStyle: (i * 3 + (isHome ? 1 : 2)) % 5
  };
}

function roleOf(i, f) { return ROLES[f][i]; }

// ---------- IKKALA JAMOA VA HAKAM ----------
function buildTeams() {
  resetPlayerCaches();

  homePlayers = [];
  awayPlayers = [];
  FORMS[formation].forEach((p, i) => {
    const g = player(p[0], p[1], styleFor(i, 'home'));
    g.rotation.y = Math.PI;
    Object.assign(g.userData, { team: 'home', idx: i, role: roleOf(i, formation), bx: p[0], bz: p[1], lock: 0 });
    homePlayers.push(g);
  });
  FORMS['4-4-2'].forEach((p, i) => {
    const g = player(p[0], -p[1], styleFor(i, 'away'));
    Object.assign(g.userData, { team: 'away', idx: i, role: roleOf(i, '4-4-2'), bx: p[0], bz: -p[1], lock: 0 });
    awayPlayers.push(g);
  });

  const lu = buildLineup(formation);
  homePlayers.forEach((g, i) => {
    g.userData.card = lu[i];
    g.userData.st = statsOf(lu[i]);
    try { addName(g, lu[i][0]); } catch (e) {}
  });
  homeAll = homePlayers.slice();
  awayAll = awayPlayers.slice();

  controlled = homePlayers[9];
  mark = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.4, 32),
    new THREE.MeshBasicMaterial({ color: 0xedc45c, side: THREE.DoubleSide })
  );
  mark.rotation.x = -Math.PI / 2;
  mark.position.y = .12;
  controlled.add(mark);

  // Hakam
  referee = player(0, 6, { kit: 0xf2e600, accent: 0x111111, skin: 0xe0ac69, hair: 0x2b1b10, shorts: 0x111111, socks: 0x111111, boot: 0x111111, num: '', numColor: 0x000000 });
  referee.userData.idx = 20;
}
