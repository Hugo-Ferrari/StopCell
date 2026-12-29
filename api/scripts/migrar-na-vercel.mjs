// Aplica as migrations no build da Vercel. Em produção sempre; em preview só com
// MIGRAR_NO_PREVIEW=true, pra um deploy de teste nunca mexer no banco sem querer.
import { spawnSync } from 'node:child_process';
import { setTimeout as esperar } from 'node:timers/promises';

const { VERCEL_ENV, MIGRAR_NO_PREVIEW } = process.env;
const deveMigrar =
  VERCEL_ENV === 'production' || (VERCEL_ENV === 'preview' && MIGRAR_NO_PREVIEW === 'true');

if (!deveMigrar) {
  console.log(`Migrations não aplicadas (VERCEL_ENV=${VERCEL_ENV ?? 'vazio'}).`);
  process.exit(0);
}

// o Neon grátis dorme e leva alguns segundos pra acordar: tenta de novo antes de desistir
for (const espera of [0, 15_000, 30_000]) {
  await esperar(espera);
  const { status } = spawnSync('npx prisma migrate deploy', { stdio: 'inherit', shell: true });
  if (status === 0) process.exit(0);
}

console.error('As migrations falharam: o deploy foi interrompido.');
process.exit(1);
