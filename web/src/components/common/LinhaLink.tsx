import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface LinhaLinkProps {
  to: string;
  icone: ReactNode;
  titulo: ReactNode;
  subtitulo?: ReactNode;
  sobretitulo?: ReactNode;
  direita?: ReactNode;
  corIcone?: string;
  style?: CSSProperties;
}

function LinhaLink({
  to,
  icone,
  titulo,
  subtitulo,
  sobretitulo,
  direita,
  corIcone = "bg-muted text-muted-foreground group-hover:bg-primary/12 group-hover:text-primary",
  style,
}: LinhaLinkProps) {
  return (
    <Link
      to={to}
      style={style}
      className="surgir elevar group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 hover:border-primary/40 sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-4">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl transition-all duration-200 group-hover:scale-105",
            corIcone,
          )}
        >
          {icone}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          {sobretitulo && <span className="text-xs font-medium text-muted-foreground tabular-nums">{sobretitulo}</span>}
          <span className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
            {titulo}
          </span>
          {subtitulo && <span className="truncate text-sm text-muted-foreground">{subtitulo}</span>}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {direita}
        <ChevronRight className="size-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-foreground" />
      </div>
    </Link>
  );
}

export default LinhaLink;
