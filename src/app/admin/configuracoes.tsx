import { useState } from 'react';
import { Text, View } from 'react-native';
import { areasAdmin, nomePapel } from '../../components/adminAreas';
import { useToast } from '../../components/toast';
import { Avatar, Botao, Campo, Cartao, Chips, Interruptor, Secao, Tela, Titulo, s } from '../../components/ui';
import { useStore } from '../../data/store';
import type { Papel } from '../../data/tipos';
import { formatarReais, cores, espaco } from '../../theme';

const papeis: Papel[] = ['admin', 'suporte', 'financeiro'];

export default function AdminConfiguracoes() {
  const { banco, funcionarioAtual, salvarConfig, salvarFuncionario, trocarFuncionario } = useStore();
  const toast = useToast();
  const [comissao, setComissao] = useState(String(banco.config.comissaoPct));
  const [termos, setTermos] = useState(banco.config.termosTexto);
  const [novo, setNovo] = useState({ nome: '', email: '', papel: 'suporte' as Papel });
  const pct = Number(comissao.replace(',', '.'));
  const exemplo = 140;

  const salvarComissao = () => toast.tentar(() => salvarConfig({ comissaoPct: pct }), `Comissão atualizada para ${pct}%. Vale para os novos pedidos.`);
  const salvarTermos = () => {
    const [maior, menor] = banco.config.termosVersao.split('.').map(Number);
    const versao = `${maior}.${(menor || 0) + 1}`;
    toast.tentar(() => salvarConfig({ termosTexto: termos.trim(), termosVersao: versao }), `Termos publicados na versão ${versao}.`);
  };

  return (
    <Tela topo largo>
      <Titulo sub="Regras do negócio, termos de uso e quem da equipe acessa o quê.">Equipe e configurações</Titulo>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, minWidth: 320, gap: espaco.md }}>
          <Secao titulo="Comissão da plataforma" />
          <Cartao>
            <Campo
              rotulo="Percentual sobre cada serviço concluído"
              value={comissao}
              onChangeText={(t) => setComissao(t.replace(/[^\d,.]/g, ''))}
              keyboardType="decimal-pad"
              dica={Number.isFinite(pct) ? `Num serviço de ${formatarReais(exemplo)}: plataforma ${formatarReais((exemplo * pct) / 100)}, prestador ${formatarReais(exemplo - (exemplo * pct) / 100)}.` : undefined}
            />
            <Botao titulo="Salvar comissão" pequeno desabilitado={pct === banco.config.comissaoPct} onPress={salvarComissao} />
          </Cartao>

          <Secao titulo={`Termos de uso · v${banco.config.termosVersao}`} />
          <Cartao>
            <Campo rotulo="Texto vigente" value={termos} onChangeText={setTermos} multiline style={{ minHeight: 200, textAlignVertical: 'top', fontSize: 13 }} />
            <Botao titulo="Publicar nova versão" pequeno variante="secundario" desabilitado={termos.trim() === banco.config.termosTexto} onPress={salvarTermos} />
            <Text style={[s.suave, { fontSize: 12 }]}>Novos cadastros aceitam a versão vigente; a versão aceita por cada cliente fica registrada no perfil.</Text>
          </Cartao>
        </View>

        <View style={{ flex: 1, minWidth: 320, gap: espaco.md }}>
          <Secao titulo="Equipe e permissões" />
          <Cartao>
            {banco.funcionarios.map((f) => (
              <View key={f.id} style={{ gap: espaco.xs, paddingVertical: espaco.sm, borderBottomWidth: 1, borderColor: cores.borda }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
                  <Avatar nome={f.nome} tamanho={36} cor={f.ativo ? cores.sucesso : cores.textoSuave} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.rotulo}>{f.nome}{f.id === funcionarioAtual.id ? ' (você)' : ''}</Text>
                    <Text style={[s.suave, { fontSize: 12 }]}>{f.email}</Text>
                  </View>
                  <Interruptor
                    valor={f.ativo}
                    onChange={(v) => {
                      if (f.id === funcionarioAtual.id) return toast.erro('Você não pode desativar o próprio acesso.');
                      toast.tentar(() => salvarFuncionario({ ...f, ativo: v }), v ? `${f.nome} reativado.` : `Acesso de ${f.nome} desativado.`);
                    }}
                  />
                </View>
                <Chips
                  opcoes={papeis.map((p) => nomePapel[p])}
                  valor={nomePapel[f.papel]}
                  onChange={(n) => {
                    const papel = papeis.find((p) => nomePapel[p] === n)!;
                    if (f.id === funcionarioAtual.id && papel !== 'admin') return toast.erro('Peça a outro administrador para mudar seu papel.');
                    toast.tentar(() => salvarFuncionario({ ...f, papel }), `${f.nome} agora é ${n}.`);
                  }}
                />
                {f.id !== funcionarioAtual.id && f.ativo ? (
                  <Text onPress={() => { trocarFuncionario(f.id); toast.info(`Visualizando o painel como ${f.nome} (${nomePapel[f.papel]}).`); }} style={{ color: cores.primaria, fontWeight: '700', fontSize: 13 }}>
                    Ver o painel como {f.nome.split(' ')[0]}
                  </Text>
                ) : null}
              </View>
            ))}
            <Text style={[s.rotulo, { marginTop: espaco.sm }]}>Adicionar pessoa</Text>
            <Campo rotulo="Nome" value={novo.nome} onChangeText={(t) => setNovo({ ...novo, nome: t })} />
            <Campo rotulo="E-mail" value={novo.email} onChangeText={(t) => setNovo({ ...novo, email: t })} autoCapitalize="none" keyboardType="email-address" />
            <Chips opcoes={papeis.map((p) => nomePapel[p])} valor={nomePapel[novo.papel]} onChange={(n) => setNovo({ ...novo, papel: papeis.find((p) => nomePapel[p] === n)! })} />
            <Botao
              titulo="Adicionar à equipe"
              pequeno
              icone="person-add-outline"
              onPress={() => {
                const ok = toast.tentar(() => salvarFuncionario({ ...novo, nome: novo.nome.trim(), email: novo.email.trim(), ativo: true }), `${novo.nome} adicionado à equipe.`);
                if (ok) setNovo({ nome: '', email: '', papel: 'suporte' });
              }}
            />
          </Cartao>
          <Cartao>
            <Text style={s.rotulo}>O que cada papel acessa</Text>
            {papeis.map((p) => (
              <Text key={p} style={[s.suave, { fontSize: 13 }]}>
                <Text style={{ fontWeight: '700', color: cores.texto }}>{nomePapel[p]}: </Text>
                {areasAdmin.filter((a) => a.papeis.includes(p)).map((a) => a.nome).join(', ')}
              </Text>
            ))}
          </Cartao>
        </View>
      </View>
    </Tela>
  );
}
