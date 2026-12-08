import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable } from 'react-native';
import { iconeAba } from '../../components/ui';
import { cores } from '../../theme';

export default function AdminLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: cores.primaria,
        headerTitleStyle: { fontWeight: '700', color: cores.texto },
        headerRight: () => (
          <Pressable onPress={() => router.replace('/')} style={{ paddingHorizontal: 16 }}>
            <Ionicons name="log-out-outline" size={22} color={cores.textoSuave} />
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: iconeAba("grid") }} />
      <Tabs.Screen name="prestadores" options={{ title: 'Prestadores', tabBarIcon: iconeAba("people") }} />
      <Tabs.Screen name="pedidos" options={{ title: 'Pedidos', tabBarIcon: iconeAba("receipt") }} />
      <Tabs.Screen name="financas" options={{ title: 'Finanças', tabBarIcon: iconeAba("cash") }} />
    </Tabs>
  );
}
