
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

// FUTBOLCHILARNI YUKLASH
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

// SAHIFALAR

function showPage(page) {
  const content = document.getElementById("content");

  if (page === "players" || page === "cards") {
    loadPlayers();
  }

  if (page === "add") {
    content.innerHTML = `
      <h2>Yangi futbolchi qo‘shish</h2>
      <input id="playerName" placeholder="Futbolchi ismi">
      <input id="playerClub" placeholder="Klubi">
      <input id="playerCountry" placeholder="Davlati">
      <input id="playerImage" placeholder="Rasm URL">
      <label>OVR</label><input id="playerRating" type="number" value="75">
      <label>Tezlik</label><input id="playerSpeed" type="number" value="75">
      <label>Zarba</label><input id="playerShot" type="number" value="75">
      <label>Pas</label><input id="playerPass" type="number" value="75">
      <label>Himoya</label><input id="playerDefense" type="number" value="75">
      <label>Kuch</label><input id="playerPower" type="number" value="75">
      <button onclick="addPlayer()">Saqlash</button>
    `;
  }

  if (page === "gifts") {
    showGiftPage();
  }
}

  if (page === "add") {
    content.innerHTML = `
      <h2>Yangi futbolchi qo‘shish</h2>
      <input id="playerName" placeholder="Futbolchi ismi">
      <input id="playerClub" placeholder="Klubi">
      <input id="playerCountry" placeholder="Davlati">
      <input id="playerImage" placeholder="Rasm URL">

      <label>OVR</label>
      <input id="playerRating" type="number" value="75">

      <label>Tezlik</label>
      <input id="playerSpeed" type="number" value="75">

      <label>Zarba</label>
      <input id="playerShot" type="number" value="75">

      <label>Pas</label>
      <input id="playerPass" type="number" value="75">

      <label>Himoya</label>
      <input id="playerDefense" type="number" value="75">

      <label>Kuch</label>
      <input id="playerPower" type="number" value="75">

      <button onclick="addPlayer()">Saqlash</button>
    `;
  }
}

let giftTarget = null;

async function showGiftPage() {
  const content = document.getElementById("content");

  const { data: authData } = await supabaseClient.auth.getUser();
  const user = authData?.user;

  if (!user) {
    content.innerHTML = "<h2>Avval Google orqali tizimga kiring.</h2>";
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || profile?.role !== "admin") {
    content.innerHTML = "<h2>Admin huquqi talab qilinadi.</h2>";
    return;
  }

  const { data: cards, error: cardsError } = await supabaseClient
    .from("players")
    .select("id,name,rating")
    .order("name");

  if (cardsError) {
    content.innerHTML = "<h2>Kartalarni yuklashda xatolik: " +
      escapeHTML(cardsError.message) + "</h2>";
    return;
  }

  window.giftCards = cards || [];

  content.innerHTML = `
    <h2>🎁 O‘yinchiga sovg‘a yuborish</h2>

    <input id="giftClub" placeholder="O‘yinchi klub nomi">
    <button onclick="searchGiftPlayer()">🔎 Qidirish</button>

    <div id="giftSearchResult"></div>

    <hr>

    <label>Tanga miqdori</label>
    <input id="giftCoins" type="number" min="0" value="0">

    <label>Futbolchi kartasi</label>
    <select id="giftCard">
      <option value="">Karta yubormaslik</option>
      ${window.giftCards.map(p =>
        `<option value="${p.id}">${escapeHTML(p.name)} — OVR ${p.rating}</option>`
      ).join("")}
    </select>

    <button onclick="sendGift()">🎁 SOVG‘ANI YUBORISH</button>
    <p id="giftStatus"></p>
  `;
}

async function searchGiftPlayer() {
  const club = document.getElementById("giftClub").value.trim();
  const result = document.getElementById("giftSearchResult");

  giftTarget = null;

  if (!club) {
    result.textContent = "Klub nomini kiriting.";
    return;
  }

  result.textContent = "Qidirilmoqda...";

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id,club_name")
    .ilike("club_name", `%${club}%`)
    .limit(10);

  if (error) {
    result.textContent = "Xatolik: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    result.textContent = "O‘yinchi topilmadi.";
    return;
  }

  result.innerHTML = data.map((p, index) => `
    <button onclick="selectGiftTarget(${index})">
      ${escapeHTML(p.club_name)}
    </button>
  `).join("");

  window.giftSearchResults = data;
}

function selectGiftTarget(index) {
  giftTarget = window.giftSearchResults[index];

  document.getElementById("giftSearchResult").textContent =
    "Tanlandi: " + giftTarget.club_name;
}

async function sendGift() {
  const status = document.getElementById("giftStatus");

  if (!giftTarget) {
    status.textContent = "Avval o‘yinchini qidiring va tanlang.";
    return;
  }

  const coins = Number(document.getElementById("giftCoins").value);
  const cardValue = document.getElementById("giftCard").value;
  const playerId = cardValue ? Number(cardValue) : null;

  if (!Number.isSafeInteger(coins) || coins < 0) {
    status.textContent = "Tanga miqdori noto‘g‘ri.";
    return;
  }

  if (coins === 0 && playerId === null) {
    status.textContent = "Tanga yoki karta tanlang.";
    return;
  }

  if (!confirm(giftTarget.club_name + " klubiga sovg‘a yuborilsinmi?")) {
    return;
  }

  status.textContent = "Sovg‘a yuborilmoqda...";

  const { data, error } = await supabaseClient.rpc("send_gift", {
    p_club_name: giftTarget.club_name,
    p_coins: coins,
    p_player_id: playerId
  });

  if (error) {
    status.textContent = "Xatolik: " + error.message;
    return;
  }

  status.textContent =
    "Sovg‘a yuborildi! Tanga: " + data.coins_sent +
    " | Karta qo‘shildi: " + (data.card_added ? "Ha" : "Yo‘q");

  giftTarget = null;
}

