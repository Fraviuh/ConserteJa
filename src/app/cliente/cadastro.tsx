import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { FormEndereco, enderecoVazio, errosEndereco } from '../../components/FormEndereco';
import { useToast } from '../../components/toast';
import { Botao, Campo, Cartao, Marcar, Secao, Tela, Titulo, s } from '../../components/ui';
import { useStore } from '../../data/store';
import type { Endereco } from '../../data/tipos';
import { celularValido, cpfValido, emailValido, mascaraCelular, mascaraCpf } from '../../lib/validacao';
import { cores } from '../../theme';

export default function CadastroCliente() {
  const { banco, cadastrarCliente } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ nome: '', cpf: '', celular: '', email: '', senha: '', confirmar: '' });
  const [endereco, setEndereco] = useState<Endereco>(enderecoVazio);
  const [aceito, setAceito] = useState(false);
  const [verTermos, setVerTermos] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [errosEnd, setErrosEnd] = useState<Partial<Record<keyof Endereco, string>>>({});
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const enviar = () => {
    const e: Record<string, string> = {};
    if (f.nome.trim().split(' ').filter(Boolean).length < 2) e.nome = 'Informe nome e sobrenome.';
    if (!cpfValido(f.cpf)) e.cpf = 'CPF inválido.';
    if (!celularValido(f.celular)) e.celular = 'Celular com DDD, ex.: (19) 99999-9999.';
    if (!emailValido(f.email)) e.email = 'E-mail inválido.';
    if (f.senha.length < 8) e.senha = 'Mínimo de 8 caracteres.';
    if (f.confirmar !== f.senha) e.confirmar = 'As senhas não conferem.';
    const ee = errosEndereco(endereco);
    setErros(e);
    setErrosEnd(ee);
    if (Object.keys(e).length || Object.keys(ee).length) return toast.erro('Revise os campos destacados.');
    if (!aceito) return toast.erro('É preciso aceitar os Termos de Uso.');
    const ok = toast.tentar(
      () => cadastrarCliente({ nome: f.nome.trim(), cpf: f.cpf, celular: f.celular, email: f.email.trim().toLowerCase(), senha: f.senha, endereco }),
      'Conta criada! Agora cadastre uma forma de pagamento.',
    );
    if (ok) router.replace({ pathname: '/cliente/metodo-pagamento', params: { origem: 'cadastro' } });
  };

  return (
    <Tela>
      <Titulo sub="Usamos seus dados só para o prestador chegar até você e para emitir o recibo.">Crie sua conta</Titulo>
      <Campo rotulo="Nome completo" value={f.nome} onChangeText={set('nome')} erro={erros.nome} autoComplete="name" />
      <Campo rotulo="CPF" value={f.cpf} onChangeText={(t) => set('cpf')(mascaraCpf(t))} keyboardType="numeric" placeholder="000.000.000-00" erro={erros.cpf} />
      <Campo rotulo="Celular" value={f.celular} onChangeText={(t) => set('celular')(mascaraCelular(t))} keyboardType="phone-pad" placeholder="(19) 99999-9999" erro={erros.celular} />
      <Campo rotulo="E-mail" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" erro={erros.email} autoComplete="email" />

      <Secao titulo="Endereço principal" />
      <FormEndereco valor={endereco} onChange={setEndereco} erros={errosEnd} />

      <Secao titulo="Senha" />
      <Campo rotulo="Senha" value={f.senha} onChangeText={set('senha')} secureTextEntry erro={erros.senha} dica="Mínimo de 8 caracteres." />
      <Campo rotulo="Confirme a senha" value={f.confirmar} onChangeText={set('confirmar')} secureTextEntry erro={erros.confirmar} />

      <Marcar valor={aceito} onChange={setAceito}>
        <Text style={s.suave}>
          Li e aceito os <Text style={{ color: cores.primaria, fontWeight: '700' }} onPress={() => setVerTermos(!verTermos)}>Termos de Uso (v{banco.config.termosVersao})</Text> e a Política de Privacidade.
        </Text>
      </Marcar>
      {verTermos ? (
        <Cartao>
          <Text style={[s.suave, { color: cores.texto, lineHeight: 21 }]}>{banco.config.termosTexto}</Text>
        </Cartao>
      ) : null}
      <Botao titulo="Criar conta" icone="person-add-outline" desabilitado={!aceito} onPress={enviar} />
      <Botao titulo="Já tenho conta" variante="secundario" onPress={() => router.replace('/cliente/entrar')} />
    </Tela>
  );
}
