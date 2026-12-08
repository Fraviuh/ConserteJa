import { Stack } from 'expo-router';
import { cores } from '../../theme';

export default function PrestadorLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: cores.primaria,
        headerTitleStyle: { color: cores.texto, fontWeight: '700' },
        contentStyle: { backgroundColor: cores.fundo },
        headerBackTitle: 'Voltar',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="pedido/[id]" options={{ title: 'Detalhes do serviço' }} />
    </Stack>
  );
}
