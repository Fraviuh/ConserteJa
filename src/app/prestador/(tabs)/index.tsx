import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BadgeStatus, BotaoIcone, BotaoRedondo, Cabecalho, Cartao, IconeSuave, ItemLista, Linha, Secao, Tela, Titulo, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId } from '../../../data/mock';
import { PRESTADOR_DEMO, useStore } from '../../../data/store';
import { cores, espaco, formatarReais } from '../../../theme';

export default function TrabalhosPrestador() {
  const { pedidos } = useStore();
  const [online, setOnline] = useState(true);
  const meusAtivos = pedidos.filter((p) => p.prestador === PRESTADOR_DEMO && p.status !== 'concluido');
  const disponiveis = online ? pedidos.filter((p) => p.status === 'buscando') : [];
  return (
    <Tela topo>
      <Cabecalho
        nome="Carlos Lima"
        saudacao="Bom trabalho hoje"
        acoes={<BotaoIcone icone="notifications-outline" aviso={disponiveis.length > 0} />}
      />
      <Titulo>Seus trabalhos</Titulo>

      <Cartao style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
        <IconeSuave icone="radio-outline" cor={online ? cores.sucesso : cores.textoSuave} />
        <View style={{ flex: 1 }}>
          <Text style={s.rotulo}>{online ? 'Você está online' : 'Você está offline'}</Text>
          <Text style={[s.suave, { fontSize: 13 }]}>{online ? 'Recebendo pedidos num raio de 10 km' : 'Fique online para receber pedidos'}</Text>
        </View>
        <Pressable onPress={() => setOnline(!online)} style={{ width: 52, height: 30, borderRadius: 15, padding: 3, backgroundColor: online ? cores.primaria : cores.borda, alignItems: online ? 'flex-end' : 'flex-start' }}>
          <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' }} />
        </Pressable>
      </Cartao>

      {meusAtivos.length ? <Secao titulo="Em andamento" /> : null}
      {meusAtivos.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        return (
          <ItemLista
            key={p.id}
            icone={c.icone as NomeIcone}
            corDestaque={cores.destaque}
            titulo={`${c.nome} · ${p.cliente}`}
            sub={`${p.data} às ${p.horario}`}
            onPress={() => router.push(`/prestador/pedido/${p.id}`)}
            direita={<BadgeStatus status={p.status} />}
          />
        );
      })}

      <Secao titulo={`Novos pedidos perto de você (${disponiveis.length})`} />
      {disponiveis.length === 0 ? <Text style={s.suave}>Nenhum pedido novo agora. Você será avisado por notificação.</Text> : null}
      {disponiveis.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        return (
          <Cartao key={p.id} onPress={() => router.push(`/prestador/pedido/${p.id}`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
              <IconeSuave icone={c.icone as NomeIcone} cor={cores.destaque} />
              <View style={{ flex: 1 }}>
                <Text style={s.rotulo}>{c.nome}</Text>
                <Text style={{ color: cores.primaria, fontWeight: '700', fontSize: 13 }}>Você recebe {formatarReais(p.valor * 0.85)}</Text>
              </View>
              <BotaoRedondo icone="chevron-forward" onPress={() => router.push(`/prestador/pedido/${p.id}`)} />
            </View>
            <Text style={s.suave} numberOfLines={2}>{p.descricao}</Text>
            <Linha icone="location-outline" texto={`${p.bairro} · ${p.distanciaKm.toString().replace('.', ',')} km`} />
            <Linha icone="calendar-outline" texto={`${p.data} às ${p.horario}`} />
          </Cartao>
        );
      })}
    </Tela>
  );
}
