// Cambia la contraseña de un usuario. Uso: npm run clave -- admin_demo
const readline = require('node:readline');
const { Pool } = require('pg');
const conexion = require('./conexion.cjs');

function preguntarOculto(texto) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise(resolve => {
    rl.question(texto, valor => { rl.close(); process.stdout.write('\n'); resolve(valor); });
    rl._writeToOutput = () => {}; // No mostrar lo que se escribe
  });
}

async function main() {
  const usuario = process.argv[2];
  if (!usuario) throw new Error('Indica el usuario: npm run clave -- admin_demo');
  const clave = await preguntarOculto(`Nueva contraseña para ${usuario}: `);
  if (clave.length < 8) throw new Error('Usa al menos 8 caracteres.');
  if (clave !== await preguntarOculto('Repite la contraseña: ')) throw new Error('Las contraseñas no coinciden.');

  const pool = new Pool(conexion);
  try {
    const r = await pool.query(
      `UPDATE public.usuarios SET password_hash = public.crypt($1, public.gen_salt('bf', 12)) WHERE username = $2`,
      [clave, usuario]
    );
    if (!r.rowCount) throw new Error(`No existe el usuario ${usuario}.`);
    console.log('Contraseña actualizada.');
  } finally {
    await pool.end();
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
