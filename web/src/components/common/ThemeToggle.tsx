import { Moon, Sun } from "lucide-react";
import type { Tema } from "@/context/temaContext";
import { useTema } from "@/hooks/useTema";

const opcoes = [
  { valor: "claro", Icone: Sun },
  { valor: "escuro", Icone: Moon },
] satisfies { valor: Tema; Icone: typeof Sun }[];

export default function ThemeToggle({ compacto = false }: { compacto?: boolean }) {
  const { tema, definirTema } = useTema();
  const proximoTema = tema === "claro" ? "escuro" : "claro";

  return (
    <button
      type="button"
      onClick={() => definirTema(proximoTema)}
      aria-label={`Mudar para o tema ${proximoTema}`}
      title={`Mudar para o tema ${proximoTema}`}
      className={`group flex shrink-0 items-center rounded-full border border-border bg-card ${
        compacto ? "gap-0.5 p-0.5" : "gap-1 p-1 shadow-lg"
      }`}
    >
      {opcoes.map(({ valor, Icone }) => (
        <span
          key={valor}
          className={`flex items-center justify-center rounded-full transition-colors ${compacto ? "size-7" : "size-8"} ${
            tema === valor
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground group-hover:text-foreground"
          }`}
        >
          <Icone className={compacto ? "size-3.5" : "size-4"} />
        </span>
      ))}
    </button>
  );
}
