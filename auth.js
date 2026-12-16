
// GOOGLE ORQALI KIRISH
async function signInWithGoogle() {
  const status = document.getElementById("authStatus");

  try {
    status.textContent = "Google orqali kirish...";

    if (!window.supabase || !supabaseClient) {
      throw new Error("Supabase yuklanmagan!");
    }

    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "https://kaxramonovabdullaziz-code.github.io/FOOTBALL_ONLINE/"
      }
    });

    if (error) throw error;

  } catch (error) {
    status.textContent = "Xatolik: " + error.message;
    console.error(error);
  }
}

// PROFILNI YUKLASH VA YARATISH
async function loadProfile(session) {
  const box = document.getElementById("authBox");
  if (!box) return;

  if (!session) {
    box.innerHTML = `
      <h3>⚽ FOOTBALL ONLINE</h3>
      <p>O‘yinga Google orqali kiring.</p>
      <button onclick="signInWithGoogle()">🌐 GOOGLE ORQALI KIRISH</button>
      <p id="authStatus"></p>
    `;
    return;
  }

  box.textContent = "Profil yuklanmoqda...";

  const user = session.user;
  const username =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Player";

  let { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    box.textContent = "Profil xatosi: " + error.message;
    return;
  }

  if (!profile) {
    const result = await supabaseClient
      .from("profiles")
      .insert({
        id: user.id,
        username: username
      })
      .select()
      .single();

    profile = result.data;
    error = result.error;
  }

  if (error) {
    box.textContent = "Profil xatosi: " + error.message;
    return;
  }

  const title = document.createElement("h3");
  title.textContent = "✅ XUSH KELIBSIZ!";

  const name = document.createElement("p");
  name.textContent = "👤 " + (profile.username || username);

  const club = document.createElement("p");
  club.textContent = "🏟 " + (profile.club_name || "My Club");

  const level = document.createElement("p");
  level.textContent = "⭐ LEVEL " + (profile.level || 1);

  const email = document.createElement("p");
  email.textContent = user.email || "";

  const logout = document.createElement("button");
  logout.textContent = "CHIQISH";
  logout.onclick = signOutUser;

  const clubInput = document.createElement("input");
clubInput.id = "clubInput";
clubInput.placeholder = "Yangi klub nomi";

const saveClub = document.createElement("button");
saveClub.textContent = "KLUB NOMINI SAQLASH";
saveClub.onclick = changeClubName;

box.replaceChildren(
  title, name, club, level,
  clubInput, saveClub, email, logout
);

if (typeof loadCloudCards === "function") {
  await loadCloudCards();
}
}
// SESSIYANI TEKSHIRISH
async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  await loadProfile(data.session);
}

// KIRISH HOLATINI KUZATISH
supabaseClient.auth.onAuthStateChange((event, session) => {
  if (event === "INITIAL_SESSION") return;
  loadProfile(session);
});

// HISOBDAN CHIQISH
async function signOutUser() {
  await supabaseClient.auth.signOut();
  location.reload();
}

checkLogin();
// KLUB NOMINI O'ZGARTIRISH
async function changeClubName() {
  const input = document.getElementById("clubInput");
  const newName = input.value.trim();

  if (!newName) {
    alert("Klub nomini kiriting!");
    return;
  }

  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    alert("Qaytadan Google orqali kiring!");
    return;
  }

  const { data, error } = await supabaseClient
    .from("profiles")
    .update({ club_name: newName })
    .eq("id", userData.user.id)
    .select("club_name")
    .single();

  if (error) {
    alert("Xatolik: " + error.message);
    return;
  }

  const clubText = document.querySelector("#authBox p");
  if (clubText) clubText.textContent = "🏟 " + data.club_name;

  alert("Klub nomi muvaffaqiyatli saqlandi!");
}
