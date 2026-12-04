import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { MENU_ITENS, type MenuItem } from "@/config/menuItens";
import { useUsuario } from "@/hooks/useUsuario";
import { cn } from "@/lib/utils";
import UsuarioMenu from "./UsuarioMenu";

interface NavBarProps {
  recolhido: boolean;
  onAlternar: () => void;
}

const DESKTOP = "(min-width: 1024px)";

const ROTULO_CURTO: Record<string, string> = {
  "/ordemServico": "Ordens",
  "/configuracoes": "Ajustes",
};

function useDesktop() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(DESKTOP).matches);

  useEffect(() => {
    const consulta = window.matchMedia(DESKTOP);
    const atualizar = () => setDesktop(consulta.matches);
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);

  return desktop;
}

function itemAtivo(pathname: string, caminho: string) {
  if (caminho === "/ordemServico" && pathname === "/nova-ordem-servico") return true;
  return pathname === caminho || pathname.startsWith(`${caminho}/`);
}

function DataDeHoje() {
  const hoje = new Date();
  const nomeDoDia = hoje.toLocaleDateString("pt-BR", { weekday: "long" });
  const semana = nomeDoDia.charAt(0).toUpperCase() + nomeDoDia.slice(1);
  const dia = hoje.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

  return (
    <div className="flex min-w-0 flex-col leading-tight">
      <span className="truncate text-base font-semibold">{semana}</span>
      <span className="truncate text-xs text-muted-foreground">{dia}</span>
    </div>
  );
}

function BarraInferior({ itens, pathname }: { itens: MenuItem[]; pathname: string }) {
  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-md">
        {itens.map((item) => {
          const ativo = itemAtivo(pathname, item.path);

          return (
            <li key={item.path} className="flex-1">
              <Link
                to={item.path}
                aria-current={ativo ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-200 active:scale-95",
                  ativo ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200 [&_svg]:size-[22px]",
                    ativo && "bg-primary/12",
                  )}
                >
                  {item.icon}
                </span>
                <span className="truncate">{ROTULO_CURTO[item.path] ?? item.text}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function NavBar({ recolhido, onAlternar }: NavBarProps) {
  const location = useLocation();
  const { pode, carregando } = useUsuario();
  const desktop = useDesktop();

  const menuItens = carregando
    ? []
    : MENU_ITENS.filter((item) => !item.permissoes || pode(...item.permissoes));

  if (!desktop) return <BarraInferior itens={menuItens} pathname={location.pathname} />;

  const rotuloBotao = recolhido ? "Expandir menu" : "Recolher menu";

  return (
    <aside
      aria-label="Menu principal"
      className={cn(
        "fixed top-0 left-0 z-50 flex h-dvh flex-col border-r border-border bg-card transition-[width] duration-300",
        recolhido ? "w-[72px]" : "w-64",
      )}
    >
      <div
        className={cn(
          "flex h-20 shrink-0 items-center",
          recolhido ? "justify-center px-2" : "justify-between pr-3 pl-5",
        )}
      >
        {!recolhido && <DataDeHoje />}

        <button
          type="button"
          onClick={onAlternar}
          aria-label={rotuloBotao}
          title={rotuloBotao}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-foreground"
        >
          {recolhido ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto px-3 pt-2 pb-3">
        {!recolhido && (
          <p className="px-3 pt-1 pb-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            Menu
          </p>
        )}

        {menuItens.map((item) => {
          const ativo = itemAtivo(location.pathname, item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              title={recolhido ? item.text : item.subtext}
              aria-label={recolhido ? item.text : undefined}
              aria-current={ativo ? "page" : undefined}
              className={cn(
                "relative flex h-12 items-center rounded-xl text-[15px] font-medium transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.98]",
                recolhido ? "justify-center" : "gap-3.5 px-3.5",
                ativo
                  ? "bg-primary/12 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {ativo && !recolhido && (
                <span className="absolute top-2.5 bottom-2.5 -left-3 w-[3px] rounded-r-full bg-primary" />
              )}
              <span className="flex shrink-0 [&_svg]:size-[22px]">{item.icon}</span>
              {!recolhido && <span className="truncate">{item.text}</span>}
            </Link>
          );
        })}
      </nav>

      <UsuarioMenu compacto={recolhido} />
    </aside>
  );
}

export default NavBar;
