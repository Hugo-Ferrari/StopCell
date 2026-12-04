import { useEffect, useMemo, useState } from "react";
import { FileText, Smartphone, Users, type LucideIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";

import CabecalhoPagina from "@/components/common/CabecalhoPagina";
import CardIndicador from "@/components/common/CardIndicador";
import { Skeleton } from "@/components/ui/skeleton";
import BoxOs from "@/components/history/BoxOs";
import CustomerBox from "@/components/history/CustomerBox";
import DeviceBox from "@/components/history/DeviceBox";
import EmptyHistory from "@/components/history/EmptyHistory";
import FilterHistory from "@/components/history/FilterHistory";
import { filtrarOrdens } from "@/utils/filterHistory";
import { agruparPorAparelho, agruparPorCliente } from "@/utils/groupHistory";
import { atraso } from "@/utils/animacao";
import { listarOs } from "@/services/serviceOrderService";
import type { OrdemServicoResumo } from "@/types/ordemServico";

type Aba = "os" | "clientes" | "aparelhos";

export default function History() {
  const [abaAtiva, setAbaAtiva] = useState<Aba>("os");
  const [busca, setBusca] = useState("");
  const [date, setDate] = useState<DateRange | undefined>();
  const [ordens, setOrdens] = useState<OrdemServicoResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    async function carregarOs() {
      try {
        const dados = await listarOs();
        setOrdens(dados);
      } catch {
        setErro(true);
      } finally {
        setCarregando(false);
      }
    }
    carregarOs();
  }, []);

  const ordensFiltradas = useMemo(() => filtrarOrdens(ordens, busca, date), [ordens, busca, date]);

  const clientes = useMemo(() => agruparPorCliente(ordensFiltradas), [ordensFiltradas]);
  const aparelhos = useMemo(() => agruparPorAparelho(ordensFiltradas), [ordensFiltradas]);

  const abas: { id: Aba; label: string; detalhe: string; icone: LucideIcon; total: number }[] = [
    { id: "os", label: "Ordens de serviço", detalhe: "registradas na loja", icone: FileText, total: ordensFiltradas.length },
    { id: "clientes", label: "Clientes", detalhe: "que já foram atendidos", icone: Users, total: clientes.length },
    { id: "aparelhos", label: "Aparelhos", detalhe: "que passaram pela bancada", icone: Smartphone, total: aparelhos.length },
  ];

  const temFiltro = busca.trim() !== "" || !!date?.from;
  const totalAbaAtiva = abas.find((aba) => aba.id === abaAtiva)?.total ?? 0;

  function renderConteudo() {
    if (carregando) {
      return (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[84px] rounded-2xl" />
          ))}
        </div>
      );
    }

    if (erro) {
      return (
        <EmptyHistory
          title="Não foi possível carregar o histórico."
          description="Verifique sua conexão e recarregue a página."
        />
      );
    }

    if (totalAbaAtiva === 0) {
      return temFiltro ? (
        <EmptyHistory
          title="Nenhum resultado encontrado."
          description="Tente alterar a busca ou o período selecionado."
        />
      ) : (
        <EmptyHistory
          title="Nenhuma ordem de serviço registrada ainda."
          description="As ordens de serviço criadas aparecerão aqui."
        />
      );
    }

    if (abaAtiva === "clientes") return <CustomerBox clientes={clientes} />;
    if (abaAtiva === "aparelhos") return <DeviceBox aparelhos={aparelhos} />;
    return <BoxOs ordens={ordensFiltradas} />;
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <CabecalhoPagina descricao="Consulte as ordens de serviço, clientes e aparelhos atendidos · escolha um card para trocar a lista" />

      <div className="surgir">
        <FilterHistory busca={busca} onBuscaChange={setBusca} date={date} onDateChange={setDate} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {abas.map((aba, indice) => (
          <CardIndicador
            key={aba.id}
            rotulo={aba.label}
            detalhe={aba.detalhe}
            icone={aba.icone}
            corIcone={abaAtiva === aba.id ? "bg-primary text-primary-foreground" : "bg-primary/12 text-primary"}
            valor={carregando || erro ? "—" : aba.total}
            ativo={abaAtiva === aba.id}
            onClick={() => setAbaAtiva(aba.id)}
            style={atraso(indice)}
          />
        ))}
      </div>

      <div key={abaAtiva} className="flex flex-col gap-4">
        {renderConteudo()}
      </div>
    </div>
  );
}
