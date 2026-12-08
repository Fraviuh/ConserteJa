import { router } from 'expo-router';
import { Text } from 'react-native';
import { BadgeStatus, Cartao, Estrelas, Tela, s } from '../../../components/ui';
import { categoriaPorId } from '../../../data/mock';
import { CLIENTE_DEMO, useStore } from '../../../data/store';
import { formatarReais } from '../../../theme';

export default function PedidosCliente() {
  const { pedidos } = useStore();
  const meus = pedidos.filter((p) => p.cliente === CLIENTE_DEMO);
  return (
    <Tela>
      {meus.map((p) => (
        <Cartao key={p.id} onPress={() => router.push(`/cliente/pedido/${p.id}`)}>
          <Text style={s.subtitulo}>
            {categoriaPorId(p.categoriaId).nome} · #{p.id}
          </Text>
          <Text style={s.suave}>
            {p.data} às {p.horario} · {formatarReais(p.valor)}
          </Text>
          <BadgeStatus status={p.status} />
          {p.avaliacao ? <Estrelas nota={p.avaliacao} tamanho={16} /> : null}
        </Cartao>
      ))}
    </Tela>
  );
}
