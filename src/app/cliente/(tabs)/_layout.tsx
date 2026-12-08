import { Tabs } from 'expo-router/js-tabs';
import { iconeAba } from '../../../components/ui';
import { cores } from '../../../theme';

export default function ClienteTabs() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: cores.primaria, headerTitleStyle: { fontWeight: '700', color: cores.texto } }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: iconeAba("home") }} />
      <Tabs.Screen name="pedidos" options={{ title: 'Meus pedidos', tabBarIcon: iconeAba("list") }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: iconeAba("person") }} />
    </Tabs>
  );
}
