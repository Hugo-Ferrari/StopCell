import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';

const INTERVALO_MS = 10 * 60_000;

export interface HorarioAcordado {
  inicio: number;
  fim: number;
}

function hora(valor: string | undefined, padrao: number): number {
  const n = Number(valor);
  return valor !== undefined && valor !== '' && Number.isInteger(n) && n >= 0 && n <= 24 ? n : padrao;
}

/** Padrão: das 8h às 20h. Ajuste com KEEP_ALIVE_INICIO e KEEP_ALIVE_FIM (horas cheias, 0 a 24). */
export function horarioAcordado(env: NodeJS.ProcessEnv = process.env): HorarioAcordado {
  return { inicio: hora(env.KEEP_ALIVE_INICIO, 8), fim: hora(env.KEEP_ALIVE_FIM, 20) };
}

/** Hora cheia em Brasília (0 a 23), independente do fuso do servidor (o Render usa UTC). */
export function horaDeBrasilia(agora: Date): number {
  return Number(
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hourCycle: 'h23' }).format(agora),
  );
}

export function dentroDoHorario(agora: Date, { inicio, fim }: HorarioAcordado): boolean {
  const h = horaDeBrasilia(agora);
  return inicio <= fim ? h >= inicio && h < fim : h >= inicio || h < fim;
}

/**
 * Render gratuito: chama o próprio /health a cada 10 min, só no horário de uso (padrão 8h às 20h,
 * horário de Brasília). Fora dele não se chama e o Render desliga ~15 min depois do último acesso:
 * as horas grátis (750/mês) são da conta inteira, e ficar ligado 24 h gastava quase todas.
 * Quem religa de manhã é o workflow .github/workflows/acordar-api.yml (dormindo, ele não se acorda).
 */
@Injectable()
export class KeepAliveService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(KeepAliveService.name);
  private timer?: NodeJS.Timeout;
  /** Relógio trocável nos testes. */
  agora: () => Date = () => new Date();

  onApplicationBootstrap() {
    const base = process.env.RENDER_EXTERNAL_URL;
    if (!base || process.env.KEEP_ALIVE === 'false') return;

    const url = `${base.replace(/\/$/, '')}/health`;
    const horario = horarioAcordado();
    this.logger.log(`Keep-alive ligado: ${url} a cada ${INTERVALO_MS / 60_000} min, das ${horario.inicio}h às ${horario.fim}h`);

    this.timer = setInterval(() => {
      if (dentroDoHorario(this.agora(), horario)) void this.pingar(url);
    }, INTERVALO_MS);
    this.timer.unref();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  private async pingar(url: string) {
    try {
      const resposta = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!resposta.ok) this.logger.warn(`Keep-alive: ${url} respondeu ${resposta.status}`);
    } catch (erro) {
      this.logger.warn(`Keep-alive falhou: ${(erro as Error).message}`);
    }
  }
}
