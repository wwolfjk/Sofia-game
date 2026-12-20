/* Susigochi: el tamagotchi de Susi (un lobo de peluche), pixel art dentro de la tapa de una GBA SP.
 *   Susigochi.open(cfg, { onExit })  -> monta la consola y arranca
 *   Susigochi.close()                 -> para y guarda
 * El estado se guarda en localStorage (en este móvil). Las barras bajan con el tiempo real,
 * también con la página cerrada (como mucho config.susigochi.offlineMaxHours). No se muere nunca.
 * Controles: tocar la pantalla (y arrastrar), o teclado (flechas, Z/Enter = A, X = B).
 */
(function (root) {
  const W = 240, H = 160;
  const KEY = 'susigochi.v1';
  const HUD_H = 20, ROOM_TOP = 20, BAR_TOP = 128, STAT_H = 29; // STAT_H: barras de casa con cuenta atrás
  const SW = 64, SH = 64;                 // tamaño de cada frame en la tira del sprite
  const FW = SW, FH = SH;                 // se dibuja a tamaño real
  const SX = 120 - FW / 2, SY = 126 - FH; // Susi en casa
  const MOUTH = { x: SX + 32, y: SY + 35 }, HANDS = { x: SX + 32, y: SY + 44 };
  const ACTIONS = ['eat', 'play', 'pet', 'bath', 'sleep', 'study', 'fusion', 'items', 'stats'];
  const CELL = W / ACTIONS.length;

  let C = null, el = null, canvas = null, ctx = null;
  let running = false, raf = 0, lastT = 0, saveT = 0, tick = 0, idleT = 0, quietT = 0;
  let st = null, sheet = null, mode = null;
  let bubble = null, fx = [], react = null, sel = 0, speed = 1, act = null;
  const held = new Set();
  const bgs = {};
  let ptr = { down: false, x: 0, y: 0, x0: 0, y0: 0, dist: 0, t0: 0 };

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const snd = (n, gap) => { if (root.Sound) Sound.play(n, gap); };
  const note = (f, d, t, g) => { if (root.Sound && Sound.note) Sound.note(f, d, t, g); };

  // ---------- Iconos pequeños ----------
  // X y x = color del objeto (se sustituye por el color de cada regalo)
  const PAL = {
    O: '#2b1a14', W: '#ffffff', w: '#fff3d6', p: '#f7b8c8', P: '#e07a9a', k: '#1a1010', r: '#e04848', R: '#a02828',
    g: '#7cc27a', G: '#3f8a4a', y: '#f5d76e', Y: '#d9a640', b: '#a0643c', B: '#6b3f22', c: '#8fd3ff', C: '#4a90d0', o: '#f0a050',
    s: '#b8b8cc', X: '#3a6ab0', x: '#8ab0e8', K: '#24448a',
  };
  const MAPS = {
    mochi: ['............', '............', '....OOOO....', '..OOwwwwOO..', '.OwwppppwwO.', '.OwppppppwO.',
      'OwpkpppkppwO', 'OwppppppppwO', 'OwpPpkkpPpwO', '.OwwppppwwO.', '..OOOOOOOO..', '............'],
    piruleta: ['...OOOOOO...', '..OrrwwrrO..', '.OrwwrrwwrO.', '.OwrrwwrrwO.', '.OrwwrrwwrO.', '..OrrwwrrO..',
      '...OOOOOO...', '.....OwO....', '.....OwO....', '.....OwO....', '.....OwO....', '.....OOO....'],
    te: ['....w..w....', '...w..w.....', '....w..w....', '............', '.OOOOOOOOO..', '.OwwwwwwwOOO',
      '.OwbbbbbwO.O', '.OwwwwwwwOOO', '.OwwwwwwwO..', '..OwwwwwO...', 'OOOOOOOOOOO.', '.OOOOOOOOO..'],
    crepe: ['............', 'OOOOOOOOOOO.', 'OyyyyyyyyyO.', '.OyBByyByO..', '.OyyyyyyyO..', '..OyByyBO...',
      '..OyyyyyO...', '...OyByO....', '...OyyyO....', '....OyO.....', '....OyO.....', '.....O......'],
    gominola: ['..OO...OO...', '.OgGO.OgGO..', '.OgggOgggO..', '.OggggggggO.', '.OgkggggkgO.', '.OgggGGgggO.',
      '..OggggggO..', '.OggOggOggO.', '.OgggggggggO', '.OggOOOOggO.', '..OO....OO..', '............'],
    chocolate: ['............', '.OOOOOOOOOO.', '.ObBObBObBO.', '.OBBOBBOBBO.', '.OOOOOOOOOO.', '.ObBObBObBO.',
      '.OBBOBBOBBO.', '.OOOOOOOOOO.', '.OrrrrrrrrO.', '.OrwwrrrrrO.', '.OrrrrrrrrO.', '.OOOOOOOOOO.'],
    brocoli: ['..OOO.OOO...', '.OgggOgggO..', 'OgGgggggGgO.', 'OggggGgggggO', '.OgGggggGgO.', '..OOgggggOO.',
      '....OwwO....', '....OwwO....', '...OwwwwO...', '...OwwwwO...', '....OOOO....', '............'],
    ball: ['....OOOO....', '..OOrrwwOO..', '.OrrrrwwwwO.', '.OrrrrwwwwO.', 'OrrrrrwwwwwO', 'OwwwwwrrrrrO',
      'OwwwwwrrrrrO', '.OwwwwrrrrO.', '.OwwwwrrrrO.', '..OOwwrrOO..', '....OOOO....', '............'],
    heart: ['............', '.OOO...OOO..', 'OrrrO.OrrrO.', 'OrwrrOrrrrrO', 'OrwrrrrrrrrO', 'OrrrrrrrrrrO',
      '.OrrrrrrrrO.', '..OrrrrrrO..', '...OrrrrO...', '....OrrO....', '.....OO.....', '............'],
    drop: ['.....OO.....', '....OccO....', '...OccccO...', '...OccccO...', '..OcWccccO..', '..OcWccccO..',
      '.OccWcccccO.', '.OcccccccCO.', '.OcccccccCO.', '..OcccccCO..', '...OOOOOO...', '............'],
    moon: ['....OOOO....', '..OOyyyO....', '.OyyyyO.....', '.OyyyO......', 'OyyyyO......', 'OyyyyO......',
      'OyyyyO......', 'OyyyyyO...O.', '.OyyyyyOOOyO', '.OyyyyyyyyO.', '..OOyyyyOO..', '....OOOO....'],
    chart: ['............', '.........OOO', '.........OgO', '.....OOO.OgO', '.....OyO.OgO', '.....OyO.OgO',
      '.OOO.OyO.OgO', '.OrO.OyO.OgO', '.OrO.OyO.OgO', '.OrO.OyO.OgO', 'OOOOOOOOOOOO', '............'],
    gift: ['...OO..OO...', '..OrrOOrrO..', '...OOrrOO...', '.OOOOOOOOOO.', '.OyyyrryyyO.', '.OOOOOOOOOO.',
      '..OyyrryyO..', '..OyyrryyO..', '..OyyrryyO..', '..OyyrryyO..', '..OOOOOOOO..', '............'],
    book: ['..OOOOOOOO..', '.OXXXXXXXXO.', '.OXxxxxxxXO.', '.OXXXXXXXXO.', '.OXXwwwwXXO.', '.OXXXXXXXXO.',
      '.OXXXXXXXXO.', '.OXXXXXXXXO.', '.OXXXXXXXXO.', '.OwwwwwwwwO.', '..OOOOOOOO..', '............'],
    game: ['..OOOOOOOO..', '.OssssssssO.', '.OsOOOOOOsO.', '.OsOXXXXOsO.', '.OsOXxxXOsO.', '.OsOXXXXOsO.',
      '.OsOOOOOOsO.', '.OssssssssO.', '.OsOsOsOssO.', '.OOOOOOOOOO.', '............', '............'],
    manga: ['..OOOOOOOO..', '.OkwwwwwwwO.', '.OkwXXXXwwO.', '.OkwXxxXwwO.', '.OkwXXXXwwO.', '.OkwwwwwwwO.',
      '.OkwkkkkwwO.', '.OkwwwwwwwO.', '.OkwkkkwwwO.', '.OkwwwwwwwO.', '..OOOOOOOO..', '............'],
    anime: ['..O.....O...', '...O...O....', '....O.O.....', '.OOOOOOOOOO.', '.OssssssssO.', '.OsXXXXXXsO.',
      '.OsXxxXXXsO.', '.OsXXXXXXsO.', '.OssssssssO.', '.OOOOOOOOOO.', '..OO....OO..', '............'],
    music: ['.........OO.', '........OsO.', '.......OsO..', '......OsO...', '..OOOOsO....', '.OXXXsO.....',
      'OXXkXXXO....', 'OXkkkXXO....', 'OXXkXXO.....', '.OXXXO......', '..OOO.......', '............'],
    bolt: ['...OO..', '..OyO..', '.OyO...', 'OyyyyO.', '..OyO..', '.OyO...', '.OO....'],
    hmochi: ['.OOOO..', 'OwppwO.', 'OpkpkO.', 'OppppO.', '.OOOO..', '.......', '.......'],
    hheart: ['.......', 'OO.OO..', 'OrOrrO.', 'OrrrrO.', '.OrrO..', '..OO...', '.......'],
    hdrop: ['..O....', '.OcO...', 'OcccO..', 'OcWcO..', 'OcccO..', '.OOO...', '.......'],
    // objetos que Susi tiene en las manos cuando se entretiene solo
    propBook: ['.OOOOOO..OOOOOO.', 'OwwwwwwOOwwwwwwO', 'OwsswswOOwsswswO', 'OwwwwwwOOwwwwwwO', 'OwswsswOOwswsswO',
      'OwwwwwwOOwwwwwwO', 'ORRRRRROORRRRRRO', '.OOOOOOOOOOOOOO.'],
    propGame: ['.OOOOOOOOOOOOOO.', 'OsssOOOOOOOOsssO', 'OsksOccccccOsrsO', 'OkkkOcCcccCOsssO', 'OsksOccccccOrssO',
      'OsssOOOOOOOOsssO', '.OOOOOOOOOOOOOO.'],
    propWrite: ['OOOOOOOOOOOO....', 'OwwwwwwwwwwO....', 'OwkkkkwkkkwO..yO', 'OwwwwwwwwwwO.yY.', 'OwkkkwkkkkwO.yY.',
      'OwwwwwwwwwwOyY..', 'OwkkwkkkkwwyY...', 'OwwwwwwwwwkO....', 'OOOOOOOOOOOO....'],
    propGuitar: ['..OOO.............', '.ObbbO............', 'ObbBbbOOOOOOOOOOOO', 'ObBkBbbssssssssBBO',
      'ObbBbbOOOOOOOOOOOO', '.ObbbO............', '..OOO.............'],
    // Iconos de ingredientes (X = color del ingrediente, x = más claro, K = más oscuro)
    dropc: ['.....OO.....', '....OxXO....', '...OxXXXO...', '...OxXXXO...', '..OxXXXXXO..', '..OxXXXXXO..',
      '.OxWXXXXXXO.', '.OxWXXXXXXO.', '.OXXXXXXXKO.', '..OXXXXXKO..', '...OOOOOO...', '............'],
    flame: ['.....O......', '....OXO.....', '....OXXO....', '...OXXXO.O..', '..OXXyXXOXO.', '..OXyyyXXXO.',
      '.OXXyWyyXXO.', '.OXyyWWyyXO.', '.OXyyWWyyXO.', '..OXyyyyXO..', '...OOOOOO...', '............'],
    mound: ['............', '............', '............', '.....OOO....', '....OxxXO...', '...OxXXXXO..',
      '..OxXXKXXXO.', '.OXXXXXXKXXO', 'OXXKXXXXXXXO', 'OXXXXXKXXXXO', 'OOOOOOOOOOOO', '............'],
    wind: ['............', '.......XX...', '......X..X..', '..........X.', 'XXXXXXXXXX..', '............',
      '.XXXXXXXXXX.', '...........X', '.......X..X.', '........XX..', '............', '............'],
    sun: ['.....XX.....', '.X...XX...X.', '..X.OOOO.X..', '...OxxXXO...', '..OxxXXXXO..', 'XXOxXXXXXOXX',
      'XXOXXXXXKOXX', '..OXXXXKKO..', '...OXXKKO...', '..X.OOOO.X..', '.X...XX...X.', '.....XX.....'],
    orb: ['............', '....OOOO....', '..OOxxXXOO..', '.OxxWXXXXXO.', '.OxWXXXXXXO.', 'OXxXXXXXXXKO',
      'OXXXXXXXXXKO', 'OXXXXXXXXKKO', '.OXXXXXXKKO.', '.OXXXXXKKKO.', '..OOKKKKOO..', '....OOOO....'],
    hourglass: ['.OOOOOOOOOO.', '..OwwwwwwO..', '..OXXXXXXO..', '...OXXXXO...', '....OXXO....', '.....OO.....',
      '....OwXO....', '...OwwXXO...', '..OwwXXXXO..', '..OXXXXXXO..', '.OOOOOOOOOO.', '............'],
    sheet: ['..OOOOOOO...', '..OXXXXXXO..', '..OXKKKKXXO.', '..OXXXXXXXO.', '..OXKKKKKXO.', '..OXXXXXXXO.',
      '..OXKKKKXXO.', '..OXXXXXXXO.', '..OXKKKKKXO.', '..OXXXXXXXO.', '..OOOOOOOOO.', '............'],
    bottle: ['....OOOO....', '....ObbO....', '....OOOO....', '...OsssWO...', '..OsXXXXsO..', '.OsXXXXXXsO.',
      '.OsXxXXXXsO.', '.OsXXXXXXsO.', '.OsXXXXXXsO.', '.OsXXXXXXsO.', '..OOOOOOOO..', '............'],
    log: ['............', '............', '............', '.OOOOOOOOO..', 'OxxxxxxxxOO.', 'OXXKXXXXXOYO',
      'OXXXXXKXXOyO', 'OXKXXXXXXOYO', 'OKKKKKKKKOO.', '.OOOOOOOOO..', '............', '............'],
    ingot: ['............', '............', '............', '...OOOOOO...', '..OxxxxxxO..', '.OxWWxxxXXO.',
      'OxxxxxxxXXXO', 'OXXXXXXXXXKO', 'OXXXXXXXXKKO', 'OOOOOOOOOOOO', '............', '............'],
    rope: ['............', '...OOOOOO...', '..OXxXxXXO..', '.OXO....OXO.', '.OxO.OO.OxO.', '.OXO.OO.OXO.',
      '.OxO....OxO.', '..OXxXxXXO..', '...OOOOOXO..', '........OXO.', '.........OO.', '............'],
    fish: ['............', '............', '....OOOO....', '..OOxxxxO.OO', '.OWkxxxxxOXO', 'OxxxxxxxxxXO',
      'OXXXXXXXXXXO', '.OXXXXXXXOXO', '..OOXXXXO.OO', '....OOOO....', '............', '............'],
    blob: ['............', '............', '....OOOO....', '..OOxxxxOO..', '.OxWxxxxXXO.', 'OxxxxxxxXXXO',
      'OXXXXXXXXXKO', 'OXXXXXXXXKKO', '.OOKKKKKKOO.', '...OOOOOO...', '............', '............'],
    bone: ['............', '............', '.OO......OO.', 'OxxO....OxxO', '.OxxOOOOxxO.', '..OxxxxxxO..',
      '..OXXXXXXO..', '.OXXOOOOXXO.', 'OXXO....OXXO', '.OO......OO.', '............', '............'],
    feather: ['.........OO.', '........OxO.', '.......OxXO.', '......OxXXO.', '.....OxXXO..', '....OxXKXO..',
      '...OxXKXO...', '..OXXKXO....', '..OXKXO.....', '..OKOO......', '.OKO........', '.O..........'],
    seed: ['............', '............', '.....OO.....', '....OxXO....', '...OxXXXO...', '...OxXXXO...',
      '..OxXXKXXO..', '..OXXXKXXO..', '..OXXKXXKO..', '...OXXXKO...', '....OOOO....', '............'],
    rock: ['............', '............', '....OOOO....', '..OOxxXXOO..', '.OxxXXXXXXO.', '.OxXXKXXXXO.',
      'OxXXXXXXKXXO', 'OXXXKXXXXXKO', 'OXXXXXXXXKKO', '.OOOOOOOOOO.', '............', '............'],
    cube: ['............', '....OOOO....', '..OOxxxxOO..', '.OxxxxxxxxO.', '.OXxxxxxxKO.', '.OXXXxxKKKO.',
      '.OXXXXKKKKO.', '.OXXXXKKKKO.', '.OXXXXKKKKO.', '..OOXXKKOO..', '....OOOO....', '............'],
    crescent: ['....OOOO....', '..OOXXXO....', '.OXXXXO.....', '.OxXXO......', 'OxXXXO......', 'OxXXXO......',
      'OxXXXO......', 'OXXXXXO...O.', '.OXXXXXOOOXO', '.OXXXXXXXXO.', '..OOXXXXOO..', '....OOOO....'],
    heartc: ['............', '.OOO...OOO..', 'OXXXO.OXXXO.', 'OXWXXOXXXXXO', 'OXWXXXXXXXXO', 'OXXXXXXXXXXO',
      '.OXXXXXXXXO.', '..OXXXXXKO..', '...OXXXKO...', '....OXKO....', '.....OO.....', '............'],
    paw: ['............', '...OO..OO...', '..OXXOOXXO..', '..OXXOOXXO..', '.OOOO..OOOO.', 'OXXO....OXXO',
      'OXXOOOOOOXXO', '.OOOxxxxOOO.', '..OxXXXXXO..', '.OXXXXXXXXO.', '.OXXXXXXXXO.', '..OOOOOOOO..'],
    gem: ['............', '...OOOOOO...', '..OxWxxXXO..', '.OxxxxXXXXO.', 'OOOOOOOOOOOO', '.OxXXXXXXKO.',
      '..OXXXXXKO..', '...OXXXKO...', '....OXKO....', '.....OO.....', '............', '............'],
    boltc: ['......OOOO..', '.....OXXO...', '....OXXO....', '...OXXO.....', '..OXXXXXXO..', '..OOOOXXO...',
      '.....OXO....', '....OXO.....', '...OXO......', '..OXO.......', '..OO........', '............'],
    cloud: ['............', '............', '....OOO.....', '...OxxxO.OO.', '..OxxxxxOxxO', '.OOxxxxxxxxO',
      'OxxxxxxxxxXO', 'OXXXXXXXXXXO', '.OOOOOOOOOO.', '............', '............', '............'],
    flower: ['............', '....OOO.....', '..OOXXXOO...', '.OXXOyOXXO..', '.OXOyyyOXO..', '.OXXOyOXXO..',
      '..OOXXXOO...', '....OGO.....', '...OGOGO....', '....OGO.....', '....OGO.....', '....OOO.....'],
    note: ['.......OO...', '.......OXO..', '.......OXXO.', '.......OXOXO', '.......OXO.O', '.......OXO..',
      '...OOOOOXO..', '..OXXXXXXO..', '.OXXXXXXXO..', '.OXXXXXXO...', '..OOOOOO....', '............'],
    chip: ['..O.O.O.O...', '.OOOOOOOOO..', 'OOXXXXXXXOO.', '.OXKKKKKXO..', 'OOXKWWWKXOO.', '.OXKWWWKXO..',
      'OOXKKKKKXOO.', '.OXXXXXXXO..', '.OOOOOOOOO..', '..O.O.O.O...', '............', '............'],
    cart: ['..OOOOOOOO..', '..OXXXXXXO..', '..OXwwwwXO..', '..OXwKKwXO..', '..OXwwwwXO..', '..OXXXXXXO..',
      '..OXXXXXXO..', '..OXXXXXXO..', '..OXyOyOXO..', '..OOOOOOOO..', '............', '............'],
    person: ['....OOOO....', '...OkkkkO...', '...OwwwwO...', '...OwkwkO...', '...OwwwwO...', '....OOOO....',
      '..OXXXXXXO..', '.OXXxXXXXXO.', '.OXOxXXXOXO.', '.OwOXXXXOwO.', '...OXOOXO...', '...OOO.OOO..'],
    wave: ['............', '............', '............', '..OOO...OOO.', '.OxxxO.OxxxO', 'OxXXXxOxXXXx',
      'XXXXXXXXXXXX', 'XXKXXXXXKXXX', 'XXXXXKXXXXXX', 'XXXXXXXXXXXX', 'OOOOOOOOOOOO', '............'],
    leaf: ['............', '.......OOOO.', '.....OOxxXO.', '....OxxXXXO.', '...OxXXKXXO.', '..OxXXKXXO..',
      '..OXXKXXO...', '..OXKXXO....', '..OKOOO.....', '.OKO........', '.OO.........', '............'],
    tree: ['....OOOO....', '..OOxxXXOO..', '.OxxXXXXXXO.', 'OxXXXXXXKXXO', 'OXXXKXXXXXKO', '.OXXXXXKXKO.',
      '..OOOObOOO..', '.....ObO....', '.....OBO....', '.....ObO....', '....OBbBO...', '....OOOOO...'],
    house: ['.....OO.....', '....OXXO....', '...OXXXXO...', '..OXXXXXXO..', '.OXXXXXXXXO.', 'OOOOOOOOOOOO',
      '.OwwwwwwwwO.', '.OwOOwwOOwO.', '.OwOcwwOBwO.', '.OwwwwwOBwO.', '.OwwwwwOBwO.', '.OOOOOOOOOO.'],
    sword: ['..........OO', '.........OWO', '........OWXO', '.......OWXO.', '......OWXO..', '.....OWXO...',
      '.OO.OWXO....', '..OOWXO.....', '...OOO......', '..OBOOO.....', '.OBO..OO....', '.OO.........'],
    bird: ['............', '......OOO...', '.....OxxXO..', '.....OXkXOyO', '..OOOOXXXOO.', '.OxxxxXXXO..',
      'OxXXXXXXXO..', 'OXXXXXXXKO..', '.OXXXXXKO...', '..OOOOOO....', '...O..O.....', '..OO.OO.....'],
    gear: ['.....OO.....', '..OO.OO.OO..', '.OXXOXXOXXO.', '..OXXXXXXO..', 'OOXXXOOXXXOO', 'OXXXO..OXXXO',
      'OXXXO..OXXXO', 'OOXXXOOXXXOO', '..OXXXXXXO..', '.OXXOXXOXXO.', '..OO.OO.OO..', '.....OO.....'],
    boat: ['.....O......', '.....OO.....', '.....OwO....', '.....OwwO...', '.....OwwwO..', '.....OOOOOO.',
      'OOOOOOOOOOOO', 'OXXXXXXXXXXO', '.OXXXXXXXXO.', '..OOOOOOOO..', '.cccccccccc.', '............'],
    potion: ['....OOOO....', '....OwwO....', '....OwwO....', '...OOwwOO...', '..OwwwwwWO..', '.OwXXXXXXwO.',
      '.OXXxXXXXXO.', '.OXxXXXXXXO.', '.OXXXXXXXKO.', '..OXXXXXKO..', '...OOOOOO...', '............'],
    crown: ['............', '............', 'O....O....O.', 'OXO.OXO.OXO.', 'OXXOXXXOXXO.', 'OXXXXrXXXXO.',
      'OXXXrrrXXXO.', 'OXXXXrXXXXO.', 'OKKKKKKKKKO.', 'OOOOOOOOOOO.', '............', '............'],
    star: ['.....OO.....', '....OXXO....', '....OXXO....', 'OOOOOXXOOOOO', 'OXXXXXXXXXXO', '.OXXXWXXXXO.',
      '..OXXXXXXO..', '..OXXXXXXO..', '.OXXXOOXXXO.', '.OXXO..OXXO.', 'OXOO....OOXO', 'OO........OO'],
    film: ['............', '...OOOOOO...', '..OXXXXXXO..', '.OXwOXXOwXO.', '.OXOOXXOOXO.', '.OXXXkkXXXO.',
      '.OXXXkkXXXO.', '.OXOOXXOOXO.', '.OXwOXXOwXO.', '..OXXXXXXO..', '...OOOOOOOO.', '..........OO'],
    // la manita de los menús de FF
    hand: ['..OOOO.....', '.OWWWWOOOO.', 'OWWWWWWWWWO', 'OWWWWWOOOO.', 'OWWWWWWWO..', 'OWWWWsOOO..', '.OsWWWWO...', '..OOOOO....'],
  };
  function hexMul(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return 'rgb(' + c(((n >> 16) & 255) * f) + ',' + c(((n >> 8) & 255) * f) + ',' + c((n & 255) * f) + ')';
  }
  function lighten(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.round(v + (255 - v) * 0.45);
    return 'rgb(' + c((n >> 16) & 255) + ',' + c((n >> 8) & 255) + ',' + c(n & 255) + ')';
  }
  const cache = {};
  // Contorno de color (como en FF VI): el contorno toma un tono oscuro del color vecino
  function pix(name, color) {
    const key = name + (color || '');
    if (cache[key]) return cache[key];
    const rows = MAPS[name];
    const P = Object.assign({}, PAL);
    if (color) { P.X = color; P.x = lighten(color); P.K = hexMul(color, 0.62); }
    const c = document.createElement('canvas');
    c.width = rows[0].length; c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) {
        const ch = r[x];
        if (!P[ch]) continue;
        let col = P[ch];
        if (ch === 'O' && name !== 'hand') {
          const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
            .map(([dx, dy]) => (rows[y + dy] || '')[x + dx]).find((k) => k && k !== 'O' && P[k]);
          if (nb) col = P[nb][0] === '#' ? hexMul(P[nb], 0.42) : '#2b1a14';
        }
        g.fillStyle = col; g.fillRect(x, y, 1, 1);
      }
    });
    return (cache[key] = c);
  }
  const icon = (name, x, y, color, scale) => {
    const c = pix(name, color), s = scale || 1;
    ctx.drawImage(c, Math.round(x), Math.round(y), c.width * s, c.height * s);
  };

  // ---------- Dibujo básico ----------
  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function circle(cx, cy, r, c) {
    ctx.fillStyle = c;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y));
      ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
    }
  }
  const WHITE = '#f8f8f8', SHADOW = '#20203a', GREY = '#a8a8c0', GOLD = '#f5d76e', RED = '#ff8a7a';
  const textW = (t, x, y, c, a) => PixFont.drawShadow(ctx, t, x, y, c || WHITE, SHADOW, a);

  // Ventana azul de FF: borde claro con esquinas redondeadas y degradado
  const GRAD = [];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    GRAD.push('rgb(' + Math.round(88 - 64 * t) + ',' + Math.round(104 - 72 * t) + ',' + Math.round(200 - 94 * t) + ')');
  }
  function win(x, y, w, h) {
    x = Math.round(x); y = Math.round(y);
    const ih = h - 6;
    for (let i = 0; i < ih; i++) rect(x + 3, y + 3 + i, w - 6, 1, GRAD[Math.min(15, Math.floor(i / ih * 16))]);
    rect(x + 2, y, w - 4, 1, '#14141e'); rect(x + 2, y + h - 1, w - 4, 1, '#14141e');
    rect(x, y + 2, 1, h - 4, '#14141e'); rect(x + w - 1, y + 2, 1, h - 4, '#14141e');
    rect(x + 1, y + 1, 1, 1, '#14141e'); rect(x + w - 2, y + 1, 1, 1, '#14141e');
    rect(x + 1, y + h - 2, 1, 1, '#14141e'); rect(x + w - 2, y + h - 2, 1, 1, '#14141e');
    rect(x + 2, y + 1, w - 4, 1, '#ececf6'); rect(x + 1, y + 2, 1, h - 4, '#ececf6');
    rect(x + 2, y + h - 2, w - 4, 1, '#8c8ca8'); rect(x + w - 2, y + 2, 1, h - 4, '#8c8ca8');
    rect(x + 2, y + 2, w - 4, 1, '#b4b4cc'); rect(x + 2, y + 2, 1, h - 4, '#b4b4cc');
  }
  function hand(x, y) { icon('hand', x + (Math.floor(tick * 3) % 2), y); }

  function susi(frame, x, y) {
    const i = C.frames.indexOf(frame);
    if (sheet && sheet.complete && sheet.naturalWidth && i >= 0) {
      ctx.drawImage(sheet, i * SW, 0, SW, SH, Math.round(x), Math.round(y), FW, FH);
    } else { // sin sprite: un muñequito de bloques
      rect(x + 14, y + 8, 36, 28, '#8a8a90'); rect(x + 18, y + 36, 28, 24, '#202030');
    }
  }
  function shadow(x, y, w) {
    ctx.fillStyle = 'rgba(20,10,10,0.3)';
    ctx.fillRect(Math.round(x + 4), Math.round(y), w - 8, 1);
    ctx.fillRect(Math.round(x), Math.round(y + 1), w, 2);
    ctx.fillRect(Math.round(x + 4), Math.round(y + 3), w - 8, 1);
  }
  // Roña: manchas sobre el cuerpo, más cuanto más sucio está (0 = limpio, 1 = guarrísimo)
  const GRIME = [[24, 28], [40, 27], [18, 40], [46, 42], [30, 44], [36, 47], [16, 50], [48, 50], [26, 56], [38, 57],
    [22, 34], [42, 35], [31, 52], [20, 46], [44, 30], [34, 40]];
  function grime(x, y, amount) {
    const n = Math.round(GRIME.length * Math.max(0, Math.min(1, amount)));
    for (let i = 0; i < n; i++) {
      const [gx, gy] = GRIME[i];
      rect(x + gx, y + gy, 4, 2, '#8a6a32'); rect(x + gx + 1, y + gy - 1, 2, 1, '#a88a48');
      rect(x + gx + 1, y + gy + 1, 2, 1, '#5a4220'); rect(x + gx + 2, y + gy, 1, 1, '#6a5228');
      if (i % 3 === 0) { rect(x + gx + 5, y + gy + 2, 1, 1, '#8a6a32'); rect(x + gx - 1, y + gy - 2, 1, 1, '#a88a48'); }
    }
  }
  const dirtiness = () => Math.max(0, (75 - st.clean) / 75);

  function loadBgs() {
    const B = C.backgrounds || {};
    Object.keys(B).forEach((k) => { if (!bgs[k]) { bgs[k] = new Image(); bgs[k].src = B[k]; } });
  }
  function bg(name, y) {
    const im = bgs[name];
    if (im && im.complete && im.naturalWidth) ctx.drawImage(im, 0, y || 0);
    else rect(0, y || 0, W, H, '#202838');
  }

  // ---------- Estado y tiempo ----------
  function fresh() {
    const now = Date.now();
    return { v: 1, born: now, last: now, food: 80, fun: 80, energy: 80, clean: 90, fit: 40, sleeping: false,
      pets: 0, pantry: Object.assign({}, C.pantry), best: { catch: 0, gym: 0, cups: 0, guitar: 0 }, intro: true,
      study: {}, giftAt: 0, inv: Object.assign({}, C.fusion.start), found: {}, hints: {}, busy: null };
  }
  function load() {
    try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { st = null; }
    if (!st || st.v !== 1) st = fresh();
    normalize();
  }
  function normalize() {
    prepFusion();
    st.pantry = st.pantry || {};
    st.best = Object.assign({ catch: 0, gym: 0, cups: 0, guitar: 0 }, st.best || {});
    st.study = st.study || {};
    st.giftAt = st.giftAt || 0;
    if (!st.inv) st.inv = Object.assign({}, C.fusion.start);
    st.found = st.found || {};
    st.hints = st.hints || {};
    st.busy = st.busy || null;
    if (st.busy && !DB[st.busy.id]) st.busy = null;
    if (st.items) { // partidas viejas: los regalos de antes pasan a ser obras
      st.items.forEach((id) => { if (DB[id] && DB[id].work) st.found[id] = 1; });
      delete st.items;
    }
    // las obras son ilimitadas: se tienen o no (st.found); fuera ingredientes y pistas que ya no existen
    Object.keys(st.inv).forEach((id) => {
      if (!DB[id]) delete st.inv[id];
      else if (DB[id].work) { if (st.inv[id] > 0) st.found[id] = 1; delete st.inv[id]; }
    });
    Object.keys(st.found).forEach((id) => { if (!DB[id]) delete st.found[id]; });
    Object.keys(st.hints).forEach((id) => { if (!DB[id]) delete st.hints[id]; });
  }
  // Tabla de fusión (sale de config.susigochi.fusion)
  let DB = null, RECIPES = [], RKEY = {}, RBY = {}, MAP = null, treeCam = null;
  const rkey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  function prepFusion() {
    if (DB) return;
    const F = C.fusion;
    DB = {}; RECIPES = []; RKEY = {}; RBY = {};
    F.base.forEach(([id, name, ic, color, w], i) => { DB[id] = { id, name, icon: ic, color, cat: 'base', w: w || 1, order: i }; });
    F.inter.forEach(([id, name, ic, color, a, b], i) => { DB[id] = { id, name, icon: ic, color, cat: 'inter', order: 100 + i }; RECIPES.push({ a, b, r: id }); });
    F.works.forEach((w, i) => { DB[w.id] = Object.assign({ cat: w.kind, work: true, order: 300 + i }, w); RECIPES.push({ a: w.a, b: w.b, r: w.id }); });
    F.foods.forEach(([id, a, b], i) => { DB[id] = { id, name: C.foods[id] ? C.foods[id].name : id, cat: 'food', order: 400 + i }; RECIPES.push({ a, b, r: id }); });
    RECIPES.forEach((rc) => {
      if (!DB[rc.a] || !DB[rc.b]) console.warn('Susigochi: receta con ingrediente que no existe', rc);
      RKEY[rkey(rc.a, rc.b)] = rc.r;
      RBY[rc.r] = rc;
    });
  }
  function randomBase() {
    const list = C.fusion.base;
    let r = Math.random() * list.reduce((t, b) => t + (b[4] || 1), 0);
    for (const b of list) { r -= (b[4] || 1); if (r <= 0) return b[0]; }
    return list[0][0];
  }
  function giveBases(n) {
    const got = {};
    for (let i = 0; i < n; i++) { const id = randomBase(); st.inv[id] = (st.inv[id] || 0) + 1; got[id] = (got[id] || 0) + 1; }
    giveBases.ids = Object.keys(got);
    return giveBases.ids.map((id) => DB[id].name + ' x' + got[id]);
  }
  // Ingredientes por jugar a un minijuego (1 por cada N puntos, máximo 3)
  function gameBases(game, score) {
    const per = (C.fusion.gameReward || {})[game];
    const n = per ? Math.min(3, Math.floor(score / per)) : 0;
    return n ? giveBases(n).map((t) => '+ ' + t).concat(bonusHint((C.fusion.hintChance || {}).game)) : [];
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* sin espacio: da igual */ } }

  function simulate(hours) {
    const D = C.decay;
    let h = hours;
    while (h > 0) {
      const s = Math.min(h, 0.1);
      h -= s;
      if (st.sleeping) {
        st.energy = clamp(st.energy + D.sleepGain * s);
        st.food = clamp(st.food - D.food * s * 0.5);
        st.clean = clamp(st.clean - D.clean * s * 0.5);
        st.fit = clamp(st.fit - D.fit * s);
        if (st.energy >= 100) { st.sleeping = false; st.wokeUp = true; }
      } else {
        st.food = clamp(st.food - D.food * s);
        st.fun = clamp(st.fun - D.fun * s);
        st.clean = clamp(st.clean - D.clean * s);
        st.energy = clamp(st.energy - D.energy * s);
        st.fit = clamp(st.fit - D.fit * s);
      }
    }
  }
  function catchUp() {
    const now = Date.now();
    const hours = Math.min(C.offlineMaxHours, Math.max(0, (now - st.last) / 3600000)) * speed;
    st.last = now;
    if (hours > 0) simulate(hours);
  }
  function addStats(d) {
    ['food', 'fun', 'energy', 'clean', 'fit'].forEach((k) => { if (d[k]) st[k] = clamp(st[k] + d[k]); });
  }
  const isSick = () => st.food < C.sickBelow || st.clean < C.sickBelow;
  const L = (k) => pick(C.lines[k] || ['…']);

  // ---------- Diálogo (ventana azul arriba, como en FF) y partículas ----------
  function say(t, hold) {
    bubble = { lines: PixFont.wrap(t, 222), text: t, shown: 0, left: (hold || 3.2) };
    idleT = 0;
  }
  function sayKey(k) { say(L(k)); }
  function sayQueue(list) {
    list = [].concat(...list.map((l) => String(l).split(' | ')));
    if (!list.length) return;
    say(list[0]);
    bubble.next = list.slice(1);
  }
  function updateBubble(dt) {
    if (!bubble) return;
    const total = bubble.text.length;
    if (bubble.shown < total) {
      const before = Math.floor(bubble.shown);
      bubble.shown = Math.min(total, bubble.shown + dt * 32);
      const now = Math.floor(bubble.shown);
      if (now > before && now % 2 === 0 && root.Sound && bubble.text[now - 1] !== ' ') Sound.blip('boss', now);
    } else {
      bubble.left -= dt;
      if (bubble.left <= 0) {
        const next = bubble.next;
        bubble = null;
        if (next && next.length) sayQueue(next);
      }
    }
  }
  function drawBubble() {
    if (!bubble) return;
    let n = Math.floor(bubble.shown);
    const lines = [];
    for (const l of bubble.lines) { if (n <= 0) break; lines.push(l.slice(0, n)); n -= l.length + 1; }
    const h = bubble.lines.length * PixFont.LINE + 9;
    win(3, STAT_H + 2, W - 6, h);
    lines.forEach((l, i) => textW(l, 9, STAT_H + 7 + i * PixFont.LINE));
  }

  function spawn(type, x, y, n) {
    for (let i = 0; i < (n || 1); i++) {
      fx.push({ type, x: x + rand(-6, 6), y: y + rand(-4, 4), vx: rand(-12, 12), vy: rand(-34, -18), life: rand(0.9, 1.4) });
    }
  }
  function updateFx(dt) {
    fx.forEach((p) => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.type === 'z') { p.vx = Math.sin((tick + p.life) * 3) * 10; }
      if (p.type === 'drop') p.vy += 260 * dt;
    });
    fx = fx.filter((p) => p.life > 0 && p.y < H + 10);
  }
  function drawFx() {
    fx.forEach((p) => {
      if (p.type === 'heart') PixFont.drawShadow(ctx, '♥', p.x, p.y, (Math.floor(p.life * 8) % 2) ? '#ff5a6a' : '#ffa0b8', '#4a1020');
      else if (p.type === 'z') textW('Z', p.x, p.y, '#dce6ff');
      else if (p.type === 'note') textW('♪', p.x, p.y, '#ffe27a');
      else if (p.type === 'spark') textW('*', p.x, p.y, '#fff6a8');
      else if (p.type === 'plus') textW(p.label || '+1', p.x, p.y, '#b8ff9a');
      else if (p.type === 'dots') textW('…', p.x, p.y, '#dce6ff');
      else if (p.type === 'drop') { rect(p.x, p.y, 1, 3, '#b8e4ff'); rect(p.x, p.y + 3, 1, 1, '#ffffff'); }
    });
  }

  // ---------- HUD y barra de acciones ----------
  function roomName() {
    if (st.sleeping) return 'room_night';
    const h = new Date().getHours();
    if (h >= 21 || h < 7) return 'room_night';
    if (h >= 19) return 'room_dusk';
    return 'room_day';
  }
  function bar(x, y, w, v, hh) {
    hh = hh || 5;
    rect(x, y, w, hh, '#101018');
    rect(x + 1, y + 1, w - 2, hh - 2, '#2a2a44');
    const c = v > 50 ? ['#9cf07c', '#4cb848'] : v > 25 ? ['#ffe27a', '#d89a28'] : ['#ff8a7a', '#c83a3a'];
    const fw = Math.round((w - 2) * v / 100);
    rect(x + 1, y + 1, fw, 1, c[0]); rect(x + 1, y + 2, fw, hh - 3, c[1]);
  }
  // Barra de arriba: icono, barra y número. Lo que está bajo parpadea en rojo.
  // puntos por hora a los que cambia una barra ahora mismo (negativo = baja)
  function statRate(k) {
    const D = C.decay;
    if (st.sleeping) return k === 'energy' ? D.sleepGain : k === 'fun' ? 0 : -D[k] * 0.5;
    return -D[k];
  }
  // segundos hasta que el número de la barra cambie en 1 (null si no cambia)
  function nextPoint(k) {
    const v = st[k], r = statRate(k) * speed;
    if (!r || (r < 0 && v <= 0) || (r > 0 && v >= 100)) return null;
    const shown = Math.round(v);
    const dist = r < 0 ? v - (shown - 0.5) : (shown + 0.5) - v;
    return Math.max(0, dist / Math.abs(r) * 3600);
  }
  function clock(sec) {
    const t = Math.ceil(sec);
    return t >= 3600 ? Math.floor(t / 3600) + 'h' + String(Math.floor(t % 3600 / 60)).padStart(2, '0') : Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  }
  function hud() {
    win(0, 0, W, STAT_H);
    const items = [['hmochi', 'food'], ['hheart', 'fun'], ['bolt', 'energy'], ['hdrop', 'clean']];
    const blinkOn = Math.floor(tick * 3) % 2 === 0;
    items.forEach(([ic, k], i) => {
      const x = 5 + i * 59, v = st[k];
      const low = v < 25;
      if (!low || blinkOn) icon(ic, x, 5);
      textW(String(Math.round(v)), x + 26, 5, low ? RED : WHITE, 'right');
      bar(x + 29, 5, 24, v, 6);
      const s = nextPoint(k);
      if (s != null) { // flechita (baja / sube) y tiempo hasta el siguiente punto
        const up = statRate(k) > 0, col = up ? '#a8e8a0' : '#a8b0d8', ax = x + 12, ay = 18;
        if (up) { rect(ax + 1, ay, 1, 1, col); rect(ax, ay + 1, 3, 1, col); rect(ax - 1, ay + 2, 5, 1, col); }
        else { rect(ax - 1, ay, 5, 1, col); rect(ax, ay + 1, 3, 1, col); rect(ax + 1, ay + 2, 1, 1, col); }
        textW(clock(s), x + 18, 16, col);
      }
    });
  }
  const MENU_ICONS = ['mochi', 'ball', 'heart', 'drop', 'moon', 'book', 'potion', 'gift', 'chart'];
  function actionBar() {
    win(0, BAR_TOP, W, H - BAR_TOP);
    if (mode === null) { // casilla elegida: recuadro claro que parpadea suave
      const x = Math.round(sel * CELL) + 3;
      rect(x, BAR_TOP + 3, CELL - 6, 15, Math.floor(tick * 2) % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.14)');
      rect(x, BAR_TOP + 17, CELL - 6, 1, GOLD);
    }
    ACTIONS.forEach((a, i) => icon(MENU_ICONS[i], i * CELL + (CELL - 12) / 2, BAR_TOP + 4));
    const label = C.menu[sel] || '';
    const lx = Math.max(PixFont.width(label) / 2 + 4, Math.min(W - PixFont.width(label) / 2 - 4, sel * CELL + CELL / 2));
    textW(label, lx, BAR_TOP + 20, mode === null ? GOLD : WHITE, 'center');
  }

  // ---------- Casa ----------
  function homeFrame() {
    if (st.sleeping) return 'sleep';
    if (react && react.t > 0) return Array.isArray(react.frame) ? react.frame[Math.floor(tick * 5) % react.frame.length] : react.frame;
    if (act) return act.kind === 'guitar' ? (Math.floor(tick * 2) % 2 ? 'sing' : 'happy') : ((tick % 4) < 0.15 ? 'blink' : 'idle');
    if (isSick()) return (tick % 3.4) < 0.2 ? 'blink' : 'sick';
    const blink = (tick % (st.energy < 25 ? 1.6 : 3.2)) < (st.energy < 25 ? 0.5 : 0.15);
    if (st.food < 30 || st.fun < 25 || st.clean < 25 || st.energy < 20) return blink ? 'blink' : 'sad';
    if (blink) return 'blink';
    return st.fun > 75 && Math.sin(tick * 0.6) > 0.8 ? 'happy' : 'idle';
  }
  // frame animado de una actividad (leer, jugar, guitarra, escribir), o null si no hay animación
  function actAnim(kind) {
    const n = (C.activityAnims || {})[kind];
    if (!n || !sheet || !sheet.naturalWidth || C.frames.indexOf(kind + '0') < 0) return null;
    return kind + (Math.floor(tick * (C.activityFps || 6)) % n);
  }
  const PROPS = { read: 'propBook', game: 'propGame', write: 'propWrite', guitar: 'propGuitar' };
  function drawProp(kind, x, y, scale) {
    const name = PROPS[kind];
    if (!name) return;
    const c = pix(name), s = scale || 1;
    const bob = kind === 'guitar' ? 0 : (Math.floor(tick * 1.5) % 2);
    ctx.drawImage(c, Math.round(x - c.width * s / 2), Math.round(y - c.height * s / 2 + bob), c.width * s, c.height * s);
    if (kind === 'game' && Math.floor(tick * 6) % 2) rect(x - 2, y - 1 + bob, 2, 1, '#ffffff');
  }
  function drawRoom() { bg(roomName(), 14); }
  function drawSusiHome(frame) {
    const bob = st.sleeping || act ? 0 : (Math.floor(tick * 2) % 2);
    shadow(SX + 8, SY + FH - 3, FW - 16);
    const anim = !frame && act && !st.sleeping && !(react && react.t > 0) ? actAnim(act.kind) : null;
    susi(anim || frame || homeFrame(), SX, SY + bob);
    grime(SX, SY + bob, dirtiness());
    if (act && !st.sleeping && !anim) drawProp(act.kind, HANDS.x, HANDS.y);
    if (st.busy && !st.sleeping) { // tiempo que le queda con la obra
      const left = Math.max(0, Math.ceil((st.busy.until - Date.now()) / 1000));
      textW(Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), SX + FW - 4, SY + 6, '#d8e8ff');
    }
    if (!st.sleeping && st.clean < 40) { // olor y moscas
      const t = tick * 4;
      textW('~', SX + 8 + Math.sin(t) * 3, SY + 16, '#a8d070'); textW('~', SX + FW - 12 + Math.cos(t) * 3, SY + 24, '#a8d070');
      if (st.clean < 25) {
        for (let i = 0; i < 3; i++) {
          const a = tick * (3 + i) + i * 2;
          rect(SX + 32 + Math.cos(a) * (20 + i * 4), SY + 20 + Math.sin(a * 1.3) * 12, 1, 1, '#101010');
        }
      }
    }
    if (!st.sleeping && st.food < 30 && Math.floor(tick) % 5 === 0) textW('grr', SX + 44, SY + 40, '#ffb0a0');
  }
  function drawHome() {
    drawRoom();
    drawSusiHome();
    if (st.sleeping) { ctx.fillStyle = 'rgba(4,6,30,0.35)'; ctx.fillRect(0, ROOM_TOP, W, BAR_TOP - ROOM_TOP); }
    drawFx();
    drawBubble();
    hud();
    actionBar();
  }

  // Si nadie le hace caso un rato, se pone a leer, a jugar, a escribir o a tocar la guitarra
  function startActivity() {
    const kinds = ['read', 'game', 'write'];
    if (st.found.guitarra) kinds.push('guitar');
    const kind = pick(kinds);
    act = { kind, t: C.idle.lasts };
    say(L(kind));
  }
  function updateActivity(dt) {
    if (st.busy && !st.sleeping) {
      if (Date.now() >= st.busy.until) { finishBusy(); return; }
      if (!act || !act.busy) act = { kind: st.busy.kind, t: Infinity, busy: true };
    }
    if (act && act.busy && !st.busy) act = null; // p. ej. al cargar una partida sin obra en curso
    if (!act) return;
    act.t -= dt;
    if (act.kind === 'guitar' && Math.random() < dt * 3) {
      spawn('note', HANDS.x + 6, HANDS.y - 8);
      note(pick([440, 523, 587, 659, 784]), 0.25, 'triangle', 0.03);
    }
    if (act.kind === 'write' && Math.random() < dt * 0.8) spawn('dots', HANDS.x + 6, HANDS.y - 12);
    if (act.t <= 0 || st.sleeping) act = null;
  }
  function nag(dt) {
    idleT += dt;
    quietT += dt;
    if (bubble || mode) return;
    if (st.sleeping) {
      if (idleT > 1.6) { spawn('z', SX + FW - 14, SY + 12); idleT = 0; }
      return;
    }
    if (!act && !st.busy && quietT > C.idle.after && !isSick() && st.energy > 15) { startActivity(); idleT = 0; return; }
    if (idleT < 22) return;
    if (act) { if (Math.random() < 0.5) say(act.busy ? pick(DB[st.busy.id].lines) : L(act.kind)); idleT = 0; return; }
    if (isSick()) sayKey('sick');
    else if (st.food < 30) sayKey('hungry');
    else if (st.clean < 30) sayKey('dirty');
    else if (st.energy < 20) sayKey('tired');
    else if (st.fun < 30) sayKey('bored');
    else if (Math.random() < 0.6) { sayKey('happy'); spawn('heart', SX + FW / 2, SY + 8, 2); }
    idleT = 0;
  }
  function touched() { quietT = 0; if (act && !act.busy) act = null; }
  function doReact(frame, secs) { react = { frame, t: secs }; }
  const overSusi = (x, y) => x >= SX + 10 && x <= SX + FW - 10 && y >= SY + 2 && y <= SY + FH;

  // Regalos: si está todo alto y le mimas, a veces te da uno
  const allHigh = () => ['food', 'fun', 'energy', 'clean'].every((k) => st[k] >= C.gift.minStat);
  function maybeGift(chance) {
    if (!allHigh() || st.sleeping) return false;
    if (Date.now() - st.giftAt < C.gift.cooldownMinutes * 60000) return false;
    if (Math.random() > chance) return false;
    const lines = giveBases(randInt(C.gift.amount[0], C.gift.amount[1]));
    const ids0 = giveBases.ids;
    lines.push(...bonusHint((C.fusion.hintChance || {}).gift));
    const ids = ids0;
    st.giftAt = Date.now();
    save();
    snd('win');
    spawn('spark', SX + 32, SY + 20, 6);
    doReact('happy', 2);
    bubble = null;
    resultPanel('¡Un regalo!', lines, () => { sayKey('gift'); }, ids);
    return true;
  }

  function petStroke() {
    st.pets++;
    st.fun = clamp(st.fun + 1.2);
    spawn('heart', ptr.x, ptr.y - 4);
    snd('tap', 60);
    doReact(['love', 'happy'], 0.8);
    maybeGift(C.gift.chancePet);
  }

  function activate(i) {
    sel = i;
    touched();
    snd('tap');
    const a = ACTIONS[i];
    const asleep = st.sleeping && a !== 'sleep' && a !== 'stats' && a !== 'fusion';
    if (asleep) { sayKey('asleep'); return; }
    if (a === 'eat') feedMenu();
    else if (a === 'play') {
      if (st.energy < 15) { sayKey('tooTired'); doReact('sad', 1.5); return; }
      gamesMenu();
    } else if (a === 'pet') {
      st.pets++;
      addStats({ fun: 6 });
      spawn('heart', SX + FW / 2, SY + 10, 6);
      doReact(['love', 'happy'], 1.6);
      snd('chime');
      if (!maybeGift(C.gift.chanceMimos)) sayKey('pet');
    } else if (a === 'bath') bathMode();
    else if (a === 'sleep') {
      if (st.sleeping) {
        st.sleeping = false;
        if (st.energy < 60) { addStats({ fun: -5 }); sayKey('grumpy'); doReact('sad', 1.5); } else sayKey('wake');
      } else if (st.busy) {
        say(L('busy') + ' (' + DB[st.busy.id].name + ')');
      } else {
        st.sleeping = true;
        act = null;
        bubble = null;
        sayKey('sleep');
      }
      save();
    } else if (a === 'study') studyMenu();
    else if (a === 'fusion') fusionMode();
    else if (a === 'items') worksMenu();
    else if (a === 'stats') statsMode();
  }

  const home = {
    key(k) {
      if (k === 'left') { sel = (sel + ACTIONS.length - 1) % ACTIONS.length; snd('tap'); }
      else if (k === 'right') { sel = (sel + 1) % ACTIONS.length; snd('tap'); }
      else if (k === 'a') activate(sel);
      else if (k === 'b') bubble = null;
      else if (k === 'start') activate(ACTIONS.indexOf('stats'));
    },
    down(x, y) { ptr.overSusi = !st.sleeping && overSusi(x, y); },
    move() {
      if (ptr.overSusi && ptr.step >= 12) { ptr.step = 0; touched(); petStroke(); }
    },
    up(x, y, tap) {
      if (!tap) return;
      if (y >= BAR_TOP) { activate(Math.min(ACTIONS.length - 1, Math.floor(x / CELL))); return; }
      if (bubble && y < STAT_H + 40 && bubble.shown >= bubble.text.length) { bubble.left = 0; return; }
      if (ptr.overSusi) {
        const busy = !!act;
        touched();
        doReact('happy', 0.8);
        spawn('heart', x, y, 1);
        if (!bubble) {
          if (busy) sayKey('interrupted');
          else if (isSick()) sayKey('sick');
          else if (st.food < 30) sayKey('hungry');
          else sayKey(Math.random() < 0.5 ? 'pet' : 'happy');
        }
      } else if (st.sleeping && overSusi(x, y)) sayKey('asleep');
    },
  };

  // ---------- Paneles (listas) ----------
  function listPanel(title, items, onPick, opts) {
    opts = opts || {};
    let i = 0, top = 0;
    const rowH = 14;
    const px = 14, py = HUD_H + 2, pw = 212;
    const maxRows = Math.floor((BAR_TOP - 4 - py - 22) / rowH);
    const rows = Math.min(maxRows, items.length);
    const ph = 24 + rows * rowH;
    const fixTop = () => { if (i < top) top = i; if (i >= top + rows) top = i - rows + 1; };
    mode = {
      name: 'list',
      key(k) {
        if (k === 'up') { i = (i + items.length - 1) % items.length; fixTop(); snd('tap'); }
        else if (k === 'down') { i = (i + 1) % items.length; fixTop(); snd('tap'); }
        else if (k === 'a') { snd('tap'); onPick(items[i], i); }
        else if (k === 'b' || k === 'select') { snd('tap'); mode = null; if (opts.back) opts.back(); }
      },
      move(x, y) {
        if (ptr.down && Math.abs(ptr.y - ptr.y0) > 10 && items.length > rows) {
          const d = Math.round((ptr.y0 - ptr.y) / rowH);
          if (d) { top = Math.max(0, Math.min(items.length - rows, top + d)); ptr.y0 = ptr.y; i = Math.max(top, Math.min(top + rows - 1, i)); }
        }
      },
      up(x, y, tap) {
        if (!tap) return;
        const r = Math.floor((y - py - 19) / rowH);
        if (x >= px && x <= px + pw && r >= 0 && r < rows) { i = top + r; snd('tap'); onPick(items[i], i); }
        else if (y >= BAR_TOP || x < px || x > px + pw || y < py || y > py + ph) { mode = null; if (opts.back) opts.back(); }
      },
      draw() {
        drawHome();
        win(px, py, pw, ph);
        textW(title, px + pw / 2, py + 6, GOLD, 'center');
        for (let r = 0; r < rows; r++) {
          const it = items[top + r];
          const y = py + 20 + r * rowH;
          if (it.icon) icon(it.icon, px + 18, y - 3, it.color);
          const label = PixFont.width(it.label) > pw - 60 ? it.label.slice(0, Math.floor((pw - 60) / PixFont.ADV) - 1) + '…' : it.label;
          textW(label, px + 33, y, it.disabled ? GREY : WHITE);
          if (it.right) textW(it.right, px + pw - 8, y, it.disabled ? GREY : (it.rightColor || WHITE), 'right');
        }
        for (let j = 0; j < 4; j++) {   // flechitas de scroll
          if (top > 0) rect(px + pw - 12 - j, py + 6 + j, 1 + j * 2, 1, GREY);
          if (top + rows < items.length) rect(px + pw - 12 - j, py + ph - 6 - j, 1 + j * 2, 1, GREY);
        }
        hand(px + 3, py + 18 + (i - top) * rowH);
      },
    };
  }

  // Arrastrar algo (comida o regalo) hasta Susi
  function serveMode(iconName, color, target, onDeliver, onCancel) {
    let x = 30, y = 70;
    let grab = false;
    bubble = null;
    touched();
    sayKey('serve');
    mode = {
      name: 'serve',
      update(dt) {
        const vx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
        const vy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
        x += vx * 110 * dt; y += vy * 110 * dt;
        x = Math.max(0, Math.min(W - 24, x)); y = Math.max(ROOM_TOP, Math.min(BAR_TOP - 24, y));
        if (Math.hypot(x + 12 - target.x, y + 12 - target.y) < 13) { mode = null; onDeliver(); }
      },
      key(k) { if (k === 'b') { mode = null; if (onCancel) onCancel(); } },
      down(px, py) { grab = px >= x - 6 && px <= x + 30 && py >= y - 6 && py <= y + 30; },
      move(px, py) { if (grab) { x = px - 12; y = py - 12; } },
      up(px, py, tap) {
        grab = false;
        if (tap && py >= BAR_TOP) { mode = null; if (onCancel) onCancel(); }
      },
      draw() {
        drawRoom();
        const near = Math.hypot(x + 12 - target.x, y + 12 - target.y) < 45;
        drawSusiHome(near ? (target === MOUTH ? 'eat' : 'happy') : 'idle');
        icon(iconName, x, y, color, 2);
        if (Math.floor(tick * 2) % 2) rect(target.x - 1, target.y - 1, 3, 3, 'rgba(255,255,255,0.5)');
        drawFx(); drawBubble(); hud();
        win(0, BAR_TOP, W, H - BAR_TOP);
        textW('Arrástralo hasta Susi', W / 2, BAR_TOP + 6, GOLD, 'center');
        textW('Salir', W - 8, BAR_TOP + 19, GREY, 'right');
      },
    };
  }

  const MAP_ICON = { mochi: 'mochi', piruleta: 'piruleta', te: 'te', crepe: 'crepe', gominola: 'gominola', chocolate: 'chocolate' };
  function feedMenu() {
    const items = Object.keys(C.foods).filter((id) => (st.pantry[id] || 0) > 0)
      .map((id) => ({ id, icon: MAP_ICON[id], label: C.foods[id].name, right: 'x' + st.pantry[id], rightColor: C.foods[id].fav ? '#ffa0b8' : WHITE }));
    if (!items.length) { sayKey('noFood'); doReact('sad', 1.5); return; }
    listPanel('¿Qué le das?', items, (it) => {
      if (st.food >= 95 && !C.foods[it.id].fav) { mode = null; sayKey('full'); doReact('sad', 1.2); return; }
      st.pantry[it.id]--;
      serveMode(MAP_ICON[it.id], null, MOUTH, () => eatMode(it.id), () => { st.pantry[it.id]++; });
    });
  }

  function eatMode(id) {
    const f = C.foods[id];
    let t = 0;
    const dur = 1.8;
    bubble = null;
    mode = {
      name: 'eat',
      update(dt) {
        t += dt;
        if (Math.floor(t * 5) !== Math.floor((t - dt) * 5) && Math.floor(t * 5) % 2 === 0) snd('tap');
        if (t >= dur) {
          mode = null;
          addStats({ food: f.food, fun: f.fun, energy: f.energy });
          spawn('heart', SX + FW / 2, SY + 8, f.fav ? 8 : 3);
          snd('chuche');
          sayKey(f.fav ? 'chocolate' : 'fed');
          doReact(f.fav ? ['love', 'happy'] : 'happy', f.fav ? 2.2 : 1.2);
          save();
        }
      },
      draw() {
        drawRoom();
        drawSusiHome(Math.floor(t * 5) % 2 ? 'chew' : 'eat');
        const left = Math.max(0, 1 - t / dur);
        const c = pix(MAP_ICON[id]);
        const rows = Math.ceil(12 * left);
        if (rows > 0) ctx.drawImage(c, 0, 12 - rows, 12, rows, MOUTH.x - 6, MOUTH.y - 2 + (12 - rows), 12, rows);
        drawFx(); hud(); actionBar();
      },
    };
  }

  function gamesMenu() {
    const G = C.games;
    const items = [
      { id: 'catch', icon: 'mochi', label: G.catch.name },
      { id: 'gym', icon: 'ball', label: G.gym.name },
      { id: 'cups', icon: 'gominola', label: G.cups.name },
      { id: 'guitar', icon: 'music', color: '#a0602a', label: G.guitar.name },
      { id: 'karaoke', icon: 'heart', label: G.karaoke.name, disabled: !G.karaoke.song, right: G.karaoke.song ? '' : '♪' },
    ];
    listPanel('Minijuegos', items, (it) => {
      touched();
      if (it.id === 'catch') catchMode();
      else if (it.id === 'gym') gymMode();
      else if (it.id === 'cups') cupsMode();
      else if (it.id === 'guitar') guitarMode();
      else { mode = null; sayKey('soon'); }
    });
  }

  function resultPanel(title, lines, done, item) {
    let t = 0;
    bubble = null;
    mode = {
      name: 'result',
      update(dt) { t += dt; },
      key(k) { if ((k === 'a' || k === 'b') && t > 0.4) { snd('tap'); mode = null; if (done) done(); } },
      up(x, y, tap) { if (tap && t > 0.4) { snd('tap'); mode = null; if (done) done(); } },
      draw() {
        drawHome();
        ctx.fillStyle = 'rgba(0,0,20,0.4)'; ctx.fillRect(0, 0, W, H);
        const extra = item ? 30 : 0;
        const h = 34 + lines.length * 11 + extra;
        const y = Math.round((H - h) / 2);
        win(20, y, 200, h);
        textW(title, W / 2, y + 7, GOLD, 'center');
        if (item) { // uno o varios iconos, en fila
          const list = [].concat(item);
          list.forEach((id, i) => itemIcon(id, W / 2 - list.length * 14 + i * 28 + 2, y + 18, 2));
        }
        lines.forEach((l, i) => textW(l, W / 2, y + 21 + extra + i * 11, WHITE, 'center'));
        if (Math.floor(t * 2) % 2) icon('hand', 200, y + h - 13);
      },
    };
  }

  // ---------- Estudiar ----------
  const lvlOf = (xp) => Math.floor((xp || 0) / C.study.perLevel) + 1;
  function studyMenu() {
    const items = C.study.disciplines.map((d) => {
      const xp = st.study[d.id] || 0;
      return { id: d.id, icon: 'book', color: d.color, label: d.name, right: 'Nv ' + lvlOf(xp) };
    });
    listPanel('Estudiar', items, (it) => {
      if (st.energy < 12) { mode = null; sayKey('studyLow'); doReact('sad', 1.2); return; }
      studyMode(C.study.disciplines.find((d) => d.id === it.id));
    });
  }
  function studyMode(d) {
    const S = C.study;
    let t = 0;
    bubble = null;
    say(d.line, S.seconds);
    mode = {
      name: 'study',
      update(dt) {
        t += dt;
        if (Math.random() < dt * 1.5) spawn(Math.random() < 0.5 ? 'spark' : 'dots', HANDS.x + rand(-10, 10), HANDS.y - 14);
        if (t >= S.seconds) {
          const gain = Math.round(S.xp * (st.fun > 60 ? 1.2 : 1));
          const res = addXp({ [d.id]: gain });
          addStats({ energy: S.energy, fun: S.fun });
          save();
          const up = res.ups > 0;
          snd(up ? 'win' : 'chime');
          const lines = ['+' + gain + ' de saber', 'Nivel ' + lvlOf(st.study[d.id])].concat(up ? ['¡Sube de nivel!'] : [])
            .concat(res.hints.length ? ['+' + res.hints.length + (res.hints.length > 1 ? ' pistas' : ' pista') + ' en Fusión > Árbol'] : []);
          resultPanel(d.name, lines, () => {
            sayKey(res.hints.length ? 'hint' : up ? 'levelUp' : 'studyDone'); doReact('happy', 1.2);
          });
        }
      },
      key(k) { if (k === 'b') mode = null; },
      draw() {
        drawRoom();
        const kind = d.id === 'escritura' ? 'write' : d.id === 'guitarra' ? 'guitar' : 'read', anim = actAnim(kind);
        drawSusiHome(anim || ((tick % 4) < 0.15 ? 'blink' : 'idle'));
        if (!anim) drawProp(kind === 'guitar' ? 'read' : kind, HANDS.x, HANDS.y);
        drawFx(); drawBubble(); hud();
        win(0, BAR_TOP, W, H - BAR_TOP);
        textW('Estudiando ' + d.name, W / 2, BAR_TOP + 5, GOLD, 'center');
        bar(50, BAR_TOP + 18, 140, Math.min(100, t / S.seconds * 100));
      },
    };
  }

  // ---------- Obras: se las das a Susi y se pasa un rato con ellas ----------
  const KIND_ICON = { book: 'book', poem: 'book', game: 'game', manga: 'manga', anime: 'anime', film: 'film', sport: 'ball', music: 'music' };
  const ACT_OF = { book: 'read', poem: 'read', manga: 'read', game: 'game', anime: 'game', film: 'game', sport: 'game', music: 'guitar' };
  const STAT_NAME = { food: 'comida', fun: 'alegría', energy: 'energía', clean: 'higiene' };
  function itemIcon(id, x, y, s) {
    const it = DB[id];
    if (!it) return;
    if (it.cat === 'food') icon(MAP_ICON[id], x, y, null, s);
    else if (it.work) icon(KIND_ICON[it.kind] || 'book', x, y, it.color, s);
    else icon(it.icon, x, y, it.color, s);
  }
  function worksMenu() {
    if (st.busy) { say(L('busy') + ' (' + DB[st.busy.id].name + ')'); return; }
    const items = Object.keys(DB).filter((id) => DB[id].work && st.found[id])
      .sort((a, b) => DB[a].order - DB[b].order)
      .map((id) => ({ id, icon: KIND_ICON[DB[id].kind], color: DB[id].color, label: DB[id].name }));
    if (!items.length) { sayKey('noWorks'); return; }
    listPanel('Obras', items, (row) => {
      const w = DB[row.id];
      serveMode(KIND_ICON[w.kind], w.color, HANDS, () => useWork(row.id), null);
    });
  }
  function useWork(id) {
    const w = DB[id], U = C.fusion.use[w.kind];
    const gain = {};
    ['food', 'fun', 'energy', 'clean'].forEach((k) => { if (U[k]) gain[k] = randInt(U[k][0], U[k][1]); });
    const xp = {};
    Object.keys(U.xp || {}).forEach((d) => { xp[d] = randInt(U.xp[d][0], U.xp[d][1]); });
    const mins = rand(U.minutes[0], U.minutes[1]);
    st.busy = { id, kind: ACT_OF[w.kind] || 'read', until: Date.now() + mins * 60000, gain, xp };
    act = null;
    quietT = 0;
    spawn('heart', SX + 32, SY + 10, 3);
    snd('chime');
    sayQueue(w.lines.slice().sort(() => Math.random() - 0.5).slice(0, 2));
    save();
  }
  function finishBusy() {
    const b = st.busy;
    st.busy = null;
    act = null;
    addStats(b.gain);
    const res = addXp(b.xp);
    Object.keys(b.gain).forEach((k, i) => {
      if (!b.gain[k]) return;
      fx.push({ type: 'plus', label: (b.gain[k] > 0 ? '+' : '') + b.gain[k] + ' ' + STAT_NAME[k], x: SX + 8, y: SY + 4 + i * 10, vx: 0, vy: -10, life: 2.4 });
    });
    const msgs = [L('workDone')];
    if (res.ups) msgs.push(L('levelUp'));
    res.hints.forEach((h) => msgs.push(h));
    doReact('happy', 1.5);
    snd('chime');
    sayQueue(msgs);
    save();
  }

  // ---------- Pistas (se ganan estudiando) ----------
  function addXp(xp) {
    const out = { ups: 0, hints: [] };
    Object.keys(xp || {}).forEach((d) => {
      const before = lvlOf(st.study[d]);
      st.study[d] = (st.study[d] || 0) + xp[d];
      const n = lvlOf(st.study[d]) - before;
      for (let i = 0; i < n * (C.study.hintsPerLevel || 1); i++) {
        if (i % (C.study.hintsPerLevel || 1) === 0) out.ups++;
        const h = grantHint(d);
        if (h) out.hints.push(h);
      }
    });
    return out;
  }
  // disc: disciplina de Estudiar (ver hintsFor) o 'any' (cualquier receta, para regalos y minijuegos)
  function grantHint(disc) {
    const cats = disc === 'any' ? null : ((C.fusion.hintsFor || {})[disc] || []);
    const known = (id) => (st.inv[id] || 0) > 0 || st.found[id] || DB[id].cat === 'base';
    const cand = RECIPES.filter((r) => (!cats || cats.indexOf(DB[r.r].cat) >= 0) && !st.found[r.r] && (st.hints[r.r] || 0) < 3);
    if (!cand.length) return null;
    const score = (r) => ((st.hints[r.r] || 0) > 0 ? 3 : 0) + (known(r.a) ? 1 : 0) + (known(r.b) ? 1 : 0) + Math.random();
    cand.sort((x, y) => score(y) - score(x));
    const r = cand[0];
    revealHint(r.r);
    hintText.last = r.r;
    return hintText(r);
  }
  // Pista en cascada: la receta entera de golpe y, en el árbol, el nombre de todas las piezas que lleva debajo
  function revealHint(id) {
    st.hints[id] = 3;
    const seen = {};
    const walk = (x) => {
      const rc = RBY[x];
      if (!rc) return;
      [rc.a, rc.b].forEach((c) => {
        if (seen[c] || !DB[c] || DB[c].cat === 'base') return;
        seen[c] = true;
        if (!st.found[c]) st.hints[c] = Math.max(1, st.hints[c] || 0);
        walk(c);
      });
    };
    walk(id);
  }
  function hintText(r) {
    const h = st.hints[r.r] || 0;
    if (h >= 3) return 'Pista: ' + DB[r.r].name + ' = ' + DB[r.a].name + ' + ' + DB[r.b].name;
    if (h === 2) return 'Pista: ' + DB[r.r].name + ' lleva ' + DB[r.a].name;
    return 'Pista: existe ' + DB[r.r].name;
  }
  // Pista de regalo o minijuego (con probabilidad); devuelve líneas cortas para el panel
  function bonusHint(chance) {
    if (!(Math.random() < (chance || 0))) return [];
    if (!grantHint('any')) return [];
    return [fitText('Pista: ' + DB[hintText.last].name, 200)];
  }
  const fitText = (t, px) => (PixFont.width(t) <= px ? t : t.slice(0, Math.max(1, Math.floor((px + 1) / PixFont.ADV) - 1)) + '…');

  // ---------- Fusión: taller (juntar dos ingredientes) y árbol (recetas y pistas) ----------
  const foundCount = () => RECIPES.filter((r) => st.found[r.r]).length;
  function fusionMode() {
    const COLS = 11, CS = 20, GX = 10, GY = 68, ROWS = 4;
    const MY = 20, MH = 116, IY = 136;   // árbol: zona del mapa y barra de info
    const SLOT = [[36, 28], [90, 28]], RES = [144, 28], BTN = [178, 30, 56, 20];
    let tab = 'taller', slots = [null, null], scroll = 0, cursor = 0, msg = '', msgT = 0, popup = null, shake = 0;
    let dragY = null, last = null, sel = null, zoomOut = false;
    const M = buildMap();
    if (!treeCam) treeCam = { x: (M.w - W) / 2, y: 0 };
    const clampCam = () => {
      treeCam.x = M.w <= W ? (M.w - W) / 2 : Math.max(0, Math.min(M.w - W, treeCam.x));
      treeCam.y = M.h <= MH ? (M.h - MH) / 2 : Math.max(0, Math.min(M.h - MH, treeCam.y));
    };
    clampCam();
    const zs = Math.min((W - 8) / M.w, (MH - 8) / M.h), zox = (W - M.w * zs) / 2, zoy = MY + (MH - M.h * zs) / 2;
    bubble = null;
    touched();
    const inventory = () => Object.keys(st.inv).filter((id) => st.inv[id] > 0 && DB[id] && !DB[id].work).sort((a, b) => DB[a].order - DB[b].order);
    const avail = (id) => (st.inv[id] || 0) - slots.filter((s) => s === id).length;
    const fixSlots = () => { for (let i = 1; i >= 0; i--) if (slots[i] && avail(slots[i]) < 0) slots[i] = null; };
    const say2 = (t, s) => { msg = t; msgT = s || 1.6; };
    const put = (id) => {
      if (avail(id) <= 0) { snd('hurt'); say2('No te quedan más ' + DB[id].name); return; }
      slots[slots[0] === null ? 0 : 1] = id;
      snd('tap');
    };
    const result = () => (slots[0] && slots[1] ? RKEY[rkey(slots[0], slots[1])] : null);
    const fuse = () => {
      if (!slots[0] || !slots[1]) { say2('Elige dos ingredientes'); snd('tap'); return; }
      const r = result();
      if (!r) { say2('No se funden. Prueba otra cosa.', 2); shake = 0.4; snd('hurt'); return; }
      const it = DB[r];
      if (it.work && st.found[r]) { say2('Ya tienes ' + it.name + '. Es para siempre.', 2); snd('tap'); return; }
      st.inv[slots[0]]--; st.inv[slots[1]]--;
      let txt;
      if (it.cat === 'food') { st.pantry[r] = (st.pantry[r] || 0) + C.fusion.foodYield; txt = 'x' + C.fusion.foodYield + ' a la despensa'; }
      else if (it.work) txt = 'Para siempre. Dásela en Obras';
      else { st.inv[r] = (st.inv[r] || 0) + 1; txt = 'Ingrediente nuevo'; }
      const first = !st.found[r];
      st.found[r] = true;
      st.hints[r] = 3;
      popup = { id: r, first, t: 0, txt };
      snd(first ? 'win' : 'chime');
      fixSlots();
      save();
    };
    const pickRecipe = (r) => {
      const h = st.found[r.r] ? 3 : (st.hints[r.r] || 0);
      if (h < 3) { say2(h ? 'Aún no sabes la receta entera' : 'Receta desconocida'); snd('tap'); return; }
      slots = [null, null];
      const need = {};
      need[r.a] = (need[r.a] || 0) + 1; need[r.b] = (need[r.b] || 0) + 1;
      const miss = Object.keys(need).filter((id) => (st.inv[id] || 0) < need[id]);
      tab = 'taller';
      if (miss.length) { say2('Te falta ' + DB[miss[0]].name, 2); snd('hurt'); return; }
      slots = [r.a, r.b];
      snd('tap');
    };
    const exit = () => { mode = null; snd('tap'); save(); };
    mode = {
      name: 'fusion',
      update(dt) {
        msgT -= dt; shake -= dt;
        if (popup) popup.t += dt;
      },
      key(k) {
        if (popup) { if ((k === 'a' || k === 'b') && popup.t > 0.3) popup = null; return; }
        if (k === 'b') { exit(); return; }
        if (k === 'select') { tab = tab === 'taller' ? 'arbol' : 'taller'; snd('tap'); return; }
        if (tab === 'taller') {
          const inv = inventory();
          if (k === 'left') cursor = Math.max(0, cursor - 1);
          else if (k === 'right') cursor = Math.min(inv.length - 1, cursor + 1);
          else if (k === 'up') cursor = Math.max(0, cursor - COLS);
          else if (k === 'down') cursor = Math.min(inv.length - 1, cursor + COLS);
          else if (k === 'a' && inv[cursor]) put(inv[cursor]);
          else if (k === 'start') fuse();
          const row = Math.floor(cursor / COLS);
          if (row < scroll) scroll = row; if (row >= scroll + ROWS) scroll = row - ROWS + 1;
        } else {
          const P = 24;
          if (k === 'left') treeCam.x -= P; else if (k === 'right') treeCam.x += P;
          else if (k === 'up') treeCam.y -= P; else if (k === 'down') treeCam.y += P;
          else if (k === 'a') { zoomOut = !zoomOut; snd('tap'); }
          else if (k === 'start' && sel && RBY[sel]) pickRecipe(RBY[sel]);
          clampCam();
        }
      },
      down(x, y) { dragY = y; last = [x, y]; },
      move(x, y) {
        if (tab === 'arbol') {
          if (!last || !ptr.down || zoomOut) return;
          treeCam.x -= x - last[0]; treeCam.y -= y - last[1];
          last = [x, y];
          clampCam();
          return;
        }
        if (dragY === null || !ptr.down) return;
        const step = CS;
        const d = Math.trunc((dragY - y) / step);
        if (!d) return;
        dragY -= d * step;
        if (tab === 'taller' && y >= GY) {
          const rows = Math.ceil(inventory().length / COLS);
          scroll = Math.max(0, Math.min(Math.max(0, rows - ROWS), scroll + d));
        }
      },
      up(x, y, tap) {
        dragY = null; last = null;
        if (!tap) return;
        if (popup) { if (popup.t > 0.3) { popup = null; snd('tap'); } return; }
        if (y < 20) {
          if (x < 56) { tab = 'taller'; snd('tap'); } else if (x < 104) { tab = 'arbol'; snd('tap'); } else if (x > 196) exit();
          return;
        }
        const inside = (bx, by, bw, bh) => x >= bx && x < bx + bw && y >= by && y < by + bh;
        if (tab === 'taller') {
          if (inside(SLOT[0][0], SLOT[0][1], 24, 24)) { slots[0] = slots[1]; slots[1] = null; snd('tap'); return; }
          if (inside(SLOT[1][0], SLOT[1][1], 24, 24)) { slots[1] = null; snd('tap'); return; }
          if (inside(BTN[0], BTN[1], BTN[2], BTN[3]) || inside(RES[0], RES[1], 24, 24)) { fuse(); return; }
          if (y >= GY && y < GY + ROWS * CS && x >= GX && x < GX + COLS * CS) {
            const i = (Math.floor((y - GY) / CS) + scroll) * COLS + Math.floor((x - GX) / CS);
            const inv = inventory();
            if (inv[i]) { cursor = i; put(inv[i]); }
          }
        } else if (y >= IY) {
          if (x >= W - 42) { zoomOut = !zoomOut; snd('tap'); }
          else if (sel && RBY[sel] && x >= W - 84) pickRecipe(RBY[sel]);
        } else if (zoomOut) {
          treeCam.x = (x - zox) / zs - W / 2; treeCam.y = (y - zoy) / zs - MH / 2;
          clampCam(); zoomOut = false; snd('tap');
        } else {
          const mx = x + treeCam.x, my = y - MY + treeCam.y;
          let best = null, bd = 10 * 10;
          M.ids.forEach((id) => { const p = M.pos[id], d = (p.x - mx) ** 2 + (p.y - my) ** 2; if (d < bd) { bd = d; best = id; } });
          sel = best === sel ? null : best;
          snd('tap');
        }
      },
      draw() {
        bg('tavern');
        ctx.fillStyle = 'rgba(8,6,24,0.55)'; ctx.fillRect(0, 0, W, H);
        // pestañas
        win(0, 0, W, 20);
        textW('Taller', 8, 7, tab === 'taller' ? GOLD : GREY);
        textW('Árbol', 58, 7, tab === 'arbol' ? GOLD : GREY);
        textW(foundCount() + '/' + RECIPES.length, 150, 7, '#b8d8ff', 'center');
        textW('Salir', W - 7, 7, WHITE, 'right');
        rect(tab === 'taller' ? 8 : 58, 15, tab === 'taller' ? 35 : 29, 1, GOLD);
        if (tab === 'taller') drawTaller(); else drawTree();
        if (popup) {
          ctx.fillStyle = 'rgba(0,0,20,0.5)'; ctx.fillRect(0, 0, W, H);
          const it = DB[popup.id];
          win(24, 38, 192, 84);
          textW(popup.first ? '¡Descubierto!' : 'Fusión hecha', W / 2, 45, GOLD, 'center');
          const bob = Math.round(Math.sin(popup.t * 4) * 2);
          itemIcon(popup.id, W / 2 - 12, 58 + bob, 2);
          textW(fitText(it.name, 180), W / 2, 88, WHITE, 'center');
          textW(popup.txt, W / 2, 100, '#b8d8ff', 'center');
          if (popup.first) for (let i = 0; i < 6; i++) {
            const a = popup.t * 2 + i * 1.05;
            textW('*', W / 2 - 2 + Math.cos(a) * 40, 66 + Math.sin(a) * 10, '#fff6a8');
          }
        }
      },
    };
    function slotBox(x, y, id) {
      rect(x, y, 24, 24, '#14141e'); rect(x + 1, y + 1, 22, 22, '#2a2a50');
      rect(x + 1, y + 1, 22, 1, '#4a4a80');
      if (id) itemIcon(id, x + 6, y + 6);
    }
    function drawTaller() {
      const sx = shake > 0 ? Math.round(Math.sin(shake * 60) * 2) : 0;
      win(0, 20, W, 46);
      slotBox(SLOT[0][0] + sx, SLOT[0][1], slots[0]);
      textW('+', 72, 36, WHITE, 'center');
      slotBox(SLOT[1][0] + sx, SLOT[1][1], slots[1]);
      textW('=', 126, 36, WHITE, 'center');
      const r = result();
      slotBox(RES[0], RES[1], r && st.found[r] ? r : null);
      if (slots[0] && slots[1] && !(r && st.found[r])) textW('?', RES[0] + 12, RES[1] + 9, GOLD, 'center');
      const ready = slots[0] && slots[1];
      win(BTN[0], BTN[1], BTN[2], BTN[3]);
      textW('Fundir', BTN[0] + BTN[2] / 2, BTN[1] + 7, ready ? (Math.floor(tick * 2) % 2 ? GOLD : WHITE) : GREY, 'center');
      let line;
      if (msgT > 0) line = msg;
      else if (slots[0] || slots[1]) line = (slots[0] ? DB[slots[0]].name : '…') + ' + ' + (slots[1] ? DB[slots[1]].name : '…');
      else line = 'Toca dos ingredientes';
      textW(fitText(line, 228), W / 2, 55, msgT > 0 ? '#ffd0a0' : '#b8d8ff', 'center');
      // inventario
      win(0, 64, W, H - 64);
      const inv = inventory();
      if (!inv.length) { textW('No tienes ingredientes.', W / 2, 92, GREY, 'center'); textW('Mímale con todo alto.', W / 2, 104, GREY, 'center'); return; }
      // ayuda: con un ingrediente puesto, brillan los que se funden con él (solo recetas hechas o con pista entera)
      const pick = slots[0] && !slots[1] ? slots[0] : null;
      const glow = (id) => {
        if (!pick || avail(id) <= 0) return false;
        const r = RKEY[rkey(pick, id)];
        return !!r && recipeKnown(r) && !(DB[r].work && st.found[r]);
      };
      const blink = Math.floor(tick * 3) % 2 ? GOLD : '#fff6a8';
      for (let rr = 0; rr < ROWS; rr++) {
        for (let c = 0; c < COLS; c++) {
          const i = (rr + scroll) * COLS + c;
          const id = inv[i];
          if (!id) continue;
          const x = GX + c * CS, y = GY + rr * CS;
          if (i === cursor) rect(x, y, CS - 1, CS - 1, 'rgba(255,255,255,0.18)');
          if (glow(id)) { rect(x, y, CS - 1, 1, blink); rect(x, y + CS - 2, CS - 1, 1, blink); rect(x, y, 1, CS - 1, blink); rect(x + CS - 2, y, 1, CS - 1, blink); }
          itemIcon(id, x + 1, y + 1);
          const n = avail(id);
          textW(String(n), x + CS - 1, y + 12, n > 0 ? WHITE : GREY, 'right');
        }
      }
      const rows = Math.ceil(inv.length / COLS);
      if (rows > ROWS) {
        const h = Math.max(6, Math.round(ROWS / rows * 78));
        rect(W - 5, GY, 2, 78, '#20203a');
        rect(W - 5, GY + Math.round(scroll / Math.max(1, rows - ROWS) * (78 - h)), 2, h, GREY);
      }
      const cur = inv[Math.min(cursor, inv.length - 1)];
      if (cur) textW(fitText(DB[cur].name + ' · tienes ' + st.inv[cur], 228), 8, 150, '#d8d8f0');
    }
    // estado de una pieza en el árbol: 3 hecha (o básico), 2-1 pista, 0 desconocida
    const lvl = (id) => (st.found[id] || DB[id].cat === 'base' ? 3 : Math.min(3, st.hints[id] || 0));
    const recipeKnown = (id) => RBY[id] && lvl(id) >= 3;
    function drawTree() {
      win(0, MY, W, MH);
      ctx.save();
      ctx.beginPath(); ctx.rect(3, MY + 3, W - 6, MH - 6); ctx.clip();
      if (zoomOut) drawOverview(); else drawMap();
      ctx.restore();
      drawInfo();
    }
    function line(x1, y1, x2, y2, color) {
      ctx.strokeStyle = color; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    // copa, tronco y raíces de fondo (s: escala; ox/oy: desplazamiento en pantalla)
    function treeBack(ox, oy, s) {
      const cx = ox + M.w / 2 * s, P = M.parts;
      ctx.fillStyle = 'rgba(120,78,44,0.45)';
      if (P.tronco) ctx.fillRect(cx - (P.tronco.half + 12) * s, oy + (P.tronco.y0 - 16) * s, (P.tronco.half + 12) * 2 * s, (P.tronco.y1 - P.tronco.y0 + 32) * s);
      if (P.raiz) {
        ctx.beginPath(); ctx.ellipse(cx, oy + (P.raiz.y0 + P.raiz.y1) / 2 * s, (P.raiz.half + 16) * s, ((P.raiz.y1 - P.raiz.y0) / 2 + 14) * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(70,110,60,0.35)';
        ctx.fillRect(ox, oy + (P.raiz.y0 - 10) * s, M.w * s, 2 * s);
      }
      if (P.copa) {
        ctx.fillStyle = 'rgba(70,150,80,0.4)';
        ctx.beginPath(); ctx.ellipse(cx, oy + (P.copa.y0 + P.copa.y1) / 2 * s, (P.copa.half + 18) * s, ((P.copa.y1 - P.copa.y0) / 2 + 18) * s, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    function drawMap() {
      const ox = -treeCam.x, oy = MY - treeCam.y;
      treeBack(ox, oy, 1);
      const vis = (p) => p.x + ox > -20 && p.x + ox < W + 20 && p.y + oy > MY - 20 && p.y + oy < MY + MH + 20;
      // nombres de los pisos
      M.rows.forEach((r) => { if (r.label && r.y + oy - 16 > MY && r.y + oy - 16 < MY + MH) textW(r.label, 6, r.y + oy - 16, 'rgba(184,184,210,0.6)'); });
      // ramas: solo las recetas que conoces
      const hot = [];
      RECIPES.forEach((rc) => {
        if (!recipeKnown(rc.r)) return;
        const p = M.pos[rc.r];
        [rc.a, rc.b].forEach((c) => {
          const q = M.pos[c];
          if (!vis(p) && !vis(q)) return;
          const on = sel && (sel === rc.r || sel === c);
          if (on) { hot.push([q, p]); return; }
          line(q.x + ox + 0.5, q.y + oy - 7, p.x + ox + 0.5, p.y + oy + 7, st.found[rc.r] ? 'rgba(245,215,110,0.45)' : 'rgba(184,216,255,0.4)');
        });
      });
      hot.forEach(([q, p]) => line(q.x + ox + 0.5, q.y + oy - 7, p.x + ox + 0.5, p.y + oy + 7, WHITE));
      // piezas
      M.ids.forEach((id) => {
        const p = M.pos[id];
        if (!vis(p)) return;
        const x = Math.round(p.x + ox) - 6, y = Math.round(p.y + oy) - 6, h = lvl(id);
        if (id === sel) { rect(x - 2, y - 2, 16, 16, WHITE); rect(x - 1, y - 1, 14, 14, '#14141e'); }
        else if (DB[id].work && st.found[id]) { rect(x - 2, y - 2, 16, 16, GOLD); rect(x - 1, y - 1, 14, 14, '#14141e'); }
        if (h >= 1) {
          if (!st.found[id] && DB[id].cat !== 'base') ctx.globalAlpha = 0.45;   // con pista pero sin hacer: apagado
          itemIcon(id, x, y);
          ctx.globalAlpha = 1;
        } else { rect(x, y, 12, 12, '#20203a'); textW('?', x + 6, y + 2, GREY, 'center'); }
      });
    }
    function drawOverview() {
      const P = (p) => [zox + p.x * zs, zoy + p.y * zs];
      treeBack(zox, zoy, zs);
      RECIPES.forEach((rc) => {
        if (!recipeKnown(rc.r)) return;
        const [px, py] = P(M.pos[rc.r]);
        [rc.a, rc.b].forEach((c) => { const [qx, qy] = P(M.pos[c]); line(qx, qy, px, py, st.found[rc.r] ? 'rgba(245,215,110,0.35)' : 'rgba(184,216,255,0.3)'); });
      });
      M.ids.forEach((id) => {
        const [x, y] = P(M.pos[id]), h = lvl(id);
        const c = DB[id].cat === 'base' ? '#7ac07a' : st.found[id] ? (DB[id].work ? GOLD : WHITE) : h ? '#6a8ac8' : '#34344e';
        rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, c);
      });
      // dónde está la vista normal
      const vx = zox + treeCam.x * zs, vy = zoy + treeCam.y * zs, vw = W * zs, vh = MH * zs;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(vx) + 0.5, Math.round(vy) + 0.5, Math.round(vw), Math.round(vh));
    }
    function drawInfo() {
      win(0, IY, W, H - IY);
      win(W - 42, IY + 3, 38, 18);
      textW(zoomOut ? 'Cerca' : 'Mapa', W - 23, IY + 9, WHITE, 'center');
      if (!sel) {
        textW(zoomOut ? 'Toca para acercarte' : 'Arrastra · toca una pieza', 8, IY + 4, GREY);
        textW('Obras ' + M.works.filter((id) => st.found[id]).length + '/' + M.works.length + ' · Recetas ' + foundCount() + '/' + RECIPES.length, 8, IY + 14, '#8888a8');
        return;
      }
      const h = lvl(sel), rc = RBY[sel], it = DB[sel];
      const name = h >= 1 ? it.name : '???';
      let sub;
      if (it.cat === 'base') sub = 'Básico · tienes ' + (st.inv[sel] || 0);
      else {
        const a = h >= 2 ? DB[rc.a].name : '???', b = h >= 3 ? DB[rc.b].name : '???';
        sub = a + ' + ' + b;
      }
      const room = recipeKnown(sel) ? 120 : 186;
      textW(fitText(name + (!it.work && it.cat !== 'base' && st.inv[sel] > 0 ? ' x' + st.inv[sel] : ''), room), 8, IY + 4, st.found[sel] ? WHITE : h ? '#b8d8ff' : GREY);
      textW(fitText(sub, room), 8, IY + 14, '#a8a8c8');
      if (recipeKnown(sel) && it.cat !== 'base') {
        win(W - 84, IY + 3, 40, 18);
        textW('Hacer', W - 64, IY + 9, GOLD, 'center');
      }
    }
  }

  // Mapa del árbol de fusión con forma de árbol: copa (obras y comida) arriba, tronco (intermedios,
  // de más a menos elaborados) y raíces (básicos) abajo. Cada piso se ordena para que se crucen
  // pocas ramas y se reparte en filas. Se calcula una vez.
  function buildMap() {
    if (MAP) return MAP;
    prepFusion();
    const SPX = 18, SPY = 22, TRUNK = 10, CANOPY = 24;
    const ids = Object.keys(DB);
    const depth = {};
    const D = (id) => {
      if (depth[id] != null) return depth[id];
      depth[id] = 0;
      const rc = RBY[id];
      return (depth[id] = rc ? Math.max(D(rc.a), D(rc.b)) + 1 : 0);
    };
    ids.forEach(D);
    const crown = (id) => DB[id].work || DB[id].cat === 'food';
    const top = Math.max(...ids.filter((id) => !crown(id)).map((id) => depth[id])) + 1;
    const groups = [];
    for (let r = 0; r <= top; r++) groups.push([]);
    ids.slice().sort((a, b) => DB[a].order - DB[b].order).forEach((id) => groups[crown(id) ? top : depth[id]].push(id));
    // orden dentro de cada piso (baricentro, unas cuantas pasadas arriba y abajo)
    const parents = {};
    RECIPES.forEach((rc) => [rc.a, rc.b].forEach((c) => (parents[c] = parents[c] || []).push(rc.r)));
    const pos = {};
    const place = (g) => g.forEach((id, i) => { pos[id] = g.length > 1 ? i / (g.length - 1) : 0.5; });
    groups.forEach(place);
    const mean = (arr) => (arr && arr.length ? arr.reduce((t, c) => t + pos[c], 0) / arr.length : null);
    const sortG = (r, key) => {
      const k = {};
      groups[r].forEach((id) => { const v = key(id); k[id] = v == null ? pos[id] : v; });
      groups[r].sort((a, b) => k[a] - k[b] || DB[a].order - DB[b].order);
      place(groups[r]);
    };
    for (let it = 0; it < 10; it++) {
      for (let r = 1; r <= top; r++) sortG(r, (id) => (RBY[id] ? mean([RBY[id].a, RBY[id].b]) : null));
      for (let r = top - 1; r >= 0; r--) sortG(r, (id) => mean(parents[id]));
    }
    // filas: la copa (obras y los intermedios más elaborados) es una elipse; el tronco, estrecho;
    // las raíces (básicos), algo más anchas. Cada piso ocupa sus propias filas, intercalado.
    const lines = [];
    const fill = (g, caps, part) => {
      const tot = caps.reduce((t, v) => t + v, 0), want = caps.map((v) => v / tot * g.length), sub = caps.map(() => []);
      g.forEach((id) => {
        let best = 0, bs = -1e9;
        sub.forEach((row, i) => { const sc = (want[i] - row.length) / want[i]; if (sc > bs) { bs = sc; best = i; } });
        sub[best].push(id);
      });
      sub.forEach((row, i) => lines.push({ ids: row, part, first: i === 0 }));
    };
    const canopy = [top]; for (let r = top - 1; r >= 1 && r >= top - 4; r--) canopy.push(r);
    const cn = canopy.reduce((t, r) => t + groups[r].length, 0);
    let R = 4, prof;
    const ell = (n) => Array.from({ length: n }, (_, i) => Math.max(5, Math.round(CANOPY * Math.sqrt(1 - Math.pow((i + 0.5) / n * 2 - 1, 2)))));
    for (;; R++) {
      prof = ell(R);
      // ¿caben los pisos de la copa, cada uno en sus filas enteras?
      let i = 0, ok = true;
      for (const r of canopy) { let c = 0; while (c < groups[r].length && i < R) c += prof[i++]; if (c < groups[r].length) ok = false; }
      if (ok && prof.reduce((t, v) => t + v, 0) >= cn) break;
    }
    let i = 0;
    canopy.forEach((r) => {
      const caps = []; let c = 0;
      while (c < groups[r].length) { caps.push(prof[i]); c += prof[i++]; }
      fill(groups[r], caps, 'copa');
    });
    for (let r = canopy[canopy.length - 1] - 1; r >= 1; r--) fill(groups[r], Array(Math.ceil(groups[r].length / TRUNK)).fill(1), 'tronco');
    fill(groups[0], Array(Math.ceil(groups[0].length / 17)).fill(1), 'raiz');
    const maxLen = Math.max(...lines.map((l) => l.ids.length));
    const w = maxLen * SPX + 48, h = lines.length * SPY + 30;
    const out = { pos: {}, ids, w, h, rows: [], works: ids.filter((id) => DB[id].work), parts: {} };
    lines.forEach((l, i) => {
      const y = 26 + i * SPY;
      out.rows.push({ y, label: i === 0 ? 'Obras' : l.first && l.part === 'raiz' ? 'Básicos' : '' });
      l.ids.forEach((id, j) => { out.pos[id] = { x: Math.round(w / 2 + (j - (l.ids.length - 1) / 2) * SPX), y }; });
      const P = out.parts[l.part] = out.parts[l.part] || { y0: y, y1: y, half: 0 };
      P.y1 = y; P.half = Math.max(P.half, (l.ids.length - 1) / 2 * SPX);
    });
    return (MAP = out);
  }

  // ---------- Guardar partida: código de texto para copiar y pegar ----------
  function encodeSave() { save(); return 'SUSI1.' + btoa(unescape(encodeURIComponent(JSON.stringify(st)))); }
  function decodeSave(code) {
    code = String(code || '').replace(/\s+/g, '');
    if (code.indexOf('SUSI1.') !== 0) throw new Error('formato');
    const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(6)))));
    if (!o || o.v !== 1 || typeof o.food !== 'number') throw new Error('datos');
    return o;
  }
  function saveDialog(kind) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(0,0,20,.65);padding:16px;';
    const btn = 'font:inherit;font-size:16px;padding:8px 14px;margin:8px 8px 0 0;border:2px solid #ececf6;border-radius:6px;background:#2a3a9a;color:#fff;';
    const exp = kind === 'export';
    d.innerHTML = '<div style="background:linear-gradient(#5868c8,#18206a);border:3px solid #ececf6;border-radius:8px;box-shadow:0 0 0 3px #14141e;padding:14px;max-width:440px;width:100%;color:#f8f8f8;font:16px/1.35 monospace;">' +
      '<div style="color:#f5d76e;margin-bottom:6px;">' + (exp ? 'Guardar partida' : 'Cargar partida') + '</div>' +
      '<div style="font-size:14px;margin-bottom:8px;">' + (exp
        ? 'Copia este código y guárdalo (en Notas, por ejemplo). Con él recuperas a Susi en otro móvil o navegador.'
        : 'Pega un código guardado. Sustituye la partida de este móvil.') + '</div>' +
      '<textarea rows="6" style="width:100%;box-sizing:border-box;font:14px monospace;border-radius:4px;padding:6px;word-break:break-all;"' + (exp ? ' readonly' : '') + '></textarea>' +
      '<div class="gd-err" style="color:#ffb0a0;font-size:14px;min-height:18px;"></div>' +
      '<button type="button" class="gd-ok" style="' + btn + '">' + (exp ? 'Copiar' : 'Cargar') + '</button>' +
      '<button type="button" class="gd-x" style="' + btn + 'background:#3a3a5a;">' + (exp ? 'Cerrar' : 'Cancelar') + '</button></div>';
    document.body.appendChild(d);
    const ta = d.querySelector('textarea'), err = d.querySelector('.gd-err'), ok = d.querySelector('.gd-ok');
    const closeD = () => { d.remove(); };
    d.querySelector('.gd-x').addEventListener('click', closeD);
    if (exp) {
      ta.value = encodeSave();
      ta.addEventListener('focus', () => ta.select());
      ok.addEventListener('click', () => {
        ta.select();
        const done = () => { ok.textContent = '¡Copiado!'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, () => { try { document.execCommand('copy'); done(); } catch (e) { /* que lo copie a mano */ } });
        else { try { document.execCommand('copy'); done(); } catch (e) { /* que lo copie a mano */ } }
      });
    } else {
      ok.addEventListener('click', () => {
        let o;
        try { o = decodeSave(ta.value); } catch (e) { err.textContent = 'Ese código no vale. Revisa que esté entero.'; return; }
        st = o;
        normalize();
        st.last = Date.now();
        save();
        mode = null; act = null; fx = []; react = null;
        closeD();
        say('Partida cargada. Hola de nuevo, pequeña.');
      });
    }
  }

  // ---------- Minijuego: atrapa la comida ----------
  function catchMode() {
    const G = C.games.catch;
    const foods = Object.keys(C.foods).filter((id) => !C.foods[id].fav);
    const top = H - FH - 2;
    let x = 120 - FW / 2, left = G.seconds, lives = G.lives, items = [], next = 0.8, got = {}, score = 0, hurt = 0, gulp = 0, start = 0.9;
    bubble = null;
    mode = {
      name: 'catch',
      update(dt) {
        if (start > 0) { start -= dt; return; }
        left -= dt; next -= dt; hurt -= dt; gulp -= dt;
        const el = G.seconds - left;
        if (next <= 0) {
          const bad = Math.random() < 0.22;
          const choco = !bad && Math.random() < G.chocolateChance;
          items.push({ id: bad ? 'brocoli' : choco ? 'chocolate' : pick(foods), bad, x: rand(6, W - 18), y: HUD_H, vy: 34 + el * 1.6 + rand(0, 22) });
          next = Math.max(0.32, 0.95 - el * 0.016);
        }
        if (held.has('left')) x -= 130 * dt;
        if (held.has('right')) x += 130 * dt;
        if (ptr.down) x += (ptr.x - FW / 2 - x) * Math.min(1, dt * 14);
        x = Math.max(-6, Math.min(W - FW + 6, x));
        items.forEach((it) => {
          it.y += it.vy * dt;
          if (!it.done && it.y + 10 >= top + 26 && it.y <= top + 42 && it.x + 10 >= x + 14 && it.x + 2 <= x + FW - 14) {
            it.done = true;
            if (it.bad) { lives--; hurt = 0.6; snd('hurt'); }
            else { got[it.id] = (got[it.id] || 0) + 1; score++; gulp = 0.25; snd('pop', 40); spawn('plus', it.x, it.y); }
          }
        });
        items = items.filter((it) => !it.done && it.y < H);
        if (left <= 0 || lives <= 0) finish();
      },
      key() {},
      draw() {
        bg('field');
        items.forEach((it) => icon(MAP_ICON[it.id] || it.id, it.x, it.y));
        const f = hurt > 0 ? (Math.floor(hurt * 10) % 2 ? 'sad' : 'strain') : gulp > 0 ? 'chew' : 'eat';
        shadow(x + 8, top + FH - 3, FW - 16);
        susi(f, x, top);
        drawFx();
        win(0, 0, W, HUD_H);
        textW('Tiempo ' + Math.max(0, Math.ceil(left)), 7, 7);
        PixFont.drawShadow(ctx, '♥'.repeat(Math.max(0, lives)), W / 2, 7, '#ff6a7a', SHADOW, 'center');
        textW('x' + score, W - 7, 7, GOLD, 'right');
        if (start > 0) { win(40, 56, 160, 34); textW('¡Atrapa la comida!', W / 2, 63, GOLD, 'center'); textW('Evita el brócoli', W / 2, 75, WHITE, 'center'); }
      },
    };
    function finish() {
      Object.keys(got).forEach((id) => { st.pantry[id] = (st.pantry[id] || 0) + got[id]; });
      addStats({ energy: G.energy, fun: G.fun, fit: G.fit });
      const best = score > (st.best.catch || 0);
      if (best) st.best.catch = score;
      save();
      const lines = Object.keys(got).map((id) => C.foods[id].name + ' x' + got[id]);
      snd(score ? 'win' : 'die');
      resultPanel(score ? '¡' + score + ' comidas!' : 'Oooh…', (lines.length ? lines : ['Nada esta vez']).concat(best && score ? ['¡Récord!'] : []).concat(gameBases('catch', score)), () => {
        doReact(score ? 'happy' : 'sad', 1.5);
        if (score) sayKey('gameWin');
      });
    }
  }

  // ---------- Minijuego: pesas ----------
  function gymMode() {
    const G = C.games.gym;
    const sx = 64, sy = 56;
    let m = 0, dir = 1, reps = 0, fails = 0, zone = 0.55, size = 0.3, lift = 0, fail = 0, ended = false, endT = 0;
    bubble = null;
    const press = () => {
      if (ended) return;
      if (Math.abs(m - zone) <= size / 2) {
        reps++; lift = 0.45; snd('pop'); spawn('plus', sx + FW / 2, sy);
        size = Math.max(0.09, 0.3 - reps * 0.016);
        zone = rand(size / 2 + 0.05, 1 - size / 2 - 0.05);
      } else {
        fails++; fail = 0.5; snd('hurt');
        if (fails >= G.fails) { ended = true; endT = 0.7; }
      }
    };
    mode = {
      name: 'gym',
      update(dt) {
        lift -= dt; fail -= dt;
        if (ended) { endT -= dt; if (endT <= 0) finish(); return; }
        m += dir * (0.8 + reps * 0.07) * dt;
        if (m > 1) { m = 1; dir = -1; } if (m < 0) { m = 0; dir = 1; }
      },
      key(k) { if (k === 'a') press(); else if (k === 'b') { ended = true; finish(); } },
      up(x, y, tap) { if (tap) press(); },
      draw() {
        bg('gym');
        const up = lift > 0;
        shadow(sx + 8, sy + FH - 3, FW - 16);
        susi(up ? 'lift' : fail > 0 ? 'sad' : 'strain', sx, sy - (up ? 4 : 0));
        const by = up ? sy + 38 : sy + 47;
        rect(sx - 6, by, FW + 12, 1, '#e8ecf4'); rect(sx - 6, by + 1, FW + 12, 2, '#8a909c');
        for (const px of [sx - 12, sx + FW + 6]) {
          rect(px, by - 6, 6, 15, '#14141a'); rect(px + 1, by - 5, 4, 13, '#3a3a46'); rect(px + 1, by - 5, 1, 13, '#5c5c6c');
        }
        textW('GYM', 22, 13, GOLD);
        win(188, 18, 30, 110);
        const mx = 199, my = 25, mh = 96;
        rect(mx, my, 8, mh, '#101018');
        rect(mx + 1, my + Math.round((1 - zone - size / 2) * mh), 6, Math.round(size * mh), '#4cb848');
        rect(mx + 1, my + Math.round((1 - zone - size / 2) * mh), 6, 1, '#9cf07c');
        const py = my + Math.round((1 - m) * mh);
        icon('hand', mx - 12, py - 4);
        win(108, 18, 76, 26);
        textW('Reps ' + reps, 114, 22);
        textW('Fallos ' + fails + '/' + G.fails, 114, 32, '#ffb0a0');
        win(40, 142, 160, 16);
        textW('Toca en lo verde', W / 2, 146, WHITE, 'center');
        drawFx();
      },
    };
    function finish() {
      if (mode && mode.name !== 'gym') return;
      addStats({ energy: G.energy, food: G.food, fun: G.fun, fit: reps * G.fitPerRep });
      const best = reps > (st.best.gym || 0);
      if (best) st.best.gym = reps;
      save();
      snd(reps ? 'win' : 'die');
      resultPanel(reps + ' repeticiones', ['Forma +' + reps * G.fitPerRep].concat(best && reps ? ['¡Récord!'] : []).concat(gameBases('gym', reps)), () => {
        if (reps >= 5) { sayKey('gymWin'); doReact('happy', 1.5); }
      });
    }
  }

  // ---------- Minijuego: ¿dónde está el mochi? ----------
  function cupsMode() {
    const G = C.games.cups;
    const slots = [56, 120, 184];
    const CUP_Y = 92;
    let round = 0, wins = 0, phase = 'show', t = 0, choice = 1, picked = -1;
    let cups, mochi, swaps, swap;
    const newRound = () => {
      cups = [0, 1, 2].map((s) => ({ slot: s, x: slots[s], y: 0 }));
      mochi = Math.floor(Math.random() * 3);
      swaps = 3 + round * 2; swap = null; phase = 'show'; t = 0; picked = -1;
    };
    newRound();
    const choose = (c) => {
      if (phase !== 'pick') return;
      picked = c; phase = 'reveal'; t = 0;
      if (c === mochi) { wins++; snd('chime'); spawn('heart', cups[c].x, 80, 4); }
      else snd('hurt');
    };
    function cup(cx, cy) {
      for (let r = 0; r < 26; r++) {
        const w = 9 + Math.round(r * 0.3);
        for (let x = -w; x < w; x++) {
          const k = (x + w) / (2 * w);
          const col = r === 0 || r === 25 || x === -w || x === w - 1 ? '#2a140a'
            : r > 9 && r < 13 ? (k < 0.35 ? '#f0c878' : '#c8964a')
            : k < 0.2 ? '#c87a4a' : k < 0.55 ? '#a05a32' : k < 0.85 ? '#7a4022' : '#5a2c16';
          rect(cx + x, cy + r, 1, 1, col);
        }
      }
    }
    bubble = null;
    mode = {
      name: 'cups',
      update(dt) {
        t += dt;
        if (phase === 'show' && t > 1.3) { phase = 'cover'; t = 0; }
        else if (phase === 'cover' && t > 0.4) { phase = 'shuffle'; t = 0; }
        else if (phase === 'shuffle') {
          const dur = Math.max(0.16, 0.42 - round * 0.06);
          if (!swap) {
            if (swaps <= 0) { phase = 'pick'; t = 0; return; }
            const a = Math.floor(Math.random() * 3);
            let b = Math.floor(Math.random() * 2); if (b >= a) b++;
            const ca = cups.find((c) => c.slot === a), cb = cups.find((c) => c.slot === b);
            swap = { ca, cb, a, b, t: 0, dur };
            snd('tap');
          }
          swap.t += dt;
          const k = Math.min(1, swap.t / swap.dur);
          const e = k * k * (3 - 2 * k);
          swap.ca.x = slots[swap.a] + (slots[swap.b] - slots[swap.a]) * e; swap.ca.y = -Math.sin(k * Math.PI) * 10;
          swap.cb.x = slots[swap.b] + (slots[swap.a] - slots[swap.b]) * e; swap.cb.y = Math.sin(k * Math.PI) * 6;
          if (k >= 1) { swap.ca.slot = swap.b; swap.cb.slot = swap.a; swap.ca.y = swap.cb.y = 0; swap = null; swaps--; }
        } else if (phase === 'reveal' && t > 1.4) {
          round++;
          if (round >= G.rounds) finish(); else newRound();
        }
      },
      key(k) {
        if (phase !== 'pick') { if (k === 'b') finish(); return; }
        if (k === 'left') { choice = Math.max(0, choice - 1); snd('tap'); }
        else if (k === 'right') { choice = Math.min(2, choice + 1); snd('tap'); }
        else if (k === 'a') choose(cups.findIndex((c) => c.slot === choice));
        else if (k === 'b') finish();
      },
      up(x, y, tap) {
        if (!tap || phase !== 'pick') return;
        const s = slots.reduce((best, sx, i) => (Math.abs(sx - x) < Math.abs(slots[best] - x) ? i : best), 0);
        choice = s;
        choose(cups.findIndex((c) => c.slot === s));
      },
      draw() {
        bg('tavern');
        const f = phase === 'reveal' ? (picked === mochi ? 'happy' : 'sad') : phase === 'pick' ? 'idle' : (Math.floor(tick * 3) % 2 ? 'idle' : 'blink');
        susi(f, 120 - FW / 2, 26);
        const lifted = phase === 'show' || phase === 'reveal';
        const mc = cups[mochi];
        if (lifted) icon('mochi', mc.x - 6, CUP_Y + 14);
        cups.forEach((c, i) => {
          const up = lifted && (phase === 'show' || i === picked || i === mochi) ? -18 : 0;
          const cy = CUP_Y + c.y + up + (phase === 'cover' ? -18 * (1 - Math.min(1, t / 0.4)) : 0);
          rect(c.x - 12, CUP_Y + 26, 24, 2, 'rgba(30,0,10,0.35)');
          cup(Math.round(c.x), Math.round(cy));
        });
        if (phase === 'pick') icon('hand', slots[choice] - 22, CUP_Y + 8);
        win(0, 0, W, HUD_H);
        textW('Ronda ' + Math.min(round + 1, G.rounds) + '/' + G.rounds, 7, 7);
        PixFont.drawShadow(ctx, '♥ ' + wins, W - 7, 7, '#ff8aa8', SHADOW, 'right');
        if (phase === 'pick') { win(30, 140, 180, 18); textW('¿Dónde está el mochi?', W / 2, 145, WHITE, 'center'); }
        drawFx();
      },
    };
    function finish() {
      if (!mode || mode.name !== 'cups') return;
      addStats({ fun: wins * G.funPerWin, energy: G.energy });
      const best = wins > (st.best.cups || 0);
      if (best) st.best.cups = wins;
      save();
      snd(wins ? 'win' : 'die');
      resultPanel(wins + ' de ' + G.rounds, ['Alegría +' + wins * G.funPerWin].concat(best && wins ? ['¡Récord!'] : []).concat(gameBases('cups', wins)), () => {
        if (wins) { sayKey('gameWin'); doReact('happy', 1.5); }
      });
    }
  }

  // ---------- Minijuego: guitarra (notas que caen, música chiptune) ----------
  // Melodía original: [tiempo en corcheas, nota]. Las notas se reparten en 3 carriles por altura.
  const SCALE = { A3: 220, C4: 262, D4: 294, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880 };
  const MELODY = [
    [0, 'A4'], [2, 'C5'], [4, 'E5'], [6, 'D5'], [8, 'C5'], [10, 'A4'], [12, 'G4'], [14, 'A4'],
    [16, 'E4'], [18, 'G4'], [20, 'A4'], [22, 'C5'], [24, 'D5'], [25, 'E5'], [26, 'D5'], [28, 'C5'],
    [32, 'A4'], [33, 'C5'], [34, 'E5'], [36, 'G5'], [38, 'E5'], [40, 'D5'], [42, 'C5'], [44, 'D5'],
    [46, 'E5'], [48, 'A5'], [50, 'G5'], [52, 'E5'], [54, 'D5'], [56, 'C5'], [58, 'D5'], [60, 'A4'],
    [64, 'E4'], [65, 'G4'], [66, 'A4'], [68, 'C5'], [69, 'D5'], [70, 'E5'], [72, 'G5'], [74, 'E5'],
    [76, 'D5'], [77, 'C5'], [78, 'A4'], [80, 'G4'], [82, 'A4'], [84, 'C5'], [86, 'E5'], [88, 'A5'],
  ];
  const BASS = ['A3', 'A3', 'C4', 'C4', 'D4', 'D4', 'E4', 'E4'];
  function guitarMode() {
    const G = C.games.guitar;
    const beat = 60 / G.bpm / 2;          // una corchea
    const LANES = [124, 164, 204], HIT_Y = 116, SPEED = 72, LEAD = (HIT_Y - HUD_H) / SPEED;
    const lane = (n) => { const f = SCALE[n]; return f < 400 ? 0 : f < 600 ? 1 : 2; };
    const notes = MELODY.map(([b, n]) => ({ t: b * beat + LEAD + 1, f: SCALE[n], lane: lane(n), state: 0 }));
    const end = notes[notes.length - 1].t + 1.5;
    let t = 0, hits = 0, combo = 0, bestCombo = 0, flash = [0, 0, 0], lastBass = -1, msg = null;
    bubble = null;
    const strum = (ln) => {
      flash[ln] = 0.15;
      let best = null;
      notes.forEach((n) => {
        if (n.state || n.lane !== ln) return;
        const d = Math.abs(n.t - t);
        if (d < 0.14 && (!best || d < Math.abs(best.t - t))) best = n;
      });
      if (best) {
        best.state = 1; hits++; combo++; bestCombo = Math.max(bestCombo, combo);
        note(best.f, 0.22, 'square', 0.06); note(best.f * 2, 0.12, 'square', 0.02);
        spawn('note', LANES[ln], HIT_Y - 6);
        msg = { text: Math.abs(best.t - t) < 0.07 ? '¡Perfecto!' : '¡Bien!', t: 0.5 };
      } else { combo = 0; note(110, 0.08, 'sawtooth', 0.03); }
    };
    mode = {
      name: 'guitar',
      update(dt) {
        t += dt;
        Object.keys(flash).forEach((k) => { flash[k] -= dt; });
        if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
        const b = Math.floor((t - LEAD - 1) / (beat * 2));
        if (b >= 0 && b !== lastBass && t < end - 1) { lastBass = b; note(SCALE[BASS[b % BASS.length]] / 2, 0.18, 'triangle', 0.07); }
        notes.forEach((n) => { if (!n.state && t - n.t > 0.2) { n.state = -1; combo = 0; } });
        if (t >= end) finish();
      },
      key(k) {
        if (k === 'left') strum(0); else if (k === 'down' || k === 'a') strum(1); else if (k === 'right') strum(2);
        else if (k === 'b') finish();
      },
      down(x) { if (x >= 104) strum(Math.max(0, Math.min(2, Math.round((x - LANES[0]) / 40)))); },
      draw() {
        bg('tavern');
        ctx.fillStyle = 'rgba(10,6,30,0.45)'; ctx.fillRect(0, 0, W, H);
        const gf = actAnim('guitar');
        if (gf) susi(gf, 8, 62);
        else { susi(Math.floor(t * 4) % 2 ? 'sing' : 'happy', 8, 62); drawProp('guitar', 44, 108, 2); }
        LANES.forEach((x, i) => {
          rect(x - 14, HUD_H, 28, H - HUD_H, flash[i] > 0 ? 'rgba(255,240,160,0.22)' : 'rgba(20,20,50,0.55)');
          rect(x - 14, HUD_H, 1, H - HUD_H, '#3a3a6a'); rect(x + 13, HUD_H, 1, H - HUD_H, '#3a3a6a');
          circle(x, HIT_Y + 6, 9, '#14141e'); circle(x, HIT_Y + 6, 7, ['#e04848', '#f5d76e', '#4a90d0'][i]);
          if (flash[i] > 0) circle(x, HIT_Y + 6, 5, '#ffffff');
        });
        notes.forEach((n) => {
          if (n.state === 1) return;
          const y = HIT_Y - (n.t - t) * SPEED;
          if (y < HUD_H - 8 || y > H) return;
          const col = ['#ff7a7a', '#ffe27a', '#7ac0ff'][n.lane];
          circle(LANES[n.lane], y + 6, 6, '#14141e'); circle(LANES[n.lane], y + 6, 5, n.state === -1 ? '#555566' : col);
          rect(LANES[n.lane] - 2, y + 3, 2, 2, '#ffffff');
        });
        drawFx();
        win(0, 0, W, HUD_H);
        textW('Notas ' + hits + '/' + notes.length, 7, 7);
        textW('Combo ' + combo, W - 7, 7, GOLD, 'right');
        if (msg) textW(msg.text, 164, 60, GOLD, 'center');
        if (t < LEAD + 0.8) { win(104, 40, 120, 30); textW('¡Toca al llegar', 164, 46, WHITE, 'center'); textW('al círculo!', 164, 57, WHITE, 'center'); }
      },
    };
    function finish() {
      if (!mode || mode.name !== 'guitar') return;
      addStats({ energy: G.energy, fun: Math.round(hits * G.funPerNote) });
      const best = hits > (st.best.guitar || 0);
      if (best) st.best.guitar = hits;
      save();
      snd(hits ? 'win' : 'die');
      resultPanel(hits + ' de ' + notes.length + ' notas', ['Mejor combo ' + bestCombo, 'Alegría +' + Math.round(hits * G.funPerNote)].concat(best && hits ? ['¡Récord!'] : []).concat(gameBases('guitar', hits)), () => {
        if (hits > notes.length * 0.6) { sayKey('guitarWin'); doReact('happy', 1.5); }
      });
    }
  }

  // ---------- Ducha ----------
  function bathMode() {
    const B = C.bath;
    let foam = 0, rinse = 0, bubbles = [];
    const dirt0 = dirtiness();
    const add = (x, y, n) => {
      foam = Math.min(100, foam + n);
      if (bubbles.length < 80) bubbles.push({ x: x - SX + rand(-4, 4), y: y - SY + rand(-4, 4), r: Math.floor(rand(2, 5)) });
      snd('tap', 70);
    };
    bubble = null;
    touched();
    mode = {
      name: 'bath',
      update(dt) {
        if (foam >= 100 && rinse === 0) { rinse = 0.001; snd('curtain'); }
        if (rinse > 0) {
          rinse += dt;
          for (let i = 0; i < 4; i++) fx.push({ type: 'drop', x: rand(SX + 4, SX + FW - 4), y: ROOM_TOP + 14, vx: 0, vy: rand(40, 80), life: 1 });
          if (rinse > 0.6) bubbles = bubbles.filter(() => Math.random() > dt * 1.2);
          if (rinse > B.rinseSeconds) {
            mode = null; fx = fx.filter((p) => p.type !== 'drop');
            st.clean = 100; addStats({ fun: 5 }); save();
            spawn('spark', SX + FW / 2, SY + 20, 8); snd('win'); sayKey('clean'); doReact('happy', 1.5);
          }
        }
      },
      key(k) {
        if (k === 'a' && !rinse) add(SX + rand(12, FW - 12), SY + rand(12, FH - 6), B.foamPerKey);
        else if (k === 'b') mode = null;
      },
      move(x, y) {
        if (!rinse && ptr.down && overSusi(x, y) && ptr.step >= 4) { ptr.step = 0; add(x, y, B.foamPerRub); }
      },
      up(x, y, tap) { if (tap && y >= BAR_TOP) mode = null; else if (tap && !rinse) add(x, y, B.foamPerTap); },
      draw() {
        bg('bath', 14);
        shadow(SX + 8, SY + FH - 3, FW - 16);
        susi(rinse ? 'happy' : foam > 50 ? 'love' : (dirt0 > 0.5 ? 'sad' : 'idle'), SX, SY);
        grime(SX, SY, dirt0 * (1 - foam / 100));
        bubbles.forEach((b) => { circle(SX + b.x, SY + b.y, b.r, '#c8e8f8'); circle(SX + b.x, SY + b.y, b.r - 1, '#ffffff'); rect(SX + b.x - 1, SY + b.y - 1, 1, 1, '#a8d8f0'); });
        drawFx();
        hud();
        win(0, BAR_TOP, W, H - BAR_TOP);
        textW(rinse ? '¡A aclarar!' : 'Frota bien a Susi', W / 2, BAR_TOP + 5, GOLD, 'center');
        bar(50, BAR_TOP + 18, 130, rinse ? 100 - Math.min(100, rinse / B.rinseSeconds * 100) : foam);
        textW('Salir', W - 8, BAR_TOP + 18, GREY, 'right');
      },
    };
  }

  // ---------- Estado ----------
  function statsMode() {
    snd('tap');
    const days = Math.floor((Date.now() - st.born) / 86400000) + 1;
    mode = {
      name: 'stats',
      key(k) { if (k === 'a' || k === 'b' || k === 'start' || k === 'select') { snd('tap'); mode = null; } },
      up(x, y, tap) {
        if (!tap) return;
        if (y >= 138 && y < 154 && x >= 12 && x < 76) { snd('tap'); saveDialog('export'); return; }
        if (y >= 138 && y < 154 && x >= 164 && x < 228) { snd('tap'); saveDialog('import'); return; }
        mode = null;
      },
      draw() {
        drawHome();
        ctx.fillStyle = 'rgba(0,0,20,0.4)'; ctx.fillRect(0, 0, W, H);
        win(8, 4, 224, 152);
        win(12, 138, 64, 16); textW('Guardar', 44, 143, GOLD, 'center');
        win(164, 138, 64, 16); textW('Cargar', 196, 143, GOLD, 'center');
        textW(C.name + ' · Día ' + days, W / 2, 9, GOLD, 'center');
        const rows = [['Comida', st.food], ['Alegría', st.fun], ['Energía', st.energy], ['Higiene', st.clean], ['Forma', st.fit]];
        rows.forEach(([n, v], i) => { textW(n, 16, 20 + i * 10); bar(70, 21 + i * 10, 122, v); textW(String(Math.round(v)), 224, 20 + i * 10, WHITE, 'right'); });
        let y = 73;
        textW('Mimos ' + st.pets + '   Recetas ' + foundCount() + '/' + RECIPES.length, 16, y, '#ffa0b8');
        y += 12;
        textW('Estudios', 16, y, GOLD);
        y += 11;
        const ds = C.study.disciplines;
        ds.forEach((d, i) => {
          const x = 16 + (i % 2) * 108, yy = y + Math.floor(i / 2) * 9;
          textW(d.name, x, yy);
          textW(String(lvlOf(st.study[d.id])), x + 96, yy, GOLD, 'right');
        });
        y += Math.ceil(ds.length / 2) * 9 + 3;
        textW('Récords', 16, y, GOLD);
        textW('Com ' + st.best.catch + ' Pes ' + st.best.gym + ' Moc ' + st.best.cups + ' Gui ' + st.best.guitar, 68, y);
        textW(st.sleeping ? 'Durmiendo' : isSick() ? 'Malito' : 'Está bien ♥', W / 2, 143, '#b8d8ff', 'center');
      },
    };
  }

  // ---------- Bucle ----------
  function update(dt) {
    tick += dt;
    catchUp();
    if (react) { react.t -= dt; if (react.t <= 0) react = null; }
    updateBubble(dt);
    updateFx(dt);
    if (mode && mode.update) mode.update(dt);
    if (!mode) { updateActivity(dt); nag(dt); }
    saveT += dt;
    if (saveT > 5) { saveT = 0; save(); }
  }
  // El lienzo interno es un múltiplo entero de 240x160 para que los píxeles salgan iguales
  let k = 1;
  function fit() {
    if (!canvas) return;
    const w = canvas.getBoundingClientRect().width || W;
    const nk = Math.max(1, Math.min(8, Math.ceil(w * (window.devicePixelRatio || 1) / W)));
    if (nk !== k || canvas.width !== W * nk) { k = nk; canvas.width = W * k; canvas.height = H * k; }
  }
  function draw() {
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (mode && mode.draw) mode.draw(); else drawHome();
  }
  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.1, Math.max(0, (ts - lastT) / 1000));
    lastT = ts;
    update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  // ---------- Entrada ----------
  function key(kk) {
    if (kk === 'select') kk = 'b';
    if (!mode) touched();
    const m = mode || home;
    if (m.key) m.key(kk);
  }
  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }
  function bindInput() {
    canvas.addEventListener('pointerdown', (e) => {
      const p = toCanvas(e);
      ptr = { down: true, x: p.x, y: p.y, x0: p.x, y0: p.y, dist: 0, step: 0, t0: performance.now(), overSusi: false };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* puntero sintético */ }
      quietT = 0;
      const m = mode || home;
      if (m.down) m.down(p.x, p.y);
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!ptr.down) return;
      const p = toCanvas(e);
      const d = Math.hypot(p.x - ptr.x, p.y - ptr.y);
      ptr.dist += d; ptr.step += d; ptr.x = p.x; ptr.y = p.y;
      const m = mode || home;
      if (m.move) m.move(p.x, p.y);
      e.preventDefault();
    });
    const end = (e) => {
      if (!ptr.down) return;
      const p = toCanvas(e);
      ptr.down = false;
      const tap = performance.now() - ptr.t0 < 450 && ptr.dist < 8;
      const m = mode || home;
      if (m.up) m.up(p.x, p.y, tap);
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', () => { ptr.down = false; });
    el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
    KeyZ: 'a', Enter: 'a', Space: 'a', KeyX: 'b', Backspace: 'b', Escape: 'b', ShiftRight: 'select', KeyP: 'start' };
  function onKeyDown(e) {
    if (!running) return;
    if (e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
    const kk = KEYS[e.code];
    if (!kk) return;
    e.preventDefault();
    held.add(kk);
    if (!e.repeat) key(kk);
  }
  function onKeyUp(e) { const kk = KEYS[e.code]; if (kk) held.delete(kk); }
  function onHide() { if (document.hidden && st) save(); }

  // ---------- Consola (solo la tapa) y botones pixel de la página ----------
  const PX = 3; // tamaño de cada "pixel" de los botones y del fondo de la página
  function bgTile() {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    g.fillStyle = '#10163a'; g.fillRect(0, 0, 16, 16);
    g.fillStyle = '#141c46'; g.fillRect(0, 0, 8, 8); g.fillRect(8, 8, 8, 8);
    g.fillStyle = '#5a6ab0'; g.fillRect(3, 3, 1, 1); g.fillRect(12, 11, 1, 1);
    g.fillStyle = '#2e3a78'; g.fillRect(11, 2, 1, 1); g.fillRect(5, 13, 1, 1);
    return c.toDataURL();
  }
  // Botón con ventana azul de FF y texto pixel
  function pixButton(label, on) {
    const w = PixFont.width(label) + 14, h = 17;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const prev = ctx;
    ctx = c.getContext('2d');
    win(0, 0, w, h);
    PixFont.drawShadow(ctx, label, w / 2, 5, on === false ? GREY : WHITE, SHADOW, 'center');
    if (on === false) { ctx.fillStyle = '#ff6a6a'; for (let i = 0; i < 9; i++) ctx.fillRect(w / 2 - 4 + i, 4 + i, 1, 1); }
    ctx = prev;
    return c;
  }
  function setButton(btn, label, on) {
    const c = pixButton(label, on);
    btn.style.width = c.width * PX + 'px';
    btn.style.height = c.height * PX + 'px';
    btn.style.backgroundImage = 'url(' + c.toDataURL() + ')';
  }
  let exitFn = null;
  function build(opts) {
    const S = C.shell || {};
    el = document.createElement('div');
    el.id = 'gochi';
    el.className = 'screen' + (S.image ? ' has-photo' : '');
    el.style.backgroundImage = 'url(' + bgTile() + ')';
    el.style.backgroundSize = 16 * PX + 'px';
    el.innerHTML =
      '<button type="button" class="gp-btn gp-menu" aria-label="Menú"></button>' +
      '<button type="button" class="gp-btn gp-sound" aria-label="Sonido"></button>' +
      '<div class="sp"' + (S.image ? ' style="background-image:url(\'' + S.image + '\')"' : '') + '>' +
        '<div class="sp-top"><div class="sp-bezel"><canvas id="gochi-canvas" width="' + W + '" height="' + H + '"></canvas></div>' +
          '<div class="sp-logo">SUSIGOCHI <i>ADVANCE</i> <b>SP</b></div></div>' +
      '</div>';
    document.body.appendChild(el);
    canvas = el.querySelector('canvas');
    ctx = canvas.getContext('2d');
    const menuBtn = el.querySelector('.gp-menu');
    const soundBtn = el.querySelector('.gp-sound');
    setButton(menuBtn, '< ' + ((opts && opts.backLabel) || 'Menú'));
    const paintSound = () => setButton(soundBtn, '♪', root.Sound ? !Sound.isMuted() : true);
    paintSound();
    menuBtn.addEventListener('click', () => { snd('tap'); if (exitFn) exitFn(); });
    soundBtn.addEventListener('click', () => { if (root.Sound) Sound.toggle(); paintSound(); snd('tap'); });
    el._paintSound = paintSound;
  }

  function open(cfg, opts) {
    C = cfg.susigochi;
    exitFn = opts && opts.onExit;
    speed = (root.__gochiSpeed || 1);
    prepFusion();
    load();
    catchUp();
    if (!el) {
      build(opts); bindInput();
      window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);
      document.addEventListener('visibilitychange', onHide);
      window.addEventListener('resize', () => running && fit());
    }
    el.hidden = false;
    if (el._paintSound) el._paintSound();
    fit();
    if (!sheet) { sheet = new Image(); sheet.src = Assets.url(C.sprite); }
    loadBgs();
    mode = null; fx = []; react = null; sel = 0; bubble = null; act = null; quietT = 0;
    if (st.intro) { st.intro = false; sayQueue(C.lines.hello.slice()); }
    else if (st.wokeUp) { st.wokeUp = false; sayKey('wake'); }
    else if (!st.sleeping) sayKey('greet');
    save();
    running = true;
    lastT = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function close() {
    running = false;
    cancelAnimationFrame(raf);
    if (st) save();
    if (el) el.hidden = true;
  }

  // Herramientas de prueba: ?dev  -> window.__gochi
  if (/[?&]dev(?:&|$)/.test(location.search)) {
    root.__gochi = {
      get: () => st,
      set: (o) => Object.assign(st, o),
      hours: (h) => simulate(h),
      speed: (s) => { speed = s; },
      reset: () => { localStorage.removeItem(KEY); st = fresh(); },
      key: (kk) => key(kk),
      step: (n, dt) => { for (let i = 0; i < (n || 1); i++) update(dt || 1 / 60); draw(); },
      pause: () => { running = false; cancelAnimationFrame(raf); },
      mode: () => (mode ? mode.name : 'home'),
      act: () => (act ? act.kind : null),
      startAct: (kind) => { act = { kind, t: C.idle.lasts }; },
      gift: (chance) => maybeGift(chance == null ? 1 : chance),
      give: (o) => { Object.keys(o).forEach((id) => { st.inv[id] = (st.inv[id] || 0) + o[id]; }); },
      finishBusy: () => { if (st.busy) st.busy.until = 0; },
      recipe: (a, b) => RKEY[rkey(a, b)] || null,
      hint: (d) => grantHint(d),
      encode: () => encodeSave(),
      decode: (c) => decodeSave(c),
      dialog: (k) => saveDialog(k),
      drag: (x, y) => { const m = mode || home; if (m.down) m.down(x, y); ptr.down = true; if (m.move) m.move(x, y); ptr.down = false; if (m.up) m.up(x, y, false); },
      tap: (x, y) => { ptr = { down: false, x, y, x0: x, y0: y, dist: 0, step: 0, t0: performance.now(), overSusi: overSusi(x, y) }; const m = mode || home; if (m.down) m.down(x, y); if (m.up) m.up(x, y, true); },
    };
  }

  root.Susigochi = { open, close };
})(window);
