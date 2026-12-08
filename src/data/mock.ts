// Dados fictícios usados apenas no protótipo de apresentação.

export type StatusPedido = 'buscando' | 'aceito' | 'em_andamento' | 'concluido';

export type Categoria = {
  id: string;
  nome: string;
  icone: string; // nome de ícone do Ionicons
  precoBase: number;
};

export type Mensagem = {
  autor: 'cliente' | 'prestador' | 'suporte';
  texto: string;
};

export type Pedido = {
  id: string;
  categoriaId: string;
  descricao: string;
  endereco: string;
  bairro: string;
  data: string;
  horario: string;
  valor: number;
  status: StatusPedido;
  cliente: string;
  prestador?: string;
  distanciaKm: number;
  avaliacao?: number;
  mensagens: Mensagem[];
};

export type Prestador = {
  id: string;
  nome: string;
  especialidades: string[];
  cidade: string;
  nota: number;
  servicos: number;
  status: 'pendente' | 'aprovado' | 'bloqueado';
};

export const categorias: Categoria[] = [
  { id: 'eletrica', nome: 'Elétrica', icone: 'flash', precoBase: 120 },
  { id: 'hidraulica', nome: 'Hidráulica', icone: 'water', precoBase: 110 },
  { id: 'chaveiro', nome: 'Chaveiro', icone: 'key', precoBase: 90 },
  { id: 'pintura', nome: 'Pintura', icone: 'color-palette', precoBase: 250 },
  { id: 'montagem', nome: 'Montagem de móveis', icone: 'hammer', precoBase: 150 },
  { id: 'eletro', nome: 'Eletrodomésticos', icone: 'tv', precoBase: 140 },
];

export const COMISSAO = 0.15; // 15% da plataforma (valor fictício)

export const pedidosIniciais: Pedido[] = [
  {
    id: '1042',
    categoriaId: 'hidraulica',
    descricao: 'Vazamento embaixo da pia da cozinha.',
    endereco: 'Rua das Flores, 120',
    bairro: 'Centro',
    data: '05/12',
    horario: '14:00',
    valor: 110,
    status: 'concluido',
    cliente: 'Ana Souza',
    prestador: 'Carlos Lima',
    distanciaKm: 2.1,
    avaliacao: 5,
    mensagens: [],
  },
  {
    id: '1051',
    categoriaId: 'eletrica',
    descricao: 'Tomada da sala parou de funcionar e está com cheiro de queimado.',
    endereco: 'Av. Brasil, 845, ap. 32',
    bairro: 'Jardim América',
    data: 'Hoje',
    horario: '18:00',
    valor: 120,
    status: 'buscando',
    cliente: 'Marcos Pereira',
    distanciaKm: 3.4,
    mensagens: [],
  },
  {
    id: '1053',
    categoriaId: 'chaveiro',
    descricao: 'Perdi a chave do portão, preciso de cópia e troca do miolo.',
    endereco: 'Rua São João, 77',
    bairro: 'Vila Nova',
    data: 'Amanhã',
    horario: '09:00',
    valor: 90,
    status: 'buscando',
    cliente: 'Juliana Rocha',
    distanciaKm: 1.2,
    mensagens: [],
  },
];

export const prestadores: Prestador[] = [
  { id: 'p1', nome: 'Carlos Lima', especialidades: ['Hidráulica', 'Elétrica'], cidade: 'Campinas', nota: 4.9, servicos: 132, status: 'aprovado' },
  { id: 'p2', nome: 'Renata Alves', especialidades: ['Pintura'], cidade: 'Campinas', nota: 4.7, servicos: 58, status: 'aprovado' },
  { id: 'p3', nome: 'João Batista', especialidades: ['Montagem de móveis'], cidade: 'Campinas', nota: 0, servicos: 0, status: 'pendente' },
  { id: 'p4', nome: 'Paulo Henrique', especialidades: ['Chaveiro'], cidade: 'Campinas', nota: 0, servicos: 0, status: 'pendente' },
  { id: 'p5', nome: 'Diego Martins', especialidades: ['Eletrodomésticos'], cidade: 'Campinas', nota: 3.1, servicos: 21, status: 'bloqueado' },
];

export const nomesStatus: Record<StatusPedido, string> = {
  buscando: 'Buscando prestador',
  aceito: 'Prestador a caminho',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
};

export function categoriaPorId(id: string) {
  return categorias.find((c) => c.id === id) ?? categorias[0];
}
