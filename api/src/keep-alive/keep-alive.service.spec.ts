import { dentroDoHorario, horarioAcordado, KeepAliveService } from './keep-alive.service';

describe('KeepAliveService', () => {
  const envOriginal = { ...process.env };
  let fetchMock: jest.Mock;
  let service: KeepAliveService;

  beforeEach(() => {
    jest.useFakeTimers();
    fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    global.fetch = fetchMock;
    service = new KeepAliveService();
    // 15h em Brasília: dentro do horário padrão.
    service.agora = () => new Date('2026-12-16T18:00:00Z');
  });

  afterEach(() => {
    service.onModuleDestroy();
    jest.useRealTimers();
    process.env = { ...envOriginal };
  });

  it('no Render chama o /health a cada 10 min', () => {
    process.env.RENDER_EXTERNAL_URL = 'https://stopcell-api.onrender.com/';
    service.onApplicationBootstrap();

    jest.advanceTimersByTime(10 * 60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://stopcell-api.onrender.com/health');

    jest.advanceTimersByTime(10 * 60_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fora do Render não faz nada', () => {
    delete process.env.RENDER_EXTERNAL_URL;
    service.onApplicationBootstrap();
    jest.advanceTimersByTime(60 * 60_000);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('KEEP_ALIVE=false desliga', () => {
    process.env.RENDER_EXTERNAL_URL = 'https://stopcell-api.onrender.com';
    process.env.KEEP_ALIVE = 'false';
    service.onApplicationBootstrap();
    jest.advanceTimersByTime(60 * 60_000);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fora do horário não se chama, para o Render poder dormir', () => {
    process.env.RENDER_EXTERNAL_URL = 'https://stopcell-api.onrender.com';
    service.agora = () => new Date('2026-12-17T00:30:00Z'); // 21h30 em Brasília
    service.onApplicationBootstrap();
    jest.advanceTimersByTime(60 * 60_000);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('horário em Brasília, não no fuso do servidor', () => {
    const h = { inicio: 8, fim: 20 };
    expect(dentroDoHorario(new Date('2026-12-16T10:59:00Z'), h)).toBe(false); // 7h59
    expect(dentroDoHorario(new Date('2026-12-16T11:00:00Z'), h)).toBe(true); // 8h
    expect(dentroDoHorario(new Date('2026-12-16T22:59:00Z'), h)).toBe(true); // 19h59
    expect(dentroDoHorario(new Date('2026-12-16T23:00:00Z'), h)).toBe(false); // 20h
  });

  it('padrão das 8h às 20h, ajustável pelo ambiente', () => {
    expect(horarioAcordado({})).toEqual({ inicio: 8, fim: 20 });
    expect(horarioAcordado({ KEEP_ALIVE_INICIO: '7', KEEP_ALIVE_FIM: '22' })).toEqual({ inicio: 7, fim: 22 });
    expect(horarioAcordado({ KEEP_ALIVE_INICIO: 'x', KEEP_ALIVE_FIM: '99' })).toEqual({ inicio: 8, fim: 20 });
  });
});
