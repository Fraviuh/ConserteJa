import { isoLocal } from '../lib/formato';
import type { Banco, Pedido } from './tipos';

// Dados iniciais da operação piloto em Campinas. As datas são relativas ao dia em que
// os dados são criados, para o painel nunca parecer "parado no tempo".

const VERSAO = 3;

function momento(diasAtras: number, hora: number, minuto = 0) {
  const d = new Date();
  d.setDate(d.getDate() - diasAtras);
  d.setHours(hora, minuto, 0, 0);
  return d.toISOString();
}

function dia(diasAFrente: number) {
  const d = new Date();
  d.setDate(d.getDate() + diasAFrente);
  return isoLocal(d);
}

export const TERMOS_PADRAO = `1. A ConserteJá conecta clientes a prestadores independentes verificados.
2. O valor do serviço é pré-definido na tabela do app e reservado no pagamento; só é cobrado quando o serviço é concluído.
3. Cancelamentos antes do aceite do prestador têm estorno integral.
4. A plataforma retém uma comissão sobre cada serviço concluído; o restante é creditado na carteira do prestador.
5. Conversas do chat podem ser acessadas pelo suporte para mediação de conflitos.
6. Os dados pessoais são usados apenas para a prestação do serviço, conforme a LGPD.`;

function concluido(p: Omit<Pedido, 'eventos' | 'status' | 'recusadoPor' | 'fotosServico' | 'comissaoPct'>, horas: [number, number, number]): Pedido {
  const base = new Date(p.criadoEm);
  const mais = (h: number) => new Date(base.getTime() + h * 3600_000).toISOString();
  return {
    ...p,
    status: 'concluido',
    comissaoPct: 15,
    recusadoPor: [],
    fotosServico: [],
    eventos: [
      { status: 'buscando', em: p.criadoEm },
      { status: 'aceito', em: mais(horas[0]) },
      { status: 'em_andamento', em: mais(horas[1]) },
      { status: 'concluido', em: mais(horas[2]) },
    ],
  };
}

