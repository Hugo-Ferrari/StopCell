import { useEffect, useState } from "react";
import Header from "@/components/common/Header";
import NavBar from "@/components/common/NavBar";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import { Outlet, useLocation } from "react-router-dom";
import { UsuarioProvider } from "@/context/usuarioProvider";
import { useSessao } from "@/hooks/useSessao";

const CHAVE_MENU = "menuRecolhido";

function MainLayout() {
  // o estado fica aqui (e não no NavBar) porque o conteúdo também precisa saber
  // a largura do menu pra ajustar a margem da esquerda
  const [recolhido, setRecolhido] = useState(() => localStorage.getItem(CHAVE_MENU) === "1");
  const location = useLocation();

  useSessao();

  // lembra a escolha quando recarregar a página
  useEffect(() => {
    localStorage.setItem(CHAVE_MENU, recolhido ? "1" : "0");
  }, [recolhido]);
  return (
    // o provider fica aqui porque só as telas de dentro do sistema precisam do usuário logado
    <UsuarioProvider>
      <div className="min-h-screen bg-background ">
        <NavBar recolhido={recolhido} onAlternar={() => setRecolhido((r) => !r)} />

        <div className={`transition-[margin] duration-300 ${recolhido ? "lg:ml-[72px]" : "lg:ml-64"}`}>
          <Header />

          <main className="p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] transition-all duration-300 lg:p-8">
            <div className="mx-auto w-full max-w-7xl">
              <ErrorBoundary key={location.pathname}>
                <div className="animate-in duration-300 ease-out fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none">
                  <Outlet />
                </div>
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>
    </UsuarioProvider>
  );
}

export default MainLayout;