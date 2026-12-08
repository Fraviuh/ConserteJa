import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Documentos } from '../../components/Documentos';
import { useToast } from '../../components/toast';
import { Aviso, Botao, Campo, Cartao, Chips, ChipsMulti, Marcar, Secao, Tela, Titulo, s } from '../../components/ui';
import { bairrosCampinas, categorias } from '../../data/catalogo';
import { useStore } from '../../data/store';
import type { Documento } from '../../data/tipos';
import { celularValido, cpfValido, emailValido, mascaraCelular, mascaraCpf, tipoChavePix } from '../../lib/validacao';
import { cores, espaco } from '../../theme';

const ETAPAS = ['Dados', 'Documentos', 'Atuação', 'Recebimento'];
const RAIOS = ['5 km', '10 km', '15 km', '20 km'];

export default function CadastroPrestador() {
  const { banco, cadastrarPrestador } = useStore();
  const toast = useToast();
  const [etapa, setEtapa] = useState(0);
  const [f, setF] = useState({ nome: '', cpf: '', celular: '', email: '', senha: '' });
  const [erros, setErros] = useState<Record<string, string>>({});
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [especialidades, setEspecialidades] = useState<string[]>([]);
  const [bairro, setBairro] = useState('Centro');
  const [raio, setRaio] = useState('10 km');
  const [pix, setPix] = useState('');
  const [aceito, setAceito] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const validar = (): boolean => {
    const e: Record<string, string> = {};
    if (etapa === 0) {
      if (f.nome.trim().split(' ').filter(Boolean).length < 2) e.nome = 'Informe nome e sobrenome.';
      if (!cpfValido(f.cpf)) e.cpf = 'CPF inválido.';
      else if (banco.prestadores.some((p) => p.cpf.replace(/\D/g, '') === f.cpf.replace(/\D/g, ''))) e.cpf = 'Já existe um cadastro com este CPF.';
      if (!celularValido(f.celular)) e.celular = 'Celular com DDD.';
      if (!emailValido(f.email)) e.email = 'E-mail inválido.';
      if (f.senha.length < 8) e.senha = 'Mínimo de 8 caracteres.';
    }
    if (etapa === 1 && !documentos.some((d) => d.tipo === 'identidade')) e.docs = 'Envie ao menos o documento com foto para continuar.';
    if (etapa === 2 && especialidades.length === 0) e.esp = 'Escolha ao menos uma especialidade.';
    if (etapa === 3) {
      if (!tipoChavePix(pix)) e.pix = 'Chave inválida. Use CPF, celular, e-mail ou chave aleatória.';
      if (!aceito) e.termos = 'É preciso aceitar os termos.';
    }
    setErros(e);
    if (Object.keys(e).length) toast.erro(Object.values(e)[0]);
    return Object.keys(e).length === 0;
  };

  const avancar = () => {
    if (!validar()) return;
    if (etapa < ETAPAS.length - 1) return setEtapa(etapa + 1);
    const ok = toast.tentar(
      () =>
        cadastrarPrestador({
          nome: f.nome.trim(),
          cpf: f.cpf,
          celular: f.celular,
          email: f.email.trim().toLowerCase(),
          senha: f.senha,
          documentos,
          especialidades,
          bairroBase: bairro,
          raioKm: Number(raio.split(' ')[0]),
          chavePix: pix.trim(),
        }),
      'Cadastro enviado! Nossa equipe revisa seus documentos em até 2 dias úteis.',
    );
    if (ok) router.replace('/prestador');
  };

  const tipo = tipoChavePix(pix);

  return (
    <Tela>
      <View style={{ flexDirection: 'row', gap: espaco.xs }}>
        {ETAPAS.map((e, i) => (
          <View key={e} style={{ flex: 1, gap: 4 }}>
            <View style={{ height: 5, borderRadius: 3, backgroundColor: i <= etapa ? cores.primaria : cores.borda }} />
            <Text style={{ fontSize: 11, color: i === etapa ? cores.texto : cores.textoSuave, fontWeight: i === etapa ? '700' : '500' }}>{e}</Text>
          </View>
        ))}
      </View>

      {etapa === 0 ? (
        <>
          <Titulo sub="Leva uns 3 minutos. Depois do envio, sua conta fica em análise.">Seus dados</Titulo>
          <Campo rotulo="Nome completo" value={f.nome} onChangeText={set('nome')} erro={erros.nome} />
          <Campo rotulo="CPF" value={f.cpf} onChangeText={(t) => set('cpf')(mascaraCpf(t))} keyboardType="numeric" erro={erros.cpf} />
          <Campo rotulo="Celular (WhatsApp)" value={f.celular} onChangeText={(t) => set('celular')(mascaraCelular(t))} keyboardType="phone-pad" erro={erros.celular} />
          <Campo rotulo="E-mail" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" erro={erros.email} />
          <Campo rotulo="Senha" value={f.senha} onChangeText={set('senha')} secureTextEntry erro={erros.senha} dica="Mínimo de 8 caracteres." />
        </>
      ) : null}

      {etapa === 1 ? (
        <>
          <Titulo sub="Fotos nítidas, sem cortes. Os arquivos ficam visíveis só para a equipe de verificação.">Documentos</Titulo>
          <Cartao>
            <Documentos documentos={documentos} onChange={setDocumentos} />
          </Cartao>
          {erros.docs ? <Text style={{ color: cores.erro, fontWeight: '600' }}>{erros.docs}</Text> : null}
          <Aviso titulo="Pode enviar o restante depois" texto="Sem os três documentos a conta fica em análise e não recebe pedidos até a aprovação." />
        </>
      ) : null}

      {etapa === 2 ? (
        <>
          <Titulo sub="Você só recebe pedidos das especialidades escolhidas, dentro do seu raio.">Onde e no que você atua</Titulo>
          <Secao titulo="Especialidades" />
          <ChipsMulti opcoes={categorias.map((c) => ({ id: c.id, nome: c.nome }))} valores={especialidades} onChange={setEspecialidades} />
          {erros.esp ? <Text style={{ color: cores.erro, fontWeight: '600' }}>{erros.esp}</Text> : null}
          <Secao titulo={`Bairro de partida (${banco.config.cidade})`} />
          <Chips opcoes={Object.keys(bairrosCampinas)} valor={bairro} onChange={setBairro} />
          <Secao titulo="Raio de atendimento" />
          <Chips opcoes={RAIOS} valor={raio} onChange={setRaio} />
        </>
      ) : null}

      {etapa === 3 ? (
        <>
          <Titulo sub="Os ganhos ficam na sua carteira e você saca quando quiser.">Chave Pix para saques</Titulo>
          <Campo
            rotulo="Chave Pix"
            value={pix}
            onChangeText={setPix}
            autoCapitalize="none"
            erro={erros.pix}
            dica={tipo ? `Chave do tipo ${tipo}` : 'CPF, celular, e-mail ou chave aleatória'}
          />
          <Marcar valor={aceito} onChange={setAceito}>
            <Text style={s.suave}>
              Aceito os Termos de Uso (v{banco.config.termosVersao}) e a comissão de {banco.config.comissaoPct}% sobre cada serviço concluído.
            </Text>
          </Marcar>
          {erros.termos ? <Text style={{ color: cores.erro, fontWeight: '600' }}>{erros.termos}</Text> : null}
        </>
      ) : null}

      <View style={{ flexDirection: 'row', gap: espaco.sm }}>
        {etapa > 0 ? (
          <View style={{ flex: 1 }}>
            <Botao titulo="Voltar" variante="secundario" onPress={() => setEtapa(etapa - 1)} />
          </View>
        ) : null}
        <View style={{ flex: 2 }}>
          <Botao titulo={etapa === ETAPAS.length - 1 ? 'Enviar cadastro' : 'Continuar'} icone={etapa === ETAPAS.length - 1 ? 'send' : 'arrow-forward'} onPress={avancar} />
        </View>
      </View>
    </Tela>
  );
}
