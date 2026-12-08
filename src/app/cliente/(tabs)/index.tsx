import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { BadgeStatus, BotaoIcone, BotaoRedondo, Cabecalho, Cartao, IconeSuave, ItemLista, Secao, Tela, Titulo, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId, categorias, servicoPorId } from '../../../data/catalogo';
import { useStore } from '../../../data/store';
import { rotuloData } from '../../../lib/formato';
import { cores, espaco, formatarReais, raio, sombra } from '../../../theme';

function novoPedido(categoria: string, servico?: string) {
  router.push({ pathname: '/cliente/novo-pedido', params: servico ? { categoria, servico } : { categoria } });
}

const semAcento = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function InicioCliente() {
  const { banco, clienteAtual } = useStore();
  const [busca, setBusca] = useState('');
  if (!clienteAtual) return null;
  const meus = banco.pedidos.filter((p) => p.clienteId === clienteAtual.id);
  const ativos = meus.filter((p) => ['buscando', 'aceito', 'em_andamento'].includes(p.status));
  const semAvaliar = meus.find((p) => p.status === 'concluido' && !p.avaliacaoDoCliente);
  const termo = semAcento(busca.trim());
  const resultados = termo
    ? categorias.flatMap((c) => c.servicos.filter((sv) => semAcento(`${c.nome} ${sv.nome}`).includes(termo)).map((sv) => ({ c, sv })))
    : [];
  const hora = new Date().getHours();

  return (
    <Tela topo>
      <Cabecalho
        nome={clienteAtual.nome}
        saudacao={hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'}
        acoes={
          <>
            <BotaoIcone icone="receipt-outline" onPress={() => router.push('/cliente/pedidos')} />
            <BotaoIcone icone="chatbubble-ellipses-outline" onPress={() => router.push('/cliente/suporte')} />
          </>
        }
      />

      <Titulo>Do que sua casa{'\n'}precisa hoje?</Titulo>

      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: espaco.sm, backgroundColor: cores.cartao, borderRadius: raio.pilula, paddingHorizontal: espaco.lg }, sombra]}>
        <Ionicons name="search" size={18} color={cores.textoSuave} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Ex.: chuveiro, vazamento, ar-condicionado"
          placeholderTextColor={cores.textoSuave}
          style={{ flex: 1, paddingVertical: 14, fontSize: 15, color: cores.texto }}
        />
        {busca ? <Ionicons name="close-circle" size={18} color={cores.textoSuave} onPress={() => setBusca('')} /> : null}
      </View>

      {termo ? (
        <>
          {resultados.length === 0 ? <Text style={s.suave}>Nenhum serviço encontrado para “{busca}”. Tente outra palavra ou escolha uma categoria abaixo.</Text> : null}
          {resultados.map(({ c, sv }) => (
            <ItemLista key={sv.id} icone={c.icone as NomeIcone} corDestaque={cores.destaque} titulo={sv.nome} subDestaque={formatarReais(sv.preco)} sub={`${c.nome} · ${sv.duracao}`} onPress={() => novoPedido(c.id, sv.id)} />
          ))}
        </>
      ) : null}

      {ativos.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        return (
          <Cartao key={p.id} onPress={() => router.push(`/cliente/pedido/${p.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, backgroundColor: cores.primaria }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#ffffff33', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={c.icone as NomeIcone} size={24} color="#fff" />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: '#DCE6FF', fontSize: 13 }}>Pedido #{p.id} · {rotuloData(p.data)} às {p.horario}</Text>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }} numberOfLines={1}>{servicoPorId(p.categoriaId, p.servicoId).nome}</Text>
              <View style={{ marginTop: 4, alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 999 }}>
                <BadgeStatus status={p.status} />
              </View>
            </View>
            <BotaoRedondo icone="arrow-forward" cor="#ffffff33" onPress={() => router.push(`/cliente/pedido/${p.id}`)} />
          </Cartao>
        );
      })}

      {semAvaliar ? (
        <ItemLista icone="star" corDestaque={cores.alerta} titulo={`Avalie o serviço #${semAvaliar.id}`} sub="Sua nota ajuda outros clientes" onPress={() => router.push(`/cliente/pedido/${semAvaliar.id}`)} />
      ) : null}

      <Secao titulo="Categorias" acao="+ novo pedido" pilula onAcao={() => novoPedido(categorias[0].id)} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        {categorias.map((c) => {
          const menor = Math.min(...c.servicos.map((x) => x.preco));
          return (
            <Cartao key={c.id} onPress={() => novoPedido(c.id)} style={{ flexBasis: '46%', flexGrow: 1, minHeight: 170, justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <IconeSuave icone={c.icone as NomeIcone} tamanho={60} cor={cores.destaque} />
                <BotaoRedondo icone="add" onPress={() => novoPedido(c.id)} />
              </View>
              <View style={{ gap: 2 }}>
                <Text style={[s.rotulo, { fontSize: 15 }]}>{c.nome}</Text>
                <Text style={[s.suave, { fontSize: 12 }]} numberOfLines={2}>{c.resumo}</Text>
                <Text style={{ fontSize: 12, color: cores.primaria, fontWeight: '700' }}>a partir de {formatarReais(menor)}</Text>
              </View>
            </Cartao>
          );
        })}
      </View>

      <Cartao style={{ backgroundColor: cores.primariaClara }}>
        <Text style={s.rotulo}>Como funciona</Text>
        <Text style={[s.suave, { color: cores.texto }]}>
          Você escolhe o serviço com preço fechado, o valor fica reservado no pagamento e só é cobrado quando o prestador conclui. Cancelou antes do aceite? Estorno integral.
        </Text>
      </Cartao>
    </Tela>
  );
}
