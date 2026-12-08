import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Botao, Campo, Tela, Titulo, s } from '../../components/ui';
import { cores, espaco } from '../../theme';

export default function Cadastro() {
  const [aceito, setAceito] = useState(false);
  return (
    <Tela>
      <Titulo sub="Leva menos de 1 minuto. Já deixamos preenchido para a demonstração.">Bem-vindo(a)!</Titulo>
      <Campo rotulo="Nome completo" defaultValue="Ana Souza" />
      <Campo rotulo="CPF" defaultValue="123.456.789-00" keyboardType="numeric" />
      <Campo rotulo="Celular" defaultValue="(19) 99999-1234" keyboardType="phone-pad" />
      <Campo rotulo="E-mail" defaultValue="ana@exemplo.com" keyboardType="email-address" />
      <Campo rotulo="Endereço" defaultValue="Rua das Flores, 120 - Centro, Campinas" />
      <Campo rotulo="Senha" defaultValue="12345678" secureTextEntry />
      <Pressable onPress={() => setAceito(!aceito)} style={{ flexDirection: 'row', gap: espaco.sm, alignItems: 'center', paddingVertical: espaco.sm }}>
        <Ionicons name={aceito ? 'checkbox' : 'square-outline'} size={24} color={cores.primaria} />
        <Text style={[s.suave, { flex: 1 }]}>Li e aceito os Termos de Uso e a Política de Privacidade (obrigatório)</Text>
      </Pressable>
      <View style={{ gap: espaco.sm }}>
        <Botao titulo="Criar conta" desabilitado={!aceito} onPress={() => router.replace('/cliente')} />
        <Botao titulo="Já tenho conta" variante="secundario" onPress={() => router.replace('/cliente')} />
      </View>
    </Tela>
  );
}
