// Modelo de dados do MVP. Hoje vive no localStorage do navegador; no futuro, no backend.

export type Id = string;

export type Servico = { id: Id; nome: string; preco: number; duracao: string };

export type Categoria = { id: Id; nome: string; icone: string; resumo: string; servicos: Servico[] };

export type Endereco = {
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  uf: string;
  lat?: number;
  lng?: number;
};

export type MetodoPagamento = {
  id: Id;
  tipo: 'cartao' | 'pix';
  bandeira?: string;
  final?: string;
  titular?: string;
  validade?: string;
  principal: boolean;
};

export type Cliente = {
  id: Id;
  nome: string;
  cpf: string;
  celular: string;
  email: string;
  senha: string;
  endereco: Endereco;
  pagamentos: MetodoPagamento[];
  termosVersao: string;
  bloqueado: boolean;
  criadoEm: string;
};

export type TipoDocumento = 'identidade' | 'endereco' | 'antecedentes';

export type Documento = { tipo: TipoDocumento; nomeArquivo: string; imagem?: string; enviadoEm: string };

export type StatusPrestador = 'em_analise' | 'aprovado' | 'reprovado' | 'bloqueado';

export type Agenda = { dias: number[]; inicio: string; fim: string };

export type Prestador = {
  id: Id;
  nome: string;
  cpf: string;
  celular: string;
  email: string;
  senha: string;
  especialidades: Id[];
  bairroBase: string;
  raioKm: number;
  chavePix: string;
  documentos: Documento[];
  status: StatusPrestador;
  motivoStatus?: string;
  online: boolean;
  agenda: Agenda;
  criadoEm: string;
};

export type StatusPedido = 'buscando' | 'aceito' | 'em_andamento' | 'concluido' | 'cancelado';

export type Autor = 'cliente' | 'prestador' | 'suporte';

export type Mensagem = { id: Id; autor: Autor; nome: string; texto: string; em: string };

export type Avaliacao = { nota: number; comentario: string; em: string };

export type Pagamento = {
  tipo: 'cartao' | 'pix';
  detalhe: string;
  status: 'autorizado' | 'capturado' | 'estornado';
  em: string;
};

export type Pedido = {
  id: Id;
  clienteId: Id;
  prestadorId?: Id;
  categoriaId: Id;
  servicoId: Id;
  descricao: string;
  fotos: string[];
  fotosServico: string[];
  data: string; // AAAA-MM-DD
  horario: string; // HH:MM
  endereco: Endereco;
  valor: number;
  comissaoPct: number;
  pagamento: Pagamento;
  status: StatusPedido;
  eventos: { status: StatusPedido; em: string }[];
  recusadoPor: Id[];
  mensagens: Mensagem[];
  localizacaoCliente?: { lat: number; lng: number; em: string };
  avaliacaoDoCliente?: Avaliacao; // cliente avalia o prestador
  avaliacaoDoPrestador?: Avaliacao; // prestador avalia o cliente
  criadoEm: string;
};

export type Lancamento = {
  id: Id;
  prestadorId: Id;
  tipo: 'credito' | 'saque' | 'estorno_saque';
  valor: number; // positivo entra, negativo sai
  descricao: string;
  pedidoId?: Id;
  saqueId?: Id;
  em: string;
};

export type Saque = {
  id: Id;
  prestadorId: Id;
  valor: number;
  chavePix: string;
  status: 'pendente' | 'pago' | 'recusado';
  solicitadoEm: string;
  resolvidoEm?: string;
  resolvidoPor?: string;
};

export type Ticket = {
  id: Id;
  pedidoId?: Id;
  autorTipo: 'cliente' | 'prestador' | 'equipe';
  autorId: Id;
  autorNome: string;
  assunto: string;
  mensagem: string;
  status: 'aberto' | 'resolvido';
  resposta?: string;
  criadoEm: string;
  resolvidoEm?: string;
};

export type Papel = 'admin' | 'suporte' | 'financeiro';

export type Funcionario = { id: Id; nome: string; email: string; papel: Papel; ativo: boolean };

export type Config = { comissaoPct: number; termosVersao: string; termosTexto: string; cidade: string };

export type Sessao = { clienteId?: Id; prestadorId?: Id; funcionarioId: Id };

export type Banco = {
  versao: number;
  clientes: Cliente[];
  prestadores: Prestador[];
  pedidos: Pedido[];
  lancamentos: Lancamento[];
  saques: Saque[];
  tickets: Ticket[];
  funcionarios: Funcionario[];
  config: Config;
  sessao: Sessao;
  proximoPedido: number;
};
