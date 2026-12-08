import { Text } from 'react-native';
import { ItemLista, Tela, Titulo, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId } from '../../../data/mock';
import { PRESTADOR_DEMO, useStore } from '../../../data/store';
import { cores, formatarReais } from '../../../theme';

export default function HistoricoPrestador() {
  const { pedidos } = useStore();
  const feitos = pedidos.filter((p) => p.prestador === PRESTADOR_DEMO && p.status === 'concluido');
  return (
    <Tela topo>
      <Titulo sub={`${feitos.length} serviços concluídos`}>Histórico</Titulo>
      {feitos.length === 0 ? <Text style={s.suave}>Nenhum serviço concluído ainda.</Text> : null}
      {feitos.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        return (
          <ItemLista
            key={p.id}
            icone={c.icone as NomeIcone}
            corDestaque={cores.sucesso}
            titulo={`${c.nome} · ${p.cliente}`}
            subDestaque={`+ ${formatarReais(p.valor * 0.85)}`}
            sub={`${p.data}${p.avaliacao ? ' · ' + '★'.repeat(p.avaliacao) : ' · aguardando avaliação'}`}
          />
        );
      })}
    </Tela>
  );
}
