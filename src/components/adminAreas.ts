import type { Papel } from '../data/tipos';
import type { NomeIcone } from './ui';

type Area = { rota: string; nome: string; icone: NomeIcone; papeis: Papel[] };

export const areasAdmin: Area[] = [
  { rota: '/admin', nome: 'Visão geral', icone: 'grid-outline', papeis: ['admin', 'suporte', 'financeiro'] },
  { rota: '/admin/pedidos', nome: 'Pedidos', icone: 'receipt-outline', papeis: ['admin', 'suporte', 'financeiro'] },
  { rota: '/admin/suporte', nome: 'Suporte', icone: 'chatbubbles-outline', papeis: ['admin', 'suporte'] },
  { rota: '/admin/prestadores', nome: 'Prestadores', icone: 'construct-outline', papeis: ['admin', 'suporte'] },
  { rota: '/admin/clientes', nome: 'Clientes', icone: 'people-outline', papeis: ['admin', 'suporte'] },
  { rota: '/admin/financas', nome: 'Finanças', icone: 'wallet-outline', papeis: ['admin', 'financeiro'] },
  { rota: '/admin/configuracoes', nome: 'Equipe e config.', icone: 'settings-outline', papeis: ['admin'] },
];

export const nomePapel: Record<Papel, string> = { admin: 'Administrador', suporte: 'Suporte', financeiro: 'Financeiro' };

