import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useToast } from '../../../components/toast';
import { Aviso, BadgeStatus, Botao, Campo, Cartao, Chat, Estrelas, Fotos, Linha, LinhaDoTempo, Secao, Tela, Titulo, Vazio, s } from '../../../components/ui';
import { categoriaPorId, servicoPorId } from '../../../data/catalogo';
import { liquidoPrestador, prestadoresAptos } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { enderecoCompleto, quando, rotuloData } from '../../../lib/formato';
import { cores, espaco, formatarReais } from '../../../theme';

export default function AdminPedidoDetalhe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { banco, enviarMensagem, cancelarPedido, abrirTicket } = useStore();
  const toast = useToast();
  const [confirmar, setConfirmar] = useState(false);
  const [nota, setNota] = useState('');
  const pedido = banco.pedidos.find((p) => p.id === id);
  if (!pedido) {
    return (
      <Tela topo largo>
        <Vazio icone="search-outline" titulo="Pedido não encontrado" acao={<Botao pequeno titulo="Voltar aos pedidos" onPress={() => router.replace('/admin/pedidos')} />} />
      </Tela>
    );
  }
  const cliente = banco.clientes.find((c) => c.id === pedido.clienteId);
  const prestador = banco.prestadores.find((p) => p.id === pedido.prestadorId);
  const aptos = prestadoresAptos(banco, pedido);
  const tickets = banco.tickets.filter((t) => t.pedidoId === pedido.id);
  const encerrado = pedido.status === 'concluido' || pedido.status === 'cancelado';

  return (
    <Tela topo largo>
      <Text onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin/pedidos'))} style={{ color: cores.primaria, fontWeight: '700' }}>
        ← Pedidos
      </Text>
      <Titulo sub={`${categoriaPorId(pedido.categoriaId).nome} · ${servicoPorId(pedido.categoriaId, pedido.servicoId).nome}`}>Pedido #{pedido.id}</Titulo>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, minWidth: 300, gap: espaco.lg }}>
          <Cartao>
            <BadgeStatus status={pedido.status} />
            <LinhaDoTempo status={pedido.status} eventos={pedido.eventos} />
          </Cartao>
          {pedido.status === 'buscando' && aptos.length === 0 ? (
            <Aviso icone="warning" cor={cores.alerta} titulo="Nenhum prestador apto online" texto={`Não há prestador aprovado e online em ${categoriaPorId(pedido.categoriaId).nome}. Aprove um cadastro pendente ou avise o cliente pelo chat.`} />
          ) : null}
          <Cartao>
            <Text style={s.subtitulo}>Detalhes</Text>
            <Text style={{ color: cores.texto }}>{pedido.descricao}</Text>
            {pedido.fotos.length ? <Fotos fotos={pedido.fotos} tamanho={64} /> : null}
            <Linha icone="person-outline" texto={`Cliente: ${cliente?.nome ?? '—'} · ${cliente?.celular ?? ''}`} />
            <Linha icone="construct-outline" texto={`Prestador: ${prestador ? `${prestador.nome} · ${prestador.celular}` : pedido.status === 'buscando' ? `${aptos.length} aptos avisados` : '—'}`} />
            <Linha icone="calendar-outline" texto={`${rotuloData(pedido.data)} às ${pedido.horario}`} />
            <Linha icone="location-outline" texto={enderecoCompleto(pedido.endereco)} />
            <Linha icone="cash-outline" texto={`${formatarReais(pedido.valor)} · ${pedido.pagamento.detalhe} · ${pedido.pagamento.status}`} />
            <Linha icone="pie-chart-outline" texto={`Comissão ${pedido.comissaoPct}%: ${formatarReais(pedido.valor - liquidoPrestador(pedido))} · repasse ${formatarReais(liquidoPrestador(pedido))}`} />
          </Cartao>
          {pedido.fotosServico.length ? (
            <Cartao>
              <Text style={s.subtitulo}>Fotos do prestador</Text>
              <Fotos fotos={pedido.fotosServico} tamanho={64} />
            </Cartao>
          ) : null}
          {pedido.avaliacaoDoCliente || pedido.avaliacaoDoPrestador ? (
            <Cartao>
              <Text style={s.subtitulo}>Avaliações</Text>
              {pedido.avaliacaoDoCliente ? (
                <>
                  <Text style={s.suave}>Cliente → prestador</Text>
                  <Estrelas nota={pedido.avaliacaoDoCliente.nota} tamanho={18} />
                  {pedido.avaliacaoDoCliente.comentario ? <Text style={{ color: cores.texto }}>“{pedido.avaliacaoDoCliente.comentario}”</Text> : null}
                </>
              ) : null}
              {pedido.avaliacaoDoPrestador ? (
                <>
                  <Text style={s.suave}>Prestador → cliente</Text>
                  <Estrelas nota={pedido.avaliacaoDoPrestador.nota} tamanho={18} />
                </>
              ) : null}
            </Cartao>
          ) : null}
          {!encerrado ? (
            confirmar ? (
              <Cartao>
                <Text style={s.rotulo}>Cancelar o pedido e estornar {formatarReais(pedido.valor)} ao cliente?</Text>
                <View style={{ flexDirection: 'row', gap: espaco.sm }}>
                  <View style={{ flex: 1 }}><Botao titulo="Voltar" variante="secundario" onPress={() => setConfirmar(false)} /></View>
                  <View style={{ flex: 1 }}>
                    <Botao titulo="Cancelar e estornar" variante="perigo" onPress={() => { toast.tentar(() => cancelarPedido(pedido.id, 'suporte'), 'Pedido cancelado e valor estornado.'); setConfirmar(false); }} />
                  </View>
                </View>
              </Cartao>
            ) : (
              <Botao titulo="Cancelar pedido (mediação)" variante="secundario" icone="close-circle-outline" onPress={() => setConfirmar(true)} />
            )
          ) : null}
        </View>

        <View style={{ flex: 1, minWidth: 300, gap: espaco.lg }}>
          <Secao titulo="Chat triplo" />
          <Cartao>
            <Text style={[s.suave, { fontSize: 12 }]}>Você entra na conversa como Suporte. Cliente e prestador veem suas mensagens na hora.</Text>
            <Chat mensagens={pedido.mensagens} eu="suporte" onEnviar={(t) => enviarMensagem(pedido.id, 'suporte', t)} bloqueado={pedido.status === 'cancelado' ? 'Chat encerrado: pedido cancelado.' : undefined} />
          </Cartao>
          <Secao titulo={`Chamados deste pedido (${tickets.length})`} />
          {tickets.map((t) => (
            <Cartao key={t.id}>
              <Text style={s.rotulo}>{t.assunto}</Text>
              <Text style={s.suave}>{t.autorNome} · {quando(t.criadoEm)} · {t.status === 'aberto' ? 'aberto' : 'resolvido'}</Text>
              <Text style={{ color: cores.texto }}>{t.mensagem}</Text>
            </Cartao>
          ))}
          <Campo rotulo="Registrar ocorrência interna" value={nota} onChangeText={setNota} placeholder="Ex.: cliente relatou atraso, acompanhar" multiline />
          <Botao
            titulo="Abrir chamado"
            variante="secundario"
            pequeno
            icone="flag-outline"
            desabilitado={nota.trim().length < 5}
            onPress={() => {
              const ok = toast.tentar(() => abrirTicket({ autorTipo: 'equipe', assunto: `Ocorrência no pedido #${pedido.id}`, mensagem: nota, pedidoId: pedido.id }), 'Chamado registrado.');
              if (ok) setNota('');
            }}
          />
        </View>
      </View>
    </Tela>
  );
}
