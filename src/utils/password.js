const crypto = require('crypto');

function hash(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`scrypt$${salt}$${derivedKey.toString('hex')}`);
    });
  });
}

function verify(password, hashGuardado) {
  return new Promise((resolve, reject) => {
    if (typeof hashGuardado !== 'string') return resolve(false);
    const partes = hashGuardado.split('$');
    if (partes.length !== 3 || partes[0] !== 'scrypt') return resolve(false);

    const [, salt, keyHex] = partes;
    const keyBuffer = Buffer.from(keyHex, 'hex');

    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      if (keyBuffer.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(keyBuffer, derivedKey));
    });
  });
}

function hashSha256(valor) {
  return crypto.createHash('sha256').update(String(valor)).digest('hex');
}

function compararHashSeguro(hashA, hashB) {
  const bufA = Buffer.from(String(hashA), 'hex');
  const bufB = Buffer.from(String(hashB), 'hex');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function generarCodigoNumerico6() {
  return String(crypto.randomInt(100000, 1000000));
}

module.exports = {
  hash,
  verify,
  hashSha256,
  compararHashSeguro,
  generarCodigoNumerico6
};
