import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { nomesStatus, type Mensagem, type StatusPedido } from '../data/mock';
import { cores, espaco, raio, sombra } from '../theme';

export type NomeIcone = ComponentProps<typeof Ionicons>['name'];

/* ---------- Estrutura de tela ---------- */

/** Tela rolável. Use `topo` nas telas de aba (sem cabeçalho) para respeitar a área segura. */
export function Tela({ children, topo }: { children: ReactNode; topo?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: cores.fundo }}
      contentContainerStyle={{ padding: espaco.xl - 4, paddingTop: topo ? insets.top + espaco.lg : espaco.sm, gap: espaco.lg, paddingBottom: 110, maxWidth: 560, width: '100%', alignSelf: 'center' }}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

export function Titulo({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={s.titulo}>{children}</Text>
      {sub ? <Text style={s.suave}>{sub}</Text> : null}
    </View>
  );
}

/** Avatar redondo com as iniciais da pessoa. */
export function Avatar({ nome, tamanho = 44, cor = cores.primaria }: { nome: string; tamanho?: number; cor?: string }) {
  const iniciais = nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  return (
    <View style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: cor + '22', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: cor, fontWeight: '800', fontSize: tamanho * 0.36 }}>{iniciais}</Text>
    </View>
  );
}

/** Botão circular branco, usado no topo das telas (sino, calendário, voltar). */
export function BotaoIcone({ icone, onPress, aviso, tamanho = 44 }: { icone: NomeIcone; onPress?: () => void; aviso?: boolean; tamanho?: number }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: cores.cartao, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 },
        sombra,
      ]}
    >
      <Ionicons name={icone} size={tamanho * 0.45} color={cores.texto} />
      {aviso ? <View style={{ position: 'absolute', top: tamanho * 0.24, right: tamanho * 0.26, width: 8, height: 8, borderRadius: 4, backgroundColor: cores.erro, borderWidth: 1.5, borderColor: '#fff' }} /> : null}
    </Pressable>
  );
}

/** Botão de ação azul e redondo, como o botão "liga/desliga" dos cartões. */
export function BotaoRedondo({ icone, onPress, cor = cores.primaria, tamanho = 36, apagado }: { icone: NomeIcone; onPress?: () => void; cor?: string; tamanho?: number; apagado?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        width: tamanho,
        height: tamanho,
        borderRadius: tamanho / 2,
        backgroundColor: apagado ? cores.borda : cor,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Ionicons name={icone} size={tamanho * 0.5} color={apagado ? cores.textoSuave : '#fff'} />
    </Pressable>
  );
}

/** Topo das telas principais: avatar à esquerda e botões circulares à direita. */
export function Cabecalho({ nome, saudacao, acoes }: { nome: string; saudacao?: string; acoes?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
      <Avatar nome={nome} />
      <View style={{ flex: 1 }}>
        {saudacao ? <Text style={[s.suave, { fontSize: 13 }]}>{saudacao}</Text> : null}
        <Text style={{ fontSize: 17, fontWeight: '700', color: cores.texto }}>{nome}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: espaco.sm }}>{acoes}</View>
    </View>
  );
}

