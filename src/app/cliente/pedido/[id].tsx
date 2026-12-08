import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { useState } from 'react';
import { BadgeStatus, Botao, Cartao, Chat, Estrelas, Linha, LinhaDoTempo, Tela, s } from '../../../components/ui';
import { categoriaPorId, type StatusPedido } from '../../../data/mock';
import { useStore } from '../../../data/store';
import { cores, espaco, formatarReais } from '../../../theme';

const proximo: Partial<Record<StatusPedido, StatusPedido>> = { aceito: 'em_andamento', em_andamento: 'concluido' };

export default function AcompanharPedido() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pedidos, enviarMensagem, aceitarPedido, mudarStatus, avaliar } = useStore();
  const [nota, setNota] = useState(0);
  const [compartilhar, setCompartilhar] = useState(false);
  const pedido = pedidos.find((p) => p.id === id);
  if (!pedido) return <Tela><Text>Pedido não encontrado.</Text></Tela>;

  const simular = () => {
    if (pedido.status === 'buscando') aceitarPedido(pedido.id);
    else if (proximo[pedido.status]) mudarStatus(pedido.id, proximo[pedido.status]!);
  };

  return (
    <Tela>
      <Cartao>
        <Text style={s.subtitulo}>
          {categoriaPorId(pedido.categoriaId).nome} · #{pedido.id}
        </Text>
        <BadgeStatus status={pedido.status} />
        <LinhaDoTempo status={pedido.status} />
      </Cartao>

      {pedido.prestador ? (
        <Cartao>
          <Text style={s.subtitulo}>Seu prestador</Text>
          <Linha icone="person-circle" texto={pedido.prestador} direita={<Text style={s.suave}>⭐ 4,9</Text>} />
          <Linha icone="shield-checkmark" texto="Documentos verificados pela ConserteJá" />
        </Cartao>
      ) : null}

      <Cartao>
        <Linha icone="calendar" texto={`${pedido.data} às ${pedido.horario}`} />
        <Linha icone="location" texto={pedido.endereco} />
        <Linha icone="cash" texto={formatarReais(pedido.valor)} />
        <Linha
          icone="navigate-circle"
          texto="Compartilhar minha localização"
          direita={<Text onPress={() => setCompartilhar(!compartilhar)} style={{ color: cores.primaria, fontWeight: '700' }}>{compartilhar ? 'Ligado' : 'Desligado'}</Text>}
        />
      </Cartao>

      {pedido.status === 'concluido' ? (
        <Cartao>
          <Text style={s.subtitulo}>{pedido.avaliacao ? 'Obrigado pela avaliação!' : 'Como foi o serviço?'}</Text>
          <Estrelas nota={pedido.avaliacao ?? nota} onChange={pedido.avaliacao ? undefined : setNota} />
          {!pedido.avaliacao ? <Botao titulo="Enviar avaliação" desabilitado={!nota} onPress={() => avaliar(pedido.id, nota)} /> : null}
        </Cartao>
      ) : null}

      <Cartao>
        <Text style={s.subtitulo}>Chat (você, prestador e suporte)</Text>
        <Chat mensagens={pedido.mensagens} eu="cliente" onEnviar={(t) => enviarMensagem(pedido.id, { autor: 'cliente', texto: t })} />
      </Cartao>

      {pedido.status !== 'concluido' ? (
        <View style={{ gap: espaco.xs }}>
          <Botao titulo="Simular próximo passo (demo)" variante="secundario" icone="play-forward" onPress={simular} />
          <Text style={[s.suave, { textAlign: 'center', fontSize: 12 }]}>Ou abra o app do Prestador e aceite este pedido por lá.</Text>
        </View>
      ) : null}
    </Tela>
  );
}
