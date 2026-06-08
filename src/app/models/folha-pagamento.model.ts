import { ItemFolha } from './item-folha.model';

export type StatusFolha = 'aberta' | 'fechada';

export interface FolhaPagamento {
  id: string;
  nomeFuncionario: string;
  status: StatusFolha;
  itens: ItemFolha[];
}