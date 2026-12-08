import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { categoriaPorId, servicoPorId } from './catalogo';
import { saldoPrestador } from './consultas';
import { criarBancoInicial, VERSAO_BANCO } from './seed';
import type { Autor, Banco, Cliente, Config, Endereco, Funcionario, MetodoPagamento, Pedido, Prestador, StatusPedido, StatusPrestador, Ticket } from './tipos';
import { soDigitos } from '../lib/validacao';

// Base única do MVP: Cliente, Prestador e Admin leem e escrevem aqui.
// Fica salva no localStorage do navegador e é sincronizada entre abas abertas.
// Quando houver backend, cada ação abaixo vira uma chamada de API.

const CHAVE = 'conserteja:banco';
const web = Platform.OS === 'web' && typeof window !== 'undefined';

function carregar(): Banco {
  if (web) {
    try {
      const bruto = window.localStorage.getItem(CHAVE);
      if (bruto) {
        const b = JSON.parse(bruto) as Banco;
        if (b.versao === VERSAO_BANCO) return b;
      }
    } catch {
      // dados corrompidos: começa do zero
    }
  }
  return criarBancoInicial();
}

const novoId = (prefixo: string) => prefixo + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const agora = () => new Date().toISOString();
const arred = (v: number) => Math.round(v * 100) / 100;

export class ErroAcao extends Error {}
const falha = (msg: string): never => {
  throw new ErroAcao(msg);
};

export type NovoCliente = Omit<Cliente, 'id' | 'pagamentos' | 'bloqueado' | 'criadoEm' | 'termosVersao'>;
export type NovoPrestador = Omit<Prestador, 'id' | 'status' | 'online' | 'criadoEm' | 'agenda'>;
export type NovoPedido = {
  categoriaId: string;
  servicoId: string;
  descricao: string;
  fotos: string[];
  data: string;
  horario: string;
  endereco: Endereco;
  pagamento: { tipo: 'cartao' | 'pix'; detalhe: string };
};

