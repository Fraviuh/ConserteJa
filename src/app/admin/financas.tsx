import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { useToast } from '../../components/toast';
import { Botao, Cartao, Indicador, ItemLista, Secao, Tela, Titulo, s } from '../../components/ui';
import { liquidoPrestador, metricas, nomeCategoria, saldoPrestador } from '../../data/consultas';
import { useStore } from '../../data/store';
import { quando } from '../../lib/formato';
import { cores, espaco, formatarReais } from '../../theme';

const corSaque = { pendente: cores.alerta, pago: cores.sucesso, recusado: cores.erro };
const nomeSaque = { pendente: 'Pendente', pago: 'Pago', recusado: 'Recusado' };

export default function AdminFinancas() {
  const { banco, resolverSaque } = useStore();
  const toast = useToast();
  const m = metricas(banco);
  const nome = (id: string) => banco.prestadores.find((p) => p.id === id)?.nome ?? '—';
  const saldosEmCarteira = banco.prestadores.reduce((t, p) => t + Math.max(0, saldoPrestador(banco, p.id)), 0);
  const pagamentos = banco.pedidos.slice(0, 15);

  return (
    <Tela topo largo>
      <Titulo sub={`Comissão atual da plataforma: ${banco.config.comissaoPct}%. Pedidos antigos mantêm a taxa da época.`}>Finanças</Titulo>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        <Indicador icone="arrow-down" rotulo="Recebido (capturado)" valor={formatarReais(m.recebido)} detalhe={`${formatarReais(m.reservado)} reservado em pedidos abertos`} />
        <Indicador icone="pie-chart-outline" rotulo="Comissão da plataforma" valor={formatarReais(m.comissao)} cor={cores.sucesso} detalhe={`${m.concluidos.length} serviços concluídos`} />
        <Indicador icone="people-outline" rotulo="Repassado aos prestadores" valor={formatarReais(m.repasses)} detalhe={`${formatarReais(saldosEmCarteira)} ainda em carteira`} cor={cores.destaque} />
        <Indicador icone="arrow-up" rotulo="Saques pagos via Pix" valor={formatarReais(m.saquesPagos)} detalhe={m.estornado ? `${formatarReais(m.estornado)} estornados a clientes` : undefined} cor={cores.alerta} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, minWidth: 320, gap: espaco.md }}>
          <Secao titulo={`Saques pendentes (${m.saquesPendentes.length})`} />
          {m.saquesPendentes.length === 0 ? <Text style={s.suave}>Nenhum saque aguardando aprovação.</Text> : null}
          {m.saquesPendentes.map((x) => (
            <Cartao key={x.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={s.rotulo}>{nome(x.prestadorId)}</Text>
                <Text style={[s.subtitulo, { color: cores.primaria }]}>{formatarReais(x.valor)}</Text>
              </View>
              <Text style={[s.suave, { fontSize: 13 }]}>Chave Pix: {x.chavePix} · solicitado {quando(x.solicitadoEm)}</Text>
              <View style={{ flexDirection: 'row', gap: espaco.sm }}>
                <View style={{ flex: 1 }}>
                  <Botao titulo="Recusar" variante="secundario" pequeno onPress={() => toast.tentar(() => resolverSaque(x.id, 'recusado'), 'Saque recusado. O valor voltou para a carteira do prestador.')} />
                </View>
                <View style={{ flex: 1 }}>
                  <Botao titulo="Aprovar e pagar" variante="sucesso" pequeno icone="checkmark" onPress={() => toast.tentar(() => resolverSaque(x.id, 'pago'), `Pix de ${formatarReais(x.valor)} enviado para ${nome(x.prestadorId)}.`)} />
                </View>
              </View>
            </Cartao>
          ))}
          <Secao titulo="Histórico de saques" />
          {banco.saques
            .filter((x) => x.status !== 'pendente')
            .map((x) => (
              <ItemLista
                key={x.id}
                icone="arrow-up"
                corDestaque={corSaque[x.status]}
                titulo={`${nome(x.prestadorId)} · ${formatarReais(x.valor)}`}
                subDestaque={nomeSaque[x.status]}
                sub={`${x.resolvidoEm ? quando(x.resolvidoEm) : ''}${x.resolvidoPor ? ` por ${x.resolvidoPor}` : ''}`}
              />
            ))}
        </View>

        <View style={{ flex: 1, minWidth: 320, gap: espaco.md }}>
          <Secao titulo="Pagamentos dos clientes" />
          <Cartao>
            {pagamentos.map((p, i) => (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderColor: cores.borda }}>
                <Text onPress={() => router.push(`/admin/pedido/${p.id}`)} style={{ color: cores.primaria, fontWeight: '700', width: 52 }}>#{p.id}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: cores.texto, fontSize: 14 }} numberOfLines={1}>{nomeCategoria(p.categoriaId)} · {p.pagamento.detalhe}</Text>
                  <Text style={[s.suave, { fontSize: 12 }]}>
                    {p.pagamento.status === 'capturado' ? `comissão ${formatarReais(p.valor - liquidoPrestador(p))} (${p.comissaoPct}%)` : p.pagamento.status === 'autorizado' ? 'reservado, aguardando conclusão' : 'estornado ao cliente'}
                  </Text>
                </View>
                <Text style={{ fontWeight: '700', color: p.pagamento.status === 'estornado' ? cores.textoSuave : cores.texto, textDecorationLine: p.pagamento.status === 'estornado' ? 'line-through' : 'none' }}>
                  {formatarReais(p.valor)}
                </Text>
              </View>
            ))}
          </Cartao>
        </View>
      </View>
    </Tela>
  );
}
