import type { NovoPedido } from './store';

// Pedido em montagem entre a tela "Novo pedido" e a de pagamento.
// Fica só em memória (as fotos são grandes demais para ir pela URL).
let atual: Omit<NovoPedido, 'pagamento'> | null = null;

export const rascunho = {
  salvar: (p: Omit<NovoPedido, 'pagamento'>) => {
    atual = p;
  },
  ler: () => atual,
  limpar: () => {
    atual = null;
  },
};
