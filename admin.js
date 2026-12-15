let players = [];

function showPage(page) {
  const content = document.getElementById("content");

  if (page === "players" || page === "cards") {
    renderPlayers();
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

function addPlayer() {
  const name = document.getElementById("playerName").value.trim();

  if (!name) {
    alert("Futbolchi ismini kiriting!");
    return;
  }

  players.push({
    id: Date.now(),
    name,
    club: document.getElementById("playerClub").value,
    country: document.getElementById("playerCountry").value,
    image: document.getElementById("playerImage").value,
    rating: Number(document.getElementById("playerRating").value),
    speed: Number(document.getElementById("playerSpeed").value),
    shot: Number(document.getElementById("playerShot").value),
    pass: Number(document.getElementById("playerPass").value),
    defense: Number(document.getElementById("playerDefense").value),
    power: Number(document.getElementById("playerPower").value)
  });

  renderPlayers();
}

function renderPlayers() {
  const content = document.getElementById("content");

  content.innerHTML = `
    <h2>Futbolchilar kartalari</h2>
    <button onclick="showPage('add')">+ Yangi futbolchi</button>
    <div id="playerList"></div>
  `;

  const list = document.getElementById("playerList");

  players.forEach((p) => {
    list.innerHTML += `
      <div style="padding:12px;margin:12px 0;background:#292929;border-radius:12px">
        ${p.image ? `<img src="${p.image}" style="width:100px;height:120px;object-fit:cover">` : ""}
        <h3>${p.name}</h3>
        <p>${p.club} | ${p.country}</p>
        <h2>OVR ${p.rating}</h2>
        <p>Tezlik: ${p.speed} | Zarba: ${p.shot}</p>
        <p>Pas: ${p.pass} | Himoya: ${p.defense}</p>
        <p>Kuch: ${p.power}</p>
        <button onclick="deletePlayer(${p.id})">O‘chirish</button>
      </div>
    `;
  });
}

function deletePlayer(id) {
  players = players.filter(p => p.id !== id);
  renderPlayers();
}
