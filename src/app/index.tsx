import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Cartao, ItemLista, Linha, Radar, Tela, s, type NomeIcone } from '../components/ui';
import { metricas } from '../data/consultas';
import { useStore } from '../data/store';
import { cores, espaco } from '../theme';

const perfis: { rota: '/cliente' | '/prestador' | '/admin'; titulo: string; texto: string; icone: NomeIcone; cor: string }[] = [
  { rota: '/cliente', titulo: 'App Cliente', texto: 'Pedir um serviço, pagar e acompanhar', icone: 'home', cor: cores.primaria },
  { rota: '/prestador', titulo: 'App Prestador', texto: 'Receber pedidos, executar e sacar', icone: 'construct', cor: cores.destaque },
  { rota: '/admin', titulo: 'Painel Admin', texto: 'Operação, aprovações, suporte e finanças', icone: 'grid', cor: cores.sucesso },
];

export default function AcessoRapido() {
  const { banco } = useStore();
  const m = metricas(banco);
  return (
    <Tela topo>
      <View style={{ alignItems: 'center', gap: espaco.sm }}>
        <Radar icone="build" tamanho={180} />
        <Text style={[s.titulo, { fontSize: 30, marginTop: espaco.sm }]}>ConserteJá</Text>
        <Text style={[s.suave, { textAlign: 'center', fontSize: 15, maxWidth: 340 }]}>
          Reparos em casa com preço fechado e profissionais verificados. Piloto em {banco.config.cidade}.
        </Text>
      </View>
      <Text style={[s.subtitulo, { marginTop: espaco.sm }]}>Escolha o ambiente</Text>
      {perfis.map((p) => (
        <ItemLista key={p.rota} icone={p.icone} corDestaque={p.cor} titulo={p.titulo} sub={p.texto} onPress={() => router.push(p.rota)} />
      ))}
      <Cartao style={{ backgroundColor: cores.primariaClara }}>
        <Text style={s.rotulo}>Como testar o ciclo completo</Text>
        <Linha icone="home-outline" texto="1. Cliente cria e paga um pedido de Elétrica ou Hidráulica." />
        <Linha icone="construct-outline" texto="2. Prestador (Carlos) aceita, conversa, faz check-in e check-out." />
        <Linha icone="star-outline" texto="3. Cliente avalia o serviço." />
        <Linha icone="grid-outline" texto="4. Admin acompanha o chat, aprova o saque e vê a comissão." />
        <Text style={[s.suave, { fontSize: 12 }]}>
          Dica: abra cada ambiente em uma aba do navegador. Os dados são compartilhados e salvos neste navegador ({m.total} pedidos na base). Use “Resetar demo” no topo para recomeçar.
        </Text>
      </Cartao>
    </Tela>
  );
}
