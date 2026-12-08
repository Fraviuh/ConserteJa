import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider } from '../data/store';
import { opcoesPilha } from '../components/ui';

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={opcoesPilha}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="cliente" options={{ headerShown: false }} />
        <Stack.Screen name="prestador" options={{ headerShown: false }} />
        <Stack.Screen name="admin" options={{ headerShown: false }} />
      </Stack>
    </StoreProvider>
  );
}
