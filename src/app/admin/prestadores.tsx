import { Text, View } from 'react-native';
import { Avatar, Botao, Cartao, Linha, Tela, Titulo, s } from '../../components/ui';
import { useStore } from '../../data/store';
import { cores, espaco } from '../../theme';

const corStatus = { pendente: cores.alerta, aprovado: cores.sucesso, bloqueado: cores.erro };
const nomeStatus = { pendente: 'Aguardando aprovação', aprovado: 'Aprovado', bloqueado: 'Bloqueado' };

export default function AdminPrestadores() {
  const { prestadores, mudarStatusPrestador } = useStore();
  const ordenados = [...prestadores].sort((a, b) => (a.status === 'pendente' ? -1 : b.status === 'pendente' ? 1 : 0));
  return (
    <Tela topo>
      <Titulo sub="Aprove cadastros e gerencie quem atende.">Prestadores</Titulo>
      {ordenados.map((p) => (
        <Cartao key={p.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
            <Avatar nome={p.nome} cor={corStatus[p.status]} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.rotulo}>{p.nome}</Text>
              <Text style={{ color: corStatus[p.status], fontWeight: '700', fontSize: 12 }}>{nomeStatus[p.status]}</Text>
            </View>
          </View>
          <Text style={[s.suave, { fontSize: 13 }]}>
            {p.especialidades.join(', ')} · {p.cidade}
            {p.servicos ? ` · ⭐ ${p.nota.toString().replace('.', ',')} · ${p.servicos} serviços` : ''}
          </Text>
          {p.status === 'pendente' ? (
            <>
              <Linha icone="document-attach-outline" texto="RG/CNH, comprovante de endereço, certidão de antecedentes" />
              <View style={{ flexDirection: 'row', gap: espaco.sm }}>
                <View style={{ flex: 1 }}><Botao titulo="Reprovar" variante="secundario" onPress={() => mudarStatusPrestador(p.id, 'bloqueado')} /></View>
                <View style={{ flex: 1 }}><Botao titulo="Aprovar" onPress={() => mudarStatusPrestador(p.id, 'aprovado')} /></View>
              </View>
            </>
          ) : (
            <Botao
              titulo={p.status === 'aprovado' ? 'Bloquear' : 'Desbloquear'}
              variante={p.status === 'aprovado' ? 'perigo' : 'secundario'}
              onPress={() => mudarStatusPrestador(p.id, p.status === 'aprovado' ? 'bloqueado' : 'aprovado')}
            />
          )}
        </Cartao>
      ))}
    </Tela>
  );
}
