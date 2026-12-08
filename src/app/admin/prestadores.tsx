import { Text, View } from 'react-native';
import { Botao, Cartao, Linha, Tela, s } from '../../components/ui';
import { useStore } from '../../data/store';
import { cores, espaco } from '../../theme';

const corStatus = { pendente: cores.alerta, aprovado: cores.sucesso, bloqueado: cores.erro };
const nomeStatus = { pendente: 'Aguardando aprovação', aprovado: 'Aprovado', bloqueado: 'Bloqueado' };

export default function AdminPrestadores() {
  const { prestadores, mudarStatusPrestador } = useStore();
  const ordenados = [...prestadores].sort((a, b) => (a.status === 'pendente' ? -1 : b.status === 'pendente' ? 1 : 0));
  return (
    <Tela>
      {ordenados.map((p) => (
        <Cartao key={p.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={s.subtitulo}>{p.nome}</Text>
            <Text style={{ color: corStatus[p.status], fontWeight: '700' }}>{nomeStatus[p.status]}</Text>
          </View>
          <Text style={s.suave}>{p.especialidades.join(', ')} · {p.cidade}</Text>
          {p.servicos ? <Text style={s.suave}>⭐ {p.nota.toString().replace('.', ',')} · {p.servicos} serviços</Text> : null}
          {p.status === 'pendente' ? (
            <>
              <Linha icone="document-attach" texto="RG/CNH, comprovante de endereço, certidão de antecedentes" />
              <View style={{ flexDirection: 'row', gap: espaco.sm }}>
                <View style={{ flex: 1 }}><Botao titulo="Reprovar" variante="secundario" onPress={() => mudarStatusPrestador(p.id, 'bloqueado')} /></View>
                <View style={{ flex: 1 }}><Botao titulo="Aprovar" variante="sucesso" onPress={() => mudarStatusPrestador(p.id, 'aprovado')} /></View>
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
