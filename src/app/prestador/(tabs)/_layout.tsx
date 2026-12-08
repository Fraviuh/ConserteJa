import { Tabs } from 'expo-router/js-tabs';
import { iconeAba } from '../../../components/ui';
import { cores } from '../../../theme';

export default function PrestadorTabs() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: cores.destaque, headerTitleStyle: { fontWeight: '700', color: cores.texto } }}>
      <Tabs.Screen name="index" options={{ title: 'Trabalhos', tabBarIcon: iconeAba("briefcase") }} />
      <Tabs.Screen name="historico" options={{ title: 'Histórico', tabBarIcon: iconeAba("time") }} />
      <Tabs.Screen name="carteira" options={{ title: 'Carteira', tabBarIcon: iconeAba("wallet") }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: iconeAba("person") }} />
    </Tabs>
  );
}
