/* Máquina de estados: pregunta -> PIN -> (menú desde el aniversario) -> juego / Susigochi / página final.
 * La respuesta + el PIN forman la clave que descifra la carta, las fotos y las canciones.
 * Atajos de prueba en la dirección: ?final (página final), ?menu (fuerza el menú), ?gochi (Susigochi).
 */
(function () {
  const cfg = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  const has = (flag) => new RegExp('[?&]' + flag + '(?:&|$)').test(location.search);

  const gate = $('gate');
  const form = $('gate-form');
  const input = $('gate-input');
  const button = $('gate-button');
  const error = $('gate-error');
  const pinBox = $('pin');
  const dots = $('pin-dots');
  const VAULT = window.VAULT;
  const pinLen = (VAULT && VAULT.pinLength) || 4;

  $('gate-title').textContent = cfg.gate.title;
  $('gate-question').textContent = cfg.gate.question;
  $('pin-label').textContent = cfg.gate.pinLabel;
  input.placeholder = cfg.gate.placeholder;
  button.textContent = cfg.gate.button;
  dots.innerHTML = '<span></span>'.repeat(pinLen);

  window.SECRETS = null;
  let answer = '';
  let pin = '';
  let busy = false;

  function shake(msg) {
    error.textContent = msg;
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
  }

  // Paso 1: la pregunta (solo comprueba la respuesta; aún no descifra nada)
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy || !pinBox.hidden) return;
    busy = true;
    button.disabled = true;
    Sound.unlock(cfg);
    error.textContent = '';
    let ok = false;
    try { ok = !!(await Vault.unlock(VAULT.gate, input.value)); } catch (err) { console.error(err); }
    busy = false;
    button.disabled = false;
    if (!ok) { shake(cfg.gate.wrong); input.select(); return; }
    answer = input.value;
    input.blur();
    form.classList.add('pin-step');
    pinBox.hidden = false;
    setPin('');
  });

  // Paso 2: el PIN (forma parte de la clave)
  function setPin(v) {
    pin = v;
    dots.querySelectorAll('span').forEach((d, i) => d.classList.toggle('on', i < pin.length));
  }
  async function tryPin() {
    busy = true;
    form.classList.add('checking');
    let secrets = null;
    const key = Vault.withPin(answer, pin);
    try { secrets = await Vault.unlock(VAULT, key); } catch (err) { console.error(err); }
    form.classList.remove('checking');
    if (!secrets) { busy = false; setPin(''); shake(cfg.gate.pinWrong); return; }
    window.SECRETS = secrets;
    error.textContent = '';
    try {
      await Privates.unlock(key); // fotos personales y canciones (cifradas)
      if (cfg.audio && cfg.audio.finalSong) Sound.attach(Assets.url(cfg.audio.finalSong), 'final');
      if (cfg.audio && cfg.audio.bossSong) Sound.attach(Assets.url(cfg.audio.bossSong), 'boss');
    } catch (err) {
      console.error(err);
    }
    afterLogin();
  }
  function digit(d) {
    if (busy) return;
    Sound.unlock(cfg);
    Sound.play('tap');
    if (d === 'del') return setPin(pin.slice(0, -1));
    if (d === 'back') { // volver a la pregunta
      pinBox.hidden = true;
      form.classList.remove('pin-step');
      error.textContent = '';
      return;
    }
    if (pin.length >= pinLen) return;
    setPin(pin + d);
    if (pin.length === pinLen) setTimeout(tryPin, 120);
  }
  $('pin-pad').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) digit(b.dataset.d);
  });
  window.addEventListener('keydown', (e) => {
    if (pinBox.hidden || gate.hidden) return;
    if (/^[0-9]$/.test(e.key)) digit(e.key);
    else if (e.key === 'Backspace') digit('del');
  });

  // ---------- Después del login ----------
  // El menú aparece a partir del aniversario (fecha de inicio + 1 año)
  function menuUnlocked() {
    if (has('menu') || has('gochi')) return true;
    const s = window.SECRETS && window.SECRETS.startDate;
    if (!s) return false;
    const start = Reward.parseDate(s);
    return Date.now() >= new Date(start.getFullYear() + 1, start.getMonth(), start.getDate()).getTime();
  }

  let soundBtn = null;
  let backBtn = null;
  let game = null;
  let menuMode = false;

  function addSoundButton() {
    if (soundBtn) return;
    soundBtn = document.createElement('button');
    soundBtn.id = 'sound-btn';
    soundBtn.type = 'button';
    soundBtn.setAttribute('aria-label', 'Sonido');
    soundBtn.innerHTML = '<span>&#9835;</span>';
    soundBtn.addEventListener('click', (e) => { e.stopPropagation(); soundBtn.classList.toggle('off', Sound.toggle()); });
    soundBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(soundBtn);
  }

  function addBackButton() {
    if (backBtn) return;
    backBtn = document.createElement('button');
    backBtn.id = 'menu-back';
    backBtn.type = 'button';
    backBtn.textContent = cfg.menu.back;
    backBtn.hidden = true;
    backBtn.addEventListener('click', (e) => { e.stopPropagation(); showMenu(); });
    backBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(backBtn);
  }

  function afterLogin() {
    gate.hidden = true;
    addSoundButton();
    if (has('final')) return openFinal();
    if (!menuUnlocked()) return startGame();
    menuMode = true;
    addBackButton();
    $('menu-title').textContent = cfg.menu.title;
    $('menu-shooter').textContent = cfg.menu.shooter;
    $('menu-gochi').textContent = cfg.menu.gochi;
    $('menu-final').textContent = cfg.menu.final;
    $('menu').addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]');
      if (!b) return;
      Sound.play('tap');
      const go = b.dataset.go;
      if (go === 'shooter') startGame();
      else if (go === 'gochi') openGochi();
      else openFinal();
    });
    if (has('gochi')) openGochi(); else showMenu();
  }

  // Cierra lo que esté abierto (juego, Susigochi, página final)
  function closeAll() {
    if (game) { game.stop(); game = null; }
    Sound.stopTrack('boss', 200);
    Sound.stopTrack('final', 400);
    Susigochi.close();
    $('game').hidden = true;
    $('reward').hidden = true;
    $('menu').hidden = true;
    document.body.classList.remove('in-reward', 'in-gochi');
    if (backBtn) backBtn.hidden = true;
  }

  function showMenu() {
    closeAll();
    $('menu').hidden = false;
  }

  function startGame() {
    closeAll();
    $('game').hidden = false;
    if (backBtn) backBtn.hidden = false;
    game = Game(document.getElementById('canvas'), cfg);
    game.start();
  }

  function openGochi() {
    closeAll();
    document.body.classList.add('in-gochi');
    if (backBtn) backBtn.hidden = false;
    Susigochi.open(cfg, { onExit: showMenu, backLabel: cfg.menu.gochiBack });
  }

  function openFinal() {
    closeAll();
    if (menuMode && backBtn) backBtn.hidden = false;
    Reward.show(window.SECRETS, cfg);
    Reward.finish();
    Sound.playFinal();
  }
})();
