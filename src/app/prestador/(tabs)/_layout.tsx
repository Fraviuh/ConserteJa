import { Tabs } from 'expo-router/js-tabs';
import { iconeAba, opcoesAbas } from '../../../components/ui';

export default function PrestadorTabs() {
  return (
    <Tabs screenOptions={opcoesAbas}>
      <Tabs.Screen name="index" options={{ title: 'Trabalhos', tabBarIcon: iconeAba('briefcase-outline', 'briefcase') }} />
      <Tabs.Screen name="historico" options={{ title: 'Histórico', tabBarIcon: iconeAba('time-outline', 'time') }} />
      <Tabs.Screen name="carteira" options={{ title: 'Carteira', tabBarIcon: iconeAba('stats-chart-outline', 'stats-chart') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: iconeAba('person-outline', 'person') }} />
    </Tabs>
  );
}
