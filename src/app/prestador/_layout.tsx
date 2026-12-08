import { Stack } from 'expo-router';
import { opcoesPilha } from '../../components/ui';

export default function PrestadorLayout() {
  return (
    <Stack
      screenOptions={opcoesPilha}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="pedido/[id]" options={{ title: 'Detalhes do serviço' }} />
    </Stack>
  );
}
