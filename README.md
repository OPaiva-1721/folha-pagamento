# 📄 Folhas de Pagamento

Aplicação Angular para gerenciamento de folhas de pagamento de funcionários. Permite criar, editar e fechar folhas, além de gerenciar itens de entrada e desconto com cálculo automático do valor líquido.

> dados armazenados em memória (sem backend).

---

## ✨ Funcionalidades

- **Folhas de pagamento** — criar, editar nome do funcionário e remover
- **Itens** — adicionar, editar e remover entradas e descontos por folha
- **Cálculo automático** do valor líquido (entradas − descontos)
- **Fluxo de status** — abrir, fechar (exige líquido > 0) e reabrir folhas
- **Filtro** por status: todas, em aberto ou fechadas
- **Validações** de formulário com feedback visual em tempo real

---

## 🛠 Tecnologias

| Camada | Tecnologia |
|---|---|
| Framework | Angular 22 (Standalone Components) |
| Formulários | Reactive Forms |
| Roteamento | Angular Router |
| Estado | RxJS BehaviorSubject |
| Testes | Vitest + Angular Testing Library |

---

## 📁 Estrutura do Projeto

```
src/app/
├── models/
│   ├── folha-pagamento.model.ts   # Interface FolhaPagamento + tipo StatusFolha
│   └── item-folha.model.ts        # Interface ItemFolha + tipo TipoItem
├── services/
│   └── folha-pagamento.service.ts # Lógica de negócio + estado global (BehaviorSubject)
└── components/
    ├── lista-folhas/              # Listagem, criação, edição e filtro de folhas
    └── detalhe-folha/             # Gerenciamento de itens, fechar/reabrir folha
```

---

## 🚀 Como Rodar

**Pré-requisitos:** Node.js 18+ e Angular CLI instalados.

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento
ng serve
```

Acesse `http://localhost:4200`.

---

## 🧪 Testes

```bash
ng test
```

Cobertura implementada:
- `FolhaPagamentoService` — todos os métodos, incluindo casos de erro
- `ListaFolhasComponent` — criação, filtro, edição, remoção
- `DetalheFolhaComponent` — itens, fechar, reabrir, cálculo de líquido

---

## 📐 Regras de Negócio

| Regra | Detalhe |
|---|---|
| Fechar folha | Exige valor líquido > 0 |
| Folha fechada | Bloqueia edição de nome, itens e remoção de itens |
| Reabrir folha | Volta status para `aberta` sem restrições |
| Valor líquido | `Σ entradas − Σ descontos` |
