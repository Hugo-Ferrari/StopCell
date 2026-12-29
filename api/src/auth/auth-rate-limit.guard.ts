import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { LimiteTentativaStore } from './limite-tentativa.store';

interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
}

const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  maxAttempts: 10,
  windowMs: 60_000,
};

const ROUTE_RATE_LIMITS: Record<string, RateLimitConfig> = {
  login: { maxAttempts: 10, windowMs: 60_000 },
  cadastrar: { maxAttempts: 5, windowMs: 60_000 },
  esqueciSenha: { maxAttempts: 5, windowMs: 60_000 },
  redefinirSenha: { maxAttempts: 5, windowMs: 60_000 },
};

const EMAIL_RATE_LIMITS: Record<string, RateLimitConfig> = {
  login: { maxAttempts: 10, windowMs: 15 * 60_000 },
  esqueciSenha: { maxAttempts: 5, windowMs: 15 * 60_000 },
  redefinirSenha: { maxAttempts: 5, windowMs: 15 * 60_000 },
};

const EMAIL_FIELDS = ['emailUsuario', 'email'];

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  constructor(private readonly store: LimiteTentativaStore) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp();
    const request = http.getRequest();
    const response = http.getResponse();

    const handlerName = context.getHandler().name;

    const limits: { key: string; config: RateLimitConfig }[] = [
      {
        key: `${handlerName}:ip:${this.extractClientIp(request)}`,
        config: ROUTE_RATE_LIMITS[handlerName] ?? DEFAULT_RATE_LIMIT,
      },
    ];

    const email = this.extractEmail(request);
    const emailConfig = EMAIL_RATE_LIMITS[handlerName];
    if (email && emailConfig) {
      limits.push({ key: `${handlerName}:email:${email}`, config: emailConfig });
    }

    // o IP vem primeiro: quem já está bloqueado por IP não gasta as tentativas do e-mail de outra pessoa
    for (const { key, config } of limits) {
      const { contagem, segundosRestantes } = await this.store.registrar(key, config.windowMs);
      if (contagem <= config.maxAttempts) continue;

      response?.setHeader?.('Retry-After', String(segundosRestantes));

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Muitas tentativas. Aguarde alguns instantes antes de tentar novamente.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  private extractClientIp(request: any): string {
    return request?.ip || request?.socket?.remoteAddress || 'unknown';
  }

  private extractEmail(request: any): string | null {
    const body = request?.body;
    if (!body || typeof body !== 'object') return null;

    for (const field of EMAIL_FIELDS) {
      const value = body[field];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim().toLowerCase();
      }
    }
    return null;
  }
}
