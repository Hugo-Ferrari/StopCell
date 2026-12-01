import { ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { AuthRateLimitGuard } from './auth-rate-limit.guard';

function createContext(
  handlerName: string,
  ip = '127.0.0.1',
  body: Record<string, unknown> = {},
  headers: Record<string, string> = {},
) {
  const setHeader = jest.fn();
  const handler = { [handlerName]: () => undefined }[handlerName];

  const context = {
    getHandler: () => handler,
    switchToHttp: () => ({
      getRequest: () => ({ ip, headers, body }),
      getResponse: () => ({ setHeader }),
    }),
  } as unknown as ExecutionContext;

  return { context, setHeader };
}

describe('AuthRateLimitGuard', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('allows up to 10 login attempts per minute and blocks the 11th with 429', () => {
    const guard = new AuthRateLimitGuard();
    const { context, setHeader } = createContext('login', '10.0.0.1');

    for (let i = 0; i < 10; i++) {
      expect(guard.canActivate(context)).toBe(true);
    }

    let captured: unknown;
    try {
      guard.canActivate(context);
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeInstanceOf(HttpException);
    expect((captured as HttpException).getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
    expect(setHeader).toHaveBeenCalledWith('Retry-After', expect.any(String));
  });

  it('limits sensitive auth routes (esqueciSenha) to 5 attempts per minute', () => {
    const guard = new AuthRateLimitGuard();
    const { context } = createContext('esqueciSenha', '10.0.0.2');

    for (let i = 0; i < 5; i++) {
      expect(guard.canActivate(context)).toBe(true);
    }

    expect(() => guard.canActivate(context)).toThrow(HttpException);
  });

  it('isolates rate limits by IP and by route', () => {
    const guard = new AuthRateLimitGuard();
    const firstIp = createContext('esqueciSenha', '10.0.0.3');
    const secondIp = createContext('esqueciSenha', '10.0.0.4');
    const otherRoute = createContext('login', '10.0.0.3');

    for (let i = 0; i < 5; i++) {
      expect(guard.canActivate(firstIp.context)).toBe(true);
    }

    expect(() => guard.canActivate(firstIp.context)).toThrow(HttpException);
    expect(guard.canActivate(secondIp.context)).toBe(true);
    expect(guard.canActivate(otherRoute.context)).toBe(true);
  });

  it('resets the counter once the time window expires', () => {
    const guard = new AuthRateLimitGuard();
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(1_000_000);
    const { context } = createContext('esqueciSenha', '10.0.0.5');

    for (let i = 0; i < 5; i++) {
      expect(guard.canActivate(context)).toBe(true);
    }
    expect(() => guard.canActivate(context)).toThrow(HttpException);

    nowSpy.mockReturnValue(1_000_000 + 60_001);
    expect(guard.canActivate(context)).toBe(true);
  });

  it('ignores a spoofed X-Forwarded-For header and keys by request.ip', () => {
    const guard = new AuthRateLimitGuard();

    for (let i = 0; i < 10; i++) {
      const { context } = createContext('login', '10.0.0.6', {}, {
        'x-forwarded-for': `200.0.0.${i}`,
      });
      expect(guard.canActivate(context)).toBe(true);
    }

    const { context } = createContext('login', '10.0.0.6', {}, {
      'x-forwarded-for': '200.0.0.99',
    });
    expect(() => guard.canActivate(context)).toThrow(HttpException);
  });

  it('limits login attempts per e-mail even when the IP changes', () => {
    const guard = new AuthRateLimitGuard();

    for (let i = 0; i < 10; i++) {
      const { context } = createContext('login', `10.1.0.${i}`, {
        emailUsuario: i % 2 ? 'Vitima@Loja.com' : ' vitima@loja.com ',
      });
      expect(guard.canActivate(context)).toBe(true);
    }

    const blocked = createContext('login', '10.1.0.99', { emailUsuario: 'vitima@loja.com' });
    expect(() => guard.canActivate(blocked.context)).toThrow(HttpException);
    expect(blocked.setHeader).toHaveBeenCalledWith('Retry-After', expect.any(String));

    const otherEmail = createContext('login', '10.1.0.99', { emailUsuario: 'outro@loja.com' });
    expect(guard.canActivate(otherEmail.context)).toBe(true);
  });

  it('limits password reset codes per e-mail', () => {
    const guard = new AuthRateLimitGuard();

    for (let i = 0; i < 5; i++) {
      const { context } = createContext('redefinirSenha', `10.2.0.${i}`, {
        email: 'vitima@loja.com',
      });
      expect(guard.canActivate(context)).toBe(true);
    }

    const { context } = createContext('redefinirSenha', '10.2.0.99', {
      email: 'vitima@loja.com',
    });
    expect(() => guard.canActivate(context)).toThrow(HttpException);
  });

  it('keeps the per-e-mail block for 15 minutes', () => {
    const guard = new AuthRateLimitGuard();
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(2_000_000);

    for (let i = 0; i < 10; i++) {
      const { context } = createContext('login', `10.3.0.${i}`, { emailUsuario: 'a@b.com' });
      expect(guard.canActivate(context)).toBe(true);
    }

    nowSpy.mockReturnValue(2_000_000 + 60_001);
    const early = createContext('login', '10.3.0.50', { emailUsuario: 'a@b.com' });
    expect(() => guard.canActivate(early.context)).toThrow(HttpException);

    nowSpy.mockReturnValue(2_000_000 + 15 * 60_000 + 1);
    const later = createContext('login', '10.3.0.51', { emailUsuario: 'a@b.com' });
    expect(guard.canActivate(later.context)).toBe(true);
  });
});
