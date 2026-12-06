import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SecaoProps {
  titulo: string;
  descricao?: ReactNode;
  acao?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

function Secao({ titulo, descricao, acao, children, className, style }: SecaoProps) {
  return (
    <section
      style={style}
      className={cn("surgir flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 md:p-6", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold">{titulo}</h2>
          {descricao && <p className="text-sm text-muted-foreground tabular-nums">{descricao}</p>}
        </div>
        {acao}
      </div>
      {children}
    </section>
  );
}

export default Secao;
