/* ============================================================
 *  TODO lo personalizable vive aquí.
 *  Lo secreto (fecha de inicio, carta, texto de "te quiero")
 *  NO va aquí: se cifra con tools/encrypt.html -> vault-data.js
 * ============================================================ */
window.CONFIG = {
  // --- Entrada ---
  gate: {
    title: 'Hola, mi bebé.',
    question: '¿Cuál es la capital más cute de África?',
    placeholder: 'tu respuesta…',
    button: 'Entrar',
    wrong: '¿YA NI TE ACUERDAS?',
    pinLabel: 'Ahora el PIN secreto',  // segundo paso: teclado numérico (el PIN también cifra)
    pinWrong: 'PIN incorrecto…',
    // Las respuestas válidas se definen al cifrar (tools/encrypt.html),
    // aquí solo se normaliza lo que escriba (mayúsculas, tildes, v/b).
  },

  // --- Personajes ---
  names: {
    player: 'Sofía',
    boss: 'Susi',
    nicknames: ['Baby', 'Sofía', 'boñiguita', 'mi bebé', 'bebé'],
  },

  // --- Sprites (Fase 6: rutas a las fotos recortadas) ---
  sprites: {
    player: { normal: 'assets/img/player/normal.webp', hurt: 'assets/img/player/hurt.webp', win: 'assets/img/player/win.webp' },
    // love: Susi sonriente (enamorado) en la escena final · defeated: opcional, si no se usa la herida
    boss: { normal: 'assets/img/boss/normal.webp', hurt: 'assets/img/boss/hurt.webp', defeated: null, love: 'assets/img/boss/love.webp' },
    // chuche: varias fotos, cada una sale al azar · ovillo: foto del power-up de disparo doble
    heart: 'assets/img/items/heart.webp',   // vidas del HUD (corazón anatómico)
    items: { chuche: ['assets/img/items/chuche.webp', 'assets/img/items/lollipop.webp', 'assets/img/items/candies.webp', 'assets/img/items/mochis.webp'], te: 'assets/img/items/tea.webp', ovillo: 'assets/img/items/ovillo.webp' },
    enemies: {
      gymrat: 'assets/img/enemies/gymrat.webp',
      performative: 'assets/img/enemies/performative.webp',
      cayetano: 'assets/img/enemies/cayetano.webp',
      indie: 'assets/img/enemies/indie.webp',
      fife: 'assets/img/enemies/fife.webp',
    },
  },

  // --- Dificultad ---
  difficulty: {
    lives: 3,
    playerSpeed: 1.0,       // multiplicador del arrastre del dedo
    fireRateMs: 260,        // disparo automático
    bulletSpeed: 480,       // px/s en el lienzo lógico
    invulnerableMs: 1200,   // tras recibir un golpe
  },

  // --- Historia: telón antes de cada oleada y antes del jefe ---
  // (borradores, salvo el primero: reescríbelos a tu gusto)
  story: {
    tapHint: 'toca para continuar',
    typeSpeed: 38, // letras por segundo
    beforeWave: [
      'He aquí una chica. Era bonita, inteligente y graciosa. Pero era soltera, y desgraciadamente, su gusto en los hombres horrible...',
      'Su misándria crecía. Los pretendientes eran interminables...',
      'Estudiar ADE no ayudaba, por supuesto. El ecosistema germinaba cayetanos sin parar.',
      'Casi pareció caer en las argucias masculinas. En el engaño y la performance de aquel que pretende...',
      'Muy a nuestro pesar, perdió el tiempo con aquellos cuyas únicas preocupaciones eran el futbol y la fiesta.',
    ],
    beforeBoss: 'Y poniendo fin a la contienda, he aquí el chico.',
  },

  // --- Oleadas: una por tipo de enemigo, en este orden (cambia el orden de la lista para reordenar) ---
  // type: clave del enemigo (ver sprites.enemies) · count: cuántos · hp: golpes para morir · size: altura en px
  // speed: velocidad al moverse · pause: [min,max] s que se quedan quietos · wobble: [amplitud, frecuencia] de balanceo
  // maxY: hasta dónde bajan · fireMs: [min,max] entre disparos · bulletSpeed: px/s · color: partículas al morir
  // Extras por tipo: indie.shots · gymrat.charge{everyMs,speed} · cayetano.spread (rad) · performative.zig · fife.burst/burstGapMs
  waves: [
    { type: 'indie',        count: 6, hp: 4, size: 64, speed: 55,  pause: [0.6, 1.6], wobble: [14, 1.3], accel: 2.5, fireMs: [2200, 3600], shots: 3, bulletSpeed: 110, color: '#e0628f' },
    { type: 'gymrat',       count: 5, hp: 8, size: 90, speed: 45,  pause: [0.4, 1.2], wobble: [6, 1],    accel: 3,   fireMs: [2400, 3800], bulletSpeed: 105, color: '#5a5568', maxY: 200,
      charge: { everyMs: [4500, 7000], speed: 300 } },
    { type: 'cayetano',     count: 5, hp: 6, size: 96, speed: 75,  pause: [0.2, 0.9], wobble: [20, 1.8], accel: 3,   fireMs: [2600, 4000], bulletSpeed: 135, color: '#e8a317', spread: 0.38 },
    { type: 'performative', count: 5, hp: 6, size: 84, speed: 120, pause: [0.1, 0.5], wobble: [10, 2.5], accel: 6,   fireMs: [2000, 3200], bulletSpeed: 140, color: '#2f9e73', zig: 45 },
    { type: 'fife',         count: 5, hp: 6, size: 80, speed: 170, pause: [0.2, 0.7], wobble: [0, 1],    accel: 8,   fireMs: [2600, 4000], bulletSpeed: 185, color: '#e8603c', burst: 3, burstGapMs: 110 },
  ],

  // --- Power-ups: caen al matar enemigos con esta probabilidad ---
  powerups: {
    dropChance: 0.22,
    weights: { chuche: 3, te: 2, ovillo: 2 }, // la chuche solo cae si le falta vida
    fallSpeed: 70,
    yarnMs: 8000,    // ovillo de crochet: disparo doble
    shieldMs: 10000, // té: escudo (absorbe 1 golpe, caduca)
  },

  // --- Jefe final (Susi) ---
  // hp: golpes para vencerlo · 3 fases (a 2/3 y 1/3 de vida) · lineMs: duración de cada frase
  // Ataques por fase (todos opcionales): ring (círculo) · aim (apuntado) · spiral (espiral) · fan (abanico) · cover (portada apuntada, cada coverMs)
  boss: {
    size: 150,
    hp: 80,
    lineMs: 2600,
    dropEveryS: [9, 13], // cada cuánto le cae un power-up durante el combate
    phases: [
      { amp: 80,  freq: 0.8, ringMs: 2000, ringN: 10, ringSpeed: 95,  aimMs: 1100, aimSpeed: 150, coverMs: 7500 },
      { amp: 100, freq: 1.0, spiralMs: 180, arms: 2, spiralSpeed: 115, turn: 2.2, aimMs: 1500, aimSpeed: 160, fanMs: 2800, fanSpeed: 140, coverMs: 6500 },
      { amp: 120, freq: 1.3, spiralMs: 170, arms: 3, spiralSpeed: 105, turn: 2.6, ringMs: 3200, ringN: 12, ringSpeed: 105, aimMs: 1300, aimSpeed: 175, coverMs: 5500 },
    ],
  },

  // --- Bocadillos de los enemigos (borradores: reescríbelos) ---
  dialogue: {
    everyS: [2.5, 5],   // cada cuánto habla alguno
    showMs: 2400,
    deathChance: 0.35,  // prob. de soltar una última frase al morir
    deathShowMs: 1300,
    lines: {
      indie: ['Eso es muy mainstream', '¿Has visto mi fanzine?', 'Tengo el vinilo de eso', 'Mi ex estaba loca', 'Voy a abrir un podcast'],
      gymrat: ['¡Día sin piernas, día perdido!', '¿Cuánto levantas, bro?', 'Estoy en volumen', 'Te ayudo con las sentadillas nena', '200g de proteína, mi reina','Mira como moggeo','Bro soy literalmente Sung Jin-Woo'],
      cayetano: ['¡Y a veces se me olvida!', 'Mi padre conoce al dueño', 'Padre rico, padre pobre', '¿Tú dónde veraneas?', 'Un gin-tonic y ya'],
      performative: ['¿Has leído a Rosa Montero?', 'Este matcha está brutal', 'Soy un hombre deconstruido', 'Los hombres deberían desarrolar inteligencia emocional', 'Hace falta más empatía, ¿sabes?'],
      fife: ['¿Quién viene al after?', 'Esta noche triunfo, bro', 'Hoy hay fiesta, ¿no?', 'Cuanta aura bro', 'Tía, dame tu Insta', '¿Un fifita?'],
    },
    // Diálogos del jefe (borrador: los reescribe el usuario). El último, `final`, es fijo.
    boss: {
      intro: ['Cómo te atreves...Darle atención a todos esos hombres', 'Soy Susi. ¡Te voy a yappear!'],
      phase2: ['No está mal, déjame hablarte de Kant...', '¡¿Cómmo que eres comunista?!'],
      phase3: ['Mi bebé, esto no me lo esperaba...', '¡Prepárate, esto acaba de empezar!'],
      defeated: ['Ay... mi corazoncito, Sofía.', 'Siempre supe que ocurruría.'],
      final: '¿Te gustaría empezar 2026 conmigo?',
      // Breve diálogo entre los dos tras vencerlo (borrador: lo escribe el usuario). who: 'player' | 'boss'
      finale: [
        { who: 'player', text: 'Claro que sí, Susi.' },
        { who: 'boss', text: '¿De verdad? ¿Ahora? ¿Por fín?' },
        { who: 'player', text: 'Ahora. Te quiero.' },
      ],
    },
    death: {
      indie: ['Qué mainstream...', 'Mi fanzine...'],
      gymrat: ['¡Mi proteína!', 'Se me fue la serie...'],
      cayetano: ['Se lo digo a mi padre', 'Qué fuerte...'],
      performative: ['Mi libro...', 'Mi matcha...'],
      fife: ['¡Falta, árbitro!', 'Mi noche arruinada...'],
    },
  },

  // --- Pantalla final (recompensa). La fecha, el "te quiero" y la carta van cifrados (vault-data.js) ---
  reward: {
    title: 'Felicidades mi bebé.',
    togetherTitle: 'Llevamos juntos',
    countdownTitle: 'Para cumplir un año',
    anniversaryDone: '¡Ya cumplimos un año!',
    letterTitle: 'Una cartita para ti',
    coverTitle: 'Para Sofía',
    letterHint: 'arrastra el dedo de lado a lado para romper el papel',
    units: { years: 'años', months: 'meses', days: 'días', hours: 'horas', minutes: 'min', seconds: 'seg' },
    // Fotos de la pantalla final (dark academia)
    images: {
      bg: 'assets/img/decor/library-bg.webp',            // fondo: librerías antiguas
      full: 'assets/img/player/full.webp',               // Sofía de cuerpo completo junto a la ventana
      shelf: 'assets/img/decor/shelf.webp',              // foto de vuestros libros, pegada con cinta
      yarnOrange: 'assets/img/decor/yarn-orange.webp',   // ovillos de crochet
      yarnYellow: 'assets/img/decor/yarn-yellow.webp',
      scene: 'assets/img/decor/scene.webp',   // ventana con el Monet en el cristal, cortinas y tu mueble con libros y vela
      parasol: 'assets/img/decor/parasol.webp',          // cuadro enmarcado
      quill: 'assets/img/decor/quill.webp',
      booksOpen: 'assets/img/decor/books-open.webp',
      hourglass: 'assets/img/decor/hourglass.webp',
      flower: 'assets/img/decor/flower.webp',
      mochis: 'assets/img/items/mochis.webp',
      selfie1: 'assets/img/decor/selfie1.webp',          // fotos vuestras
      selfie2: 'assets/img/decor/selfie2.webp',
      booksStack: 'assets/img/decor/books-stack.webp',
      lollipop: 'assets/img/items/lollipop.webp',
      candies: 'assets/img/items/candies.webp',
      scarf: 'assets/img/decor/scarf.webp',
      crepe: 'assets/img/decor/crepe.webp',
    },
    // Textos bajo las fotos (vacíos = sin texto)
    shelfCaption: '',
    paintingCaption: '',
    selfieCaption: '',
    // Posicion de la llama de la vela en la escena (porcentaje del ancho y del alto) para su brillo parpadeante
    heartsMs: 3200,     // duración de los corazones antes de la transición
    lineMs: 3200,       // cada frase del diálogo final (toque para saltar)
  },

  // --- Textos de la interfaz del juego ---
  ui: {
    wave: 'oleada',
    dead: 'Uy… otra vez',
    retry: 'toca para reintentar',
    bossPlaceholder: 'Aquí vendrá el final (Fase 5)',
    boss: 'Boss',
    playAgain: 'toca para jugar otra vez',
  },

  // --- Audio: canción de la pantalla final. Va cifrada (private-src/assets/audio/final.mp3 -> assets/private/) ---
  audio: {
    finalSong: 'assets/audio/final.mp3', volume: 0.8, loop: true,
    bossSong: 'assets/audio/boss.mp3', bossVolume: 0.6,   // música del combate con Susi (privada, cifrada)
    sfxVolume: 0.9,
    // Vocecitas de los diálogos (estilo Deltarune): f = tono base en Hz, type = onda, gain = volumen
    voices: {
      boss: { f: 130, type: 'square', gain: 0.055 },
      player: { f: 330, type: 'triangle', gain: 0.08 },
      story: { f: 200, type: 'triangle', gain: 0.04 },
    },
    charsPerSec: 30,   // velocidad a la que se escribe el texto de los diálogos
  }, // privada: ver tools/protect-private.js

  // --- Recortes de fotos reales (estilo collage) ---
  art: {
    // Balas con foto, por tipo de enemigo (h = altura en px; spin = giro; face = ángulo de la punta del dibujo).
    // Sin foto para un tipo (p. ej. cayetano) se dibuja una forma.
    bullets: {
      player: { src: 'assets/img/bullets/star.webp', h: 20, spin: 3 },               // estrella de fieltro
      indie: { src: 'assets/img/bullets/vinyl.webp', h: 30, spin: 2.5 },             // disco de vinilo
      gymrat: { src: 'assets/img/bullets/dumbbell.webp', h: 17 },                    // mancuerna
      performative: { src: 'assets/img/bullets/matcha.webp', h: 32, spin: 1 },       // matcha helado
      cayetano: { src: 'assets/img/bullets/gin.webp', h: 34, spin: 1.3 },            // gin-tonic
      fife: { src: 'assets/img/bullets/disco.webp', h: 34, spin: 2 },                // bola de discoteca
    },
    // Recortes que flotan despacio por el fondo del juego (muy suaves, no hacen daño)
    // (ya no hay dibujitos: el fondo son solo fotos)
    background: [
      'assets/img/decor/scarf.webp', 'assets/img/decor/books-stack.webp', 'assets/img/decor/crepe.webp',
      'assets/img/decor/yarn-yellow.webp', 'assets/img/decor/king-black.webp', 'assets/img/decor/king-white.webp',
      'assets/img/decor/chessboard.webp', 'assets/img/decor/headset.webp', 'assets/img/decor/alimerka.webp',
      // solo objetos que NO lanza ningún enemigo ni son power-ups (así no se confunden con balas)
      'assets/img/bullets/pen.webp', 'assets/img/bullets/coffee.webp', 'assets/img/decor/quill.webp',
    ],
    // Portadas que lanza el jefe de vez en cuando (Disco Elysium, Metal Gear Solid 2, Crítica de la razón pura)
    covers: ['assets/img/bullets/cover-disco.webp', 'assets/img/bullets/cover-mgs2.webp', 'assets/img/bullets/cover-kant.webp'],
  },

  // --- Menú (aparece tras el login a partir del aniversario: fecha de inicio + 1 año) ---
  menu: {
    title: '¿A qué jugamos?',
    shooter: 'Sofía contra los estereotipos',
    gochi: 'Susigochi',
    final: 'Nuestra página',
    back: '‹ Menú',
    gochiBack: 'Menú',   // botón pixel dentro del Susigochi
  },

  // --- Susigochi: el tamagotchi de Susi (pixel art, consola GBA SP) ---
  susigochi: {
    name: 'Susi',
    sprite: 'assets/img/susigochi/susi.png',   // Susi-lobo: tira de frames de 64x64 (base de PixelLab retocada), pixel art (privada, cifrada)
    // Fondos estilo FF VI (públicos: no son personales)
    backgrounds: {
      room_day: 'assets/img/susigochi/room_day.png', room_dusk: 'assets/img/susigochi/room_dusk.png',
      room_night: 'assets/img/susigochi/room_night.png', bath: 'assets/img/susigochi/bath.png',
      gym: 'assets/img/susigochi/gym.png', field: 'assets/img/susigochi/field.png', tavern: 'assets/img/susigochi/tavern.png',
    },
    frames: ['idle', 'blink', 'happy', 'sad', 'eat', 'chew', 'sleep', 'sing', 'strain', 'sick', 'love', 'lift', 'liftsing',
      'read0', 'read1', 'read2', 'read3', 'read4', 'read5', 'read6', 'read7', 'game0', 'game1', 'game2', 'game3', 'game4', 'game5', 'game6', 'game7',
      'guitar0', 'guitar1', 'guitar2', 'guitar3', 'guitar4', 'guitar5', 'guitar6', 'guitar7', 'write0', 'write1', 'write2', 'write3', 'write4', 'write5', 'write6', 'write7'],
    // Animaciones de actividad (PixelLab): nombre -> nº de frames (read0..read7…) y velocidad. Sin ellas se dibuja el objeto suelto.
    activityAnims: { read: 8, game: 8, guitar: 8, write: 8 }, activityFps: 6,
    // Consola: foto PNG de la tapa de una GBA SP (fondo transparente). Con image: null se dibuja con CSS.
    shell: { image: null },
    // Cuánto baja cada barra por hora (0-100). Durmiendo la energía sube `sleepGain` por hora.
    decay: { food: 10, fun: 12, clean: 6, energy: 4, fit: 2, sleepGain: 100 },   // puntos por hora; sleepGain: energía que recupera durmiendo (100 = 1 hora de 0 a 100)
    offlineMaxHours: 72,     // como mucho se descuenta esto al volver (no se "muere" nunca)
    sickBelow: 12,           // con hambre o higiene por debajo se pone malito
    // Despensa inicial y comida: food/fun/energy = cuánto sube cada barra al comerla
    pantry: { mochi: 3, te: 2, chocolate: 1 },
    // fav: true = su favorita (llena más, frase especial, se le da aunque esté lleno)
    foods: {
      chocolate: { name: 'Chocolate', food: 26, fun: 22, energy: 8, fav: true },
      mochi: { name: 'Mochi', food: 22, fun: 10, energy: 0 },
      piruleta: { name: 'Piruleta', food: 8, fun: 14, energy: 4 },
      te: { name: 'Té', food: 6, fun: 4, energy: 18 },
      crepe: { name: 'Crepe', food: 30, fun: 6, energy: 6 },
      gominola: { name: 'Gominola', food: 6, fun: 10, energy: 8 },
    },
    bad: { name: 'Brócoli' },   // en "Atrapa la comida": quita una vida
    // Ducha: cuánta espuma da cada gesto (hay que llegar a 100) y cuánto dura el aclarado
    bath: { foamPerTap: 2.5, foamPerRub: 1, foamPerKey: 2.5, rinseSeconds: 4 },
    // Si nadie le toca en `after` segundos se pone a leer, jugar o escribir (dura `lasts` s)
    idle: { after: 25, lasts: 40 },
    // Regalos (ingredientes) al mimarle: todas las barras >= minStat. Probabilidad por caricia (arrastrar) y por "Mimos".
    gift: { minStat: 80, chancePet: 0.05, chanceMimos: 0.5, cooldownMinutes: 3, amount: [1, 3] },
    games: {
      catch: { name: 'Atrapa la comida', seconds: 40, lives: 3, energy: -5, fun: 8, fit: 2, chocolateChance: 0.08 },
      gym: { name: 'Pesas', fails: 3, energy: -6, food: -8, fun: 4, fitPerRep: 2 },
      cups: { name: '¿Y el mochi?', rounds: 5, funPerWin: 6, energy: -2 },
      guitar: { name: 'Guitarra', bpm: 104, energy: -3, funPerNote: 0.6 },
      karaoke: { name: 'Karaoke', song: null },   // canción privada (mp3) cuando la tengas
    },
    // Estudiar: cada sesión da `xp` (más si está alegre); cada `perLevel` sube un nivel.
    // (El efecto de cada disciplina está por decidir.)
    study: {
      seconds: 6, xp: 10, perLevel: 30, hintsPerLevel: 2, energy: -4, fun: -3,
      disciplines: [
        { id: 'literatura', name: 'Literatura', color: '#a03a3a', line: 'Releo a Dostoievski. Cada relectura es un descenso más hondo.' },
        { id: 'escritura', name: 'Escritura', color: '#3a6ab0', line: 'Escribo. La página en blanco me mira y yo, terco, le devuelvo la mirada.' },
        { id: 'filosofia', name: 'Filosofía', color: '#6a4a9a', line: 'Camus dice que hay que imaginar a Sísifo dichoso. Lo intento.' },
        { id: 'poesia', name: 'Poesía', color: '#b05a8a', line: 'Trakl, Rimbaud, Blake. Leo despacio, que el verso no admite prisa.' },
        { id: 'guitarra', name: 'Guitarra', color: '#a0602a', line: 'Escalas. Los dedos protestan; el oído, poco a poco, aprende.' },
        { id: 'idiomas', name: 'Idiomas', color: '#3a8a6a', line: 'Conjugo verbos ajenos. Cada lengua es otra forma de mirar.' },
      ],
    },
    // --- Fusión ---
    // Susi regala INGREDIENTES básicos. En la pestaña Fusión se juntan de dos en dos (se gastan) y salen
    // ingredientes intermedios y, al final, OBRAS (libros, poemas, juegos, manga, anime, música) o comida.
    // Las obras son para siempre: cada vez que se la das a Susi se pasa un rato con ella y le suben las barras.
    // Pistas: subiendo de nivel en Estudiar (ver hintsFor) y a veces con regalos y minijuegos (hintChance).
    // Cada pista enseña la receta entera y el nombre de todas las piezas que lleva debajo.
    fusion: {
      start: { pez: 1, grasa: 1, hueso: 1, agua: 2, sal: 1, madera: 2, cuerda: 1, fuego: 1, semilla: 1, cacao: 1, azucar: 1, tinta: 1 },
      foodYield: 2,              // comida que sale de una fusión (va a la despensa)
      gameReward: { catch: 6, gym: 4, cups: 2, guitar: 15 },   // 1 ingrediente por cada N puntos en el minijuego (máx. 3)
      hintChance: { gift: 0.5, game: 0.35 },   // probabilidad de ganar también una pista con un regalo o al acabar un minijuego (con puntos)
      // Qué pistas da subir de nivel en cada disciplina
      hintsFor: { literatura: ['book'], poesia: ['poem'], filosofia: ['game', 'film', 'sport'], idiomas: ['manga', 'anime'], guitarra: ['music'], escritura: ['inter', 'food'] },
      // Uso de las obras (ilimitado una vez fundida): minutos que pasa con ella y lo que sube (rango aleatorio). xp = Estudiar.
      use: {
        book: { minutes: [2, 4], fun: [8, 16], energy: [-3, -1], xp: { literatura: [5, 10] } },
        poem: { minutes: [2, 3], fun: [6, 12], energy: [-3, 0], xp: { poesia: [5, 10] } },
        game: { minutes: [2, 4], fun: [15, 25], energy: [-4, -1], xp: { filosofia: [2, 5] } },
        manga: { minutes: [2, 3], fun: [10, 18], energy: [-4, 0], xp: { idiomas: [3, 6] } },
        anime: { minutes: [2, 4], fun: [12, 20], energy: [0, 6], xp: { idiomas: [3, 6] } },
        music: { minutes: [2, 3], fun: [15, 25], energy: [-4, 0], xp: { guitarra: [5, 10] } },
        sport: { minutes: [2, 3], fun: [15, 25], energy: [-2, 4], xp: {} },
        film: { minutes: [2, 4], fun: [12, 20], energy: [0, 4], xp: { filosofia: [3, 6] } },
      },
      // Ingredientes básicos: [id, nombre, icono, color, peso (probabilidad de salir en un regalo)]
      base: [
        ['agua', 'Agua', 'dropc', '#4a90d0', 3], ['fuego', 'Fuego', 'flame', '#e06030', 3], ['tierra', 'Tierra', 'mound', '#8a6a3a', 3],
        ['aire', 'Aire', 'wind', '#b8d8f0', 3], ['luz', 'Luz', 'sun', '#f5d76e', 2], ['sombra', 'Sombra', 'orb', '#4a3a6a', 2],
        ['tinta', 'Tinta', 'bottle', '#2a3a8a', 3],
        ['madera', 'Madera', 'log', '#a0643c', 3], ['hierro', 'Hierro', 'ingot', '#8a909c', 2], ['cuerda', 'Cuerda', 'rope', '#c8a46a', 2],
        ['pez', 'Pez', 'fish', '#6a9ac8', 2], ['grasa', 'Grasa', 'blob', '#f0e0a0', 2], ['hueso', 'Hueso', 'bone', '#f0f0e0', 2],
        ['pluma', 'Pluma', 'feather', '#e8e8f0', 2], ['semilla', 'Semilla', 'seed', '#9a7a3a', 3], ['piedra', 'Piedra', 'rock', '#8a8a8a', 3],
        ['sal', 'Sal', 'cube', '#f0f0f8', 2], ['estrella', 'Estrella', 'star', '#f5d76e', 1], ['luna', 'Luna', 'crescent', '#e8e0a0', 1],
        ['sangre', 'Sangre', 'dropc', '#b02828', 1],
        ['lobo', 'Pelo de lobo', 'paw', '#8a8a90', 1], ['cristal', 'Cristal', 'gem', '#8fd3ff', 1], ['electricidad', 'Electricidad', 'boltc', '#f5e050', 2],
        ['plastico', 'Plástico', 'cube', '#e070a0', 2], ['oro', 'Oro', 'ingot', '#e8b830', 1], ['ceniza', 'Ceniza', 'mound', '#9a9aa0', 2],
        ['niebla', 'Niebla', 'cloud', '#c8c8d0', 2], ['flor', 'Flor', 'flower', '#e07a9a', 2], ['nota', 'Nota musical', 'note', '#f5d76e', 2],
        ['cacao', 'Cacao', 'seed', '#6b3f22', 2], ['azucar', 'Azúcar', 'cube', '#fff8f0', 2], ['hielo', 'Hielo', 'cube', '#c8f0ff', 2], ['musculo', 'Músculo', 'blob', '#d07070', 2],
      ],
      // Intermedios: [id, nombre, icono, color, ingrediente A, ingrediente B]
      inter: [
        ['papel', 'Papel', 'sheet', '#f0ead8', 'madera', 'agua'], ['tiempo', 'Tiempo', 'hourglass', '#c8a060', 'arena', 'cristal'],
        ['corazon', 'Corazón', 'heartc', '#e04848', 'sangre', 'musculo'], ['lagrima', 'Lágrima', 'dropc', '#a8d8f8', 'agua', 'corazon'],
        ['barro', 'Barro', 'mound', '#6a4a2a', 'agua', 'tierra'], ['vapor', 'Vapor', 'cloud', '#e8e8f0', 'agua', 'fuego'],
        ['lava', 'Lava', 'blob', '#e05020', 'fuego', 'tierra'], ['mar', 'Mar', 'wave', '#2a6ab0', 'agua', 'sal'],
        ['rio', 'Río', 'wave', '#6ab0e0', 'agua', 'tiempo'], ['arena', 'Arena', 'mound', '#e8d090', 'piedra', 'aire'],
        ['camino', 'Camino', 'mound', '#b09070', 'piedra', 'tierra'], ['muralla', 'Muralla', 'house', '#9a9a9a', 'piedra', 'piedra'],
        ['sol', 'Sol', 'sun', '#ffb030', 'luz', 'fuego'], ['vacio', 'Vacío', 'orb', '#202038', 'aire', 'sombra'],
        ['tormenta', 'Tormenta', 'cloud', '#5a5a8a', 'aire', 'electricidad'], ['subsuelo', 'Subsuelo', 'mound', '#3a2a2a', 'tierra', 'sombra'],
        ['invierno', 'Invierno', 'cube', '#d8f4ff', 'hielo', 'tiempo'], ['carbon', 'Carbón', 'rock', '#3a3a3a', 'madera', 'fuego'],
        ['hoguera', 'Hoguera', 'flame', '#f08030', 'carbon', 'madera'], ['paginas', 'Páginas', 'sheet', '#f8f0d0', 'papel', 'tinta'],
        ['dibujo', 'Dibujo', 'sheet', '#e0d8c0', 'papel', 'carbon'], ['chip', 'Chip', 'chip', '#3a8a4a', 'electricidad', 'piedra'],
        ['maquina', 'Máquina', 'gear', '#7a8a9a', 'hierro', 'electricidad'], ['espada', 'Espada', 'sword', '#c8d0dc', 'hierro', 'fuego'],
        ['lanza', 'Lanza', 'sword', '#b0a080', 'madera', 'hierro'], ['martillo', 'Martillo', 'ingot', '#7a7a8a', 'hierro', 'piedra'],
        ['cuerdas', 'Cuerdas de guitarra', 'rope', '#d0d0d8', 'cuerda', 'hierro'], ['melodia', 'Melodía', 'note', '#ffe27a', 'nota', 'nota'],
        ['alquimia', 'Alquimia', 'potion', '#e8b830', 'oro', 'fuego'], ['magia', 'Magia', 'star', '#f0a0d0', 'estrella', 'luz'],
        ['corona', 'Corona', 'crown', '#e8b830', 'oro', 'cristal'], ['hombre', 'Hombre', 'person', '#f0c49e', 'barro', 'aire'],
        ['gigante', 'Gigante', 'person', '#e0a080', 'hombre', 'barro'], ['espia', 'Espía', 'person', '#3a4a3a', 'hombre', 'sombra'],
        ['espadachin', 'Espadachín', 'person', '#5a5a6a', 'hombre', 'espada'], ['monstruo', 'Monstruo', 'person', '#4a3a3a', 'gigante', 'sombra'],
        ['robot', 'Robot', 'gear', '#8a3ab0', 'maquina', 'hombre'], ['angel', 'Ángel', 'person', '#f0f0ff', 'luz', 'pluma'],
        ['demonio', 'Demonio', 'person', '#a02828', 'angel', 'fuego'], ['brote', 'Brote', 'leaf', '#7cc27a', 'semilla', 'agua'],
        ['arbol', 'Árbol', 'tree', '#3f8a4a', 'brote', 'tiempo'], ['hoja', 'Hoja', 'leaf', '#9ac050', 'arbol', 'aire'],
        ['hierba', 'Hierba', 'leaf', '#6ab048', 'brote', 'aire'], ['bosque', 'Bosque', 'tree', '#2a6a3a', 'arbol', 'arbol'],
        ['pajaro', 'Pájaro', 'bird', '#c8a070', 'pluma', 'aire'], ['barco', 'Barco', 'boat', '#a0643c', 'madera', 'mar'],
        ['casa', 'Casa', 'house', '#c88a5a', 'madera', 'piedra'], ['ciudad', 'Ciudad', 'house', '#8a8aa0', 'casa', 'casa'],
        ['ruina', 'Ruina', 'house', '#6a6a6a', 'ciudad', 'tiempo'], ['granja', 'Granja', 'house', '#a05a32', 'brote', 'tierra'],
        ['otono', 'Otoño', 'leaf', '#d07a30', 'hoja', 'tiempo'], ['gelatina', 'Gelatina', 'blob', '#f0a0a0', 'hueso', 'agua'],
        ['hacha', 'Hacha', 'sword', '#8a7a6a', 'hierro', 'arbol'], ['reloj', 'Reloj', 'gear', '#c8a060', 'tiempo', 'maquina'],
        ['autobus', 'Autobús', 'cart', '#d0a030', 'maquina', 'camino'], 
        ['dragon', 'Dragón', 'bird', '#c03030', 'lava', 'pajaro'], ['hermanos', 'Los tres hermanos', 'person', '#c0a080', 'hombre', 'hombre'],
        ['harry', 'Harry Haller', 'person', '#6a6a70', 'hombre', 'lobo'], ['teatro', 'Teatro mágico', 'house', '#a04a8a', 'casa', 'magia'],
        ['kaladin', 'Kaladin', 'person', '#4a5a8a', 'hombre', 'lanza'], ['altatormenta', 'Alta tormenta', 'cloud', '#6a6aa0', 'tormenta', 'tormenta'],
        ['trono', 'Trono de Hierro', 'crown', '#8a909c', 'corona', 'espada'], ['huargo', 'Huargo', 'paw', '#9a9aa0', 'lobo', 'invierno'],
        ['hombresub', 'Hombre del subsuelo', 'person', '#5a5a5a', 'hombre', 'subsuelo'], ['palacio', 'Palacio de cristal', 'gem', '#a8e0ff', 'cristal', 'casa'],
        ['ballenablanca', 'Ballena blanca', 'fish', '#e8eef4', 'pez', 'grasa'], ['patamarfil', 'Pata de marfil', 'bone', '#f0ead0', 'hueso', 'mar'],
        ['holden', 'El juez Holden', 'person', '#f0e0d0', 'gigante', 'tinta'], ['desierto', 'Desierto', 'mound', '#e0b060', 'arena', 'sol'],
        ['terminus', 'Terminus Est', 'sword', '#6a2a2a', 'espada', 'tiempo'], ['solmuere', 'Sol moribundo', 'sun', '#c04020', 'sol', 'tiempo'],
        ['cuervo', 'Cuervo', 'bird', '#2a2a3a', 'pajaro', 'sombra'], ['delator', 'Corazón delator', 'heartc', '#8a2a2a', 'corazon', 'subsuelo'],
        ['culpa', 'Culpa', 'dropc', '#6a2a3a', 'sangre', 'lagrima'], ['inquisidor', 'Gran Inquisidor', 'person', '#7a2a2a', 'hombre', 'hoguera'],
        ['barquero', 'Barquero', 'person', '#8a7a5a', 'barco', 'hombre'], ['solargel', 'Sol de Argel', 'sun', '#ffd060', 'sol', 'mar'],
        ['revolver', 'Revólver', 'ingot', '#5a5a66', 'martillo', 'fuego'], ['kristiania', 'Kristiania', 'house', '#a0a8b8', 'ciudad', 'invierno'],
        ['astilla', 'Astilla', 'log', '#c8a070', 'madera', 'vacio'], ['abraxas', 'Abraxas', 'bird', '#8a4a9a', 'pajaro', 'demonio'],
        ['cascaron', 'Cascarón roto', 'bone', '#f0e8d8', 'pajaro', 'piedra'], ['myshkin', 'Príncipe Myshkin', 'person', '#d0c8f0', 'hombre', 'corona'],
        ['rublos', 'Cien mil rublos', 'sheet', '#b0c890', 'papel', 'oro'], ['alcaudon', 'Alcaudón', 'sword', '#a0a8b8', 'pajaro', 'espada'],
        ['tumbas', 'Tumbas del Tiempo', 'house', '#c8a060', 'piedra', 'tiempo'], ['rueda', 'Rueda del Tiempo', 'gear', '#c8a060', 'madera', 'tiempo'],
        ['dragonren', 'Dragón Renacido', 'person', '#c03030', 'hombre', 'dragon'], ['logen', 'Logen Nuevededos', 'person', '#8a5a3a', 'hacha', 'invierno'],
        ['glokta', 'Glokta', 'person', '#6a6a7a', 'espia', 'hueso'], ['grodek', 'Grodek', 'tree', '#5a2a2a', 'bosque', 'sangre'],
        ['flormal', 'Flor del mal', 'flower', '#5a1a3a', 'flor', 'sombra'], ['spleen', 'Spleen', 'cloud', '#8a8aa0', 'niebla', 'corazon'],
        ['lucifer', 'Lucifer', 'person', '#c02828', 'demonio', 'corona'], ['manzana', 'Manzana', 'heartc', '#d03030', 'arbol', 'flor'],
        ['infierno', 'Infierno', 'flame', '#c02020', 'lava', 'sombra'], ['alqverbo', 'Alquimia del verbo', 'potion', '#c8a0f0', 'alquimia', 'tinta'],
        ['bodas', 'Cielo e infierno', 'heartc', '#d0a0f0', 'angel', 'demonio'], ['tigre', 'El tigre', 'paw', '#f08030', 'hoguera', 'bosque'],
        ['selva', 'Selva oscura', 'tree', '#1a3a2a', 'bosque', 'sombra'], ['beatriz', 'Beatriz', 'person', '#f8f0c0', 'angel', 'estrella'],
        ['aquiles', 'Aquiles', 'person', '#d0a040', 'espadachin', 'fuego'], ['troya', 'Troya', 'house', '#d0a060', 'ciudad', 'muralla'],
        ['puntocero', 'Punto cero', 'orb', '#303048', 'vacio', 'tiempo'], ['mandorla', 'Mandorla', 'gem', '#f0e0b0', 'luz', 'cristal'],
        ['revachol', 'Revachol', 'house', '#a08a4a', 'ruina', 'mar'], ['corbata', 'Corbata horrible', 'rope', '#e04080', 'cuerda', 'flor'],
        ['biblioteca', 'Biblioteca', 'house', '#8a5a3a', 'casa', 'paginas'], ['roland', 'Roland', 'person', '#2a2a2a', 'espadachin', 'sombra'],
        ['mefisto', 'Mefistófeles', 'cart', '#a03a3a', 'autobus', 'demonio'], ['cabezareloj', 'Cabeza de reloj', 'gear', '#e0c060', 'reloj', 'hombre'],
        ['cristarium', 'Cristarium', 'gem', '#7ab0f0', 'cristal', 'ciudad'], ['emet', 'Emet-Selch', 'person', '#3a2a4a', 'sombra', 'corona'],
        ['raiden', 'Raiden', 'person', '#e0e0f0', 'espia', 'electricidad'], ['patriotas', 'Los Patriotas', 'chip', '#3a6a3a', 'chip', 'corona'],
        ['arbolaureo', 'Árbol Áureo', 'tree', '#e8b830', 'arbol', 'oro'], ['anillo', 'Anillo de Elden', 'orb', '#f0c040', 'oro', 'magia'],
        ['piramide', 'Cabeza de pirámide', 'person', '#8a3a2a', 'monstruo', 'hierro'], ['carta', 'Carta de Mary', 'sheet', '#f0e8e0', 'papel', 'lagrima'],
        ['nomuerto', 'No muerto', 'person', '#8a8a7a', 'hombre', 'ceniza'], ['horaoscura', 'Hora oscura', 'crescent', '#3a8a6a', 'luna', 'tiempo'],
        ['evocador', 'Evocador', 'ingot', '#b0b8c8', 'hierro', 'corazon'], ['rebellion', 'Rebellion', 'sword', '#c02828', 'espada', 'demonio'],
        ['pizza', 'Pizza', 'sun', '#f0b040', 'semilla', 'fuego'], ['caballo', 'Caballo', 'paw', '#8a5a3a', 'hierba', 'cuerda'],
        ['tren', 'Tren', 'cart', '#5a6a8a', 'maquina', 'hierro'], ['orbal', 'Orbal', 'gem', '#50c0a0', 'cristal', 'maquina'],
        ['monasterio', 'Monasterio', 'house', '#c0b0e0', 'casa', 'angel'], ['emblema', 'Emblema', 'star', '#e0c060', 'sangre', 'estrella'],
        ['theboss', 'The Boss', 'person', '#e8e8f0', 'espia', 'flor'], ['serpiente', 'Serpiente', 'rope', '#5a8a3a', 'cuerda', 'sangre'],
        ['malvavisco', 'Malvavisco', 'blob', '#f8f0f0', 'azucar', 'hoguera'], ['supernova', 'Supernova', 'star', '#ffa040', 'estrella', 'estrella'],
        ['behelit', 'Behelit', 'orb', '#c04040', 'sangre', 'piedra'], ['eclipse', 'Eclipse', 'sun', '#3a1a1a', 'sol', 'luna'],
        ['vinland', 'Vinland', 'house', '#7cc27a', 'barco', 'granja'], ['noenemigos', '«No tengo enemigos»', 'flower', '#e8e0f0', 'espada', 'flor'],
        ['abismo', 'Abismo', 'orb', '#2a1a3a', 'subsuelo', 'vacio'], ['silbato', 'Silbato', 'bone', '#f0f0f0', 'hueso', 'aire'],
        ['musashi', 'Musashi', 'person', '#4a4a5a', 'espadachin', 'hierba'], ['bokken', 'Bokken', 'log', '#c8a070', 'madera', 'espada'],
        ['johan', 'Johan', 'person', '#f0e8c0', 'hombre', 'vacio'], ['bisturi', 'Bisturí', 'sword', '#d0e0f0', 'hierro', 'cristal'],
        ['nen', 'Nen', 'star', '#a0e0f0', 'aire', 'corazon'], ['licencia', 'Licencia de cazador', 'cube', '#e0e0e0', 'plastico', 'estrella'],
        ['titan', 'Titán', 'person', '#e0a080', 'gigante', 'sangre'], ['kurama', 'Kurama', 'paw', '#f07020', 'lobo', 'fuego'],
        ['bandana', 'Bandana de la Hoja', 'ingot', '#4a5a9a', 'hierro', 'hoja'], ['guantes', 'Guantes de boxeo', 'heartc', '#d03030', 'plastico', 'cuerda'],
        ['dempsey', 'Dempsey Roll', 'wind', '#f0a0a0', 'tormenta', 'hombre'], ['shin', 'Shin', 'person', '#8a6a2a', 'espadachin', 'tierra'],
        ['ouki', 'Ou Ki', 'crown', '#a07030', 'espadachin', 'corona'], 
        ['eva01', 'EVA-01', 'gear', '#6a3a9a', 'robot', 'angel'],
        ['longinus', 'Lanza de Longinus', 'sword', '#c02020', 'lanza', 'sangre'], ['piedrafil', 'Piedra filosofal', 'gem', '#c02040', 'alquimia', 'sangre'],
        ['circulo', 'Círculo de transmutación', 'orb', '#f0f0f8', 'dibujo', 'alquimia'], ['gema', 'Gema del alma', 'gem', '#f0a0d0', 'cristal', 'corazon'],
        ['kyubey', 'Kyubey', 'paw', '#f8f8f8', 'estrella', 'vacio'], ['moto', 'Moto de Kaneda', 'cart', '#e02020', 'maquina', 'fuego'],
        ['tetsuo', 'Tetsuo', 'person', '#c04040', 'hombre', 'lava'], ['migi', 'Migi', 'blob', '#c0c0d0', 'monstruo', 'agua'],
        ['mob100', 'Mob al 100%', 'person', '#8ad0f0', 'hombre', 'electricidad'], ['reigen', 'Reigen', 'person', '#c0a080', 'hombre', 'sal'],
        ['balon', 'Balón de vóley', 'orb', '#f0e060', 'plastico', 'aire'], ['aparicion', 'Aparición', 'cloud', '#8a7aa0', 'niebla', 'sombra'],
        ['grapadora', 'Grapadora', 'ingot', '#b0b8c8', 'hierro', 'papel'], ['numero', 'Número en el cuello', 'sheet', '#3a6a5a', 'tinta', 'hombre'],
        ['zona', 'La Zona', 'leaf', '#6a7a4a', 'ruina', 'hierba'], ['tuercas', 'Tuercas', 'ingot', '#9a9aa0', 'martillo', 'cuerda'],
        ['oceano', 'Océano pensante', 'wave', '#3a8ab0', 'mar', 'estrella'], ['hari', 'Hari', 'person', '#e0e8f0', 'lagrima', 'estrella'],
        ['moro', 'Moro', 'paw', '#e8e8f0', 'lobo', 'bosque'], ['kodama', 'Kodama', 'person', '#f0f0e0', 'arbol', 'luz'],
        ['petroleo', 'Petróleo', 'dropc', '#2a2220', 'grasa', 'tierra'], ['batido', 'Batido', 'cube', '#f0e0e0', 'azucar', 'hielo'],
        ['pulpo', 'Pulpo vivo', 'fish', '#c06070', 'pez', 'tinta'], ['katana', 'Katana de bambú', 'sword', '#a0c070', 'hierba', 'espada'],
        ['armadura', 'Armadura vacía', 'ingot', '#6a6a7a', 'hierro', 'vacio'],
        ['molinos', 'Molinos de viento', 'house', '#c8b090', 'casa', 'aire'], ['rocinante', 'Rocinante', 'paw', '#b0a090', 'caballo', 'hueso'],
        ['sable', 'Sable de luz', 'sword', '#60d0ff', 'espada', 'luz'], ['fuerza', 'La Fuerza', 'star', '#a0c0ff', 'estrella', 'aire'],
        ['nino', 'Niño', 'person', '#f0d0b0', 'hombre', 'brote'], ['ninjarobot', 'Ninja robot', 'gear', '#c0c8e0', 'robot', 'sombra'],
        ['gemahab', 'Gema de habilidad', 'gem', '#40a0f0', 'cristal', 'magia'], ['casino', 'Casino', 'house', '#e0b030', 'casa', 'oro'],
        ['balonfutbol', 'Balón de fútbol', 'orb', '#f0f0f0', 'plastico', 'tierra'], ['mono', 'Mono', 'paw', '#8a5a3a', 'hombre', 'arbol'],
      ],
      // Obras (lo que se le da a Susi). kind (book, poem, game, manga, anime, film, sport, music) decide icono, actividad y efecto.
      // Receta: a + b = dos símbolos reconocibles de la obra.
      works: [
        { id: 'loboestepario', kind: 'book', color: '#7a3a2a', name: 'El lobo estepario', a: 'harry', b: 'teatro', lines: [
          'Harry Haller y yo compartimos más que el pelaje, me temo.', 'El teatro mágico: la entrada cuesta la razón. La pago encantado.', 'Solo para locos. Por eso es mío.'] },
        { id: 'reyes', kind: 'book', color: '#3a5a9a', name: 'El camino de los reyes', a: 'kaladin', b: 'altatormenta', lines: [
          'Kaladin carga puentes y pena a partes iguales. Lo admiro.', 'Dalinar: el viaje antes que el destino.', 'Mil páginas y me supo a poco. Vaya.'] },
        { id: 'tronos', kind: 'book', color: '#8a7a3a', name: 'Juego de tronos', a: 'trono', b: 'huargo', lines: [
          'Jaime Lannister es el mejor arco de redención jamás escrito. No admito réplica.', 'El Perro tenía razón en casi todo.', 'Se acerca el invierno, y yo sin manta.'] },
        { id: 'memorias', kind: 'book', color: '#4a4a4a', name: 'Memorias del subsuelo', a: 'hombresub', b: 'palacio', lines: [
          'Soy un hombre enfermo… no, espera, solo tengo hambre.', 'Dosto baby.', 'Fuck hombres probeta.'] },
        { id: 'moby', kind: 'book', color: '#2a5a7a', name: 'Moby Dick', a: 'ballenablanca', b: 'patamarfil', lines: [
          'Llamadme Susi.', 'Ahab y su ballena: la obsesión hecha marea.', 'Hay capítulos enteros sobre cetología. Me encantan, lo confieso.'] },
        { id: 'meridiano', kind: 'book', color: '#9a4a2a', name: 'Meridiano de sangre', a: 'holden', b: 'desierto', lines: [
          'El juez no duerme. Dice que nunca morirá.', 'McCarthy escribe como quien talla piedra.', 'Prosa de desierto y de ceniza.'] },
        { id: 'solnuevo', kind: 'book', color: '#5a3a6a', name: 'El libro del sol nuevo', a: 'terminus', b: 'solmuere', lines: [
          'Severian lo recuerda todo, y aun así miente.', 'Gene Wolfe no se lee: se descifra.', 'Un torturador con capa fuligina. Mi tipo de protagonista.'] },
        { id: 'poe', kind: 'book', color: '#1a1a2a', name: 'Cuentos de Poe', a: 'cuervo', b: 'delator', lines: [
          'Un cuervo posado sobre el busto de Palas… nunca más.', 'El corazón delator sigue latiendo bajo el suelo.', 'Poe sabía que la belleza y la muerte son vecinas.'] },
        { id: 'crimen', kind: 'book', color: '#6a1a1a', name: 'Crimen y castigo', a: 'hacha', b: 'culpa', lines: [
          'Raskólnikov teoriza demasiado. Como yo antes del café.', 'Un hacha, una teoría y una culpa que no cabe en el pecho.', 'Sonia es la luz de esta novela. Tú eres la mía, pequeña.'] },
        { id: 'karamazov', kind: 'book', color: '#5a4a2a', name: 'Los hermanos Karamázov', a: 'hermanos', b: 'inquisidor', lines: [
          'Si Dios no existe, ¿todo está permitido? Hasta el chocolate a deshoras.', 'Iván, Dmitri, Aliosha. Me quedo con los tres y con ninguno.', 'El Gran Inquisidor me sigue persiguiendo.'] },
        { id: 'siddhartha', kind: 'book', color: '#c08a3a', name: 'Siddhartha', a: 'rio', b: 'barquero', lines: [
          'El río lo sabe todo. Solo hay que escucharlo.', 'Hesse otra vez. Ya sabes que es de los míos.', 'Siddhartha buscó toda la vida. Yo ya te encontré.'] },
        { id: 'extranjero', kind: 'book', color: '#d0a040', name: 'El extranjero', a: 'solargel', b: 'revolver', lines: [
          'Meursault y el sol: mala combinación.', 'La indiferencia del mundo, contada con frialdad de cirujano.', 'Yo no soy extranjero en ningún sitio si estás tú.'] },
        { id: 'trakl', kind: 'poem', color: '#5a6a3a', name: 'Poemas de Trakl', a: 'otono', b: 'grodek', lines: [
          'Trakl pinta el otoño de azul y de ruina.', 'Sus versos huelen a crepúsculo y a hojas mojadas.', 'Melancolía en tonos azules. Como yo los domingos.'] },
        { id: 'flores', kind: 'poem', color: '#5a1a3a', name: 'Las flores del mal', a: 'flormal', b: 'spleen', lines: [
          'Baudelaire encuentra belleza en la podredumbre. Respeto.', 'Spleen e ideal: mis dos estados de ánimo.', 'Hipócrita lector, mi semejante, mi hermano.'] },
        { id: 'paraisoperdido', kind: 'poem', color: '#3a6a3a', name: 'El paraíso perdido', a: 'lucifer', b: 'manzana', lines: [
          'Mejor reinar en el infierno que servir en el cielo. Satanás tenía carisma.', 'Milton escribió esto ciego, dictando. Vaya.', 'El verso blanco más solemne jamás escrito.'] },
        { id: 'temporada', kind: 'poem', color: '#a03020', name: 'Una temporada en el infierno', a: 'infierno', b: 'alqverbo', lines: [
          'Rimbaud lo escribió con diecinueve años y luego se fue a vender armas. Qué tío.', 'Antaño, si mal no recuerdo, mi vida era un festín.', 'Prosa que arde.'] },
        { id: 'blake', kind: 'poem', color: '#c06a20', name: 'Poemas de Blake', a: 'bodas', b: 'tigre', lines: [
          'Si las puertas de la percepción se depurasen… Blake, siempre Blake.', 'El camino del exceso lleva al palacio de la sabiduría.', 'Tigre, tigre, que ardes brillante.'] },
        { id: 'disco', kind: 'game', color: '#c8a03a', name: 'Disco Elysium', a: 'revachol', b: 'corbata', lines: [
          'Mi Electroquímica me pide chocolate. No le haré caso. Bueno, sí.', 'El mejor juego jamás escrito.', 'Harry du Bois y yo: dos ruinas con corazón.'] },
        { id: 'libraryruina', kind: 'game', color: '#8a5a2a', name: 'Library of Ruina', a: 'biblioteca', b: 'roland', lines: [
          'Una biblioteca donde los invitados se vuelven libros. Ideal.', 'Roland literalmente yo.', 'Combates de cartas y filosofía. Cine.'] },
        { id: 'limbus', kind: 'game', color: '#a03a3a', name: 'Limbus Company', a: 'mefisto', b: 'cabezareloj', lines: [
          'Doce pecadores en un autobús. Ahí me apunto.', 'Don Quijote y Heathcliff en el mismo equipo. Qué delicia.', 'Leo el libro original antes de cada canto. Por rigor.'] },
        { id: 'ffxiv', kind: 'game', color: '#3a5aa0', name: 'Final Fantasy XIV', a: 'cristarium', b: 'emet', lines: [
          'Emet-Selch tenía su parte de razón. Recuérdanos.', 'Shadowbringers me rompió el corazón con elegancia.', 'Endwalker: incluso en la desesperación hay una canción.'] },
        { id: 'mgs2', kind: 'game', color: '#4a6a5a', name: 'Metal Gear Solid 2', a: 'raiden', b: 'patriotas', lines: [
          'Raiden es incomprendido y yo lo defenderé.', 'Un juego de 2001 que predijo internet. Escalofriante.', 'Ni siquiera eres real, Raiden. ¿O sí?'] },
        { id: 'elden', kind: 'game', color: '#c8a03a', name: 'Elden Ring', a: 'arbolaureo', b: 'anillo', lines: [
          'Muero, aprendo, vuelvo. Así es la vida, ¿no?', 'Malenia me ha derrotado cuarenta veces. Cuarenta y una.', 'El Árbol Áureo brilla incluso de noche.'] },
        { id: 'sh2', kind: 'game', color: '#6a6a6a', name: 'Silent Hill 2', a: 'piramide', b: 'carta', lines: [
          'La niebla de Silent Hill es culpa hecha clima.', 'James, en tus sueños inquietos…', 'El terror más triste que he jugado.'] },
        { id: 'darksouls', kind: 'game', color: '#7a5a3a', name: 'Dark Souls', a: 'hoguera', b: 'nomuerto', lines: [
          'Alabado sea el sol.', 'Hueco otra vez. Vuelta a la hoguera.', 'La llama se apaga y yo sigo enlazándola.'] },
        { id: 'p3', kind: 'game', color: '#3a6ab0', name: 'Persona 3', a: 'horaoscura', b: 'evocador', lines: [
          'Memento mori. Persona 3 nunca lo olvida.', 'La hora oscura: medianoche, y el reloj sigue.', 'El final me rompió el corazón. Y lo volvería a jugar.'] },
        { id: 'dmc', kind: 'game', color: '#c02828', name: 'Devil May Cry', a: 'rebellion', b: 'pizza', lines: [
          'Estilo, estilo, estilo. SSS.', 'Dante come pizza entre demonio y demonio. Un hombre de principios.', 'Vergil tiene motivación de sobra. Yo también.'] },
        { id: 'roadwarden', kind: 'game', color: '#8a7a4a', name: 'Roadwarden', a: 'caballo', b: 'camino', lines: [
          'Un juego de texto donde cada palabra pesa. Mío.', 'Guardián del camino, con una espada y muchas preguntas.', 'Tiene la prosa de un buen libro.'] },
        { id: 'berserk', kind: 'manga', color: '#2a2a2a', name: 'Berserk', a: 'behelit', b: 'eclipse', lines: [
          'Guts lleva una espada que es más bien un trozo de hierro.', 'La Edad de Oro es la tragedia perfecta.', 'Miura dibujaba cada página como una catedral.'] },
        { id: 'vinlandsaga', kind: 'manga', color: '#5a7aa0', name: 'Vinland Saga', a: 'vinland', b: 'noenemigos', lines: [
          'No tengo enemigos. Thorfinn lo aprendió a golpes.', 'Un vikingo que elige no pelear. Lo más valiente del mundo.', 'La granja de Ketil es mi arco favorito.'] },
        { id: 'madeinabyss', kind: 'manga', color: '#a07a4a', name: 'Made in Abyss', a: 'abismo', b: 'silbato', lines: [
          'Dibujo de cuento y alma de pesadilla.', 'Bajar es fácil. Subir es lo que cuesta.', 'Nanachi es lo más adorable y lo más triste a la vez.'] },
        { id: 'vagabond', kind: 'manga', color: '#7a6a4a', name: 'Vagabond', a: 'musashi', b: 'bokken', lines: [
          'Musashi aprende que la espada no basta.', 'Inoue dibuja con tinta y con alma.', 'Cada viñeta podría colgar en un museo.'] },
        { id: 'monster', kind: 'manga', color: '#4a4a5a', name: 'Monster', a: 'johan', b: 'bisturi', lines: [
          'Johan da más miedo que cualquier criatura.', 'Tenma salva vidas y carga con lo que salva.', 'Urasawa construye la tensión como un relojero.'] },
        { id: 'hxh', kind: 'manga', color: '#3a8a3a', name: 'Hunter x Hunter', a: 'nen', b: 'licencia', lines: [
          'Hisoka es un payaso, literalmente.', 'El arco de las hormigas es literatura.', 'Gon y Killua: la amistad hecha manga.'] },
        { id: 'titanes', kind: 'manga', color: '#8a6a4a', name: 'Ataque a los titanes', a: 'titan', b: 'muralla', lines: [
          'Muros, titanes y una pregunta: ¿qué hay al otro lado del mar?', 'Eren empezó como protagonista y acabó como tragedia.', 'Levi limpia más que yo. Debería aprender.'] },
        { id: 'naruto', kind: 'manga', color: '#e08a2a', name: 'Naruto', a: 'kurama', b: 'bandana', lines: [
          'Dattebayo. Perdón, se me escapó.', 'Itachi lo hizo todo por su hermano.', 'Correr con los brazos atrás es un estilo de vida.'] },
        { id: 'eva', kind: 'anime', color: '#6a3a9a', name: 'Evangelion', a: 'eva01', b: 'longinus', lines: [
          'Sube al robot, Shinji. O no. Te comprendo.', 'El dilema del erizo: queremos acercarnos y nos pinchamos.', 'Felicidades. Felicidades a todos.'] },
        { id: 'fma', kind: 'anime', color: '#a03a2a', name: 'Fullmetal Alchemist', a: 'piedrafil', b: 'circulo', lines: [
          'Intercambio equivalente: te doy mi corazón, tú me das chocolate.', 'Brotherhood no tiene ni un episodio de relleno.', 'Los hermanos Elric me hacen llorar cada vez.'] },
        { id: 'madoka', kind: 'anime', color: '#e07aa0', name: 'Madoka Magica', a: 'gema', b: 'kyubey', lines: [
          'Parece un anime de chicas mágicas. No lo es.', 'Kyubey, firma aquí. NO.', 'Homura repetiría mil veces el mismo mes. Te entiendo.'] },
        { id: 'guitarra', kind: 'music', color: '#a0602a', name: 'Una guitarra', a: 'madera', b: 'cuerdas', lines: [
          'Una guitarra. Te tocaré algo, pequeña.', 'Seis cuerdas y un corazón algo desafinado.', 'Esta va por ti, mi bebé.'] },
        { id: 'cajamusica', kind: 'music', color: '#c07a9a', name: 'Caja de música', a: 'melodia', b: 'madera', lines: [
          'Una caja de música. Suena a infancia.', 'Gira la manivela, pequeña.', 'Una melodía pequeñita para mi pequeña.'] },
        { id: 'paintedfoothills', kind: 'music', color: '#d8a0c0', name: 'Painted Foothills', a: 'melodia', b: 'dibujo', lines: [
          'Painted Foothills. Cierro los ojos y estoy en FFXIV.', 'Esta me la pongo en bucle, pequeña.', 'Música para cabalgar sin prisa.'] },
        { id: 'cancion', kind: 'music', color: '#e04868', name: 'Canción para Sofía', a: 'melodia', b: 'corazon', lines: [
          'Una canción para ti. La escribí entera pensando en tu cara.', 'Tiene tres acordes y todo mi corazón.', 'Esta va por ti, mi boñiguita.'] },
        { id: 'quijote', kind: 'book', color: '#c8a060', name: 'Don Quijote', a: 'molinos', b: 'rocinante', lines: [
          'Sábete, Sancho, que todas estas borrascas que nos suceden son señales de que presto ha de serenar el tiempo y han de sucedernos bien las cosas; | porque no es posible que el mal ni el bien sean durables, y de aquí se sigue que, habiendo durado mucho el mal, el bien está ya cerca.', 'Gigantes, Sancho. Son gigantes. Bueno, molinos.', 'Leyó tantos libros que se volvió loco. Me siento identificado.'] },
        { id: 'hambre', kind: 'book', color: '#a08a6a', name: 'Hambre', a: 'kristiania', b: 'astilla', lines: [
          'Hamsun escribe el hambre desde dentro. A la altura de Dostoievski.', 'Un hombre que mastica una astilla por no pedir. Orgullo puro.', 'Después de leer esto, el chocolate sabe a gloria.'] },
        { id: 'demian', kind: 'book', color: '#6a3a7a', name: 'Demian', a: 'abraxas', b: 'cascaron', lines: [
          'El pájaro rompe el cascarón. Hesse otra vez, pequeña.', 'Abraxas: dios y demonio en uno. Interesante tipo.', 'Me llamaba desde la estantería. Ya era hora.'] },
        { id: 'idiota', kind: 'book', color: '#7a8ab0', name: 'El idiota', a: 'myshkin', b: 'rublos', lines: [
          'Mishkin es demasiado bueno para este mundo. Lo sé, me duele.', 'Dostoievski quiso escribir a un hombre perfectamente bueno. Vaya empresa.', 'La belleza salvará al mundo. O eso dice el príncipe.'] },
        { id: 'hyperion', kind: 'book', color: '#4a6aa0', name: 'Hyperion', a: 'alcaudon', b: 'tumbas', lines: [
          'Siete peregrinos y un monstruo de cuchillas. Tenía hype y no defrauda.', 'Cada peregrino cuenta su historia, como en Chaucer pero con naves.', 'El Alcaudón no perdona. Yo tampoco las erratas.'] },
        { id: 'ruedatiempo', kind: 'book', color: '#8a6a3a', name: 'La Rueda del Tiempo', a: 'rueda', b: 'dragonren', lines: [
          'La Rueda gira, y las eras vienen y van.', 'Catorce tomos. Tengo tiempo. Tengo muchísimo tiempo.', 'Rand carga con el mundo. Pobre pastor.'] },
        { id: 'primeraley', kind: 'book', color: '#7a2a2a', name: 'La Primera Ley', a: 'logen', b: 'glokta', lines: [
          'Logen dice que hay que ser realista. Lo intento.', 'Glokta es repugnante y genial a partes iguales.', 'Abercrombie desmonta la épica con una sonrisa torcida.'] },
        { id: 'divina', kind: 'poem', color: '#b08a3a', name: 'La Divina Comedia', a: 'selva', b: 'beatriz', lines: [
          'A mitad del camino de la vida, perdido en una selva oscura. Como yo los lunes.', 'Infierno, purgatorio y paraíso. Me quedo contigo en el tercero.', 'Dante escribió el más allá entero por una mujer. Lo entiendo.'] },
        { id: 'iliada', kind: 'poem', color: '#c07a3a', name: 'La Ilíada', a: 'aquiles', b: 'troya', lines: [
          'Canta, oh musa, la cólera de Aquiles. Y la mía cuando no hay chocolate.', 'Héctor despidiéndose de su hijo me rompe.', 'Lo más antiguo que tengo, y sigue sangrando.'] },
        { id: 'valente', kind: 'poem', color: '#5a5a7a', name: 'Poemas de Valente', a: 'puntocero', b: 'mandorla', lines: [
          'Valente escribe desde el vacío, y el vacío le responde.', 'Poesía que calla más de lo que dice.', 'Por fin un poeta en castellano que me habla.'] },
        { id: 'trails', kind: 'game', color: '#4a7ab0', name: 'Trails', a: 'tren', b: 'orbal', lines: [
          'Cientos de personajes y todos tienen nombre. Me encanta.', 'Un mundo que se construye juego a juego, tren a tren.', 'Los diálogos de cada vecino cambian. Rigor absoluto.'] },
        { id: 'fireemblem', kind: 'game', color: '#3a5a9a', name: 'Fire Emblem: Three Houses', a: 'monasterio', b: 'emblema', lines: [
          'Dimitri me gusta, aunque su final fuera torpe.', 'Un monasterio, tres casas y una guerra. Elige bien, pequeña.', 'Tomar el té con los alumnos. Lo mejor del juego, no mientas.'] },
        { id: 'mgs3', kind: 'game', color: '#4a6a3a', name: 'Metal Gear Solid 3', a: 'theboss', b: 'serpiente', lines: [
          'Snake Eater. The Boss se lo merece todo.', 'Una selva, una serpiente y una traición. Kojima en estado puro.', 'Comer serpiente sabe a pollo, dice Snake. Mentira.'] },
        { id: 'warframe', kind: 'game', color: '#c0c8e0', name: 'Warframe', a: 'nino', b: 'ninjarobot', lines: [
          'Ninjas espaciales. Y debajo, un niño. Me encanta.', 'Diez minutos más de farmeo, pequeña. Bueno, una hora.', 'Moda frame: lo más importante del juego.'] },
        { id: 'pathofexile', kind: 'game', color: '#a06030', name: 'Path of Exile 2', a: 'gemahab', b: 'casino', lines: [
          'Un árbol de pasivas del tamaño de una galaxia. Paraíso.', 'Esta build la saco hoy. O mañana.', 'Craftear es apostar con más pasos.', 'Poe, poe, poe… te necesito, poe…'] },
        { id: 'outerwilds', kind: 'game', color: '#d07a3a', name: 'Outer Wilds', a: 'malvavisco', b: 'supernova', lines: [
          'Un sol que muere cada veintidós minutos. Y yo aquí, explorando.', 'Solo pistas y curiosidad. El mejor descubrimiento.', 'Malvavisco en la hoguera antes del fin del mundo.'] },
        { id: 'ippo', kind: 'manga', color: '#c03a3a', name: 'Hajime no Ippo', a: 'guantes', b: 'dempsey', lines: [
          '¿Qué significa ser fuerte? Ippo sigue preguntándoselo.', 'Dempsey roll. Lo practico contigo, cuidado.', 'Takamura es un payaso y una leyenda.'] },
        { id: 'kingdom', kind: 'manga', color: '#8a6a2a', name: 'Kingdom', a: 'shin', b: 'ouki', lines: [
          'Shin quiere ser el gran general bajo el cielo. Ambición sana.', 'Ejércitos enteros, y aun así cada soldado pesa.', 'Ou Ki se ríe como nadie.'] },
        { id: 'akira', kind: 'anime', color: '#c02828', name: 'Akira', a: 'moto', b: 'tetsuo', lines: [
          'Neo-Tokio explota y la dibujan entera, ventana a ventana.', '¡Kaneda! ¡Tetsuo! Perdona, me emociono.', 'Es del ochenta y ocho y sigue pareciendo del futuro.'] },
        { id: 'parasyte', kind: 'anime', color: '#8a8aa0', name: 'Parasyte', a: 'migi', b: 'hombre', lines: [
          'Migi es mejor compañero que mucha gente.', 'Una mano que piensa y un chico que deja de sentir. Qué miedo.', '¿Quién es el parásito, el bicho o nosotros?'] },
        { id: 'mob', kind: 'anime', color: '#6ab0e0', name: 'Mob Psycho 100', a: 'mob100', b: 'reigen', lines: [
          'Mob al cien por cien. Mejor no estar cerca.', 'Reigen es un timador con buen corazón. Como yo.', 'El poder no te hace mejor persona. Mob lo sabe.'] },
        { id: 'haikyu', kind: 'anime', color: '#e07a2a', name: 'Haikyu!!', a: 'cuervo', b: 'balon', lines: [
          'Los cuervos vuelven a volar.', 'Hinata salta como si tuviera alas.', 'Nunca pensé que el voleibol me haría llorar.'] },
        { id: 'monogatari', kind: 'anime', color: '#6a4a8a', name: 'Monogatari', a: 'aparicion', b: 'grapadora', lines: [
          'Diálogos larguísimos llenos de juegos de palabras. Lo adoro.', 'Senjougahara da miedo y amor a partes iguales.', 'Cada aparición es una herida con forma de bicho.'] },
        { id: 'neverland', kind: 'anime', color: '#3a6a5a', name: 'The Promised Neverland', a: 'granja', b: 'numero', lines: [
          'Una granja que no es lo que parece. Grrr.', 'Emma no deja a nadie atrás. Bien hecho.', 'La primera temporada es una obra maestra. De la segunda no hablamos.'] },
        { id: 'starwars', kind: 'film', color: '#60d0ff', name: 'Star Wars', a: 'sable', b: 'fuerza', lines: [
          'Hace mucho tiempo, en una galaxia muy, muy lejana…', 'Que la Fuerza te acompañe, mi bebé.', 'Un sable de luz es lo más elegante que existe. Después de ti.'] },
        { id: 'realmadrid', kind: 'sport', color: '#f0f0f0', name: 'Real Madrid', a: 'mono', b: 'balonfutbol', lines: [
          '¡Hala Madrid! Perdona, pequeña, es más fuerte que yo.', 'Quince Copas de Europa. No se cuentan, se disfrutan.', 'Minuto noventa. Aquí nunca se rinde nadie.'] },
        { id: 'stalker', kind: 'film', color: '#6a7a4a', name: 'Stalker', a: 'zona', b: 'tuercas', lines: [
          'La Zona concede deseos. Los de verdad, no los que dices.', 'Tarkovski filma el agua como nadie.', 'Tres hombres caminando y es la película más tensa del mundo.'] },
        { id: 'solaris', kind: 'film', color: '#3a8ab0', name: 'Solaris', a: 'oceano', b: 'hari', lines: [
          'Un océano que piensa y te devuelve a quien perdiste.', 'Tarkovski otra vez. Lento y precioso.', 'Si yo fuera Solaris, te traería a ti.'] },
        { id: 'mononoke', kind: 'film', color: '#5a8a4a', name: 'La princesa Mononoke', a: 'moro', b: 'kodama', lines: [
          'Moro es una diosa loba. Obviamente, mi favorita.', 'El bosque contra la forja, y nadie es del todo el malo.', 'Mirar con ojos libres de odio. Lo intento, pequeña.'] },
        { id: 'twbb', kind: 'film', color: '#3a2a20', name: 'Pozos de ambición', a: 'petroleo', b: 'batido', lines: [
          'Daniel Plainview: la ambición hecha hombre.', 'Me bebo tu batido. Perdón, tenía que decirlo.', 'Petróleo, fe y dos hombres que se odian hasta el final.'] },
        { id: 'oldboy', kind: 'film', color: '#5a3a5a', name: 'Oldboy', a: 'martillo', b: 'pulpo', lines: [
          'Quince años encerrado y un pasillo con un martillo. Qué escena.', 'La venganza tiene un precio, y aquí se paga entero.', 'Ríe y el mundo reirá contigo; llora y llorarás solo.'] },
        { id: 'harakiri', kind: 'film', color: '#4a4a5a', name: 'Harakiri', a: 'katana', b: 'armadura', lines: [
          'Un samurái pobre contra todo un clan, y la verdad cortante.', 'Kobayashi filmó la hipocresía del honor.', 'El honor como armadura vacía. Escalofriante.'] },
      ],
      // Comida que se puede fundir (va a la despensa): [comida, A, B]
      foods: [['chocolate', 'cacao', 'azucar'], ['piruleta', 'azucar', 'madera'], ['te', 'hoja', 'vapor'], ['gominola', 'gelatina', 'azucar']],
    },
    menu: ['Comer', 'Jugar', 'Mimos', 'Ducha', 'Dormir', 'Estudiar', 'Fusión', 'Obras', 'Estado'],
    // Lo que dice (borradores en tu estilo: cámbialos)
    lines: {
      hello: ['Salud, pequeña. Soy Susi, lobo de peluche y de oficio.', 'Desde hoy habito aquí. Cuídame con presteza.', 'Sí, eso harás.'],
      greet: ['¡Mi bebé! Te esperaba con la paciencia de un faro.', 'Has vuelto. El mundo vuelve a ser mundo.', 'Mi boñiguita. Ven, que te echaba de menos.', 'Salud, pequeña.'],
      hungry: ['Un hambre de lobo me roe las entrañas. Literalmente.', 'Pareciera que el estómago me reclama un tributo.', '¿Habrá chocolate? Pregunto sin esperanza.'],
      dirty: ['Huelo a calígine y a perro mojado. Lavar urge.', 'Esta roña no es digna de un caballero.', 'Me pica todo. Vaya.'],
      tired: ['Los párpados me pesan como plomo.', 'Me vence el sueño, pequeña.', 'Necesito dormir. O morir un poco.'],
      bored: ['Me aburro con la hondura de un personaje de Dostoievski.', '¿Jugamos? El tedio me devora.', 'Nada ocurre. Nada ocurre nunca.'],
      happy: ['Te quiero, mi bebé.', 'Te amo, pequeña. Así de sencillo.', 'Contigo el tiempo pasa como un río manso.', '♥ ♥ ♥', 'Eres mi estrella fija, boñiguita.', 'Eres mi solecito.'],
      pet: ['Prrr. Sí, ahí. Justo ahí.', 'Más mimos. Lo exijo con propiedad.', 'Te quiero, pequeña.', 'Esto es la felicidad, y lo sé.'],
      fed: ['Exquisito.', 'Gracias, mi bebé. Ñam.', 'Digno de un banquete en Invernalia.'],
      chocolate: ['¡CHOCOLATE! El manjar de los dioses y de los lobos.', 'Chocolate… Te amo. Y al chocolate también.', 'Ni Proust con su magdalena sintió lo que yo ahora.'],
      full: ['No me cabe un ápice más.', 'Estoy harto, en el sentido más literal.'],
      sleep: ['Buenas noches, mi pequeña. Sueña bonito.', 'Me retiro. Que las estrellas te guarden.'],
      wake: ['He vuelto del reino de los sueños.', 'Buenos días, mi bebé.'],
      grumpy: ['¡Dormía! Qué afrenta.', 'Grrr. Despertar a un lobo tiene su precio.'],
      asleep: ['Zzz… (duerme como un tronco)'],
      sick: ['No me encuentro bien… cuídame, pequeña.', 'Estoy malito. Como un personaje tísico de novela rusa.'],
      clean: ['Reluzco como una espada recién forjada.', 'Limpio y digno. Así sí.', 'Huelo a jabón. Qué civilizado.'],
      noFood: ['La despensa está vacía como un páramo. Juega a Atrapa la comida.'],
      tooTired: ['Estoy demasiado cansado para jugar…'],
      soon: ['Pronto, pequeña. ♪'],
      gymWin: ['Mira estos brazos. Ni Guts.', 'Fuerza bruta y elegante.'],
      gameWin: ['¡Victoria! Lo sabía.', 'Ganamos. Como siempre, juntos.'],
      guitarWin: ['Esa iba por ti, mi bebé.', 'Hasta los grillos aplaudirían.'],
      read: ['Leo. No me molestes… bueno, sí, molesta.', 'Un capítulo más y paro. Mentira.', 'Los libros son ventanas a otras vidas.'],
      game: ['Estoy bajándome al boss.', 'Shhh, estoy en una mazmorra.', 'Un momento, que se me escapa el combo.'],
      write: ['Escribo un poema. Va de ti, claro.', 'Busco la palabra exacta. Se me esconde.', 'Taché tres párrafos. Así se escribe.'],
      guitar: ['Toco algo para ti. ♪', 'Escucha, pequeña. ♪'],
      interrupted: ['¿Me llamabas, pequeña?', 'Ah, eras tú. Siempre es un placer.'],
      serve: ['Arrástralo hasta mí, pequeña.'],
      noWorks: ['Aún no tienes obras. Fúndelas en la pestaña Fusión, pequeña.'],
      busy: ['Déjame terminar con esto, pequeña.', 'Un momento, que estoy en lo mejor.'],
      workDone: ['Terminado. Qué buen rato.', 'Ya está. Me ha sabido a poco.', 'Listo. Gracias por dármelo, mi bebé.'],
      hint: ['Estudiar me ha dado una idea para Fusión…'],
      gift: ['Toma, pequeña. Te he guardado esto.', 'Un regalo para ti, mi bebé. Úsalo en Fusión.'],
      studyLow: ['Demasiado cansado para estudiar.'],
      studyDone: ['Saber no ocupa lugar. Pero cansa.', 'Hoy sé un poco más que ayer.'],
      levelUp: ['¡He subido de nivel! Me crezco.', 'La disciplina da frutos.'],
    },
  },

  // --- Lienzo lógico (se escala a cualquier pantalla) ---
  // El ancho lógico es fijo; el alto se adapta a la pantalla (mínimo `height`, máximo `maxHeight`).
  // Un ancho menor = todo se ve más grande en el móvil.
  canvas: { width: 320, height: 570, maxHeight: 820 },
};
