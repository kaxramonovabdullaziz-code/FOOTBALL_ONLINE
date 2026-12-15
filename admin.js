let players = [];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function loadPlayers() {
  const content = document.getElementById("content");
  content.innerHTML = "<h2>Yuklanmoqda...</h2>";

  const { data, error } = await supabaseClient
    .from("players")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    content.innerHTML = "<h2>Xatolik: " + escapeHTML(error.message) + "</h2>";
    return;
  }

  players = data || [];
  renderPlayers();
}

function showPage(page) {
  const content = document.getElementById("content");

  if (page === "players" || page === "cards") {
    loadPlayers();
    return;
  }

  if (page === "add") {
    content.innerHTML = `
      <h2>Yangi futbolchi qo‘shish</h2>

      <input id="playerName" placeholder="Futbolchi ismi">
      <input id="playerClub" placeholder="Klubi">
      <input id="playerCountry" placeholder="Davlati">
      <input id="playerImage" placeholder="Rasm URL manzili">

      <label>Umumiy reyting</label>
      <input id="playerRating" type="number" min="1" max="99" value="75">

      <label>Tezlik</label>
      <input id="playerSpeed" type="number" min="1" max="99" value="75">

      <label>Zarba</label>
      <input id="playerShot" type="number" min="1" max="99" value="75">

      <label>Pas</label>
      <input id="playerPass" type="number" min="1" max="99" value="75">

      <label>Himoya</label>
      <input id="playerDefense" type="number" min="1" max="99" value="75">

      <label>Jismoniy kuch</label>
      <input id="playerPower" type="number" min="1" max="99" value="75">

      <button onclick="addPlayer()">Futbolchini saqlash</button>
    `;
  }
}

async function addPlayer() {
  const name = document.getElementById("playerName").value.trim();

  if (!name) {
    alert("Futbolchi ismini kiriting!");
    return;
  }

  const player = {
    name,
    club: document.getElementById("playerClub").value.trim(),
    country: document.getElementById("playerCountry").value.trim(),
    image: document.getElementById("playerImage").value.trim(),
    rating: Number(document.getElementById("playerRating").value),
    speed: Number(document.getElementById("playerSpeed").value),
    shot: Number(document.getElementById("playerShot").value),
    pass: Number(document.getElementById("playerPass").value),
    defense: Number(document.getElementById("playerDefense").value),
    power: Number(document.getElementById("playerPower").value)
  };

  const { error } = await supabaseClient
    .from("players")
    .insert([player]);

  if (error) {
    alert("Saqlashda xatolik: " + error.message);
    return;
  }

  alert("Futbolchi bazaga saqlandi!");
  loadPlayers();
}

function renderPlayers() {
  const content = document.getElementById("content");

  content.innerHTML = `
    <h2>Futbolchilar kartalari</h2>
    <button onclick="editPlayer(${p.id})">Tahrirlash</button>
    <div id="playerList"></div>
  `;

  const list = document.getElementById("playerList");

  if (players.length === 0) {
    list.innerHTML = "<p>Hozircha futbolchilar yo‘q.</p>";
    return;
  }

  players.forEach(p => {
    list.innerHTML += `
      <div style="padding:12px;margin:12px 0;background:#292929;border-radius:12px">
        ${p.image ? `<img src="${escapeHTML(p.image)}" style="width:100px;height:120px;object-fit:cover">` : ""}
        <h3>${escapeHTML(p.name)}</h3>
        <p>${escapeHTML(p.club)} | ${escapeHTML(p.country)}</p>
        <h2>OVR ${p.rating}</h2>
        <p>Tezlik: ${p.speed} | Zarba: ${p.shot}</p>
        <p>Pas: ${p.pass} | Himoya: ${p.defense}</p>
        <p>Kuch: ${p.power}</p>
        <button onclick="deletePlayer(${p.id})">O‘chirish</button>
      </div>
    `;
  });
}

async function deletePlayer(id) {
  if (!confirm("Futbolchini o‘chirmoqchimisiz?")) return;

  const { error } = await supabaseClient
    .from("players")
    .delete()
    .eq("id", id);

  if (error) {
    alert("O‘chirishda xatolik: " + error.message);
    return;
  }

  alert("Futbolchi o‘chirildi!");
  loadPlayers();
}
async function editPlayer(id) {
  const p = players.find(player => player.id === id);
  if (!p) return;

  const content = document.getElementById("content");

  content.innerHTML = `
    <h2>Futbolchini tahrirlash</h2>
    <input id="editName" value="${escapeHTML(p.name)}" placeholder="Ismi">
    <input id="editClub" value="${escapeHTML(p.club)}" placeholder="Klubi">
    <input id="editCountry" value="${escapeHTML(p.country)}" placeholder="Davlati">
    <input id="editImage" value="${escapeHTML(p.image)}" placeholder="Rasm URL">

    <label>OVR</label>
    <input id="editRating" type="number" value="${p.rating}">

    <label>Tezlik</label>
    <input id="editSpeed" type="number" value="${p.speed}">

    <label>Zarba</label>
    <input id="editShot" type="number" value="${p.shot}">

    <label>Pas</label>
    <input id="editPass" type="number" value="${p.pass}">

    <label>Himoya</label>
    <input id="editDefense" type="number" value="${p.defense}">

    <label>Jismoniy kuch</label>
    <input id="editPower" type="number" value="${p.power}">

    <button onclick="savePlayer(${p.id})">O‘zgarishlarni saqlash</button>
    <button onclick="loadPlayers()">Orqaga</button>
  `;
}

async function savePlayer(id) {
  const updated = {
    name: document.getElementById("editName").value.trim(),
    club: document.getElementById("editClub").value.trim(),
    country: document.getElementById("editCountry").value.trim(),
    image: document.getElementById("editImage").value.trim(),
    rating: Number(document.getElementById("editRating").value),
    speed: Number(document.getElementById("editSpeed").value),
    shot: Number(document.getElementById("editShot").value),
    pass: Number(document.getElementById("editPass").value),
    defense: Number(document.getElementById("editDefense").value),
    power: Number(document.getElementById("editPower").value)
  };

  const { error } = await supabaseClient
    .from("players")
    .update(updated)
    .eq("id", id);

  if (error) {
    alert("Xatolik: " + error.message);
    return;
  }

  alert("Futbolchi yangilandi!");
  loadPlayers();
}
loadPlayers();
