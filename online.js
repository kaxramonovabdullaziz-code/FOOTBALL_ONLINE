let currentRoom = null;
let onlineChannel = null;
let onlinePoll = null;
let onlineStarted = false;

const myPlayerId = getPlayerId();

function getPlayerId() {
  let id = localStorage.getItem("football_player_id");
  if (!id) {
    id = "player_" + Math.random().toString(36).slice(2, 12);
    localStorage.setItem("football_player_id", id);
  }
  return id;
}

function onlineEscape(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}

function onlineMsg(t) {
  const el = document.getElementById("onlineMessage");
  if (el) el.textContent = t || "";
}

function generateRoomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function createOnlineInterface() {
  const st = document.createElement("style");
  st.textContent = `
    #onlineLobby{text-align:center}
    #onlineLobby .olWrap{max-width:900px;margin:10px auto;display:grid;grid-template-columns:1fr 1fr;gap:14px}
    #onlineLobby .olBox{background:#ffffff12;border:1px solid #ffffff30;border-radius:18px;padding:16px}
    #onlineLobby input{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #ffffff40;background:#0007;color:#fff;font-size:16px;text-align:center;margin:6px 0}
    #onlineLobby button.olBtn{width:100%;padding:13px;border-radius:14px;border:0;background:#5268ed;color:#fff;font-weight:900;font-size:15px;margin:6px 0}
    #onlineLobby .olCode{font-size:44px;font-weight:900;letter-spacing:8px;color:#ffd24a}
    #onlineLobby .olPlayer{padding:10px;margin:6px 0;border-radius:12px;background:#0006;font-size:17px}
    #onlineMessage{color:#ffd24a;min-height:22px;margin:6px 0}
  `;
  document.head.appendChild(st);

  const section = document.createElement("section");
  section.id = "onlineLobby";
  section.className = "screen";
  section.innerHTML = `
    <div class="league-heading">
      <div class="league-kicker">FOOTBALL ONLINE</div>
      <h2>ONLINE O‘YNASH</h2>
      <p>Xona yarating yoki kod orqali dostingizga qo‘shiling</p>
    </div>
    <div id="onlineMessage"></div>
    <div id="olStart" class="olWrap">
      <div class="olBox">
        <h3>1. XONA YARATISH</h3>
        <input id="onlineName" placeholder="Ismingiz" maxlength="14">
        <button class="olBtn" id="createRoomBtn">➕ XONA YARATISH</button>
      </div>
      <div class="olBox">
        <h3>2. KOD BILAN KIRISH</h3>
        <input id="roomCodeInput" placeholder="6 xonali kod" maxlength="6" inputmode="numeric">
        <button class="olBtn" id="joinRoomBtn">🚀 XONAGA QO‘SHILISH</button>
      </div>
    </div>
    <div id="olRoom" style="display:none">
      <div class="olBox" style="max-width:520px;margin:10px auto">
        <div>XONA KODI</div>
        <div class="olCode" id="olCode">------</div>
        <small>Shu kodni dostingizga yuboring</small>
        <div id="olPlayers" style="margin-top:12px"></div>
        <div id="olStatus"></div>
        <button class="olBtn" id="startOnlineBtn" style="display:none">▶ O‘YINNI BOSHLASH</button>
      </div>
    </div>
    <button type="button" class="back league-back" id="olBack">← ORTGA</button>
  `;
  document.body.appendChild(section);

  const saved = localStorage.getItem("football_player_name");
  if (saved) document.getElementById("onlineName").value = saved;

  document.getElementById("createRoomBtn").onclick = createRoom;
  document.getElementById("joinRoomBtn").onclick = joinRoom;
  document.getElementById("startOnlineBtn").onclick = startOnlineGame;
  document.getElementById("olBack").onclick = leaveRoom;
}

function openOnline() {
  onlineMsg("");
  show("onlineLobby");
}

function getPlayerName() {
  const name = document.getElementById("onlineName").value.trim();
  if (!name) {
    onlineMsg("Ismingizni kiriting!");
    return null;
  }
  localStorage.setItem("football_player_name", name);
  return name;
}

async function createRoom() {
  const name = getPlayerName();
  if (!name) return;
  onlineMsg("Xona yaratilmoqda...");

  let code = null;
  for (let i = 0; i < 5; i++) {
    const c = generateRoomCode();
    const { error } = await supabaseClient.from("game_rooms")
      .insert([{ room_code: c, host_id: myPlayerId, status: "waiting" }]);
    if (!error) { code = c; break; }
    if (error.code !== "23505") {
      onlineMsg("Xatolik: " + error.message);
      return;
    }
  }
  if (!code) { onlineMsg("Xona yaratib bo‘lmadi, qayta urining."); return; }

  const { error: je } = await supabaseClient.from("room_players")
    .insert([{ room_code: code, player_id: myPlayerId, player_name: name }]);
  if (je) { onlineMsg("Xatolik: " + je.message); return; }

  currentRoom = { room_code: code, host_id: myPlayerId, status: "waiting" };
  onlineStarted = false;
  await refreshRoom();
  listenToRoom();
  onlineMsg("");
}

