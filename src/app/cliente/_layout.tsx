import { Stack } from 'expo-router';
import { opcoesPilha } from '../../components/ui';

export default function ClienteLayout() {
  return (
    <Stack screenOptions={opcoesPilha}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="entrar" options={{ headerShown: false }} />
      <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
      <Stack.Screen name="metodo-pagamento" options={{ title: 'Forma de pagamento' }} />
      <Stack.Screen name="novo-pedido" options={{ title: 'Novo pedido' }} />
      <Stack.Screen name="pagamento" options={{ title: 'Confirmação e pagamento' }} />
      <Stack.Screen name="pedido/[id]" options={{ title: 'Acompanhar serviço' }} />
      <Stack.Screen name="suporte" options={{ title: 'Ajuda e suporte' }} />
    </Stack>
  );
}
