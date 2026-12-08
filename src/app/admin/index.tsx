import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Cartao, GraficoBarras, Indicador, ItemLista, Secao, Tela, Titulo, s } from '../../components/ui';
import { metricas, nomeCategoria } from '../../data/consultas';
import { useStore } from '../../data/store';
import { nota, quando } from '../../lib/formato';
import { cores, espaco, formatarReais } from '../../theme';

export default function Dashboard() {
  const { banco } = useStore();
  const m = metricas(banco);
  const alertas = m.semPrestador.length + m.ticketsAbertos.length + m.prestadoresEmAnalise.length + m.saquesPendentes.length;

  return (
    <Tela topo largo>
      <Titulo sub={`Atualizado em tempo real a partir de ${m.total} pedidos, ${banco.clientes.length} clientes e ${banco.prestadores.length} prestadores.`}>Visão geral</Titulo>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        <Indicador icone="pulse" rotulo="Pedidos ativos agora" valor={String(m.ativos.length)} detalhe={m.semPrestador.length ? `${m.semPrestador.length} precisam de atenção` : 'tudo em dia'} cor={m.semPrestador.length ? cores.alerta : cores.primaria} onPress={() => router.replace('/admin/pedidos')} />
        <Indicador icone="cash-outline" rotulo="Pagamentos recebidos" valor={formatarReais(m.recebido)} detalhe={`${formatarReais(m.reservado)} reservados`} />
        <Indicador icone="wallet-outline" rotulo={`Comissão (${banco.config.comissaoPct}% atual)`} valor={formatarReais(m.comissao)} detalhe={`ticket médio ${formatarReais(m.ticketMedio)}`} cor={cores.sucesso} />
        <Indicador icone="star-outline" rotulo="Nota média dos serviços" valor={nota(m.notaMedia)} detalhe={`${m.concluidos.length} concluídos`} cor={cores.alerta} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 3, minWidth: 300, gap: espaco.lg }}>
          <Cartao>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={s.subtitulo}>Pedidos criados por dia</Text>
              <Text style={[s.suave, { fontSize: 13 }]}>últimos 7 dias</Text>
            </View>
            <GraficoBarras dados={m.porDia} formatar={(v) => `${v} ${v === 1 ? 'pedido' : 'pedidos'}`} />
          </Cartao>
          <Cartao>
            <Text style={s.subtitulo}>Pedidos por categoria</Text>
            {m.porCategoria.map((c) => (
              <View key={c.nome} style={{ gap: 6, marginTop: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: cores.texto, fontSize: 14 }}>{c.nome}</Text>
                  <Text style={[s.suave, { fontSize: 13 }]}>{c.qtd} · {c.pct}%</Text>
                </View>
                <View style={{ height: 10, backgroundColor: cores.primariaClara, borderRadius: 5 }}>
                  <View style={{ height: 10, width: `${c.pct}%`, backgroundColor: cores.primaria, borderRadius: 5 }} />
                </View>
              </View>
            ))}
          </Cartao>
        </View>

        <View style={{ flex: 2, minWidth: 280, gap: espaco.md }}>
          <Secao titulo={`Precisa de ação (${alertas})`} />
          {alertas === 0 ? <Text style={s.suave}>Nenhuma pendência no momento.</Text> : null}
          {m.semPrestador.map((p) => (
            <ItemLista
              key={p.id}
              icone="warning-outline"
              corDestaque={cores.alerta}
              titulo={`#${p.id} ${nomeCategoria(p.categoriaId)} sem prestador`}
              sub={`criado ${quando(p.criadoEm)} · ${p.endereco.bairro}`}
              onPress={() => router.push(`/admin/pedido/${p.id}`)}
            />
          ))}
          {m.ticketsAbertos.map((t) => (
            <ItemLista key={t.id} icone="chatbubbles-outline" corDestaque={cores.erro} titulo={t.assunto} sub={`${t.autorNome} · ${quando(t.criadoEm)}`} onPress={() => router.replace('/admin/suporte')} />
          ))}
          {m.prestadoresEmAnalise.map((p) => (
            <ItemLista key={p.id} icone="document-text-outline" titulo={`Aprovar ${p.nome}`} sub={`${p.documentos.length}/3 documentos · ${p.especialidades.map(nomeCategoria).join(', ')}`} onPress={() => router.replace('/admin/prestadores')} />
          ))}
          {m.saquesPendentes.map((x) => (
            <ItemLista
              key={x.id}
              icone="arrow-up-circle-outline"
              corDestaque={cores.sucesso}
              titulo={`Saque Pix de ${banco.prestadores.find((p) => p.id === x.prestadorId)?.nome}`}
              subDestaque={formatarReais(x.valor)}
              sub={quando(x.solicitadoEm)}
              onPress={() => router.replace('/admin/financas')}
            />
          ))}
        </View>
      </View>
    </Tela>
  );
}
