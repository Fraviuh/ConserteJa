import { bairrosCampinas, categoriaPorId, categorias } from './catalogo';
import type { Banco, Pedido, Prestador } from './tipos';
import { distanciaKm, isoLocal, minutosDesde } from '../lib/formato';

// Tudo que aparece em métricas, notas e saldos é calculado a partir da base,
// nunca digitado à mão.

const media = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : undefined);

export function saldoPrestador(b: Banco, prestadorId: string) {
  return Math.round(b.lancamentos.filter((l) => l.prestadorId === prestadorId).reduce((t, l) => t + l.valor, 0) * 100) / 100;
}

export function reputacaoPrestador(b: Banco, prestadorId: string) {
  const feitos = b.pedidos.filter((p) => p.prestadorId === prestadorId && p.status === 'concluido');
  const notas = feitos.map((p) => p.avaliacaoDoCliente?.nota).filter((n): n is number => !!n);
  return { nota: media(notas), avaliacoes: notas.length, servicos: feitos.length };
}

export function reputacaoCliente(b: Banco, clienteId: string) {
  const feitos = b.pedidos.filter((p) => p.clienteId === clienteId && p.status === 'concluido');
  const notas = feitos.map((p) => p.avaliacaoDoPrestador?.nota).filter((n): n is number => !!n);
  return { nota: media(notas), avaliacoes: notas.length, servicos: feitos.length };
}

export const liquidoPrestador = (p: Pedido) => Math.round(p.valor * (1 - p.comissaoPct / 100) * 100) / 100;

export function coordenadasPedido(p: Pedido) {
  if (p.endereco.lat !== undefined && p.endereco.lng !== undefined) return { lat: p.endereco.lat, lng: p.endereco.lng };
  return bairrosCampinas[p.endereco.bairro];
}

export function distanciaAte(prestador: Prestador, p: Pedido) {
  const base = bairrosCampinas[prestador.bairroBase];
  const destino = coordenadasPedido(p);
  return base && destino ? distanciaKm(base, destino) : undefined;
}

/** Pedidos que este prestador pode aceitar agora. */
export function pedidosDisponiveis(b: Banco, prestador: Prestador) {
  if (prestador.status !== 'aprovado' || !prestador.online) return [];
  return b.pedidos.filter((p) => {
    if (p.status !== 'buscando' || p.recusadoPor.includes(prestador.id)) return false;
    if (!prestador.especialidades.includes(p.categoriaId)) return false;
    const d = distanciaAte(prestador, p);
    return d === undefined || d <= prestador.raioKm;
  });
}

/** Prestadores aprovados e online que poderiam atender o pedido. */
export function prestadoresAptos(b: Banco, p: Pedido) {
  return b.prestadores.filter((x) => x.status === 'aprovado' && x.online && x.especialidades.includes(p.categoriaId) && !p.recusadoPor.includes(x.id));
}

export function metricas(b: Banco) {
  const validos = b.pedidos.filter((p) => p.status !== 'cancelado');
  const concluidos = b.pedidos.filter((p) => p.status === 'concluido');
  const ativos = b.pedidos.filter((p) => ['buscando', 'aceito', 'em_andamento'].includes(p.status));
  const recebido = b.pedidos.filter((p) => p.pagamento.status === 'capturado').reduce((t, p) => t + p.valor, 0);
  const reservado = b.pedidos.filter((p) => p.pagamento.status === 'autorizado').reduce((t, p) => t + p.valor, 0);
  const estornado = b.pedidos.filter((p) => p.pagamento.status === 'estornado').reduce((t, p) => t + p.valor, 0);
  const comissao = concluidos.reduce((t, p) => t + (p.valor * p.comissaoPct) / 100, 0);
  const repasses = concluidos.reduce((t, p) => t + liquidoPrestador(p), 0);
  const saquesPagos = b.saques.filter((s) => s.status === 'pago').reduce((t, s) => t + s.valor, 0);
  const saquesPendentes = b.saques.filter((s) => s.status === 'pendente');
  const notas = concluidos.map((p) => p.avaliacaoDoCliente?.nota).filter((n): n is number => !!n);

  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return isoLocal(d);
  });
  const porDia = dias.map((iso) => ({
    rotulo: iso.slice(8, 10),
    valor: b.pedidos.filter((p) => isoLocal(new Date(p.criadoEm)) === iso).length,
  }));

  const porCategoria = categorias
    .map((c) => ({ nome: c.nome, qtd: validos.filter((p) => p.categoriaId === c.id).length }))
    .sort((a, c) => c.qtd - a.qtd)
    .map((x) => ({ ...x, pct: validos.length ? Math.round((x.qtd / validos.length) * 100) : 0 }));

  const semPrestador = b.pedidos.filter((p) => p.status === 'buscando' && (prestadoresAptos(b, p).length === 0 || minutosDesde(p.criadoEm) > 30));

  return {
    total: b.pedidos.length,
    ativos,
    concluidos,
    recebido,
    reservado,
    estornado,
    comissao,
    repasses,
    saquesPagos,
    saquesPendentes,
    ticketMedio: validos.length ? validos.reduce((t, p) => t + p.valor, 0) / validos.length : 0,
    notaMedia: media(notas),
    porDia,
    porCategoria,
    semPrestador,
    prestadoresEmAnalise: b.prestadores.filter((p) => p.status === 'em_analise'),
    ticketsAbertos: b.tickets.filter((t) => t.status === 'aberto'),
    clientesAtivos: new Set(validos.map((p) => p.clienteId)).size,
  };
}

export const nomeCategoria = (id: string) => categoriaPorId(id).nome;
