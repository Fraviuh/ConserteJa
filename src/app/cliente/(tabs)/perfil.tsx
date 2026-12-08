import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Avatar, Botao, Cartao, Estrelas, Linha, Secao, Tela, s } from '../../../components/ui';
import { espaco } from '../../../theme';

export default function PerfilCliente() {
  return (
    <Tela topo>
      <View style={{ alignItems: 'center', gap: espaco.sm, marginTop: espaco.sm }}>
        <Avatar nome="Ana Souza" tamanho={88} />
        <Text style={s.titulo}>Ana Souza</Text>
        <Text style={s.suave}>Cliente desde dez/2026</Text>
        <Estrelas nota={5} tamanho={18} />
        <Text style={[s.suave, { fontSize: 12 }]}>4,9 de média em 12 serviços</Text>
      </View>
      <Secao titulo="Dados pessoais" />
      <Cartao>
        <Linha icone="card-outline" texto="CPF 123.456.789-00" />
        <Linha icone="call-outline" texto="(19) 99999-1234" />
        <Linha icone="mail-outline" texto="ana@exemplo.com" />
        <Linha icone="location-outline" texto="Rua das Flores, 120 - Centro, Campinas" />
      </Cartao>
      <Secao titulo="Pagamento" />
      <Cartao>
        <Linha icone="card-outline" texto="Visa •••• 4321 (principal)" />
        <Linha icone="qr-code-outline" texto="Pix" />
      </Cartao>
      <Secao titulo="Suporte" />
      <Cartao>
        <Linha icone="help-circle-outline" texto="Central de ajuda" />
        <Linha icone="chatbubbles-outline" texto="Falar com o suporte" />
      </Cartao>
      <Botao titulo="Sair" icone="log-out-outline" variante="secundario" onPress={() => router.replace('/')} />
    </Tela>
  );
}
