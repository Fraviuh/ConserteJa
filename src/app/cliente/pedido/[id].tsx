import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { useState } from 'react';
import { Avatar, BadgeStatus, Botao, BotaoRedondo, Cartao, Chat, Estrelas, IconeSuave, Linha, LinhaDoTempo, Radar, Secao, Tela, s, type NomeIcone } from '../../../components/ui';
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
      {pedido.status === 'buscando' ? (
        <View style={{ alignItems: 'center', gap: espaco.sm, paddingVertical: espaco.md }}>
          <Radar icone={categoriaPorId(pedido.categoriaId).icone as NomeIcone} />
          <Text style={[s.subtitulo, { marginTop: espaco.sm }]}>Procurando um prestador...</Text>
          <Text style={[s.suave, { textAlign: 'center' }]}>Avisamos os profissionais verificados mais próximos de você.</Text>
        </View>
      ) : null}

      <Cartao>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
          <IconeSuave icone={categoriaPorId(pedido.categoriaId).icone as NomeIcone} cor={cores.destaque} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.subtitulo}>
              {categoriaPorId(pedido.categoriaId).nome} · #{pedido.id}
            </Text>
            <BadgeStatus status={pedido.status} />
          </View>
        </View>
        <View style={{ marginTop: espaco.sm }}>
          <LinhaDoTempo status={pedido.status} />
        </View>
      </Cartao>

      {pedido.prestador ? (
        <>
          <Secao titulo="Seu prestador" />
          <Cartao style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
            <Avatar nome={pedido.prestador} tamanho={52} cor={cores.destaque} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.rotulo}>{pedido.prestador}</Text>
              <Text style={[s.suave, { fontSize: 13 }]}>⭐ 4,9 · documentos verificados</Text>
            </View>
            <BotaoRedondo icone="call" tamanho={42} onPress={() => {}} />
          </Cartao>
        </>
      ) : null}

      <Secao titulo="Detalhes" />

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

      <Secao titulo="Chat" />
      <Cartao>
        <Text style={[s.suave, { fontSize: 12 }]}>Você, o prestador e o suporte</Text>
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
