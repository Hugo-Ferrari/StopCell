import { CheckCircle2, Package, Stethoscope, Wrench, type LucideIcon } from "lucide-react";
import CardIndicador from "@/components/common/CardIndicador";
import { atraso } from "@/utils/animacao";
import { STATUS_OS } from "@/utils/statusOs";
import type { FiltroOs } from "@/utils/filtroOs";
import type { StatusOs } from "@/types/ordemServico";

interface ResumoStatusProps {
  contagem: Record<FiltroOs, number>;
  aplicados: FiltroOs[];
  onSelecionar: (filtro: FiltroOs) => void;
}

// os quatro que a loja mais acompanha no dia a dia. o resto fica no filtro
const CARDS: { status: StatusOs; icone: LucideIcon; detalhe: string }[] = [
  { status: "DIAGNOSTICO", icone: Stethoscope, detalhe: "esperando avaliação" },
  { status: "AGUARDANDO_PECA", icone: Package, detalhe: "paradas pela peça" },
  { status: "EM_REPARO", icone: Wrench, detalhe: "na bancada agora" },
  { status: "FINALIZADO", icone: CheckCircle2, detalhe: "prontas e entregues" },
];

function ResumoStatus({ contagem, aplicados, onSelecionar }: ResumoStatusProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {CARDS.map((card, indice) => {
        const estilo = STATUS_OS[card.status];
        const ativo = aplicados.length === 1 && aplicados[0] === card.status;

        return (
          <CardIndicador
            key={card.status}
            rotulo={estilo.label}
            detalhe={card.detalhe}
            valor={contagem[card.status] ?? 0}
            icone={card.icone}
            corIcone={`${estilo.bg} ${estilo.text}`}
            ativo={ativo}
            onClick={() => onSelecionar(card.status)}
            rodape={
              <span className="text-xs text-muted-foreground">{ativo ? "clique para ver todas" : "clique para filtrar"}</span>
            }
            style={atraso(indice)}
          />
        );
      })}
    </div>
  );
}

export default ResumoStatus;
