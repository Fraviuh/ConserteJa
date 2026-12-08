import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { iconeAba, opcoesAbas } from '../../../components/ui';
import { useStore } from '../../../data/store';

export default function PrestadorTabs() {
  const { prestadorAtual } = useStore();
  if (!prestadorAtual) return <Redirect href="/prestador/entrar" />;
  return (
    <Tabs screenOptions={opcoesAbas}>
      <Tabs.Screen name="index" options={{ title: 'Trabalhos', tabBarIcon: iconeAba('briefcase-outline', 'briefcase') }} />
      <Tabs.Screen name="historico" options={{ title: 'Histórico', tabBarIcon: iconeAba('time-outline', 'time') }} />
      <Tabs.Screen name="carteira" options={{ title: 'Carteira', tabBarIcon: iconeAba('wallet-outline', 'wallet') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: iconeAba('person-outline', 'person') }} />
    </Tabs>
  );
}
