import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

const CHANCE_DE_LIMPEZA = 0.02;

export interface Tentativa {
  contagem: number;
  segundosRestantes: number;
}

// guarda as tentativas no Postgres, pra contagem ser uma só entre todas as instâncias
@Injectable()
export class LimiteTentativaStore {
  constructor(private readonly prisma: PrismaService) {}

  // soma e lê num comando só: duas requisições ao mesmo tempo não perdem contagem.
  // o relógio é sempre o do banco
  async registrar(chave: string, janelaMs: number): Promise<Tentativa> {
    // o hash evita guardar IP e e-mail e deixa a chave sempre do mesmo tamanho
    const hash = createHash('sha256').update(chave).digest('hex');
    const janelaSegundos = Math.ceil(janelaMs / 1000);

    const [tentativa] = await this.prisma.$queryRaw<Tentativa[]>`
      INSERT INTO "limite_tentativa" AS l ("chave", "contagem", "expira_em")
      VALUES (${hash}, 1, now() + make_interval(secs => ${janelaSegundos}::int))
      ON CONFLICT ("chave") DO UPDATE SET
        "contagem" = CASE WHEN l."expira_em" <= now() THEN 1 ELSE l."contagem" + 1 END,
        "expira_em" = CASE WHEN l."expira_em" <= now() THEN EXCLUDED."expira_em" ELSE l."expira_em" END
      RETURNING
        l."contagem" AS "contagem",
        GREATEST(1, CEIL(EXTRACT(EPOCH FROM l."expira_em" - now())))::int AS "segundosRestantes"`;

    if (Math.random() < CHANCE_DE_LIMPEZA) {
      await this.prisma.$executeRaw`DELETE FROM "limite_tentativa" WHERE "expira_em" <= now()`;
    }

    return tentativa;
  }
}
