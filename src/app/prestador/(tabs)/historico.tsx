import { Text } from 'react-native';
import { Cartao, Estrelas, Tela, s } from '../../../components/ui';
import { categoriaPorId } from '../../../data/mock';
import { PRESTADOR_DEMO, useStore } from '../../../data/store';
import { formatarReais } from '../../../theme';

export default function HistoricoPrestador() {
  const { pedidos } = useStore();
  const feitos = pedidos.filter((p) => p.prestador === PRESTADOR_DEMO && p.status === 'concluido');
  return (
    <Tela>
      {feitos.map((p) => (
        <Cartao key={p.id}>
          <Text style={s.subtitulo}>{categoriaPorId(p.categoriaId).nome} · #{p.id}</Text>
          <Text style={s.suave}>{p.cliente} · {p.data} · você recebeu {formatarReais(p.valor * 0.85)}</Text>
          {p.avaliacao ? <Estrelas nota={p.avaliacao} tamanho={16} /> : <Text style={s.suave}>Aguardando avaliação do cliente</Text>}
        </Cartao>
      ))}
    </Tela>
  );
}
