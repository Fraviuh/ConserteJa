import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useToast } from '../../../components/toast';
import { Aviso, BadgeStatus, Botao, Campo, Cartao, Chat, Estrelas, Fotos, IconeSuave, Linha, LinhaDoTempo, Secao, Tela, Vazio, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId, servicoPorId } from '../../../data/catalogo';
import { distanciaAte, liquidoPrestador, reputacaoCliente } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { enderecoCompleto, hora, nota, primeiroNome, rotuloData } from '../../../lib/formato';
import { abrirMapa, escolherFotos, ligar } from '../../../lib/navegador';
import { cores, espaco, formatarReais } from '../../../theme';

export default function DetalhePedidoPrestador() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { banco, prestadorAtual, aceitarPedido, recusarPedido, iniciarServico, concluirServico, adicionarFotosServico, enviarMensagem, avaliarCliente } = useStore();
  const toast = useToast();
  const [estrelas, setEstrelas] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [confirmarFim, setConfirmarFim] = useState(false);
  if (!prestadorAtual) return <Redirect href="/prestador/entrar" />;
  const eu = prestadorAtual;
  const pedido = banco.pedidos.find((p) => p.id === id);
  const meu = pedido?.prestadorId === eu.id;
  const visivel = pedido && (meu || (pedido.status === 'buscando' && eu.especialidades.includes(pedido.categoriaId)));
  if (!pedido || !visivel) {
    return (
      <Tela>
        <Vazio icone="briefcase-outline" titulo="Pedido indisponível" texto="Ele pode ter sido aceito por outro prestador ou cancelado pelo cliente." acao={<Botao pequeno titulo="Voltar aos trabalhos" onPress={() => router.replace('/prestador')} />} />
      </Tela>
    );
  }
  const cat = categoriaPorId(pedido.categoriaId);
  const cliente = banco.clientes.find((c) => c.id === pedido.clienteId);
  const repCli = cliente ? reputacaoCliente(banco, cliente.id) : undefined;
  const d = distanciaAte(eu, pedido);
  const recusei = pedido.recusadoPor.includes(eu.id);

  const addFotos = async () => {
    setEnviandoFoto(true);
    try {
      const novas = await escolherFotos(6 - pedido.fotosServico.length);
      if (novas.length) {
        adicionarFotosServico(pedido.id, novas);
        toast.sucesso('Fotos enviadas ao cliente.');
      }
    } catch (e) {
      toast.erro((e as Error).message);
    } finally {
      setEnviandoFoto(false);
    }
  };

  return (
    <Tela>
      <Cartao>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
          <IconeSuave icone={cat.icone as NomeIcone} cor={cores.destaque} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.subtitulo}>{cat.nome} · #{pedido.id}</Text>
            <Text style={[s.suave, { fontSize: 13 }]}>{servicoPorId(pedido.categoriaId, pedido.servicoId).nome}</Text>
            <BadgeStatus status={pedido.status} />
          </View>
        </View>
        {meu ? <LinhaDoTempo status={pedido.status} eventos={pedido.eventos} /> : null}
        <Text style={{ color: cores.texto }}>{pedido.descricao}</Text>
        {pedido.fotos.length ? <Fotos fotos={pedido.fotos} tamanho={68} /> : <Text style={[s.suave, { fontSize: 12 }]}>O cliente não enviou fotos.</Text>}
        <Linha
          icone="person"
          texto={cliente?.nome ?? 'Cliente'}
          direita={<Text style={s.suave}>{repCli?.nota ? `⭐ ${nota(repCli.nota)}` : 'novo cliente'}</Text>}
        />
        <Linha
          icone="location"
          texto={meu ? enderecoCompleto(pedido.endereco) : `${pedido.endereco.bairro}${d !== undefined ? ` · ${d.toFixed(1).replace('.', ',')} km` : ''} · endereço completo após aceitar`}
          onPress={meu ? () => abrirMapa(pedido.endereco.lat !== undefined ? { lat: pedido.endereco.lat, lng: pedido.endereco.lng! } : enderecoCompleto(pedido.endereco)) : undefined}
        />
        <Linha icone="calendar" texto={`${rotuloData(pedido.data)} às ${pedido.horario}`} />
        <Linha icone="cash" texto={`Você recebe ${formatarReais(liquidoPrestador(pedido))} (valor ${formatarReais(pedido.valor)} − ${pedido.comissaoPct}% de comissão)`} />
        {meu && pedido.localizacaoCliente ? (
          <Linha icone="navigate-circle" texto={`Cliente compartilhou a localização às ${hora(pedido.localizacaoCliente.em)}`} onPress={() => abrirMapa(pedido.localizacaoCliente!)} />
        ) : null}
        {meu && cliente && pedido.status !== 'concluido' && pedido.status !== 'cancelado' ? <Linha icone="call" texto={`Ligar para ${primeiroNome(cliente.nome)}`} onPress={() => ligar(cliente.celular)} /> : null}
      </Cartao>

      {pedido.status === 'buscando' && !recusei ? (
        eu.status !== 'aprovado' ? (
          <Aviso icone="hourglass-outline" cor={cores.alerta} titulo="Aguardando aprovação" texto="Você poderá aceitar pedidos assim que seu cadastro for aprovado." />
        ) : (
          <View style={{ flexDirection: 'row', gap: espaco.sm }}>
            <View style={{ flex: 1 }}>
              <Botao
                titulo="Recusar"
                variante="secundario"
                onPress={() => {
                  toast.tentar(() => recusarPedido(pedido.id), 'Pedido recusado. Ele segue disponível para outros prestadores.');
                  if (router.canGoBack()) router.back(); else router.replace('/prestador');
                }}
              />
            </View>
            <View style={{ flex: 2 }}>
              <Botao titulo="Aceitar pedido" variante="sucesso" icone="checkmark" onPress={() => toast.tentar(() => aceitarPedido(pedido.id), 'Pedido aceito! O cliente já foi avisado.')} />
            </View>
          </View>
        )
      ) : null}
      {recusei && pedido.status === 'buscando' ? <Text style={[s.suave, { textAlign: 'center' }]}>Você recusou este pedido.</Text> : null}

      {meu && pedido.status === 'aceito' ? (
        <Botao titulo="Fazer check-in (cheguei e vou começar)" icone="log-in" onPress={() => toast.tentar(() => iniciarServico(pedido.id), 'Check-in registrado. Bom trabalho!')} />
      ) : null}

      {meu && (pedido.status === 'em_andamento' || pedido.status === 'concluido') ? (
        <Cartao>
          <Text style={s.subtitulo}>Fotos do serviço</Text>
          <Text style={[s.suave, { fontSize: 12 }]}>Antes/depois ajudam em caso de dúvida e aparecem para o cliente.</Text>
          <Fotos fotos={pedido.fotosServico} max={6} tamanho={64} carregando={enviandoFoto} onAdicionar={pedido.status === 'em_andamento' ? addFotos : undefined} />
          {pedido.status === 'em_andamento' ? (
            confirmarFim ? (
              <View style={{ gap: espaco.sm }}>
                <Text style={s.rotulo}>Confirmar que o serviço foi concluído?</Text>
                <View style={{ flexDirection: 'row', gap: espaco.sm }}>
                  <View style={{ flex: 1 }}><Botao titulo="Ainda não" variante="secundario" onPress={() => setConfirmarFim(false)} /></View>
                  <View style={{ flex: 1 }}>
                    <Botao titulo="Concluir" variante="sucesso" icone="flag" onPress={() => toast.tentar(() => concluirServico(pedido.id), (v) => `Serviço concluído! ${formatarReais(v)} creditados na sua carteira.`)} />
                  </View>
                </View>
              </View>
            ) : (
              <Botao titulo="Fazer check-out (concluir serviço)" variante="sucesso" icone="flag" onPress={() => setConfirmarFim(true)} />
            )
          ) : null}
        </Cartao>
      ) : null}

      {meu && pedido.status === 'concluido' ? (
        <Cartao>
          {pedido.avaliacaoDoPrestador ? (
            <>
              <Text style={s.subtitulo}>Sua avaliação do cliente</Text>
              <Estrelas nota={pedido.avaliacaoDoPrestador.nota} />
            </>
          ) : (
            <>
              <Text style={s.subtitulo}>Avalie {cliente ? primeiroNome(cliente.nome) : 'o cliente'}</Text>
              <Estrelas nota={estrelas} onChange={setEstrelas} />
              <Campo rotulo="Comentário (opcional)" value={comentario} onChangeText={setComentario} placeholder="Local preparado, comunicação..." />
              <Botao titulo="Enviar avaliação" desabilitado={!estrelas} onPress={() => toast.tentar(() => avaliarCliente(pedido.id, estrelas, comentario), 'Avaliação registrada.')} />
            </>
          )}
          {pedido.avaliacaoDoCliente ? (
            <Text style={s.suave}>
              O cliente te deu {pedido.avaliacaoDoCliente.nota} ★{pedido.avaliacaoDoCliente.comentario ? `: “${pedido.avaliacaoDoCliente.comentario}”` : ''}
            </Text>
          ) : null}
        </Cartao>
      ) : null}

      {meu ? (
        <>
          <Secao titulo="Chat do pedido" />
          <Cartao>
            <Text style={[s.suave, { fontSize: 12 }]}>Você, {cliente ? primeiroNome(cliente.nome) : 'o cliente'} e o suporte ConserteJá</Text>
            <Chat mensagens={pedido.mensagens} eu="prestador" onEnviar={(t) => enviarMensagem(pedido.id, 'prestador', t)} bloqueado={pedido.status === 'cancelado' ? 'Chat encerrado: pedido cancelado.' : undefined} />
          </Cartao>
          <Botao titulo="Preciso de ajuda com este pedido" variante="secundario" icone="help-buoy-outline" onPress={() => router.push({ pathname: '/prestador/suporte', params: { pedido: pedido.id } })} />
        </>
      ) : null}
    </Tela>
  );
}
