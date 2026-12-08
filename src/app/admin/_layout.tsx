import { Tabs } from 'expo-router/js-tabs';
import { iconeAba, opcoesAbas } from '../../components/ui';

export default function AdminLayout() {
  return (
    <Tabs screenOptions={opcoesAbas}>
      <Tabs.Screen name="index" options={{ title: 'Painel', tabBarIcon: iconeAba('grid-outline', 'grid') }} />
      <Tabs.Screen name="prestadores" options={{ title: 'Prestadores', tabBarIcon: iconeAba('people-outline', 'people') }} />
      <Tabs.Screen name="pedidos" options={{ title: 'Pedidos', tabBarIcon: iconeAba('receipt-outline', 'receipt') }} />
      <Tabs.Screen name="financas" options={{ title: 'Finanças', tabBarIcon: iconeAba('stats-chart-outline', 'stats-chart') }} />
    </Tabs>
  );
}
