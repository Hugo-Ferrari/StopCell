import type { GrupoHistorico } from "@/utils/groupHistory";
import { atraso } from "@/utils/animacao";
import LinhaLink from "@/components/common/LinhaLink";

interface CostumerBoxProps {
  clientes: GrupoHistorico[];
}

export default function CostumerBox({ clientes }: CostumerBoxProps) {
  return (
    <div className="flex flex-col gap-3">
      {clientes.map(({ chave, ultimaOs, totalServicos }, indice) => (
        <LinhaLink
          key={`cliente-${chave}`}
          to={`/ordemServico/${ultimaOs.numOs}`}
          style={atraso(indice, 30)}
          corIcone="bg-primary/12 text-primary"
          icone={<span className="text-base font-bold">{ultimaOs.cliente?.nmCompleto?.charAt(0).toUpperCase() || "?"}</span>}
          titulo={ultimaOs.cliente?.nmCompleto || "Cliente não informado"}
          subtitulo={`Última O.S.: #${ultimaOs.numOs} • ${ultimaOs.aparelho?.modelo || "Aparelho não informado"}`}
          direita={
            <span className="text-right text-xs font-medium text-muted-foreground md:text-sm">
              <span className="text-sm font-bold text-foreground tabular-nums md:text-base">{totalServicos}</span>{" "}
              {totalServicos === 1 ? "serviço" : "serviços"}
            </span>
          }
        />
      ))}
    </div>
  );
}
