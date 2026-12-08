import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { nomesStatus } from '../data/catalogo';
import type { Mensagem, StatusPedido } from '../data/tipos';
import { hora } from '../lib/formato';
import { cores, espaco, raio, sombra } from '../theme';

export type NomeIcone = ComponentProps<typeof Ionicons>['name'];

/* ---------- Estrutura de tela ---------- */

/** Tela rolável. `topo` nas telas sem cabeçalho; `largo` no painel Admin (desktop). */
export function Tela({ children, topo, largo }: { children: ReactNode; topo?: boolean; largo?: boolean }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: cores.fundo }}
      contentContainerStyle={{ padding: espaco.xl - 4, paddingTop: topo ? espaco.lg : espaco.sm, gap: espaco.lg, paddingBottom: largo ? 48 : 110, maxWidth: largo ? 1180 : 560, width: '100%', alignSelf: 'center' }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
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

/** Pílulas de múltipla escolha. */
export function ChipsMulti({ opcoes, valores, onChange }: { opcoes: { id: string; nome: string }[]; valores: string[]; onChange: (v: string[]) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm }}>
      {opcoes.map((o) => {
        const ativo = valores.includes(o.id);
        return (
          <Pressable
            key={o.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: ativo }}
            onPress={() => onChange(ativo ? valores.filter((v) => v !== o.id) : [...valores, o.id])}
            style={[s.chip, { flexDirection: 'row', alignItems: 'center', gap: 6 }, ativo ? { backgroundColor: cores.primaria } : sombra]}
          >
            {ativo ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
            <Text style={{ color: ativo ? '#fff' : cores.texto, fontWeight: '600', fontSize: 14 }}>{o.nome}</Text>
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
  carregando?: boolean;
  pequeno?: boolean;
};

export function Botao({ titulo, onPress, variante = 'primario', icone, desabilitado, carregando, pequeno }: BotaoProps) {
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
      disabled={desabilitado || carregando}
      accessibilityRole="button"
      style={({ pressed }) => [s.botao, pequeno && { paddingVertical: 10, paddingHorizontal: espaco.lg }, { backgroundColor: fundo, opacity: desabilitado ? 0.4 : pressed ? 0.85 : 1 }]}
    >
      {carregando ? <ActivityIndicator size="small" color={corTexto} /> : icone ? <Ionicons name={icone} size={pequeno ? 16 : 18} color={corTexto} /> : null}
      <Text style={[s.botaoTexto, { color: corTexto }, pequeno && { fontSize: 14 }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Campo(props: ComponentProps<typeof TextInput> & { rotulo: string; erro?: string; dica?: string; direita?: ReactNode }) {
  const { rotulo, style, erro, dica, direita, ...resto } = props;
  return (
    <View style={{ gap: 6, flexGrow: 1 }}>
      <Text style={[s.suave, { fontSize: 13, fontWeight: '600' }]}>{rotulo}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm }}>
        <TextInput
          placeholderTextColor={cores.textoSuave}
          style={[s.campo, sombra, { flex: 1, minWidth: 0 }, erro ? { borderWidth: 1.5, borderColor: cores.erro } : null, style]}
          {...resto}
        />
        {direita}
      </View>
      {erro ? <Text style={{ color: cores.erro, fontSize: 12, fontWeight: '600' }}>{erro}</Text> : dica ? <Text style={[s.suave, { fontSize: 12 }]}>{dica}</Text> : null}
    </View>
  );
}

/** Interruptor liga/desliga no estilo do app. */
export function Interruptor({ valor, onChange }: { valor: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: valor }}
      onPress={() => onChange(!valor)}
      style={{ width: 52, height: 30, borderRadius: 15, padding: 3, backgroundColor: valor ? cores.primaria : cores.borda, alignItems: valor ? 'flex-end' : 'flex-start' }}
    >
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' }} />
    </Pressable>
  );
}

/** Caixa de seleção com texto. */
export function Marcar({ valor, onChange, children }: { valor: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: valor }} onPress={() => onChange(!valor)} style={{ flexDirection: 'row', gap: espaco.sm, alignItems: 'center', paddingVertical: espaco.xs }}>
      <Ionicons name={valor ? 'checkbox' : 'square-outline'} size={24} color={cores.primaria} />
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

/** Estado vazio com ícone e texto curto. */
export function Vazio({ icone, titulo, texto, acao }: { icone: NomeIcone; titulo: string; texto?: string; acao?: ReactNode }) {
  return (
    <Cartao style={{ alignItems: 'center', paddingVertical: espaco.xl }}>
      <IconeSuave icone={icone} tamanho={56} cor={cores.textoSuave} />
      <Text style={[s.rotulo, { textAlign: 'center', marginTop: espaco.xs }]}>{titulo}</Text>
      {texto ? <Text style={[s.suave, { textAlign: 'center' }]}>{texto}</Text> : null}
      {acao}
    </Cartao>
  );
}

/** Faixa de aviso colorida (análise de cadastro, bloqueio, alertas). */
export function Aviso({ icone = 'information-circle', cor = cores.primaria, titulo, texto, children }: { icone?: NomeIcone; cor?: string; titulo: string; texto?: string; children?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', gap: espaco.md, backgroundColor: cor + '14', borderRadius: raio.lg, padding: espaco.lg, alignItems: 'flex-start' }}>
      <Ionicons name={icone} size={22} color={cor} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: cores.texto, fontWeight: '700', fontSize: 15 }}>{titulo}</Text>
        {texto ? <Text style={{ color: cores.texto, fontSize: 14, opacity: 0.8 }}>{texto}</Text> : null}
        {children}
      </View>
    </View>
  );
}

/** Miniaturas de fotos com botão de adicionar e remover. Toque numa foto para ampliar. */
export function Fotos({ fotos, onAdicionar, onRemover, max = 4, tamanho = 76, carregando }: { fotos: string[]; onAdicionar?: () => void; onRemover?: (i: number) => void; max?: number; tamanho?: number; carregando?: boolean }) {
  const [aberta, setAberta] = useState<number | null>(null);
  return (
    <View style={{ gap: espaco.sm }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm }}>
        {fotos.map((f, i) => (
          <Pressable key={i} onPress={() => setAberta(aberta === i ? null : i)} style={{ width: tamanho, height: tamanho, borderRadius: 18, overflow: 'hidden', backgroundColor: cores.primariaClara }}>
            <Image source={{ uri: f }} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={`Foto ${i + 1}`} />
            {onRemover ? (
              <Pressable onPress={() => onRemover(i)} accessibilityLabel="Remover foto" style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: '#000a', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={14} color="#fff" />
              </Pressable>
            ) : null}
          </Pressable>
        ))}
        {onAdicionar && fotos.length < max ? (
          <Pressable
            onPress={onAdicionar}
            accessibilityLabel="Adicionar foto"
            style={{ width: tamanho, height: tamanho, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: cores.primariaMedia, alignItems: 'center', justifyContent: 'center', gap: 2 }}
          >
            {carregando ? <ActivityIndicator color={cores.primaria} /> : <Ionicons name="camera" size={24} color={cores.primaria} />}
            <Text style={{ fontSize: 10, color: cores.primaria, fontWeight: '600' }}>{fotos.length}/{max}</Text>
          </Pressable>
        ) : null}
      </View>
      {aberta !== null && fotos[aberta] ? (
        <Pressable onPress={() => setAberta(null)}>
          <Image source={{ uri: fotos[aberta] }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: raio.md, backgroundColor: cores.borda }} resizeMode="contain" />
          <Text style={[s.suave, { fontSize: 12, textAlign: 'center', marginTop: 4 }]}>Toque para fechar</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export const corStatus: Record<StatusPedido, string> = {
  buscando: cores.alerta,
  aceito: cores.primaria,
  em_andamento: cores.destaque,
  concluido: cores.sucesso,
  cancelado: cores.textoSuave,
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

/** Linha do tempo horizontal: bolinhas ligadas por uma barra, com o horário de cada etapa. */
export function LinhaDoTempo({ status, eventos = [] }: { status: StatusPedido; eventos?: { status: StatusPedido; em: string }[] }) {
  if (status === 'cancelado') {
    const ev = eventos.find((e) => e.status === 'cancelado');
    return <Aviso icone="close-circle" cor={cores.erro} titulo="Pedido cancelado" texto={`${ev ? `Cancelado às ${hora(ev.em)}. ` : ''}O valor reservado foi estornado.`} />;
  }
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
            {eventos.find((x) => x.status === e) ? <Text style={{ fontSize: 10, color: cores.textoSuave }}>{hora(eventos.find((x) => x.status === e)!.em)}</Text> : null}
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

const papelAutor = { cliente: 'Cliente', prestador: 'Prestador', suporte: 'Suporte' };

/** Chat triplo: cliente, prestador e suporte na mesma conversa. */
export function Chat({ mensagens, eu, onEnviar, bloqueado }: { mensagens: Mensagem[]; eu: Mensagem['autor']; onEnviar: (t: string) => void; bloqueado?: string }) {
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
            {!minha ? <Text style={{ fontSize: 11, fontWeight: '700', color: m.autor === 'suporte' ? cores.destaque : cores.textoSuave }}>{m.nome} · {papelAutor[m.autor]}</Text> : null}
            <Text style={{ color: minha ? '#fff' : cores.texto }}>{m.texto}</Text>
            <Text style={{ fontSize: 10, alignSelf: 'flex-end', color: minha ? '#DCE6FF' : cores.textoSuave }}>{hora(m.em)}</Text>
          </View>
        );
      })}
      {bloqueado ? <Text style={[s.suave, { fontSize: 12, textAlign: 'center' }]}>{bloqueado}</Text> : <View style={{ flexDirection: 'row', gap: espaco.sm, alignItems: 'center', backgroundColor: cores.fundo, borderRadius: raio.pilula, paddingLeft: espaco.lg, padding: 4 }}>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          onSubmitEditing={enviar}
          placeholder="Escreva uma mensagem"
          placeholderTextColor={cores.textoSuave}
          style={{ flex: 1, fontSize: 15, color: cores.texto, paddingVertical: 8 }}
        />
        <BotaoRedondo icone="send" onPress={enviar} tamanho={40} />
      </View>}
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

export function Linha({ icone, texto, direita, onPress }: { icone: NomeIcone; texto: string; direita?: ReactNode; onPress?: () => void }) {
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 6, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: cores.fundo, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icone} size={17} color={cores.texto} />
      </View>
      <Text style={{ flex: 1, color: cores.texto, fontSize: 14 }}>{texto}</Text>
      {direita ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={cores.textoSuave} /> : null)}
    </Pressable>
  );
}

export function Indicador({ rotulo, valor, icone, detalhe, cor = cores.primaria, onPress }: { rotulo: string; valor: string; icone: NomeIcone; detalhe?: string; cor?: string; onPress?: () => void }) {
  return (
    <Cartao style={{ flex: 1, minWidth: 160 }} onPress={onPress}>
      <IconeSuave icone={icone} tamanho={40} cor={cor} />
      <Text style={{ fontSize: 20, fontWeight: '800', color: cores.texto, marginTop: espaco.xs }}>{valor}</Text>
      <Text style={[s.suave, { fontSize: 13 }]}>{rotulo}</Text>
      {detalhe ? <Text style={{ fontSize: 12, color: cor, fontWeight: '600' }}>{detalhe}</Text> : null}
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
