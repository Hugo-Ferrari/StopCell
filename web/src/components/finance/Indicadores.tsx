import {
  BanknoteArrowUp,
  Percent,
  ReceiptText,
  Timer,
  TrendingDown,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { PainelFinanceiro, ResumoFinanceiro } from "@/services/financeiroService";
import { formatarMoeda } from "@/utils/moeda";
import { formatarDias, variacaoPercentual } from "@/utils/financeiro";
import CardIndicador from "@/components/common/CardIndicador";
import { atraso } from "@/utils/animacao";
import Variacao from "./Variacao";

interface IndicadoresProps {
  resumo: ResumoFinanceiro;
  anterior: ResumoFinanceiro;
  tempoReparo: PainelFinanceiro["tempoReparo"];
}

interface Indicador {
  rotulo: string;
  valor: string;
  detalhe?: string;
  icone: LucideIcon;
  // classes do quadradinho do ícone
  corIcone: string;
  negativo?: boolean;
  variacao: ReactNode;
}

function margem(r: ResumoFinanceiro) {
  return r.totalReceitas > 0 ? (r.saldo / r.totalReceitas) * 100 : null;
}

function ticket(r: ResumoFinanceiro) {
  return r.quantidadeOsFinalizadas > 0 ? r.totalReceitas / r.quantidadeOsFinalizadas : 0;
}

const emPorcento = (v: number) => `${v.toFixed(0)}%`;
const emPontos = (v: number) => `${v.toFixed(1).replace(".", ",")} pts`;

// verde e vermelho só no que entrou e saiu, o resto fica neutro pra não virar arco-íris
const NEUTRO = "bg-muted text-muted-foreground";

function Indicadores({ resumo, anterior, tempoReparo }: IndicadoresProps) {
  const margemAtual = margem(resumo);
  const margemAnterior = margem(anterior);

  const itens: Indicador[] = [
    {
      rotulo: "Entrou",
      valor: formatarMoeda(resumo.totalReceitas),
      detalhe: `${resumo.quantidadeOsFinalizadas} O.S. finalizada${resumo.quantidadeOsFinalizadas === 1 ? "" : "s"}`,
      icone: BanknoteArrowUp,
      corIcone: "bg-success/12 text-success",
      variacao: <Variacao delta={variacaoPercentual(resumo.totalReceitas, anterior.totalReceitas)} formatar={emPorcento} />,
    },
    {
      rotulo: "Saiu",
      valor: formatarMoeda(resumo.totalDespesas),
      detalhe: `${resumo.quantidadeDespesas} despesa${resumo.quantidadeDespesas === 1 ? "" : "s"}`,
      icone: TrendingDown,
      corIcone: "bg-destructive/12 text-destructive",
      variacao: (
        <Variacao
          delta={variacaoPercentual(resumo.totalDespesas, anterior.totalDespesas)}
          formatar={emPorcento}
          subirEhBom={false}
        />
      ),
    },
    {
      rotulo: "Lucro",
      valor: formatarMoeda(resumo.saldo),
      detalhe: "entrou menos saiu",
      icone: Wallet,
      corIcone: "bg-primary/12 text-primary",
      negativo: resumo.saldo < 0,
      variacao: <Variacao delta={variacaoPercentual(resumo.saldo, anterior.saldo)} formatar={emPorcento} />,
    },
    {
      rotulo: "Margem",
      valor: margemAtual === null ? "—" : `${margemAtual.toFixed(0)}%`,
      detalhe: "do que entrou, sobrou",
      icone: Percent,
      corIcone: NEUTRO,
      variacao: (
        <Variacao
          delta={margemAtual !== null && margemAnterior !== null ? margemAtual - margemAnterior : null}
          formatar={emPontos}
        />
      ),
    },
    {
      rotulo: "Ticket médio",
      valor: formatarMoeda(ticket(resumo)),
      detalhe: "por O.S.",
      icone: ReceiptText,
      corIcone: NEUTRO,
      variacao: <Variacao delta={variacaoPercentual(ticket(resumo), ticket(anterior))} formatar={emPorcento} />,
    },
    {
      rotulo: "Tempo de reparo",
      valor: tempoReparo.atual === null ? "—" : formatarDias(tempoReparo.atual),
      detalhe: "da entrada até a entrega",
      icone: Timer,
      corIcone: NEUTRO,
      variacao: (
        <Variacao
          delta={tempoReparo.atual !== null && tempoReparo.anterior !== null ? tempoReparo.atual - tempoReparo.anterior : null}
          formatar={formatarDias}
          subirEhBom={false}
        />
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {itens.map((item, indice) => (
        <CardIndicador
          key={item.rotulo}
          rotulo={item.rotulo}
          valor={item.valor}
          detalhe={item.detalhe}
          icone={item.icone}
          corIcone={item.corIcone}
          negativo={item.negativo}
          rodape={item.variacao}
          style={atraso(indice)}
        />
      ))}
    </div>
  );
}

export default Indicadores;