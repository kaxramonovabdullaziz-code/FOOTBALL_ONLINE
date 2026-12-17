
// ==================================
// FOOTBALL ONLINE — AUTH SYSTEM
// ==================================

async function signInWithGoogle() {
  const status = document.getElementById("authStatus");

  try {
    if (status) status.textContent = "Google orqali kirilmoqda...";

    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + window.location.pathname
      }
    });

    if (error) throw error;
  } catch (error) {
    console.error("Google login:", error);
    if (status) status.textContent = "Kirishda xatolik: " + error.message;
  }
}

async function loadProfile(session) {
  const box = document.getElementById("profile");

  if (!box) return;

  if (!session || !session.user) {
    box.innerHTML = `
      <h2>FOOTBALL ONLINE</h2>
      <p>O‘yinga Google orqali kiring.</p>
      <button onclick="signInWithGoogle()">🌐 GOOGLE ORQALI KIRISH</button>
      <p id="authStatus"></p>
    `;
    return;
  }

  const user = session.user;
  const username =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Futbolchi";

  try {
    let { data: profile, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (error) throw error;

    if (!profile) {
      const { data, error: createError } = await supabaseClient
        .from("profiles")
        .insert({
          id: user.id,
          username: username,
          club_name: username + " FC",
          level: 1,
          coins: 0
        })
        .select()
        .single();

      if (createError) throw createError;
      profile = data;
    }

    box.innerHTML = `
      <h2>⚽ FUTBOLCHI PROFILI</h2>
      <p>👤 ${escapeProfileText(profile.username)}</p>
      <p>🏟️ ${escapeProfileText(profile.club_name || "Mening klubim")}</p>
      <p>⭐ LEVEL: ${Number(profile.level || 1)}</p>
      <p>🪙 TANGALAR: ${Number(profile.coins || 0)}</p>
      <p>📧 ${escapeProfileText(user.email || "")}</p>
      <input id="clubNameInput" placeholder="Yangi klub nomi">
      <button onclick="changeClubName()">KLUB NOMINI SAQLASH</button>
      <button onclick="signOutUser()">CHIQISH</button>
    `;

    if (typeof loadCloudCards === "function") {
      await loadCloudCards();
    }
if (typeof loadCloudCoins === "function") {
  await loadCloudCoins();
}
  } catch (error) {
    console.error("Profil xatosi:", error);
    box.textContent = "Profilni yuklashda xatolik: " + error.message;
  }
}

function escapeProfileText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function changeClubName() {
  const input = document.getElementById("clubNameInput");
  const clubName = input?.value.trim();

  if (!clubName) {
    alert("Klub nomini kiriting!");
    return;
  }

  const { data: userData } = await supabaseClient.auth.getUser();
  if (!userData.user) return;

  const { error } = await supabaseClient
    .from("profiles")
    .update({ club_name: clubName })
    .eq("id", userData.user.id);

  if (error) {
    alert("Xatolik: " + error.message);
    return;
  }

  alert("Klub nomi saqlandi!");
  await checkLogin();
}

async function signOutUser() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  location.reload();
}

async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  await loadProfile(data.session);
}

if (window.supabaseClient) {
  checkLogin();

  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event !== "INITIAL_SESSION") {
      setTimeout(() => loadProfile(session), 0);
    }
  });
}
