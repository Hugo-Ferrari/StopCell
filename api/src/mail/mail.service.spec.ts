import { MailService } from './mail.service';

describe('MailService (Brevo)', () => {
  const envOriginal = { ...process.env };
  let fetchMock: jest.Mock;
  let service: MailService;

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'chave-teste';
    process.env.MAIL_FROM_EMAIL = 'loja@exemplo.com';
    delete process.env.MAIL_FROM_NAME;

    fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 201, text: () => Promise.resolve('') });
    global.fetch = fetchMock;
    service = new MailService();
  });

  afterEach(() => {
    process.env = { ...envOriginal };
  });

  it('manda pra API do Brevo com a chave e o remetente', async () => {
    await service.enviar({ para: 'cliente@exemplo.com', assunto: 'Oi', html: '<p>oi</p>', texto: 'oi', nomeRemetente: 'Loja X' });

    const [url, opcoes] = fetchMock.mock.calls[0] as [string, { headers: Record<string, string>; body: string }];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(opcoes.headers['api-key']).toBe('chave-teste');
    expect(JSON.parse(opcoes.body)).toEqual({
      sender: { name: 'Loja X', email: 'loja@exemplo.com' },
      to: [{ email: 'cliente@exemplo.com' }],
      subject: 'Oi',
      htmlContent: '<p>oi</p>',
      textContent: 'oi',
    });
  });

  it('sem nome da loja usa o MAIL_FROM_NAME ou StopCell', async () => {
    await service.enviar({ para: 'a@b.com', assunto: 's', html: 'h', texto: 't' });
    const [, opcoes] = fetchMock.mock.calls[0] as [string, { body: string }];
    expect(JSON.parse(opcoes.body).sender.name).toBe('StopCell');
  });

  it('lança erro com o motivo quando o Brevo recusa', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401, text: () => Promise.resolve('Key not found') });
    await expect(service.enviar({ para: 'a@b.com', assunto: 's', html: 'h', texto: 't' })).rejects.toThrow(
      'Brevo respondeu 401: Key not found',
    );
  });

  it('não está configurado sem a chave', () => {
    delete process.env.BREVO_API_KEY;
    expect(service.estaConfigurado()).toBe(false);
  });

  it('recuperação de senha sem configuração não chama a API', async () => {
    delete process.env.BREVO_API_KEY;
    await service.enviarCodigoRecuperacao('a@b.com', '123456', 15);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
