/* ==================================================
   BIGSTADIUM v1 — STADION KATTALASHTIRISH (tribunalar, tom va tashqi qobiq)
   - Tribunalar ~30% balandroq va ~20% chuqurroq (muhlislar ko'proq)
   - Stadion tomi va tashqi qobig'i (fasad, tom, yozuvlar) mos ravishda kattalashadi
   - Tribunalarning maydonga eng yaqin chekkasi o'zgarmaydi: maydon, darvozalar,
     kameralar, o'yin va hamma qoidalar avvalgidek ishlaydi
   - Barcha 5 stadionda ishlaydi (BERNABEU, CAMP NOU, ETIHAD, ALLIANZ, ANFIELD)
   Sozlash: pastdagi KY (balandlik) va KD (chuqurlik) raqamlari.
   index.html da city.js, stadiums.js, stadium-pick.js DAN KEYIN ulanadi.
================================================== */
(function () {
  if (typeof buildStadium !== 'function') return;
  var KY = 1.3;      // tribuna balandligi
  var KD = 1.2;      // tribuna chuqurligi
  var CX = 1.1, CZ = 1.1;   // BERNABEU/ANFIELD: tashqi qobiq va shahar kengayishi

  /* ---- 1) Havozali (bowl) stadionlar: sozlamani o'zgartiramiz, qolganini o'zi hisoblaydi ---- */
  var ST = window.STADIUMS;
  if (ST) {
    Object.keys(ST).forEach(function (k) {
      var S = ST[k];
      if (S && S.bowl && S.bowl.tiers && !S._big) {
        S._big = 1;
        S.bowl.tiers = S.bowl.tiers.map(function (t) { return [t[0] * KD, t[1] * KD, t[2] * KY, t[3] * KY]; });
      }
    });
  }

  function curId() {
    try { var s = window.currentStadium && window.currentStadium(); if (s && s.id) return s.id; } catch (e) { }
    return 'bernabeu';
  }

  /* ---- 2) Bernabeu va Anfield: tribuna guruhlari va shahar guruhini kattalashtiramiz ---- */
  function bigStands(S) {
    var px = 46, pz = 66, sx = 1.15, sz = 1.15;
    if (S && S.stand) { px = S.stand.px; pz = S.stand.pz; sx = S.stand.kx; sz = S.stand.kz; }
    var n = 0;
    scene.children.forEach(function (g) {
      if (!g.isGroup || !g.visible || g._big) return;
      var side = Math.abs(Math.abs(g.position.x) - px) < .01 && Math.abs(g.position.z) < .01 && Math.abs(g.scale.x - sx) < .02;
      var end = Math.abs(Math.abs(g.position.z) - pz) < .01 && Math.abs(g.position.x) < .01 && Math.abs(g.scale.x - sz) < .02;
      if (!side && !end) return;
      g._big = 1;
      g.scale.y *= KY;      // balandroq
      g.scale.z *= KD;      // chuqurroq (maydondan uzoqqa)
      n++;
    });
    return n;
  }
  function bigCity() {
    var city = null;
    scene.children.forEach(function (o) {
      if (city || !o.isGroup || o._big) return;
      if (o.children.some(function (c) { return c.geometry && c.geometry.type === 'PlaneGeometry' && c.geometry.parameters.width === 900; })) city = o;
    });
    if (!city) return false;
    city._big = 1;
    city.scale.set(CX, KY, CZ);
    return true;
  }

  var _b = window.buildStadium;
  window.buildStadium = function () {
    _b.apply(this, arguments);
    try {
      var id = curId(), S = (window.STADIUMS && STADIUMS[id]) || null;
      if (!(S && S.bowl)) {         // bowl bo'lmagan stadionlar (Bernabeu, Anfield)
        var a = bigStands(S), b = bigCity();
        if (!a || !b) console.warn('bigstadium: topilmadi', a, b);
      }
    } catch (e) { console.error('bigstadium', e); }
  };
  window.FOBigStadium = { KY: KY, KD: KD };
})();
