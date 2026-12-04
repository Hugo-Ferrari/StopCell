import { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";
import StoreCard from "@/components/settings/StoreCard";
import StoreForm from "@/components/settings/StoreForm";
import Alert from "@/components/common/Alert";
import TelaSemDados from "@/components/common/TelaSemDados";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { mensagemDeErro } from "@/utils/apiError";
import {
  buscarPerfilEmpresa,
  atualizarPerfilEmpresa,
  type EmpresaDTO,
  type UpdateEmpresaDTO,
} from "@/services/enterpriseService";

export default function StoreSettings() {
  const [store, setStore] = useState<EmpresaDTO>({
    cnpj: "",
    nomeFantasia: "",
    razaoSocial: "",
    telefone: "",
    endereco: "",
  });
  const [carregandoInicial, setCarregandoInicial] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [editando, setEditando] = useState(false);
  const [sucesso, setSucesso] = useState("");
  const [erroCarregar, setErroCarregar] = useState("");

  useEffect(() => {
    async function carregarDados() {
      try {
        const dados = await buscarPerfilEmpresa();
        if (dados) {
          setStore(dados);
        }
      } catch (error) {
        setErroCarregar(mensagemDeErro(error, "Não foi possível carregar os dados da loja. Recarregue a página."));
      } finally {
        setCarregandoInicial(false);
      }
    }

    carregarDados();
  }, []);

  async function handleSalvar(novosDados: UpdateEmpresaDTO) {
    setSalvando(true);
    try {
      const atualizado = await atualizarPerfilEmpresa(novosDados);
      setStore(atualizado || { ...store, ...novosDados });
      setEditando(false);
      setSucesso("Dados da loja atualizados com sucesso!");
    } finally {
      setSalvando(false);
    }
  }

  if (carregandoInicial) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <Skeleton className="h-[88px] rounded-2xl" />
        <Skeleton className="h-[220px] rounded-2xl" />
      </div>
    );
  }

  if (erroCarregar) {
    return (
      <>
        <Alert mensagem={erroCarregar} />
        <TelaSemDados
          titulo="Não foi possível carregar os dados da loja"
          descricao="Recarregue a página para tentar de novo."
          acao={
            <Button onClick={() => window.location.reload()} className="h-10 rounded-xl px-5">
              <RotateCw className="size-4" /> Recarregar a página
            </Button>
          }
        />
      </>
    );
  }

  return (
    <div className="surgir mx-auto flex max-w-5xl flex-col gap-4 pb-10">
      {editando ? (
        <StoreForm
          initialData={store}
          onSave={handleSalvar}
          loading={salvando}
          onCancelar={() => setEditando(false)}
        />
      ) : (
        <>
          <Alert mensagem={sucesso} tipo="sucesso" />
          <StoreCard
            store={store}
            onEditar={() => {
              setSucesso("");
              setEditando(true);
            }}
          />
        </>
      )}
    </div>
  );
}

