import { Text, View } from 'react-native';
import { BadgeStatus, Cartao, IconeSuave, Tela, Titulo, s, type NomeIcone } from '../../components/ui';
import { categoriaPorId } from '../../data/mock';
import { useStore } from '../../data/store';
import { cores, espaco, formatarReais } from '../../theme';

export default function AdminPedidos() {
  const { pedidos } = useStore();
  return (
    <Tela topo>
      <Titulo sub="Atualiza quando cliente ou prestador agem no app.">Pedidos</Titulo>
      {pedidos.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        return (
          <Cartao key={p.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
              <IconeSuave icone={c.icone as NomeIcone} cor={cores.destaque} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.rotulo}>#{p.id} · {c.nome}</Text>
                <BadgeStatus status={p.status} />
              </View>
              <Text style={[s.subtitulo, { color: cores.primaria }]}>{formatarReais(p.valor)}</Text>
            </View>
            <Text style={[s.suave, { fontSize: 13 }]}>Cliente: {p.cliente} · Prestador: {p.prestador ?? '—'}</Text>
            <Text style={[s.suave, { fontSize: 13 }]}>{p.bairro} · {p.data} às {p.horario} · {p.mensagens.length} mensagens</Text>
          </Cartao>
        );
      })}
    </Tela>
  );
}
