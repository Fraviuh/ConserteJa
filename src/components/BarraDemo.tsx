import Ionicons from '@expo/vector-icons/Ionicons';
import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { cores, espaco, raio } from '../theme';
import { useToast } from './toast';
import type { NomeIcone } from './ui';

const ambientes: { rota: '/cliente' | '/prestador' | '/admin'; nome: string; icone: NomeIcone }[] = [
  { rota: '/cliente', nome: 'Cliente', icone: 'home' },
  { rota: '/prestador', nome: 'Prestador', icone: 'construct' },
  { rota: '/admin', nome: 'Admin', icone: 'grid' },
];

/** Barra fina de ambiente do MVP: alterna entre os três apps e reseta os dados de demonstração. */
export function BarraDemo() {
  const insets = useSafeAreaInsets();
  const caminho = usePathname();
  const { resetar } = useStore();
  const toast = useToast();
  const [confirmar, setConfirmar] = useState(false);
  const { width } = useWindowDimensions();
  const estreito = width < 520;

  useEffect(() => {
    if (!confirmar) return;
    const t = setTimeout(() => setConfirmar(false), 4000);
    return () => clearTimeout(t);
  }, [confirmar]);

  const ativo = ambientes.find((a) => caminho.startsWith(a.rota))?.rota;

  return (
    <View style={{ paddingTop: insets.top, backgroundColor: cores.texto }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm, paddingHorizontal: espaco.md, paddingVertical: 6 }}>
        <Pressable onPress={() => router.replace('/')} accessibilityLabel="Início do MVP" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: espaco.xs }}>
          <Ionicons name="build" size={14} color={cores.primariaMedia} />
          {width >= 400 ? <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>ConserteJá</Text> : null}
        </Pressable>
        <View style={{ flexDirection: 'row', backgroundColor: '#ffffff14', borderRadius: raio.pilula, padding: 2, flexShrink: 1 }}>
          {ambientes.map((a) => {
            const sel = a.rota === ativo;
            return (
              <Pressable
                key={a.rota}
                onPress={() => router.replace(a.rota)}
                accessibilityRole="tab"
                accessibilityState={{ selected: sel }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: estreito ? 8 : 10, paddingVertical: 4, borderRadius: raio.pilula, backgroundColor: sel ? cores.primaria : 'transparent' }}
              >
                <Ionicons name={a.icone} size={12} color={sel ? '#fff' : '#B8C0CF'} />
                <Text style={{ color: sel ? '#fff' : '#B8C0CF', fontSize: 12, fontWeight: '700' }}>{a.nome}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={() => {
            if (!confirmar) return setConfirmar(true);
            setConfirmar(false);
            resetar();
            router.replace('/');
            toast.sucesso('Dados de demonstração restaurados.');
          }}
          accessibilityLabel="Resetar dados de demonstração"
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 8, borderRadius: raio.pilula, backgroundColor: confirmar ? cores.erro : 'transparent' }}
        >
          <Ionicons name="refresh" size={estreito ? 16 : 13} color={confirmar ? '#fff' : '#8A93A6'} />
          {!estreito || confirmar ? (
            <Text style={{ color: confirmar ? '#fff' : '#8A93A6', fontSize: 11, fontWeight: '600' }} numberOfLines={1}>
              {confirmar ? (estreito ? 'Confirmar?' : 'Confirmar reset?') : 'Resetar demo'}
            </Text>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}
