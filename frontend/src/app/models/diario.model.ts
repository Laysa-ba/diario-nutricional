export interface Alimento {
  id: number;
  nome: string;
  categoria: string;
  favorito: boolean;
  calorias100g: number;
  proteinas100g: number;
  carboidratos100g: number;
  gorduras100g: number;
  fibras100g?: number | null;
  porcaoUsualNome?: string | null;
  porcaoUsualGramas?: number | null;
  observacao?: string | null;
}

export interface ItemRefeicao {
  id: number;
  refeicaoId: number;
  alimentoId: number;
  alimento?: Alimento;
  pesoGramas: number;
}

export interface Refeicao {
  id: number;
  data: string; // formato "YYYY-MM-DD"
  nome: string;
  ehExtra: boolean;
  ordem: number;
  itens: ItemRefeicao[];
}

export interface PreferenciaUsuario {
  id: number;
  metaCalorias: number;
  modoMacros: 'gramas' | 'porcentagem';
  metaProteinas: number;
  metaCarboidratos: number;
  metaGorduras: number;
  refeicoesPadrao: string;
}

export interface HistoricoDia {
  data: string;
  calorias: number;
  proteinas: number;
  carboidratos: number;
  gorduras: number;
  temRegistros: boolean;
}

export interface HistoricoResposta {
  metaCalorias: number;
  dias: HistoricoDia[];
  mediaCalorias: number;
  mediaProteinas: number;
  mediaCarboidratos: number;
  mediaGorduras: number;
  diasComRegistro: number;
}

export const CATEGORIAS_ALIMENTO = [
  'Proteínas',
  'Carboidratos',
  'Frutas e Vegetais',
  'Laticínios',
  'Lanches e Bebidas',
  'Outros'
] as const;

export const REFEICOES_DISPONIVEIS = [
  'Café da Manhã',
  'Almoço',
  'Lanche',
  'Jantar',
  'Lanche da Tarde',
  'Ceia'
] as const;
