import { useState } from "react";
import { Plus } from "lucide-react";
import Secao from "@/components/common/Secao";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Despesa } from "@/services/financeiroService";
import { formatarMoeda } from "@/utils/moeda";
import FormularioDespesa from "./FormularioDespesa";
import ListaDespesas from "./ListaDespesas";
import { cn } from "@/lib/utils";
import { useAvisos } from "@/hooks/useAvisos";

interface DespesasCardProps {
  despesas: Despesa[];
  onAlterado: () => Promise<void>;
}

// o formulário fica num modal: na maior parte do tempo a pessoa só quer ver a lista
function DespesasCard({ despesas, onAlterado }: DespesasCardProps) {
  const [aberto, setAberto] = useState(false);
  const total = despesas.reduce((soma, d) => soma + d.valor, 0);
  const { mostrar } = useAvisos();

  async function handleCriada() {
    setAberto(false);
    mostrar("Despesa lançada.", "sucesso");
    await onAlterado();
  }

  return (
    <Secao
      titulo="Despesas"
      descricao={
        despesas.length > 0 ? `${despesas.length} no período · ${formatarMoeda(total)}` : "Aluguel, energia, material..."
      }
      acao={
        <Dialog open={aberto} onOpenChange={setAberto}>
          <DialogTrigger className={cn(buttonVariants(), "h-9 shrink-0 rounded-lg px-3")}>
            <Plus /> Nova despesa
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova despesa</DialogTitle>
              <DialogDescription>Entra no saldo do dia que você escolher.</DialogDescription>
            </DialogHeader>
            <FormularioDespesa onCriada={handleCriada} />
          </DialogContent>
        </Dialog>
      }
    >
      <ListaDespesas despesas={despesas} onRemovida={onAlterado} />
    </Secao>
  );
}

export default DespesasCard;