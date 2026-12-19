/* ============================================================
   collision.js — futbolchilar to'qnashuvi, yiqilish va faul.
   index.html da game.js DAN KEYIN ulanadi. game.js ga tegmaydi.
   Sozlash uchun pastdagi 4 ta son (SOZLAMA) ni o'zgartiring.
   ============================================================ */
(function(){

  // ---------- SOZLAMA ----------
  const COLLIDE_SPEED = 9;    // to'qnashuv uchun yaqinlashish tezligi (kichik = tez-tez)
  const CHANCE_FOUL   = .30;  // to'qnashuvdan faul bo'lish ehtimoli (to'p yaqinida)
  const CHANCE_FALL   = .80;  // faul + yiqilish jami ehtimoli (qolgani: hech narsa)
  const COOLDOWN      = 2.5;  // ikki to'qnashuv orasidagi eng kam soniya

  let cd = 0;

  function everyone(){
    const list = [];
    [homePlayers, awayPlayers, homeAll, awayAll].forEach(arr=>{
      (arr||[]).forEach(p=>{ if(list.indexOf(p) < 0) list.push(p); });
    });
    return list;
  }
  function isDown(p){ return !!(p && p.userData && p.userData.fallT > 0); }

  function makeFall(p, dur){
    const u = p.userData;
    u.fallT = dur;
    u.fallDur = dur;
    u.fallDir = Math.random() < .5 ? 1 : -1;
  }

  function clearFalls(){
    everyone().forEach(p=>{
      p.userData.fallT = 0;
      p.userData.cpx = undefined;
      p.rotation.x = 0;
      p.rotation.order = 'XYZ';
    });
  }

  // ---------- TEZLIKNI KUZATISH ----------
  function track(dt){
    homePlayers.concat(awayPlayers).forEach(p=>{
      const u = p.userData;
      if(u.cpx === undefined){
        u.cpx = p.position.x; u.cpz = p.position.z; u.cvx = 0; u.cvz = 0;
        return;
      }
      let vx = (p.position.x - u.cpx) / dt;
      let vz = (p.position.z - u.cpz) / dt;
      if(Math.hypot(vx, vz) > 30){ vx = 0; vz = 0; }   // teleport (qayta joylash)
      u.cvx = vx; u.cvz = vz;
      u.cpx = p.position.x; u.cpz = p.position.z;
    });
  }

  // ---------- TO'QNASHUVNI ANIQLASH ----------
  function detect(dt){
    cd = Math.max(0, cd - dt);
    if(state !== 'play' || cd > 0) return;
    for(let i = 0; i < homePlayers.length; i++){
      const a = homePlayers[i];
      if(a.userData.role === 'gk' || isDown(a)) continue;
      for(let j = 0; j < awayPlayers.length; j++){
        const b = awayPlayers[j];
        if(b.userData.role === 'gk' || isDown(b)) continue;
        const dx = a.position.x - b.position.x;
        const dz = a.position.z - b.position.z;
        const d = Math.hypot(dx, dz);
        if(d > 1.6 || d < .001) continue;
        const rvx = (a.userData.cvx || 0) - (b.userData.cvx || 0);
        const rvz = (a.userData.cvz || 0) - (b.userData.cvz || 0);
        const closing = -(rvx * dx + rvz * dz) / d;
        if(closing > COLLIDE_SPEED){ collide(a, b); return; }
      }
    }
  }

  function collide(a, b){
    cd = COOLDOWN;
    const sa = Math.hypot(a.userData.cvx || 0, a.userData.cvz || 0);
    const sb = Math.hypot(b.userData.cvx || 0, b.userData.cvz || 0);
    const off = sa >= sb ? a : b;     // tezroq kelgan: aybdor
    const vic = sa >= sb ? b : a;     // yiqilgan tomon
    try{ sfx('save'); }catch(e){}
    const nearBall = Math.hypot(vic.position.x - ball.position.x, vic.position.z - ball.position.z);
    const r = Math.random();

    // 1) FAUL (to'p yaqinida bo'lsa)
    if(r < CHANCE_FOUL && foulCD <= 0 && nearBall < 9 && typeof foulCall === 'function'){
      foulCD = 5;
      makeFall(vic, 1.9);
      foulCall(off.userData.team, vic.position.x, vic.position.z, vic);
      return;
    }
    // 2) ODDIY TO'QNASHUV: ikkalasi yiqiladi
    if(r < CHANCE_FALL){
      makeFall(vic, vic === controlled ? 1.0 : 1.4);
      makeFall(off, .8);
      if(nearBall < 2.4){          // to'p qo'ldan chiqib ketadi
        bv.x = (Math.random() * 2 - 1) * 8;
        bv.z = (Math.random() * 2 - 1) * 8;
        kickLock = .4;
        aiLock = .3;
      }
    }
  }

  // ---------- YIQILISH ANIMATSIYASI ----------
  function poseStep(dt){
    everyone().forEach(p=>{
      const u = p.userData;
      if(!(u.fallT > 0)) return;
      u.fallT -= dt;
      const T = u.fallDur || 1.2;
      const el = T - u.fallT;
      let k = 1;
      if(el < .25) k = Math.max(0, el / .25);              // yiqilish
      else if(u.fallT < .4) k = Math.max(0, u.fallT / .4); // turish
      p.rotation.order = 'YXZ';                            // o'z yo'nalishi bo'yicha
      p.rotation.x = (u.fallDir || 1) * 1.45 * k;
      p.position.y = 0;
      if(u.fallT <= 0){
        u.fallT = 0;
        p.rotation.x = 0;
        p.rotation.order = 'XYZ';
      }
    });
  }

  // ---------- game.js FUNKSIYALARINI O'RAB QO'YISH ----------
  const _updateGame = updateGame;
  updateGame = function(dt){
    if(!matchActive || matchPaused) return _updateGame(dt);

    // yiqilgan futbolchi boshqaruvi o'chadi
    const down = controlled && isDown(controlled);
    let sx = 0, sy = 0, sa = null;
    if(down){
      sx = joy.x; sy = joy.y;
      joy.x = 0; joy.y = 0;
      sa = Object.assign({}, actions);
      Object.keys(actions).forEach(k=>{ actions[k] = false; });
    }
    // yiqilgan AI futbolchilar joyida qoladi
    const frozen = [];
    homePlayers.concat(awayPlayers).forEach(p=>{
      if(p !== controlled && isDown(p)) frozen.push([p, p.position.x, p.position.z]);
    });

    try{
      _updateGame(dt);
    }finally{
      if(down){ joy.x = sx; joy.y = sy; Object.assign(actions, sa); }
    }

    frozen.forEach(f=>{ f[0].position.x = f[1]; f[0].position.z = f[2]; });

    try{
      if(state === 'play'){ track(dt); detect(dt); }
      poseStep(dt);
    }catch(e){}
  };

  const _resetPositions = resetPositions;
  resetPositions = function(){
    _resetPositions.apply(this, arguments);
    try{ clearFalls(); cd = 1.5; }catch(e){}
  };

  // ---------- TUZATISH: liga rejimida 2-o'yin ochilmay qolishi ----------
  // "JADVALGA QAYTISH" stadionni joyiga qaytarmasdi; endi leaveMatch orqali o'tadi.
  const _endMatch = endMatch;
  endMatch = function(){
    _endMatch.apply(this, arguments);
    try{
      const n = document.getElementById('endNext');
      if(n && mode === 'league'){
        n.onclick = function(){ leaveMatch('season'); };
      }
    }catch(e){}
  };

})();
