-- contagem de tentativas de login/recuperação de senha. fica no banco porque na Vercel
-- cada instância da API tem a sua própria memória
CREATE TABLE "limite_tentativa" (
    "chave" CHAR(64) NOT NULL,
    "contagem" INTEGER NOT NULL,
    "expira_em" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "limite_tentativa_pkey" PRIMARY KEY ("chave")
);

CREATE INDEX "limite_tentativa_expira_em_idx" ON "limite_tentativa"("expira_em");
