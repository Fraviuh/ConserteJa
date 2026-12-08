import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { ItemLista, Radar, Tela, s, type NomeIcone } from '../components/ui';
import { cores, espaco } from '../theme';

const perfis: { rota: '/cliente/cadastro' | '/prestador' | '/admin'; titulo: string; texto: string; icone: NomeIcone; cor: string }[] = [
  { rota: '/cliente/cadastro', titulo: 'Sou Cliente', texto: 'Preciso de um conserto em casa', icone: 'home', cor: cores.primaria },
  { rota: '/prestador', titulo: 'Sou Prestador', texto: 'Quero receber pedidos perto de mim', icone: 'construct', cor: cores.destaque },
  { rota: '/admin', titulo: 'Painel Admin', texto: 'Aprovações, pedidos e finanças', icone: 'stats-chart', cor: cores.sucesso },
];

export default function BoasVindas() {
  return (
    <Tela topo>
      <View style={{ alignItems: 'center', gap: espaco.sm, marginTop: espaco.lg }}>
        <Radar icone="build" tamanho={220} />
        <Text style={[s.titulo, { fontSize: 32, marginTop: espaco.md }]}>ConserteJá</Text>
        <Text style={[s.suave, { textAlign: 'center', fontSize: 15, maxWidth: 300 }]}>Serviços para sua casa, com quem entende, na hora que você precisa.</Text>
      </View>
      <Text style={[s.subtitulo, { marginTop: espaco.md }]}>Como você quer entrar?</Text>
      {perfis.map((p) => (
        <ItemLista key={p.rota} icone={p.icone} corDestaque={p.cor} titulo={p.titulo} sub={p.texto} onPress={() => router.push(p.rota)} />
      ))}
      <Text style={[s.suave, { textAlign: 'center', fontSize: 12 }]}>Protótipo de apresentação · dados fictícios</Text>
    </Tela>
  );
}