// YANGI FUTBOLCHI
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
    alert("Xatolik: " + error.message);
    return;
  }

  alert("Futbolchi saqlandi!");
  loadPlayers();
}

// FUTBOLCHILAR RO‘YXATI
function renderPlayers() {
  const content = document.getElementById("content");

  content.innerHTML = `
    <h2>Futbolchilar kartalari</h2>
<button onclick="importDefaultPlayers()" style="padding:14px;background:#d4a52c;color:#111;border:0;border-radius:10px;font-weight:bold;width:100%;margin:12px 0">
⚽ 72 TA FUTBOLCHINI BAZAGA QO‘SHISH
</button>
    <button onclick="importDefaultPlayers()">
  ⚽ 72 TA FUTBOLCHINI BAZAGA QO‘SHISH
</button>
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
        <button onclick="editPlayer(${p.id})">Tahrirlash</button>
        <button onclick="deletePlayer(${p.id})">O‘chirish</button>
      </div>
    `;
  });
}

// FUTBOLCHINI TAHRIRLASH
function editPlayer(id) {
  const p = players.find(player => player.id === id);
  if (!p) return;

  document.getElementById("content").innerHTML = `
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
    <label>Kuch</label>
    <input id="editPower" type="number" value="${p.power}">

    <button onclick="savePlayer(${p.id})">O‘zgarishlarni saqlash</button>
    <button onclick="loadPlayers()">Orqaga</button>
  `;
}

// O‘ZGARISHLARNI SAQLASH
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

// FUTBOLCHINI O‘CHIRISH
async function deletePlayer(id) {
  if (!confirm("Futbolchini o‘chirmoqchimisiz?")) return;

  const { error } = await supabaseClient
    .from("players")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Xatolik: " + error.message);
    return;
  }

  alert("Futbolchi o‘chirildi!");
  loadPlayers();
}

// BOSHLANG‘ICH YUKLASH
loadPlayers();
async function importDefaultPlayers() {
  const defaultPlayers = [
    ['Akbar T.','GK',62],['Bobur K.','DEF',61],['Jasur M.','DEF',62],['Aziz N.','DEF',60],['Otabek S.','DEF',61],
    ['Dilshod A.','MID',63],['Rustam Q.','MID',62],['Sherzod B.','MID',63],['Anvar Y.','MID',61],['Hamza J.','FWD',64],['Umid Z.','FWD',63],
    ['Farhod L.','GK',58],['Sanjar E.','DEF',64],['Nodir V.','DEF',66],['Ravshan D.','DEF',65],['Bekzod H.','MID',66],['Lazizbek O.','MID',65],
    ['Azizbek P.','MID',67],['Mirzo G.','MID',64],['Jamshid F.','FWD',66],['Temur R.','FWD',67],['Doston U.','FWD',65],
    ['Shomurodov','FWD',74],['Masharipov','MID',72],['Fayzullaev','MID',73],['Nico Williams','FWD',79],['Gakpo','FWD',78],['Havertz','FWD',78],
    ['Gündoğan','MID',78],['Tchouaméni','MID',79],['Gavi','MID',78],['Zubimendi','MID',78],['Konaté','DEF',78],['Koundé','DEF',78],
    ['Walker','DEF',79],['Stones','DEF',78],['Raya','GK',79],['Onana','GK',77],
    ['Rodrygo','FWD',82],['Salah','FWD',87],['Kane','FWD',87],['Lewandowski','FWD',86],['Lautaro','FWD',86],['Saka','FWD',86],['Raphinha','FWD',85],
    ['De Bruyne','MID',87],['Foden','MID',87],['Valverde','MID',86],['Musiala','MID',86],['Ødegaard','MID',86],['Kimmich','MID',85],['Modrić','MID',84],['Camavinga','MID',83],
    ['Dias','DEF',87],['Rüdiger','DEF',85],['Hakimi','DEF',85],['Alexander-Arnold','DEF',85],['Carvajal','DEF',84],['Gvardiol','DEF',84],
    ['Alisson','GK',87],['Ter Stegen','GK',86],
    ['Mbappé','FWD',91],['Haaland','FWD',91],['Vinícius Jr','FWD',90],['Yamal','FWD',89],['Bellingham','MID',90],['Rodri','MID',89],['Pedri','MID',88],
    ['Van Dijk','DEF',89],['Saliba','DEF',88],['Courtois','GK',89]
  ];

  const { data, error } = await supabaseClient
    .from('players')
    .select('name');

  if (error) {
    alert('Xatolik: ' + error.message);
    return;
  }

  const existing = new Set((data || []).map(p => p.name.toLowerCase()));

  const newPlayers = defaultPlayers
    .filter(p => !existing.has(p[0].toLowerCase()))
    .map(p => ({
      name: p[0],
      club: '',
      country: '',
      image: '',
      rating: p[2],
      speed: p[2],
      shot: p[2],
      pass: p[2],
      defense: p[2],
      power: p[2]
    }));

  if (!newPlayers.length) {
    alert('Barcha futbolchilar bazada mavjud!');
    return;
  }

  const { error: insertError } = await supabaseClient
    .from('players')
    .insert(newPlayers);

  if (insertError) {
    alert('Xatolik: ' + insertError.message);
    return;
  }

  alert(newPlayers.length + ' ta futbolchi qo‘shildi!');
  loadPlayers();
}
