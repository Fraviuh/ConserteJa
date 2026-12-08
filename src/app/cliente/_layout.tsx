import { Stack } from 'expo-router';
import { opcoesPilha } from '../../components/ui';

export default function ClienteLayout() {
  return (
    <Stack
      screenOptions={opcoesPilha}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
      <Stack.Screen name="novo-pedido" options={{ title: 'Novo pedido' }} />
      <Stack.Screen name="pagamento" options={{ title: 'Confirmação e pagamento' }} />
      <Stack.Screen name="pedido/[id]" options={{ title: 'Acompanhar serviço' }} />
    </Stack>
  );
}
