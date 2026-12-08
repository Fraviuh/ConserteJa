import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useToast } from '../../components/toast';
import { AbasTexto, Botao, Campo, Cartao, ItemLista, Secao, Tela, Titulo, Vazio, s, type NomeIcone } from '../../components/ui';
import { categoriaPorId } from '../../data/catalogo';
import { useStore } from '../../data/store';
import { quando } from '../../lib/formato';
import { cores, espaco } from '../../theme';

function Resposta({ id }: { id: string }) {
  const { responderTicket } = useStore();
  const toast = useToast();
  const [texto, setTexto] = useState('');
  return (
    <View style={{ gap: espaco.sm }}>
      <Campo rotulo="Resposta ao usuário" value={texto} onChangeText={setTexto} multiline placeholder="Explique o que foi feito ou o próximo passo" />
      <Botao titulo="Responder e encerrar" pequeno icone="checkmark-done" desabilitado={texto.trim().length < 5} onPress={() => toast.tentar(() => responderTicket(id, texto), 'Chamado respondido e encerrado.')} />
    </View>
  );
}

export default function AdminSuporte() {
  const { banco } = useStore();
  const [aba, setAba] = useState('Abertos');
  const tickets = banco.tickets.filter((t) => (aba === 'Abertos' ? t.status === 'aberto' : t.status === 'resolvido'));
  const conversasAtivas = banco.pedidos.filter((p) => ['buscando', 'aceito', 'em_andamento'].includes(p.status) && p.mensagens.length > 0);

  return (
    <Tela topo largo>
      <Titulo sub="Chamados abertos por clientes e prestadores, e acesso aos chats dos pedidos ativos.">Suporte</Titulo>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 3, minWidth: 320, gap: espaco.md }}>
          <AbasTexto opcoes={['Abertos', 'Resolvidos']} valor={aba} onChange={setAba} />
          {tickets.length === 0 ? <Vazio icone="checkmark-done-outline" titulo={aba === 'Abertos' ? 'Nenhum chamado aberto' : 'Nenhum chamado resolvido ainda'} /> : null}
          {tickets.map((t) => (
            <Cartao key={t.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: espaco.sm }}>
                <Text style={[s.rotulo, { flex: 1 }]}>{t.assunto}</Text>
                <Text style={{ color: t.status === 'aberto' ? cores.alerta : cores.sucesso, fontWeight: '700', fontSize: 12 }}>{t.status === 'aberto' ? 'Aberto' : 'Resolvido'}</Text>
              </View>
              <Text style={[s.suave, { fontSize: 13 }]}>
                {t.autorNome} ({t.autorTipo}) · {quando(t.criadoEm)}
                {t.pedidoId ? ' · ' : ''}
                {t.pedidoId ? <Text style={{ color: cores.primaria, fontWeight: '700' }} onPress={() => router.push(`/admin/pedido/${t.pedidoId}`)}>pedido #{t.pedidoId}</Text> : null}
              </Text>
              <Text style={{ color: cores.texto }}>{t.mensagem}</Text>
              {t.resposta ? <Text style={{ color: cores.texto }}><Text style={{ fontWeight: '700', color: cores.destaque }}>Resposta: </Text>{t.resposta}</Text> : <Resposta id={t.id} />}
            </Cartao>
          ))}
        </View>
        <View style={{ flex: 2, minWidth: 280, gap: espaco.md }}>
          <Secao titulo={`Chats de pedidos ativos (${conversasAtivas.length})`} />
          {conversasAtivas.length === 0 ? <Text style={s.suave}>Nenhum pedido ativo no momento.</Text> : null}
          {conversasAtivas.map((p) => {
            const ultima = p.mensagens[p.mensagens.length - 1];
            return (
              <ItemLista
                key={p.id}
                icone={categoriaPorId(p.categoriaId).icone as NomeIcone}
                corDestaque={cores.destaque}
                titulo={`#${p.id} · ${banco.clientes.find((c) => c.id === p.clienteId)?.nome}`}
                sub={`${ultima.nome}: ${ultima.texto}`}
                onPress={() => router.push(`/admin/pedido/${p.id}`)}
              />
            );
          })}
        </View>
      </View>
    </Tela>
  );
}
