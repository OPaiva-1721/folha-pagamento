import { Routes } from '@angular/router';
import { ListaFolhasComponent } from './components/lista-folhas/lista-folhas.component';
import { DetalheFolhaComponent } from './components/detalhe-folha/detalhe-folha.component';

export const routes: Routes = [
  // Rota padrão redireciona para a lista
  { path: '', redirectTo: 'folhas', pathMatch: 'full' },
  // Lista de todas as folhas
  { path: 'folhas', component: ListaFolhasComponent },
  // Detalhe de uma folha específica — :id é o parâmetro dinâmico (igual ao React Router)
  { path: 'folhas/:id', component: DetalheFolhaComponent },
];