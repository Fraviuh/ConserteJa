import { Redirect, useLocalSearchParams } from 'expo-router';
import { CentralSuporte } from '../../components/CentralSuporte';
import { useStore } from '../../data/store';

export default function SuporteCliente() {
  const { pedido } = useLocalSearchParams<{ pedido?: string }>();
  const { clienteAtual } = useStore();
  if (!clienteAtual) return <Redirect href="/cliente/entrar" />;
  return <CentralSuporte tipo="cliente" pedidoInicial={pedido} />;
}
