import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";

import BoxOs from "@/components/history/BoxOs";
import Alert from "@/components/common/Alert";
import CabecalhoPagina from "@/components/common/CabecalhoPagina";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import BuscaOs from "@/components/orders/list/BuscaOs";
import FiltroStatusDialog from "@/components/orders/list/FiltroStatusDialog";
import FiltrosAtivos from "@/components/orders/list/FiltrosAtivos";
import ResumoStatus from "@/components/orders/list/ResumoStatus";
import { useListaOrdens } from "@/hooks/useListaOrdens";
import { useUsuario } from "@/hooks/useUsuario";
import { contarPorFiltro, filtrarOrdens, OPCOES_FILTRO, type FiltroOs } from "@/utils/filtroOs";
import { PERMISSOES } from "@/utils/permissoes";
import { estaEncerrada } from "@/utils/statusOs";
import { cn } from "@/lib/utils";

const VALIDOS = new Set<string>(OPCOES_FILTRO.map((opcao) => opcao.valor));

// ?status=EM_REPARO,AGUARDANDO_PECA vira ["EM_REPARO", "AGUARDANDO_PECA"].
// o que não for um filtro conhecido é ignorado
function lerFiltros(texto: string | null): FiltroOs[] {
  if (!texto) return [];
  return texto.split(",").filter((valor) => VALIDOS.has(valor)) as FiltroOs[];
}

function OrdemServico() {
  const { ordens, carregando, erro } = useListaOrdens();
  const { pode } = useUsuario();
  const emAndamento = useMemo(() => ordens.filter((ordem) => !estaEncerrada(ordem.status)).length, [ordens]);

  // filtro e busca ficam na URL: abrir uma O.S. e voltar mantém a lista como estava,
  // e o financeiro consegue mandar pra cá já filtrado
  const [params, setParams] = useSearchParams();
  const filtros = useMemo(() => lerFiltros(params.get("status")), [params]);
  const busca = params.get("busca") ?? "";

  function atualizarUrl(chave: "status" | "busca", valor: string) {
    setParams(
      (atual) => {
        const novos = new URLSearchParams(atual);
        if (valor) novos.set(chave, valor);
        else novos.delete(chave);
        return novos;
      },
      // replace: cada letra digitada não vira uma entrada nova no "voltar" do navegador
      { replace: true },
    );
  }

  const setFiltros = (novos: FiltroOs[]) => atualizarUrl("status", novos.join(","));
  const setBusca = (texto: string) => atualizarUrl("busca", texto);

  const contagem = useMemo(() => contarPorFiltro(ordens), [ordens]);
  const ordensFiltradas = useMemo(() => filtrarOrdens(ordens, filtros, busca), [ordens, filtros, busca]);

  // clicar no card filtra só aquele status; clicar de novo tira o filtro
  function selecionarCard(filtro: FiltroOs) {
    setFiltros(filtros.length === 1 && filtros[0] === filtro ? [] : [filtro]);
  }

  function removerFiltro(filtro: FiltroOs) {
    setFiltros(filtros.filter((f) => f !== filtro));
  }

  return (
    <div className="flex w-full flex-col gap-4 text-foreground">
      <CabecalhoPagina
        descricao={
          carregando
            ? "Carregando as ordens da loja..."
            : `${emAndamento} em andamento · ${ordens.length} no total · clique num card para filtrar`
        }
      >
        {pode(PERMISSOES.ORDENS_EDITAR) && (
          <Link
            to="/nova-ordem-servico"
            className={cn(buttonVariants(), "h-10 rounded-xl px-5 transition-transform hover:-translate-y-0.5")}
          >
            <Plus strokeWidth={2.5} /> Nova O.S.
          </Link>
        )}
      </CabecalhoPagina>

      <div className="surgir flex flex-col gap-3">
        <div className="flex gap-2 md:gap-4">
          <BuscaOs valor={busca} onChange={setBusca} />
          <FiltroStatusDialog aplicados={filtros} contagem={contagem} onAplicar={setFiltros} />
        </div>
        <FiltrosAtivos aplicados={filtros} onRemover={removerFiltro} onLimpar={() => setFiltros([])} />
      </div>

      <ResumoStatus contagem={contagem} aplicados={filtros} onSelecionar={selecionarCard} />

      <Alert mensagem={erro} />

      {carregando ? (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[88px] rounded-2xl" />
          ))}
        </div>
      ) : (
        <BoxOs ordens={ordensFiltradas} />
      )}
    </div>
  );
}

export default OrdemServico;