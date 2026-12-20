// ONLINE MATCH SINXRONIZATSIYASI
// Xost: o'yinni hisoblaydi va holatni yuboradi.
// Mehmon: holatni qabul qilib ekranda ko'rsatadi.

let omCh = null;
let omReady = false;
let omSnap = null;
let omSendT = 0;
let omLastScore = "";

function omStart(code, role) {
  omReady = false;
  omSnap = null;
  omSendT = 0;
  omLastScore = "";
  if (omCh) {
    try { supabaseClient.removeChannel(omCh); } catch (e) {}
    omCh = null;
  }
  omCh = supabaseClient
    .channel("game_" + code, { config: { broadcast: { self: false } } })
    .on("broadcast", { event: "snap" }, msg => {
      if (window.ONLINE_ROLE !== "guest") return;
      omSnap = msg.payload;
      if (!omReady) omGuestEnter();
    })
    .on("broadcast", { event: "banner" }, msg => {
      if (window.ONLINE_ROLE !== "guest" || !omReady) return;
      const p = msg.payload || {};
      showBanner(p.t || "", p.s || "");
      setTimeout(() => { try { hideBanner(); } catch (e) {} }, 2200);
    })
    .subscribe();
}

// ---------- XOST ----------
function omHostSend(dt) {
  if (!omCh || !matchActive || !homeAll.length) return;
  omSendT += dt;
  if (omSendT < 1 / 15) return;
  omSendT = 0;

  const a = [];
  homeAll.concat(awayAll).forEach(p => {
    a.push(+p.position.x.toFixed(2), +p.position.z.toFixed(2), +p.rotation.y.toFixed(2));
  });
  omCh.send({
    type: "broadcast",
    event: "snap",
    payload: {
      a: a,
      b: [+ball.position.x.toFixed(2), +ball.position.y.toFixed(2), +ball.position.z.toFixed(2)],
      hs: homeScore,
      as: awayScore,
      t: +matchTime.toFixed(1),
      h: half
    }
  });
}

// ---------- MEHMON ----------
function omGuestEnter() {
  omReady = true;
  restoreTeams();
  HALF_REAL = 150;

  document.getElementById("hudAway").textContent = abbr(oppName);
  document.getElementById("hudHome").textContent = abbr(selectedTeam);
  document.getElementById("hudForm").textContent = "ONLINE";
  document.getElementById("crestH").style.background = hex6(homeColor);
  document.getElementById("crestA").style.background = hex6(awayColor);
  const hLogo = clubLogoUrl(selectedTeam);
  const aLogo = clubLogoUrl(oppName);
  document.getElementById("crestH").innerHTML = hLogo
    ? '<img src="' + hLogo + '" style="width:100%;height:100%;object-fit:contain">' : "";
  document.getElementById("crestA").innerHTML = aLogo
    ? '<img src="' + aLogo + '" style="width:100%;height:100%;object-fit:contain">' : "";

  resetScores();
  matchTime = 0;
  half = 1;
  state = "play";
  document.getElementById("endPanel").classList.remove("show");
  const view = document.getElementById("matchView");
  const st = document.getElementById("stadium");
  view.insertBefore(st, view.firstChild);
  camLook = null;
  lastTime = 0;
  matchActive = true;
  matchPaused = false;
  document.getElementById("pausePanel").classList.remove("show");
  show("playing");
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch (e) {}
  setTimeout(fitStadium, 100);
}

function omLerpAngle(cur, target, k) {
  const d = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
  return cur + d * k;
}

function omGuestFrame(dt) {
  if (!omReady || !omSnap || !ball || !homeAll.length) return;
  const s = omSnap;
  const k = Math.min(1, dt * 14);
  const all = homeAll.concat(awayAll);
  const n = Math.min(all.length, Math.floor(s.a.length / 3));

  for (let i = 0; i < n; i++) {
    const p = all[i];
    const tx = s.a[i * 3], tz = s.a[i * 3 + 1], tr = s.a[i * 3 + 2];
    if (!p.userData.omInit) {
      p.position.x = tx; p.position.z = tz; p.rotation.y = tr;
      p.userData.omInit = true;
    } else {
      p.position.x += (tx - p.position.x) * k;
      p.position.z += (tz - p.position.z) * k;
      p.rotation.y = omLerpAngle(p.rotation.y, tr, k);
    }
  }

  ball.position.x += (s.b[0] - ball.position.x) * k;
  ball.position.y += (s.b[1] - ball.position.y) * k;
  ball.position.z += (s.b[2] - ball.position.z) * k;
  if (shadow) {
    shadow.position.x = ball.position.x;
    shadow.position.z = ball.position.z;
  }

  const sc = s.hs + ":" + s.as;
  if (sc !== omLastScore) {
    omLastScore = sc;
    homeScore = s.hs;
    awayScore = s.as;
    const board = document.querySelector(".scoreboard b");
    if (board) board.textContent = homeScore + " ▾ " + awayScore;
  }
  matchTime = s.t;
  half = s.h;
  updateTimerText();

  // Kamera o'z jamoangiz (mehmon) futbolchisi va to'pga qaraydi
  let best = null, bd = 1e9;
  awayAll.forEach(p => {
    const d = Math.hypot(p.position.x - ball.position.x, p.position.z - ball.position.z);
    if (d < bd) { bd = d; best = p; }
  });
  if (best && best !== controlled) switchTo(best);

  animatePlayers(dt);
  followCamera(dt);
  drawRadar();
}

// ---------- O'YIN FUNKSIYALARINI O'RAYMIZ (game.js ga tegmasdan) ----------
(function () {
  const origUpdate = window.updateGame;
  window.updateGame = function (dt) {
    if (window.ONLINE_ROLE === "guest") {
      omGuestFrame(dt);
      return;
    }
    origUpdate(dt);
    if (window.ONLINE_ROLE === "host") omHostSend(dt);
  };

  const origBanner = window.showBanner;
  window.showBanner = function (t, sub) {
    origBanner(t, sub);
    if (window.ONLINE_ROLE === "host" && omCh) {
      omCh.send({ type: "broadcast", event: "banner", payload: { t: t, s: sub || "" } });
    }
  };

  const origLaunch = window.onlineLaunch;
  window.onlineLaunch = function (home, away, role) {
    origLaunch(home, away, role);
    if (onlineMatch) omStart(onlineMatch.code, role);
  };
})();
