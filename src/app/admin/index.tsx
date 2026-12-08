import { Text, View } from 'react-native';
import { Cartao, Indicador, Linha, Tela, Titulo, s } from '../../components/ui';
import { COMISSAO } from '../../data/mock';
import { useStore } from '../../data/store';
import { cores, espaco, formatarReais } from '../../theme';

export default function Dashboard() {
  const { pedidos, prestadores } = useStore();
  const ativos = pedidos.filter((p) => p.status !== 'concluido').length;
  const pendentes = prestadores.filter((p) => p.status === 'pendente').length;
  const faturamento = pedidos.reduce((t, p) => t + p.valor, 0) + 18450;
  return (
    <Tela>
      <Titulo sub="Visão geral da operação · Campinas (piloto)">Painel ConserteJá</Titulo>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        <Indicador icone="pulse" rotulo="Pedidos ativos agora" valor={String(ativos)} />
        <Indicador icone="person-add" rotulo="Cadastros p/ aprovar" valor={String(pendentes)} />
        <Indicador icone="trending-up" rotulo="Movimentado no mês" valor={formatarReais(faturamento)} />
        <Indicador icone="wallet" rotulo="Comissão no mês" valor={formatarReais(faturamento * COMISSAO)} />
      </View>
      <Cartao>
        <Text style={s.subtitulo}>Alertas</Text>
        <Linha icone="warning" texto="Pedido #1051 sem prestador há 25 min" direita={<Text style={{ color: cores.alerta }}>Atenção</Text>} />
        <Linha icone="chatbubbles" texto="1 conflito aguardando mediação" direita={<Text style={{ color: cores.erro }}>Urgente</Text>} />
        <Linha icone="document-text" texto={`${pendentes} prestadores com documentos para revisar`} />
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Mais pedidos por categoria</Text>
        {[['Hidráulica', 38], ['Elétrica', 31], ['Chaveiro', 17], ['Montagem de móveis', 14]].map(([nome, pct]) => (
          <View key={nome as string} style={{ gap: 4 }}>
            <Text style={s.suave}>{nome} · {pct}%</Text>
            <View style={{ height: 8, backgroundColor: cores.borda, borderRadius: 4 }}>
              <View style={{ height: 8, width: `${pct as number}%`, backgroundColor: cores.primaria, borderRadius: 4 }} />
            </View>
          </View>
        ))}
      </Cartao>
    </Tela>
  );
}