/** Título de seção com link opcional à direita ("Ver tudo", "+ novo"). */
export function Secao({ titulo, acao, onAcao, pilula }: { titulo: string; acao?: string; onAcao?: () => void; pilula?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: espaco.xs }}>
      <Text style={s.subtitulo}>{titulo}</Text>
      {acao ? (
        <Pressable onPress={onAcao} style={pilula ? [{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: raio.pilula, backgroundColor: cores.cartao }, sombra] : undefined}>
          <Text style={{ color: cores.primaria, fontWeight: '600', fontSize: 13 }}>{acao}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Abas em texto: a ativa em preto, as demais em cinza-claro. */
export function AbasTexto({ opcoes, valor, onChange }: { opcoes: string[]; valor: string; onChange: (v: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espaco.lg }}>
      {opcoes.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: o === valor ? cores.texto : '#C5CBD6' }}>{o}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

/** Opções em pílula (data, horário, categoria). */
export function Chips({ opcoes, valor, onChange }: { opcoes: string[]; valor: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm }}>
      {opcoes.map((o) => {
        const ativo = o === valor;
        return (
          <Pressable key={o} onPress={() => onChange(o)} style={[s.chip, ativo ? { backgroundColor: cores.primaria } : sombra]}>
            <Text style={{ color: ativo ? '#fff' : cores.texto, fontWeight: '600', fontSize: 14 }}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Cartões e itens ---------- */

export function Cartao({ children, style, onPress }: { children: ReactNode; style?: ViewStyle; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.cartao, sombra, style, pressed && { opacity: 0.8 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.cartao, sombra, style]}>{children}</View>;
}

/** Ícone dentro de um círculo de cor suave. */
export function IconeSuave({ icone, cor = cores.primaria, tamanho = 44 }: { icone: NomeIcone; cor?: string; tamanho?: number }) {
  return (
    <View style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: cor + '1A', alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icone} size={tamanho * 0.48} color={cor} />
    </View>
  );
}

/** Linha em cartão: ícone, título, subtítulo e um botão redondo à direita (lista de "dispositivos"). */
export function ItemLista({
  icone,
  titulo,
  sub,
  subDestaque,
  corDestaque = cores.primaria,
  direita,
  onPress,
}: {
  icone: NomeIcone;
  titulo: string;
  sub?: string;
  subDestaque?: string;
  corDestaque?: string;
  direita?: ReactNode;
  onPress?: () => void;
}) {
  return (
    <Cartao onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 14 }}>
      <IconeSuave icone={icone} cor={corDestaque} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.rotulo} numberOfLines={1}>{titulo}</Text>
        {sub || subDestaque ? (
          <Text style={[s.suave, { fontSize: 13 }]} numberOfLines={1}>
            {subDestaque ? <Text style={{ color: corDestaque, fontWeight: '700' }}>{subDestaque} </Text> : null}
            {sub}
          </Text>
        ) : null}
      </View>
      {direita ?? (onPress ? <BotaoRedondo icone="chevron-forward" onPress={onPress} /> : null)}
    </Cartao>
  );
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
    secundario: cores.primariaClara,
    perigo: cores.erro,
    sucesso: cores.sucesso,
  }[variante];
  const corTexto = variante === 'secundario' ? cores.primaria : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      style={({ pressed }) => [s.botao, { backgroundColor: fundo, opacity: desabilitado ? 0.4 : pressed ? 0.85 : 1 }]}
    >
      {icone ? <Ionicons name={icone} size={18} color={corTexto} /> : null}
      <Text style={[s.botaoTexto, { color: corTexto }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Campo(props: ComponentProps<typeof TextInput> & { rotulo: string }) {
  const { rotulo, style, ...resto } = props;
  return (
    <View style={{ gap: 6 }}>
      <Text style={[s.suave, { fontSize: 13, fontWeight: '600' }]}>{rotulo}</Text>
      <TextInput placeholderTextColor={cores.textoSuave} style={[s.campo, sombra, style]} {...resto} />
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
    <View style={[s.badge, { backgroundColor: corStatus[status] + '1F' }]}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: corStatus[status] }} />
      <Text style={{ color: corStatus[status], fontWeight: '700', fontSize: 12 }}>{nomesStatus[status]}</Text>
    </View>
  );
}

const etapas: StatusPedido[] = ['buscando', 'aceito', 'em_andamento', 'concluido'];

/** Linha do tempo horizontal: bolinhas ligadas por uma barra. */
export function LinhaDoTempo({ status }: { status: StatusPedido }) {
  const atual = etapas.indexOf(status);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      {etapas.map((e, i) => {
        const feito = i < atual || status === 'concluido';
        const ativo = i === atual && status !== 'concluido';
        return (
          <View key={e} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
              <View style={{ flex: 1, height: 3, backgroundColor: i === 0 ? 'transparent' : i <= atual ? cores.primaria : cores.borda }} />
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: feito ? cores.primaria : ativo ? cores.primariaClara : cores.borda,
                  borderWidth: ativo ? 2 : 0,
                  borderColor: cores.primaria,
                }}
              >
                {feito ? <Ionicons name="checkmark" size={15} color="#fff" /> : <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ativo ? cores.primaria : '#C5CBD6' }} />}
              </View>
              <View style={{ flex: 1, height: 3, backgroundColor: i === etapas.length - 1 ? 'transparent' : i < atual ? cores.primaria : cores.borda }} />
            </View>
            <Text style={{ fontSize: 11, textAlign: 'center', color: i <= atual ? cores.texto : cores.textoSuave, fontWeight: ativo ? '700' : '500' }}>{nomesStatus[e]}</Text>
          </View>
        );
      })}
    </View>
  );
}

