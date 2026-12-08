import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { AbasTexto, BadgeStatus, Cartao, IconeSuave, Tela, Titulo, Vazio, s, type NomeIcone } from '../../components/ui';
import { categoriaPorId, servicoPorId } from '../../data/catalogo';
import { useStore } from '../../data/store';
import type { StatusPedido } from '../../data/tipos';
import { quando, rotuloData } from '../../lib/formato';
import { cores, espaco, formatarReais, raio, sombra } from '../../theme';

const filtros: Record<string, StatusPedido[]> = {
  Todos: ['buscando', 'aceito', 'em_andamento', 'concluido', 'cancelado'],
  'Buscando': ['buscando'],
  'Em execução': ['aceito', 'em_andamento'],
  'Concluídos': ['concluido'],
  'Cancelados': ['cancelado'],
};

export default function AdminPedidos() {
  const { banco } = useStore();
  const [filtro, setFiltro] = useState('Todos');
  const [busca, setBusca] = useState('');
  const termo = busca.trim().toLowerCase();
  const nome = (id?: string) => banco.clientes.find((c) => c.id === id)?.nome ?? banco.prestadores.find((p) => p.id === id)?.nome ?? '';
  const lista = banco.pedidos.filter(
    (p) => filtros[filtro].includes(p.status) && (!termo || `${p.id} ${nome(p.clienteId)} ${nome(p.prestadorId)} ${p.endereco.bairro}`.toLowerCase().includes(termo)),
  );

  return (
    <Tela topo largo>
      <Titulo sub="Atualiza na hora quando cliente ou prestador agem no app. Clique para ver o chat e intervir.">Pedidos</Titulo>
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm, backgroundColor: cores.cartao, borderRadius: raio.pilula, paddingHorizontal: espaco.lg }, sombra]}>
        <Ionicons name="search" size={18} color={cores.textoSuave} />
        <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar por número, cliente, prestador ou bairro" placeholderTextColor={cores.textoSuave} style={{ flex: 1, paddingVertical: 12, fontSize: 15, color: cores.texto }} />
      </View>
      <AbasTexto opcoes={Object.keys(filtros)} valor={filtro} onChange={setFiltro} />
      {lista.length === 0 ? <Vazio icone="receipt-outline" titulo="Nenhum pedido neste filtro" /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        {lista.map((p) => {
          const c = categoriaPorId(p.categoriaId);
          return (
            <Cartao key={p.id} onPress={() => router.push(`/admin/pedido/${p.id}`)} style={{ flexBasis: 340, flexGrow: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
                <IconeSuave icone={c.icone as NomeIcone} cor={cores.destaque} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.rotulo} numberOfLines={1}>#{p.id} · {servicoPorId(p.categoriaId, p.servicoId).nome}</Text>
                  <BadgeStatus status={p.status} />
                </View>
                <Text style={[s.subtitulo, { color: cores.primaria }]}>{formatarReais(p.valor)}</Text>
              </View>
              <Text style={[s.suave, { fontSize: 13 }]}>Cliente: {nome(p.clienteId)} · Prestador: {nome(p.prestadorId) || '—'}</Text>
              <Text style={[s.suave, { fontSize: 13 }]}>
                {p.endereco.bairro} · {rotuloData(p.data)} às {p.horario} · {p.mensagens.length} mensagens · criado {quando(p.criadoEm)}
              </Text>
            </Cartao>
          );
        })}
      </View>
    </Tela>
  );
}
