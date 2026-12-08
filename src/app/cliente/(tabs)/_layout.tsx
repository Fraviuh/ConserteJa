import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { iconeAba, opcoesAbas } from '../../../components/ui';
import { useStore } from '../../../data/store';

export default function ClienteTabs() {
  const { clienteAtual } = useStore();
  if (!clienteAtual) return <Redirect href="/cliente/entrar" />;
  return (
    <Tabs screenOptions={opcoesAbas}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: iconeAba('home-outline', 'home') }} />
      <Tabs.Screen name="pedidos" options={{ title: 'Pedidos', tabBarIcon: iconeAba('receipt-outline', 'receipt') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: iconeAba('person-outline', 'person') }} />
    </Tabs>
  );
}
