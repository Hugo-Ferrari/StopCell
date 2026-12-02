import { KeepAliveService } from './keep-alive.service';

describe('KeepAliveService', () => {
  const envOriginal = { ...process.env };
  let fetchMock: jest.Mock;
  let service: KeepAliveService;

  beforeEach(() => {
    jest.useFakeTimers();
    fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    global.fetch = fetchMock;
    service = new KeepAliveService();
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
});
