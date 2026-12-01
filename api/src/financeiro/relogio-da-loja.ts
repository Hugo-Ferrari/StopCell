export const FUSO_DA_LOJA = 'America/Sao_Paulo';

const CALENDARIO_DA_LOJA = new Intl.DateTimeFormat('en-US', {
  timeZone: FUSO_DA_LOJA,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23',
});

export type PartesDaData = {
  ano: number;
  mes: number;
  dia: number;
  hora: number;
  minuto: number;
  segundo: number;
};

export function partesNaLoja(data: Date): PartesDaData {
  const partes = CALENDARIO_DA_LOJA.formatToParts(data);
  const valor = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((p) => p.type === tipo)?.value);

  return {
    ano: valor('year'),
    mes: valor('month'),
    dia: valor('day'),
    hora: valor('hour'),
    minuto: valor('minute'),
    segundo: valor('second'),
  };
}

function deslocamentoDaLoja(instante: number): number {
  const p = partesNaLoja(new Date(instante));
  const comoUtc = Date.UTC(p.ano, p.mes - 1, p.dia, p.hora, p.minuto, p.segundo);
  return comoUtc - (instante - (((instante % 1000) + 1000) % 1000));
}

export function dataNaLoja(
  ano: number,
  mes: number,
  dia: number,
  hora = 0,
  minuto = 0,
  segundo = 0,
  ms = 0,
): Date {
  const relogio = Date.UTC(ano, mes - 1, dia, hora, minuto, segundo, ms);
  const palpite = relogio - deslocamentoDaLoja(relogio);
  return new Date(relogio - deslocamentoDaLoja(palpite));
}

export function isoDiaNaLoja(data: Date): string {
  const { ano, mes, dia } = partesNaLoja(data);
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function isoMesNaLoja(data: Date): string {
  const { ano, mes } = partesNaLoja(data);
  return `${ano}-${String(mes).padStart(2, '0')}`;
}
