import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { useState } from 'react';
import { nomesStatus, type Mensagem, type StatusPedido } from '../data/mock';
import { cores, espaco } from '../theme';

export type NomeIcone = ComponentProps<typeof Ionicons>['name'];

export function Tela({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: cores.fundo }} contentContainerStyle={{ padding: espaco.lg, gap: espaco.md, paddingBottom: 48 }}>
      {children}
    </ScrollView>
  );
}

export function Titulo({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <View style={{ marginTop: espaco.sm }}>
      <Text style={s.titulo}>{children}</Text>
      {sub ? <Text style={s.suave}>{sub}</Text> : null}
    </View>
  );
}

export function Cartao({ children, style, onPress }: { children: ReactNode; style?: ViewStyle; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.cartao, style, pressed && { opacity: 0.7 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.cartao, style]}>{children}</View>;
}

type BotaoProps = {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'perigo' | 'sucesso';
  icone?: NomeIcone;
  desabilitado?: boolean;
};

export function Botao({ titulo, onPress, variante = 'primario', icone, desabilitado }: BotaoProps) {
  const fundo = {
    primario: cores.primaria,
    secundario: cores.cartao,
    perigo: cores.erro,
    sucesso: cores.sucesso,
  }[variante];
  const corTexto = variante === 'secundario' ? cores.primaria : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      style={({ pressed }) => [
        s.botao,
        { backgroundColor: fundo, opacity: desabilitado ? 0.4 : pressed ? 0.8 : 1 },
        variante === 'secundario' && { borderWidth: 1, borderColor: cores.primaria },
      ]}
    >
      {icone ? <Ionicons name={icone} size={18} color={corTexto} /> : null}
      <Text style={[s.botaoTexto, { color: corTexto }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Campo(props: ComponentProps<typeof TextInput> & { rotulo: string }) {
  const { rotulo, style, ...resto } = props;
  return (
    <View style={{ gap: espaco.xs }}>
      <Text style={s.rotulo}>{rotulo}</Text>
      <TextInput placeholderTextColor={cores.textoSuave} style={[s.campo, style]} {...resto} />
    </View>
  );
}

const corStatus: Record<StatusPedido, string> = {
  buscando: cores.alerta,
  aceito: cores.primaria,
  em_andamento: cores.destaque,
  concluido: cores.sucesso,
};

export function BadgeStatus({ status }: { status: StatusPedido }) {
  return (
    <View style={[s.badge, { backgroundColor: corStatus[status] + '22' }]}>
      <Text style={{ color: corStatus[status], fontWeight: '700', fontSize: 12 }}>{nomesStatus[status]}</Text>
    </View>
  );
}

const etapas: StatusPedido[] = ['buscando', 'aceito', 'em_andamento', 'concluido'];

export function LinhaDoTempo({ status }: { status: StatusPedido }) {
  const atual = etapas.indexOf(status);
  return (
    <View style={{ gap: espaco.sm }}>
      {etapas.map((e, i) => (
        <View key={e} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm }}>
          <Ionicons
            name={i < atual || status === 'concluido' ? 'checkmark-circle' : i === atual ? 'radio-button-on' : 'ellipse-outline'}
            size={22}
            color={i <= atual ? cores.primaria : cores.borda}
          />
          <Text style={{ color: i <= atual ? cores.texto : cores.textoSuave, fontWeight: i === atual ? '700' : '400' }}>{nomesStatus[e]}</Text>
        </View>
      ))}
    </View>
  );
}

const nomesAutor = { cliente: 'Cliente', prestador: 'Prestador', suporte: 'Suporte ConserteJá' };

export function Chat({ mensagens, eu, onEnviar }: { mensagens: Mensagem[]; eu: Mensagem['autor']; onEnviar: (t: string) => void }) {
  const [texto, setTexto] = useState('');
  return (
    <View style={{ gap: espaco.sm }}>
      {mensagens.length === 0 ? <Text style={s.suave}>Nenhuma mensagem ainda.</Text> : null}
      {mensagens.map((m, i) => {
        const minha = m.autor === eu;
        return (
          <View
            key={i}
            style={[
              s.balao,
              minha ? { alignSelf: 'flex-end', backgroundColor: cores.primaria } : { alignSelf: 'flex-start', backgroundColor: m.autor === 'suporte' ? '#FFF1E6' : cores.fundo },
            ]}
          >
            {!minha ? <Text style={{ fontSize: 11, fontWeight: '700', color: m.autor === 'suporte' ? cores.destaque : cores.textoSuave }}>{nomesAutor[m.autor]}</Text> : null}
            <Text style={{ color: minha ? '#fff' : cores.texto }}>{m.texto}</Text>
          </View>
        );
      })}
      <View style={{ flexDirection: 'row', gap: espaco.sm }}>
        <TextInput value={texto} onChangeText={setTexto} placeholder="Escreva uma mensagem" placeholderTextColor={cores.textoSuave} style={[s.campo, { flex: 1 }]} />
        <Pressable
          onPress={() => {
            if (texto.trim()) {
              onEnviar(texto.trim());
              setTexto('');
            }
          }}
          style={[s.botao, { backgroundColor: cores.primaria, paddingHorizontal: espaco.md }]}
        >
          <Ionicons name="send" size={18} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

export function Estrelas({ nota, onChange, tamanho = 32 }: { nota: number; onChange?: (n: number) => void; tamanho?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: espaco.xs }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={() => onChange?.(n)} disabled={!onChange}>
          <Ionicons name={n <= nota ? 'star' : 'star-outline'} size={tamanho} color={cores.alerta} />
        </Pressable>
      ))}
    </View>
  );
}

export function Linha({ icone, texto, direita }: { icone: NomeIcone; texto: string; direita?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm, paddingVertical: espaco.xs }}>
      <Ionicons name={icone} size={18} color={cores.textoSuave} />
      <Text style={{ flex: 1, color: cores.texto }}>{texto}</Text>
      {direita}
    </View>
  );
}

export function Indicador({ rotulo, valor, icone }: { rotulo: string; valor: string; icone: NomeIcone }) {
  return (
    <Cartao style={{ flex: 1, minWidth: 140 }}>
      <Ionicons name={icone} size={20} color={cores.primaria} />
      <Text style={{ fontSize: 22, fontWeight: '800', color: cores.texto, marginTop: espaco.xs }}>{valor}</Text>
      <Text style={s.suave}>{rotulo}</Text>
    </Cartao>
  );
}

export const s = StyleSheet.create({
  titulo: { fontSize: 22, fontWeight: '800', color: cores.texto },
  subtitulo: { fontSize: 16, fontWeight: '700', color: cores.texto },
  suave: { color: cores.textoSuave, fontSize: 14 },
  rotulo: { color: cores.texto, fontWeight: '600', fontSize: 14 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 14,
    padding: espaco.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    gap: espaco.sm,
  },
  botao: {
    flexDirection: 'row',
    gap: espaco.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: espaco.lg,
    borderRadius: 12,
  },
  botaoTexto: { fontWeight: '700', fontSize: 16 },
  campo: {
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 10,
    paddingHorizontal: espaco.md,
    paddingVertical: 12,
    fontSize: 15,
    color: cores.texto,
  },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  balao: { maxWidth: '85%', padding: espaco.md, borderRadius: 14, gap: 2 },
  chip: {
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
});

export function iconeAba(nome: NomeIcone) {
  return function IconeAba({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={nome} color={color as string} size={size} />;
  };
}
