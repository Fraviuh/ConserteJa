import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { useToast } from '../../../components/toast';
import { Avatar, Botao, Cartao, Estrelas, Linha, Secao, Tela, s } from '../../../components/ui';
import { reputacaoCliente } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { enderecoCompleto, nota } from '../../../lib/formato';
import { cores, espaco } from '../../../theme';

export default function PerfilCliente() {
  const { banco, clienteAtual, removerPagamento, tornarPrincipal, sairCliente } = useStore();
  const toast = useToast();
  if (!clienteAtual) return null;
  const c = clienteAtual;
  const rep = reputacaoCliente(banco, c.id);
  const desde = new Date(c.criadoEm).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <Tela topo>
      <View style={{ alignItems: 'center', gap: espaco.sm, marginTop: espaco.sm }}>
        <Avatar nome={c.nome} tamanho={88} />
        <Text style={s.titulo}>{c.nome}</Text>
        <Text style={s.suave}>Cliente desde {desde}</Text>
        {rep.nota ? (
          <>
            <Estrelas nota={Math.round(rep.nota)} tamanho={18} />
            <Text style={[s.suave, { fontSize: 12 }]}>
              {nota(rep.nota)} de média dada pelos prestadores · {rep.servicos} {rep.servicos === 1 ? 'serviço' : 'serviços'}
            </Text>
          </>
        ) : (
          <Text style={[s.suave, { fontSize: 12 }]}>{rep.servicos ? `${rep.servicos} serviços concluídos` : 'Ainda sem serviços concluídos'}</Text>
        )}
      </View>

      <Secao titulo="Dados pessoais" />
      <Cartao>
        <Linha icone="card-outline" texto={`CPF ${c.cpf}`} />
        <Linha icone="call-outline" texto={c.celular} />
        <Linha icone="mail-outline" texto={c.email} />
        <Linha icone="location-outline" texto={enderecoCompleto(c.endereco)} />
      </Cartao>

      <Secao titulo="Formas de pagamento" acao="+ adicionar" onAcao={() => router.push('/cliente/metodo-pagamento')} />
      <Cartao>
        {c.pagamentos.length === 0 ? <Text style={s.suave}>Nenhuma forma de pagamento cadastrada.</Text> : null}
        {c.pagamentos.map((p) => (
          <Linha
            key={p.id}
            icone={p.tipo === 'pix' ? 'qr-code-outline' : 'card-outline'}
            texto={`${p.tipo === 'pix' ? 'Pix' : `${p.bandeira} final ${p.final}`}${p.principal ? ' · principal' : ''}`}
            direita={
              <View style={{ flexDirection: 'row', gap: espaco.md }}>
                {!p.principal ? (
                  <Text style={{ color: cores.primaria, fontWeight: '700', fontSize: 13 }} onPress={() => { tornarPrincipal(p.id); toast.sucesso('Forma principal atualizada.'); }}>
                    Principal
                  </Text>
                ) : null}
                <Text style={{ color: cores.erro, fontWeight: '700', fontSize: 13 }} onPress={() => { removerPagamento(p.id); toast.info('Forma de pagamento removida.'); }}>
                  Remover
                </Text>
              </View>
            }
          />
        ))}
      </Cartao>

      <Secao titulo="Ajuda" />
      <Cartao>
        <Linha icone="help-circle-outline" texto="Central de ajuda e chamados" onPress={() => router.push('/cliente/suporte')} />
        <Linha icone="document-text-outline" texto={`Termos de Uso aceitos · v${c.termosVersao}`} />
      </Cartao>
      <Botao
        titulo="Sair da conta"
        icone="log-out-outline"
        variante="secundario"
        onPress={() => {
          sairCliente();
          router.replace('/cliente/entrar');
        }}
      />
    </Tela>
  );
}
