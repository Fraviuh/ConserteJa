import { useState } from 'react';
import { Text, View } from 'react-native';
import { Documentos } from '../../components/Documentos';
import { useToast } from '../../components/toast';
import { AbasTexto, Avatar, Botao, Campo, Cartao, Estrelas, Linha, Tela, Titulo, Vazio, s } from '../../components/ui';
import { nomeCategoria, reputacaoPrestador, saldoPrestador } from '../../data/consultas';
import { useStore } from '../../data/store';
import type { Prestador, StatusPrestador } from '../../data/tipos';
import { nota, quando } from '../../lib/formato';
import { cores, espaco, formatarReais } from '../../theme';

const corStatus: Record<StatusPrestador, string> = { em_analise: cores.alerta, aprovado: cores.sucesso, reprovado: cores.erro, bloqueado: cores.erro };
const nomeStatus: Record<StatusPrestador, string> = { em_analise: 'Em análise', aprovado: 'Ativo', reprovado: 'Reprovado', bloqueado: 'Bloqueado' };
const abas: Record<string, StatusPrestador[]> = { 'Em análise': ['em_analise'], Ativos: ['aprovado'], 'Bloqueados / reprovados': ['bloqueado', 'reprovado'] };

function CartaoPrestador({ p }: { p: Prestador }) {
  const { banco, mudarStatusPrestador } = useStore();
  const toast = useToast();
  const [motivo, setMotivo] = useState('');
  const [aberto, setAberto] = useState(p.status === 'em_analise');
  const rep = reputacaoPrestador(banco, p.id);
  const avaliacoes = banco.pedidos.filter((x) => x.prestadorId === p.id && x.avaliacaoDoCliente).slice(0, 3);
  const mudar = (status: StatusPrestador, msg: string) => toast.tentar(() => mudarStatusPrestador(p.id, status, motivo.trim() || undefined), msg);

  return (
    <Cartao style={{ flexBasis: 360, flexGrow: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
        <Avatar nome={p.nome} cor={corStatus[p.status]} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.rotulo}>{p.nome}</Text>
          <Text style={{ color: corStatus[p.status], fontWeight: '700', fontSize: 12 }}>
            {nomeStatus[p.status]}
            {p.status === 'aprovado' ? (p.online ? ' · online' : ' · offline') : ''}
          </Text>
        </View>
        <Text onPress={() => setAberto(!aberto)} style={{ color: cores.primaria, fontWeight: '700', fontSize: 13 }}>{aberto ? 'Fechar' : 'Detalhes'}</Text>
      </View>
      <Text style={[s.suave, { fontSize: 13 }]}>
        {p.especialidades.map(nomeCategoria).join(', ')} · {p.bairroBase}, raio {p.raioKm} km
        {rep.servicos ? ` · ⭐ ${nota(rep.nota)} · ${rep.servicos} serviços` : ''}
      </Text>
      {aberto ? (
        <>
          <Linha icone="card-outline" texto={`CPF ${p.cpf}`} />
          <Linha icone="call-outline" texto={`${p.celular} · ${p.email}`} />
          <Linha icone="flash-outline" texto={`Pix: ${p.chavePix} · saldo ${formatarReais(saldoPrestador(banco, p.id))}`} />
          <Linha icone="time-outline" texto={`Cadastro ${quando(p.criadoEm)}`} />
          <Text style={[s.rotulo, { marginTop: espaco.xs }]}>Documentos ({p.documentos.length}/3)</Text>
          <Documentos documentos={p.documentos} />
          {avaliacoes.length ? <Text style={[s.rotulo, { marginTop: espaco.xs }]}>Últimas avaliações</Text> : null}
          {avaliacoes.map((x) => (
            <View key={x.id} style={{ gap: 2 }}>
              <Estrelas nota={x.avaliacaoDoCliente!.nota} tamanho={14} />
              <Text style={[s.suave, { fontSize: 13 }]}>#{x.id}{x.avaliacaoDoCliente!.comentario ? ` · “${x.avaliacaoDoCliente!.comentario}”` : ''}</Text>
            </View>
          ))}
          {p.motivoStatus ? <Text style={[s.suave, { fontSize: 13 }]}>Motivo registrado: {p.motivoStatus}</Text> : null}
          {p.status === 'em_analise' || p.status === 'aprovado' ? (
            <Campo rotulo={p.status === 'em_analise' ? 'Motivo (se reprovar)' : 'Motivo (se bloquear)'} value={motivo} onChangeText={setMotivo} placeholder="Visível para o prestador" />
          ) : null}
        </>
      ) : null}
      {p.status === 'em_analise' ? (
        <View style={{ flexDirection: 'row', gap: espaco.sm }}>
          <View style={{ flex: 1 }}><Botao titulo="Reprovar" variante="secundario" onPress={() => mudar('reprovado', `${p.nome} reprovado.`)} /></View>
          <View style={{ flex: 1 }}><Botao titulo="Aprovar" variante="sucesso" icone="checkmark" onPress={() => mudar('aprovado', `${p.nome} aprovado e já pode receber pedidos.`)} /></View>
        </View>
      ) : p.status === 'aprovado' ? (
        <Botao titulo="Bloquear" variante="perigo" pequeno onPress={() => mudar('bloqueado', `${p.nome} bloqueado.`)} />
      ) : (
        <Botao titulo={p.status === 'bloqueado' ? 'Desbloquear' : 'Reavaliar cadastro'} variante="secundario" pequeno onPress={() => mudar(p.status === 'bloqueado' ? 'aprovado' : 'em_analise', 'Status atualizado.')} />
      )}
    </Cartao>
  );
}

export default function AdminPrestadores() {
  const { banco } = useStore();
  const [aba, setAba] = useState(banco.prestadores.some((p) => p.status === 'em_analise') ? 'Em análise' : 'Ativos');
  const lista = banco.prestadores.filter((p) => abas[aba].includes(p.status));
  return (
    <Tela topo largo>
      <Titulo sub="Confira documentos, aprove novos cadastros e gerencie quem atende.">Prestadores</Titulo>
      <AbasTexto opcoes={Object.keys(abas)} valor={aba} onChange={setAba} />
      {lista.length === 0 ? <Vazio icone="people-outline" titulo="Nenhum prestador neste filtro" /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md, alignItems: 'flex-start' }}>
        {lista.map((p) => (
          <CartaoPrestador key={p.id} p={p} />
        ))}
      </View>
    </Tela>
  );
}
