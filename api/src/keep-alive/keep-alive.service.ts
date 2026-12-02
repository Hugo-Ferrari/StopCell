import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';

const INTERVALO_MS = 10 * 60_000;

@Injectable()
export class KeepAliveService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(KeepAliveService.name);
  private timer?: NodeJS.Timeout;

  onApplicationBootstrap() {
    const base = process.env.RENDER_EXTERNAL_URL;
    if (!base || process.env.KEEP_ALIVE === 'false') return;

    const url = `${base.replace(/\/$/, '')}/health`;
    this.logger.log(`Keep-alive ligado: ${url} a cada ${INTERVALO_MS / 60_000} min`);

    this.timer = setInterval(() => void this.pingar(url), INTERVALO_MS);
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
