// Presentes do site (contrato 41, campos `presentes` e `calendario` de /api/app/inicio): barra de presentes no
// carrinho, convite do indique e ganhe no produto e calendário de Natal. Mesma conta do site
// (loja/src/lib/presentes-regra.ts). Nada sorteado: o valor é certo e está escrito na tela.

export type FaixaPresente = { aPartirDe: number; valor: number };

export type Presentes = {
  /** Vazia = barra desligada. */
  barra: FaixaPresente[];
  /** 0 = indique e ganhe desligado. */
  indicacaoAte: number;
  validadeDias: number;
  minimoProximaCompra: number;
  arrependimentoDias: number;
};

export type PortaCalendario = {
  data: string;
  titulo: string;
  texto?: string;
  link: string;
  imagem?: string;
  estado: 'fechada' | 'hoje' | 'encerrada';
  numero: number;
};

export type CalendarioApp = { titulo: string; hoje: string; portas: PortaCalendario[] };

export const PRESENTES_DESLIGADOS: Presentes = {
  barra: [],
  indicacaoAte: 0,
  validadeDias: 60,
  minimoProximaCompra: 300,
  arrependimentoDias: 7,
};

const centavos = (v: number) => Math.round(v * 100) / 100;

/** Presente já garantido, o próximo e quanto falta, e o progresso de 0 a 1 até o maior. */
export function situacaoBarra(totalProdutos: number, faixas: FaixaPresente[]) {
  const total = Math.max(0, totalProdutos);
  const topo = faixas.at(-1)?.aPartirDe ?? 0;
  const ganho = faixas.filter((f) => total + 0.005 >= f.aPartirDe).at(-1);
  const seguinte = faixas.find((f) => total + 0.005 < f.aPartirDe);
  return {
    ganho,
    proximo: seguinte && { ...seguinte, falta: centavos(seguinte.aPartirDe - total) },
    progresso: topo > 0 ? Math.min(1, total / topo) : 0,
  };
}

/** 19/12 */
export const dataCurta = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
