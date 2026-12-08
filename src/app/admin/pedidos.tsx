import { Text, View } from 'react-native';
import { BadgeStatus, Cartao, Tela, s } from '../../components/ui';
import { categoriaPorId } from '../../data/mock';
import { useStore } from '../../data/store';
import { formatarReais } from '../../theme';

export default function AdminPedidos() {
  const { pedidos } = useStore();
  return (
    <Tela>
      <Text style={s.suave}>Monitoramento em tempo real (atualiza quando cliente ou prestador agem no app).</Text>
      {pedidos.map((p) => (
        <Cartao key={p.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={s.subtitulo}>#{p.id} · {categoriaPorId(p.categoriaId).nome}</Text>
            <Text style={s.subtitulo}>{formatarReais(p.valor)}</Text>
          </View>
          <Text style={s.suave}>Cliente: {p.cliente} · Prestador: {p.prestador ?? '—'}</Text>
          <Text style={s.suave}>{p.bairro} · {p.data} às {p.horario} · {p.mensagens.length} mensagens no chat</Text>
          <BadgeStatus status={p.status} />
        </Cartao>
      ))}
    </Tela>
  );
}
