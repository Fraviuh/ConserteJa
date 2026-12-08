import { Stack } from 'expo-router';
import { cores } from '../../theme';

export default function ClienteLayout() {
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
      <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
      <Stack.Screen name="novo-pedido" options={{ title: 'Novo pedido' }} />
      <Stack.Screen name="pagamento" options={{ title: 'Confirmação e pagamento' }} />
      <Stack.Screen name="pedido/[id]" options={{ title: 'Acompanhar serviço' }} />
    </Stack>
  );
}
