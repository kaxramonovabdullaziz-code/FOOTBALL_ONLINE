
let currentRoom = null;
let onlineChannel = null;

const myPlayerId = getPlayerId();

function getPlayerId() {
  let id = localStorage.getItem("football_player_id");

  if (!id) {
    id = "player_" + Math.random().toString(36).slice(2, 12);
    localStorage.setItem("football_player_id", id);
  }

  return id;
}

function onlineEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[c]);
}

function openOnline() {
  document.querySelectorAll(".screen").forEach(s => {
    s.classList.remove("active");
  });

  document.getElementById("onlineLobby").classList.add("active");
}

function closeOnline() {
  document.querySelectorAll(".screen").forEach(s => {
    s.classList.remove("active");
  });

  document.getElementById("home").classList.add("active");
}

function createOnlineInterface() {
  const button = document.createElement("button");
  button.className = "playBtn";
  button.textContent = "🌐 ONLINE O‘YIN";
  button.onclick = openOnline;

  document.querySelector(".heroCard").appendChild(button);

  const section = document.createElement("section");
  section.id = "onlineLobby";
  section.className = "screen";

  section.innerHTML = `
    <h2>🌐 ONLINE O‘YIN</h2>

    <div class="panel">
      <input id="onlineName" placeholder="Ismingiz">

      <button id="createRoomBtn">➕ XONA YARATISH</button>

      <hr>

      <h3>XONA ID ORQALI KIRISH</h3>
      <input id="roomCodeInput"
        placeholder="6 xonali ID"
        maxlength="6">

      <button id="joinRoomBtn">🚀 XONAGA QO‘SHILISH</button>

      <div id="onlineMessage"></div>
      <div id="onlineRoomInfo"></div>

      <button class="back" onclick="closeOnline()">ORTGA</button>
    </div>
  `;

  document.body.appendChild(section);

  document.getElementById("createRoomBtn")
    .onclick = createRoom;

  document.getElementById("joinRoomBtn")
    .onclick = joinRoom;
}

function showOnlineMessage(message) {
  document.getElementById("onlineMessage").textContent = message;
}

function generateRoomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function getPlayerName() {
  const name = document.getElementById("onlineName").value.trim();

  if (!name) {
    alert("Ismingizni kiriting!");
    return null;
  }

  return name;
}

async function createRoom() {
  const name = getPlayerName();
  if (!name) return;

  showOnlineMessage("Xona yaratilmoqda...");

  const code = generateRoomCode();

  const { error } = await supabaseClient
    .from("game_rooms")
    .insert([{
      room_code: code,
      host_id: myPlayerId,
      status: "waiting"
    }]);

  if (error) {
    showOnlineMessage("Xatolik: " + error.message);
    return;
  }

  const { error: joinError } = await supabaseClient
    .from("room_players")
    .insert([{
      room_code: code,
      player_id: myPlayerId,
      player_name: name
    }]);

  if (joinError) {
    showOnlineMessage("Xatolik: " + joinError.message);
    return;
  }

  currentRoom = {
    room_code: code,
    host_id: myPlayerId,
    status: "waiting"
  };

  await refreshRoom();
  listenToRoom();

  showOnlineMessage("Xona muvaffaqiyatli yaratildi!");
}

async function joinRoom() {
  const name = getPlayerName();
  if (!name) return;

  const code = document.getElementById("roomCodeInput")
    .value.trim();

  if (!/^\d{6}$/.test(code)) {
    alert("6 xonali xona ID kiriting!");
    return;
  }

  showOnlineMessage("Xona qidirilmoqda...");

  const { data: room, error } = await supabaseClient
    .from("game_rooms")
    .select("*")
    .eq("room_code", code)
    .maybeSingle();

  if (error || !room) {
    showOnlineMessage("Bunday xona topilmadi.");
    return;
  }

  if (room.status !== "waiting") {
    showOnlineMessage("Bu xona allaqachon boshlangan.");
    return;
  }

  const { error: joinError } = await supabaseClient
    .from("room_players")
    .insert([{
      room_code: code,
      player_id: myPlayerId,
      player_name: name
    }]);

  if (joinError) {
    if (joinError.code === "23505") {
      showOnlineMessage("Siz bu xonaga avval qo‘shilgansiz.");
    } else {
      showOnlineMessage("Xatolik: " + joinError.message);
    }
    return;
  }

  currentRoom = room;

  await refreshRoom();
  listenToRoom();

  showOnlineMessage("Xonaga muvaffaqiyatli qo‘shildingiz!");
}

async function refreshRoom() {
  if (!currentRoom) return;

  const code = currentRoom.room_code;

  const { data: room } = await supabaseClient
    .from("game_rooms")
    .select("*")
    .eq("room_code", code)
    .maybeSingle();

  const { data: players, error } = await supabaseClient
    .from("room_players")
    .select("*")
    .eq("room_code", code)
    .order("joined_at");

  if (error) {
    showOnlineMessage("O‘yinchilarni yuklashda xatolik.");
    return;
  }

  if (!room) {
    showOnlineMessage("Xona topilmadi.");
    return;
  }

  currentRoom = room;

  const isHost = room.host_id === myPlayerId;

  document.getElementById("onlineRoomInfo").innerHTML = `
    <hr>
    <h2>XONA: ${onlineEscape(code)}</h2>
    <h3>O‘yinchilar: ${players.length}</h3>
    <div>
      ${players.map(p => `
        <p>⚽ ${onlineEscape(p.player_name)}
        ${p.player_id === room.host_id ? " 👑" : ""}</p>
      `).join("")}
    </div>
    <p>Holat: ${onlineEscape(room.status)}</p>
    ${isHost && room.status === "waiting"
      ? '<button id="startOnlineBtn">▶ O‘YINNI BOSHLASH</button>'
      : ""}
  `;

  const startButton = document.getElementById("startOnlineBtn");

  if (startButton) {
    startButton.onclick = startOnlineGame;
  }
}

function listenToRoom() {
  if (onlineChannel) {
    supabaseClient.removeChannel(onlineChannel);
  }

  const code = currentRoom.room_code;

  onlineChannel = supabaseClient
    .channel("room_" + code)
    .on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "room_players",
      filter: "room_code=eq." + code
    }, refreshRoom)
    .on("postgres_changes", {
      event: "UPDATE",
      schema: "public",
      table: "game_rooms",
      filter: "room_code=eq." + code
    }, refreshRoom)
    .subscribe();
}

async function startOnlineGame() {
  if (!currentRoom || currentRoom.host_id !== myPlayerId) {
    return;
  }

  const { error } = await supabaseClient
    .from("game_rooms")
    .update({ status: "playing" })
    .eq("room_code", currentRoom.room_code);

  if (error) {
    showOnlineMessage("Boshlashda xatolik: " + error.message);
    return;
  }

  showOnlineMessage("Xona boshlandi! O‘yin sinxronlashuvi keyingi bosqichda qo‘shiladi.");
  await refreshRoom();
}

document.addEventListener("DOMContentLoaded", createOnlineInterface);