/* ---------- Gráficos e ilustrações ---------- */

/** Gráfico de barras arredondadas; a barra em destaque ganha cor forte e um balão com o valor. */
export function GraficoBarras({ dados, destaque, formatar, altura = 150 }: { dados: { rotulo: string; valor: number }[]; destaque?: number; formatar?: (v: number) => string; altura?: number }) {
  const [sel, setSel] = useState(destaque ?? dados.length - 1);
  const max = Math.max(...dados.map((d) => d.valor)) || 1;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: altura + 50, paddingTop: 8 }}>
      {dados.map((d, i) => {
        const ativo = i === sel;
        return (
          <Pressable key={d.rotulo} onPress={() => setSel(i)} style={{ alignItems: 'center', flex: 1, gap: 8 }}>
            {ativo ? (
              <View style={{ backgroundColor: cores.texto, borderRadius: raio.pilula, paddingHorizontal: 8, paddingVertical: 4 }}>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{formatar ? formatar(d.valor) : d.valor}</Text>
              </View>
            ) : null}
            <View style={{ width: 22, height: Math.max(8, (d.valor / max) * altura), borderRadius: 8, backgroundColor: ativo ? cores.primaria : cores.primariaMedia }} />
            <Text style={{ fontSize: 11, color: ativo ? cores.texto : cores.textoSuave, fontWeight: ativo ? '700' : '500' }}>{d.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Círculos concêntricos azuis com um ícone no centro ("procurando..."). */
export function Radar({ icone, tamanho = 240 }: { icone: NomeIcone; tamanho?: number }) {
  const aneis = [1, 0.72, 0.46];
  const opac = ['14', '24', '40'];
  return (
    <View style={{ width: tamanho, height: tamanho, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      {aneis.map((f, i) => (
        <View key={f} style={{ position: 'absolute', width: tamanho * f, height: tamanho * f, borderRadius: (tamanho * f) / 2, backgroundColor: cores.primaria + opac[i] }} />
      ))}
      <View style={{ width: tamanho * 0.2, height: tamanho * 0.2, borderRadius: tamanho * 0.1, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icone} size={tamanho * 0.09} color="#fff" />
      </View>
    </View>
  );
}

/* ---------- Diversos ---------- */

const nomesAutor = { cliente: 'Cliente', prestador: 'Prestador', suporte: 'Suporte ConserteJá' };

export function Chat({ mensagens, eu, onEnviar }: { mensagens: Mensagem[]; eu: Mensagem['autor']; onEnviar: (t: string) => void }) {
  const [texto, setTexto] = useState('');
  const enviar = () => {
    if (texto.trim()) {
      onEnviar(texto.trim());
      setTexto('');
    }
  };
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
              minha
                ? { alignSelf: 'flex-end', backgroundColor: cores.primaria, borderBottomRightRadius: 6 }
                : { alignSelf: 'flex-start', backgroundColor: m.autor === 'suporte' ? '#FFF1E6' : cores.fundo, borderBottomLeftRadius: 6 },
            ]}
          >
            {!minha ? <Text style={{ fontSize: 11, fontWeight: '700', color: m.autor === 'suporte' ? cores.destaque : cores.textoSuave }}>{nomesAutor[m.autor]}</Text> : null}
            <Text style={{ color: minha ? '#fff' : cores.texto }}>{m.texto}</Text>
          </View>
        );
      })}
      <View style={{ flexDirection: 'row', gap: espaco.sm, alignItems: 'center', backgroundColor: cores.fundo, borderRadius: raio.pilula, paddingLeft: espaco.lg, padding: 4 }}>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          onSubmitEditing={enviar}
          placeholder="Escreva uma mensagem"
          placeholderTextColor={cores.textoSuave}
          style={{ flex: 1, fontSize: 15, color: cores.texto, paddingVertical: 8 }}
        />
        <BotaoRedondo icone="send" onPress={enviar} tamanho={40} />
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
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 6 }}>
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: cores.fundo, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icone} size={17} color={cores.texto} />
      </View>
      <Text style={{ flex: 1, color: cores.texto, fontSize: 14 }}>{texto}</Text>
      {direita}
    </View>
  );
}

