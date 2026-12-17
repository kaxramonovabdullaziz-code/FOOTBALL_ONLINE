
// ==================================
// FOOTBALL ONLINE — AUTH SYSTEM
// ==================================

let authLoading = false;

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
    if (status) status.textContent = "Xatolik: " + error.message;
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

async function loadProfile(session) {
  const box = document.getElementById("authBox");
  if (!box || authLoading) return;

  if (!session?.user) {
    box.innerHTML = `
      <h2>FOOTBALL ONLINE</h2>
      <p>O‘yinga Google orqali kiring.</p>
      <button onclick="signInWithGoogle()">🌐 GOOGLE ORQALI KIRISH</button>
      <p id="authStatus"></p>
    `;
    return;
  }

  authLoading = true;
  box.innerHTML = "<p>Profil yuklanmoqda...</p>";

  try {
    const user = session.user;
    const username =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Futbolchi";

    let { data: profile, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (error) throw error;

    if (!profile) {
      const result = await supabaseClient
        .from("profiles")
        .insert({
          id: user.id,
          username,
          club_name: username + " FC",
          level: 1,
          coins: 0
        })
        .select()
        .single();

      if (result.error) throw result.error;
      profile = result.data;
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
    box.textContent = "Profil xatosi: " + error.message;
  } finally {
    authLoading = false;
  }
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
    console.error("Sessiya xatosi:", error);
    return;
  }

  await loadProfile(data.session);
}

if (typeof supabaseClient !== "undefined") {
  checkLogin();

  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") {
      setTimeout(() => loadProfile(session), 0);
    }
  });
}
