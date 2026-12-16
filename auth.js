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

// FOYDALANUVCHINI TEKSHIRISH
async function checkLogin() {
  const { data } = await supabaseClient.auth.getSession();

  const box = document.getElementById("authBox");

  if (data.session) {
    box.innerHTML = `
      <h3>✅ Xush kelibsiz!</h3>
      <p>${data.session.user.email}</p>
      <button onclick="signOutUser()">Chiqish</button>
    `;
  }
}

// HISOBDAN CHIQISH
async function signOutUser() {
  await supabaseClient.auth.signOut();
  location.reload();
}

window.addEventListener("load", checkLogin);
