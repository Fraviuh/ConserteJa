import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { AbasTexto, BadgeStatus, ItemLista, Tela, Titulo, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId } from '../../../data/mock';
import { CLIENTE_DEMO, useStore } from '../../../data/store';
import { formatarReais } from '../../../theme';

export default function PedidosCliente() {
  const { pedidos } = useStore();
  const [aba, setAba] = useState('Em aberto');
  const meus = pedidos.filter((p) => p.cliente === CLIENTE_DEMO && (aba === 'Em aberto' ? p.status !== 'concluido' : p.status === 'concluido'));
  return (
    <Tela topo>
      <Titulo>Meus pedidos</Titulo>
      <AbasTexto opcoes={['Em aberto', 'Concluídos']} valor={aba} onChange={setAba} />
      {meus.length === 0 ? <Text style={s.suave}>Nada por aqui ainda.</Text> : null}
      {meus.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        return (
          <ItemLista
            key={p.id}
            icone={c.icone as NomeIcone}
            titulo={`${c.nome} · #${p.id}`}
            subDestaque={formatarReais(p.valor)}
            sub={`${p.data} às ${p.horario}${p.avaliacao ? ` · ${'★'.repeat(p.avaliacao)}` : ''}`}
            onPress={() => router.push(`/cliente/pedido/${p.id}`)}
            direita={<BadgeStatus status={p.status} />}
          />
        );
      })}
    </Tela>
  );
}
