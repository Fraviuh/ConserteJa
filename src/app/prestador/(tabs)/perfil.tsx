import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Documentos } from '../../../components/Documentos';
import { useToast } from '../../../components/toast';
import { Avatar, Botao, Campo, Cartao, Chips, ChipsMulti, Estrelas, Linha, Secao, Tela, s } from '../../../components/ui';
import { bairrosCampinas, categorias } from '../../../data/catalogo';
import { reputacaoPrestador } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { nota } from '../../../lib/formato';
import { tipoChavePix } from '../../../lib/validacao';
import { cores, espaco } from '../../../theme';

const DIAS = [
  { id: '1', nome: 'Seg' },
  { id: '2', nome: 'Ter' },
  { id: '3', nome: 'Qua' },
  { id: '4', nome: 'Qui' },
  { id: '5', nome: 'Sex' },
  { id: '6', nome: 'Sáb' },
  { id: '0', nome: 'Dom' },
];
const INICIOS = ['07:00', '08:00', '09:00', '10:00'];
const FINS = ['16:00', '17:00', '18:00', '19:00', '20:00'];
const nomeStatus = { em_analise: 'Cadastro em análise', aprovado: 'Prestador verificado', reprovado: 'Cadastro reprovado', bloqueado: 'Conta bloqueada' };

export default function PerfilPrestador() {
  const { banco, prestadorAtual, atualizarMeuCadastro, sairPrestador } = useStore();
  const toast = useToast();
  const [pix, setPix] = useState(prestadorAtual?.chavePix ?? '');
  if (!prestadorAtual) return null;
  const eu = prestadorAtual;
  const rep = reputacaoPrestador(banco, eu.id);
  const salvar = (dados: Parameters<typeof atualizarMeuCadastro>[0], msg = 'Alterações salvas.') => {
    atualizarMeuCadastro(dados);
    toast.sucesso(msg);
  };

  return (
    <Tela topo>
      <View style={{ alignItems: 'center', gap: espaco.sm, marginTop: espaco.sm }}>
        <Avatar nome={eu.nome} tamanho={88} cor={cores.destaque} />
        <Text style={s.titulo}>{eu.nome}</Text>
        <Text style={[s.suave, { color: eu.status === 'aprovado' ? cores.sucesso : cores.alerta, fontWeight: '700' }]}>{nomeStatus[eu.status]} · {banco.config.cidade}</Text>
        {rep.nota ? (
          <>
            <Estrelas nota={Math.round(rep.nota)} tamanho={18} />
            <Text style={[s.suave, { fontSize: 12 }]}>
              {nota(rep.nota)} de média em {rep.avaliacoes} {rep.avaliacoes === 1 ? 'avaliação' : 'avaliações'} · {rep.servicos} serviços
            </Text>
          </>
        ) : (
          <Text style={[s.suave, { fontSize: 12 }]}>Sem avaliações ainda</Text>
        )}
      </View>

      <Secao titulo="Especialidades" />
      <ChipsMulti
        opcoes={categorias.map((c) => ({ id: c.id, nome: c.nome }))}
        valores={eu.especialidades}
        onChange={(v) => (v.length ? salvar({ especialidades: v }, 'Especialidades atualizadas.') : toast.erro('Mantenha ao menos uma especialidade.'))}
      />

      <Secao titulo="Área de atendimento" />
      <Chips opcoes={Object.keys(bairrosCampinas)} valor={eu.bairroBase} onChange={(b) => salvar({ bairroBase: b }, `Bairro de partida: ${b}.`)} />
      <Chips opcoes={['5 km', '10 km', '15 km', '20 km']} valor={`${eu.raioKm} km`} onChange={(r) => salvar({ raioKm: Number(r.split(' ')[0]) }, `Raio de ${r}.`)} />

      <Secao titulo="Agenda e disponibilidade" />
      <ChipsMulti opcoes={DIAS} valores={eu.agenda.dias.map(String)} onChange={(v) => salvar({ agenda: { ...eu.agenda, dias: v.map(Number) } }, 'Agenda atualizada.')} />
      <Text style={[s.suave, { fontSize: 13, fontWeight: '600' }]}>Início</Text>
      <Chips opcoes={INICIOS} valor={eu.agenda.inicio} onChange={(h) => salvar({ agenda: { ...eu.agenda, inicio: h } }, 'Agenda atualizada.')} />
      <Text style={[s.suave, { fontSize: 13, fontWeight: '600' }]}>Fim</Text>
      <Chips opcoes={FINS} valor={eu.agenda.fim} onChange={(h) => salvar({ agenda: { ...eu.agenda, fim: h } }, 'Agenda atualizada.')} />

      <Secao titulo="Recebimento" />
      <Cartao>
        <Campo rotulo="Chave Pix" value={pix} onChangeText={setPix} autoCapitalize="none" dica={tipoChavePix(pix) ? `Chave do tipo ${tipoChavePix(pix)}` : 'CPF, celular, e-mail ou chave aleatória'} />
        <Botao
          titulo="Salvar chave Pix"
          variante="secundario"
          pequeno
          desabilitado={pix.trim() === eu.chavePix}
          onPress={() => (tipoChavePix(pix) ? salvar({ chavePix: pix.trim() }, 'Chave Pix atualizada.') : toast.erro('Chave Pix inválida.'))}
        />
      </Cartao>

      <Secao titulo="Documentos" />
      <Cartao>
        <Documentos documentos={eu.documentos} onChange={eu.status === 'aprovado' ? undefined : (d) => salvar({ documentos: d }, 'Documento enviado para análise.')} />
      </Cartao>

      <Secao titulo="Ajuda" />
      <Cartao>
        <Linha icone="help-buoy-outline" texto="Central de ajuda e chamados" onPress={() => router.push('/prestador/suporte')} />
        <Linha icone="call-outline" texto={eu.celular} />
        <Linha icone="mail-outline" texto={eu.email} />
      </Cartao>
      <Botao
        titulo="Sair da conta"
        icone="log-out-outline"
        variante="secundario"
        onPress={() => {
          sairPrestador();
          router.replace('/prestador/entrar');
        }}
      />
    </Tela>
  );
}
