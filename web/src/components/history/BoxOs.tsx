import { Smartphone } from "lucide-react";
import type { OrdemServicoResumo } from "@/types/ordemServico";
import { estiloStatus } from "@/utils/statusOs";
import { atraso } from "@/utils/animacao";
import { cn } from "@/lib/utils";
import EmptyHistory from "@/components/history/EmptyHistory";
import LinhaLink from "@/components/common/LinhaLink";

interface BoxOsProps {
  ordens: OrdemServicoResumo[];
}

export default function BoxOs({ ordens }: BoxOsProps) {
  if (ordens.length === 0) {
    return (
      <EmptyHistory
        title="Nenhuma ordem de serviço encontrada."
        description="Tente alterar a busca ou o filtro selecionado."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {ordens.map((os, indice) => {
        const style = estiloStatus(os.status);
        return (
          <LinhaLink
            key={os.numOs}
            to={`/ordemServico/${os.numOs}`}
            style={atraso(indice, 30)}
            icone={<Smartphone className="size-5" />}
            sobretitulo={`#${os.numOs}`}
            titulo={os.cliente?.nmCompleto || "Cliente não informado"}
            subtitulo={`${os.aparelho?.modelo || "Aparelho não informado"} • ${
              os.dtEntrada ? new Date(os.dtEntrada).toLocaleDateString("pt-BR") : "Sem data"
            }`}
            direita={
              <span
                className={cn(
                  "flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-[10px] font-bold tracking-wide sm:px-3 sm:text-xs",
                  style.bg,
                  style.text,
                )}
              >
                <span className={cn("size-1.5 rounded-full", style.dot)} />
                <span className="hidden sm:inline">{style.label}</span>
              </span>
            }
          />
        );
      })}
    </div>
  );
}
