import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useToast } from '../../components/toast';
import { AbasTexto, Aviso, Botao, Campo, Cartao, Linha, Tela, Titulo, s } from '../../components/ui';
import { useStore } from '../../data/store';
import { bandeiraCartao, cartaoValido, mascaraCartao, mascaraValidade, soDigitos, validadeOk } from '../../lib/validacao';
import { cores, espaco } from '../../theme';

export default function MetodoPagamento() {
  const { origem } = useLocalSearchParams<{ origem?: string }>();
  const { clienteAtual, adicionarPagamento } = useStore();
  const toast = useToast();
  const [aba, setAba] = useState('Cartão de crédito');
  const [c, setC] = useState({ numero: '', titular: '', validade: '', cvv: '' });
  const [erros, setErros] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);
  if (!clienteAtual) return <Redirect href="/cliente/entrar" />;

  const seguir = () => (origem === 'cadastro' || !router.canGoBack() ? router.replace('/cliente') : router.back());

  const salvarCartao = () => {
    const e: Record<string, string> = {};
    if (!cartaoValido(c.numero)) e.numero = 'Número de cartão inválido.';
    if (c.titular.trim().length < 5) e.titular = 'Nome como está no cartão.';
    if (!validadeOk(c.validade)) e.validade = 'Validade inválida ou vencida.';
    if (!/^\d{3,4}$/.test(c.cvv)) e.cvv = '3 ou 4 dígitos.';
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    // simula a validação com o emissor (tokenização)
    setTimeout(() => {
      setSalvando(false);
      const d = soDigitos(c.numero);
      const ok = toast.tentar(
        () => adicionarPagamento({ tipo: 'cartao', bandeira: bandeiraCartao(d), final: d.slice(-4), titular: c.titular.trim().toUpperCase(), validade: c.validade }),
        (m) => `${m.bandeira} final ${m.final} salvo.`,
      );
      if (ok) seguir();
    }, 900);
  };

  const salvarPix = () => {
    const ok = toast.tentar(() => adicionarPagamento({ tipo: 'pix' }), 'Pix habilitado como forma de pagamento.');
    if (ok) seguir();
  };

  return (
    <Tela>
      <Titulo sub="O valor só é cobrado quando o serviço é concluído. Você pode trocar depois no Perfil.">Como você quer pagar?</Titulo>
      <AbasTexto opcoes={['Cartão de crédito', 'Pix']} valor={aba} onChange={setAba} />
      {aba === 'Cartão de crédito' ? (
        <>
          <Campo rotulo="Número do cartão" value={c.numero} onChangeText={(t) => setC({ ...c, numero: mascaraCartao(t) })} keyboardType="numeric" placeholder="0000 0000 0000 0000" erro={erros.numero} dica={soDigitos(c.numero).length >= 4 ? bandeiraCartao(c.numero) : undefined} />
          <Campo rotulo="Nome impresso no cartão" value={c.titular} onChangeText={(t) => setC({ ...c, titular: t })} autoCapitalize="characters" erro={erros.titular} />
          <View style={{ flexDirection: 'row', gap: espaco.sm }}>
            <View style={{ flex: 1 }}>
              <Campo rotulo="Validade" value={c.validade} onChangeText={(t) => setC({ ...c, validade: mascaraValidade(t) })} keyboardType="numeric" placeholder="MM/AA" erro={erros.validade} />
            </View>
            <View style={{ flex: 1 }}>
              <Campo rotulo="CVV" value={c.cvv} onChangeText={(t) => setC({ ...c, cvv: soDigitos(t).slice(0, 4) })} keyboardType="numeric" secureTextEntry erro={erros.cvv} />
            </View>
          </View>
          <Aviso icone="lock-closed" titulo="Ambiente de teste" texto="Nenhuma cobrança real é feita. Use um cartão de teste, por exemplo 4111 1111 1111 1111. Cartões terminados em 0002 são recusados pelo emissor (para testar o erro)." />
          <Botao titulo="Salvar cartão" icone="card-outline" carregando={salvando} onPress={salvarCartao} />
        </>
      ) : (
        <>
          <Cartao>
            <Linha icone="qr-code-outline" texto="Você recebe um código Pix na hora de confirmar cada pedido." />
            <Linha icone="time-outline" texto="O pagamento é confirmado em segundos." />
            <Linha icone="refresh-outline" texto="Se o pedido for cancelado antes do aceite, o valor volta para a sua conta." />
          </Cartao>
          <Botao titulo="Usar Pix" icone="flash-outline" onPress={salvarPix} />
        </>
      )}
      {origem === 'cadastro' ? (
        <Text onPress={() => router.replace('/cliente')} style={[s.suave, { textAlign: 'center', color: cores.primaria, fontWeight: '600', paddingVertical: espaco.sm }]}>
          Cadastrar depois
        </Text>
      ) : null}
    </Tela>
  );
}