export function criarBancoInicial(): Banco {
  const enderecoAna = { cep: '13025-320', logradouro: 'Rua Coronel Quirino', numero: '1180', complemento: 'ap. 42', bairro: 'Cambuí', cidade: 'Campinas', uf: 'SP' };
  const enderecoMarcos = { cep: '13076-000', logradouro: 'Av. Dr. Heitor Penteado', numero: '355', bairro: 'Taquaral', cidade: 'Campinas', uf: 'SP' };
  const enderecoJuliana = { cep: '13084-178', logradouro: 'Rua Albino J. B. de Oliveira', numero: '920', complemento: 'casa 3', bairro: 'Barão Geraldo', cidade: 'Campinas', uf: 'SP' };

  const p1001 = concluido(
    {
      id: '1001',
      clienteId: 'c1',
      prestadorId: 'p1',
      categoriaId: 'hidraulica',
      servicoId: 'vazamento',
      descricao: 'Vazamento no sifão embaixo da pia da cozinha, molhando o armário.',
      fotos: [],
      data: dia(-9),
      horario: '10:00',
      endereco: enderecoAna,
      valor: 130,
      pagamento: { tipo: 'cartao', detalhe: 'Mastercard final 5523', status: 'capturado', em: momento(9, 8, 12) },
      mensagens: [
        { id: 'm1', autor: 'suporte', nome: 'Suporte ConserteJá', texto: 'Recebemos seu pedido e já estamos avisando os prestadores da região.', em: momento(9, 8, 12) },
        { id: 'm2', autor: 'prestador', nome: 'Carlos Lima', texto: 'Bom dia, Ana! Chego às 10h. Pode deixar o armário vazio?', em: momento(9, 8, 40) },
        { id: 'm3', autor: 'cliente', nome: 'Ana Souza', texto: 'Combinado, obrigada!', em: momento(9, 8, 44) },
      ],
      avaliacaoDoCliente: { nota: 5, comentario: 'Resolveu rápido e deixou tudo limpo.', em: momento(9, 12) },
      avaliacaoDoPrestador: { nota: 5, comentario: 'Cliente atenciosa, local preparado.', em: momento(9, 12, 5) },
      criadoEm: momento(9, 8, 12),
    },
    [0.5, 1.8, 2.9],
  );

  const p1002 = concluido(
    {
      id: '1002',
      clienteId: 'c2',
      prestadorId: 'p2',
      categoriaId: 'climatizacao',
      servicoId: 'limpeza-split',
      descricao: 'Split do quarto com cheiro forte ao ligar. Aparelho de 9.000 BTU.',
      fotos: [],
      data: dia(-6),
      horario: '14:00',
      endereco: enderecoMarcos,
      valor: 180,
      pagamento: { tipo: 'pix', detalhe: 'Pix', status: 'capturado', em: momento(6, 9, 30) },
      mensagens: [
        { id: 'm4', autor: 'suporte', nome: 'Suporte ConserteJá', texto: 'Recebemos seu pedido e já estamos avisando os prestadores da região.', em: momento(6, 9, 30) },
        { id: 'm5', autor: 'prestador', nome: 'Renata Alves', texto: 'Oi Marcos, aceitei. Vou com a bolsa coletora, não precisa preparar nada.', em: momento(6, 10, 2) },
      ],
      avaliacaoDoCliente: { nota: 4, comentario: 'Serviço bom, chegou uns 15 min atrasada.', em: momento(6, 17) },
      avaliacaoDoPrestador: { nota: 5, comentario: '', em: momento(6, 17, 10) },
      criadoEm: momento(6, 9, 30),
    },
    [0.5, 4.6, 6.2],
  );

  const p1003 = concluido(
    {
      id: '1003',
      clienteId: 'c3',
      prestadorId: 'p1',
      categoriaId: 'eletrica',
      servicoId: 'chuveiro',
      descricao: 'Trocar chuveiro queimado por um novo (já comprei, 220V).',
      fotos: [],
      data: dia(-3),
      horario: '18:00',
      endereco: enderecoJuliana,
      valor: 140,
      pagamento: { tipo: 'cartao', detalhe: 'Visa final 1048', status: 'capturado', em: momento(3, 11) },
      mensagens: [
        { id: 'm6', autor: 'suporte', nome: 'Suporte ConserteJá', texto: 'Recebemos seu pedido e já estamos avisando os prestadores da região.', em: momento(3, 11) },
      ],
      avaliacaoDoCliente: { nota: 5, comentario: 'Muito educado e explicou tudo sobre a fiação.', em: momento(3, 19, 30) },
      criadoEm: momento(3, 11),
    },
    [1, 7, 8.2],
  );

  const p1004: Pedido = {
    id: '1004',
    clienteId: 'c2',
    categoriaId: 'eletrica',
    servicoId: 'tomada',
    descricao: 'Tomada da sala parou de funcionar e a do lado está esquentando.',
    fotos: [],
    fotosServico: [],
    data: dia(0),
    horario: '18:00',
    endereco: enderecoMarcos,
    valor: 90,
    comissaoPct: 15,
    pagamento: { tipo: 'pix', detalhe: 'Pix', status: 'autorizado', em: momento(0, 9, 15) },
    status: 'buscando',
    eventos: [{ status: 'buscando', em: momento(0, 9, 15) }],
    recusadoPor: [],
    mensagens: [{ id: 'm7', autor: 'suporte', nome: 'Suporte ConserteJá', texto: 'Recebemos seu pedido e já estamos avisando os prestadores da região.', em: momento(0, 9, 15) }],
    criadoEm: momento(0, 9, 15),
  };

  const p1005: Pedido = {
    id: '1005',
    clienteId: 'c3',
    categoriaId: 'montagem',
    servicoId: 'guarda-roupa',
    descricao: 'Guarda-roupa de 6 portas (caixas ainda fechadas), quarto no térreo.',
    fotos: [],
    fotosServico: [],
    data: dia(1),
    horario: '08:00',
    endereco: enderecoJuliana,
    valor: 240,
    comissaoPct: 15,
    pagamento: { tipo: 'cartao', detalhe: 'Visa final 1048', status: 'autorizado', em: momento(1, 16, 40) },
    status: 'buscando',
    eventos: [{ status: 'buscando', em: momento(1, 16, 40) }],
    recusadoPor: [],
    mensagens: [{ id: 'm8', autor: 'suporte', nome: 'Suporte ConserteJá', texto: 'Recebemos seu pedido e já estamos avisando os prestadores da região.', em: momento(1, 16, 40) }],
    criadoEm: momento(1, 16, 40),
  };

  const liquido = (v: number) => Math.round(v * 0.85 * 100) / 100;

  return {
    versao: VERSAO,
    clientes: [
      {
        id: 'c1', nome: 'Ana Souza', cpf: '529.982.247-25', celular: '(19) 99214-3387', email: 'ana.souza@demo.conserteja.app', senha: 'demo1234',
        endereco: enderecoAna, pagamentos: [{ id: 'pg1', tipo: 'cartao', bandeira: 'Mastercard', final: '5523', titular: 'ANA SOUZA', validade: '08/29', principal: true }],
        termosVersao: '1.0', bloqueado: false, criadoEm: momento(21, 19),
      },
      {
        id: 'c2', nome: 'Marcos Pereira', cpf: '111.444.777-35', celular: '(19) 98877-1204', email: 'marcos.pereira@demo.conserteja.app', senha: 'demo1234',
        endereco: enderecoMarcos, pagamentos: [{ id: 'pg2', tipo: 'pix', principal: true }],
        termosVersao: '1.0', bloqueado: false, criadoEm: momento(14, 10),
      },
      {
        id: 'c3', nome: 'Juliana Rocha', cpf: '935.411.347-80', celular: '(19) 99650-7781', email: 'juliana.rocha@demo.conserteja.app', senha: 'demo1234',
        endereco: enderecoJuliana, pagamentos: [{ id: 'pg3', tipo: 'cartao', bandeira: 'Visa', final: '1048', titular: 'JULIANA ROCHA', validade: '02/28', principal: true }],
        termosVersao: '1.0', bloqueado: false, criadoEm: momento(10, 21),
      },
    ],
    prestadores: [
      {
        id: 'p1', nome: 'Carlos Lima', cpf: '286.255.878-87', celular: '(19) 98123-4567', email: 'carlos.lima@demo.conserteja.app', senha: 'demo1234',
        especialidades: ['eletrica', 'hidraulica'], bairroBase: 'Taquaral', raioKm: 12, chavePix: '(19) 98123-4567',
        documentos: [
          { tipo: 'identidade', nomeArquivo: 'cnh-carlos.jpg', enviadoEm: momento(30, 10) },
          { tipo: 'endereco', nomeArquivo: 'conta-luz-out.pdf', enviadoEm: momento(30, 10) },
          { tipo: 'antecedentes', nomeArquivo: 'antecedentes-sp.pdf', enviadoEm: momento(30, 10) },
        ],
        status: 'aprovado', online: true, agenda: { dias: [1, 2, 3, 4, 5, 6], inicio: '08:00', fim: '19:00' }, criadoEm: momento(30, 9),
      },
      {
        id: 'p2', nome: 'Renata Alves', cpf: '372.836.418-58', celular: '(19) 99731-2260', email: 'renata.alves@demo.conserteja.app', senha: 'demo1234',
        especialidades: ['climatizacao'], bairroBase: 'Cambuí', raioKm: 15, chavePix: 'renata.alves@demo.conserteja.app',
        documentos: [
          { tipo: 'identidade', nomeArquivo: 'rg-renata.jpg', enviadoEm: momento(25, 15) },
          { tipo: 'endereco', nomeArquivo: 'comprovante-endereco.pdf', enviadoEm: momento(25, 15) },
          { tipo: 'antecedentes', nomeArquivo: 'antecedentes.pdf', enviadoEm: momento(25, 15) },
        ],
        status: 'aprovado', online: true, agenda: { dias: [1, 2, 3, 4, 5], inicio: '09:00', fim: '18:00' }, criadoEm: momento(25, 14),
      },
      {
        id: 'p3', nome: 'João Batista', cpf: '853.513.468-93', celular: '(19) 98402-6619', email: 'joao.batista@demo.conserteja.app', senha: 'demo1234',
        especialidades: ['montagem'], bairroBase: 'Castelo', raioKm: 10, chavePix: '853.513.468-93',
        documentos: [
          { tipo: 'identidade', nomeArquivo: 'cnh-joao.jpg', enviadoEm: momento(2, 20) },
          { tipo: 'endereco', nomeArquivo: 'conta-agua.pdf', enviadoEm: momento(2, 20) },
          { tipo: 'antecedentes', nomeArquivo: 'antecedentes-joao.pdf', enviadoEm: momento(2, 20) },
        ],
        status: 'em_analise', online: true, agenda: { dias: [1, 2, 3, 4, 5, 6], inicio: '08:00', fim: '18:00' }, criadoEm: momento(2, 19),
      },
      {
        id: 'p4', nome: 'Paulo Henrique', cpf: '045.721.388-42', celular: '(19) 99155-0832', email: 'paulo.henrique@demo.conserteja.app', senha: 'demo1234',
        especialidades: ['eletrica', 'climatizacao'], bairroBase: 'Swift', raioKm: 8, chavePix: 'paulo.henrique@demo.conserteja.app',
        documentos: [{ tipo: 'identidade', nomeArquivo: 'rg-paulo.jpg', enviadoEm: momento(1, 11) }],
        status: 'em_analise', online: true, agenda: { dias: [1, 2, 3, 4, 5], inicio: '08:00', fim: '17:00' }, criadoEm: momento(1, 11),
      },
    ],
    pedidos: [p1005, p1004, p1003, p1002, p1001],
    lancamentos: [
      { id: 'l1', prestadorId: 'p1', tipo: 'credito', valor: liquido(130), descricao: 'Serviço #1001 · Hidráulica', pedidoId: '1001', em: p1001.eventos[3].em },
      { id: 'l2', prestadorId: 'p2', tipo: 'credito', valor: liquido(180), descricao: 'Serviço #1002 · Climatização', pedidoId: '1002', em: p1002.eventos[3].em },
      { id: 'l3', prestadorId: 'p1', tipo: 'saque', valor: -liquido(130), descricao: 'Saque Pix', saqueId: 's1', em: momento(5, 9) },
      { id: 'l4', prestadorId: 'p1', tipo: 'credito', valor: liquido(140), descricao: 'Serviço #1003 · Elétrica', pedidoId: '1003', em: p1003.eventos[3].em },
      { id: 'l5', prestadorId: 'p2', tipo: 'saque', valor: -liquido(180), descricao: 'Saque Pix', saqueId: 's2', em: momento(0, 8, 20) },
    ],
    saques: [
      { id: 's1', prestadorId: 'p1', valor: liquido(130), chavePix: '(19) 98123-4567', status: 'pago', solicitadoEm: momento(5, 9), resolvidoEm: momento(5, 14), resolvidoPor: 'Beatriz Lopes' },
      { id: 's2', prestadorId: 'p2', valor: liquido(180), chavePix: 'renata.alves@demo.conserteja.app', status: 'pendente', solicitadoEm: momento(0, 8, 20) },
    ],
    tickets: [
      {
        id: 't1', pedidoId: '1005', autorTipo: 'cliente', autorId: 'c3', autorNome: 'Juliana Rocha', assunto: 'Pedido ainda sem prestador',
        mensagem: 'Fiz o pedido ontem e ainda não apareceu ninguém. Consigo manter o horário de amanhã?', status: 'aberto', criadoEm: momento(0, 8, 5),
      },
      {
        id: 't2', pedidoId: '1002', autorTipo: 'cliente', autorId: 'c2', autorNome: 'Marcos Pereira', assunto: 'Atraso na chegada',
        mensagem: 'A prestadora chegou com atraso, mas o serviço foi bem feito. Só para registro.', status: 'resolvido',
        resposta: 'Obrigado pelo retorno, Marcos. Registramos e conversamos com a prestadora.', criadoEm: momento(6, 17, 20), resolvidoEm: momento(5, 10),
      },
    ],
    funcionarios: [
      { id: 'f1', nome: 'Marina Costa', email: 'marina@conserteja.app', papel: 'admin', ativo: true },
      { id: 'f2', nome: 'Rafael Nunes', email: 'rafael@conserteja.app', papel: 'suporte', ativo: true },
      { id: 'f3', nome: 'Beatriz Lopes', email: 'beatriz@conserteja.app', papel: 'financeiro', ativo: true },
    ],
    config: { comissaoPct: 15, termosVersao: '1.0', termosTexto: TERMOS_PADRAO, cidade: 'Campinas' },
    sessao: { funcionarioId: 'f1' },
    proximoPedido: 1006,
  };
}

export const VERSAO_BANCO = VERSAO;
