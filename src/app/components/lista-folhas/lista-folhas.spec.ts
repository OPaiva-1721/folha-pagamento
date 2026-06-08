import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { ListaFolhasComponent } from './lista-folhas.component';
import { FolhaPagamentoService } from '../../services/folha-pagamento.service';

describe('ListaFolhasComponent', () => {
  let component: ListaFolhasComponent;
  let fixture: ComponentFixture<ListaFolhasComponent>;
  let service: FolhaPagamentoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaFolhasComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(ListaFolhasComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(FolhaPagamentoService);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with empty list', () => {
    expect(component.folhas.length).toBe(0);
    expect(component.folhasFiltradas.length).toBe(0);
  });

  it('should list folhas after iniciarNova', async () => {
    component.form.setValue({ nomeFuncionario: 'João Silva' });
    component.iniciarNova();
    await fixture.whenStable();
    expect(component.folhas.length).toBe(1);
    expect(component.folhas[0].nomeFuncionario).toBe('João Silva');
  });

  it('should reset form and hide form after iniciarNova', async () => {
    component.mostrarForm = true;
    component.form.setValue({ nomeFuncionario: 'João Silva' });
    component.iniciarNova();
    await fixture.whenStable();
    expect(component.mostrarForm).toBe(false);
    expect(component.form.value.nomeFuncionario).toBeFalsy();
  });

  it('should not call service when form is invalid', () => {
    const spy = vi.spyOn(service, 'iniciar');
    component.form.setValue({ nomeFuncionario: 'AB' });
    component.iniciarNova();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should filter by status aberta', async () => {
    const folha1 = await firstValueFrom(service.iniciar('João'));
    const folha2 = await firstValueFrom(service.iniciar('Maria'));
    await firstValueFrom(service.adicionarItem(folha2.id, 'Salário', 'entrada', 1000));
    await firstValueFrom(service.fechar(folha2.id));
    await fixture.whenStable();
    component.onFiltroChange('aberta');
    expect(component.folhasFiltradas.every(f => f.status === 'aberta')).toBe(true);
    expect(component.folhasFiltradas.find(f => f.id === folha1.id)).toBeDefined();
  });

  it('should filter by status fechada', async () => {
    const folha = await firstValueFrom(service.iniciar('João'));
    await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
    await firstValueFrom(service.fechar(folha.id));
    await firstValueFrom(service.iniciar('Maria'));
    await fixture.whenStable();
    component.onFiltroChange('fechada');
    expect(component.folhasFiltradas.every(f => f.status === 'fechada')).toBe(true);
    expect(component.folhasFiltradas.length).toBe(1);
  });

  it('should show all folhas when filtro is todas', async () => {
    const folha = await firstValueFrom(service.iniciar('João'));
    await firstValueFrom(service.adicionarItem(folha.id, 'Salário', 'entrada', 1000));
    await firstValueFrom(service.fechar(folha.id));
    await firstValueFrom(service.iniciar('Maria'));
    await fixture.whenStable();
    component.onFiltroChange('todas');
    expect(component.folhasFiltradas.length).toBe(2);
  });

  it('should calculate liquido correctly', () => {
    const folha = {
      id: '1', nomeFuncionario: 'João', status: 'aberta' as const,
      itens: [
        { id: 'a', descricao: 'Salário', tipo: 'entrada' as const, valor: 3000 },
        { id: 'b', descricao: 'INSS', tipo: 'desconto' as const, valor: 300 }
      ]
    };
    expect(component.calcularLiquido(folha)).toBe(2700);
  });

  it('should remove folha', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const folha = await firstValueFrom(service.iniciar('João'));
    await fixture.whenStable();
    component.remover(folha.id);
    await fixture.whenStable();
    expect(component.folhas.find(f => f.id === folha.id)).toBeUndefined();
  });

  it('should not remove when confirm is cancelled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const folha = await firstValueFrom(service.iniciar('João'));
    await fixture.whenStable();
    component.remover(folha.id);
    await fixture.whenStable();
    expect(component.folhas.find(f => f.id === folha.id)).toBeDefined();
  });

  it('should iniciarEdicao and set editandoId', async () => {
    const folha = await firstValueFrom(service.iniciar('João'));
    await fixture.whenStable();
    component.iniciarEdicao(folha);
    expect(component.editandoId).toBe(folha.id);
    expect(component.formEdicao.value.nomeFuncionario).toBe('João');
  });

  it('should cancelarEdicao and clear editandoId', () => {
    component.editandoId = 'algum-id';
    component.cancelarEdicao();
    expect(component.editandoId).toBeNull();
  });
});
