import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, Slot, router, usePathname } from 'expo-router';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useToast } from '../../components/toast';
import { Avatar } from '../../components/ui';
import { metricas } from '../../data/consultas';
import { useStore } from '../../data/store';
import { areasAdmin, nomePapel } from '../../components/adminAreas';
import { cores, espaco, raio } from '../../theme';

/** Painel Admin: menu lateral no desktop e menu horizontal no celular. */
export default function AdminLayout() {
  const { banco, funcionarioAtual, trocarFuncionario } = useStore();
  const toast = useToast();
  const caminho = usePathname();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const m = metricas(banco);
  const contadores: Record<string, number> = {
    '/admin/pedidos': m.semPrestador.length,
    '/admin/suporte': m.ticketsAbertos.length,
    '/admin/prestadores': m.prestadoresEmAnalise.length,
    '/admin/financas': m.saquesPendentes.length,
  };
  const minhas = areasAdmin.filter((a) => a.papeis.includes(funcionarioAtual.papel));
  const atual = [...areasAdmin].sort((a, b) => b.rota.length - a.rota.length).find((a) => caminho === a.rota || caminho.startsWith(a.rota + '/')) ?? areasAdmin[0];
  const pedidoDetalhe = caminho.startsWith('/admin/pedido/');
  if (!pedidoDetalhe && !atual.papeis.includes(funcionarioAtual.papel)) return <Redirect href="/admin" />;

  const itens = minhas.map((a) => {
    const sel = pedidoDetalhe ? a.rota === '/admin/pedidos' : a.rota === atual.rota;
    const n = contadores[a.rota];
    return (
      <Pressable
        key={a.rota}
        onPress={() => router.replace(a.rota as '/admin')}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: espaco.sm,
          paddingVertical: desktop ? 11 : 8,
          paddingHorizontal: espaco.md,
          borderRadius: raio.pilula,
          backgroundColor: sel ? cores.primaria : pressed ? cores.primariaClara : desktop ? 'transparent' : cores.cartao,
        })}
      >
        <Ionicons name={a.icone} size={18} color={sel ? '#fff' : cores.texto} />
        <Text style={{ flex: desktop ? 1 : undefined, color: sel ? '#fff' : cores.texto, fontWeight: '600', fontSize: 14 }}>{a.nome}</Text>
        {n ? (
          <View style={{ minWidth: 20, paddingHorizontal: 6, height: 20, borderRadius: 10, backgroundColor: sel ? '#ffffff33' : cores.erro, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{n}</Text>
          </View>
        ) : null}
      </Pressable>
    );
  });

  const usuario = (
    <Pressable
      onPress={() => {
        const ativos = banco.funcionarios.filter((f) => f.ativo);
        const prox = ativos[(ativos.findIndex((f) => f.id === funcionarioAtual.id) + 1) % ativos.length];
        trocarFuncionario(prox.id);
        toast.info(`Agora você está como ${prox.nome} (${nomePapel[prox.papel]}).`);
      }}
      accessibilityLabel="Trocar usuário da equipe"
      style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm }}
    >
      <Avatar nome={funcionarioAtual.nome} tamanho={36} cor={cores.sucesso} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', color: cores.texto, fontSize: 14 }} numberOfLines={1}>{funcionarioAtual.nome}</Text>
        <Text style={{ color: cores.textoSuave, fontSize: 12 }}>{nomePapel[funcionarioAtual.papel]}</Text>
      </View>
      <Ionicons name="swap-horizontal" size={18} color={cores.textoSuave} />
    </Pressable>
  );

  if (desktop) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: cores.fundo }}>
        <View style={{ width: 248, backgroundColor: cores.cartao, padding: espaco.lg, gap: espaco.xs, borderRightWidth: 1, borderColor: cores.borda }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: cores.texto, marginBottom: 2 }}>BackOffice</Text>
          <Text style={{ fontSize: 12, color: cores.textoSuave, marginBottom: espaco.lg }}>Operação {banco.config.cidade}</Text>
          {itens}
          <View style={{ flex: 1 }} />
          {usuario}
        </View>
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <View style={{ paddingHorizontal: espaco.lg, paddingTop: espaco.md, gap: espaco.sm }}>{usuario}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: espaco.sm, padding: espaco.md }}>
        {itens}
      </ScrollView>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
    </View>
  );
}
