import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, firstValueFrom } from 'rxjs';
import { DetalheFolhaComponent } from './detalhe-folha.component';
import { FolhaPagamentoService } from '../../services/folha-pagamento.service';

describe('DetalheFolhaComponent', () => {
  let component: DetalheFolhaComponent;
  let fixture: ComponentFixture<DetalheFolhaComponent>;
  let service: FolhaPagamentoService;
  let folhaId: string;

  beforeEach(async () => {
    const serviceInstance = new FolhaPagamentoService();
    const folha = await firstValueFrom(serviceInstance.iniciar('Funcionário Teste'));
    folhaId = folha.id;

    await TestBed.configureTestingModule({
      imports: [DetalheFolhaComponent],
      providers: [
        provideRouter([]),
        { provide: FolhaPagamentoService, useValue: serviceInstance },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: folhaId })) }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DetalheFolhaComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(FolhaPagamentoService);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load folha on init', () => {
    expect(component.folha).toBeTruthy();
    expect(component.folha?.nomeFuncionario).toBe('Funcionário Teste');
    expect(component.folha?.status).toBe('aberta');
  });

  it('should calculate liquido zero with no items', () => {
    expect(component.liquido).toBe(0);
  });

  it('should calculate liquido correctly after adding items', async () => {
    await firstValueFrom(service.adicionarItem(folhaId, 'Salário', 'entrada', 3000));
    await firstValueFrom(service.adicionarItem(folhaId, 'INSS', 'desconto', 300));
    component['refreshFolha']();
    await fixture.whenStable();
    expect(component.liquido).toBe(2700);
  });

  it('should add item and update folha', async () => {
    component.formItem.setValue({ descricao: 'Salário', tipo: 'entrada', valor: 3000 });
    component.adicionarItem();
    await fixture.whenStable();
    expect(component.folha?.itens.length).toBe(1);
    expect(component.folha?.itens[0].descricao).toBe('Salário');
  });

  it('should reset form and hide after adding item', async () => {
    component.mostrarFormItem = true;
    component.formItem.setValue({ descricao: 'Salário', tipo: 'entrada', valor: 3000 });
    component.adicionarItem();
    await fixture.whenStable();
    expect(component.mostrarFormItem).toBe(false);
  });

  it('should not add item when form invalid', async () => {
    component.formItem.setValue({ descricao: 'X', tipo: 'entrada', valor: null });
    component.adicionarItem();
    await fixture.whenStable();
    expect(component.folha?.itens.length).toBe(0);
  });

  it('should iniciarEdicaoItem and populate form', async () => {
    const item = await firstValueFrom(service.adicionarItem(folhaId, 'Salário', 'entrada', 3000));
    component['refreshFolha']();
    await fixture.whenStable();
    const folhaItem = component.folha!.itens[0];
    component.iniciarEdicaoItem(folhaItem);
    expect(component.editandoItemId).toBe(folhaItem.id);
    expect(component.formEdicaoItem.value.descricao).toBe('Salário');
    expect(component.formEdicaoItem.value.valor).toBe(3000);
  });

  it('should cancelarEdicaoItem', () => {
    component.editandoItemId = 'algum-id';
    component.cancelarEdicaoItem();
    expect(component.editandoItemId).toBeNull();
  });

  it('should fechar folha', async () => {
    await firstValueFrom(service.adicionarItem(folhaId, 'Salário', 'entrada', 1000));
    component['refreshFolha']();
    await fixture.whenStable();
    component.fechar();
    await fixture.whenStable();
    expect(component.folha?.status).toBe('fechada');
    expect(component.erroFechar).toBeNull();
  });

  it('should set erroFechar when liquido <= 0', async () => {
    component.fechar();
    await fixture.whenStable();
    expect(component.erroFechar).toBe('Valor líquido deve ser maior que zero');
  });

  it('should reabrir folha', async () => {
    await firstValueFrom(service.adicionarItem(folhaId, 'Salário', 'entrada', 1000));
    await firstValueFrom(service.fechar(folhaId));
    component['refreshFolha']();
    await fixture.whenStable();
    component.reabrir();
    await fixture.whenStable();
    expect(component.folha?.status).toBe('aberta');
  });

  it('should remove item', async () => {
    const item = await firstValueFrom(service.adicionarItem(folhaId, 'Salário', 'entrada', 3000));
    component['refreshFolha']();
    await fixture.whenStable();
    component.removerItem(item.id);
    await fixture.whenStable();
    expect(component.folha?.itens.find(i => i.id === item.id)).toBeUndefined();
  });
});
