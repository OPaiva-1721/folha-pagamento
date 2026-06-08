import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { FolhaPagamentoService } from './folha-pagamento.service';

describe('FolhaPagamentoService', () => {
  let service: FolhaPagamentoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FolhaPagamentoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('iniciar', () => {
    it('should create a folha with status aberta and empty itens', async () => {
      const folha = await firstValueFrom(service.iniciar('João Silva'));
      expect(folha.nomeFuncionario).toBe('João Silva');
      expect(folha.status).toBe('aberta');
      expect(folha.itens.length).toBe(0);
      expect(folha.id).toBeTruthy();
    });

    it('should emit updated list after creating', async () => {
      await firstValueFrom(service.iniciar('Maria'));
      const folhas = await firstValueFrom(service.listar());
      expect(folhas.length).toBe(1);
    });
  });

  describe('editar', () => {
    it('should update nome do funcionario', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      const atualizada = await firstValueFrom(service.editar(folha.id, 'João Atualizado'));
      expect(atualizada.nomeFuncionario).toBe('João Atualizado');
    });

    it('should throw error when folha is fechada', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
      await firstValueFrom(service.fechar(folha.id));
      await expect(firstValueFrom(service.editar(folha.id, 'Novo Nome'))).rejects.toThrow('Folha fechada');
    });

    it('should throw error when folha not found', async () => {
      await expect(firstValueFrom(service.editar('inexistente', 'Nome'))).rejects.toThrow('Folha não encontrada');
    });
  });

  describe('remover', () => {
    it('should remove folha from list', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await firstValueFrom(service.remover(folha.id));
      const folhas = await firstValueFrom(service.listar());
      expect(folhas.find(f => f.id === folha.id)).toBeUndefined();
    });
  });

  describe('adicionarItem', () => {
    it('should add item to folha', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      const item = await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 3000));
      expect(item.descricao).toBe('Salário');
      expect(item.tipo).toBe('entrada');
      expect(item.valor).toBe(3000);
    });

    it('should throw error when folha is fechada', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
      await firstValueFrom(service.fechar(folha.id));
      await expect(firstValueFrom(service.adicionarItem(folha.id, 'Novo', 'entrada', 500))).rejects.toThrow('Folha fechada');
    });
  });

  describe('editarItem', () => {
    it('should update item fields', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      const item = await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 3000));
      const atualizado = await firstValueFrom(service.editarItem(folha.id, item.id, 'Salário Base', 'desconto', 500));
      expect(atualizado.descricao).toBe('Salário Base');
      expect(atualizado.tipo).toBe('desconto');
      expect(atualizado.valor).toBe(500);
    });

    it('should throw error when item not found', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await expect(firstValueFrom(service.editarItem(folha.id, 'inexistente', 'X', 'entrada', 1))).rejects.toThrow('Item não encontrado');
    });

    it('should throw error when folha is fechada', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      const item = await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
      await firstValueFrom(service.fechar(folha.id));
      await expect(firstValueFrom(service.editarItem(folha.id, item.id, 'X', 'entrada', 1))).rejects.toThrow('Folha fechada');
    });
  });

  describe('removerItem', () => {
    it('should remove item from folha', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      const item = await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 3000));
      await firstValueFrom(service.removerItem(folha.id, item.id));
      const atualizada = await firstValueFrom(service.buscarPorId(folha.id));
      expect(atualizada.itens.find(i => i.id === item.id)).toBeUndefined();
    });

    it('should throw error when folha is fechada', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      const item = await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
      await firstValueFrom(service.fechar(folha.id));
      await expect(firstValueFrom(service.removerItem(folha.id, item.id))).rejects.toThrow('Folha fechada');
    });
  });

  describe('fechar', () => {
    it('should close folha when liquido > 0', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 3000));
      const fechada = await firstValueFrom(service.fechar(folha.id));
      expect(fechada.status).toBe('fechada');
    });

    it('should throw error when no items', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await expect(firstValueFrom(service.fechar(folha.id))).rejects.toThrow('Valor líquido deve ser maior que zero');
    });

    it('should throw error when descontos >= entradas', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
      await firstValueFrom(service.adicionarItem(folha.id, 'Desconto', 'desconto', 1000));
      await expect(firstValueFrom(service.fechar(folha.id))).rejects.toThrow('Valor líquido deve ser maior que zero');
    });
  });

  describe('reabrir', () => {
    it('should reopen a closed folha', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
      await firstValueFrom(service.fechar(folha.id));
      const reaberta = await firstValueFrom(service.reabrir(folha.id));
      expect(reaberta.status).toBe('aberta');
    });
  });

  describe('buscarPorId', () => {
    it('should return folha by id', async () => {
      const folha = await firstValueFrom(service.iniciar('João'));
      const encontrada = await firstValueFrom(service.buscarPorId(folha.id));
      expect(encontrada.id).toBe(folha.id);
    });

    it('should throw error when not found', async () => {
      await expect(firstValueFrom(service.buscarPorId('inexistente'))).rejects.toThrow('Folha não encontrada');
    });
  });
});
