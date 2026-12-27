
/* ==================================================
   PLAYER CREATE — BIRINCHI KIRISHDA FUTBOLCHI YARATISH
   Profil localStorage'da saqlanadi.
================================================== */

(function () {
  const SAVE_KEY = 'fo_created_player';

  function getPlayer() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY));
    } catch (e) {
      return null;
    }
  }

  function addCreateScreen() {
    if (document.getElementById('createPlayerScreen')) return;

    const screen = document.createElement('section');
    screen.id = 'createPlayerScreen';
    screen.className = 'screen';

    screen.innerHTML = `
      <div class="createPlayerBox">
        <h1>FUTBOLCHINGNI YARAT</h1>
        <p>O‘zingning futbolchingni yarat va maydonga tush!</p>

        <input id="newPlayerName"
          type="text"
          maxlength="18"
          placeholder="Futbolchi ismi">

        <label>O‘YINCHI POZITSIYASI</label>
        <select id="newPlayerPosition">
          <option value="ST">ST — Hujumchi</option>
          <option value="LW">LW — Chap qanot</option>
          <option value="RW">RW — O‘ng qanot</option>
          <option value="CAM">CAM — Hujumkor yarim himoya</option>
          <option value="CM">CM — Yarim himoya</option>
          <option value="CDM">CDM — Tayanch yarim himoya</option>
          <option value="CB">CB — Himoyachi</option>
          <option value="LB">LB — Chap himoyachi</option>
          <option value="RB">RB — O‘ng himoyachi</option>
          <option value="GK">GK — Darvozabon</option>
        </select>

        <button id="saveCreatedPlayer">FUTBOLCHINI YARATISH</button>
      </div>
    `;

    document.body.appendChild(screen);

    const style = document.createElement('style');
    style.textContent = `
      #createPlayerScreen {
        position:fixed;
        inset:0;
        z-index:99999;
        background:#080808;
        color:#fff;
        display:none;
        align-items:center;
        justify-content:center;
        padding:20px;
        box-sizing:border-box;
      }

      #createPlayerScreen.active {
        display:flex;
      }

      .createPlayerBox {
        width:min(420px,100%);
        text-align:center;
        padding:25px;
        border:1px solid #b99136;
        border-radius:16px;
        background:#111;
        box-sizing:border-box;
      }

      .createPlayerBox h1 {
        color:#e6bd55;
        font-size:23px;
      }

      .createPlayerBox p {
        color:#aaa;
        font-size:14px;
      }

      .createPlayerBox input,
      .createPlayerBox select {
        width:100%;
        box-sizing:border-box;
        padding:14px;
        margin:12px 0;
        color:white;
        background:#222;
        border:1px solid #80672e;
        border-radius:8px;
        font-size:16px;
      }

      .createPlayerBox label {
        display:block;
        text-align:left;
        color:#d9b34e;
        font-size:12px;
        margin-top:10px;
      }

      #saveCreatedPlayer {
        width:100%;
        padding:15px;
        margin-top:18px;
        border:0;
        border-radius:8px;
        color:#111;
        background:linear-gradient(90deg,#b58a2d,#ffe18a);
        font-weight:bold;
        font-size:15px;
      }
    `;
    document.head.appendChild(style);

    document.getElementById('saveCreatedPlayer').onclick = function () {
      const name = document.getElementById('newPlayerName').value.trim();
      const position = document.getElementById('newPlayerPosition').value;

      if (!name) {
        alert('Futbolchi ismini yoz!');
        return;
      }

      const player = {
        name: name,
        position: position,
        createdAt: Date.now()
      };

      localStorage.setItem(SAVE_KEY, JSON.stringify(player));
       if (typeof window.showMenuPlayer === 'function') {
  window.showMenuPlayer();
       }

      screen.classList.remove('active');

      if (typeof window.show === 'function') {
        window.show('modes');
      }
    };
  }

  function setup() {
    addCreateScreen();

    const playButton = document.querySelector('#home .playMain');

    if (playButton) {
      playButton.onclick = function () {
        if (typeof window.goLandscape === 'function') {
          window.goLandscape();
        }

        if (getPlayer()) {
          window.show('modes');
        } else {
          window.show('createPlayerScreen');
        }
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }

  window.getCreatedPlayer = getPlayer;
})();
// MENYU UCHUN 3D FUTBOLCHI JOYI
let menuRenderer = null;
let menuFigure = null;

function showMenuPlayer() {
  const box = document.getElementById('menuPlayer3D');
  const player = window.getCreatedPlayer && window.getCreatedPlayer();

  if (!box || !player || typeof THREE === 'undefined' ||
      typeof createPlayer !== 'function') return;

  if (menuRenderer) {
    menuRenderer.dispose();
    menuRenderer.domElement.remove();
  }

  box.innerHTML = '';

  const menuScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 1.6, 8);
  camera.lookAt(0, 1.5, 0);

  menuScene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));

  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(3, 6, 5);
  menuScene.add(light);

  menuFigure = createPlayer(0, 0, {
    kit: 0x171717,
    accent: 0xe3bd55,
    shorts: 0x111111,
    socks: 0x171717,
    boot: 0xe3bd55,
    num: 10,
    numColor: 0xffffff,
    hairStyle: 0
  }, menuScene);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  menuRenderer = renderer;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  box.appendChild(renderer.domElement);

  function resize() {
    const w = box.clientWidth || 300;
    const h = box.clientHeight || 400;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();
  window.addEventListener('resize', resize);

  function animateMenu() {
    if (!menuRenderer) return;
    requestAnimationFrame(animateMenu);
    if (menuFigure) menuFigure.rotation.y += 0.005;
    renderer.render(menuScene, camera);
  }

  animateMenu();

  const info = document.createElement('div');
  info.className = 'menuPlayerInfo';
  info.innerHTML = `
    <b>${player.name}</b>
    <span>${player.position}</span>
  `;
  box.appendChild(info);
}

document.addEventListener('DOMContentLoaded', showMenuPlayer);
