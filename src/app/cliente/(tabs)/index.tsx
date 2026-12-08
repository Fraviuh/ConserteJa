import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { AbasTexto, BadgeStatus, BotaoIcone, BotaoRedondo, Cabecalho, Cartao, IconeSuave, Secao, Tela, Titulo, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId, categorias } from '../../../data/mock';
import { CLIENTE_DEMO, useStore } from '../../../data/store';
import { cores, espaco, formatarReais, sombra } from '../../../theme';

const maisUsados = ['hidraulica', 'eletrica', 'chaveiro', 'eletro'];
const grupos: Record<string, string[]> = {
  Reparos: ['eletrica', 'hidraulica', 'chaveiro', 'eletro'],
  Reformas: ['pintura', 'montagem'],
  Todos: categorias.map((c) => c.id),
};

function novoPedido(categoria: string) {
  router.push({ pathname: '/cliente/novo-pedido', params: { categoria } });
}

export default function InicioCliente() {
  const { pedidos } = useStore();
  const [grupo, setGrupo] = useState('Reparos');
  const ativo = pedidos.find((p) => p.cliente === CLIENTE_DEMO && p.status !== 'concluido');
  return (
    <Tela topo>
      <Cabecalho
        nome="Ana Souza"
        saudacao="Bem-vinda de volta"
        acoes={
          <>
            <BotaoIcone icone="calendar-outline" onPress={() => router.push('/cliente/pedidos')} />
            <BotaoIcone icone="notifications-outline" aviso={!!ativo} onPress={() => ativo && router.push(`/cliente/pedido/${ativo.id}`)} />
          </>
        }
      />

      <Titulo>Do que sua casa{'\n'}precisa hoje?</Titulo>

      {ativo ? (
        <Cartao onPress={() => router.push(`/cliente/pedido/${ativo.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, backgroundColor: cores.primaria }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#ffffff33', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={categoriaPorId(ativo.categoriaId).icone as NomeIcone} size={24} color="#fff" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: '#DCE6FF', fontSize: 13 }}>Pedido em andamento · #{ativo.id}</Text>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{categoriaPorId(ativo.categoriaId).nome}</Text>
            <View style={{ marginTop: 4 }}>
              <View style={{ alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 999 }}>
                <BadgeStatus status={ativo.status} />
              </View>
            </View>
          </View>
          <BotaoRedondo icone="arrow-forward" cor="#ffffff33" onPress={() => router.push(`/cliente/pedido/${ativo.id}`)} />
        </Cartao>
      ) : null}

      <Secao titulo="Mais pedidos" acao="+ novo pedido" pilula onAcao={() => novoPedido(categorias[0].id)} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espaco.md, paddingVertical: 6, paddingHorizontal: 2 }}>
        {maisUsados.map((id) => {
          const c = categoriaPorId(id);
          return (
            <Pressable key={id} onPress={() => novoPedido(id)} style={({ pressed }) => [{ width: 96, height: 96, borderRadius: 48, backgroundColor: cores.cartao, alignItems: 'center', justifyContent: 'center', gap: 6, opacity: pressed ? 0.8 : 1 }, sombra]}>
              <Ionicons name={c.icone as NomeIcone} size={26} color={cores.primaria} />
              <Text style={{ fontSize: 11, fontWeight: '600', color: cores.texto }} numberOfLines={1}>{c.nome}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <AbasTexto opcoes={Object.keys(grupos)} valor={grupo} onChange={setGrupo} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        {grupos[grupo].map((id) => {
          const c = categoriaPorId(id);
          return (
            <Cartao key={id} onPress={() => novoPedido(id)} style={{ flexBasis: '46%', flexGrow: 1, minHeight: 170, justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <IconeSuave icone={c.icone as NomeIcone} tamanho={64} cor={cores.destaque} />
                <BotaoRedondo icone="add" onPress={() => novoPedido(id)} />
              </View>
              <View>
                <Text style={[s.rotulo, { fontSize: 14 }]} numberOfLines={1} adjustsFontSizeToFit>{c.nome}</Text>
                <Text style={[s.suave, { fontSize: 12 }]}>desde {formatarReais(c.precoBase).replace(',00', '')}</Text>
              </View>
            </Cartao>
          );
        })}
      </View>
    </Tela>
  );
}
