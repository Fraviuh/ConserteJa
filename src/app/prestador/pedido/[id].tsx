import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BadgeStatus, Botao, Cartao, Chat, Estrelas, IconeSuave, Linha, Secao, Tela, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId } from '../../../data/mock';
import { PRESTADOR_DEMO, useStore } from '../../../data/store';
import { cores, espaco, formatarReais } from '../../../theme';

export default function DetalhePedidoPrestador() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pedidos, aceitarPedido, recusarPedido, mudarStatus, enviarMensagem } = useStore();
  const [fotos, setFotos] = useState(0);
  const [notaCliente, setNotaCliente] = useState(0);
  const pedido = pedidos.find((p) => p.id === id);
  if (!pedido) return <Tela><Text>Pedido não encontrado.</Text></Tela>;
  const meu = pedido.prestador === PRESTADOR_DEMO;

  return (
    <Tela>
      <Cartao>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
          <IconeSuave icone={categoriaPorId(pedido.categoriaId).icone as NomeIcone} cor={cores.destaque} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.subtitulo}>{categoriaPorId(pedido.categoriaId).nome} · #{pedido.id}</Text>
            <BadgeStatus status={pedido.status} />
          </View>
        </View>
        <Text style={{ color: cores.texto }}>{pedido.descricao}</Text>
        <View style={{ flexDirection: 'row', gap: espaco.sm }}>
          {[1, 2].map((i) => (
            <View key={i} style={{ width: 72, height: 72, borderRadius: 20, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="image" size={28} color={cores.primaria} />
            </View>
          ))}
        </View>
        <Linha icone="person" texto={pedido.cliente} direita={<Text style={s.suave}>⭐ 4,8</Text>} />
        <Linha icone="location" texto={meu ? pedido.endereco : `${pedido.bairro} · endereço completo após aceitar`} />
        <Linha icone="calendar" texto={`${pedido.data} às ${pedido.horario}`} />
        <Linha icone="cash" texto={`Você recebe ${formatarReais(pedido.valor * 0.85)}`} />
      </Cartao>

      {pedido.status === 'buscando' ? (
        <View style={{ flexDirection: 'row', gap: espaco.sm }}>
          <View style={{ flex: 1 }}>
            <Botao titulo="Recusar" variante="secundario" onPress={() => { recusarPedido(pedido.id); router.back(); }} />
          </View>
          <View style={{ flex: 1 }}>
            <Botao titulo="Aceitar" variante="sucesso" icone="checkmark" onPress={() => aceitarPedido(pedido.id)} />
          </View>
        </View>
      ) : null}

      {meu && pedido.status === 'aceito' ? <Botao titulo="Fazer check-in (cheguei)" icone="log-in" onPress={() => mudarStatus(pedido.id, 'em_andamento')} /> : null}

      {meu && pedido.status === 'em_andamento' ? (
        <Cartao>
          <Text style={s.subtitulo}>Fotos do serviço</Text>
          <View style={{ flexDirection: 'row', gap: espaco.sm }}>
            {Array.from({ length: fotos }).map((_, i) => (
              <View key={i} style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="image" size={24} color={cores.primaria} />
              </View>
            ))}
            <Pressable onPress={() => setFotos(fotos + 1)} style={{ width: 64, height: 64, borderRadius: 20, borderWidth: 2, borderStyle: 'dashed', borderColor: cores.primariaMedia, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="camera" size={24} color={cores.primaria} />
            </Pressable>
          </View>
          <Botao titulo="Fazer check-out (concluir)" variante="sucesso" icone="flag" onPress={() => mudarStatus(pedido.id, 'concluido')} />
        </Cartao>
      ) : null}

      {meu && pedido.status === 'concluido' ? (
        <Cartao>
          <Text style={s.subtitulo}>Avalie o cliente</Text>
          <Estrelas nota={notaCliente} onChange={setNotaCliente} />
          {notaCliente ? <Text style={{ color: cores.sucesso }}>Avaliação registrada. Valor liberado na sua carteira!</Text> : null}
        </Cartao>
      ) : null}

      {meu ? <Secao titulo="Chat" /> : null}
      {meu ? (
        <Cartao>
          <Text style={[s.suave, { fontSize: 12 }]}>Você, o cliente e o suporte</Text>
          <Chat mensagens={pedido.mensagens} eu="prestador" onEnviar={(t) => enviarMensagem(pedido.id, { autor: 'prestador', texto: t })} />
        </Cartao>
      ) : null}
    </Tela>
  );
}
