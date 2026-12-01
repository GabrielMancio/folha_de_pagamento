export type TipoColaborador = string;

export interface DadosColaborador {
  matricula: string;
  nome: string;
  tipo: TipoColaborador;
  salarioBase: number;
  vendas?: number;
  percentualComissao?: number;
  quantidadeProduzida?: number;
  valorPorUnidade?: number;
  [campo: string]: unknown;
}

export interface ResultadoRemuneracao {
  adicional: number;
  salarioFinal: number;
}

export class ErroValidacao extends Error {
  readonly status = 400;
  constructor(message: string) { super(message); this.name = 'ErroValidacao'; }
}

const arredondarCentavos = (valor: number): number => Math.floor((valor + Number.EPSILON) * 100 + 0.5) / 100;

export interface CalculadoraRemuneracao {
  validar(dados: DadosColaborador): void;
  calcularAdicional(dados: DadosColaborador): number;
}

const calculadoras = new Map<string, CalculadoraRemuneracao>();
export function registrarCalculadora(tipo: string, calculadora: CalculadoraRemuneracao): () => void {
  if (calculadoras.has(tipo)) throw new ErroValidacao(`Já existe calculadora registrada para ${tipo}.`);
  calculadoras.set(tipo, calculadora);
  return () => { calculadoras.delete(tipo); };
}

function exigirNumero(nome: string, valor: unknown, minimo = 0): number {
  if (valor === undefined || valor === null || valor === '') throw new ErroValidacao(`${nome} é obrigatório.`);
  const numero = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isFinite(numero)) throw new ErroValidacao(`${nome} deve ser numérico.`);
  if (numero < minimo) throw new ErroValidacao(`${nome} não pode ser negativo.`);
  return numero;
}

const calcularPadrao: CalculadoraRemuneracao = { validar: () => undefined, calcularAdicional: () => 0 };
const calcularComissao: CalculadoraRemuneracao = {
  validar: (dados) => { exigirNumero('Valor das vendas', dados.vendas); exigirNumero('Percentual de comissão', dados.percentualComissao); },
  calcularAdicional: (dados) => exigirNumero('Valor das vendas', dados.vendas) * exigirNumero('Percentual de comissão', dados.percentualComissao) / 100,
};
const calcularProducao: CalculadoraRemuneracao = {
  validar: (dados) => { exigirNumero('Reparos concluídos', dados.quantidadeProduzida); exigirNumero('Valor por reparo', dados.valorPorUnidade); },
  calcularAdicional: (dados) => exigirNumero('Reparos concluídos', dados.quantidadeProduzida) * exigirNumero('Valor por reparo', dados.valorPorUnidade),
};
calculadoras.set('PADRAO', calcularPadrao);
calculadoras.set('COMISSIONADO', calcularComissao);
calculadoras.set('PRODUCAO', calcularProducao);

export function validarColaborador(dados: DadosColaborador): DadosColaborador {
  if (!dados.matricula?.trim()) throw new ErroValidacao('Matrícula é obrigatória.');
  if (!dados.nome?.trim()) throw new ErroValidacao('Nome é obrigatório.');
  if (typeof dados.tipo !== 'string' || !calculadoras.has(dados.tipo)) throw new ErroValidacao('Tipo de colaborador inválido.');
  const salarioBase = exigirNumero('Salário base', dados.salarioBase);
  const normalizados = { ...dados, matricula: dados.matricula.trim(), nome: dados.nome.trim(), salarioBase };
  calculadoras.get(dados.tipo)!.validar(normalizados);
  return normalizados;
}

export function calcularRemuneracao(dadosEntrada: DadosColaborador): ResultadoRemuneracao {
  const dados = validarColaborador(dadosEntrada);
  const adicionalCalculado = calculadoras.get(dados.tipo)!.calcularAdicional(dados);
  if (!Number.isFinite(adicionalCalculado) || adicionalCalculado < 0) throw new ErroValidacao('O adicional calculado deve ser um valor válido não negativo.');
  let adicional = adicionalCalculado;
  adicional = arredondarCentavos(adicional);
  return { adicional, salarioFinal: arredondarCentavos(dados.salarioBase + adicional) };
}
