import { Smartphone } from "lucide-react";
import type { GrupoHistorico } from "@/utils/groupHistory";
import { estiloStatus } from "@/utils/statusOs";
import { atraso } from "@/utils/animacao";
import { cn } from "@/lib/utils";
import LinhaLink from "@/components/common/LinhaLink";

interface DeviceBoxProps {
  aparelhos: GrupoHistorico[];
}

export default function DeviceBox({ aparelhos }: DeviceBoxProps) {
  return (
    <div className="flex flex-col gap-3">
      {aparelhos.map(({ chave, ultimaOs, totalServicos }, indice) => {
        const style = estiloStatus(ultimaOs.status);
        return (
          <LinhaLink
            key={`aparelho-${chave}`}
            to={`/ordemServico/${ultimaOs.numOs}`}
            style={atraso(indice, 30)}
            icone={<Smartphone className="size-5" />}
            titulo={ultimaOs.aparelho?.modelo || "Aparelho não informado"}
            subtitulo={`${ultimaOs.cliente?.nmCompleto || "Cliente não informado"} • ${totalServicos} ${
              totalServicos === 1 ? "serviço" : "serviços"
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
