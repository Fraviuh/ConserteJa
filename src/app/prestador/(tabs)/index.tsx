import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { BadgeStatus, Cartao, Linha, Tela, Titulo, s } from '../../../components/ui';
import { categoriaPorId } from '../../../data/mock';
import { PRESTADOR_DEMO, useStore } from '../../../data/store';
import { cores, espaco, formatarReais } from '../../../theme';

export default function TrabalhosPrestador() {
  const { pedidos } = useStore();
  const meusAtivos = pedidos.filter((p) => p.prestador === PRESTADOR_DEMO && p.status !== 'concluido');
  const disponiveis = pedidos.filter((p) => p.status === 'buscando');
  return (
    <Tela>
      <Titulo sub="Você está online e recebendo pedidos num raio de 10 km.">Olá, Carlos</Titulo>

      {meusAtivos.length ? <Text style={s.subtitulo}>Seus serviços ativos</Text> : null}
      {meusAtivos.map((p) => (
        <Cartao key={p.id} onPress={() => router.push(`/prestador/pedido/${p.id}`)} style={{ borderColor: cores.destaque }}>
          <Text style={s.subtitulo}>{categoriaPorId(p.categoriaId).nome} · {p.cliente}</Text>
          <BadgeStatus status={p.status} />
        </Cartao>
      ))}

      <Text style={s.subtitulo}>Novos pedidos perto de você ({disponiveis.length})</Text>
      {disponiveis.length === 0 ? <Text style={s.suave}>Nenhum pedido novo agora. Você será avisado por notificação.</Text> : null}
      {disponiveis.map((p) => (
        <Cartao key={p.id} onPress={() => router.push(`/prestador/pedido/${p.id}`)}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={s.subtitulo}>{categoriaPorId(p.categoriaId).nome}</Text>
            <Text style={[s.subtitulo, { color: cores.sucesso }]}>{formatarReais(p.valor * 0.85)}</Text>
          </View>
          <Text style={s.suave} numberOfLines={2}>{p.descricao}</Text>
          <View style={{ gap: espaco.xs }}>
            <Linha icone="location" texto={`${p.bairro} · ${p.distanciaKm.toString().replace('.', ',')} km`} />
            <Linha icone="calendar" texto={`${p.data} às ${p.horario}`} />
          </View>
        </Cartao>
      ))}
    </Tela>
  );
}
