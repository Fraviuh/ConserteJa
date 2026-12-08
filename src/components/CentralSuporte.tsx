import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { nomeCategoria } from '../data/consultas';
import { useStore } from '../data/store';
import { quando } from '../lib/formato';
import { cores, espaco } from '../theme';
import { useToast } from './toast';
import { Botao, Campo, Cartao, Chips, Secao, Tela, Titulo, s } from './ui';

const FAQ_CLIENTE = [
  ['Quando o valor é cobrado?', 'Na confirmação o valor fica apenas reservado. A cobrança acontece quando o prestador faz o check-out do serviço.'],
  ['Posso cancelar?', 'Sim. Antes de um prestador aceitar, o cancelamento é pelo próprio app e o estorno é integral. Depois do aceite, abra um chamado.'],
  ['Peças estão incluídas?', 'Não. O preço cobre a mão de obra descrita no serviço. Peças são combinadas pelo chat e pagas diretamente.'],
  ['Os prestadores são verificados?', 'Todos enviam documento com foto, comprovante de endereço e certidão de antecedentes, revisados pela nossa equipe.'],
];
const FAQ_PRESTADOR = [
  ['Quando o dinheiro cai na carteira?', 'Assim que você faz o check-out do serviço, o valor líquido (já descontada a comissão) entra no saldo.'],
  ['Como funciona o saque?', 'Você solicita o saque pela Carteira e a equipe financeira faz o Pix para a chave cadastrada em até 1 dia útil.'],
  ['Posso recusar pedidos?', 'Sim, sem penalidade. O pedido continua disponível para outros prestadores.'],
];
const ASSUNTOS = ['Problema no serviço', 'Pagamento', 'Minha conta', 'Outro'];

/** Central de ajuda + chamados, usada pelo Cliente e pelo Prestador. */
export function CentralSuporte({ tipo, pedidoInicial }: { tipo: 'cliente' | 'prestador'; pedidoInicial?: string }) {
  const { banco, clienteAtual, prestadorAtual, abrirTicket } = useStore();
  const toast = useToast();
  const [aberta, setAberta] = useState<number | null>(null);
  const [assunto, setAssunto] = useState(pedidoInicial ? ASSUNTOS[0] : '');
  const [pedidoId, setPedidoId] = useState(pedidoInicial ?? '');
  const [mensagem, setMensagem] = useState('');
  const eu = tipo === 'cliente' ? clienteAtual : prestadorAtual;
  if (!eu) return null;

  const meusPedidos = banco.pedidos.filter((p) => (tipo === 'cliente' ? p.clienteId === eu.id : p.prestadorId === eu.id)).slice(0, 6);
  const meusTickets = banco.tickets.filter((t) => t.autorId === eu.id);
  const faq = tipo === 'cliente' ? FAQ_CLIENTE : FAQ_PRESTADOR;

  const enviar = () => {
    const ok = toast.tentar(
      () => abrirTicket({ autorTipo: tipo, assunto, mensagem, pedidoId: pedidoId || undefined }),
      'Chamado aberto. Respondemos em até 2 horas no horário comercial.',
    );
    if (ok) {
      setMensagem('');
      setAssunto('');
    }
  };

  return (
    <Tela>
      <Titulo sub="Atendimento de seg. a sáb., das 8h às 20h. Em pedidos ativos, use também o chat do pedido.">Como podemos ajudar?</Titulo>

      <Secao titulo="Perguntas frequentes" />
      <Cartao>
        {faq.map(([p, r], i) => (
          <Pressable key={p} onPress={() => setAberta(aberta === i ? null : i)} style={{ paddingVertical: 8, gap: 4, borderBottomWidth: i < faq.length - 1 ? 1 : 0, borderColor: cores.borda }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[s.rotulo, { flex: 1 }]}>{p}</Text>
              <Ionicons name={aberta === i ? 'chevron-up' : 'chevron-down'} size={18} color={cores.textoSuave} />
            </View>
            {aberta === i ? <Text style={[s.suave, { color: cores.texto }]}>{r}</Text> : null}
          </Pressable>
        ))}
      </Cartao>

      <Secao titulo="Abrir chamado" />
      <Chips opcoes={ASSUNTOS} valor={assunto} onChange={setAssunto} />
      {meusPedidos.length ? (
        <>
          <Text style={[s.suave, { fontSize: 13, fontWeight: '600' }]}>Sobre qual pedido? (opcional)</Text>
          <Chips opcoes={meusPedidos.map((p) => `#${p.id} ${nomeCategoria(p.categoriaId)}`)} valor={meusPedidos.find((p) => p.id === pedidoId) ? `#${pedidoId} ${nomeCategoria(meusPedidos.find((p) => p.id === pedidoId)!.categoriaId)}` : ''} onChange={(v) => setPedidoId(v.slice(1).split(' ')[0])} />
        </>
      ) : null}
      <Campo rotulo="Mensagem" value={mensagem} onChangeText={setMensagem} multiline style={{ minHeight: 90, textAlignVertical: 'top' }} placeholder="Conte o que aconteceu" />
      <Botao titulo="Enviar chamado" icone="send" desabilitado={!assunto || mensagem.trim().length < 5} onPress={enviar} />

      <Secao titulo={`Meus chamados (${meusTickets.length})`} />
      {meusTickets.length === 0 ? <Text style={s.suave}>Você ainda não abriu chamados.</Text> : null}
      {meusTickets.map((t) => (
        <Cartao key={t.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: espaco.sm }}>
            <Text style={[s.rotulo, { flex: 1 }]}>{t.assunto}{t.pedidoId ? ` · #${t.pedidoId}` : ''}</Text>
            <Text style={{ color: t.status === 'aberto' ? cores.alerta : cores.sucesso, fontWeight: '700', fontSize: 12 }}>{t.status === 'aberto' ? 'Em análise' : 'Respondido'}</Text>
          </View>
          <Text style={s.suave}>{t.mensagem}</Text>
          {t.resposta ? <Text style={{ color: cores.texto }}><Text style={{ fontWeight: '700', color: cores.destaque }}>Suporte: </Text>{t.resposta}</Text> : null}
          <Text style={[s.suave, { fontSize: 12 }]}>{quando(t.criadoEm)}</Text>
        </Cartao>
      ))}
    </Tela>
  );
}
