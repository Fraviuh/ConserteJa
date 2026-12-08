import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Documentos } from '../../../components/Documentos';
import { useToast } from '../../../components/toast';
import { Aviso, BadgeStatus, BotaoIcone, BotaoRedondo, Cabecalho, Cartao, IconeSuave, Interruptor, ItemLista, Linha, Secao, Tela, Titulo, Vazio, s, type NomeIcone } from '../../../components/ui';
import { categoriaPorId, servicoPorId } from '../../../data/catalogo';
import { distanciaAte, liquidoPrestador, nomeCategoria, pedidosDisponiveis, saldoPrestador } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { quando, rotuloData } from '../../../lib/formato';
import { cores, espaco, formatarReais } from '../../../theme';

export default function TrabalhosPrestador() {
  const { banco, prestadorAtual, atualizarMeuCadastro } = useStore();
  const toast = useToast();
  if (!prestadorAtual) return null;
  const eu = prestadorAtual;
  const meusAtivos = banco.pedidos.filter((p) => p.prestadorId === eu.id && (p.status === 'aceito' || p.status === 'em_andamento'));
  const disponiveis = pedidosDisponiveis(banco, eu);
  const hoje = banco.pedidos.filter((p) => p.prestadorId === eu.id && p.status === 'concluido' && new Date(p.eventos[p.eventos.length - 1].em).toDateString() === new Date().toDateString());

  return (
    <Tela topo>
      <Cabecalho
        nome={eu.nome}
        saudacao={eu.especialidades.map(nomeCategoria).join(' · ')}
        acoes={<BotaoIcone icone="help-buoy-outline" onPress={() => router.push('/prestador/suporte')} />}
      />
      <Titulo>Seus trabalhos</Titulo>

      {eu.status === 'em_analise' ? (
        <Aviso icone="hourglass-outline" cor={cores.alerta} titulo="Cadastro em análise" texto="Nossa equipe está conferindo seus documentos. Você começa a receber pedidos assim que for aprovado.">
          <Documentos documentos={eu.documentos} onChange={(d) => atualizarMeuCadastro({ documentos: d })} />
        </Aviso>
      ) : null}
      {eu.status === 'reprovado' || eu.status === 'bloqueado' ? (
        <Aviso
          icone="ban-outline"
          cor={cores.erro}
          titulo={eu.status === 'bloqueado' ? 'Conta bloqueada' : 'Cadastro não aprovado'}
          texto={`${eu.motivoStatus ? eu.motivoStatus + ' ' : ''}Fale com o suporte para entender os próximos passos.`}
        />
      ) : null}

      {eu.status === 'aprovado' ? (
        <>
          <Cartao style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
            <IconeSuave icone="radio-outline" cor={eu.online ? cores.sucesso : cores.textoSuave} />
            <View style={{ flex: 1 }}>
              <Text style={s.rotulo}>{eu.online ? 'Você está online' : 'Você está offline'}</Text>
              <Text style={[s.suave, { fontSize: 13 }]}>{eu.online ? `Recebendo pedidos a até ${eu.raioKm} km de ${eu.bairroBase}` : 'Fique online para receber pedidos'}</Text>
            </View>
            <Interruptor
              valor={eu.online}
              onChange={(v) => {
                atualizarMeuCadastro({ online: v });
                toast.info(v ? 'Você está online.' : 'Você ficou offline e não receberá novos pedidos.');
              }}
            />
          </Cartao>
          <View style={{ flexDirection: 'row', gap: espaco.md }}>
            <Cartao style={{ flex: 1 }}>
              <Text style={[s.suave, { fontSize: 12 }]}>Saldo na carteira</Text>
              <Text style={[s.subtitulo, { color: cores.primaria }]}>{formatarReais(saldoPrestador(banco, eu.id))}</Text>
            </Cartao>
            <Cartao style={{ flex: 1 }}>
              <Text style={[s.suave, { fontSize: 12 }]}>Concluídos hoje</Text>
              <Text style={s.subtitulo}>{hoje.length}</Text>
            </Cartao>
          </View>
        </>
      ) : null}

      {meusAtivos.length ? <Secao titulo="Sua agenda" /> : null}
      {meusAtivos.map((p) => {
        const c = categoriaPorId(p.categoriaId);
        const cli = banco.clientes.find((x) => x.id === p.clienteId);
        return (
          <ItemLista
            key={p.id}
            icone={c.icone as NomeIcone}
            corDestaque={cores.destaque}
            titulo={`#${p.id} · ${cli?.nome ?? 'Cliente'}`}
            sub={`${rotuloData(p.data)} às ${p.horario} · ${p.endereco.bairro}`}
            onPress={() => router.push(`/prestador/pedido/${p.id}`)}
            direita={<BadgeStatus status={p.status} />}
          />
        );
      })}

      {eu.status === 'aprovado' ? (
        <>
          <Secao titulo={`Pedidos disponíveis (${disponiveis.length})`} />
          {disponiveis.length === 0 ? (
            <Vazio
              icone="notifications-outline"
              titulo={eu.online ? 'Nenhum pedido novo na sua área' : 'Você está offline'}
              texto={eu.online ? 'Quando um cliente pedir um serviço das suas especialidades, ele aparece aqui na hora.' : 'Ligue o botão acima para voltar a receber pedidos.'}
            />
          ) : null}
          {disponiveis.map((p) => {
            const c = categoriaPorId(p.categoriaId);
            const d = distanciaAte(eu, p);
            return (
              <Cartao key={p.id} onPress={() => router.push(`/prestador/pedido/${p.id}`)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
                  <IconeSuave icone={c.icone as NomeIcone} cor={cores.destaque} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.rotulo} numberOfLines={1}>{servicoPorId(p.categoriaId, p.servicoId).nome}</Text>
                    <Text style={{ color: cores.primaria, fontWeight: '700', fontSize: 13 }}>Você recebe {formatarReais(liquidoPrestador(p))}</Text>
                  </View>
                  <BotaoRedondo icone="chevron-forward" onPress={() => router.push(`/prestador/pedido/${p.id}`)} />
                </View>
                <Text style={s.suave} numberOfLines={2}>{p.descricao}</Text>
                <Linha icone="location-outline" texto={`${p.endereco.bairro}${d !== undefined ? ` · ${d.toFixed(1).replace('.', ',')} km de você` : ''}`} />
                <Linha icone="calendar-outline" texto={`${rotuloData(p.data)} às ${p.horario} · pedido ${quando(p.criadoEm)}`} />
              </Cartao>
            );
          })}
        </>
      ) : null}
    </Tela>
  );
}