function criarAcoes(banco: Banco, mudar: (fn: (b: Banco) => Banco) => void) {
  const pedido = (id: string) => banco.pedidos.find((p) => p.id === id) ?? falha('Pedido não encontrado.');
  const atualizarPedido = (id: string, fn: (p: Pedido) => Pedido) =>
    mudar((b) => ({ ...b, pedidos: b.pedidos.map((p) => (p.id === id ? fn(p) : p)) }));
  const comEvento = (p: Pedido, status: StatusPedido): Pedido => ({ ...p, status, eventos: [...p.eventos, { status, em: agora() }] });
  const cliente = () => banco.clientes.find((c) => c.id === banco.sessao.clienteId) ?? falha('Entre na sua conta de cliente.');
  const prestador = () => banco.prestadores.find((p) => p.id === banco.sessao.prestadorId) ?? falha('Entre na sua conta de prestador.');
  const funcionario = () => banco.funcionarios.find((f) => f.id === banco.sessao.funcionarioId) ?? banco.funcionarios[0];
  const msgSistema = (texto: string) => ({ id: novoId('m'), autor: 'suporte' as Autor, nome: 'Suporte ConserteJá', texto, em: agora() });
  const atualizarPrestador = (id: string, dados: Partial<Prestador>) =>
    mudar((b) => ({ ...b, prestadores: b.prestadores.map((p) => (p.id === id ? { ...p, ...dados } : p)) }));
  const atualizarCliente = (id: string, dados: Partial<Cliente>) =>
    mudar((b) => ({ ...b, clientes: b.clientes.map((c) => (c.id === id ? { ...c, ...dados } : c)) }));

  return {
    /* ---------- Sessões ---------- */
    entrarCliente(login: string, senha: string) {
      const l = login.trim().toLowerCase();
      const c = banco.clientes.find((x) => x.email.toLowerCase() === l || (soDigitos(l).length === 11 && soDigitos(x.cpf) === soDigitos(l)));
      if (!c || c.senha !== senha) falha('E-mail/CPF ou senha incorretos.');
      if (c!.bloqueado) falha('Conta bloqueada. Fale com o suporte pelo e-mail suporte@conserteja.app.');
      mudar((b) => ({ ...b, sessao: { ...b.sessao, clienteId: c!.id } }));
      return c!;
    },
    cadastrarCliente(dados: NovoCliente) {
      if (banco.clientes.some((c) => soDigitos(c.cpf) === soDigitos(dados.cpf))) falha('Já existe uma conta com este CPF.');
      if (banco.clientes.some((c) => c.email.toLowerCase() === dados.email.toLowerCase())) falha('Já existe uma conta com este e-mail.');
      const novo: Cliente = { ...dados, id: novoId('c'), pagamentos: [], bloqueado: false, criadoEm: agora(), termosVersao: banco.config.termosVersao };
      mudar((b) => ({ ...b, clientes: [...b.clientes, novo], sessao: { ...b.sessao, clienteId: novo.id } }));
      return novo;
    },
    sairCliente: () => mudar((b) => ({ ...b, sessao: { ...b.sessao, clienteId: undefined } })),
    atualizarEnderecoCliente: (endereco: Endereco) => atualizarCliente(cliente().id, { endereco }),
    adicionarPagamento(m: Omit<MetodoPagamento, 'id' | 'principal'>) {
      const c = cliente();
      if (m.tipo === 'pix' && c.pagamentos.some((p) => p.tipo === 'pix')) falha('O Pix já está cadastrado.');
      const novo: MetodoPagamento = { ...m, id: novoId('pg'), principal: c.pagamentos.length === 0 };
      atualizarCliente(c.id, { pagamentos: [...c.pagamentos, novo] });
      return novo;
    },
    removerPagamento(id: string) {
      const c = cliente();
      const resto = c.pagamentos.filter((p) => p.id !== id);
      if (resto.length && !resto.some((p) => p.principal)) resto[0] = { ...resto[0], principal: true };
      atualizarCliente(c.id, { pagamentos: resto });
    },
    tornarPrincipal(id: string) {
      const c = cliente();
      atualizarCliente(c.id, { pagamentos: c.pagamentos.map((p) => ({ ...p, principal: p.id === id })) });
    },

    entrarPrestador(login: string, senha: string) {
      const l = login.trim().toLowerCase();
      const p = banco.prestadores.find((x) => x.email.toLowerCase() === l || (soDigitos(l).length === 11 && soDigitos(x.cpf) === soDigitos(l)));
      if (!p || p.senha !== senha) falha('E-mail/CPF ou senha incorretos.');
      mudar((b) => ({ ...b, sessao: { ...b.sessao, prestadorId: p!.id } }));
      return p!;
    },
    cadastrarPrestador(dados: NovoPrestador) {
      if (banco.prestadores.some((p) => soDigitos(p.cpf) === soDigitos(dados.cpf))) falha('Já existe um prestador com este CPF.');
      if (banco.prestadores.some((p) => p.email.toLowerCase() === dados.email.toLowerCase())) falha('Já existe um prestador com este e-mail.');
      const novo: Prestador = { ...dados, id: novoId('p'), status: 'em_analise', online: true, criadoEm: agora(), agenda: { dias: [1, 2, 3, 4, 5], inicio: '08:00', fim: '18:00' } };
      mudar((b) => ({ ...b, prestadores: [...b.prestadores, novo], sessao: { ...b.sessao, prestadorId: novo.id } }));
      return novo;
    },
    sairPrestador: () => mudar((b) => ({ ...b, sessao: { ...b.sessao, prestadorId: undefined } })),
    atualizarMeuCadastro: (dados: Partial<Prestador>) => atualizarPrestador(prestador().id, dados),

    trocarFuncionario: (id: string) => mudar((b) => ({ ...b, sessao: { ...b.sessao, funcionarioId: id } })),

    /* ---------- Pedidos ---------- */
    criarPedido(dados: NovoPedido) {
      const c = cliente();
      if (c.bloqueado) falha('Sua conta está bloqueada. Fale com o suporte.');
      const id = String(banco.proximoPedido);
      const servico = servicoPorId(dados.categoriaId, dados.servicoId);
      const em = agora();
      const novo: Pedido = {
        id,
        clienteId: c.id,
        categoriaId: dados.categoriaId,
        servicoId: servico.id,
        descricao: dados.descricao,
        fotos: dados.fotos,
        fotosServico: [],
        data: dados.data,
        horario: dados.horario,
        endereco: dados.endereco,
        valor: servico.preco,
        comissaoPct: banco.config.comissaoPct,
        pagamento: { ...dados.pagamento, status: 'autorizado', em },
        status: 'buscando',
        eventos: [{ status: 'buscando', em }],
        recusadoPor: [],
        mensagens: [msgSistema(`Olá, ${c.nome.split(' ')[0]}! Pagamento autorizado. Já avisamos os prestadores verificados de ${categoriaPorId(dados.categoriaId).nome} da sua região.`)],
        criadoEm: em,
      };
      mudar((b) => ({ ...b, pedidos: [novo, ...b.pedidos], proximoPedido: b.proximoPedido + 1 }));
      return id;
    },
    cancelarPedido(id: string, por: 'cliente' | 'suporte') {
      const p = pedido(id);
      if (p.status === 'concluido' || p.status === 'cancelado') falha('Este pedido não pode mais ser cancelado.');
      if (por === 'cliente' && p.status !== 'buscando') falha('Depois do aceite, o cancelamento é feito pelo suporte.');
      atualizarPedido(id, (x) => ({
        ...comEvento(x, 'cancelado'),
        pagamento: { ...x.pagamento, status: 'estornado', em: agora() },
        mensagens: [...x.mensagens, msgSistema(por === 'cliente' ? 'Pedido cancelado pelo cliente. O valor reservado foi estornado integralmente.' : 'Pedido cancelado pelo suporte. O valor reservado foi estornado integralmente.')],
      }));
    },
    aceitarPedido(id: string) {
      const eu = prestador();
      const p = pedido(id);
      if (eu.status !== 'aprovado') falha('Seu cadastro precisa estar aprovado para aceitar pedidos.');
      if (p.status !== 'buscando') falha('Outro prestador já aceitou este pedido.');
      atualizarPedido(id, (x) => ({
        ...comEvento(x, 'aceito'),
        prestadorId: eu.id,
        mensagens: [...x.mensagens, { id: novoId('m'), autor: 'prestador', nome: eu.nome, texto: `Olá! Aqui é ${eu.nome.split(' ')[0]}. Aceitei seu pedido e estarei aí ${x.horario ? 'às ' + x.horario : 'no horário combinado'}.`, em: agora() }],
      }));
    },
    recusarPedido(id: string) {
      const eu = prestador();
      atualizarPedido(id, (x) => ({ ...x, recusadoPor: [...x.recusadoPor, eu.id] }));
    },
    iniciarServico(id: string) {
      const p = pedido(id);
      if (p.status !== 'aceito') falha('O check-in só pode ser feito em pedidos aceitos.');
      atualizarPedido(id, (x) => ({ ...comEvento(x, 'em_andamento'), mensagens: [...x.mensagens, msgSistema('Check-in feito: o prestador chegou e iniciou o serviço.')] }));
    },
    concluirServico(id: string) {
      const p = pedido(id);
      if (p.status !== 'em_andamento' || !p.prestadorId) falha('Faça o check-in antes de concluir.');
      const liquido = arred(p.valor * (1 - p.comissaoPct / 100));
      const em = agora();
      mudar((b) => ({
        ...b,
        pedidos: b.pedidos.map((x) =>
          x.id === id
            ? { ...comEvento(x, 'concluido'), pagamento: { ...x.pagamento, status: 'capturado', em }, mensagens: [...x.mensagens, msgSistema('Serviço concluído. O pagamento foi confirmado. Não esqueçam de se avaliar!')] }
            : x,
        ),
        lancamentos: [
          { id: novoId('l'), prestadorId: p.prestadorId!, tipo: 'credito', valor: liquido, descricao: `Serviço #${p.id} · ${categoriaPorId(p.categoriaId).nome}`, pedidoId: p.id, em },
          ...b.lancamentos,
        ],
      }));
      return liquido;
    },
    adicionarFotosServico: (id: string, fotos: string[]) => atualizarPedido(id, (x) => ({ ...x, fotosServico: [...x.fotosServico, ...fotos].slice(0, 6) })),
    enviarMensagem(id: string, autor: Autor, texto: string) {
      const nome = autor === 'cliente' ? cliente().nome : autor === 'prestador' ? prestador().nome : `${funcionario().nome} (Suporte)`;
      atualizarPedido(id, (x) => ({ ...x, mensagens: [...x.mensagens, { id: novoId('m'), autor, nome, texto, em: agora() }] }));
    },
    compartilharLocalizacao: (id: string, pos: { lat: number; lng: number } | null) =>
      atualizarPedido(id, (x) => ({ ...x, localizacaoCliente: pos ? { ...pos, em: agora() } : undefined })),
    avaliarPrestador(id: string, nota: number, comentario: string) {
      if (nota < 1) falha('Escolha de 1 a 5 estrelas.');
      atualizarPedido(id, (x) => ({ ...x, avaliacaoDoCliente: { nota, comentario: comentario.trim(), em: agora() } }));
    },
    avaliarCliente(id: string, nota: number, comentario: string) {
      if (nota < 1) falha('Escolha de 1 a 5 estrelas.');
      atualizarPedido(id, (x) => ({ ...x, avaliacaoDoPrestador: { nota, comentario: comentario.trim(), em: agora() } }));
    },

    /* ---------- Carteira e saques ---------- */
    solicitarSaque(valor: number) {
      const eu = prestador();
      const saldo = saldoPrestador(banco, eu.id);
      if (!Number.isFinite(valor) || valor < 20) falha('O saque mínimo é de R$ 20,00.');
      if (valor > saldo + 0.001) falha('Valor maior que o saldo disponível.');
      if (banco.saques.some((s) => s.prestadorId === eu.id && s.status === 'pendente')) falha('Você já tem um saque em análise.');
      const id = novoId('s');
      const em = agora();
      mudar((b) => ({
        ...b,
        saques: [{ id, prestadorId: eu.id, valor: arred(valor), chavePix: eu.chavePix, status: 'pendente', solicitadoEm: em }, ...b.saques],
        lancamentos: [{ id: novoId('l'), prestadorId: eu.id, tipo: 'saque', valor: -arred(valor), descricao: 'Saque Pix solicitado', saqueId: id, em }, ...b.lancamentos],
      }));
      return true;
    },
    resolverSaque(id: string, status: 'pago' | 'recusado') {
      const s = banco.saques.find((x) => x.id === id) ?? falha('Saque não encontrado.');
      if (s.status !== 'pendente') falha('Este saque já foi resolvido.');
      const em = agora();
      mudar((b) => ({
        ...b,
        saques: b.saques.map((x) => (x.id === id ? { ...x, status, resolvidoEm: em, resolvidoPor: funcionario().nome } : x)),
        lancamentos:
          status === 'recusado'
            ? [{ id: novoId('l'), prestadorId: s.prestadorId, tipo: 'estorno_saque', valor: s.valor, descricao: 'Saque recusado · valor devolvido', saqueId: id, em }, ...b.lancamentos]
            : b.lancamentos,
      }));
    },

    /* ---------- Admin ---------- */
    mudarStatusPrestador(id: string, status: StatusPrestador, motivo?: string) {
      const p = banco.prestadores.find((x) => x.id === id) ?? falha('Prestador não encontrado.');
      if (status === 'aprovado' && p.documentos.length < 3) falha('Faltam documentos obrigatórios para aprovar.');
      atualizarPrestador(id, { status, motivoStatus: motivo });
    },
    bloquearCliente: (id: string, bloqueado: boolean) => atualizarCliente(id, { bloqueado }),
    abrirTicket(t: Pick<Ticket, 'assunto' | 'mensagem' | 'pedidoId'> & { autorTipo: Ticket['autorTipo'] }) {
      if (!t.assunto.trim() || !t.mensagem.trim()) falha('Preencha o assunto e a mensagem.');
      const autor = t.autorTipo === 'cliente' ? cliente() : t.autorTipo === 'prestador' ? prestador() : funcionario();
      const novo: Ticket = { ...t, id: novoId('t'), autorId: autor.id, autorNome: autor.nome, status: 'aberto', criadoEm: agora() };
      mudar((b) => ({ ...b, tickets: [novo, ...b.tickets] }));
      return novo;
    },
    responderTicket(id: string, resposta: string) {
      if (!resposta.trim()) falha('Escreva a resposta.');
      mudar((b) => ({ ...b, tickets: b.tickets.map((t) => (t.id === id ? { ...t, resposta: resposta.trim(), status: 'resolvido', resolvidoEm: agora() } : t)) }));
    },
    salvarConfig(c: Partial<Config>) {
      if (c.comissaoPct !== undefined && (isNaN(c.comissaoPct) || c.comissaoPct < 0 || c.comissaoPct > 40)) falha('A comissão deve ficar entre 0% e 40%.');
      mudar((b) => ({ ...b, config: { ...b.config, ...c } }));
    },
    salvarFuncionario(f: Omit<Funcionario, 'id'> & { id?: string }) {
      if (!f.nome.trim() || !/@/.test(f.email)) falha('Informe nome e e-mail válidos.');
      mudar((b) => {
        if (f.id) return { ...b, funcionarios: b.funcionarios.map((x) => (x.id === f.id ? { ...x, ...f, id: x.id } : x)) };
        return { ...b, funcionarios: [...b.funcionarios, { ...f, id: novoId('f') }] };
      });
      return true;
    },

    /* ---------- Demonstração ---------- */
    resetar: () => mudar(() => criarBancoInicial()),
  };
}

