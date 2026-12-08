import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { BotaoIcone, Cabecalho, Cartao, GraficoBarras, Indicador, ItemLista, Secao, Tela, Titulo, s } from '../../components/ui';
import { COMISSAO } from '../../data/mock';
import { useStore } from '../../data/store';
import { cores, espaco, formatarReais } from '../../theme';

const pedidosPorDia = [
  { rotulo: '02', valor: 18 },
  { rotulo: '03', valor: 26 },
  { rotulo: '04', valor: 21 },
  { rotulo: '05', valor: 34 },
  { rotulo: '06', valor: 29 },
  { rotulo: '07', valor: 23 },
  { rotulo: '08', valor: 31 },
];

export default function Dashboard() {
  const { pedidos, prestadores } = useStore();
  const ativos = pedidos.filter((p) => p.status !== 'concluido').length;
  const pendentes = prestadores.filter((p) => p.status === 'pendente').length;
  const faturamento = pedidos.reduce((t, p) => t + p.valor, 0) + 18450;
  return (
    <Tela topo>
      <Cabecalho
        nome="Equipe ConserteJá"
        saudacao="Campinas (piloto)"
        acoes={
          <>
            <BotaoIcone icone="notifications-outline" aviso />
            <BotaoIcone icone="log-out-outline" onPress={() => router.replace('/')} />
          </>
        }
      />
      <Titulo>Visão geral</Titulo>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        <Indicador icone="pulse" rotulo="Pedidos ativos agora" valor={String(ativos)} />
        <Indicador icone="person-add" rotulo="Cadastros p/ aprovar" valor={String(pendentes)} />
        <Indicador icone="trending-up" rotulo="Movimentado no mês" valor={formatarReais(faturamento)} />
        <Indicador icone="wallet" rotulo="Comissão no mês" valor={formatarReais(faturamento * COMISSAO)} />
      </View>

      <Cartao>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={s.subtitulo}>Pedidos por dia</Text>
          <Text style={[s.suave, { fontSize: 13 }]}>Dezembro</Text>
        </View>
        <GraficoBarras dados={pedidosPorDia} formatar={(v) => `${v} pedidos`} />
      </Cartao>

      <Secao titulo="Alertas" acao="Ver pedidos" onAcao={() => router.push('/admin/pedidos')} />
      <ItemLista icone="warning-outline" corDestaque={cores.alerta} titulo="Pedido #1051 sem prestador" subDestaque="Atenção" sub="há 25 min" />
      <ItemLista icone="chatbubbles-outline" corDestaque={cores.erro} titulo="1 conflito aguardando mediação" subDestaque="Urgente" />
      <ItemLista
        icone="document-text-outline"
        titulo={`${pendentes} prestadores com documentos`}
        sub="para revisar"
        onPress={() => router.push('/admin/prestadores')}
      />

      <Cartao>
        <Text style={s.subtitulo}>Mais pedidos por categoria</Text>
        {[['Hidráulica', 38], ['Elétrica', 31], ['Chaveiro', 17], ['Montagem de móveis', 14]].map(([nome, pct]) => (
          <View key={nome as string} style={{ gap: 6, marginTop: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: cores.texto, fontSize: 14 }}>{nome}</Text>
              <Text style={[s.suave, { fontSize: 13 }]}>{pct}%</Text>
            </View>
            <View style={{ height: 10, backgroundColor: cores.primariaClara, borderRadius: 5 }}>
              <View style={{ height: 10, width: `${pct as number}%`, backgroundColor: cores.primaria, borderRadius: 5 }} />
            </View>
          </View>
        ))}
      </Cartao>
    </Tela>
  );
}
