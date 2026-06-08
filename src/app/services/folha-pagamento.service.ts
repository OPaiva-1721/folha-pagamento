import { Injectable } from '@angular/core';
// BehaviorSubject: armazena o valor atual e emite para novos subscribers (como um estado global)
// Observable: tipo que representa um fluxo de dados assíncrono (equivalente a uma Promise, mas mais poderoso)
// of: cria um Observable que emite um valor imediatamente e completa (simula resposta de API)
// throwError: cria um Observable que emite um erro (simula erro de API)
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { FolhaPagamento } from '../models/folha-pagamento.model';
import { ItemFolha, TipoItem } from '../models/item-folha.model';

// @Injectable diz ao Angular que essa classe pode ser injetada em componentes
// providedIn: 'root' significa que existe uma única instância para toda a aplicação (singleton)
@Injectable({ providedIn: 'root' })
export class FolhaPagamentoService {

  // Array privado que funciona como nosso "banco de dados" em memória
  private folhas: FolhaPagamento[] = [];

  // BehaviorSubject é o "estado" da lista — qualquer componente que se inscrever
  // recebe a lista atualizada automaticamente sempre que ela mudar
  private folhas$ = new BehaviorSubject<FolhaPagamento[]>([]);

  // Retorna um Observable da lista de folhas
  // .asObservable() impede que componentes externos modifiquem o BehaviorSubject diretamente
  listar(): Observable<FolhaPagamento[]> {
    return this.folhas$.asObservable();
  }

  // Busca uma folha pelo id
  // Retorna cópia com spread (...) para não expor a referência original
  buscarPorId(id: string): Observable<FolhaPagamento> {
    const folha = this.folhas.find(f => f.id === id);
    if (!folha) return throwError(() => new Error('Folha não encontrada'));
    return of({ ...folha, itens: [...folha.itens] });
  }

  // Cria uma nova folha com status 'aberta' e lista de itens vazia
  // crypto.randomUUID() gera um ID único automaticamente (nativo do browser)
  iniciar(nomeFuncionario: string): Observable<FolhaPagamento> {
    const nova: FolhaPagamento = {
      id: crypto.randomUUID(),
      nomeFuncionario,
      status: 'aberta',
      itens: []
    };
    this.folhas.push(nova);
    // .next() atualiza o BehaviorSubject com a nova lista — todos os subscribers são notificados
    // spread [...this.folhas] cria uma nova referência de array para o Angular detectar a mudança
    this.folhas$.next([...this.folhas]);
    return of(nova);
  }

  // Edita o nome do funcionário de uma folha
  // Bloqueia a edição se a folha estiver fechada (regra de negócio do enunciado)
  editar(id: string, nomeFuncionario: string): Observable<FolhaPagamento> {
    const folha = this.folhas.find(f => f.id === id);
    if (!folha) return throwError(() => new Error('Folha não encontrada'));
    if (folha.status === 'fechada') return throwError(() => new Error('Folha fechada'));
    folha.nomeFuncionario = nomeFuncionario;
    this.folhas$.next([...this.folhas]);
    return of({ ...folha });
  }

  // Remove a folha da lista filtrando pelo id
  // Observable<void> porque não há dado para retornar, só confirmação
  remover(id: string): Observable<void> {
    this.folhas = this.folhas.filter(f => f.id !== id);
    this.folhas$.next([...this.folhas]);
    return of(void 0);
  }

  // Adiciona um item à folha, respeitando a regra de folha fechada
  adicionarItem(folhaId: string, descricao: string, tipo: TipoItem, valor: number): Observable<ItemFolha> {
    const folha = this.folhas.find(f => f.id === folhaId);
    if (!folha) return throwError(() => new Error('Folha não encontrada'));
    if (folha.status === 'fechada') return throwError(() => new Error('Folha fechada'));
    const item: ItemFolha = { id: crypto.randomUUID(), descricao, tipo, valor };
    folha.itens.push(item);
    this.folhas$.next([...this.folhas]);
    return of({ ...item });
  }

  // Edita descrição, tipo e valor de um item existente
  // Valida folha e item antes de modificar
  editarItem(folhaId: string, itemId: string, descricao: string, tipo: TipoItem, valor: number): Observable<ItemFolha> {
    const folha = this.folhas.find(f => f.id === folhaId);
    if (!folha) return throwError(() => new Error('Folha não encontrada'));
    if (folha.status === 'fechada') return throwError(() => new Error('Folha fechada'));
    const item = folha.itens.find(i => i.id === itemId);
    if (!item) return throwError(() => new Error('Item não encontrado'));
    item.descricao = descricao;
    item.tipo = tipo;
    item.valor = valor;
    this.folhas$.next([...this.folhas]);
    return of({ ...item });
  }

  // Remove um item da folha filtrando pelo id
  removerItem(folhaId: string, itemId: string): Observable<void> {
    const folha = this.folhas.find(f => f.id === folhaId);
    if (!folha) return throwError(() => new Error('Folha não encontrada'));
    if (folha.status === 'fechada') return throwError(() => new Error('Folha fechada'));
    folha.itens = folha.itens.filter(i => i.id !== itemId);
    this.folhas$.next([...this.folhas]);
    return of(void 0);
  }

  // Fecha a folha — só permite se o valor líquido (entradas - descontos) for maior que zero
  // reduce percorre os itens somando entradas e subtraindo descontos
  fechar(id: string): Observable<FolhaPagamento> {
    const folha = this.folhas.find(f => f.id === id);
    if (!folha) return throwError(() => new Error('Folha não encontrada'));
    const total = folha.itens.reduce((acc, i) => i.tipo === 'entrada' ? acc + i.valor : acc - i.valor, 0);
    if (total <= 0) return throwError(() => new Error('Valor líquido deve ser maior que zero'));
    folha.status = 'fechada';
    this.folhas$.next([...this.folhas]);
    return of({ ...folha });
  }

  // Reabre uma folha fechada, voltando o status para 'aberta'
  reabrir(id: string): Observable<FolhaPagamento> {
    const folha = this.folhas.find(f => f.id === id);
    if (!folha) return throwError(() => new Error('Folha não encontrada'));
    folha.status = 'aberta';
    this.folhas$.next([...this.folhas]);
    return of({ ...folha });
  }
}