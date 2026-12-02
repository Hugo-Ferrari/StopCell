import { Injectable, Logger } from '@nestjs/common';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 10_000;

type Mensagem = {
  para: string;
  assunto: string;
  html: string;
  texto: string;
  nomeRemetente?: string;
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  estaConfigurado() {
    return Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM_EMAIL);
  }

  async enviar(mensagem: Mensagem) {
    const resposta = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY!,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: mensagem.nomeRemetente ?? process.env.MAIL_FROM_NAME ?? 'StopCell',
          email: process.env.MAIL_FROM_EMAIL,
        },
        to: [{ email: mensagem.para }],
        subject: mensagem.assunto,
        htmlContent: mensagem.html,
        textContent: mensagem.texto,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!resposta.ok) {
      const detalhe = await resposta.text().catch(() => '');
      throw new Error(`Brevo respondeu ${resposta.status}: ${detalhe}`);
    }
  }

  async enviarCodigoRecuperacao(destinatario: string, codigo: string, validadeMin: number) {
    if (!this.estaConfigurado()) {
      this.logger.warn('BREVO_API_KEY/MAIL_FROM_EMAIL não configurados: e-mail não enviado.');
      return;
    }

    await this.enviar({
      para: destinatario,
      assunto: 'StopCell - Código para redefinir sua senha',
      texto: `Seu código de recuperação é ${codigo}. Ele expira em ${validadeMin} minutos. Se você não pediu, ignore este e-mail.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;background:#141414;color:#fff;border-radius:16px">
          <h2 style="color:#F25C38;margin-top:0">StopCell</h2>
          <p>Use o código abaixo para redefinir sua senha:</p>
          <p style="font-size:34px;font-weight:bold;letter-spacing:8px;text-align:center;margin:24px 0">${codigo}</p>
          <p style="color:#a1a1aa;font-size:13px">Ele expira em ${validadeMin} minutos. Se você não pediu a recuperação, ignore este e-mail.</p>
        </div>`,
    });
  }
}
