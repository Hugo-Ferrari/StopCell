import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';

interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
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

const MAX_STORE_SIZE = 10_000;

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly store = new Map<string, RateLimitEntry>();

  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const request = http.getRequest();
    const response = http.getResponse();

    const handlerName = context.getHandler().name;
    const now = Date.now();
    this.cleanupExpiredIfNeeded(now);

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

    const blockedUntil = limits
      .map(({ key, config }) => {
        const entry = this.store.get(key);
        return entry && entry.resetAt > now && entry.count >= config.maxAttempts
          ? entry.resetAt
          : 0;
      })
      .reduce((max, resetAt) => Math.max(max, resetAt), 0);

    if (blockedUntil > 0) {
      const retryAfterSeconds = Math.max(1, Math.ceil((blockedUntil - now) / 1000));
      response?.setHeader?.('Retry-After', String(retryAfterSeconds));

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Muitas tentativas. Aguarde alguns instantes antes de tentar novamente.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    for (const { key, config } of limits) {
      const entry = this.store.get(key);
      if (!entry || entry.resetAt <= now) {
        this.store.set(key, { count: 1, resetAt: now + config.windowMs });
      } else {
        entry.count += 1;
      }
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

  private cleanupExpiredIfNeeded(now: number): void {
    if (this.store.size < MAX_STORE_SIZE) return;

    for (const [key, entry] of this.store.entries()) {
      if (entry.resetAt <= now) {
        this.store.delete(key);
      }
    }
  }
}
