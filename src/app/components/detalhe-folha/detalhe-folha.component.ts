import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil, switchMap } from 'rxjs';
import { FolhaPagamentoService } from '../../services/folha-pagamento.service';
import { FolhaPagamento } from '../../models/folha-pagamento.model';
import { ItemFolha } from '../../models/item-folha.model';

@Component({
  selector: 'app-detalhe-folha',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './detalhe-folha.component.html',
  styleUrl: './detalhe-folha.css'
})
export class DetalheFolhaComponent implements OnInit, OnDestroy {

  folha: FolhaPagamento | null = null;

  mostrarFormItem: boolean = false;
  formItem: FormGroup;

  editandoItemId: string | null = null;
  formEdicaoItem: FormGroup;

  erroFechar: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private service: FolhaPagamentoService,
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.formItem = this.fb.group({
      descricao: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      tipo: ['entrada', Validators.required],
      valor: [null, [Validators.required, Validators.min(0.01)]]
    });

    this.formEdicaoItem = this.fb.group({
      descricao: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      tipo: ['entrada', Validators.required],
      valor: [null, [Validators.required, Validators.min(0.01)]]
    });
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        takeUntil(this.destroy$),
        switchMap(params => {
          const id = params.get('id')!;
          return this.service.buscarPorId(id);
        })
      )
      .subscribe({
        next: (folha) => this.folha = folha,
        error: () => this.router.navigate(['/folhas'])
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get liquido(): number {
    if (!this.folha) return 0;
    return this.folha.itens.reduce((acc, i) => i.tipo === 'entrada' ? acc + i.valor : acc - i.valor, 0);
  }

  voltar(): void {
    this.router.navigate(['/folhas']);
  }

  adicionarItem(): void {
    if (this.formItem.invalid || !this.folha) return;
    const { descricao, tipo, valor } = this.formItem.value;
    this.service.adicionarItem(this.folha.id, descricao, tipo, valor).subscribe({
      next: () => {
        this.formItem.reset({ tipo: 'entrada' });
        this.mostrarFormItem = false;
        this.refreshFolha();
      }
    });
  }

  iniciarEdicaoItem(item: ItemFolha): void {
    this.editandoItemId = item.id;
    this.formEdicaoItem.patchValue({
      descricao: item.descricao,
      tipo: item.tipo,
      valor: item.valor
    });
  }

  salvarEdicaoItem(itemId: string): void {
    if (this.formEdicaoItem.invalid || !this.folha) return;
    const { descricao, tipo, valor } = this.formEdicaoItem.value;
    this.service.editarItem(this.folha.id, itemId, descricao, tipo, valor).subscribe({
      next: () => {
        this.editandoItemId = null;
        this.refreshFolha();
      }
    });
  }

  cancelarEdicaoItem(): void {
    this.editandoItemId = null;
  }

  removerItem(itemId: string): void {
    if (!this.folha) return;
    this.service.removerItem(this.folha.id, itemId).subscribe({
      next: () => this.refreshFolha()
    });
  }

  fechar(): void {
    if (!this.folha) return;
    this.erroFechar = null;
    this.service.fechar(this.folha.id).subscribe({
      next: () => this.refreshFolha(),
      error: (err) => this.erroFechar = err.message
    });
  }

  reabrir(): void {
    if (!this.folha) return;
    this.service.reabrir(this.folha.id).subscribe({
      next: () => this.refreshFolha()
    });
  }

  private refreshFolha(): void {
    if (!this.folha) return;
    this.service.buscarPorId(this.folha.id).subscribe({
      next: (folha) => this.folha = folha,
      error: () => this.router.navigate(['/folhas'])
    });
  }
}
