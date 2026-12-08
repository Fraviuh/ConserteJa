import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useToast } from '../../../components/toast';
import { Avatar, BadgeStatus, Botao, BotaoRedondo, Campo, Cartao, Chat, Estrelas, Fotos, IconeSuave, Interruptor, Linha, LinhaDoTempo, Radar, Secao, Tela, Vazio, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId, servicoPorId } from '../../../data/catalogo';
import { prestadoresAptos, reputacaoPrestador } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { enderecoCompleto, hora, nota, primeiroNome, rotuloData } from '../../../lib/formato';
import { ligar, pegarPosicao } from '../../../lib/navegador';
import { cores, espaco, formatarReais } from '../../../theme';

export default function AcompanharPedido() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { banco, clienteAtual, enviarMensagem, cancelarPedido, compartilharLocalizacao, avaliarPrestador } = useStore();
  const toast = useToast();
  const [estrelas, setEstrelas] = useState(0);
  const [comentario, setComentario] = useState('');
  const [localizando, setLocalizando] = useState(false);
  const [confirmarCancelar, setConfirmarCancelar] = useState(false);
  if (!clienteAtual) return <Redirect href="/cliente/entrar" />;
  const pedido = banco.pedidos.find((p) => p.id === id && p.clienteId === clienteAtual.id);
  if (!pedido) {
    return (
      <Tela>
        <Vazio icone="search-outline" titulo="Pedido não encontrado" texto="Ele pode ter sido removido ao resetar os dados de demonstração." acao={<Botao pequeno titulo="Ver meus pedidos" onPress={() => router.replace('/cliente/pedidos')} />} />
      </Tela>
    );
  }
  const cat = categoriaPorId(pedido.categoriaId);
  const sv = servicoPorId(pedido.categoriaId, pedido.servicoId);
  const prestador = banco.prestadores.find((p) => p.id === pedido.prestadorId);
  const rep = prestador ? reputacaoPrestador(banco, prestador.id) : undefined;
  const aptos = prestadoresAptos(banco, pedido).length;
  const ativo = ['buscando', 'aceito', 'em_andamento'].includes(pedido.status);

  const alternarLocalizacao = async (ligado: boolean) => {
    if (!ligado) {
      compartilharLocalizacao(pedido.id, null);
      return toast.info('Você parou de compartilhar sua localização.');
    }
    setLocalizando(true);
    try {
      const pos = await pegarPosicao();
      compartilharLocalizacao(pedido.id, pos);
      toast.sucesso('Localização compartilhada com o prestador deste pedido.');
    } catch (e) {
      toast.erro((e as Error).message);
    } finally {
      setLocalizando(false);
    }
  };

  return (
    <Tela>
      {pedido.status === 'buscando' ? (
        <View style={{ alignItems: 'center', gap: espaco.sm, paddingVertical: espaco.sm }}>
          <Radar icone={cat.icone as NomeIcone} tamanho={200} />
          <Text style={[s.subtitulo, { marginTop: espaco.sm }]}>Procurando um prestador...</Text>
          <Text style={[s.suave, { textAlign: 'center' }]}>
            {aptos > 0
              ? `${aptos} ${aptos === 1 ? 'prestador verificado de' : 'prestadores verificados de'} ${cat.nome} ${aptos === 1 ? 'foi avisado' : 'foram avisados'}. Você recebe uma mensagem aqui assim que alguém aceitar.`
              : `Nenhum prestador de ${cat.nome} está disponível agora. Nossa equipe já foi alertada e vai buscar alguém para o seu horário.`}
          </Text>
        </View>
      ) : null}

      <Cartao>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
          <IconeSuave icone={cat.icone as NomeIcone} cor={cores.destaque} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.subtitulo}>{cat.nome} · #{pedido.id}</Text>
            <Text style={[s.suave, { fontSize: 13 }]}>{sv.nome}</Text>
            <BadgeStatus status={pedido.status} />
          </View>
        </View>
        <View style={{ marginTop: espaco.sm }}>
          <LinhaDoTempo status={pedido.status} eventos={pedido.eventos} />
        </View>
      </Cartao>

      {prestador ? (
        <>
          <Secao titulo="Seu prestador" />
          <Cartao style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
            <Avatar nome={prestador.nome} tamanho={52} cor={cores.destaque} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.rotulo}>{prestador.nome}</Text>
              <Text style={[s.suave, { fontSize: 13 }]}>
                {rep?.nota ? `⭐ ${nota(rep.nota)} (${rep.avaliacoes}) · ` : ''}documentos verificados
              </Text>
            </View>
            {ativo ? <BotaoRedondo icone="call" tamanho={42} onPress={() => ligar(prestador.celular)} /> : null}
          </Cartao>
        </>
      ) : null}

      <Secao titulo="Detalhes" />
      <Cartao>
        <Text style={{ color: cores.texto }}>{pedido.descricao}</Text>
        {pedido.fotos.length ? <Fotos fotos={pedido.fotos} tamanho={64} /> : null}
        <Linha icone="calendar" texto={`${rotuloData(pedido.data)} às ${pedido.horario}`} />
        <Linha icone="location" texto={enderecoCompleto(pedido.endereco)} />
        <Linha
          icone="cash"
          texto={`${formatarReais(pedido.valor)} · ${pedido.pagamento.detalhe} · ${pedido.pagamento.status === 'autorizado' ? 'reservado' : pedido.pagamento.status === 'capturado' ? 'pago' : 'estornado'}`}
        />
        {ativo && pedido.status !== 'buscando' ? (
          <Linha
            icone="navigate-circle"
            texto={pedido.localizacaoCliente ? `Compartilhando localização desde ${hora(pedido.localizacaoCliente.em)}` : 'Compartilhar minha localização com o prestador'}
            direita={localizando ? <ActivityIndicator color={cores.primaria} /> : <Interruptor valor={!!pedido.localizacaoCliente} onChange={alternarLocalizacao} />}
          />
        ) : null}
      </Cartao>

      {pedido.fotosServico.length ? (
        <>
          <Secao titulo="Fotos enviadas pelo prestador" />
          <Fotos fotos={pedido.fotosServico} tamanho={64} />
        </>
      ) : null}

      {pedido.status === 'concluido' ? (
        <Cartao>
          {pedido.avaliacaoDoCliente ? (
            <>
              <Text style={s.subtitulo}>Sua avaliação</Text>
              <Estrelas nota={pedido.avaliacaoDoCliente.nota} />
              {pedido.avaliacaoDoCliente.comentario ? <Text style={s.suave}>“{pedido.avaliacaoDoCliente.comentario}”</Text> : null}
            </>
          ) : (
            <>
              <Text style={s.subtitulo}>Como foi o serviço{prestador ? ` com ${primeiroNome(prestador.nome)}` : ''}?</Text>
              <Estrelas nota={estrelas} onChange={setEstrelas} />
              <Campo rotulo="Comentário (opcional)" value={comentario} onChangeText={setComentario} placeholder="Pontualidade, cuidado, limpeza..." multiline />
              <Botao
                titulo="Enviar avaliação"
                desabilitado={!estrelas}
                onPress={() => toast.tentar(() => avaliarPrestador(pedido.id, estrelas, comentario), 'Obrigado! Sua avaliação foi registrada.')}
              />
            </>
          )}
        </Cartao>
      ) : null}

      <Secao titulo="Chat do pedido" />
      <Cartao>
        <Text style={[s.suave, { fontSize: 12 }]}>Você, {prestador ? primeiroNome(prestador.nome) : 'o prestador'} e o suporte ConserteJá</Text>
        <Chat
          mensagens={pedido.mensagens}
          eu="cliente"
          bloqueado={pedido.status === 'cancelado' ? 'Chat encerrado: pedido cancelado.' : undefined}
          onEnviar={(t) => enviarMensagem(pedido.id, 'cliente', t)}
        />
      </Cartao>

      {pedido.status === 'buscando' ? (
        confirmarCancelar ? (
          <Cartao>
            <Text style={s.rotulo}>Cancelar o pedido #{pedido.id}?</Text>
            <Text style={s.suave}>O valor de {formatarReais(pedido.valor)} será estornado integralmente.</Text>
            <View style={{ flexDirection: 'row', gap: espaco.sm }}>
              <View style={{ flex: 1 }}><Botao titulo="Voltar" variante="secundario" onPress={() => setConfirmarCancelar(false)} /></View>
              <View style={{ flex: 1 }}>
                <Botao titulo="Cancelar pedido" variante="perigo" onPress={() => toast.tentar(() => cancelarPedido(pedido.id, 'cliente'), 'Pedido cancelado e valor estornado.')} />
              </View>
            </View>
          </Cartao>
        ) : (
          <Botao titulo="Cancelar pedido" variante="secundario" icone="close-circle-outline" onPress={() => setConfirmarCancelar(true)} />
        )
      ) : null}
      <Botao titulo="Preciso de ajuda com este pedido" variante="secundario" icone="help-buoy-outline" onPress={() => router.push({ pathname: '/cliente/suporte', params: { pedido: pedido.id } })} />
    </Tela>
  );
}
