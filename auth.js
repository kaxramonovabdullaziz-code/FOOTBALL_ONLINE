// GOOGLE ORQALI KIRISH
async function signInWithGoogle() {
  const status = document.getElementById("authStatus");

  status.textContent = "Google orqali kirish...";

  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: "https://kaxramonovabdullaziz-code.github.io/FOOTBALL_ONLINE/"
    }
  });

  if (error) {
    status.textContent = "Xatolik: " + error.message;
  }
}

// FOYDALANUVCHINI KO‘RSATISH
function showUser(session) {
  const box = document.getElementById("authBox");
  if (!box) return;

  if (session) {
    box.innerHTML = `
      <h3>✅ XUSH KELIBSIZ!</h3>
      <p>${session.user.email}</p>
      <button onclick="signOutUser()">CHIQISH</button>
    `;
  } else {
    box.innerHTML = `
      <h3>⚽ FOOTBALL ONLINE</h3>
      <p>O‘yinga Google orqali kiring.</p>
      <button onclick="signInWithGoogle()">🌐 GOOGLE ORQALI KIRISH</button>
      <p id="authStatus"></p>
    `;
  }
}

// SESSIYANI TEKSHIRISH
async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  showUser(data.session);
}

// KIRISH HOLATINI KUZATISH
supabaseClient.auth.onAuthStateChange((event, session) => {
  showUser(session);
});

// HISOBDAN CHIQISH
async function signOutUser() {
  await supabaseClient.auth.signOut();
  location.reload();
}

checkLogin();
