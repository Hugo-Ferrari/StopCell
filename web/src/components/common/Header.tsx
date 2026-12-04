import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";
import { sairDoSistema } from "@/api/token";
import ThemeToggle from "@/components/common/ThemeToggle";
import VoltarLink from "@/components/common/VoltarLink";

const TITULOS: Record<string, string> = {
  "/ordemServico": "Ordens de Serviço",
  "/nova-ordem-servico": "Nova Ordem de Serviço",
  "/financeiro": "Financeiro",
  "/historico": "Histórico",
  "/fornecedores": "Fornecedores",
  "/configuracoes": "Configurações",
  "/configuracoes/loja": "Dados da Loja",
  "/configuracoes/usuarios": "Usuários e Permissões",
  "/configuracoes/perfil": "Meu Perfil",
};

function tituloDaPagina(pathname: string): { titulo: string; contexto?: string } {
  const checklist = matchPath({ path: "/ordemServico/:numOs/checklist", end: true }, pathname);
  if (checklist) return { titulo: "Checklist de Entrada", contexto: `O.S. #${checklist.params.numOs}` };

  const detalhe = matchPath({ path: "/ordemServico/:numOs", end: true }, pathname);
  if (detalhe) return { titulo: "Diagnóstico e Orçamento", contexto: `O.S. #${detalhe.params.numOs}` };

  if (pathname.startsWith("/configuracoes/")) {
    return { titulo: TITULOS[pathname] ?? "Configurações", contexto: "Configurações" };
  }

  return { titulo: TITULOS[pathname] ?? "Stop Cell" };
}

function Header() {
  const location = useLocation();
  const { titulo, contexto } = tituloDaPagina(location.pathname);

  useEffect(() => {
    document.title = `${titulo} · StopCell`;
    return () => {
      document.title = "StopCell";
    };
  }, [titulo]);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur-sm lg:gap-3 lg:px-8">
      <VoltarLink />

      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-xs font-extrabold tracking-widest uppercase lg:text-sm">
          <span className="text-foreground">
            ST<span className="text-primary">O</span>P
          </span>
          <span className="text-primary">CELL</span>
          {contexto && (
            <span className="ml-2 font-medium tracking-normal text-muted-foreground normal-case">· {contexto}</span>
          )}
        </span>

        <h1 className="truncate text-lg font-bold text-foreground lg:text-2xl">{titulo}</h1>
      </div>

      <ThemeToggle compacto />

      <button
        type="button"
        onClick={() => sairDoSistema("saiu")}
        aria-label="Sair do sistema"
        title="Sair"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-destructive/10 hover:text-destructive lg:hidden"
      >
        <LogOut className="size-[18px]" />
      </button>
    </header>
  );
}

export default Header;
