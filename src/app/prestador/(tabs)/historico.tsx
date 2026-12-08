import { router } from 'expo-router';
import { Text } from 'react-native';
import { Cartao, Estrelas, ItemLista, Secao, Tela, Titulo, Vazio, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId } from '../../../data/catalogo';
import { liquidoPrestador, reputacaoPrestador } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { nota, quando, rotuloData } from '../../../lib/formato';
import { cores, formatarReais } from '../../../theme';

export default function HistoricoPrestador() {
  const { banco, prestadorAtual } = useStore();
  if (!prestadorAtual) return null;
  const feitos = banco.pedidos.filter((p) => p.prestadorId === prestadorAtual.id && (p.status === 'concluido' || p.status === 'cancelado'));
  const rep = reputacaoPrestador(banco, prestadorAtual.id);
  const comentarios = feitos.filter((p) => p.avaliacaoDoCliente?.comentario).slice(0, 5);
  return (
    <Tela topo>
      <Titulo sub={`${rep.servicos} ${rep.servicos === 1 ? 'serviço concluído' : 'serviços concluídos'}${rep.nota ? ` · nota ${nota(rep.nota)} (${rep.avaliacoes} avaliações)` : ''}`}>Histórico</Titulo>
      {feitos.length === 0 ? <Vazio icone="time-outline" titulo="Nenhum serviço finalizado ainda" texto="Os serviços concluídos aparecem aqui com o valor recebido e a avaliação do cliente." /> : null}
      {feitos.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        const cli = banco.clientes.find((x) => x.id === p.clienteId);
        return (
          <ItemLista
            key={p.id}
            icone={c.icone as NomeIcone}
            corDestaque={p.status === 'concluido' ? cores.sucesso : cores.textoSuave}
            titulo={`#${p.id} · ${c.nome} · ${cli?.nome ?? ''}`}
            subDestaque={p.status === 'concluido' ? `+ ${formatarReais(liquidoPrestador(p))}` : 'Cancelado'}
            sub={`${rotuloData(p.data)}${p.avaliacaoDoCliente ? ' · ' + '★'.repeat(p.avaliacaoDoCliente.nota) : p.status === 'concluido' ? ' · aguardando avaliação' : ''}`}
            onPress={() => router.push(`/prestador/pedido/${p.id}`)}
          />
        );
      })}
      {comentarios.length ? <Secao titulo="O que os clientes dizem" /> : null}
      {comentarios.map((p) => (
        <Cartao key={p.id}>
          <Estrelas nota={p.avaliacaoDoCliente!.nota} tamanho={16} />
          <Text style={{ color: cores.texto }}>“{p.avaliacaoDoCliente!.comentario}”</Text>
          <Text style={[s.suave, { fontSize: 12 }]}>{banco.clientes.find((c) => c.id === p.clienteId)?.nome} · {quando(p.avaliacaoDoCliente!.em)}</Text>
        </Cartao>
      ))}
    </Tela>
  );
}