async function joinRoom() {
  const name = getPlayerName();
  if (!name) return;
  const code = document.getElementById("roomCodeInput").value.trim();
  if (!/^\d{6}$/.test(code)) { onlineMsg("6 xonali kod kiriting!"); return; }
  onlineMsg("Xona qidirilmoqda...");

  const { data: room, error } = await supabaseClient.from("game_rooms")
    .select("*").eq("room_code", code).maybeSingle();
    if (error) { onlineMsg("Baza xatosi: " + error.message); return; }
  if (!room) { onlineMsg("Xona topilmadi. Kod: " + code); return; }
  if (room.status !== "waiting") { onlineMsg("Bu xona allaqachon boshlangan."); return; }

  const { data: ps } = await supabaseClient.from("room_players")
    .select("player_id").eq("room_code", code);
  const already = (ps || []).some(p => p.player_id === myPlayerId);
  if (!already && (ps || []).length >= 2) { onlineMsg("Xona to‘lgan (2 kishi)."); return; }

  if (!already) {
    const { error: je } = await supabaseClient.from("room_players")
      .insert([{ room_code: code, player_id: myPlayerId, player_name: name }]);
    if (je) { onlineMsg("Xatolik: " + je.message); return; }
  }

  currentRoom = room;
  onlineStarted = false;
  await refreshRoom();
  listenToRoom();
  onlineMsg("");
}

async function refreshRoom() {
  if (!currentRoom) return;
  const code = currentRoom.room_code;

  const { data: room } = await supabaseClient.from("game_rooms")
    .select("*").eq("room_code", code).maybeSingle();
  const { data: players } = await supabaseClient.from("room_players")
    .select("*").eq("room_code", code).order("joined_at");

  if (!room) {
    onlineMsg("Xona yopildi.");
    await leaveRoom(true);
    return;
  }
  currentRoom = room;
  renderRoom(room, players || []);

  if (room.status === "playing" && !onlineStarted) {
    onlineStarted = true;
    onOnlineMatchStart(room, players || []);
  }
}

function renderRoom(room, players) {
  document.getElementById("olStart").style.display = "none";
  document.getElementById("olRoom").style.display = "block";
  document.getElementById("olCode").textContent = room.room_code;

  const isHost = room.host_id === myPlayerId;
  document.getElementById("olPlayers").innerHTML = players.map((p, i) =>
    `<div class="olPlayer">${i === 0 ? "👑 " : "⚽ "}${onlineEscape(p.player_name)}` +
    `${p.player_id === myPlayerId ? " (siz)" : ""}</div>`
  ).join("") + (players.length < 2
    ? '<div class="olPlayer" style="opacity:.6">⏳ Raqib kutilmoqda...</div>' : "");

  const btn = document.getElementById("startOnlineBtn");
  const status = document.getElementById("olStatus");
  if (room.status === "playing") {
    btn.style.display = "none";
    status.textContent = "O‘yin boshlandi!";
  } else if (isHost && players.length >= 2) {
    btn.style.display = "block";
    status.textContent = "";
  } else {
    btn.style.display = "none";
    status.textContent = isHost ? "Raqib qo‘shilishini kuting..." : "Xost o‘yinni boshlashini kuting...";
  }
}

function listenToRoom() {
  stopListening();
  const code = currentRoom.room_code;
  onlineChannel = supabaseClient.channel("lobby_" + code)
    .on("postgres_changes", { event: "*", schema: "public", table: "room_players", filter: "room_code=eq." + code }, refreshRoom)
    .on("postgres_changes", { event: "*", schema: "public", table: "game_rooms", filter: "room_code=eq." + code }, refreshRoom)
    .subscribe();
  onlinePoll = setInterval(refreshRoom, 2000);
}

function stopListening() {
  if (onlineChannel) { supabaseClient.removeChannel(onlineChannel); onlineChannel = null; }
  if (onlinePoll) { clearInterval(onlinePoll); onlinePoll = null; }
}

async function leaveRoom(silent) {
  stopListening();
  const room = currentRoom;
  currentRoom = null;
  onlineStarted = false;
  if (room) {
    try {
      await supabaseClient.from("room_players").delete()
        .eq("room_code", room.room_code).eq("player_id", myPlayerId);
      if (room.host_id === myPlayerId) {
        await supabaseClient.from("game_rooms").delete().eq("room_code", room.room_code);
      }
    } catch (e) {}
  }
  document.getElementById("olStart").style.display = "grid";
  document.getElementById("olRoom").style.display = "none";
  if (silent !== true) show("modes");
}

async function startOnlineGame() {
  if (!currentRoom || currentRoom.host_id !== myPlayerId) return;
  const { error } = await supabaseClient.from("game_rooms")
    .update({ status: "playing" }).eq("room_code", currentRoom.room_code);
  if (error) { onlineMsg("Boshlashda xatolik: " + error.message); return; }
  await refreshRoom();
}

// Keyingi bosqichda shu yerga jamoa tanlash va o'yin boshlanishi ulanadi
function onOnlineMatchStart(room, players) {
  onlineMsg("O‘yin boshlandi! Jamoa tanlash keyingi qadamda qo‘shiladi.");
}

document.addEventListener("DOMContentLoaded", createOnlineInterface);
