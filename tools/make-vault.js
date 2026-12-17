/* Genera vault-data.js (carta, fecha y texto) cifrado con  respuesta + PIN.
 *
 *   secrets-source/secrets.json   -> lo que se cifra (startDate, love, letter...)
 *   private-src/answers.txt       -> respuestas válidas (una por línea)
 *   private-src/pin.txt           -> PIN numérico
 *
 *   node tools/make-vault.js
 *
 * Además guarda un "gate" que solo comprueba la respuesta (sin PIN) para saber si
 * hay que pasar al teclado del PIN. El gate no contiene ningún secreto.
 * Los tres archivos de entrada están en carpetas ignoradas por git: NO los subas.
 */
const fs = require('fs');
const path = require('path');
const Vault = require('../js/vault.js');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const lines = (p) => read(p).split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

(async () => {
  const secrets = JSON.parse(read('secrets-source/secrets.json'));
  const answers = lines('private-src/answers.txt');
  const pin = lines('private-src/pin.txt')[0];
  if (!/^\d{4,8}$/.test(pin || '')) throw new Error('pin.txt debe tener un PIN de 4 a 8 cifras');

  const vault = await Vault.create(answers.map((a) => Vault.withPin(a, pin)), secrets);
  vault.gate = await Vault.create(answers, { ok: 1 }, 50000);
  vault.pinLength = pin.length;
  fs.writeFileSync(path.join(ROOT, 'vault-data.js'),
    '/* Generado con tools/make-vault.js. Cifrado: no editar a mano. */\nwindow.VAULT = ' + JSON.stringify(vault, null, 2) + ';\n');

  for (const a of answers) {
    if (!(await Vault.unlock(vault.gate, a))) throw new Error('El gate no acepta "' + a + '"');
    const s = await Vault.unlock(vault, Vault.withPin(a, pin));
    if (!s || s.startDate !== secrets.startDate) throw new Error('"' + a + '" + PIN no abre el vault');
  }
  if (await Vault.unlock(vault, answers[0])) throw new Error('El vault se abre sin PIN');
  if (await Vault.unlock(vault, Vault.withPin(answers[0], '0000'))) throw new Error('Abre con un PIN incorrecto');
  console.log('Listo: vault-data.js con ' + answers.length + ' respuestas + PIN, verificado.');
})().catch((e) => { console.error(e.message); process.exit(1); });
