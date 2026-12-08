import { useState } from 'react';
import { Text, View } from 'react-native';
import { cores, espaco } from '../theme';
import { useToast } from './toast';
import { Avatar, Botao, Campo, Cartao, Radar, Tela, s, type NomeIcone } from './ui';

type Conta = { id: string; nome: string; email: string; detalhe: string };

/** Tela de boas-vindas + login, compartilhada por Cliente e Prestador. */
export function Entrar({
  icone,
  titulo,
  texto,
  cor,
  entrar,
  aoEntrar,
  aoCriarConta,
  contasDemo,
}: {
  icone: NomeIcone;
  titulo: string;
  texto: string;
  cor: string;
  entrar: (login: string, senha: string) => { nome: string };
  aoEntrar: () => void;
  aoCriarConta: () => void;
  contasDemo: Conta[];
}) {
  const toast = useToast();
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const fazer = (l: string, sn: string) => {
    setCarregando(true);
    setTimeout(() => {
      setCarregando(false);
      const r = toast.tentar(() => entrar(l, sn), (c) => `Olá, ${c.nome.split(' ')[0]}!`);
      if (r) aoEntrar();
    }, 450);
  };

  return (
    <Tela topo>
      <View style={{ alignItems: 'center', gap: espaco.xs }}>
        <Radar icone={icone} tamanho={170} />
        <Text style={[s.titulo, { textAlign: 'center' }]}>{titulo}</Text>
        <Text style={[s.suave, { textAlign: 'center', maxWidth: 340 }]}>{texto}</Text>
      </View>
      <Campo rotulo="E-mail ou CPF" value={login} onChangeText={setLogin} autoCapitalize="none" keyboardType="email-address" autoComplete="username" />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry autoComplete="current-password" onSubmitEditing={() => fazer(login, senha)} />
      <Botao titulo="Entrar" icone="log-in-outline" carregando={carregando} desabilitado={!login || !senha} onPress={() => fazer(login, senha)} />
      <Botao titulo="Criar conta" variante="secundario" onPress={aoCriarConta} />

      <Cartao>
        <Text style={s.rotulo}>Contas da operação piloto</Text>
        <Text style={[s.suave, { fontSize: 12 }]}>Toque para entrar. Senha de todas: demo1234</Text>
        {contasDemo.map((c) => (
          <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 4 }}>
            <Avatar nome={c.nome} tamanho={38} cor={cor} />
            <View style={{ flex: 1 }}>
              <Text style={s.rotulo}>{c.nome}</Text>
              <Text style={[s.suave, { fontSize: 12 }]} numberOfLines={1}>{c.detalhe}</Text>
            </View>
            <Botao pequeno titulo="Entrar" variante="secundario" onPress={() => fazer(c.email, 'demo1234')} />
          </View>
        ))}
      </Cartao>
      <Text style={[s.suave, { textAlign: 'center', fontSize: 12, color: cores.textoSuave }]}>Ao entrar você concorda com os Termos de Uso da ConserteJá.</Text>
    </Tela>
  );
}
