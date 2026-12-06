import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Opcao<T extends string> {
  valor: T;
  rotulo: string;
  icone?: LucideIcon;
}

interface SeletorSegmentadoProps<T extends string> {
  opcoes: Opcao<T>[];
  valor: T | null;
  onChange: (valor: T) => void;
  className?: string;
}

function SeletorSegmentado<T extends string>({ opcoes, valor, onChange, className }: SeletorSegmentadoProps<T>) {
  return (
    <div
      className={cn("grid rounded-2xl border border-border bg-card p-1", className)}
      style={{ gridTemplateColumns: `repeat(${opcoes.length}, minmax(0, 1fr))` }}
    >
      {opcoes.map((opcao) => {
        const Icone = opcao.icone;
        const ativo = valor === opcao.valor;
        return (
          <button
            key={opcao.valor}
            type="button"
            onClick={() => onChange(opcao.valor)}
            aria-pressed={ativo}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 sm:text-sm",
              ativo
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {Icone && <Icone className="size-4 shrink-0" />}
            {opcao.rotulo}
          </button>
        );
      })}
    </div>
  );
}

export default SeletorSegmentado;
