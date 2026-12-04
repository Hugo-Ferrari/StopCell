import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardIndicadorProps {
  rotulo: string;
  valor: ReactNode;
  icone: LucideIcon;
  detalhe?: string;
  corIcone?: string;
  rodape?: ReactNode;
  negativo?: boolean;
  ativo?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}

function CardIndicador({
  rotulo,
  valor,
  icone: Icone,
  detalhe,
  corIcone = "bg-muted text-muted-foreground",
  rodape,
  negativo,
  ativo,
  onClick,
  style,
}: CardIndicadorProps) {
  const conteudo = (
    <>
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110",
            corIcone,
          )}
        >
          <Icone className="size-[18px]" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium leading-tight">{rotulo}</p>
          {detalhe && <p className="truncate text-[11px] text-muted-foreground">{detalhe}</p>}
        </div>
      </div>

      <span
        className={cn("text-xl font-semibold tracking-tight tabular-nums xl:text-[22px]", negativo && "text-destructive")}
      >
        {valor}
      </span>

      {rodape && <div className="mt-auto">{rodape}</div>}
    </>
  );

  const classes = cn(
    "surgir group flex flex-col gap-3 rounded-2xl border bg-card p-4 text-left",
    ativo ? "border-primary ring-1 ring-primary/30" : "border-border",
  );

  if (!onClick) {
    return (
      <div className={classes} style={style}>
        {conteudo}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      style={style}
      className={cn(classes, "elevar cursor-pointer", !ativo && "hover:border-primary/40")}
    >
      {conteudo}
    </button>
  );
}

export default CardIndicador;
