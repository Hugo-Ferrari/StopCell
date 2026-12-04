import { useState } from "react";
import { User, UserPlus } from "lucide-react";
import type { criarClienteDto } from "@/services/customerService";
import { useAvisos } from "@/hooks/useAvisos";
import CabecalhoPagina from "@/components/common/CabecalhoPagina";
import SeletorSegmentado from "@/components/common/SeletorSegmentado";

// Importando os componentes menores lá da pasta steps
import ExistingCustomer from "@/components/orders/steps/ExistingCustomer";
import NewCustomer from "@/components/orders/steps/NewCustomer";

type AbaCliente = "existente" | "novo";

const ABAS = [
  { valor: "existente" as const, rotulo: "Cliente já cadastrado", icone: User },
  { valor: "novo" as const, rotulo: "Cadastrar novo cliente", icone: UserPlus },
];

export default function NewServiceOrder() {
  const [abaAtiva, setAbaAtiva] = useState<AbaCliente>("existente");

  // O pai guarda quem é o cliente selecionado para repassar aos filhos
  const [clienteSelecionado, setClienteSelecionado] = useState<criarClienteDto>({
    nmCompleto: "", cpf: "", telefone: "", email: "", endereco: "", aparelhos: []
  });

  // Notificações centrais
  const { mostrar: mostrarToast } = useAvisos();

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-4">
      <CabecalhoPagina
        descricao={
          abaAtiva === "existente"
            ? "Busque o cliente pelo CPF, escolha o aparelho e abra a O.S."
            : "Primeira vez na loja? Cadastre o cliente e siga para a O.S."
        }
      />

      <SeletorSegmentado
        opcoes={ABAS}
        valor={abaAtiva}
        onChange={setAbaAtiva}
        className="surgir [&>button]:py-3"
      />

      <div key={abaAtiva} className="surgir flex flex-col gap-4">
        {abaAtiva === "existente" && (
          <ExistingCustomer
            mostrarToast={mostrarToast}
            clienteSelecionado={clienteSelecionado}
            setClienteSelecionado={setClienteSelecionado}
          />
        )}

        {abaAtiva === "novo" && (
          <NewCustomer
            mostrarToast={mostrarToast}
            setAbaAtiva={setAbaAtiva}
            setClienteSelecionado={setClienteSelecionado}
          />
        )}
      </div>
    </div>
  );
}
