import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { attachDatabasePool } from '@vercel/functions';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly pool: Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    // na Vercel podem existir várias instâncias ao mesmo tempo: cada uma usa poucas conexões
    // e solta as paradas antes de ser pausada
    const pool = process.env.VERCEL
      ? new Pool({ connectionString, max: 5, idleTimeoutMillis: 5_000 })
      : new Pool({ connectionString });
    if (process.env.VERCEL) attachDatabasePool(pool);
    const adapter = new PrismaPg(pool);

    super({
      adapter,
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });

    this.pool = pool;
  }

  async onModuleInit() {
    if (process.env.NODE_ENV === 'test') {
      return;
    }

    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    if (!this.pool.ended) {
      await this.pool.end();
    }
  }
}
