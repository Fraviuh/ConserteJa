import { router } from 'expo-router';
import { useState } from 'react';
import { AbasTexto, BadgeStatus, Botao, ItemLista, Tela, Titulo, Vazio, type NomeIcone } from '../../../components/ui';
import { categoriaPorId } from '../../../data/catalogo';
import { useStore } from '../../../data/store';
import type { StatusPedido } from '../../../data/tipos';
import { rotuloData } from '../../../lib/formato';
import { formatarReais } from '../../../theme';

const abas: Record<string, StatusPedido[]> = {
  'Em aberto': ['buscando', 'aceito', 'em_andamento'],
  'Concluídos': ['concluido'],
  'Cancelados': ['cancelado'],
};

export default function PedidosCliente() {
  const { banco, clienteAtual } = useStore();
  const [aba, setAba] = useState('Em aberto');
  if (!clienteAtual) return null;
  const meus = banco.pedidos.filter((p) => p.clienteId === clienteAtual.id && abas[aba].includes(p.status));
  return (
    <Tela topo>
      <Titulo>Meus pedidos</Titulo>
      <AbasTexto opcoes={Object.keys(abas)} valor={aba} onChange={setAba} />
      {meus.length === 0 ? (
        <Vazio
          icone="receipt-outline"
          titulo={aba === 'Em aberto' ? 'Nenhum pedido em aberto' : `Nenhum pedido ${aba.toLowerCase()}`}
          texto={aba === 'Em aberto' ? 'Escolha um serviço com preço fechado e um prestador verificado vai até você.' : undefined}
          acao={aba === 'Em aberto' ? <Botao titulo="Fazer um pedido" icone="add" pequeno onPress={() => router.push('/cliente/novo-pedido')} /> : undefined}
        />
      ) : null}
      {meus.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        return (
          <ItemLista
            key={p.id}
            icone={c.icone as NomeIcone}
            titulo={`${c.nome} · #${p.id}`}
            subDestaque={formatarReais(p.valor)}
            sub={`${rotuloData(p.data)} às ${p.horario}${p.avaliacaoDoCliente ? ` · ${'★'.repeat(p.avaliacaoDoCliente.nota)}` : p.status === 'concluido' ? ' · avaliar' : ''}`}
            onPress={() => router.push(`/cliente/pedido/${p.id}`)}
            direita={<BadgeStatus status={p.status} />}
          />
        );
      })}
    </Tela>
  );
}
