import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { BarraDemo } from '../components/BarraDemo';
import { ToastProvider } from '../components/toast';
import { opcoesPilha } from '../components/ui';
import { StoreProvider } from '../data/store';
import { cores } from '../theme';

export default function RootLayout() {
  return (
    <StoreProvider>
      <ToastProvider>
        <StatusBar style="light" />
        <View style={{ flex: 1, backgroundColor: cores.fundo }}>
          <BarraDemo />
          <Stack screenOptions={opcoesPilha}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="cliente" options={{ headerShown: false }} />
            <Stack.Screen name="prestador" options={{ headerShown: false }} />
            <Stack.Screen name="admin" options={{ headerShown: false }} />
          </Stack>
        </View>
      </ToastProvider>
    </StoreProvider>
  );
}