export function Indicador({ rotulo, valor, icone }: { rotulo: string; valor: string; icone: NomeIcone }) {
  return (
    <Cartao style={{ flex: 1, minWidth: 150 }}>
      <IconeSuave icone={icone} tamanho={40} />
      <Text style={{ fontSize: 20, fontWeight: '800', color: cores.texto, marginTop: espaco.xs }}>{valor}</Text>
      <Text style={[s.suave, { fontSize: 13 }]}>{rotulo}</Text>
    </Cartao>
  );
}

/* ---------- Navegação ---------- */

/** Botão "voltar" circular para o cabeçalho das telas empilhadas. */
export function VoltarCabecalho() {
  return (
    <View style={{ marginLeft: espaco.lg }}>
      <BotaoIcone icone="arrow-back" tamanho={40} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    </View>
  );
}

/** Opções comuns das pilhas (Stack): cabeçalho limpo, título centralizado e voltar redondo. */
export const opcoesPilha = {
  headerTitleAlign: 'center' as const,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: cores.fundo },
  headerTitleStyle: { color: cores.texto, fontWeight: '600' as const, fontSize: 17 },
  contentStyle: { backgroundColor: cores.fundo },
  headerLeft: () => <VoltarCabecalho />,
};

/** Opções comuns das abas: barra branca arredondada, sem cabeçalho (cada tela tem o seu). */
export const opcoesAbas = {
  headerShown: false,
  tabBarActiveTintColor: cores.primaria,
  tabBarInactiveTintColor: '#A6AEBF',
  tabBarLabelStyle: { fontSize: 11, fontWeight: '600' as const },
  tabBarStyle: {
    backgroundColor: cores.cartao,
    borderTopWidth: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: 72,
    paddingTop: 8,
    paddingBottom: 12,
    position: 'absolute' as const,
    ...sombra,
  },
  sceneStyle: { backgroundColor: cores.fundo },
};

export function iconeAba(nome: NomeIcone, nomeAtivo?: NomeIcone) {
  return function IconeAba({ color, size, focused }: { color: unknown; size: number; focused?: boolean }) {
    return <Ionicons name={focused && nomeAtivo ? nomeAtivo : nome} color={color as string} size={size - 2} />;
  };
}

export const s = StyleSheet.create({
  titulo: { fontSize: 26, fontWeight: '800', color: cores.texto, letterSpacing: -0.3 },
  subtitulo: { fontSize: 17, fontWeight: '700', color: cores.texto },
  suave: { color: cores.textoSuave, fontSize: 14 },
  rotulo: { color: cores.texto, fontWeight: '600', fontSize: 15 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio.lg,
    padding: espaco.lg + 2,
    gap: espaco.sm,
  },
  botao: {
    flexDirection: 'row',
    gap: espaco.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: espaco.xl,
    borderRadius: raio.pilula,
  },
  botaoTexto: { fontWeight: '700', fontSize: 15 },
  campo: {
    backgroundColor: cores.cartao,
    borderRadius: raio.md,
    paddingHorizontal: espaco.lg,
    paddingVertical: 14,
    fontSize: 15,
    color: cores.texto,
  },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: raio.pilula },
  balao: { maxWidth: '85%', padding: espaco.md, borderRadius: raio.md, gap: 2 },
  chip: {
    paddingHorizontal: espaco.lg,
    paddingVertical: 10,
    borderRadius: raio.pilula,
    backgroundColor: cores.cartao,
  },
});
