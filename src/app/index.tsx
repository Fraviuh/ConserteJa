import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { s, type NomeIcone } from '../components/ui';
import { cores, espaco } from '../theme';

const perfis: { rota: '/cliente/cadastro' | '/prestador' | '/admin'; titulo: string; texto: string; icone: NomeIcone }[] = [
  { rota: '/cliente/cadastro', titulo: 'Sou Cliente', texto: 'Preciso de um conserto ou serviço em casa', icone: 'home' },
  { rota: '/prestador', titulo: 'Sou Prestador', texto: 'Quero receber pedidos de serviço perto de mim', icone: 'construct' },
  { rota: '/admin', titulo: 'Painel Admin', texto: 'Visão da empresa: aprovações, pedidos e finanças', icone: 'stats-chart' },
];

export default function BoasVindas() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.primaria }}>
      <View style={{ flex: 1, padding: espaco.xl, justifyContent: 'center', gap: espaco.lg, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
        <View style={{ alignItems: 'center', gap: espaco.sm, marginBottom: espaco.xl }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 18 }}>
            <Ionicons name="build" size={48} color={cores.destaque} />
          </View>
          <Text style={{ fontSize: 36, fontWeight: '900', color: '#fff' }}>ConserteJá</Text>
          <Text style={{ color: '#DCE6FF', fontSize: 16, textAlign: 'center' }}>Serviços para sua casa, com quem entende, na hora que você precisa.</Text>
        </View>
        {perfis.map((p) => (
          <Pressable
            key={p.rota}
            onPress={() => router.push(p.rota)}
            style={({ pressed }) => [s.cartao, { flexDirection: 'row', alignItems: 'center', gap: espaco.md, opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name={p.icone} size={28} color={cores.primaria} />
            <View style={{ flex: 1 }}>
              <Text style={s.subtitulo}>{p.titulo}</Text>
              <Text style={s.suave}>{p.texto}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={cores.textoSuave} />
          </Pressable>
        ))}
        <Text style={{ color: '#DCE6FF', textAlign: 'center', fontSize: 12, marginTop: espaco.lg }}>Protótipo de apresentação · dados fictícios</Text>
      </View>
    </SafeAreaView>
  );
}