export type Acoes = ReturnType<typeof criarAcoes>;
type Store = Acoes & {
  banco: Banco;
  clienteAtual?: Cliente;
  prestadorAtual?: Prestador;
  funcionarioAtual: Funcionario;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [banco, setBanco] = useState<Banco>(carregar);
  const ultimoSalvo = useRef('');
  const mudar = useCallback((fn: (b: Banco) => Banco) => setBanco(fn), []);

  // Salva a cada mudança.
  useEffect(() => {
    if (!web) return;
    const texto = JSON.stringify(banco);
    if (texto === ultimoSalvo.current) return;
    try {
      window.localStorage.setItem(CHAVE, texto);
      ultimoSalvo.current = texto;
    } catch {
      console.warn('[ConserteJá] localStorage cheio: os dados mais recentes não foram salvos.');
    }
  }, [banco]);

  // Outra aba mudou os dados: atualiza esta também.
  useEffect(() => {
    if (!web) return;
    const ouvir = (e: StorageEvent) => {
      if (e.key !== CHAVE) return;
      if (!e.newValue) return setBanco(criarBancoInicial());
      try {
        ultimoSalvo.current = e.newValue;
        setBanco(JSON.parse(e.newValue));
      } catch {
        // ignora
      }
    };
    window.addEventListener('storage', ouvir);
    return () => window.removeEventListener('storage', ouvir);
  }, []);

  const acoes = criarAcoes(banco, mudar);
  const valor = useMemo<Store>(
    () => ({
      ...acoes,
      banco,
      clienteAtual: banco.clientes.find((c) => c.id === banco.sessao.clienteId),
      prestadorAtual: banco.prestadores.find((p) => p.id === banco.sessao.prestadorId),
      funcionarioAtual: banco.funcionarios.find((f) => f.id === banco.sessao.funcionarioId) ?? banco.funcionarios[0],
    }),
    // as ações são recriadas a cada render junto com o banco
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [banco],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore precisa estar dentro de StoreProvider');
  return s;
}
