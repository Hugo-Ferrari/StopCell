import { Store, User, Users } from "lucide-react";
import CabecalhoPagina from "@/components/common/CabecalhoPagina";
import SettingCard from "@/components/settings/SettingCard";
import { useUsuario } from "@/hooks/useUsuario";
import { atraso } from "@/utils/animacao";
import { PERMISSOES } from "@/utils/permissoes";

export function Settings() {
  const { ehDono, pode } = useUsuario();

  const cards = [
    pode(PERMISSOES.LOJA_EDITAR) && {
      title: "Dados da Loja",
      description: "Informações da sua loja, contato, logo e endereço.",
      icon: Store,
      to: "/configuracoes/loja",
    },
    ehDono && {
      title: "Usuários e Permissões",
      description: "Cadastre funcionários e defina o que cada um pode acessar.",
      icon: Users,
      to: "/configuracoes/usuarios",
    },
    {
      title: "Meu Perfil",
      description: "Gerencie seus dados pessoais, login, e-mail e cargo.",
      icon: User,
      to: "/configuracoes/perfil",
    },
  ].filter((card) => card !== false);

  return (
    <div className="flex w-full flex-col gap-4">
      <CabecalhoPagina descricao="Gerencie as configurações da sua conta e da loja" />

      <div className="flex w-full flex-col gap-3">
        {cards.map((card, indice) => (
          <SettingCard key={card.to} {...card} style={atraso(indice)} />
        ))}
      </div>
    </div>
  );
}

export default Settings;
