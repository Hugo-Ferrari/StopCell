import type { ReactNode } from "react";

interface CabecalhoPaginaProps {
  descricao: ReactNode;
  children?: ReactNode;
}

function CabecalhoPagina({ descricao, children }: CabecalhoPaginaProps) {
  return (
    <header className="surgir mb-2 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <p className="text-sm text-muted-foreground tabular-nums">{descricao}</p>
      {children && <div className="flex flex-col gap-2 sm:flex-row sm:items-center">{children}</div>}
    </header>
  );
}

export default CabecalhoPagina;
