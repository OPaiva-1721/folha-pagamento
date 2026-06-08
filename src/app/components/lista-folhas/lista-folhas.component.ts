import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { FolhaPagamentoService } from '../../services/folha-pagamento.service';
import { FolhaPagamento } from '../../models/folha-pagamento.model';

@Component({
  selector: 'app-lista-folhas',
  standalone: true,
  // imports: módulos que esse componente usa no template
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lista-folhas.component.html',
  styleUrl: './lista-folhas.css'
})
export class ListaFolhasComponent implements OnInit, OnDestroy {

  // Lista completa vinda do service
  folhas: FolhaPagamento[] = [];

  // Lista filtrada exibida na tela
  folhasFiltradas: FolhaPagamento[] = [];

  // Filtro de status selecionado: 'todas', 'aberta' ou 'fechada'
  filtroStatus: string = 'todas';

  // Formulário reativo para criar nova folha
  form: FormGroup;

  // Controla exibição do formulário de nova folha
  mostrarForm: boolean = false;

  // Controla qual folha está sendo editada (null = nenhuma)
  editandoId: string | null = null;
  formEdicao: FormGroup;

  // Subject usado para cancelar subscriptions quando o componente é destruído
  // Evita memory leak — equivalente ao cleanup do useEffect no React
  private destroy$ = new Subject<void>();

  constructor(
    private service: FolhaPagamentoService,
    private router: Router,
    private fb: FormBuilder
  ) {
    // Inicializa o formulário de criação com validações
    this.form = this.fb.group({
      nomeFuncionario: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]]
    });

    // Inicializa o formulário de edição com as mesmas validações
    this.formEdicao = this.fb.group({
      nomeFuncionario: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]]
    });
  }

  ngOnInit(): void {
    // Se inscreve na lista de folhas — equivalente ao useEffect com subscribe
    // takeUntil(this.destroy$) cancela automaticamente quando o componente é destruído
    this.service.listar()
      .pipe(takeUntil(this.destroy$))
      .subscribe(folhas => {
        this.folhas = folhas;
        this.aplicarFiltro();
      });
  }

  // Cancelamento de todas as subscriptions ao destruir o componente
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Filtra a lista conforme o status selecionado
  aplicarFiltro(): void {
    if (this.filtroStatus === 'todas') {
      this.folhasFiltradas = [...this.folhas];
    } else {
      this.folhasFiltradas = this.folhas.filter(f => f.status === this.filtroStatus);
    }
  }

  onFiltroChange(status: string): void {
    this.filtroStatus = status;
    this.aplicarFiltro();
  }

  // Calcula o valor líquido de uma folha (entradas - descontos)
  calcularLiquido(folha: FolhaPagamento): number {
    return folha.itens.reduce((acc, i) => i.tipo === 'entrada' ? acc + i.valor : acc - i.valor, 0);
  }

  iniciarNova(): void {
    if (this.form.invalid) return;
    const { nomeFuncionario } = this.form.value;
    this.service.iniciar(nomeFuncionario).subscribe(() => {
      this.form.reset();
      this.mostrarForm = false;
    });
  }

  iniciarEdicao(folha: FolhaPagamento): void {
    this.editandoId = folha.id;
    // Preenche o formulário de edição com o valor atual
    this.formEdicao.patchValue({ nomeFuncionario: folha.nomeFuncionario });
  }

  salvarEdicao(id: string): void {
    if (this.formEdicao.invalid) return;
    const { nomeFuncionario } = this.formEdicao.value;
    this.service.editar(id, nomeFuncionario).subscribe({
      next: () => this.editandoId = null,
      error: (err) => alert(err.message)
    });
  }

  cancelarEdicao(): void {
    this.editandoId = null;
  }

  remover(id: string): void {
    if (!confirm('Deseja remover esta folha?')) return;
    this.service.remover(id).subscribe();
  }

  // Navega para a página de detalhe da folha — equivalente ao navigate do React Router
  abrirDetalhe(id: string): void {
    this.router.navigate(['/folhas', id]);
  }
}