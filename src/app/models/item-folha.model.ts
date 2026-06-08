export type TipoItem = 'entrada' | 'desconto';

export interface ItemFolha {
  id: string;
  descricao: string;
  tipo: TipoItem;
  valor: number;
}