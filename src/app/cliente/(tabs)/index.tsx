import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { BadgeStatus, Cartao, Tela, Titulo, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId, categorias } from '../../../data/mock';
import { CLIENTE_DEMO, useStore } from '../../../data/store';
import { cores, espaco, formatarReais } from '../../../theme';

export default function InicioCliente() {
  const { pedidos } = useStore();
  const ativo = pedidos.find((p) => p.cliente === CLIENTE_DEMO && p.status !== 'concluido');
  return (
    <Tela>
      <Titulo sub="Do que sua casa precisa hoje?">Olá, Ana 👋</Titulo>

      {ativo ? (
        <Cartao onPress={() => router.push(`/cliente/pedido/${ativo.id}`)} style={{ borderColor: cores.primaria }}>
          <Text style={s.suave}>Pedido em andamento</Text>
          <Text style={s.subtitulo}>{categoriaPorId(ativo.categoriaId).nome} · #{ativo.id}</Text>
          <BadgeStatus status={ativo.status} />
        </Cartao>
      ) : null}

      <Text style={s.subtitulo}>Categorias</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        {categorias.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => router.push({ pathname: '/cliente/novo-pedido', params: { categoria: c.id } })}
            style={({ pressed }) => [s.cartao, { width: '47%', alignItems: 'flex-start', opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={{ backgroundColor: cores.fundo, padding: 10, borderRadius: 12 }}>
              <Ionicons name={c.icone as NomeIcone} size={24} color={cores.destaque} />
            </View>
            <Text style={s.rotulo}>{c.nome}</Text>
            <Text style={s.suave}>a partir de {formatarReais(c.precoBase)}</Text>
          </Pressable>
        ))}
      </View>
    </Tela>
  );
}
