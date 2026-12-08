import { Redirect, useLocalSearchParams } from 'expo-router';
import { CentralSuporte } from '../../components/CentralSuporte';
import { useStore } from '../../data/store';

export default function SuportePrestador() {
  const { pedido } = useLocalSearchParams<{ pedido?: string }>();
  const { prestadorAtual } = useStore();
  if (!prestadorAtual) return <Redirect href="/prestador/entrar" />;
  return <CentralSuporte tipo="prestador" pedidoInicial={pedido} />;
}
